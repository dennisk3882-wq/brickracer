"""Apply preview to verified 0.16 Android HTML; leave source blocks unchanged."""
from pathlib import Path
import re, subprocess
root=Path('app/src/main/assets/www')
p=root/'index.html'
s=p.read_text(encoding='utf-8')
def once(old,new):
    global s
    if s.count(old)!=1: raise RuntimeError(f'patch anchor count {s.count(old)}: {old[:100]}')
    s=s.replace(old,new,1)
once('let forward=qrot11(b.q,[0,0,1]),yaw=Math.atan2(forward[0],forward[2]),z=b.p[2]', 'powerStep17(c,b,h);let forward=qrot11(b.q,[0,0,1]),yaw=Math.atan2(forward[0],forward[2]),z=b.p[2]')
once('b.steer=clamp14(assist?turn*1.5:steering*.35,-.42,.42);let zmax=', 'b.steer=clamp14(assist?turn*1.5:steering*.35,-.42,.42);steeringStep17(b,h);let zmax=')
once('let a=w.local[2]>zmax-(zmax-zmin)*.25?b.steer:0;let f=', 'let a=wheelAngle17(b,i,w.local[2]>zmax-(zmax-zmin)*.25?b.steer:0);let f=')
# Inherit spatial mode for the flat motor track; existing mode selection stays available elsewhere.
once("['curve14','jump14','hardjump14','bank14'].includes($('course').value)", "['curve14','jump14','hardjump14','bank14','flat17'].includes($('course').value)")
once("let soft=cc.w?(.18/(b.stiffness15*h*h))*(cc.gap<-.15*cc.w.r?.05:1):0;let next=", "let soft=cc.w?(.18/(b.stiffness15*h*h))*(cc.gap<-.15*cc.w.r?.05:1):0;let sc17=suspensionCoefficients17(b,cc,h);if(sc17){soft=sc17.soft;target=sc17.target;}let next=")
once("if(!b.contact&&!bodyContacts.some(c=>c.N>1e-10))", "suspensionFinish17(b,h);if(!b.contact&&!bodyContacts.some(c=>c.N>1e-10))")
once("let angle=b.angle[f.driveGroup13]??0;return transform([p[0],q[1]+dy*Math.cos(angle)-dz*Math.sin(angle),q[2]+dy*Math.sin(angle)+dz*Math.cos(angle)])", "return transform(wheelVisual17(b,f,p))")
once("return [v[0],v[1]-baseY,v[2]];}if(f.wheelCenter&&!f.dropped10)", "return [v[0],v[1]-baseY,v[2]];}let gp17=gearPoint17(c,b,f,p);if(gp17)return transform(gp17);if(f.wheelCenter&&!f.dropped10)")
once("for(let i=0;i<a.length;i++)if(roles[i]==='tyre'&&!usedTires.has(i))", "releaseDifferentialLocks17(a,wheels,issues);releaseMotorLocks17(a,wheels,issues);for(let i=0;i<a.length;i++)if(roles[i]==='tyre'&&!usedTires.has(i))")
once("let cc=contact14(b,course,world11(b,w.local),w.r);", "let cc=contact14(b,course,world11(b,driveContactCenter17(b,i,w)),w.r);")
once("if(c.v<.025&&b.t>.5){b.freeTime+=h;", "if(c.v<.025&&b.t>.5&&!(b.config17?.motor&&b.config17.motor!=='off'&&c===racers[0]&&throttle17===0)){b.freeTime+=h;")
once("for(let [k,g] of b.groups.entries()){let prev=b.omega[k];", "syncGearInertia17(c,b);for(let [k,g] of b.groups.entries()){if(gearFriction17(b,k,g,h))continue;let prev=b.omega[k];")
once("b.omega[cc.k]-=dl*r/g.J;", "wheelImpulse17(b,cc.k,-dl*r);")
primitives=(root/'mechanics17.mjs').read_text(encoding='utf-8').replace('export const mechanics17=', 'const mechanics17=')
drive=(root/'drive17.mjs').read_text(encoding='utf-8')
drive=drive.replace("import {mechanics17} from './mechanics17.mjs';", '').replace('export const drive17=', 'const drive17=')
mesh=(root/'mesh17.mjs').read_text(encoding='utf-8').replace('export const mesh17=', 'const mesh17=')
suspension=(root/'suspension17.mjs').read_text(encoding='utf-8').replace('export const suspension17=', 'const suspension17=')
transmission=(root/'transmission17.mjs').read_text(encoding='utf-8').replace('export const transmission17=', 'const transmission17=')
mount=(root/'mount17.mjs').read_text(encoding='utf-8').replace('export const mount17=', 'const mount17=')
differential=(root/'differential17.mjs').read_text(encoding='utf-8').replace('export const differential17=', 'const differential17=')
steering=(root/'steering17.mjs').read_text(encoding='utf-8').replace('export const steering17=', 'const steering17=')
systems=(root/'systems17.mjs').read_text(encoding='utf-8').replace('export const systems17=', 'const systems17=')
coupling=(root/'coupling17.mjs').read_text(encoding='utf-8').replace('export const coupling17=', 'const coupling17=')
racklink=(root/'racklink17.mjs').read_text(encoding='utf-8').replace('export const rackLink17=', 'const rackLink17=')
electric=(root/'electric17.mjs').read_text(encoding='utf-8').replace('export const electric17=', 'const electric17=')
dogbox=(root/'dogbox17.mjs').read_text(encoding='utf-8').replace('export const dogbox17=', 'const dogbox17=')
runtime=(root/'runtime17.js').read_text(encoding='utf-8')
once('</script><script src="library-loader.js"></script><footer hidden>', '\n'+primitives+'\n'+drive+'\n'+mesh+'\n'+suspension+'\n'+transmission+'\n'+mount+'\n'+differential+'\n'+steering+'\n'+systems+'\n'+coupling+'\n'+racklink+'\n'+electric+'\n'+dogbox+'\n'+runtime+'\n</script><script src="library-loader.js"></script><footer hidden>')
once('<title>BrickRacer 0.16 – 3D-Kontaktphysik</title>', '<title>BrickRacer 0.17 – Mechanikvorschau</title>')
p.write_text(s,encoding='utf-8')
# Syntax check every inline JavaScript block without executing the editor in Node.
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S|re.I)):
    if not script.strip():continue
    tmp=Path('/tmp')/f'brickracer17-script-{i}.js'
    tmp.write_text(script,encoding='utf-8')
    subprocess.run(['node','--check',str(tmp)],check=True)
print('0.17 preview patched; all inline scripts passed syntax checks')
