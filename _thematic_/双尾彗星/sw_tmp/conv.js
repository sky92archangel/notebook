const fs=require('fs'),path=require('path');
const todo=JSON.parse(fs.readFileSync('sw_tmp/todo.json','utf8'));
fs.mkdirSync('sw_tmp/txt',{recursive:true});
const manifest=[];
for(const t of todo){
  const srt=fs.readFileSync(path.join('source',t.fn),'utf8').replace(/^\uFEFF/,'');
  const blocks=srt.split(/\r?\n\r?\n+/);
  const out=[]; let lastMin=-1; let buf=[];
  const flush=()=>{ if(buf.length){ out.push(buf.join('')); buf=[]; } };
  for(const b of blocks){
    const lines=b.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if(!lines.length) continue;
    let ti=-1; for(let i=0;i<lines.length;i++){ if(/^\d{1,2}:\d{2}:\d{2}/.test(lines[i])){ti=i;break;} }
    if(ti<0) continue;
    const m=lines[ti].match(/^(\d{1,2}):(\d{2}):(\d{2})/);
    const hh=+m[1], mm=+m[2], ss=+m[3];
    const totalMin=hh*60+mm;
    const text=lines.slice(ti+1).join('').trim();
    if(!text) continue;
    if(totalMin!==lastMin){ flush(); out.push(`\n[${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}] `); lastMin=totalMin; }
    buf.push(text);
  }
  flush();
  const name=path.basename(t.fn,'.srt');
  const txtPath=`sw_tmp/txt/${name.slice(0,3)}.txt`;
  fs.writeFileSync(txtPath,out.join('').replace(/\n /g,'\n').replace(/\[(\d\d:\d\d)\]\s*/g,'\n[$1] ').trim()+'\n');
  manifest.push({seq:name.slice(0,3),srt:t.fn,txt:txtPath,out:`notes/${name}.md`,origSize:t.size,txtSize:fs.statSync(txtPath).size});
}
fs.writeFileSync('sw_tmp/manifest.json',JSON.stringify(manifest,null,1));
const sz=manifest.map(m=>m.txtSize).sort((a,b)=>a-b);
console.log('manifest',manifest.length,'txt total',sz.reduce((a,b)=>a+b,0),'median',sz[Math.floor(sz.length/2)],'max',sz.at(-1));
console.log(manifest.slice(0,3));
