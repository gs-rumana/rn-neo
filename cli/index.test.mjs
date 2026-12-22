import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

import { compare, inRange } from './packages.mjs';

const CLI = path.join(import.meta.dirname, 'index.mjs');
const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'rn-neo-cli-')));

const block = {
  format: 1,
  name: 'sign-in',
  title: 'Sign in',
  packages: {
    'rn-neo': '0.5.0',
    'react-native-reanimated': '4.2.0',
    'react-native-worklets': '*',
  },
  icons: {
    expo: '@expo/vector-icons',
    bare: '@react-native-vector-icons/ionicons',
  },
  notes: ['Hide the header.'],
  sources: { expo: '// expo icons\n', bare: '// bare icons\n' },
};
const release = (version, peerDependencies) => ({
  [version]: { version, peerDependencies },
});

const HTML = '<html>Sign in to the wifi</html>';
const responses = {
  '/r/html.json': HTML,
  '/r/sign-in.json': block,
  '/r/sign-up.json': {
    ...block,
    name: 'sign-up',
    notes: [...block.notes, 'Show the terms.'],
  },
  '/r/evil.json': { ...block, name: 'evil', packages: { 'a; rm -rf b': '*' } },
  '/r/future.json': { format: 2 },
  '/r/index.json': {
    format: 1,
    blocks: [{ name: 'sign-in', description: 'Email and password.' }],
  },
  '/react-native-reanimated': {
    versions: {
      ...release('4.3.4', {
        'react-native': '0.81 - 0.85',
        'react-native-worklets': '0.8.x',
      }),
      ...release('4.8.1', {
        'react-native': '0.87 - 0.89',
        'react-native-worklets': '0.14.x',
      }),
      ...release('4.7.2', {
        'react-native': '0.86 - 0.88',
        'react-native-worklets': '0.13.x',
      }),
      // Older releases claim every version, and that isn't true.
      ...release('4.2.2', {
        'react-native': '*',
        'react-native-worklets': '>=0.7.0',
      }),
      ...release('4.2.3', {
        'react-native': '0.80 - 0.84',
        'react-native-worklets': '0.7 - 0.8',
      }),
      ...release('4.9.0-nightly-1', { 'react-native': '*' }),
    },
  },
  '/react-native-worklets': {
    versions: {
      ...release('0.7.4', { 'react-native': '*' }),
      ...release('0.8.3', { 'react-native': '0.81 - 0.85' }),
      ...release('0.14.2', { 'react-native': '0.87 - 0.89' }),
      ...release('0.13.3', { 'react-native': '0.86 - 0.88' }),
    },
  },
};

const server = createServer((request, response) => {
  const body = responses[request.url];
  response
    .writeHead(body ? 200 : 404)
    .end(body === HTML ? HTML : JSON.stringify(body));
});
let url;

before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}`;

  // Stand-ins that record the command instead of installing anything.
  mkdirSync(path.join(root, 'bin'));
  for (const name of ['npx', 'npm', 'yarn', 'pnpm', 'bun']) {
    const file = path.join(root, 'bin', name);
    writeFileSync(
      file,
      `#!/bin/sh\necho "${name} $*" >> installed.txt\necho installer output\nexit $FAKE_EXIT\n`
    );
    chmodSync(file, 0o755);
  }
});
after(() => {
  server.close();
  rmSync(root, { recursive: true });
});

/** Makes a project folder from `{ path: contents }`. Ends with a git root. */
function project(files) {
  const dir = mkdtempSync(path.join(root, 'app-'));
  mkdirSync(path.join(dir, '.git'));
  for (const [name, contents] of Object.entries(files)) {
    const file = path.join(dir, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(
      file,
      typeof contents === 'string' ? contents : JSON.stringify(contents)
    );
  }
  return dir;
}
const expo = (dependencies) => ({
  'package.json': {
    dependencies: {
      'expo': '~58.0.0',
      'react-native': '0.88.2',
      ...dependencies,
    },
  },
});
const bare = (reactNative, dependencies) => ({
  'package.json': {
    dependencies: { 'react-native': reactNative, ...dependencies },
  },
});

function run(cwd, args, env) {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      [CLI, ...args],
      {
        cwd,
        env: {
          ...process.env,
          PATH: `${path.join(root, 'bin')}:${process.env.PATH}`,
          RN_NEO_BLOCKS_URL: url,
          npm_config_registry: url,
          FAKE_EXIT: '0',
          ...env,
        },
      },
      (error, stdout, stderr) =>
        resolve({ code: error ? error.code : 0, stdout, stderr })
    );
  });
}
const read = (dir, file) => readFileSync(path.join(dir, file), 'utf8');
const missing = (dir, file) => !existsSync(path.join(dir, file));

