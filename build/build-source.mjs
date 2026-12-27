import { copyFile, readFile, readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const buildTargets = [
  {
    source: path.join(projectRoot, 'source', 'scripts', 'browser'),
    output: path.join(projectRoot, 'docs', 'scripts', 'browser'),
    entryNames: '[name]/[name].min',
    extensions: ['.js', '.mjs', '.cjs'],
    platform: 'browser',
    format: 'esm',
    outExtension: { '.js': '.js' },
    external: ['https://*'],
  },
  {
    source: path.join(projectRoot, 'source', 'views'),
    output: path.join(projectRoot, 'docs', 'views'),
    entryNames: '[name]/[name].min',
    extensions: ['.js', '.mjs', '.cjs'],
    platform: 'browser',
    format: 'iife',
    outExtension: { '.js': '.js' },
    external: [],
  },
  {
    source: path.join(projectRoot, 'source', 'themes'),
    output: path.join(projectRoot, 'docs', 'themes'),
    entryNames: '[name]/[name].min',
    extensions: ['.css'],
    platform: 'browser',
    format: 'esm',
    unminifiedEntryNames: '[name]/[name]',
    outExtension: { '.css': '.css' },
    external: [],
    banner: { css: '/* Elevate Theme | https://vstechapps.github.io/elevate */' },
  },
  {
    source: path.join(projectRoot, 'source', 'scripts', 'node'),
    output: path.join(projectRoot, 'docs', 'scripts', 'node'),
    entryNames: '[name]/[name].min',
    extensions: ['.js', '.mjs', '.cjs'],
    platform: 'node',
    format: 'esm',
    outExtension: { '.js': '.mjs' },
    external: [],
  },
];

async function getEntries(sourceRoot, extensions) {
  const entries = {};
  const sourceBundles = [];
  const addName = (name) => {
    if (Object.prototype.hasOwnProperty.call(entries, name) ||
        sourceBundles.some((bundle) => bundle.name === name)) {
      throw new Error(`Duplicate build output name "${name}" in ${sourceRoot}`);
    }
  };
  const addEntry = (name, entry) => {
    addName(name);
    entries[name] = entry;
  };
  const items = await readdir(sourceRoot, { withFileTypes: true });
  const hasSupportedExtension = (filename) =>
    extensions.some((extension) => filename.endsWith(extension));
  const isInput = (filename) =>
    hasSupportedExtension(filename) && !filename.endsWith('.min.js');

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
    const manifestFile = files.find((file) => file.isFile() && file.name === 'index.json');
    if (manifestFile) {
      const manifestPath = path.join(itemPath, manifestFile.name);
      let manifest;
      try {
        manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
      } catch (error) {
        throw new Error(`Invalid source manifest ${manifestPath}: ${error.message}`);
      }
      if (!Array.isArray(manifest.files) || manifest.files.length === 0 ||
          manifest.files.some((file) => typeof file !== 'string' || !hasSupportedExtension(file))) {
        throw new Error(`The source manifest ${manifestPath} must have a non-empty "files" array of supported source files.`);
      }
      if (manifest.target !== undefined &&
          (typeof manifest.target !== 'string' ||
           path.basename(manifest.target) !== manifest.target ||
           !hasSupportedExtension(manifest.target))) {
        throw new Error(`The "target" in ${manifestPath} must be a filename with a supported extension.`);
      }
      addName(item.name);
      sourceBundles.push({
        name: item.name,
        root: itemPath,
        files: manifest.files,
        target: manifest.target,
      });
      continue;
    }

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
        throw new Error(`Multiple entry files found in ${itemPath}; add a named entry file, index file, or index.json manifest.`);
      }
      continue;
    }

    addEntry(item.name, path.join(itemPath, entryName));
  }

  return { entries, sourceBundles };
}

async function buildSourceBundle(target, sourceBundle) {
  const sourcePaths = sourceBundle.files.map((source) => {
    const absolutePath = path.resolve(sourceBundle.root, source);
    const relativePath = path.relative(sourceBundle.root, absolutePath);
    if (relativePath === '..' || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
      throw new Error(`Source path escapes library directory: ${source}`);
    }
    return absolutePath;
  });
  const contents = (await Promise.all(sourcePaths.map((source) => readFile(source, 'utf8'))))
    .join('\n;\n');
  const inputExtension = path.extname(sourcePaths[0]);
  const outputExtension = target.outExtension[inputExtension] || inputExtension;
  const outputName = sourceBundle.target || `${sourceBundle.name}.min${outputExtension}`;
  const outputDirectory = path.join(target.output, sourceBundle.name);
  const output = path.join(outputDirectory, outputName);

  await mkdir(outputDirectory, { recursive: true });
  await build({
    stdin: {
      contents,
      resolveDir: sourceBundle.root,
      sourcefile: `${sourceBundle.name}.bundle${inputExtension}`,
      loader: inputExtension === '.css' ? 'css' : 'js',
    },
    outfile: output,
    bundle: false,
    minify: true,
    platform: target.platform,
  });

  console.log(`Built ${path.relative(projectRoot, output)} from ${sourceBundle.files.length} ordered inputs`);
}

async function buildTarget(target) {
  const { entries: entryPoints, sourceBundles } = await getEntries(
    target.source,
    target.extensions
  );
  if (Object.keys(entryPoints).length === 0 && sourceBundles.length === 0) {
    console.log(`No build entries found in ${target.source}; skipping.`);
    return;
  }

  await mkdir(target.output, { recursive: true });
  if (Object.keys(entryPoints).length > 0) {
    const options = {
      entryPoints,
      outdir: target.output,
      entryNames: target.entryNames,
      outExtension: target.outExtension,
      bundle: true,
      minify: true,
      platform: target.platform,
      format: target.format,
      external: target.external,
      banner: target.banner,
    };
    await build(options);
    if (target.unminifiedEntryNames) {
      await build({
        ...options,
        entryNames: target.unminifiedEntryNames,
        minify: false,
      });
    }

    console.log(`Built ${Object.keys(entryPoints).length} entr${Object.keys(entryPoints).length === 1 ? 'y' : 'ies'} in ${target.output}`);
  }

  for (const sourceBundle of sourceBundles) {
    await buildSourceBundle(target, sourceBundle);
  }
}

async function copyDocumentationFiles(sourceRoot, outputRoot) {
  const entries = await readdir(sourceRoot, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(sourceRoot, entry.name);
    const outputPath = path.join(outputRoot, entry.name);

    if (entry.isDirectory()) {
      await copyDocumentationFiles(sourcePath, outputPath);
    } else if (entry.isFile() && ['.html', '.md'].includes(path.extname(entry.name).toLowerCase())) {
      await mkdir(path.dirname(outputPath), { recursive: true });
      await copyFile(sourcePath, outputPath);
      console.log(`Copied ${path.relative(projectRoot, sourcePath)} to ${path.relative(projectRoot, outputPath)}`);
    }
  }
}

async function main() {
  for (const target of buildTargets) {
    await buildTarget(target);
  }
  await copyDocumentationFiles(
    path.join(projectRoot, 'source'),
    path.join(projectRoot, 'docs')
  );
}

main().catch((error) => {
  console.error('Failed to build source artifacts:', error);
  process.exitCode = 1;
});
