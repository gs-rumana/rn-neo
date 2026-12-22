#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs, styleText } from 'node:util';

import {
  CliError,
  checkSupport,
  compare,
  currentVersion,
  findApp,
  installPlan,
  needsBabelPlugin,
  readJson,
} from './packages.mjs';

/** Set RN_NEO_BLOCKS_URL to use a local copy of the blocks site. */
const SITE = process.env.RN_NEO_BLOCKS_URL ?? 'https://blocks.rn-neo.dev';
const FORMAT = 1;

const HELP = `Usage
  npx rn-neo@latest add <block...>   Copy blocks into your app
  npx rn-neo@latest list             Show every block

Options for add
  --path <folder>       Where to put the files. Default: components/blocks,
                        or src/components/blocks if your code lives in src
  --icons <expo|bare>   Use @expo/vector-icons or @react-native-vector-icons.
                        Default: the one that fits your app
  -y, --yes             Install missing packages without asking
  --overwrite           Replace files you have changed
  --dry-run             Show what would happen and change nothing

Options for both
  --json                Print JSON and never ask anything

Blocks: ${SITE}
`;

const bold = (text) => (process.stdout.isTTY ? styleText('bold', text) : text);

async function getJson(file) {
  const url = `${SITE}/r/${file}.json`;
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  } catch {
    throw new CliError(`Couldn't reach ${SITE}. Check your connection.`);
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new CliError(`${url} answered ${response.status}.`);

  const json = await response.json().catch(() => {
    throw new CliError(
      `${url} didn't answer with block data. A proxy or login page may be in the way.`
    );
  });
  if (json.format !== FORMAT) {
    throw new CliError(
      'This version of rn-neo is too old for these blocks. Run npx rn-neo@latest instead.'
    );
  }
  return json;
}

async function getIndex() {
  const index = await getJson('index');
  if (!index) throw new CliError(`Couldn't find the block list on ${SITE}.`);
  return index;
}

async function getBlocks(names) {
  const found = await Promise.all(
    names.map((name) => (/^[a-z0-9-]+$/.test(name) ? getJson(name) : null))
  );
  const unknown = names.filter((_, index) => !found[index]);
  if (unknown.length > 0) {
    const { blocks } = await getIndex();
    const all = blocks.map(({ name }) => name).join(', ');
    throw new CliError(
      `There is no block called ${unknown.join(' or ')}. Blocks: ${all}`
    );
  }
  return found;
}

function blocksFolder(app, cwd, chosen) {
  if (chosen) return path.resolve(cwd, chosen);

  const has = (folder) => existsSync(path.join(app.dir, folder));
  const root = path.join('components', 'blocks');
  const src = path.join('src', root);
  if (has(root)) return path.join(app.dir, root);
  const inSrc =
    has(src) || has('src/components') || (has('src') && !has('components'));
  return path.join(app.dir, inSrc ? src : root);
}

/** Expo's icons also work in bare apps that set them up, so what's there wins. */
function iconSet(app, icons) {
  if (app.listed[icons.expo]) return 'expo';
  if (app.listed[icons.bare]) return 'bare';
  return app.expo ? 'expo' : 'bare';
}

function checkPackageName(name) {
  // These end up in a shell command.
  if (!/^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(name)) {
    throw new CliError(`Unexpected package name: ${name}`);
  }
}

