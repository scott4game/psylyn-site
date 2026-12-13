import {readFileSync,existsSync} from 'node:fs';import assert from 'node:assert/strict';
const html=readFileSync('index.html','utf8');
for(const [,file] of html.matchAll(/(?:src|href)="\.\/([^"?#]+)"/g))assert(existsSync(file),`Missing asset ${file}`);
const ids=new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]));
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert(ids.has(id),`Missing section ${id}`);
assert(!html.includes('/api/'));assert(html.includes('https://psylyn.com/'));console.log('Asset and anchor checks passed');
