import {mount17} from '../app/src/main/assets/www/mount17.mjs';
function verifyMount17(m){
 let n=0;const ok=x=>{if(!x)throw Error("mount assertion "+(n+1));n++};
 const cfg={motors:[0,1,2],shafts:[3,4],keyed:(i,j)=>i===0?j===3:i===1?true:false,mounted:(i,j)=>i===0?[5,5,6]:[]};
 let mounts=m.choose(cfg);ok(mounts.length===1);ok(mounts[0].id===0);ok(mounts[0].shaft===3);ok(mounts[0].supports.length===2);
 ok(m.route(mounts,3,null)===mounts[0]);ok(m.route(mounts,4,null)===null);ok(m.route([...mounts,{...mounts[0],id:2}],3,null)===null);
 let a=Array(7).fill(true);ok(m.active(mounts[0],a));a[5]=false;ok(m.active(mounts[0],a));a[6]=false;ok(!m.active(mounts[0],a));a[6]=true;a[3]=false;ok(!m.active(mounts[0],a));a[3]=true;a[0]=false;ok(!m.active(mounts[0],a));
 ok(m.choose({...cfg,mounted:()=>[]}).length===0);
 const p=m.payload({motor:"small"});ok(m.unpack(p,c=>c).motor==="small");ok(m.unpack({schema:2,config:{}},c=>c)===null);ok(m.unpack({schema:1,config:[]},c=>c)===null);ok(m.unpack(null,c=>c)===null);
 return n;
}
console.log(verifyMount17(mount17)+' mount and file assertions passed');