test('an Expo app gets the Expo icons, and Expo picks the versions', async () => {
  const dir = project(expo({ 'react-native-reanimated': '4.7.1' }));
  const { code, stdout } = await run(dir, ['add', 'sign-in', '--yes']);

  assert.equal(code, 0);
  assert.equal(read(dir, 'components/blocks/sign-in.tsx'), '// expo icons\n');
  assert.equal(
    read(dir, 'installed.txt'),
    'npx expo install rn-neo react-native-worklets @expo/vector-icons\n'
  );
  assert.match(stdout, /Hide the header/);
  assert.doesNotMatch(stdout, /babel/);
});

test('nothing is installed without asking or --yes', async () => {
  const dir = project(expo());
  const { code, stdout } = await run(dir, ['add', 'sign-in']);

  assert.equal(code, 0);
  assert.ok(missing(dir, 'installed.txt'));
  assert.match(stdout, /Not installed yet[\s\S]*npx expo install rn-neo/);
});

test('no packages are mentioned when the app has them all', async () => {
  const dir = project(
    expo({
      'rn-neo': '0.5.0',
      'react-native-reanimated': '4.7.1',
      'react-native-worklets': '0.13.3',
      '@expo/vector-icons': '15.0.0',
    })
  );
  const { stdout } = await run(dir, ['add', 'sign-in', '--yes']);

  assert.ok(missing(dir, 'installed.txt'));
  assert.doesNotMatch(stdout, /install/i);
});

for (const [reactNative, reanimated, worklets] of [
  ['0.89.1', '4.8.1', '0.14.2'],
  ['0.86.3', '4.7.2', '0.13.3'],
  ['0.84.0', '4.3.4', '0.8.3'],
  ['0.80.2', '4.2.3', '0.7.4'],
]) {
  test(`bare React Native ${reactNative} gets a Reanimated that supports it`, async () => {
    const dir = project({ ...bare(reactNative), 'yarn.lock': '' });
    const { stdout } = await run(dir, ['add', 'sign-in', '-y']);

    assert.equal(read(dir, 'components/blocks/sign-in.tsx'), '// bare icons\n');
    assert.equal(
      read(dir, 'installed.txt'),
      `yarn add rn-neo react-native-reanimated@~${reanimated} react-native-worklets@~${worklets} @react-native-vector-icons/ionicons\n`
    );
    assert.match(stdout, /react-native-worklets\/plugin/);
    assert.match(stdout, /pod install/);
  });
}

test('Worklets follows the Reanimated the app already has', async () => {
  const dir = project({
    ...bare('0.87.1', { 'react-native-reanimated': '^4.7.0' }),
    'node_modules/react-native-reanimated/package.json': {
      version: '4.7.2',
      peerDependencies: { 'react-native-worklets': '0.13.x' },
    },
    'package-lock.json': '{}',
  });
  await run(dir, ['add', 'sign-in', '-y']);

  assert.match(
    read(dir, 'installed.txt'),
    /^npm install rn-neo react-native-worklets@~0\.13\.3 /
  );
});

test('an unknown React Native version gets a warning, not a guess', async () => {
  const dir = project(bare('0.95.0'));
  const { stdout } = await run(dir, ['add', 'sign-in', '--json']);
  const { warnings, packages } = JSON.parse(stdout);

  assert.equal(warnings.length, 2);
  assert.match(
    packages.command,
    /react-native-reanimated react-native-worklets/
  );
});

