"""Add original roadmap step 8 to the checked 0.17 source without changing source chunks."""
from pathlib import Path
import re, subprocess
root=Path('app/src/main/assets/www')
p=root/'index.html';s=p.read_text(encoding='utf-8')
def once(old,new):
 global s
 if s.count(old)!=1: raise RuntimeError(f'Step 8 patch anchor {s.count(old)}: {old[:120]}')
 s=s.replace(old,new,1)
once('b.steer=clamp14(assist?turn*1.5:steering*.35,-.42,.42);steeringStep17(b,h);','b.steer=steerDemand18(b,course,steering,assist,clamp14(assist?turn*1.5:steering*.35,-.42,.42));steeringStep17(b,h);')
once('let rr=cc.w.rr*course.surface*(cc.off?2:1),j=', 'let rr=cc.w.rr*surface18(course,cc.p).rr*(cc.off?2:1),j=')
once('roll=Math.acos(clamp14(up[1],-1,1));b.rollMax=', 'roll=Math.acos(clamp14(upDot18(b,course,up),-1,1));b.rollMax=')
once('if(up[1]<0&&!b.upside)', 'if(upDot18(b,course,up)<0&&!b.upside)')
once('if(up[1]>.5)b.upside=false;', 'if(upDot18(b,course,up)>.5)b.upside=false;')
once('c.s=clamp14(b.p[2],0,course.length);c.v=Math.hypot(...b.v);c.peak=Math.max(c.peak,c.v);if(oldP[2]<course.length&&b.p[2]>=course.length){c.time=b.t-h+h*(course.length-oldP[2])/(b.p[2]-oldP[2]);c.done=true;c.s=course.length;}', 'progress18(c,course,oldP,h);c.v=Math.hypot(...b.v);c.peak=Math.max(c.peak,c.v);crashResult18(c,course,oldV,h,bodyContacts);')
once("if(b.p[1]<track14(course,b.p[0],b.p[2]).y-.5||Math.abs(b.p[0]-track14(course,0,b.p[2]).mid-.1875)>1.3||b.p[2]<-.8)c.fail='Strecke verlassen';","if(outside18(b,course))c.fail='Strecke verlassen';")
once('c.v=Math.hypot(...b.v);c.s=clamp14(b.p[2],0,course.length);c.peak=', 'c.v=Math.hypot(...b.v);if(course.path18){let g=tracks18.project(course.path18,b.p,b.progress18??0);if(Math.abs(g.s-(b.progress18??0))<.22){b.progress18=g.s;c.s=clamp14(g.s,0,course.length);}}else if(course.kind18!==\'crash\')c.s=clamp14(b.p[2],0,course.length);c.peak=')
once('<title>BrickRacer 0.17 – Mechanikvorschau</title>', '<title>BrickRacer 0.18 – Rennstrecken &amp; Fahrzeugprüfstand</title>')
module=(root/'tracks18.mjs').read_text(encoding='utf-8').replace('export const tracks18=', 'const tracks18=')
runtime=(root/'runtime18.js').read_text(encoding='utf-8')
once('</script><script src="library-loader.js"></script><footer hidden>', '\n'+module+'\n'+runtime+'\n</script><script src="library-loader.js"></script><footer hidden>')
p.write_text(s,encoding='utf-8')
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S|re.I)):
 if not script.strip():continue
 tmp=Path('/tmp')/f'brickracer18-script-{i}.js';tmp.write_text(script,encoding='utf-8');subprocess.run(['node','--check',str(tmp)],check=True)
print('0.18 track and test bench patch syntax verified')
