import {transmission17} from '../app/src/main/assets/www/transmission17.mjs';
function verifyTransmission17(m){
 let n=0;const ok=x=>{if(!x)throw Error("transmission assertion "+(n+1));n++};const eq=(a,b)=>ok(Math.abs(a-b)<1e-9);
 let a=m.init("crawler"),s=m.request(a,"direct");ok(s.gear==="crawler"&&s.target==="direct");
 let q=m.tick(s,.1);eq(q.factor,0);ok(q.gear==="neutral");
 q=m.tick(q.state,.15);ok(q.gear==="direct");eq(q.factor,1/3);
 q=m.tick(q.state,.1);ok(q.state.gear==="direct"&&!q.state.target);eq(q.factor,1);
 eq(m.tick(m.init("neutral"),.01).factor,0);ok(m.request(a,"bad")===a);
 let key=m.modelKey([{type:"ld:1",x:1}]);ok(key===m.modelKey([{x:1,type:"ld:1"}]));ok(key!==m.modelKey([{type:"ld:1",x:2}]));
 let db=m.store([],key,{motor:"small",group:2,ack:true});ok(m.load(db,key).group===2);ok(m.load(db,key).ack);ok(m.load(db,"other")===null);
 db=m.store(db,key,{motor:"large",group:-4});ok(db.length===1);ok(m.load(db,key).group===0);ok(m.load(db,key).motor==="large");
 for(let i=0;i<30;i++)db=m.store(db,"key"+i,{});ok(db.length===20);ok(m.load(db,key)===null);
 const f=m.shaftFactors([{driver:8,driven:24},{driver:12,driven:20}],[1,2,3]);eq(f[1],5);eq(f[2],-20/12);eq(f[3],1);
 const r=m.rotate([0,1,0],[0,0,0],[1,0,0],Math.PI/2);eq(r[1],0);eq(r[2],1);
 return n;
}
console.log(verifyTransmission17(transmission17)+' transmission assertions passed');
