import {differential17} from '../app/src/main/assets/www/differential17.mjs';
function verifyDifferential17(m){
 let n=0;const ok=x=>{if(!x)throw Error("differential assertion "+(n+1));n++};
 const out=(side,shaft,group)=>({shaft,group,socket:[side*.004,0,0],axis:[side,0,0],wheel:[side*.035,0,0],supports:[7+group],wheelIndex:group});
 const a=out(-1,1,0),b=out(1,2,1),base={id:0,center:[0,0,0],axis:[1,0,0],outputs:[a,b]};
 const d=m.match(base);ok(d!==null);ok(d.groups.join()==="0,1");ok(m.match({...base,axis:[-1,0,0]}).groups.join()==="0,1");
 ok(m.candidateName("Technic Differential 28 Tooth"));ok(!m.candidateName("Technic Differential Housing"));ok(!m.candidateName("Technic Gear 12 Tooth"));
 for(const bad of [{...b,shaft:1},{...b,group:0},{...b,socket:[.004,.003,0]},{...b,socket:[-.004,0,0]},{...b,axis:[0,0,1]},{...b,wheel:[.035,0,.01]},{...b,supports:[]},{...b,fixed:true},{...b,disabled:true}])ok(m.match({...base,outputs:[a,bad]})===null);
 ok(m.match({...base,outputs:[a,b,b]})===null);ok(m.match({...base,axis:[0,0,1]})===null);
 const parts=Array(10).fill(true),wheels=[{},{}];ok(m.select([d],[0,1],parts,wheels)===d);ok(m.select([d,d],[0,1],parts,wheels)===null);ok(m.select([d],[0,0],parts,wheels)===null);
 parts[7]=false;ok(!m.active(d,parts,wheels));parts[7]=true;parts[0]=false;ok(!m.active(d,parts,wheels));parts[0]=true;wheels[1].disabled15=true;ok(!m.active(d,parts,wheels));
 ok(m.state(10,30).carrier===20);ok(m.state(10,30).relative===10);ok(m.state(-20,20).carrier===0);
 const ws=[{shaft:1,hub:3,fixed:false,locks:[0],bushes:[0],supports:[7],blocked:true},{shaft:2,hub:4,fixed:false,locks:[0,6],bushes:[0],supports:[8],blocked:true}],issues=['Rad #4: Achse durch Kreuzloch blockiert.','Rad #5: Achse durch Kreuzloch blockiert.','Andere Warnung'];
 m.release(d,ws,issues);ok(!ws[0].blocked);ok(ws[1].blocked);ok(ws[0].locks.length===0);ok(ws[1].locks.join()==='6');ok(ws.every(w=>!w.bushes.length));ok(issues.length===2&&issues.includes('Andere Warnung'));m.release(null,ws,issues);ok(issues.length===2);
 return n;
}
console.log(verifyDifferential17(differential17)+' differential assertions passed');
