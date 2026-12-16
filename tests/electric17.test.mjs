import {electric17} from '../app/src/main/assets/www/electric17.mjs';
function verifyElectric17(m){
 let n=0;const ok=x=>{if(!x)throw Error("electric assertion "+(n+1));n++};
 const b=m.identify("Electric Power Functions 9V Battery Box (Complete) · 58119"),motor=m.identify("Electric Power Functions Medium Motor · 58120"),c=m.identify("Electric Power Functions Extension Wire [50cm] · 58118");
 ok(b.role==="battery"&&b.family==="pf");ok(motor.role==="motor");ok(c.length===.5);ok(!m.identify("Electric Power Functions Medium Motor Body"));ok(m.identify("Electric Power Functions 2.0 Medium Motor").family==="pu");
 const parts=[{...b,i:0,center:[0,0,0]},{...motor,i:1,center:[.1,0,0]},{...c,i:2,center:[0,0,0]}],settings={battery:0,motor:1,cable:2,reverse:true};
 const q=m.choose(parts,settings);ok(q.ok);ok(q.polarity===-1);ok(q.length===.75);ok(m.active(q,[true,true,true]));ok(!m.active(q,[true,true,false]));
 ok(!m.choose(parts,{...settings,motor:4}).ok);ok(!m.choose([{...parts[0],family:"pu"},...parts.slice(1)],settings).ok);
 ok(!m.choose([parts[0],{...parts[1],center:[1,0,0]},parts[2]],settings).ok);ok(m.choose(parts,{battery:-1,motor:-1,cable:-1}).ok);ok(!m.choose([...parts,{...parts[1],i:3}],{battery:-1,motor:-1,cable:-1}).ok);return n;
}
console.log(verifyElectric17(electric17)+' electrical topology assertions passed');
