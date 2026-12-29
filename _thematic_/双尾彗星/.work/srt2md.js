const fs = require('fs');
const path = require('path');

const SRC = 'E:/NOTE/notebook/_thematic_/双尾彗星/source';
const DST = 'E:/NOTE/notebook/_thematic_/双尾彗星/notes';
const pending = JSON.parse(fs.readFileSync(path.join(__dirname, 'pending.json'), 'utf-8'));

// Extract title from filename like "004.双尾彗星..._816546360_zh"
function getTitle(fname) {
  let t = fname.replace(/\.srt$/, '');
  t = t.replace(/^\d+\./, ''); // remove index
  t = t.replace(/_zh$/, '');
  t = t.replace(/_(\d+)$/, ''); // remove id
  return t;
}

function parseTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function processFile(fname) {
  const full = path.join(SRC, fname);
  const content = fs.readFileSync(full, 'utf-8');
  const lines = content.split(/\r?\n/);
  
  const subtitles = [];
  let currentTime = 0;
  let currentText = '';
  
  // Simple SRT parser
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^\d+$/.test(line)) continue; // index
    if (line.includes('-->')) {
      const match = line.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->/);
      if (match) {
        // If we have accumulated text and a new timestamp, push previous
        if (currentText) {
          subtitles.push({ time: currentTime, text: currentText });
          currentText = '';
        }
        currentTime = parseInt(match[1]) * 3600 + parseInt(match[2]) * 60 + parseInt(match[3]);
      }
    } else if (line === '') {
      if (currentText) {
        subtitles.push({ time: currentTime, text: currentText });
        currentText = '';
      }
    } else {
      currentText += line;
    }
  }
  if (currentText) subtitles.push({ time: currentTime, text: currentText });

  // Group by 5 minutes (300s)
  const chunks = {};
  for (const sub of subtitles) {
    const bucket = Math.floor(sub.time / 300) * 300;
    if (!chunks[bucket]) chunks[bucket] = [];
    chunks[bucket].push(sub.text);
  }

  const title = getTitle(fname);
  let md = `# ${title}\n\n`;
  md += `> 📺 **来源**：${fname}\n`;
  md += `> ⏱️ **总时长**：约 ${parseTime(subtitles.length ? subtitles[subtitles.length-1].time : 0)}\n\n`;
  md += `---\n\n`;

  const keys = Object.keys(chunks).map(Number).sort((a,b)=>a-b);
  for (const k of keys) {
    md += `## ${parseTime(k)}\n\n`;
    // Join text, try to break long paragraphs
    const text = chunks[k].join(' ');
    // Simple paragraphing: split by 200 chars roughly if no punctuation, or just join
    // For chat logs, just joining is fine.
    md += `${text}\n\n`;
  }

  const outName = fname.replace(/\.srt$/, '.md');
  fs.writeFileSync(path.join(DST, outName), md, 'utf-8');
  return outName;
}

let done = 0;
let failed = [];
for (const f of pending) {
  try {
    processFile(f);
    done++;
  } catch (e) {
    failed.push({ f, e: e.message });
  }
}

console.log(`Processed ${done}/${pending.length} files.`);
if (failed.length) console.log('Failed:', JSON.stringify(failed, null, 2));
