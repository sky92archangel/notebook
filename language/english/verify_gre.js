const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '极品GRE红宝书.txt');
const DST = path.join(__dirname, '极品GRE红宝书.md');

function parseTSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    if (ch === '"') {
      i++;
      let j = i;
      while (j < n) {
        if (text[j] === '"') {
          if (text[j + 1] === '"') { j += 2; }
          else break;
        } else j++;
      }
      field += text.slice(i, j).replace(/""/g, '"');
      i = j + 1;
    } else if (ch === '\t') {
      row.push(field); field = ''; i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field); field = '';
      if (ch === '\r' && text[i + 1] === '\n') i++;
      rows.push(row); row = []; i++;
    } else {
      let j = i;
      while (j < n) {
        const c = text[j];
        if (c === '\t' || c === '\n' || c === '\r' || c === '"') break;
        j++;
      }
      field += text.slice(i, j);
      i = j;
    }
  }
  if (field !== '' || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

const src = parseTSV(fs.readFileSync(SRC, 'utf8'));

const mdLines = fs.readFileSync(DST, 'utf8').split('\n');
const entries = [];
let cur = null;
let pendingSection = null;
for (const line of mdLines) {
  if (line.startsWith('## ') && line !== '## ') {
    if (cur) entries.push(cur);
    const head = line.slice(3);
    const sp = head.indexOf(' ');
    cur = { word: head.slice(0, sp), phonetic: head.slice(sp + 1), brief: '', ying: '', etym: '', detail: '', memo: '', sound: '' };
    pendingSection = null;
  } else if (cur) {
    if (line === '---') {
      if (pendingSection) cur[pendingSection] = '';
      entries.push(cur); cur = null; pendingSection = null;
    } else if (line === '**【英】释义与考点**：') {
      pendingSection = 'ying';
    } else if (line === '**词源**：') {
      pendingSection = 'etym';
    } else if (line === '**详解**：') {
      pendingSection = 'detail';
    } else if (line.startsWith('**释义**：')) {
      cur.brief = line.slice('**释义**：'.length); pendingSection = null;
    } else if (line.startsWith('**助记**：')) {
      cur.memo = line.slice('**助记**：'.length); pendingSection = null;
    } else if (line.startsWith('**音频**：')) {
      cur.sound = line.slice('**音频**：'.length); pendingSection = null;
    } else if (line !== '' && pendingSection) {
      cur[pendingSection] = line; pendingSection = null;
    }
  }
}
if (cur) entries.push(cur);

if (entries.length !== src.length) {
  console.error('条目数不一致: src=' + src.length + ' md=' + entries.length);
  process.exit(1);
}

let diffs = 0;
const sample = [];
for (let i = 0; i < src.length; i++) {
  const a = src[i];
  const b = entries[i];
  const ba = [a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]];
  const bb = [b.word, b.phonetic, b.brief, b.ying, b.etym, b.detail, b.memo, b.sound];
  for (let c = 0; c < 8; c++) {
    if (ba[c] !== bb[c]) {
      diffs++;
      if (sample.length < 5) {
        sample.push({ line: i + 1, col: c + 1, src: String(ba[c]).slice(0, 60), md: String(bb[c]).slice(0, 60) });
      }
    }
  }
}
if (diffs === 0) {
  console.log('VERIFIED: ' + src.length + ' entries x 8 fields, 0 differences');
} else {
  console.error('DIFFS: ' + diffs);
  console.error(JSON.stringify(sample, null, 2));
  process.exit(1);
}
