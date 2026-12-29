const fs=require('fs');
const m=require('./manifest.json');
function sig(p){const t=fs.readFileSync(p,'utf8');const s=new Set();for(let i=0;i<t.length-30;i+=10)s.add(t.slice(i,i+30));return s;}
const byDate={};
for(const x of m){
  const mm=x.srt.match(/(20\d{2})[-年](\d{1,2})[-月](\d{1,2})/);
  const key=mm?`d${mm[1]}-${mm[2]}-${mm[3]}`:x.seq;
  (byDate[key]=byDate[key]||[]).push(x);
}
for(const k in byDate){
  const g=byDate[k]; if(g.length<2) continue;
  const sigs=g.map(x=>sig(x.txt));
  for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){
    let inter=0; for(const s of sigs[i]) if(sigs[j].has(s)) inter++;
    const jac=inter/Math.min(sigs[i].size,sigs[j].size);
    if(jac>0.15) console.log(k, jac.toFixed(2), g[i].seq, g[j].seq, g[i].txtSize, g[j].txtSize);
  }
}
