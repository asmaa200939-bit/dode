(function(){
  // Memories page: inject photo "memories" and small cards.
  const APP = window.APP || (window.APP = {});

  const getAllImagesSafe = async () => {
    try {
      if (APP?.media?.getAllPhotos) return await APP.media.getAllPhotos({ max: 120 });
    } catch (e) {}

    // Fallback: try assets/media-manifest.json? (might be empty) then local folder manifest
    try {
      const mf = await fetch('./images%20%26%20video/manifest.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null);
      const files = Array.isArray(mf) ? mf : (mf?.files || mf?.photos || []);
      if (Array.isArray(files) && files.length) {
return files.map(f => (f.startsWith('http') ? f : './images & video/' + String(f).replace(/^\.\/+/, ''))).slice(0, 120);
      }
    } catch (e) {}

    return [];
  };

  function injectStyles(){
    if(document.getElementById('memoriesPageStyle')) return;
    const st = document.createElement('style');
    st.id = 'memoriesPageStyle';
    st.textContent = `
      .memoriesShell{ width:min(1120px,96vw); margin:0 auto; }
      .memoriesGrid{ display:grid; grid-template-columns: repeat(3, 1fr); gap:16px; margin-top:14px; }
      .memoryCard{ border-radius:26px; padding:14px; background: linear-gradient(135deg, rgba(255,77,163,.10), rgba(15,7,21,.62)); border:1px solid rgba(255,119,200,.25); box-shadow: 0 0 50px rgba(255,77,163,.10); overflow:hidden; position:relative; cursor:pointer; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
      .memoryCard:before{ content:''; position:absolute; inset:-1px; background: radial-gradient(420px 140px at 20% 0%, rgba(255,77,163,.28), transparent 60%); opacity:.85; pointer-events:none; }
      .memoryCard:hover{ transform: translateY(-4px); border-color: rgba(255,119,200,.55); box-shadow: 0 0 90px rgba(255,77,163,.18); }
      .memoryCard__img{ width:100%; height:180px; border-radius:18px; border:1px solid rgba(255,119,200,.18); box-shadow: 0 0 26px rgba(255,77,163,.12); object-fit:cover; display:block; position:relative; }
      .memoryCard__cap{ margin-top:10px; font-weight:900; color: rgba(255,196,227,.96); text-shadow: 0 0 22px rgba(255,77,163,.35); font-size:16px; }
      @media(max-width:980px){ .memoriesGrid{ grid-template-columns: repeat(2,1fr);} .memoryCard__img{ height:170px;} }
      @media(max-width:560px){ .memoriesGrid{ grid-template-columns: 1fr;} .memoryCard__img{ height:210px;} }
    `;
    document.head.appendChild(st);
  }

  function openLightboxIfAvailable(images, src){
    try{
      if (typeof window.openLightbox === 'function') {
        window.openLightbox(images, src);
        return true;
      }
    }catch(e){}
    return false;
  }

  async function init(){
    const grid = document.querySelector('.folderGrid') || document.getElementById('folderGrid');
    if(!grid) return;

    // Memories page uses folderGrid already; we fill it with memory cards.
    injectStyles();

    const images = await getAllImagesSafe();
    if(!images.length){
      grid.innerHTML = '<div style="color:rgba(255,196,227,.86);text-align:center;padding:22px;">لازم الصور تظهر… (لا يوجد ملفات مدعومة في المجلد)</div>';
      return;
    }

    const labels = [
      'لحظة بتضحك',
      'قلبك نور',
      'تفاصيل صغيرة',
      'ضحكتك تِشفي',
      'رحلة حلوة',
      'وجودك أمان',
      'أيام جميلة',
      'ذكريات لا تنسى',
      'أغلى لحظة',
      'مع بعض للأبد',
    ];

    const shuffled = images.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(18, images.length));

    grid.innerHTML = '';
    const frag = document.createDocumentFragment();

    shuffled.forEach((src, idx) => {
      const card = document.createElement('div');
      card.className = 'memoryCard';
      card.tabIndex = 0;
      card.role = 'button';

      const cap = labels[idx % labels.length];

      card.innerHTML = `
        <img class="memoryCard__img" src="${src}" loading="lazy" alt="memory ${idx+1}" />
        <div class="memoryCard__cap">${cap}</div>
      `;

      const open = () => openLightboxIfAvailable(images, src);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e)=>{ if(e.key==='Enter') open(); });

      frag.appendChild(card);
    });

    grid.appendChild(frag);
  }

  document.addEventListener('DOMContentLoaded', init);
})();

