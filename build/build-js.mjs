import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const buildTargets = [
  {
    source: path.join(projectRoot, 'source', 'scripts', 'browser'),
    output: path.join(projectRoot, 'docs', 'scripts', 'browser'),
    entryNames: '[name].min',
    extensions: ['.js', '.mjs', '.cjs'],
    platform: 'browser',
    format: 'esm',
    outExtension: { '.js': '.js' },
    external: ['https://*'],
  },
  {
    source: path.join(projectRoot, 'source', 'themes'),
    output: path.join(projectRoot, 'docs', 'themes'),
    entryNames: '[name]/[name].min',
    extensions: ['.css'],
    platform: 'browser',
    format: 'esm',
    outExtension: { '.css': '.css' },
    external: [],
  },
  {
    source: path.join(projectRoot, 'source', 'scripts', 'node'),
    output: path.join(projectRoot, 'docs', 'scripts', 'node'),
    entryNames: '[name].min',
    extensions: ['.js', '.mjs', '.cjs'],
    platform: 'node',
    format: 'esm',
    outExtension: { '.js': '.mjs' },
    external: [],
  },
];

async function getEntries(sourceRoot, extensions) {
  const entries = {};
  const addEntry = (name, entry) => {
    if (Object.prototype.hasOwnProperty.call(entries, name)) {
      throw new Error(`Duplicate build output name "${name}" in ${sourceRoot}`);
    }
    entries[name] = entry;
  };
  const items = await readdir(sourceRoot, { withFileTypes: true });
  const isInput = (filename) =>
    extensions.some((extension) => filename.endsWith(extension)) &&
    !filename.endsWith('.min.js');

  for (const item of items) {
    const itemPath = path.join(sourceRoot, item.name);
    if (item.isFile() && isInput(item.name)) {
      addEntry(path.parse(item.name).name, itemPath);
      continue;
    }

    if (!item.isDirectory()) {
      continue;
    }

    const files = await readdir(itemPath, { withFileTypes: true });
    const entryFiles = files
      .filter((file) => file.isFile() && isInput(file.name))
      .map((file) => file.name);
    const entryName = extensions
      .map((extension) => `${item.name}${extension}`)
      .find((filename) => entryFiles.includes(filename))
      || extensions
        .map((extension) => `index${extension}`)
        .find((filename) => entryFiles.includes(filename))
      || (entryFiles.length === 1 ? entryFiles[0] : null);

    if (!entryName) {
      if (entryFiles.length > 1) {
        throw new Error(`Multiple entry files found in ${itemPath}; add a named entry file or index file.`);
      }
      continue;
    }

    addEntry(item.name, path.join(itemPath, entryName));
  }

  return entries;
}

async function buildTarget(target) {
  const entryPoints = await getEntries(target.source, target.extensions);
  if (Object.keys(entryPoints).length === 0) {
    console.log(`No build entries found in ${target.source}; skipping.`);
    return;
  }

  await mkdir(target.output, { recursive: true });
  await build({
    entryPoints,
    outdir: target.output,
    entryNames: target.entryNames,
    outExtension: target.outExtension,
    bundle: true,
    minify: true,
    platform: target.platform,
    format: target.format,
    external: target.external,
  });

  console.log(`Built ${Object.keys(entryPoints).length} entr${Object.keys(entryPoints).length === 1 ? 'y' : 'ies'} in ${target.output}`);
}

async function main() {
  for (const target of buildTargets) {
    await buildTarget(target);
  }
}

main().catch((error) => {
  console.error('Failed to build runtime libraries:', error);
  process.exitCode = 1;
});