/** Everything `add` is about to do, worked out before anything changes. */
async function plan(names, options, cwd) {
  const app = findApp(cwd);
  if (!app) {
    throw new CliError(
      "There is no React Native app here. Run this in the folder with your app's package.json."
    );
  }

  const blocks = await getBlocks(names);
  const folder = blocksFolder(app, cwd, options.path);

  const needed = new Map();
  const files = blocks.map((block) => {
    const set = options.icons ?? iconSet(app, block.icons ?? {});
    const packages = { ...block.packages };
    if (block.icons) packages[block.icons[set]] = '*';
    for (const [name, minimum] of Object.entries(packages)) {
      checkPackageName(name);
      const known = needed.get(name) ?? '*';
      if (minimum === '*') needed.set(name, known);
      else if (known === '*' || compare(minimum, known) > 0) {
        needed.set(name, minimum);
      }
    }

    const file = path.join(folder, `${block.name}.tsx`);
    const source = block.sources[set];
    const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
    return {
      name: block.name,
      path: path.relative(cwd, file),
      file,
      source,
      status:
        current === null ? 'new' : current === source ? 'unchanged' : 'changed',
    };
  });

  const missing = [...needed.keys()].filter((name) => !app.listed[name]);
  const outdated = [...needed]
    .filter(([name, minimum]) => app.listed[name] && minimum !== '*')
    .map(([name, minimum]) => ({
      name,
      minimum,
      version: currentVersion(app, name),
    }))
    .filter(({ version, minimum }) => version && compare(version, minimum) < 0);

  // An old rn-neo can be updated on its own. Native packages can't.
  checkSupport(
    app,
    missing,
    outdated.filter(({ name }) => name !== 'rn-neo')
  );
  if (outdated.length > 0) missing.push('rn-neo@latest');

  const { command, warnings } = await installPlan(app, missing);

  return { app, blocks, files, missing, command, warnings };
}

async function ask(question, fallback) {
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  // Nothing has been changed yet when questions are asked, so just leave.
  prompt.on('close', () => process.exit(130));
  const answer = await prompt.question(
    `${question} ${fallback ? '(Y/n)' : '(y/N)'} `
  );
  prompt.removeAllListeners('close');
  prompt.close();
  return answer.trim() ? /^y(es)?$/i.test(answer.trim()) : fallback;
}

function nextSteps({ app, blocks, missing }) {
  const steps = [];
  if (needsBabelPlugin(app)) {
    steps.push(
      "Add 'react-native-worklets/plugin' as the last plugin in babel.config.js, then restart Metro with --reset-cache."
    );
  }
  if (missing.some((name) => !name.startsWith('rn-neo'))) {
    steps.push(
      app.expo
        ? 'If you use a development build, rebuild it.'
        : 'The new packages include native code. Run `pod install` in the ios folder and rebuild the app.'
    );
  }
  const notes = new Map();
  for (const { name, notes: own } of blocks) {
    for (const note of own) notes.set(note, [...(notes.get(note) ?? []), name]);
  }
  for (const [note, names] of notes) {
    steps.push(
      // Say which blocks a note is about, unless it is about all of them.
      names.length === blocks.length ? note : `${names.join(', ')}: ${note}`
    );
  }
  return steps;
}

const list = (items) => items.map((item) => `  ${item}`).join('\n');

