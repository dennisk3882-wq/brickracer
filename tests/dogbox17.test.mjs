import {dogbox17} from '../app/src/main/assets/www/dogbox17.mjs';
function verifyDogbox17(m){
 let n=0;const ok=x=>{if(!x)throw Error("dogbox assertion "+(n+1));n++};const eq=(a,b)=>ok(Math.abs(a-b)<1e-8);
 ok(m.clutchTeeth("Technic Gear 16 Tooth with Clutch on Both Sides · 18946")===16);ok(m.clutchTeeth("Technic Gear 20 Tooth Double Bevel with Clutch on Both Sides · 35185")===20);ok(m.clutchTeeth("Technic Gear 24 Tooth Clutch with Dark Grey Centre")===null);ok(m.clutchTeeth("Technic Gear 16 Tooth")===null);
 ok(m.identify("Technic Transmission Driving Ring  3L · 18947")==="ring");ok(m.identify("Technic Axle Joiner  3L with Ridges for Driving Ring · 18948")==="sleeve");ok(m.identify("Technic Transmission Changeover Catch Type 1")==="fork");ok(m.identify("Technic Transmission Driving Ring Extension")==null);
 const u=[1,0,0],ring={id:0,axis:u,center:[0,0,0],width:.012},sleeve={id:1,axis:u,center:[0,0,0]},pair=(x,t,v,i)=>({driver:{id:i,shaft:2,teeth:t,axis:u,center:[x,0,.016],width:.004},driven:{id:i+1,shaft:3,teeth:v,axis:u,center:[x,0,0],width:.004}}),pairs=[pair(-.010,12,20,5),pair(.010,16,16,7)],raw={input:2,output:3,ring,sleeve,pairs,parts:[0,1,2,3,4,5,6,7,8],fork:4};
 const q=m.validate(raw);ok(!!q);eq(q.low.ratio,20/12);eq(q.high.ratio,1);eq(q.low.travel,-.003);eq(q.high.travel,.003);
 ok(!m.validate({...raw,input:3}));ok(!m.validate({...raw,fork:null}));ok(!m.validate({...raw,pairs:[pairs[0],pair(-.012,16,16,7)]}));ok(!m.validate({...raw,pairs:[pairs[0],pair(.022,16,16,7)]}));ok(!m.validate({...raw,pairs:[pairs[0],pair(.010,12,20,7)]}));
 const full=m.engagement(q,{gear:"dogLow",target:null});eq(full.ratio,20/12);eq(full.factor,1);eq(full.offset,-.003);
 const neutral=m.engagement(q,{gear:"neutral",target:null});eq(neutral.offset,0);ok(!neutral.stage);
 const dis=m.engagement(q,{gear:"dogLow",target:"dogHigh",elapsed:.06});eq(dis.offset,-.0015);ok(!dis.stage);
 const mid=m.engagement(q,{gear:"dogLow",target:"dogHigh",elapsed:.16});eq(mid.offset,0);ok(!mid.stage);
 const re=m.engagement(q,{gear:"dogLow",target:"dogHigh",elapsed:.275});eq(re.offset,.0015);eq(re.factor,.5);eq(re.ratio,1);
 ok(m.active(q,Array(9).fill(true)));const a=Array(9).fill(true);a[4]=false;ok(!m.active(q,a));return n;
}
console.log(verifyDogbox17(dogbox17)+' dogbox assertions passed');
