/* Auto fallback media loader (no placeholders)
   - Builds photo list by reading ./images & video/manifest.json if present
   - Builds first video by trying known mp4 candidates
   - Builds first music by trying known audio candidates
   This file patches window.APP.media if assets/media-manifest.json is empty.
*/

(function(){
  const APP = window.APP || (window.APP = {});
  APP.media = APP.media || {};

  const IMAGES_MANIFEST_1 = './images%20%26%20video/manifest.json';
  const IMAGES_MANIFEST_2 = './images & video/manifest.json';
  const IMG_DIR = './images & video/';
  const VIDEO_DIR = './images & video/';

  async function fetchJSON(path){
    try{
      const r = await fetch(path, { cache:'no-store' });
      if(!r.ok) return null;
      return await r.json();
    }catch(e){
      return null;
    }
  }

  async function headExists(url){
    try{
      const r = await fetch(url, { method:'HEAD' });
      return !!(r && r.ok);
    }catch(e){
      return false;
    }
  }

  function uniq(arr){
    const s = new Set();
    const out = [];
    for(const x of arr){
      if(x && !s.has(x)){ s.add(x); out.push(x); }
    }
    return out;
  }

  async function buildPhotosFromLocalManifest(){
    const mf1 = await fetchJSON(IMAGES_MANIFEST_1);
    if(mf1) return normalizeManifestPhotos(mf1);
    const mf2 = await fetchJSON(IMAGES_MANIFEST_2);
    if(mf2) return normalizeManifestPhotos(mf2);
    return [];
  }

  function normalizeManifestPhotos(m){
    // Accept a few common shapes: {files:[]}, {photos:[]}, []
    let files = [];
    if(Array.isArray(m)) files = m;
    else if(m && Array.isArray(m.files)) files = m.files;
    else if(m && Array.isArray(m.photos)) files = m.photos;

    const list = (files || []).map(f=>{
      if(!f) return null;
      if(/^https?:\/\//i.test(f)) return f;
      if(f.startsWith(IMG_DIR)) return f;
      return IMG_DIR + String(f).replace(/^\.\/+/,'');
    });

    return uniq(list.filter(Boolean));
  }

  async function fallbackFirstVideo(){
    const candidates = [
      `${VIDEO_DIR}WhatsApp Video 2026-07-01 at 11.52.53 PM.mp4`,
      `${VIDEO_DIR}WhatsApp%20Video%202026-07-01%20at%2011.52.53%20PM.mp4`,
      `${VIDEO_DIR}images & video video.mp4`,
      `${VIDEO_DIR}images%20%26%20video%20video.mp4`,
      `${VIDEO_DIR}video.mp4`,
      `${VIDEO_DIR}love.mp4`,
      `${VIDEO_DIR}movie.mp4`,
      `${VIDEO_DIR}1.mp4`
    ];

    const cleaned = candidates.filter(Boolean);
    for(const c of cleaned){
      if(await headExists(c)) return c;
    }
    return null;
  }

  async function fallbackFirstMusic(){
    const candidates = [
      './audio/audiomahmoud-elesseily.mp3',
      './audio/music.mp3',
      './audio/bg.mp3'
    ];
    for(const c of candidates){
      if(await headExists(c)) return c;
    }
    return null;
  }

  async function patchIfEmpty(){
    const m = window.APP.media || {};

    // Detect emptiness for manifest-based loader.
    // If getAllPhotos returns empty, or getFirstVideo returns null, we replace with local fallback.
    const photos = await (m.getAllPhotos ? m.getAllPhotos({ max: 5 }).catch(()=>[]) : Promise.resolve([]));
    const video = await (m.getFirstVideo ? m.getFirstVideo().catch(()=>null) : Promise.resolve(null));

    if(Array.isArray(photos) && photos.length > 0 && video) return;

    // Patch with local fallback implementations.
    APP.media.getAllPhotos = async function({ max = 80 } = {}){
      const list = await buildPhotosFromLocalManifest();
      return list.slice(0, max);
    };
    APP.media.getFirstVideo = async function(){
      return await fallbackFirstVideo();
    };
    APP.media.getBackgroundMusicSrc = async function(){
      return await fallbackFirstMusic();
    };
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    patchIfEmpty().catch(()=>{});
  });
})();

