// Android SAF export bridge
(() => {
  const bridge=window.BrickRacerAndroid;if(!bridge)return;
  const original=HTMLAnchorElement.prototype.click;let busy=false;
  async function save(anchor){
    if(busy){alert('Ein Export läuft bereits.');return;}
    busy=true;let token='';
    try{
      const response=await fetch(anchor.href),blob=await response.blob();
      if(blob.size>64*1024*1024)throw Error('Export ist größer als 64 MB.');
      token=bridge.beginSave(anchor.download||'BrickRacer.json',blob.type);
      if(!token)throw Error('Datei kann derzeit nicht gespeichert werden.');
      for(let pos=0;pos<blob.size;pos+=49152){
        const bytes=new Uint8Array(await blob.slice(pos,pos+49152).arrayBuffer());
        let data='';for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192));
        if(!bridge.appendSave(token,btoa(data)))throw Error('Dateiübertragung fehlgeschlagen.');
      }
      if(!bridge.finishSave(token))throw Error('Speicherdialog konnte nicht geöffnet werden.');token='';
    }catch(e){if(token)bridge.cancelSave(token);alert(e.message)}finally{busy=false}
  }
  function isExport(a){return a&&a.download&&/^(blob:|data:)/.test(a.href)}
  HTMLAnchorElement.prototype.click=function(){if(isExport(this)){void save(this);return}return original.call(this)};
  document.addEventListener('click',event=>{let a=event.target.closest?.('a');if(isExport(a)){event.preventDefault();void save(a)}},true);
})();
