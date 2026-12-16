import {coupling17} from '../app/src/main/assets/www/coupling17.mjs';
function verifyCoupling17(m){
 let n=0;const ok=x=>{if(!x)throw Error("coupling assertion "+(n+1));n++};const eq=(a,b)=>ok(Math.abs(a-b)<1e-8);
 const A={id:1,shaft:10,teeth:8},B={id:2,shaft:11,teeth:24},C={id:3,shaft:11,teeth:12},D={id:4,shaft:12,teeth:20},E={id:5,shaft:11,teeth:20},F={id:6,shaft:13,teeth:12};
 const links=[{a:A,b:B},{a:C,b:D},{a:E,b:F}],net=m.network(links,11);
 ok(net.shafts.length===4);eq(net.factors[10],-3);eq(net.factors[12],-.6);eq(net.factors[13],-20/12);
 const path=m.stagesToReference(net,10);ok(path.length===1&&path[0].driver===8&&path[0].driven===24);
 ok(m.stagesToReference(net,11).length===0);ok(m.stagesToReference(net,99)===null);
 ok(m.network([...links,{a:D,b:F}],11)===null);ok(m.network([...links,links[0]],11)===null);
 const members=[{factor:1,J:2,omega:10,torque:1},{factor:-2,J:3,omega:-20,torque:2}];
 eq(m.inertia(members,1),15);eq(m.project(members,1,10).speed,10);
 eq(m.impulse(10,15,-2,3),9.6);const f=m.friction(10,15,members,1);eq(f.speed,10-5/15);ok(f.loss>0);eq(m.friction(.1,15,members,2).speed,0);
 ok(m.inertia([{factor:0,J:1}])===null);ok(m.inertia([],1)===null);return n;
}
console.log(verifyCoupling17(coupling17)+' coupling assertions passed');
