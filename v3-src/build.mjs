// KPIrates V3: turns template.html into v3/tpl.js (a small node tree the page draws from) and writes v3/index.html.
// Run `node v3-src/build.mjs` after editing template.html or style.css. v3/app.js is edited directly.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '..', 'KPIRATE LIVE', 'v3');
const src = fs.readFileSync(path.join(here, 'template.html'), 'utf8'), VOID = new Set(['img', 'br', 'input', 'hr']);
const ent = (s) => s.replace(/&nbsp;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const root = { c: [] }, stack = [root], re = /<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
let m, at = 0;
while ((m = re.exec(src))) {
  if (m.index !== at) throw new Error('cannot read template near: ' + src.slice(at, at + 80));
  at = re.lastIndex;
  const top = stack[stack.length - 1];
  if (m[5] !== undefined) { const t = ent(m[5]).replace(/\s*\n\s*/g, ' '); if (t.trim() || (t === ' ' && !m[5].includes('\n'))) top.c.push(t); }
  else if (m[1]) { if (top.n !== m[1]) throw new Error('</' + m[1] + '> closes <' + top.n + '>'); stack.pop(); }
  else if (m[2]) {
    const a = {}; for (const q of m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) a[q[1]] = ent(q[2] ?? '');
    const path_ = (v) => /^{{\s*([\w.]+)\s*}}$/.exec(v)[1];
    const node = m[2] === 'sc-if' ? { i: path_(a.value), c: [] } : m[2] === 'sc-for' ? { f: path_(a.list), as: a.as, c: [] } : { t: m[2], a, c: [] };
    Object.defineProperty(node, 'n', { value: m[2], enumerable: false });
    top.c.push(node); if (!m[4] && !VOID.has(m[2])) stack.push(node);
  }
}
if (stack.length !== 1) throw new Error('unclosed <' + stack.pop().n + '>');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'tpl.js'), '// Built from v3-src/template.html. Do not edit here.\nwindow.V3_TPL=' + JSON.stringify(root.c) + ';\n');
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>KPIrates</title><meta name="robots" content="noindex"><meta name="theme-color" content="#0A1033">
<link rel="manifest" href="/app/manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="/app/icon-32.png"><link rel="apple-touch-icon" href="/app/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..900&amp;display=swap">
<style>
${fs.readFileSync(path.join(here, 'style.css'), 'utf8')}</style></head>
<body><div id="v3"></div><noscript>KPIrates needs JavaScript turned on.</noscript>
<script src="./tpl.js"></script><script src="./districts.js"></script><script src="./app.js"></script><script src="/app/app.js"></script></body></html>
`);
console.log('built', fs.statSync(path.join(out, 'tpl.js')).size, 'bytes of template');
