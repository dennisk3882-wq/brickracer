function makeTransmission17(){
 const gears=["crawler","reduction","direct","speed"],dogGears=["dogLow","dogHigh"],allGears=[...gears,...dogGears,"neutral"];
 const allowed=(v,a,d)=>a.includes(v)?v:d;
 function settings(s={}){
  if(!s||typeof s!=="object")s={};
  return {motor:allowed(s.motor,["off","small","large"],"off"),gear:allowed(s.gear,allGears,"direct"),mode:allowed(s.mode,["shaft","diff","mesh","diffGeom","dog"],"shaft"),group:Number.isInteger(s.group)&&s.group>=0&&s.group<250?s.group:0,input:Number.isInteger(s.input)&&s.input>=-1&&s.input<250?s.input:-1,ack:s.ack===true,linkSteer:s.linkSteer===true,requireMount:s.requireMount===true,wire:s.wire===true,wireBattery:Number.isInteger(s.wireBattery)&&s.wireBattery>=0?s.wireBattery:-1,wireMotor:Number.isInteger(s.wireMotor)&&s.wireMotor>=0?s.wireMotor:-1,wireCable:Number.isInteger(s.wireCable)&&s.wireCable>=0?s.wireCable:-1,wireReverse:s.wireReverse===true,cell:allowed(s.cell,['alkaline','nimh','lithium'],'alkaline'),shock:s.shock===true,rack:s.rack===true,susp:allowed(s.susp,["off","soft","medium","hard"],"off")};
 }
 function modelKey(parts){
  // Exact ordered part representation, not a short collision-prone hash.
  return JSON.stringify(parts.map(p=>Object.keys(p).sort().map(k=>[k,p[k]])));
 }
 function store(raw,key,config){
  let entries=Array.isArray(raw)?raw.filter(e=>e&&typeof e.key==="string"&&e.key!==key):[];
  return [{key,config:settings(config)},...entries].slice(0,20);
 }
 function load(raw,key){const e=Array.isArray(raw)?raw.find(e=>e?.key===key):null;return e?settings(e.config):null;}
 function init(gear){return {gear:allowed(gear,allGears,"direct"),target:null,elapsed:0};}
 function request(s,target){if(!allGears.includes(target)||target===s.target||(!s.target&&target===s.gear))return s;return {...s,target,elapsed:0};}
 function tick(s,dt){
  if(!Number.isFinite(dt)||dt<0)throw Error("shift dt");
  if(!s.target)return {state:s,factor:s.gear==="neutral"?0:1};
  const elapsed=s.elapsed+dt;
  if(elapsed>=.35){const state={gear:s.target,target:null,elapsed:0};return {state,factor:state.gear==="neutral"?0:1};}
  return {state:{...s,elapsed},factor:s.target==="neutral"||elapsed<=.20?0:(elapsed-.20)/.15,gear:elapsed>.20?s.target:"neutral"};
 }
 function shaftFactors(stages,shafts){
  if(shafts.length!==stages.length+1||new Set(shafts).size!==shafts.length)return {};
  let out={[shafts.at(-1)]:1},factor=1;
  for(let i=stages.length-1;i>=0;i--){const g=stages[i];factor*=-g.driven/g.driver;out[shafts[i]]=factor;}
  return out;
 }
 function rotate(p,c,u,a){
  const v=p.map((q,i)=>q-c[i]),d=v.reduce((s,q,i)=>s+q*u[i],0),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],co=Math.cos(a),si=Math.sin(a);
  return v.map((q,i)=>c[i]+q*co+cross[i]*si+u[i]*d*(1-co));
 }
 return {gears,dogGears,settings,modelKey,store,load,init,request,tick,shaftFactors,rotate};
}
export const transmission17=makeTransmission17();
