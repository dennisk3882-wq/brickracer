"""Add original roadmap step 10 to the Step 9 offline engine."""
from pathlib import Path
import re, subprocess
root=Path('app/src/main/assets/www');p=root/'index.html';s=p.read_text(encoding='utf-8')
def once(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'Step 10 anchor {s.count(a)}: {a[:100]}')
 s=s.replace(a,b,1)
once("const solo=forcedSolo19(raceCourse)||$('raceMode19').value==='time'","const solo=forcedSolo19(raceCourse)||$('raceMode19').value!=='race'")
# Remote racers are visuals ONLY, not members of the local physics simulation.
a=s.index('function drawSpatial14(){');b=s.index('\nconst drawLegacy14=',a);chunk=s[a:b]
chunk=chunk.replace('let faces=[];for(let i=0;i<racers.length;i++){let c=racers[i];','let faces=[],renderCars20=racers.concat(remoteRacers20());for(let i=0;i<renderCars20.length;i++){let c=renderCars20[i];')
chunk=chunk.replace('for(let i=0;i<racers.length;i++){let c=racers[i];if(c.s<lo','for(let i=0;i<renderCars20.length;i++){let c=renderCars20[i];if(c.s<lo')
chunk=chunk.replace('let gp17=gearPoint17(c,b,f,p);','if(c.remote20)return transform(p);let gp17=gearPoint17(c,b,f,p);')
assert 'renderCars20=' in chunk and 'if(c.remote20)' in chunk
s=s[:a]+chunk+s[b:]
a=s.index('function renderTrack18(){');b=s.index('\nconst drawOld18=',a);chunk=s[a:b]
chunk=chunk.replace('for(const c of racers){','for(const c of racers.concat(remoteRacers20())){')
chunk=chunk.replace('let q=gearPoint17(c,b,f,p);','if(c.remote20)return world11(b,sub(p,b.localCG));let q=gearPoint17(c,b,f,p);')
assert 'racers.concat(remoteRacers20())' in chunk and 'if(c.remote20)' in chunk
s=s[:a]+chunk+s[b:]
once('<title>BrickRacer 0.19 – Computergegner &amp; Rennsimulation</title>','<title>BrickRacer 0.20 – Online-Multiplayer &amp; Ranglisten</title>')
# Old renderer might execute at initial page load, before online state initialization.
once('function drawSpatial14(){','function drawSpatial14(){')
runtime=(root/'runtime20.js').read_text(encoding='utf-8')
once('</script><script src="library-loader.js"></script><footer hidden>','\n'+runtime+'\n</script><script src="library-loader.js"></script><footer hidden>')
p.write_text(s,encoding='utf-8')
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S|re.I)):
 if not script.strip():continue
 tmp=Path('/tmp')/f'brickracer20-script-{i}.js';tmp.write_text(script,encoding='utf-8')
 subprocess.run(['node','--check',str(tmp)],check=True)
print('0.20 online client syntax verified')
