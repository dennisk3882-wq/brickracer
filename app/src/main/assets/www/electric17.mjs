function makeElectric17(){
 function identify(name){
  const n=String(name||"").replace(/\s+/g," ").trim();
  if(/(?:case|body|housing|hub axle|axle hub|cover|holder|bracket|sticker|battery box body)/i.test(n))return null;
  const family=/power functions 2\.0|powered up/i.test(n)?"pu":/power functions/i.test(n)?"pf":/\b9v\b/i.test(n)?"9v":null;
  if(!family)return null;
  if(/\b(?:extension wire|extension cable)\b/i.test(n)){const m=/(\d+)\s*cm/i.exec(n);return m?{family,role:"cable",length:Number(m[1])/100}:null;}
  if(/\b(?:battery box|rechargeable battery|power supply)\b/i.test(n))return {family,role:"battery"};
  if(/\b(?:motor|micromotor)\b/i.test(n)&&!/remote|sensor|receiver|controller/i.test(n))return {family,role:"motor",lead:.25};
  return null;
 }
 function choose(parts,settings){
  const pick=(role,index)=>{
   const a=parts.filter(p=>p.role===role);
   if(index>=0)return a.find(p=>p.i===index)||null;
   return a.length===1?a[0]:null;
  };
  const b=pick("battery",settings.battery),m=pick("motor",settings.motor);
  if(!b||!m||b.i===m.i||b.family!==m.family)return {ok:false,reason:"Batterie und Motor fehlen, sind mehrdeutig oder inkompatibel"};
  const cable=settings.cable>=0?pick("cable",settings.cable):null;
  if(settings.cable>=0&&(!cable||cable.family!==b.family))return {ok:false,reason:"Verlängerung inkompatibel"};
  if(!b.center?.every(Number.isFinite)||!m.center?.every(Number.isFinite))return {ok:false,reason:"Fehlende Teilgeometrie"};
  const distance=Math.hypot(...b.center.map((v,i)=>v-m.center[i])),length=m.lead+(cable?.length||0);
  if(distance>length)return {ok:false,reason:"Leitung zu kurz",distance,length};
  return {ok:true,battery:b.i,motor:m.i,cable:cable?.i??-1,family:b.family,distance,length,polarity:settings.reverse?-1:1,resistance:.08+.25*length};
 }
 function active(c,parts){return !!c?.ok&&(!parts||parts[c.battery]&&parts[c.motor]&&(c.cable<0||parts[c.cable]));}
 return {identify,choose,active};
}
export const electric17=makeElectric17();
