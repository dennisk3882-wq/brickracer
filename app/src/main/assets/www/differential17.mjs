function makeDifferential17(){
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>Math.hypot(...a);
 const validVector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 function candidateName(name){
  return /(?:^|\b)(?:technic )?(?:gear )?differential\b/i.test(name||"")&&!/\b(?:housing|case|cover|gear only|side gear|bevel gear|insert|half|lock|locking|part|cage)\b/i.test(name||"");
 }
 function match({id,center,axis,outputs}){
  if(!validVector(center)||!validVector(axis)||Math.abs(norm(axis)-1)>.001||Math.abs(axis[0])<.999||!Array.isArray(outputs)||outputs.length!==2)return null;
  const u=axis.map(v=>v*Math.sign(axis[0]));
  const list=[];
  for(const q of outputs){
   if(!Number.isInteger(q.shaft)||!Number.isInteger(q.group)||q.fixed||q.disabled||!validVector(q.socket)||!validVector(q.axis)||!validVector(q.wheel)||Math.abs(norm(q.axis)-1)>.001||Math.abs(dot(q.axis,u))<.999)return null;
   const d=sub(q.socket,center),s=dot(d,u),off=norm(d.map((v,i)=>v-s*u[i])),wheel=sub(q.wheel,center),w=dot(wheel,u);
   if(off>.0005||Math.abs(s)<.001||Math.abs(w)<Math.abs(s)+.002||Math.sign(w)!==Math.sign(s)||Math.hypot(wheel[1],wheel[2])>.002)return null;
   if(!Array.isArray(q.supports)||!q.supports.length)return null;
   list.push({...q,side:s<0?-1:1});
  }
  list.sort((a,b)=>a.side-b.side);
  if(list[0].side===list[1].side||list[0].shaft===list[1].shaft||list[0].group===list[1].group)return null;
  return {id,center,axis:u,outputs:list,groups:list.map(q=>q.group)};
 }
 function active(d,parts,wheels){
  return !!d&&d.outputs.every(o=>!wheels?.[o.wheelIndex]?.disabled15&&(!parts||parts[o.shaft]&&o.supports.some(i=>parts[i])))&&(!parts||parts[d.id]);
 }
 function select(candidates,groups,parts,wheels){
  if(groups.length!==2||groups[0]===groups[1])return null;
  const a=candidates.filter(d=>active(d,parts,wheels)&&groups.every(g=>d.groups.includes(g)));
  return a.length===1?a[0]:null;
 }
 function state(left,right){if(![left,right].every(Number.isFinite))throw Error("differential speed");return {carrier:(left+right)/2,relative:(right-left)/2};}
 function release(d,wheels,issues){
  if(!d)return;
  for(const o of d.outputs){
   const w=wheels[o.wheelIndex];
   if(!w||w.shaft!==o.shaft||w.fixed)continue;
   const locked=w.locks.includes(d.id);
   w.locks=w.locks.filter(i=>i!==d.id);
   w.supports=w.supports.filter(i=>i!==d.id);
   w.bushes=w.bushes.filter(i=>i!==d.id);
   if(locked&&!w.locks.length&&w.supports.length){
    w.blocked=false;
    const message='Rad #'+(w.hub+1)+': Achse durch Kreuzloch blockiert.';
    for(let i=issues.length-1;i>=0;i--)if(issues[i]===message)issues.splice(i,1);
   }
  }
 }
 return {candidateName,match,active,select,state,release};
}
export const differential17=makeDifferential17();
