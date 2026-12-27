// Every link to a page on data. or www. ends in "/", so no click or crawl goes through a redirect.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const fix = (url) => {
  const [, base, tail = ''] = url.match(/^([^?#]*)([?#].*)?$/);
  if (base.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(base.split('/').pop())) return url;
  return `${base}/${tail}`;
};
const LINK = /href="((?:https:\/\/(?:www|data)\.libertyces\.com(?:\/[^"]*)?)|\/(?!\/)[^"]*)"/g;
let changed = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { walk(path); continue; }
    if (!path.endsWith('.html')) continue;
    const before = readFileSync(path, 'utf8');
    const after = before.replace(LINK, (m, url) => { const next = fix(url); if (next !== url) changed++; return `href="${next}"`; });
    if (after !== before) writeFileSync(path, after);
  }
};
walk('dist');
console.log(`trailing-slash: ${changed} links fixed`);