test('an app that is too old is told so before anything changes', async () => {
  const old = { 'expo': '~54.0.0', 'react-native': '0.81.5' };
  for (const [files, expected] of [
    [expo({ 'react-native-reanimated': '~4.1.1' }), /has 4\.1\.1/],
    [expo(old), /Expo SDK 54\.0\.0.*55 or newer/],
    [bare('0.79.6'), /React Native 0\.79\.6.*0\.80 or newer/],
  ]) {
    const dir = project(files);
    const { code, stderr } = await run(dir, ['add', 'sign-in', '--yes']);
    assert.equal(code, 1);
    assert.match(stderr, expected);
    assert.ok(missing(dir, 'components'));
    assert.ok(missing(dir, 'installed.txt'));
  }
});

test('an rn-neo that is too old gets updated', async () => {
  const dir = project(
    expo({
      'rn-neo': '^0.3.0',
      'react-native-reanimated': '4.7.1',
      'react-native-worklets': '0.13.3',
      '@expo/vector-icons': '15.0.0',
    })
  );
  await run(dir, ['add', 'sign-in', '--yes']);
  assert.equal(read(dir, 'installed.txt'), 'npx expo install rn-neo@latest\n');
});

test('the Babel step is skipped when the plugin is there', async () => {
  const dir = project({
    ...bare('0.89.1'),
    'babel.config.js': "plugins: ['react-native-worklets/plugin']",
  });
  const { stdout } = await run(dir, ['add', 'sign-in']);
  assert.doesNotMatch(stdout, /babel/);
});

test('files go where the app keeps its components', async () => {
  const inSrc = project({ ...expo(), 'src/app/index.tsx': '' });
  await run(inSrc, ['add', 'sign-in']);
  assert.ok(!missing(inSrc, 'src/components/blocks/sign-in.tsx'));

  const atRoot = project({ ...expo(), 'src/x.ts': '', 'components/a.tsx': '' });
  await run(atRoot, ['add', 'sign-in']);
  assert.ok(!missing(atRoot, 'components/blocks/sign-in.tsx'));

  const chosen = project(expo());
  await run(chosen, ['add', 'sign-in', '--path', 'ui']);
  assert.ok(!missing(chosen, 'ui/sign-in.tsx'));
});

test('a changed file is only replaced with --overwrite', async () => {
  const file = 'components/blocks/sign-in.tsx';
  const dir = project({ ...expo(), [file]: '// mine\n' });

  const refused = await run(dir, ['add', 'sign-in', '--yes']);
  assert.equal(refused.code, 1);
  assert.match(refused.stderr, /--overwrite/);
  assert.equal(read(dir, file), '// mine\n');
  assert.ok(missing(dir, 'installed.txt'));

  assert.equal((await run(dir, ['add', 'sign-in', '--overwrite'])).code, 0);
  assert.equal(read(dir, file), '// expo icons\n');
  assert.match((await run(dir, ['add', 'sign-in'])).stdout, /up to date/);
});

test('notes say which block they are about', async () => {
  const dir = project(expo());
  const { stdout } = await run(dir, ['add', 'sign-in', 'sign-up', '-y']);
  assert.match(stdout, /^- Hide the header\.$/m);
  assert.match(stdout, /^- sign-up: Show the terms\.$/m);
});

test('--dry-run changes nothing', async () => {
  const dir = project(expo());
  const { stdout } = await run(dir, ['add', 'sign-in', '-y', '--dry-run']);
  assert.match(stdout, /npx expo install/);
  assert.ok(missing(dir, 'components'));
  assert.ok(missing(dir, 'installed.txt'));
});

test('--json prints only JSON, even while installing', async () => {
  const dir = project(expo());
  const { stdout, stderr } = await run(dir, ['add', 'sign-in', '-y', '--json']);
  const report = JSON.parse(stdout);

  assert.equal(report.packages.installed, true);
  assert.deepEqual(report.files, [
    { name: 'sign-in', path: 'components/blocks/sign-in.tsx', status: 'new' },
  ]);
  assert.match(stderr, /installer output/);
});

