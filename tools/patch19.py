"""Add original roadmap step 9 after verified step 8 reconstruction."""
from pathlib import Path
import re, subprocess
root=Path('app/src/main/assets/www')
p=root/'index.html';s=p.read_text(encoding='utf-8')
def once(old,new):
 global s
 if s.count(old)!=1: raise RuntimeError(f'Step 9 anchor {s.count(old)}: {old[:120]}')
 s=s.replace(old,new,1)
mod=(root/'race19.mjs').read_text(encoding='utf-8').replace('export const race19=','const race19=')
runtime=(root/'runtime19.js').read_text(encoding='utf-8')
once('</script><script src="library-loader.js"></script><footer hidden>', '\n'+mod+'\n'+runtime+'\n</script><script src="library-loader.js"></script><footer hidden>')
once('<title>BrickRacer 0.18 – Rennstrecken &amp; Fahrzeugprüfstand</title>','<title>BrickRacer 0.19 – Computergegner &amp; Rennsimulation</title>')
p.write_text(s,encoding='utf-8')
for i, script in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S|re.I)):
 if not script.strip():continue
 tmp=Path('/tmp')/f'brickracer19-script-{i}.js';tmp.write_text(script,encoding='utf-8')
 subprocess.run(['node','--check',str(tmp)],check=True)
print('0.19 race engine and UI syntax verified')
