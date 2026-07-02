/* Final ending: heart collage + fireworks + confetti */

(function(){
  const collage = document.getElementById('heartCollage');
  const canvas = document.getElementById('endFireworks');

  function getImagesForCollage(){
    // Prefer unified loader with fallbacks
    if(window.APP?.media?.getAllPhotos){
      return window.APP.media.getAllPhotos({ max: 75 });
    }

    // fallback: WhatsApp folder manifest.json inside images & video
    return fetch('./images%20%26%20video/manifest.json')
      .then(r=>r.ok?r.json():null)
      .then(m=>{
        if(!m) return [];
        const files = Array.isArray(m) ? m : (m.files || m.photos || []);
        return (files || []).map(f => './images & video/' + f.replace(/^\.\/+/,'')).slice(0,75);
      })
      .catch(()=>[]);
  }

  function heartPathPoint(t){
    // parametric-ish heart approximation on normalized grid
    // We'll place tiles in a circle-like mask using implicit function.
    // (Not exact but looks great.)
  }

  function initHeartMaskAndTiles(images){
    if(!collage || !images || !images.length) return;

    collage.innerHTML='';

    const size = 34; // tile count per row approx
    const tile = 100 / size; // percent step

    // Heart implicit function in normalized coordinates [-1.2..1.2]
    const inHeart = (x,y) => {
      // x,y in [-1.2,1.2]
      const a = x*x + y*y - 1;
      return (a*a*a - x*x*y*y*y) <= 0;
    }

    const positions = [];
    for(let iy=0; iy<size; iy++){
      for(let ix=0; ix<size; ix++){
        const x = (ix/(size-1))*2.4 - 1.2;
        const y = (iy/(size-1))*2.4 - 1.2;
        // flip y for screen
        const y2 = 1.2 - y;
        if(inHeart(x,y2)) positions.push({ix,iy});
      }
    }

    // Use 75 photos max
    const list = images.slice(0, 75);
    const count = Math.min(list.length, positions.length);

    for(let i=0;i<count;i++){
      const pos = positions[i];
      const img = document.createElement('div');
      img.className = 'tile';
      const src = list[i];
      img.style.backgroundImage = `url('${src}')`;
      img.style.backgroundSize = 'cover';
      img.style.backgroundPosition = `${(Math.random()*60 + 20).toFixed(1)}% ${(Math.random()*60 + 20).toFixed(1)}%`;
      img.style.left = `${(pos.ix/(size-1))*100}%`;
      img.style.top = `${(pos.iy/(size-1))*100}%`;
      img.style.width = `${tile}%`;
      img.style.height = `${tile}%`;
      collage.appendChild(img);

      gsap.fromTo(img, { opacity:0, scale:0.5 }, { opacity:1, scale:1, duration:1.1, delay:i*0.01, ease:'power3.out' });
    }

    if(!document.getElementById('endTileStyle')){
      const st = document.createElement('style');
      st.id='endTileStyle';
      st.textContent = `
        .tile{
          position:absolute;
          border-radius: 10px;
          border:1px solid rgba(255,119,200,.20);
          box-shadow: 0 0 18px rgba(255,77,163,.12);
          overflow:hidden;
          transform: translate(-50%, -50%);
          opacity:.95;
          backdrop-filter: blur(2px);
        }
        #heartCollage{
          position:relative;
          overflow:hidden;
          border-radius: 40px;
          filter: drop-shadow(0 0 40px rgba(255,77,163,.18));
        }
      `;
      document.head.appendChild(st);
    }
  }

  function confettiBurst(){
    const wrap = document.getElementById('confetti');
    if(!wrap) return;
    const colors = ['#ff4fa3','#ff77c8','#ffc4e3'];

    const make = () => {
      const c = document.createElement('div');
      c.style.position='absolute';
      c.style.left = `${Math.random()*100}%`;
      c.style.top = `-10px`;
      c.style.width = `${6 + Math.random()*10}px`;
      c.style.height = `${10 + Math.random()*16}px`;
      c.style.borderRadius = '3px';
      c.style.background = colors[Math.floor(Math.random()*colors.length)];
      c.style.boxShadow = '0 0 18px rgba(255,77,163,.25)';
      c.style.transform = `rotate(${Math.random()*180}deg)`;
      wrap.appendChild(c);

      const dx = (Math.random()*200 - 100);
      const dy = (window.innerHeight + 120);
      gsap.fromTo(c, { y:0, x:0, opacity:1 }, { y:dy, x:dx, opacity:0, duration:2.4, ease:'power2.out', onComplete: ()=>c.remove() });
    };

    for(let i=0;i<320;i++) make();
  }

  function init(){
    if(window.__initFireworks && canvas) window.__initFireworks('endFireworks', 2.0);


    getImagesForCollage().then(images => {
      initHeartMaskAndTiles(images);
      setTimeout(()=>confettiBurst(), 800);
      setTimeout(()=>confettiBurst(), 1600);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();