async function add(names, options) {
  if (names.length === 0) {
    throw new CliError(
      'Say which block to add, like: npx rn-neo@latest add sign-in\nRun npx rn-neo@latest list to see them all.'
    );
  }

  const cwd = process.cwd();
  const work = await plan([...new Set(names)], options, cwd);
  const { app, blocks, files, missing, command, warnings } = work;
  const canAsk = !options.json && process.stdin.isTTY && process.stdout.isTTY;
  const say = options.json ? () => {} : console.log;

  if (options['dry-run']) {
    if (!options.json) {
      say(
        `${bold('Files')}\n${list(files.map((f) => `${f.path} (${f.status})`))}`
      );
      if (command) say(`${bold('Missing packages')}\n  ${command}`);
      for (const warning of warnings) say(`Warning: ${warning}`);
    }
    return report('dry-run');
  }

  for (const file of files.filter(({ status }) => status === 'changed')) {
    if (options.overwrite) continue;
    if (!canAsk) {
      throw new CliError(
        `${file.path} already exists and is different. Pass --overwrite to replace it.`
      );
    }
    if (!(await ask(`${file.path} already exists. Replace it?`, false))) {
      file.status = 'skipped';
    }
  }

  for (const warning of warnings) say(`Warning: ${warning}\n`);

  let install = Boolean(command && options.yes);
  if (command && !install && canAsk) {
    say(
      `${missing.length === 1 ? 'This package is' : 'These packages are'} missing or too old in your app:\n${list(missing)}`
    );
    install = await ask(`Install with "${command}"?`, true);
  }

  for (const { file, path: shown, source, status } of files) {
    if (status === 'new' || status === 'changed') {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, source);
    }
    say(
      {
        new: `Added ${shown}`,
        changed: `Replaced ${shown}`,
        unchanged: `${shown} is already up to date`,
        skipped: `Kept your ${shown}`,
      }[status]
    );
  }

  if (install) {
    say(`\n${command}`);
    // With --json, stdout belongs to the report.
    const stdio = options.json ? ['ignore', 2, 2] : 'inherit';
    const { status } = spawnSync(command, {
      cwd: app.dir,
      shell: true,
      stdio,
    });
    if (status !== 0) {
      const message = `Installing packages failed. Fix the error above, then run:\n  ${command}`;
      if (!options.json) throw new CliError(message);
      process.exitCode = 1;
      return { error: message, ...report('install-failed') };
    }
  } else if (command) {
    say(
      `\n${bold('Not installed yet')}\nThe blocks won't run until you install these packages:\n  ${command}`
    );
  }

  const steps = nextSteps(work);
  if (steps.length > 0) {
    say(`\n${bold('Next')}\n${steps.map((step) => `- ${step}`).join('\n')}`);
  }
  say(
    `\nProps, usage and the colors from the site\n${list(blocks.map(({ name }) => `${SITE}/blocks/${name}`))}`
  );
  return report('done', install);

  function report(result, didInstall = false) {
    return {
      result,
      files: files.map(({ name, path: shown, status }) => ({
        name,
        path: shown,
        status,
      })),
      packages: { missing, installed: didInstall, command },
      warnings,
      nextSteps: nextSteps(work),
      docs: blocks.map(({ name }) => `${SITE}/blocks/${name}.md`),
    };
  }
}

async function showList(options) {
  const { blocks } = await getIndex();
  if (!options.json) {
    const width = Math.max(...blocks.map(({ name }) => name.length)) + 3;
    for (const { name, description } of blocks) {
      console.log(`${bold(name.padEnd(width))}${description}`);
    }
    console.log(`\nSee them running: ${SITE}`);
  }
  return { blocks };
}

async function main() {
  let values, positionals;
  try {
    ({ values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        'path': { type: 'string' },
        'icons': { type: 'string' },
        'yes': { type: 'boolean', short: 'y' },
        'overwrite': { type: 'boolean' },
        'dry-run': { type: 'boolean' },
        'json': { type: 'boolean' },
        'help': { type: 'boolean', short: 'h' },
        'version': { type: 'boolean', short: 'v' },
      },
    }));
  } catch (error) {
    throw new CliError(`${error.message}\n\n${HELP}`);
  }

  const [command, ...names] = positionals;
  if (values.version) {
    const file = path.join(import.meta.dirname, '../package.json');
    return console.log(readJson(file).version);
  }
  if (values.help || !command) return console.log(HELP);
  if (values.icons && !['expo', 'bare'].includes(values.icons)) {
    throw new CliError('--icons takes expo or bare.');
  }

  const commands = {
    add: () => add(names, values),
    list: () => showList(values),
  };
  if (!Object.hasOwn(commands, command)) {
    throw new CliError(`Unknown command: ${command}\n\n${HELP}`);
  }
  const result = await commands[command]();
  if (values.json) console.log(JSON.stringify(result, null, 2));
}

try {
  await main();
} catch (error) {
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ error: error.message }, null, 2));
  } else if (error instanceof CliError || error.syscall) {
    // `syscall` is set when a file couldn't be written.
    console.error(error.message);
  } else {
    throw error;
  }
  process.exitCode = 1;
}
