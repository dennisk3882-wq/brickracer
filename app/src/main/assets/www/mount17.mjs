function makeMount17(){
 function choose({motors,shafts,keyed,mounted}){
  const out=[];
  for(const id of motors){
   const match=shafts.filter(s=>keyed(id,s));
   if(match.length!==1)continue;
   const shaft=match[0],supports=mounted(id,shaft);
   if(supports.length)out.push({id,shaft,supports:[...new Set(supports)]});
  }
  return out;
 }
 function active(mount,active){return !!mount&&(!active||active[mount.id]&&active[mount.shaft]&&mount.supports.some(i=>active[i]));}
 function route(mounts,shaft,activeParts){const found=mounts.filter(m=>m.shaft===shaft&&active(m,activeParts));return found.length===1?found[0]:null;}
 function payload(config){return {schema:1,config};}
 function unpack(data,normalize){return data&&data.schema===1&&data.config&&typeof data.config==="object"&&!Array.isArray(data.config)?normalize(data.config):null;}
 return {choose,active,route,payload,unpack};
}
export const mount17=makeMount17();
