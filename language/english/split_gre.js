const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const SRC = path.join(DIR, '极品GRE红宝书.md');

const lines = fs.readFileSync(SRC, 'utf8').split('\n');

const first = lines.findIndex(l => l.startsWith('## '));
const bodyLines = lines.slice(first);

const blocks = [];
let cur = null;
for (const l of bodyLines) {
  if (l.startsWith('## ')) {
    if (cur) blocks.push(cur);
    cur = [l];
  } else if (cur) {
    cur.push(l);
  }
}
if (cur) blocks.push(cur);

function headOf(block) {
  const rest = block[0].slice(3);
  const sp = rest.indexOf(' ');
  return sp === -1 ? rest : rest.slice(0, sp);
}

function letterOf(block) {
  const ch = headOf(block)[0].toLowerCase();
  return ch >= 'a' && ch <= 'z' ? ch : null;
}

const groups = new Map();
let nonLetter = 0;
for (const b of blocks) {
  const L = letterOf(b);
  if (!L) { nonLetter++; console.error('非字母开头词条: ' + b[0]); continue; }
  if (!groups.has(L)) groups.set(L, []);
  groups.get(L).push(b);
}

let total = 0;
for (const L of 'abcdefghijklmnopqrstuvwxyz') {
  const bs = groups.get(L) || [];
  total += bs.length;
  const out = [];
  out.push('# 极品GRE红宝书 - ' + L.toUpperCase());
  out.push('');
  out.push('> 词条数：' + bs.length);
  out.push('');
  for (const b of bs) out.push(...b);
  fs.writeFileSync(path.join(DIR, '极品GRE红宝书-' + L.toUpperCase() + '.md'), out.join('\n'), 'utf8');
  console.log(L.toUpperCase() + ': ' + bs.length);
}
console.log('合计: ' + total + ' / ' + blocks.length + (nonLetter ? '，非字母: ' + nonLetter : ''));

let sorted = true;
let prev = '';
for (const b of blocks) {
  const w = headOf(b).toLowerCase();
  if (w < prev) { sorted = false; break; }
  prev = w;
}
const recombined = [];
for (const b of blocks) recombined.push(...b);
const identical = bodyLines.join('\n') === recombined.join('\n');
console.log('原文件按字母序: ' + (sorted ? '是' : '否') + '；重组与原文一致: ' + identical);
