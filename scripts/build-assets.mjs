#!/usr/bin/env node
// Minify every first-party stylesheet and script into a sibling .min file.
//
//   css/aurora.css        -> css/aurora.min.css
//   js/site.js            -> js/site.min.js
//   css/pages/home.css    -> css/pages/home.min.css
//
// The HTML pages load the .min files. The un-minified files are the source:
// edit those, then run `npm run build:assets` and commit both.
// `npm run check:assets` exits 1 if any .min file is missing or out of date.
//
// clean-css runs at level 1 only (no rule merging or reordering), and terser keeps
// top-level names, so globals used from inline handlers (onclick="filterPosts(...)")
// keep working.

import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import CleanCSS from 'clean-css';
import { minify } from 'terser';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const check = process.argv.includes('--check');

function walk(dir, ext) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, ext));
    else if (name.endsWith(ext) && !name.endsWith('.min' + ext)) out.push(p);
  }
  return out;
}

const css = new CleanCSS({ level: 1, returnPromise: false });
let stale = 0;
let written = 0;

async function build(src, ext) {
  const dest = src.slice(0, -ext.length) + '.min' + ext;
  const input = readFileSync(src, 'utf8');
  let output;
  if (ext === '.css') {
    const r = css.minify(input);
    if (r.errors.length) throw new Error(`${relative(root, src)}: ${r.errors.join('; ')}`);
    output = r.styles + '\n';
  } else {
    const r = await minify(input, { compress: true, mangle: true, toplevel: false, format: { comments: false } });
    output = r.code + '\n';
  }
  const current = existsSync(dest) ? readFileSync(dest, 'utf8') : null;
  if (current === output) return;
  if (check) {
    console.error(`stale: ${relative(root, dest)}`);
    stale++;
  } else {
    writeFileSync(dest, output);
    written++;
    console.log(`${relative(root, src)} -> ${relative(root, dest)} (${input.length} -> ${output.length} bytes)`);
  }
}

for (const f of walk(join(root, 'css'), '.css')) await build(f, '.css');
for (const f of walk(join(root, 'js'), '.js')) await build(f, '.js');

if (check) {
  if (stale) { console.error(`${stale} minified file(s) out of date. Run: npm run build:assets`); process.exit(1); }
  console.log('All minified assets are up to date.');
} else {
  console.log(written ? `${written} file(s) written.` : 'Nothing to do; all minified assets are up to date.');
}