test('--icons overrides the choice, and icons the app has win over the default', async () => {
  const chosen = project(expo());
  await run(chosen, ['add', 'sign-in', '--icons', 'bare']);
  assert.equal(
    read(chosen, 'components/blocks/sign-in.tsx'),
    '// bare icons\n'
  );

  const has = project(
    expo({ '@react-native-vector-icons/ionicons': '14.0.2' })
  );
  await run(has, ['add', 'sign-in']);
  assert.equal(read(has, 'components/blocks/sign-in.tsx'), '// bare icons\n');
});

test('a failed install keeps the file and says what to run', async () => {
  const dir = project(expo());
  const { code, stderr } = await run(dir, ['add', 'sign-in', '-y'], {
    FAKE_EXIT: '1',
  });
  assert.equal(code, 1);
  assert.match(stderr, /npx expo install/);
  assert.ok(!missing(dir, 'components/blocks/sign-in.tsx'));

  const json = await run(dir, ['add', 'sign-in', '-y', '--json'], {
    FAKE_EXIT: '1',
  });
  assert.equal(json.code, 1);
  assert.equal(JSON.parse(json.stdout).result, 'install-failed');
  assert.equal(JSON.parse(json.stdout).files[0].status, 'unchanged');
});

test('mistakes get a clear message', async () => {
  const dir = project(expo());
  const message = async (cwd, args, env) => {
    const { code, stderr } = await run(cwd, args, env);
    assert.equal(code, 1);
    assert.doesNotMatch(stderr, /at .*\.mjs/, 'shows a stack trace');
    return stderr;
  };

  assert.match(await message(dir, ['add', 'nope']), /called nope.*sign-in/);
  assert.match(await message(dir, ['add', '../x']), /called \.\.\/x/);
  assert.match(await message(dir, ['add']), /rn-neo@latest add sign-in/);
  assert.match(await message(dir, ['ad']), /Unknown command: ad/);
  assert.match(await message(dir, ['add', '--nope']), /--nope/);
  assert.match(await message(dir, ['add', 'future']), /rn-neo@latest/);
  assert.match(await message(dir, ['add', 'evil', '-y']), /package name/);
  assert.match(
    await message(project({ 'package.json': {} }), ['add', 'sign-in']),
    /no React Native app here/
  );
  assert.match(
    await message(dir, ['list'], { RN_NEO_BLOCKS_URL: 'http://127.0.0.1:1' }),
    /Couldn't reach/
  );
  assert.match(await message(dir, ['add', 'html']), /proxy or login page/);
  assert.match(
    await message(dir, ['add', 'x'], { RN_NEO_BLOCKS_URL: `${url}/nowhere` }),
    /Couldn't find the block list/
  );
  assert.match(
    await message(project({ 'package.json': '{,}' }), ['add', 'sign-in']),
    /package\.json/
  );
  assert.match(
    await message(project({ ...expo(), components: '' }), ['add', 'sign-in']),
    /components/
  );
  assert.ok(missing(dir, 'components'));

  const { stdout } = await run(dir, ['add', 'html', '--json']);
  assert.match(JSON.parse(stdout).error, /proxy/);
});

test('list shows every block', async () => {
  assert.match((await run(root, ['list'])).stdout, /sign-in +Email and pass/);
  const { stdout } = await run(root, ['list', '--json']);
  assert.equal(JSON.parse(stdout).blocks[0].name, 'sign-in');
});

test('version ranges', () => {
  assert.ok(compare('4.10.0', '4.9.9') > 0);
  assert.equal(compare('4.2', '4.2.0'), 0);
  for (const [version, range, expected] of [
    ['0.86.3', '0.83 - 0.86', true],
    ['0.87.0', '0.83 - 0.86', false],
    ['0.10.5', '0.9.x || 0.10.x', true],
    ['0.11.1', '0.10.x - 0.11.x', true],
    ['0.14.0', '0.13.x', false],
    ['1.0.0', '>=0.7.0', true],
    ['0.6.9', '>=0.7.0', false],
    ['9.9.9', '*', true],
  ]) {
    assert.equal(inRange(version, range), expected, `${version} in ${range}`);
  }
});
