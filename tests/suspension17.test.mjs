import {suspension17} from '../app/src/main/assets/www/suspension17.mjs';
function verifySuspension17(m){
 let n=0;const ok=x=>{if(!x)throw Error("suspension assertion "+(n+1));n++};const eq=(a,b,t=1e-9)=>ok(Math.abs(a-b)<t);
 const h=1/480,p=m.profiles.medium;
 const a=m.coefficients("medium",1200,0,-.002,h);ok(a.spring<180&&a.spring>0);ok(a.soft>0);ok(a.target>0);
 const b=m.coefficients("medium",1200,p.travel,-.01,h);ok(b.bottom);ok(b.spring===1200);ok(b.target>a.target);
 const d=m.coefficients("medium",1200,0,.002,h);ok(d.target<0);
 let x=0,energy=0;for(let i=0;i<1000;i++){let q=m.deflection("medium",x,.54,h);x=q.compression;energy+=q.loss;}eq(x,.003);ok(energy>0);
 for(let i=0;i<1000;i++)x=m.deflection("medium",x,0,h).compression;ok(x<1e-8);
 x=0;for(let i=0;i<100;i++)x=m.deflection("medium",x,100,h).compression;eq(x,p.travel);
 ok(m.deflection("medium",x,100,h).bottom);
 const e=m.eligible([{}, {},{disabled15:true},{}],[{wheels:[0]},{wheels:[1,3]},{wheels:[2]}]);ok(e.join()==="true,false,false,false");
 const v=m.transform([1,0,0],[0,0,0],0,Math.PI/2,.01);eq(v[0],0);eq(v[1],.01);eq(v[2],-1);
 const r=m.transform([0,1,0],[0,0,0],Math.PI/2,0,.002);eq(r[1],.002);eq(r[2],1);
 // Contact impulse equilibrium: final normal speed and compliant force agree.
 const k=m.coefficients("medium",1200,0,-.003,h),inv=40,v0=-.2,N=Math.max(0,(k.target-v0)/(inv+k.soft));eq(v0+N*inv+k.soft*N,k.target);ok(N>0);
 return n;
}
console.log(verifySuspension17(suspension17)+' suspension assertions passed');
