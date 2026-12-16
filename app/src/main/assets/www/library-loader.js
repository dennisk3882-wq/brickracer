async function startLocalLibrary16(){
  const base='library/';
  ldStatus('Integrierte Bibliothek wird vorbereitet …');
  const response=await fetch(base+'index.json');if(!response.ok)throw Error('Bibliotheksindex fehlt');
  const meta=await response.json(),entries=new Map(meta.entries.map(([k,start,size,unpacked,method])=>[k,{start,size,unpacked,method}]));
  const cache=new Map();let loaded=0;const limit=8;
  async function chunk(i){if(!Number.isInteger(i)||i<0||i>=meta.chunks)throw Error('Ungültiger Archivblock');if(cache.has(i)){let p=cache.get(i);cache.delete(i);cache.set(i,p);return p}let p=fetch(base+'chunk-'+String(i).padStart(3,'0')+'.bin').then(async r=>{if(!r.ok)throw Error('Archivblock '+i+' fehlt');let b=new Uint8Array(await r.arrayBuffer());let expected=Math.min(meta.chunkSize,meta.bytes-i*meta.chunkSize);if(b.length!==expected)throw Error('Archivblock '+i+' beschädigt');loaded++;return b}).catch(e=>{cache.delete(i);throw e});cache.set(i,p);while(cache.size>limit)cache.delete(cache.keys().next().value);return p;}
  const archive={entries,async text(name){return ldDecoder.decode(await this.bytes(name))},async bytes(name){let e=entries.get(ldKey(name));if(!e)throw Error('Fehlende Datei '+name);let first=Math.floor(e.start/meta.chunkSize),last=Math.floor((e.start+Math.max(0,e.size-1))/meta.chunkSize),out=new Uint8Array(e.size),written=0;for(let i=first;i<=last;i++){let b=await chunk(i),from=Math.max(0,e.start-i*meta.chunkSize),to=Math.min(b.length,e.start+e.size-i*meta.chunkSize);let part=b.subarray(from,to);out.set(part,written);written+=part.length}if(written!==e.size)throw Error('Unvollständige Archivdatei');if(e.method===8)out=new Uint8Array(await new Response(new Blob([out]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else if(e.method!==0)throw Error('ZIP-Kompression nicht unterstützt');if(out.length!==e.unpacked)throw Error('ZIP-Länge stimmt nicht');return out}};
  await installArchive(archive,OFFICIAL_CATALOG,OFFICIAL_COLORS);
  $('ldStatus').textContent+=' · lokal · bedarfsgeladen';
  $('ldOnline').textContent='Lokale Bibliothek neu laden';$('ldOnline').onclick=()=>startLocalLibrary16().catch(e=>ldStatus('Bibliothek: '+e.message));
  window.libraryInfo16=()=>({entries:entries.size,loadedChunks:loaded,cachedChunks:cache.size,maxCachedBytes:limit*meta.chunkSize,archiveBytes:meta.bytes,catalog:LD.catalog.length});
  return true;
}
window.libraryReady16=startLocalLibrary16().catch(e=>{ldStatus('Lokale Bibliothek: '+e.message);return false});
