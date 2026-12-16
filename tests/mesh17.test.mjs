import {mesh17} from '../app/src/main/assets/www/mesh17.mjs';
function verifyMesh17(m){
 let n=0;const ok=x=>{if(!x)throw Error("mesh assertion "+(n+1));n++};
 const a={id:1,shaft:10,teeth:8,center:[0,0,0],axis:[1,0,0],width:.004};
 const b={id:2,shaft:11,teeth:24,center:[0,0,.016],axis:[-1,0,0],width:.004};
 const c={id:3,shaft:11,teeth:12,center:[.01,0,.016],axis:[1,0,0],width:.004};
 const d={id:4,shaft:12,teeth:20,center:[.01,0,.032],axis:[1,0,0],width:.004};
 ok(m.teeth("Technic Gear 8 Tooth")===8);ok(m.teeth("Technic Gear 20 Tooth Double Bevel")===20);ok(m.teeth("Technic Gear  8 Tooth · 3647")===8);ok(m.teeth("Technic Gear 24 Tooth with Single Axle Hole · 3648b")===24);ok(m.teeth("Technic Gear 12 Tooth Bevel · 6589")===null);ok(m.teeth("Technic Gear  8 Tooth Reinforced Sliding")===null);ok(m.teeth("Technic Gear 36 Tooth Double Bevel")===36);ok(m.teeth("Technic Gear 24 Tooth Clutch")===null);ok(m.teeth("Technic Gear Rack")===null);
 ok(m.mesh(a,b));ok(!m.mesh(a,{...b,shaft:10}));ok(!m.mesh(a,{...b,center:[0,0,.017]}));ok(!m.mesh(a,{...b,center:[.004,0,.016]}));ok(!m.mesh(a,{...b,axis:[0,0,1]}));ok(!m.mesh(a,c));
 const links=m.graph([a,b,c,d]);ok(links.length===2);
 const p=m.path(links,10,12);ok(p.stages.length===2);ok(p.stages[0].driver===8&&p.stages[0].driven===24);ok(p.stages[1].driver===12&&p.stages[1].driven===20);ok(p.parts.length===7);
 const q=m.path(links,12,10);ok(q.stages[0].driver===20&&q.stages[1].driven===8);
 ok(m.path(links,10,99)===null);ok(m.path(links,10,10)===null);
 ok(m.path([...links,{a:{...a,shaft:10},b:{...b,shaft:13}}],10,12)===null);
 ok(m.path([...links,{a:{...a,shaft:12},b:{...b,shaft:10}}],10,12)===null);
 ok(m.path([...links,links[0]],10,12)===null);
 return n;
}
console.log(verifyMesh17(mesh17)+' gear mesh assertions passed');
