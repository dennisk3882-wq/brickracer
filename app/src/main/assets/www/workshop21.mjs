export const terrains={asphalt:{name:'Asphalt',mu:1,rr:1,color:'#505e69'},sand:{name:'Sand',mu:.63,rr:2.5,color:'#b29865'},stone:{name:'Schotter',mu:.82,rr:1.55,color:'#88847e'}};
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export function trackData(d){
 if(!d||typeof d.name!=='string'||!d.name.trim()||d.name.length>80||!Array.isArray(d.segments)||d.segments.length<1||d.segments.length>16)throw Error('Streckenname oder Segmentanzahl ungültig');
 let length=0,offset=0;
 const segments=d.segments.map(s=>{
  if(!s||!finite(s.length,.5,3)||!finite(s.grade,-35,45)||!finite(s.curve,-.16,.16)||!finite(s.bump,0,.045)||!Object.hasOwn(terrains,s.surface))throw Error('Ungültiges Segment (Länge 0,5–3 m, Gefälle −35 bis 45 %, Kurve ±16 cm, Rampe 0–4,5 cm)');
  length+=s.length;offset+=s.curve;if(Math.abs(offset)>.8)throw Error('Gesamte seitliche Abweichung maximal 80 cm');
  return {length:s.length,grade:s.grade,curve:s.curve,bump:s.bump,surface:s.surface};
 });
 if(length<1||length>24)throw Error('Gesamtlänge 1–24 m');
 return {name:d.name.trim(),segments};
}
export function compileTrack(data){
 const d=trackData(data);let z=0,y=0,x=0;
 const sections=d.segments.map((s,i)=>{const a=d.segments[i-1]?.grade??s.grade,b=d.segments[i+1]?.grade??s.grade,g0=(a+s.grade)/200,g1=(s.grade+b)/200;
 const seg={...s,z,y,x,g0,g1};z+=s.length;y-=s.length*(g0+g1)/2;x+=s.curve;return seg;});
 return {...d,sections,length:z,endY:y,endX:x,kind21:true,surface:1,slope:[0,0,0,0]};
}
export function sample(course,z){
 const a=course.sections,first=a[0],last=a.at(-1),s=z<0?first:z>=course.length?last:a.find(t=>z<t.z+t.length)||last;
 const u=Math.min(1,Math.max(0,(z-s.z)/s.length)),t=u*u*(3-2*u),bump=s.bump*Math.sin(Math.PI*u)**2;
 let y=s.y-s.length*(s.g0*u+(s.g1-s.g0)*u*u/2)+bump,dy=-(s.g0+(s.g1-s.g0)*u)+s.bump*Math.PI*Math.sin(2*Math.PI*u)/s.length;
 if(z<0)y+=dy*z;if(z>course.length)y+=dy*(z-course.length);
 return {y,mid:s.x+s.curve*t,dy,dx:s.curve*6*u*(1-u)/s.length,normal:[0,1/Math.hypot(1,dy),-dy/Math.hypot(1,dy)],terrain:terrains[s.surface]};
}
export function assembly(blocks,edges){
 const n=blocks.length,adj=Array.from({length:n},()=>[]),used=new Set(),steps=[];
 for(const e of edges){if(!Number.isInteger(e.i)||!Number.isInteger(e.j)||e.i<0||e.j<0||e.i>=n||e.j>=n||e.i===e.j)continue;adj[e.i].push([e.j,e]);adj[e.j].push([e.i,e]);}
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>blocks[a].y-blocks[b].y||blocks[a].z-blocks[b].z||blocks[a].x-blocks[b].x||a-b);
 let component=0;
 while(used.size<n){let i=order.find(i=>!used.has(i)&&adj[i].some(([j])=>used.has(j)));const seed=i===undefined;
  if(seed){i=order.find(i=>!used.has(i));component++;}
  const links=adj[i].filter(([j])=>used.has(j)).map(([j,e])=>({part:j,kinds:[...new Set((e.contacts||[]).map(c=>c.kind))]}));
  steps.push({part:i,component,seed,links});used.add(i);
 }
 const map=new Map();for(const b of blocks){const key=JSON.stringify([b.type,b.c,b.mat??null]);const row=map.get(key)||{type:b.type,color:b.c,material:b.mat??null,count:0};row.count++;map.set(key,row);}
 return {steps,components:component,bom:[...map.values()]};
}
export function vehicleData(d){
 if(!d||typeof d.name!=='string'||!d.name.trim()||d.name.length>80||!d.model||!Array.isArray(d.model.blocks)||!d.model.blocks.length||d.model.blocks.length>250)throw Error('Fahrzeugname oder Modell ungültig (1–250 Teile)');
 if(typeof d.description!=='string'||d.description.length>500||!d.config||typeof d.config!=='object'||Array.isArray(d.config))throw Error('Ungültige Fahrzeugdaten');
 return {name:d.name.trim(),description:d.description,model:d.model,config:d.config};
}
