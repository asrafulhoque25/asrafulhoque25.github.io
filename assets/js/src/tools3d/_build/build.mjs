// Bundle the 3D tool pages: one small module per tool, three.js in a shared chunk
import * as esbuild from 'esbuild';
import { readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(HERE, '..');
const OUT = resolve(HERE, '../../../t3d');
const only = process.argv.slice(2);
const entries = readdirSync(`${SRC}/tools`).filter((f) => f.endsWith('.js')).filter((f) => !only.length || only.includes(f.replace('.js', '')));
rmSync(OUT, { recursive: true, force: true });
await esbuild.build({
  entryPoints: readdirSync(`${SRC}/tools`).filter((f) => f.endsWith('.js')).map((f) => `${SRC}/tools/${f}`),
  outdir: OUT,
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
  chunkNames: 'chunks/[name]-[hash]',
  nodePaths: [resolve(HERE, 'node_modules')],
  legalComments: 'eof', // keep the MIT license notices of three.js and pdf-lib
  banner: { js: '/* 3D tools for asrafulhoque25.github.io. Source: assets/js/src/tools3d/ (three.js and pdf-lib, MIT license) */' },
  logLevel: 'warning',
});
console.log('built', entries.length, 'tools');
