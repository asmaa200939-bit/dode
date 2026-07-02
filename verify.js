(function(){
  // Minimal smoke-test helpers (console only)
  const log = (...a)=>console.log('[verify]',...a);

  async function headOk(url){
    try{
      const r = await fetch(url, { method:'HEAD', cache:'no-store' });
      return !!(r && r.ok);
    }catch(e){
      return false;
    }
  }

  async function run(){
    const candidates = {
      music: ['./audio/audiomahmoud-elesseily.mp3','./audio/music.mp3'],
      video: ['./images & video/WhatsApp Video 2026-07-01 at 11.52.53 PM.mp4','./images & video/images & video video.mp4'],
      manifest: ['./assets/media-manifest.json','./images%20%26%20video/manifest.json']
    };

    for(const [k, arr] of Object.entries(candidates)){
      for(const u of arr){
        const ok = await headOk(u);
        if(ok){ log(k,'OK',u); break; }
      }
    }
  }

  // Browser usage:
  if(typeof document !== 'undefined'){
    document.addEventListener('DOMContentLoaded', run);
  }else{
    // Node usage:
    run().catch(()=>{});
  }
})();


