import pathlib, hashlib, re, base64, html, zipfile, struct, json
from pathlib import Path
out=Path('app/src/main/assets/www')
out.mkdir(parents=True,exist_ok=True)
parts=sorted(Path('source').glob('part-*'))
assert len(parts)==16
original=b''.join(p.read_bytes() for p in parts)
assert hashlib.sha256(original).hexdigest()=='33767161711f02c17dbc7d525a9cc7661f46f4910b2361b7f9d27d45600538ba','Source SHA mismatch'
s=original.decode('utf-8')
i=s.index('<script>window.loadRapier16');j=s.index('</script>',i)+9
rapier=base64.b64decode(re.search(r'atob\("([A-Za-z0-9+/=]+)"\)',s[i:j])[1],validate=True)
assert hashlib.sha256(rapier).hexdigest()=='02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0'
(out/'rapier.mjs').write_bytes(rapier)
s=s[:i]+'<script src="android-bridge.js"></script><script>window.loadRapier16=()=>import("./rapier.mjs");</script>'+s[j:]
license=re.search(r'<pre id="rapierLicense16" hidden>(.*?)</pre>',s,re.S)
(out/'rapier-LICENSE.txt').write_text(html.unescape(license[1]),encoding='utf-8')
s=s[:license.start()]+s[license.end():]
s=s.replace('</script><footer hidden>','</script><script src="library-loader.js"></script><footer hidden>')
s=s.replace('Komplettedition: Bibliothek ist integriert. Kompaktedition: vorhandenes complete.zip einmal auswählen. Kein Entpacken. Modelle speichern verwendete Teile.','Die APK enthält die Originalbibliothek in separaten Archivblöcken. Bauteile werden nur bei Bedarf aus dem lokalen Speicher geladen. Modelle speichern verwendete Teile.')
assert hashlib.sha256(s.encode()).hexdigest()=='4a72da5e641699ab10e9eb198fca75baf3ca6acde65b6421ea2c413be66d9c22','Android index mismatch'
(out/'index.html').write_bytes(s.encode())
p=Path('complete.zip')
d=out/'library';d.mkdir(exist_ok=True)
rows=[];h=hashlib.sha256();n=0;size=p.stat().st_size;chunk_size=786432
with zipfile.ZipFile(p) as z, p.open('rb') as raw:
    for info in z.infolist():
        if info.is_dir():continue
        k=info.filename.replace('\\','/').lower();k=k[6:] if k.startswith('ldraw/') else k
        assert not info.flag_bits&1 and info.compress_type in [0,8]
        raw.seek(info.header_offset);hdr=raw.read(30)
        assert hdr[:4]==b'PK\x03\x04'
        nl,el=struct.unpack_from('<HH',hdr,26)
        rows.append([k,info.header_offset+30+nl+el,info.compress_size,info.file_size,info.compress_type])
    raw.seek(0)
    while True:
        data=raw.read(chunk_size)
        if not data:break
        (d/f'chunk-{n:03}.bin').write_bytes(data);h.update(data);n+=1
    assert z.testzip() is None
assert h.hexdigest()=='5aa29ab0e89f8956922eb3ccee8bdc98b99c1b51f2766ca3419315b9ad210241'
assert len(rows)==37815 and n==175
assert sum(r[0].startswith('parts/') and r[0].count('/')==1 and r[0].endswith('.dat') for r in rows)==25235
(d/'index.json').write_text(json.dumps({'version':'2026-11','sha256':h.hexdigest(),'bytes':size,'chunkSize':chunk_size,'chunks':n,'entries':rows},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('Exact original source, Android index, Rapier and LDraw verified',len(rows),n)
