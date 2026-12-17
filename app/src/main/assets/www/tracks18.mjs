// Original BrickRacer track geometry. All lengths in metres, all speeds in m/s.
function makeTracks18(){
 const pi=Math.PI, tau=2*pi, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(1e-12,norm(a))),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const radius=1.1,lap=tau*radius,r=.22,lead=2.1,loopEnd=lead+tau*r,stuntLength=loopEnd+1.35;
 const definitions={
  offroad18:{length:6,slope:[.27,.20,.09,0],surface:1,kind18:'offroad',label18:'Offroad-Parcours'},
  stunt18:{length:stuntLength,slope:[0,0,0,0],surface:1,path18:'stunt',width18:.34,label18:'Stuntstrecke · Looping & Sprung'},
  circuit18:{length:lap*3,slope:[0,0,0,0],surface:1,path18:'circuit',width18:.76,lap18:lap,laps18:3,label18:'Motor-Rundkurs · 3 Runden'},
  crash18:{length:1.55,slope:[0,0,0,0],surface:1,kind18:'crash',wall18:1.05,label18:'Crashtest · Prallwand'},
  uphill18:{length:2.6,slope:[-.09,-.16,-.25,-.28],surface:1,kind18:'uphill',label18:'Bergauf-Challenge'}
 };
 function geometry(s,kind){
  if(kind==='circuit'){
   const t=s/radius;return {p:[.1875+radius*(1-Math.cos(t)),0,radius*Math.sin(t)],f:[Math.sin(t),0,Math.cos(t)],n:[0,1,0],side:[Math.cos(t),0,-Math.sin(t)]};
  }
  // Smooth downhill approach, true vertical 360-degree loop, lateral separation of entry/exit.
  if(s<lead){const t=s/lead,y=.72*(1-t)**2,dy=-1.44*(1-t)/lead;const f=unit([0,dy,1]);return {p:[0,y,s],f,n:unit(cross(f,[1,0,0])),side:[1,0,0]};}
  if(s<=loopEnd){
   const t=(s-lead)/r,u=t/tau,x=.45*(3*u*u-2*u*u*u),dx=.45*(6*u-6*u*u)/(tau*r),f=unit([dx,Math.sin(t),Math.cos(t)]),side=unit(cross([0,Math.sin(t),Math.cos(t)],[0,Math.cos(t),-Math.sin(t)]).map(v=>-v)),n=unit(cross(f,side));
   return {p:[x,r*(1-Math.cos(t)),lead+r*Math.sin(t)],f,n,side:unit(cross(n,f))};
  }
  const z=s-loopEnd,t=(z-.62)/.18,bum=.04*Math.exp(-t*t),dy=-2*t/.18*bum,f=unit([0,dy,1]);return {p:[.45,bum,lead+z],f,n:unit(cross(f,[1,0,0])),side:[1,0,0]};
 }
 // Centerline projection with temporal continuity through the overlapping loop.
 function project(kind,p,hint=0){
  if(kind==='circuit'){
   let a=Math.atan2(p[2],radius+.1875-p[0]),s=a*radius;s+=Math.round((hint-s)/lap)*lap;
   const f=geometry(s,kind),d=sub(p,f.p),l=dot(d,f.side),height=dot(d,f.n);return {...f,s,l,height,dist:Math.hypot(l,height)};
  }
  const lo=Math.max(-.35,hint-.55),hi=Math.min(stuntLength+.35,hint+.55);
  let best=null;const steps=Math.max(1,Math.ceil((hi-lo)/.055));for(let i=0;i<=steps;i++){let s=lo+(hi-lo)*i/steps;{const g=geometry(s,kind),d=sub(p,g.p),v=dot(d,d);if(!best||v<best.v)best={s,v};}}
  let l=Math.max(lo,best.s-.06),h=Math.min(hi,best.s+.06);for(let i=0;i<10;i++){let a=l+(h-l)/3,b=h-(h-l)/3;if(dot(sub(p,geometry(a,kind).p),sub(p,geometry(a,kind).p))<dot(sub(p,geometry(b,kind).p),sub(p,geometry(b,kind).p)))h=b;else l=a;}
  const s=(l+h)/2,g=geometry(s,kind),d=sub(p,g.p),side=dot(d,g.side),height=dot(d,g.n);return {...g,s,l:side,height,dist:Math.hypot(side,height)};
 }
 function terrain(x,z){
  const bump=(cx,cz,a,wx,wz)=>{let u=(x-cx)/wx,v=(z-cz)/wz;return a*Math.exp(-u*u-v*v);};
  let y=0;for(let i=0;i<4;i++){const lane=.125*i;y+=bump(lane,1.25+i*.045,.015,.045,.10)+bump(lane,2.1-i*.03,.011,.037,.075)+bump(lane,3.8,.032,.18,.23);}
  y+=.003*Math.sin(z*29)*Math.sin(z*3)**2*(z>.45&&z<5.5?1:0);
  return y;
 }
 function surface(course,z){if(course.kind18!=='offroad')return {name:'Asphalt',rr:course.surface||1,mu:1,color:'#495663'};
  if(z>=2.45&&z<3.42)return {name:'Sand',rr:2.9,mu:.48,color:'#bba475'};
  if(z>=.85&&z<2.45)return {name:'Steine',rr:1.7,mu:.72,color:'#6e7774'};
  if(z>=3.42&&z<4.2)return {name:'Rampe',rr:1.3,mu:.86,color:'#797e84'};
  return {name:'Erde',rr:1.3,mu:.86,color:'#927959'};
 }
 function lapState(s,course){const d=course.lap18||1;return {lap:clamp(Math.floor(Math.max(0,s)/d)+1,1,course.laps18||1),distance:Math.max(0,s),finished:s>=course.length};}
 function mesh(course,step=.035){
  let frames=[];const path=course.path18,len=path==='circuit'?lap:course.length;let start=path==='circuit'?0:-.3,end=path==='circuit'?len:len+.3;const count=Math.ceil((end-start)/step);
  for(let i=0;i<=count;i++)frames.push(geometry(start+(end-start)*i/count,path));
  const width=course.width18/2,verts=[],indices=[];for(let i=0;i<frames.length;i++){const g=frames[i];for(let side of [-1,1])verts.push(...add(g.p,mul(g.side,side*width)));if(i){let a=(i-1)*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}}
  return {frames,verts,indices};
 }
 return {definitions,geometry,project,terrain,surface,lapState,mesh,lap,loopEnd,lead,stuntLength};
}
export const tracks18=makeTracks18();
