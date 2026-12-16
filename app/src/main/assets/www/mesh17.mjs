function makeMesh17(){
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>Math.hypot(...a);
 function teeth(name){
  const n=String(name||"").replace(/\s*·\s*[a-z0-9_.-]+$/i,"").trim().replace(/\s+/g," ");
  const m=/^Technic Gear (8|12|16|20|24|36|40) Tooth(?: Reinforced| with (?:Single Axle Hole|3 Axleholes)| Double Bevel(?: Reinforced)?)?$/i.exec(n);
  return m?Number(m[1]):null;
 }
 function mesh(a,b){
  if(a.shaft===b.shaft||a.teeth==null||b.teeth==null||!(a.width>0&&b.width>0))return false;
  const u=a.axis,v=b.axis;if(Math.abs(norm(u)-1)>.001||Math.abs(norm(v)-1)>.001||Math.abs(dot(u,v))<.999)return false;
  const d=sub(b.center,a.center),z=dot(d,u),rad=norm(d.map((q,i)=>q-z*u[i]));
  const expected=(a.teeth+b.teeth)*.001/2,overlap=Math.min(a.width/2,z+b.width/2)-Math.max(-a.width/2,z-b.width/2);
  return Math.abs(rad-expected)<=.00025&&overlap>=.001;
 }
 function graph(gears){const links=[];for(let i=0;i<gears.length;i++)for(let j=i+1;j<gears.length;j++)if(mesh(gears[i],gears[j]))links.push({a:gears[i],b:gears[j]});return links;}
 function path(links,input,output){
  if(input===output)return null;
  const adj=new Map(),add=(k,v)=>{if(!adj.has(k))adj.set(k,[]);adj.get(k).push(v)};
  for(const {a,b} of links){add(a.shaft,{from:a,to:b});add(b.shaft,{from:b,to:a});}
  let cur=input,prior=null,seen=new Set(),stages=[],shafts=[input],parts=new Set([input]);
  while(cur!==output){
   if(seen.has(cur))return null;seen.add(cur);
   const options=(adj.get(cur)||[]).filter(e=>e.to.shaft!==prior);
   if(options.length!==1)return null;
   const e=options[0];
   if((adj.get(cur)||[]).length!==(prior===null?1:2))return null;
   stages.push({driver:e.from.teeth,driven:e.to.teeth,efficiency:.9});parts.add(e.from.id);parts.add(e.to.id);parts.add(e.to.shaft);
   prior=cur;cur=e.to.shaft;shafts.push(cur);if(stages.length>12)return null;
  }
  if((adj.get(output)||[]).length!==1)return null;
  return {stages,shafts,parts:[...parts]};
 }
 return {teeth,mesh,graph,path};
}
export const mesh17=makeMesh17();
