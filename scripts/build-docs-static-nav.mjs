#!/usr/bin/env node
/* Pre-render the documentation sidebar tree and the prev / next links into
   every documentation page, from the same manifest js/docs-tree.js draws.

     node scripts/build-docs-static-nav.mjs      (or: npm run build:docs-nav)

   Run it after adding, moving or renaming a page in js/docs-tree.js, alongside
   build-docs-breadcrumbs.mjs.

   Why: docs-tree.js builds the tree and prev / next in the browser. Crawlers that
   don't run JavaScript (Semrush, Bing, the first pass of Google) saw only a short
   hand-written list, so guide steps and specs pages looked orphaned and four
   clicks deep. The markup written here is the same rows and collapsed branches
   docs-tree.js renders for that page, minus the chevron buttons and filter
   attributes, which only matter once the script runs; docs-tree.js rebuilds
   both on load. Kept lean so the pages' text-to-HTML ratio stays healthy.
   Node built-ins only. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = fs.readFileSync(path.join(ROOT, 'js/docs-tree.js'), 'utf8');
const start = src.indexOf('const TREE = ');
const end = src.indexOf('const productKey');
const DOCS_ROOT = '/resources/documentation';
const TREE = new Function('DOCS_ROOT', 'return (' + src.slice(start + 13, end).trim().replace(/;$/, '') + ');')(DOCS_ROOT);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RN_SHOWN = 3;

const NAV_RE = /(<nav class="doc-toc doc-toc--pages"[^>]*>)[\s\S]*?(<\/nav>)/;
const PN_RE = /<nav class="doc-prevnext" data-doc-prevnext[^>]*>[\s\S]*?<\/nav>/;

let written = 0;
let missingHost = [];

for (const tree of Object.values(TREE)) {
  const href = (p) => (p.path ? tree.root + '/' + p.path : tree.root);
  const flat = [];
  tree.pages.forEach((p) => { flat.push(p); (p.children || []).forEach((c) => flat.push(c)); });

  for (const current of flat) {
    const file = path.join(ROOT, href(current).replace(/^\//, '') + '.html');
    if (!fs.existsSync(file)) continue;
    const parent = tree.pages.find((p) => (p.children || []).includes(current)) || null;
    const cur = (p) => (p === current ? ' class="is-current" aria-current="page"' : '');

    // 1. The tree, as docs-tree.js section 1 renders it.
    let nav = '';
    for (const p of tree.pages) {
      const kids = p.children || [];
      const link = `<a href="${href(p)}"${cur(p)}>${esc(p.title)}</a>`;
      if (!kids.length) { nav += `\n        <div class="doc-tree-row">${link}</div>`; continue; }
      const onBranch = p === current || p === parent;
      nav += `\n        <div class="doc-tree-row">${link}</div>`;
      const isRN = p.path === 'release-notes' && kids.length > RN_SHOWN + 1;
      let sub = '';
      kids.forEach((c, ci) => {
        if (isRN && ci >= RN_SHOWN && c !== current) return;
        const step = /^Step (\d+)\s*[\u2014-]\s*(.+)$/.exec(c.title);
        const label = step ? `<span class="doc-tree-num">${step[1]}</span>${esc(step[2])}` : esc(c.title);
        sub += `<a href="${href(c)}"${cur(c)}>${label}</a>`;
      });
      if (isRN) sub += `<a class="doc-tree-more" href="${href(p)}">All ${kids.length} versions \u2192</a>`;
      nav += `\n        <div class="doc-tree-children"${onBranch ? '' : ' hidden'}>${sub}</div>`;
    }

    // 2. Prev / next, as docs-tree.js section 4 renders it.
    const i = flat.indexOf(current);
    const pn = (p, dir) => `<a class="doc-prevnext-link doc-prevnext-link--${dir}" href="${href(p)}"><span class="doc-prevnext-dir">${dir === 'prev' ? 'Previous' : 'Next'}</span><span class="doc-prevnext-title">${esc(p.title)}</span></a>`;
    const links = (i > 0 ? pn(flat[i - 1], 'prev') : '') + (i < flat.length - 1 ? pn(flat[i + 1], 'next') : '');
    const pnHtml = `<nav class="doc-prevnext" data-doc-prevnext aria-label="Page navigation">${links}</nav>`;

    const html = fs.readFileSync(file, 'utf8');
    if (!NAV_RE.test(html) || !PN_RE.test(html)) { missingHost.push(path.relative(ROOT, file)); }
    const out = html.replace(NAV_RE, (_, open, close) => open + nav + '\n      ' + close).replace(PN_RE, pnHtml);
    if (out !== html) { fs.writeFileSync(file, out); written++; }
  }
}

console.log(`${written} documentation page(s) updated.`);
if (missingHost.length) console.log('No tree or prev/next host on:\n  ' + missingHost.join('\n  '));
