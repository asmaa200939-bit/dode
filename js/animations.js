/* GSAP-quality continuous UI + canvas fireworks */

(function(){
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function safeSet(canvas, w, h){
    canvas.width = Math.max(1, Math.floor(w));
    canvas.height = Math.max(1, Math.floor(h));
  }

  function initFireworks(canvasId, intensity=1){
    const canvas = document.getElementById(canvasId);
    if(!canvas || prefersReduced) return;

    const ctx = canvas.getContext('2d');
    const particles = [];

    const resize = () => {
      safeSet(canvas, canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight);
    };
    resize();
    window.addEventListener('resize', resize);

    const rand = (a,b)=>a+Math.random()*(b-a);

    const launch = () => {
      const x = rand(canvas.width*0.15, canvas.width*0.85);
      const y = rand(canvas.height*0.18, canvas.height*0.55);
      const count = Math.floor(18*intensity + Math.random()*12*intensity);
      for(let i=0;i<count;i++){
        const angle = rand(0, Math.PI*2);
        const speed = rand(1.5, 4.8) * intensity;
        particles.push({
          x, y,
          vx: Math.cos(angle)*speed,
          vy: Math.sin(angle)*speed,
          life: rand(40, 80),
          hue: rand(320, 340),
          size: rand(1.2, 2.4),
          alpha: 1
        });
      }
    };

    let last = 0;
    const loop = (t) => {
      const dt = t-last; last=t;
      ctx.clearRect(0,0,canvas.width,canvas.height);

      if(Math.random() < 0.025*intensity){ launch(); }

      for(let i=particles.length-1;i>=0;i--){
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045*intensity;
        p.life -= 1;
        p.alpha = Math.max(0, p.life/70);

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = `hsla(${p.hue},100%,70%,${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();

        if(p.life <= 0) particles.splice(i,1);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
  }

  function createFloatingHeartsInto(target){
    if(!target || prefersReduced) return;
    const frag = document.createDocumentFragment();
    const count = Math.min(60, Math.max(42, Math.floor(window.innerWidth / 22)) );

    for(let i=0;i<count;i++){
      const s = document.createElement('div');
      s.className = 'heartParticle';
      s.textContent = ['♥','ღ','♡'][i%3];
      s.style.setProperty('--dx', `${(Math.random()*160-80).toFixed(1)}px`);
      s.style.setProperty('--dy', `${(Math.random()*160-80).toFixed(1)}px`);
      s.style.setProperty('--dur', `${(1.1+Math.random()*1.2).toFixed(2)}s`);
      s.style.animationDelay = `${(Math.random()*0.6).toFixed(2)}s`;
      frag.appendChild(s);
    }
    target.innerHTML='';
    target.appendChild(frag);
  }

  window.__initFireworks = initFireworks;
  window.__createFloatingHeartsInto = createFloatingHeartsInto;
})();

