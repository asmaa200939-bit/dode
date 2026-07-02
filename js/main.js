/* Shared background effects + asset loading */

(function(){
  const APP = window.APP || (window.APP = {});

  function setMusicFromAssets(){
    const source = document.getElementById('bgMusicSource');
    if(!source) return;

    const audio = document.getElementById('bgMusic');

    const tryPlay = () => audio && audio.play && audio.play().catch(()=>{});

    const pick = async () => {
      try{
        if(window.APP?.media?.getBackgroundMusicSrc){
          const src = await window.APP.media.getBackgroundMusicSrc();
          if(src){
            const res = await fetch(src, { method:'HEAD' }).catch(()=>null);
            if(res && res.ok){ source.src = src; return true; }
          }
        }
      }catch(e){}

      // Last-resort: known file in this repo
      const candidates = [
        './audio/audiomahmoud-elesseily.mp3',
        './audio/music.mp3'
      ];
      for(const c of candidates){
        try{
          const res = await fetch(c, { method:'HEAD' });
          if(res.ok){ source.src = c; return true; }
        }catch(e){}
      }
      return false;
    };

    pick().then(()=>{
      if(!audio) return;
      tryPlay();
      window.addEventListener('pointerdown', tryPlay, { once:true });
      window.addEventListener('keydown', tryPlay, { once:true });
    });
  }

  function initParticles(){
    if(typeof particlesJS === 'undefined') return;
    const el = document.getElementById('particles');
    if(!el) return;

    particlesJS('particles', {
      particles: {
        number: { value: 95, density: { enable: true, value_area: 650 } },
        color: { value: ['#ff4fa3', '#ff77c8', '#ffc4e3'] },
        shape: { type: 'circle' },
        opacity: { value: 0.5, random: true },
        size: { value: 2, random: { enable:true, minimumValue:1 }, anim: { enable:false } },
        line_linked: { enable:false },
        move: { enable:true, speed: 1.2, direction:'none', out_mode:'out' }
      },
      interactivity: {
        detect_on:'canvas',
        events: {
          onhover: { enable:true, mode:'repulse' },
          resize: true
        }
      },
      retina_detect:true
    });
  }

  function initFloatingHearts(){
    const wrap = document.getElementById('bgHearts');
    if(!wrap) return;

    const count = Math.min(34, Math.max(18, Math.floor(window.innerWidth / 50)));
    const glyphs = ['♥','ღ','♡','❤','✧'];
    const frag = document.createDocumentFragment();

    for(let i=0;i<count;i++){
      const h = document.createElement('div');
      h.style.position = 'absolute';
      h.style.left = `${Math.random()*100}%`;
      h.style.top = `${80+Math.random()*20}%`;
      h.style.color = i%2? 'rgba(255,196,227,.95)' : 'rgba(255,119,200,.95)';
      h.style.fontSize = `${12 + Math.random()*18}px`;
      h.style.filter = `drop-shadow(0 0 12px rgba(255,77,163,.45))`;
      h.style.opacity = '0';
      h.style.transform = 'translate3d(0,10vh,0)';

      const dx = (Math.random()*22 - 11).toFixed(2) + 'vw';
      const dur = (6 + Math.random()*7).toFixed(2) + 's';
      h.style.setProperty('--dx', dx);
      h.style.setProperty('--dur', dur);
      h.style.animation = `floatHeart ${dur} ease-in forwards`;
      h.style.animationDelay = `${(Math.random()*6).toFixed(2)}s`;
      h.textContent = glyphs[Math.floor(Math.random()*glyphs.length)];

      frag.appendChild(h);
    }

    wrap.appendChild(frag);
  }

  function initRouteSpecific(){
    // Ensure page-specific scripts can run.
  }

  document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initFloatingHearts();
    setMusicFromAssets();
    if(window.AOS){ window.AOS.init({ once:true, duration:650 }); }
    initRouteSpecific();
  });
})();


