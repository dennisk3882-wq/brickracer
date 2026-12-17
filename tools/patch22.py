"""Add original roadmap step 12: adaptive presentation and mobile controls."""
from pathlib import Path
import re, subprocess
root=Path('app/src/main/assets/www'); p=root/'index.html'; s=p.read_text(encoding='utf-8')
def once(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'Step 12 anchor {s.count(a)}: {a[:100]}')
 s=s.replace(a,b,1)
def edit(start,end,fn):
 global s
 a=s.index(start); b=s.index(end,a+len(start)); s=s[:a]+fn(s[a:b])+s[b:]
def spatial(c):
 c=c.replace("let bg=rc.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#8dc6dd');bg.addColorStop(.55,'#d7e8e1');bg.addColorStop(1,'#5e8e65');rc.fillStyle=bg;rc.fillRect(0,0,w,h);","raceSky22(rc,w,h);")
 c=c.replace("for(let z=lo;z<hi;z+=.035){let end=Math.min(hi,z+.035);slab(-.75,1.2,z,end,'#749e67',-.018);slab(-.155,.53,z,end,'#303a43');","for(let z=lo;z<hi;z+=roadStep22()){let end=Math.min(hi,z+roadStep22());slab(-.91,1.32,z,end,Math.floor(z*9)%2?'#567a57':'#5b805c',-.024);slab(-.18,.55,z,end,'#263541',-.006);slab(-.155,.53,z,end,'#323f48');slab(-.18,-.155,z,end,Math.floor(z*12)%2?'#d9ddd9':'#b95445',.003);slab(.53,.555,z,end,Math.floor(z*12)%2?'#d9ddd9':'#b95445',.003);")
 c=c.replace("(i%2?'#535f68':'#48545e')","roadTone22(z,i)")
 c=c.replace("slab(x-.063,x-.058,z,end,'#ccd5d6',.002)","if(i===0||Math.floor(z*10)%2===0)slab(x-.063,x-.058,z,end,'#b8c5c6',.002)")
 c=c.replace("let faces=[],renderCars20=racers.concat(remoteRacers20());","let faces=[],renderCars20=racers.concat(remoteRacers20());for(const c of renderCars20){const b=c.spatial14;if(!b||c.s<lo||c.s>hi)continue;const q=project([b.p[0],ground(b.p[2],b.p[0])+.002,b.p[2]]);shadow22(rc,q[0],q[1],Math.max(9,sc*(b.half?.[0]||.035)*1.6));}")
 c=c.replace("world11(b,sub(p,b.localCG))","visualWorld22(b,p)").replace("world11(fragment,sub(p,fragment.localCG))","visualWorld22(fragment,p)")
 assert 'roadStep22()' in c and 'shadow22' in c and 'visualWorld22' in c
 return c
edit('function drawSpatial14(){','const drawLegacy14',spatial)
def special(c):
 c=c.replace("rc.fillStyle='#bad0d4';rc.fillRect(0,0,w,h);","raceSky22(rc,w,h);")
 c=c.replace("for(let z=lo;z<hi;z+=.025){for(let x=-.22;x<.6;x+=.055){","const dz=Math.min(.05,roadStep22());for(let z=lo;z<hi;z+=dz){for(let x=-.22;x<.6;x+=.08){")
 c=c.replace("x+.055","x+.08").replace("z+.025","z+dz")
 c=c.replace("poly([[x,track14(course,x,z).y,z],[x+.08,track14(course,x+.08,z).y,z],[x+.08,track14(course,x+.08,z+dz).y,z+dz],[x,track14(course,x,z+dz).y,z+dz]],surface.color,true);","poly([[x,track14(course,x,z).y,z],[x+.08,track14(course,x+.08,z).y,z],[x+.08,track14(course,x+.08,z+dz).y,z+dz],[x,track14(course,x,z+dz).y,z+dz]],surface.color,true);")
 c=c.replace("const b=c.spatial14;if(!b)continue;","const b=c.spatial14;if(!b)continue;if(Math.hypot(...sub(b.p,center))>2.9&&!b.fragments15?.some(f=>Math.hypot(...sub(f.p,center))<2.9))continue;")
 c=c.replace("world11(frag,sub(p,frag.localCG))","visualWorld22(frag,p)").replace("world11(b,sub(p,b.localCG))","visualWorld22(b,p)").replace("world11(b,sub(q||p,b.localCG))","visualWorld22(b,q||p)")
 c=c.replace("faces.push({pts,col,stroke,depth:dot(m,k.toward)});","const screen=pts.map(project);if(screen.every(p=>p[0]<0)||screen.every(p=>p[0]>w)||screen.every(p=>p[1]<0)||screen.every(p=>p[1]>h))return;faces.push({pts,screen,col,stroke,depth:dot(m,k.toward)});")
 c=c.replace("f.pts.forEach((p,i)=>{const a=project(p);i?rc.lineTo(...a):rc.moveTo(...a);});","f.screen.forEach((a,i)=>{i?rc.lineTo(...a):rc.moveTo(...a);});")
 assert 'visualWorld22' in c and 'f.screen' in c and 'const dz' in c
 return c
edit('function renderTrack18(){','const drawOld18',special)
# Apply pixel budget to both race renderers and editor (not independent export canvas).
s=s.replace('dpr=Math.min(devicePixelRatio,2)','dpr=renderDpr22(w,h)')
# editor r dimensions exist, its dpr precedes w/h declaration in 2D
s=s.replace('dpr=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height','dpr=renderDpr22(r.width,r.height),w=r.width,h=r.height')
s=s.replace('dpr=Math.min(devicePixelRatio||1,2);if(!r.width','dpr=renderDpr22(r.width,r.height);if(!r.width')
# No fixed-step modification; only visual work frequency.
def pace(c):
 assert "updateRaceHUD()}if(!running" in c and "drawRace();raceRAF=" in c
 return c.replace("updateRaceHUD()}if(!running","if(dueHUD22(now,!running))updateRaceHUD()}if(!running").replace("drawRace();raceRAF=","if(dueRender22(now))drawRace();raceRAF=")
edit('function frame(now){',"$('raceOpen').onclick",pace)
mod=(root/'presentation22.mjs').read_text().replace('export ','')
mod='const presentation22=(()=>{\n'+mod+'\nreturn {profiles,pixelRatio,qualityLevel,rotateWorld,steering,inputState};})();\n'
runtime=(root/'runtime22.js').read_text()
once('</script><script src="library-loader.js"></script><footer hidden>','\n'+mod+runtime+'\n</script><script src="library-loader.js"></script><footer hidden>')
once('<title>BrickRacer 0.21 – Streckeneditor &amp; Fahrzeugwerkstatt</title>','<title>BrickRacer 1.0 – Fahrzeugbau &amp; Rennsimulation</title>')
once('BrickRacer 0.21 · Fahrzeugwerkstatt','BrickRacer 1.0 · Fahrzeugwerkstatt')
p.write_text(s,encoding='utf-8')
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S|re.I)):
 if not script.strip():continue
 tmp=Path('/tmp')/f'brickracer22-script-{i}.js';tmp.write_text(script,encoding='utf-8')
 subprocess.run(['node','--check',str(tmp)],check=True)
print('Step 12 presentation and touch controls syntax verified')
