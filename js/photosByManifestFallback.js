(function(){
  // Generic fallback for manifests that are empty.
  // Provides stable list of photos for gallery/memories/end by reading images & video/manifest.json.
  const IMG_DIR = './images & video/';

  async function fetchJSON(path){
    try{
      const r = await fetch(path, { cache:'no-store' });
      if(!r.ok) return null;
      return await r.json();
    }catch(e){
      return null;
    }
  }

  function uniq(arr){
    const s = new Set();
    const out = [];
    for(const x of arr){
      if(x && !s.has(x)){
        s.add(x);
        out.push(x);
      }
    }
    return out;
  }

  function normalizeFiles(m){
    let files = [];
    if(Array.isArray(m)) files = m;
    else if(m && Array.isArray(m.files)) files = m.files;
    else if(m && Array.isArray(m.photos)) files = m.photos;
    else if(m && m.files && Array.isArray(m.files)) files = m.files;

    const list = (files || []).map(f => {
      if(!f) return null;
      if(/^https?:\/\//i.test(f)) return f;
      if(f.startsWith('images & video/')) return f;
      return IMG_DIR + String(f).replace(/^\.\/+/,'');
    });

    return uniq(list.filter(Boolean));
  }

  async function loadPhotos(){
    const mf1 = await fetchJSON('./images%20%26%20video/manifest.json');
    if(mf1) return normalizeFiles(mf1);
    const mf2 = await fetchJSON('./images & video/manifest.json');
    if(mf2) return normalizeFiles(mf2);
    return [];
  }

  // Patch APP.media if empty.
  document.addEventListener('DOMContentLoaded', async () => {
    const APP = window.APP || (window.APP = {});
    APP.media = APP.media || {};

    // If manifest-based loader exists but returns empty, patch it.
    try{
      const maybe = APP.media.getAllPhotos ? await APP.media.getAllPhotos({ max: 5 }) : [];
      if(Array.isArray(maybe) && maybe.length) return;
    }catch(e){}

    APP.media.getAllPhotos = async function({ max = 80 } = {}){
      const list = await loadPhotos();
      return list.slice(0, max);
    };
  });
})();

