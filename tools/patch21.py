"""Add original roadmap step 11 to the restored step 10 game."""
from pathlib import Path
import re, subprocess
root=Path('app/src/main/assets/www'); p=root/'index.html'; s=p.read_text(encoding='utf-8')
def once(a,b):
 global s
 if s.count(a)!=1: raise RuntimeError(f'Step 11 anchor {s.count(a)}: {a[:100]}')
 s=s.replace(a,b,1)
mod=(root/'workshop21.mjs').read_text().replace('export ','')
mod='const workshop21=(()=>{\n'+mod+'\nreturn {terrains,trackData,compileTrack,sample,assembly,vehicleData};})();\n'
runtime=(root/'runtime21.js').read_text()
once('</script><script src="library-loader.js"></script><footer hidden>', '\n'+mod+runtime+'\n</script><script src="library-loader.js"></script><footer hidden>')
once('<title>BrickRacer 0.20 – Online-Multiplayer &amp; Ranglisten</title>','<title>BrickRacer 0.21 – Streckeneditor &amp; Fahrzeugwerkstatt</title>')
once('BrickRacer 0.16 · 3D-Kontaktphysik','BrickRacer 0.21 · Fahrzeugwerkstatt')
once("slab(x-.061,x+.061,z,end,i%2?'#535f68':'#48545e',.001)","slab(x-.061,x+.061,z,end,raceCourse.kind21?surface18(raceCourse,[x,0,z]).color:(i%2?'#535f68':'#48545e'),.001)")
p.write_text(s,encoding='utf-8')
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S|re.I)):
 if not script.strip():continue
 tmp=Path('/tmp')/f'brickracer21-script-{i}.js';tmp.write_text(script,encoding='utf-8')
 subprocess.run(['node','--check',str(tmp)],check=True)
print('0.21 workshop syntax verified')
