/* Auto-load photos/video (with best-effort directory listing) and interactive galleries */

(function(){
  // Source-of-truth folders from the user environment
  // (NOT assets/, because the project is now reading directly from existing folders)
  const IMG_DIR = './images & video/';
  const VIDEO_DIR = './images & video/';


  function buildPhotoListFromDom(){
    // Without server directory listing, we rely on a manifest generated optionally.
    // If user provides /assets/images/manifest.json it will be used.
    // Unified media manifest handling is provided by js/media.js
    // (window.APP.media.getAllPhotos)
    return null;
  }

  async function getAllImages(){
    // Prefer manifest-based loader with fallbacks
    if(window.APP?.media?.getAllPhotos){
      return window.APP.media.getAllPhotos({ max: 80 });
    }

    // Fallback: try WhatsApp folder manifest (direct)
    const manifest = await buildPhotoListFromDom();
    if(manifest && Array.isArray(manifest)) return manifest.map(p => p.startsWith('http')? p : IMG_DIR + p);
    if(manifest && manifest.files && Array.isArray(manifest.files)) return manifest.files.map(p => IMG_DIR + p);
    return [];
  }

  async function getFirstVideo(){
    if(window.APP?.media?.getFirstVideo){
      return window.APP.media.getFirstVideo();
    }

    // Fallback to old heuristic guesses
    const candidates = [
      `${VIDEO_DIR}WhatsApp%20Video%202026-07-01%20at%2011.52.53%20PM.mp4`,
      `${VIDEO_DIR}WhatsApp Video 2026-07-01 at 11.52.53 PM.mp4`,
      `${VIDEO_DIR}images%20&%20video%20video.mp4`,
      `${VIDEO_DIR}video.mp4`,
      `${VIDEO_DIR}movie.mp4`,
      `${VIDEO_DIR}love.mp4`,
      `${VIDEO_DIR}1.mp4`
    ];

    for(const c of candidates){
      try{
        const res = await fetch(c, { method:'HEAD' });
        if(res.ok) return c;
      }catch(e){}
    }

    return null;
  }

  function shuffle(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function initPolaroidGrid(images){
    const grid = document.getElementById('polaroidGrid');
    if(!grid) return;

    const list = shuffle(images).slice(0, Math.min(75, images.length));

    const frag = document.createDocumentFragment();
    list.forEach((src, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'polaroidCard';
      const rot = (Math.random()*12 - 6);

      card.style.setProperty('--rot', `${rot}deg`);
      card.innerHTML = `
        <img src="${src}" alt="photo ${idx+1}" loading="lazy" />
        <span class="polaroidCap">${idx+1}</span>
      `;
      card.addEventListener('click', () => openLightbox(list, src));
      frag.appendChild(card);
    });

    grid.innerHTML='';
    grid.appendChild(frag);

    // Inject polaroid CSS dynamically if not present
    if(!document.getElementById('polaroidStyle')){
      const st = document.createElement('style');
      st.id='polaroidStyle';
      st.textContent = `
        .polaroidCard{
          appearance:none; border:none; cursor:pointer;
          padding: 14px 12px 12px;
          background: linear-gradient(135deg, rgba(255,77,163,.10), rgba(255,196,227,.05));
          border:1px solid rgba(255,119,200,.22);
          border-radius: 22px;
          box-shadow: 0 0 40px rgba(255,77,163,.10);
          transform: rotate(var(--rot));
          transition: transform .25s ease, box-shadow .25s ease;
          animation: polaroidFloat ${6 + Math.random()*4}s ease-in-out infinite;
          position:relative;
          overflow:hidden;
        }
        .polaroidCard:before{
          content:''; position:absolute; inset:-1px;
          background: radial-gradient(320px 120px at 20% 0%, rgba(255,77,163,.22), transparent 60%);
          opacity:.85;
          pointer-events:none;
        }
        .polaroidCard img{
          width:100%; height: 190px; object-fit: cover;
          border-radius: 16px;
          position:relative;
          box-shadow: 0 0 24px rgba(255,77,163,.12);
          border:1px solid rgba(255,119,200,.20);
        }
        .polaroidCap{ display:block; margin-top:8px; font-size:12px; color: rgba(255,196,227,.72); letter-spacing:.6px; text-shadow: 0 0 16px rgba(255,77,163,.35); }
        .polaroidCard:hover{
          transform: rotate(0deg) translateY(-8px) scale(1.02);
          box-shadow: 0 0 70px rgba(255,77,163,.18);
        }
      `;
      document.head.appendChild(st);
    }
  }

  function initLightbox(){
    const lb = document.getElementById('lightbox');
    if(!lb) return;
    const overlay = lb.querySelector('.lightbox__overlay');
    const closeBtn = document.getElementById('lbClose');
    const imgEl = document.getElementById('lbImg');
    const prevBtn = document.getElementById('lbPrev');
    const nextBtn = document.getElementById('lbNext');

    let list = [];
    let index = 0;

    const open = (arr, src) => {
      list = arr;
      index = Math.max(0, list.indexOf(src));
      imgEl.src = list[index];
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden','true');
      document.body.style.overflow = '';
    };

    const step = (dir) => {
      if(!list.length) return;
      index = (index + dir + list.length) % list.length;
      imgEl.src = list[index];
    };

    overlay && overlay.addEventListener('click', close);
    closeBtn && closeBtn.addEventListener('click', close);
    prevBtn && prevBtn.addEventListener('click', () => step(-1));
    nextBtn && nextBtn.addEventListener('click', () => step(1));

    window.addEventListener('keydown', (e)=>{
      if(!lb.classList.contains('is-open')) return;
      if(e.key==='ArrowLeft') step(-1);
      if(e.key==='ArrowRight') step(1);
      if(e.key==='Escape') close();
    });

    window.openLightbox = open;
  }

  function initFolders(images){
    const grid = document.getElementById('folderGrid');
    if(!grid) return;

    const defs = window.APP?.folderDefs || [
      { key:'beginnings', label:'💖 البدايات' },
      { key:'laugh', label:'😂 أيام الضحك' },
      { key:'trips', label:'✈️ الخروجات' },
      { key:'best', label:'📷 أجمل صورنا' },
      { key:'moments', label:'❤️ لحظات لا تنسى' },
      { key:'details', label:'🌸 تفاصيل صغيرة' }
    ];

    // Heuristic mapping: if images contain key words in their filenames use them; else slice sequentially.
    const byKey = (key) => {
      const lowerKey = key.toLowerCase();
      const hit = images.filter(p => p.toLowerCase().includes(lowerKey));
      if(hit.length) return hit;
      return [];
    };

    const chunks = [];
    let cursor = 0;
    for(let i=0;i<defs.length;i++){
      const k = defs[i].key;
      const group = byKey(k);
      if(group.length){ chunks.push(group); continue; }
      const size = Math.max(8, Math.floor(images.length/defs.length));
      chunks.push(images.slice(cursor, cursor+size));
      cursor += size;
    }

    grid.innerHTML='';
    const frag = document.createDocumentFragment();

    defs.forEach((d, i) => {
      const card = document.createElement('div');
      card.className = 'folderCard';
      card.setAttribute('role','button');
      card.tabIndex=0;
      card.innerHTML = `
        <div class="folderCard__icon">${d.label.split(' ').slice(0,1).join(' ')}</div>
        <div class="folderCard__label">${d.label}</div>
      `;

      const groupImages = chunks[i] || [];
      const open = () => openFolderModal(d.label, groupImages);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e)=>{ if(e.key==='Enter') open(); });

      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  function openFolderModal(title, images){
    const modal = document.getElementById('galleryModal');
    if(!modal) return;
    const gallery = document.getElementById('modalGallery');
    const modalTitle = document.getElementById('modalTitle');

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden','false');
    modalTitle.textContent = title;

    gallery.innerHTML='';
    const frag = document.createDocumentFragment();

    images.slice(0, 12).forEach(src => {
      const b = document.createElement('button');
      b.type='button';
      b.className = 'polaroidMini';
      b.innerHTML = `<img src="${src}" alt="" />`;
      b.addEventListener('click', ()=> openLightbox(images, src));
      frag.appendChild(b);
    });

    gallery.appendChild(frag);

    if(!document.getElementById('polaroidMiniStyle')){
      const st = document.createElement('style');
      st.id='polaroidMiniStyle';
      st.textContent = `
        .polaroidMini{ padding:0; border:none; background: transparent; cursor:pointer; border-radius:18px; }
        .polaroidMini img{ width:100%; height: 140px; object-fit: cover; border-radius: 16px; border:1px solid rgba(255,119,200,.22); box-shadow: 0 0 26px rgba(255,77,163,.12); transition: transform .2s ease, box-shadow .2s ease; }
        .polaroidMini:hover img{ transform: translateY(-5px) scale(1.02); box-shadow: 0 0 40px rgba(255,77,163,.18); }
      `;
      document.head.appendChild(st);
    }
  }

  function initModals(){
    const modal = document.getElementById('galleryModal');
    if(modal){
      const overlay = modal.querySelector('[data-close]');
      const close = document.getElementById('modalClose');
      overlay && overlay.addEventListener('click', ()=>{ modal.classList.remove('is-open'); modal.setAttribute('aria-hidden','true'); });
      close && close.addEventListener('click', ()=>{ modal.classList.remove('is-open'); modal.setAttribute('aria-hidden','true'); });
    }
  }

  async function init(){
    const pageIsGallery = !!document.getElementById('polaroidGrid');
    const pageIsFolders = !!document.getElementById('folderGrid');

    initLightbox();
    initModals();

    const images = await getAllImages();

    if(pageIsGallery) initPolaroidGrid(images);
    if(pageIsFolders) initFolders(images);

    // Video injection
    const videoEl = document.getElementById('loveVideo');
    if(videoEl){
      const src = await getFirstVideo();
      if(src){
        videoEl.src = src;
        videoEl.load();
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

