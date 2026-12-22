import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

const REANIMATED = 'react-native-reanimated';
const WORKLETS = 'react-native-worklets';

const LOCKFILES = {
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'pnpm-lock.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'package-lock.json': 'npm',
};

/** A message for the user, as opposed to a bug. */
export class CliError extends Error {}

export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new CliError(`Couldn't read ${file}: ${error.message}`);
  }
}

/** `dir` and its parents, ending at the git root or just below the home folder. */
function* parents(dir) {
  while (dir !== homedir()) {
    yield dir;
    const parent = path.dirname(dir);
    if (parent === dir || existsSync(path.join(dir, '.git'))) return;
    dir = parent;
  }
}

/** The React Native app `cwd` is in, or null. */
export function findApp(cwd) {
  for (const dir of parents(cwd)) {
    const file = path.join(dir, 'package.json');
    if (!existsSync(file)) continue;

    const { dependencies, devDependencies, peerDependencies } = readJson(file);
    const listed = { ...peerDependencies, ...devDependencies, ...dependencies };
    if (!listed['react-native'] && !listed.expo) return null;
    return { dir, listed, expo: Boolean(listed.expo) };
  }
  return null;
}

export function packageManager(dir) {
  for (const parent of parents(dir)) {
    for (const [lockfile, name] of Object.entries(LOCKFILES)) {
      if (existsSync(path.join(parent, lockfile))) return name;
    }
  }
  return 'npm';
}

/** The package.json of an installed package. Monorepos may keep it in a parent folder. */
function installed(dir, name) {
  for (const parent of parents(dir)) {
    const file = path.join(parent, 'node_modules', name, 'package.json');
    if (existsSync(file)) return readJson(file);
  }
  return undefined;
}

/** The installed version, or the first one package.json allows. */
export function currentVersion(app, name) {
  return (
    installed(app.dir, name)?.version ??
    app.listed[name]?.match(/\d+\.\d+(\.\d+)?/)?.[0]
  );
}

const numbers = (version) =>
  version
    .match(/\d+(\.\d+)*/)[0]
    .split('.')
    .map(Number);

export function compare(a, b) {
  const [left, right] = [numbers(a), numbers(b)];
  for (let i = 0; i < 3; i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference) return difference;
  }
  return 0;
}

/**
 * Covers the range shapes Reanimated and Worklets publish, such as
 * "0.83 - 0.86", "0.9.x || 0.10.x" and ">=0.7.0". Patch numbers don't count.
 */
export function inRange(version, range = '*') {
  const minor = (value) => value.split('.').slice(0, 2).join('.');
  const at = minor(version);

  return range.split('||').some((part) => {
    const [from, to = from] = part.match(/\d+\.\d+/g) ?? [];
    if (!from) return true;
    if (compare(at, from) < 0) return false;
    return part.includes('>=') || compare(at, to) <= 0;
  });
}

async function publishedVersions(name) {
  const registry =
    process.env.npm_config_registry ?? 'https://registry.npmjs.org';
  const response = await fetch(`${registry.replace(/\/$/, '')}/${name}`, {
    // The short form of the package document.
    headers: { accept: 'application/vnd.npm.install-v1+json' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);

  const { versions } = await response.json();
  return Object.values(versions)
    .filter(({ version }) => !version.includes('-'))
    .sort((a, b) => compare(b.version, a.version));
}

/** Old releases say "*" or ">=0.5.0" but still only work with some versions. */
const isExact = (range) => /\d/.test(range ?? '') && !range.includes('>=');

/**
 * Reanimated and Worklets each support a few React Native versions and crash on
 * the rest, so a bare app can't take the latest. Expo has its own list for this.
 */
async function pickVersions(app, missing) {
  const reactNative = currentVersion(app, 'react-native');
  if (!reactNative) return {};

  const picked = {};
  const peers = (pkg) => pkg?.peerDependencies ?? {};
  let reanimated = installed(app.dir, REANIMATED);

  if (missing.includes(REANIMATED)) {
    const worklets =
      !missing.includes(WORKLETS) && currentVersion(app, WORKLETS);
    reanimated = (await publishedVersions(REANIMATED)).find(
      (pkg) =>
        isExact(peers(pkg)['react-native']) &&
        inRange(reactNative, peers(pkg)['react-native']) &&
        (!worklets || inRange(worklets, peers(pkg)[WORKLETS]))
    );
    picked[REANIMATED] = reanimated?.version;
  }
  const range = peers(reanimated)[WORKLETS];
  if (missing.includes(WORKLETS) && isExact(range)) {
    picked[WORKLETS] = (await publishedVersions(WORKLETS)).find(
      (pkg) =>
        inRange(reactNative, peers(pkg)['react-native']) &&
        inRange(pkg.version, range)
    )?.version;
  }
  return picked;
}

/**
 * Installing can't help an app whose Expo SDK or React Native is too old for
 * the Reanimated that rn-neo needs, so say so before changing anything.
 */
export function checkSupport(app, missing, outdated) {
  const needs = app.expo
    ? { name: 'expo', label: 'Expo SDK', minimum: '55' }
    : { name: 'react-native', label: 'React Native', minimum: '0.80' };
  const advice = `rn-neo needs ${needs.label} ${needs.minimum} or newer.`;

  const version = currentVersion(app, needs.name);
  if (
    missing.includes(REANIMATED) &&
    version &&
    compare(version, needs.minimum) < 0
  ) {
    throw new CliError(
      `This app is on ${needs.label} ${version}. ${advice} Upgrade first, then add blocks.`
    );
  }
  if (outdated.length > 0) {
    const list = outdated.map(
      ({ name, version: current, minimum }) =>
        `${name} ${minimum} or newer (this app has ${current})`
    );
    throw new CliError(
      `These blocks need ${list.join(' and ')}. Upgrade first, then add blocks. ${advice}`
    );
  }
}

/** The command that adds `missing` to the app, in versions that fit it. */
export async function installPlan(app, missing) {
  if (missing.length === 0) return { command: null, warnings: [] };
  if (app.expo) {
    return { command: `npx expo install ${missing.join(' ')}`, warnings: [] };
  }

  const picked = await pickVersions(app, missing).catch(() => ({}));
  const unsure = [REANIMATED, WORKLETS].filter(
    (name) => missing.includes(name) && !picked[name]
  );
  const packages = missing.map((name) =>
    picked[name] ? `${name}@~${picked[name]}` : name
  );
  const manager = packageManager(app.dir);

  return {
    command: `${manager} ${manager === 'npm' ? 'install' : 'add'} ${packages.join(' ')}`,
    warnings: unsure.map(
      (name) =>
        `Couldn't find the ${name} version for this app's React Native version. Check it before you build: https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility`
    ),
  };
}

/** Bare apps have to list the Worklets Babel plugin. Expo's preset adds it. */
export function needsBabelPlugin(app) {
  if (app.expo) return false;
  return !['babel.config.js', 'babel.config.cjs', '.babelrc', '.babelrc.js']
    .map((name) => path.join(app.dir, name))
    .filter(existsSync)
    .some((file) =>
      /react-native-(worklets|reanimated)\/plugin/.test(
        readFileSync(file, 'utf8')
      )
    );
}
