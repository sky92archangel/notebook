const fs=require('fs');
const m=require('./manifest.json');
const clean=t=>t.replace(/\[[0-9:]+\]/g,'').replace(/\s/g,'');
const C={}; for(const x of m) C[x.seq]=clean(fs.readFileSync(x.txt,'utf8'));
function frac(a,b,n=12,step=13){let hit=0,tot=0;for(let i=0;i+n<=a.length;i+=step){tot++;if(b.includes(a.slice(i,i+n)))hit++;}return hit/tot;}
const byDate={};
for(const x of m){const mm=x.srt.match(/(20\d{2})[-年](\d{1,2})[-月](\d{1,2})/);const k=mm?`${mm[1]}-${mm[2]}-${mm[3]}`:x.seq;(byDate[k]=byDate[k]||[]).push(x);}
for(const k in byDate){const g=byDate[k]; if(g.length<2)continue;
 for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){
   const a=C[g[i].seq],b=C[g[j].seq];
   const f=frac(a,b);
   if(f>0.5) console.log(k,f.toFixed(2),g[i].seq,g[j].seq,a.length,b.length);
 }
}
