const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '极品GRE红宝书.txt');
const DST = path.join(__dirname, '极品GRE红宝书.md');

let raw = fs.readFileSync(SRC, 'utf8');
if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);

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
      row.push(field);
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      field = '';
      if (ch === '\r' && text[i + 1] === '\n') i++;
      rows.push(row);
      row = [];
      i++;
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
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const rows = parseTSV(raw);

const bad = [];
rows.forEach((r, idx) => {
  if (r.length !== 9) bad.push({ line: idx + 1, fields: r.length, head: r[0] });
});
if (bad.length) {
  console.error('字段数异常行:', JSON.stringify(bad.slice(0, 10), null, 0));
  process.exit(1);
}

const out = [];
out.push('# 极品GRE红宝书');
out.push('');
out.push('> 词条总数：' + rows.length);
out.push('');
for (const r of rows) {
  const [word, phonetic, brief, ying, etym, detail, memo, sound] = r;
  out.push('## ' + word + ' ' + phonetic);
  out.push('');
  out.push('**释义**：' + brief);
  out.push('');
  if (ying) {
    out.push('**【英】释义与考点**：');
    out.push('');
    out.push(ying);
    out.push('');
  }
  if (etym) {
    out.push('**词源**：');
    out.push('');
    out.push(etym);
    out.push('');
  }
  if (detail) {
    out.push('**详解**：');
    out.push('');
    out.push(detail);
    out.push('');
  }
  if (memo) {
    out.push('**助记**：' + memo);
    out.push('');
  }
  if (sound) {
    out.push('**音频**：' + sound);
    out.push('');
  }
  out.push('---');
  out.push('');
}
fs.writeFileSync(DST, out.join('\n'), 'utf8');
console.log('词条数:', rows.length);
console.log('输出:', DST);
