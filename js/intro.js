/* Opening intro: balloons + fireworks + voice + CTA */

(function(){
  const intro = document.getElementById('intro');
  const voiceEl = document.getElementById('introVoice');
  const titleEl = document.getElementById('introTitle');
  const subEl = document.getElementById('introSubtitle');
  const ctaWrap = document.getElementById('introCtaWrap');
  const startBtn = document.getElementById('startBtn');
  const skipBtn = document.getElementById('skipBtn');

  const balloonsWrap = document.querySelector('.balloons');
  const heartsExplosion = document.getElementById('heartsExplosion');

  function speakArabic(text){
    return new Promise((resolve) => {
      if(!('speechSynthesis' in window)){ resolve(); return; }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-SA';
      utter.rate = 0.95;
      utter.pitch = 1.1;
      utter.volume = 1;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      // Attempt female voice by selecting an available female voice if possible
      try{
        const voices = window.speechSynthesis.getVoices();
        const arVoices = voices.filter(v => v.lang && v.lang.startsWith('ar'));
        const female = arVoices.find(v => /female|woman|أنثى|سيدة/i.test(v.name));
        if(female) utter.voice = female;
      }catch(e){}
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    });
  }

  function createBalloons(){
    if(!balloonsWrap) return;
    const colors = [ ['#ff4fa3','#ff77c8'], ['#ffc4e3','#ff77c8'], ['#ff77c8','#ff4fa3'] ];
    const count = Math.min(18, Math.max(10, Math.floor(window.innerWidth/55)));

    for(let i=0;i<count;i++){
      const b = document.createElement('div');
      b.className = 'balloon';
      const x = 5 + Math.random()*90;
      const dur = 5.5 + Math.random()*5.5;
      b.style.left = `${x}%`;
      b.style.setProperty('--dur', `${dur.toFixed(2)}s`);
      b.style.animationDelay = `${(Math.random()*0.9).toFixed(2)}s`;
      b.style.width = `${52+Math.random()*18}px`;
      b.style.height = `${78+Math.random()*18}px`;
      const [c1,c2] = colors[Math.floor(Math.random()*colors.length)];
      b.style.background = `radial-gradient(circle at 30% 20%, rgba(255,255,255,.55), rgba(255,255,255,0) 35%), linear-gradient(135deg, ${c1}, ${c2})`;
      balloonsWrap.appendChild(b);
    }
  }

  function fadeIn(el){ el && gsap.fromTo(el, { opacity:0, y:18 }, { opacity:1, y:0, duration:1.0, ease:'power3.out' }); }
  function fadeOutIntro(){
    if(!intro) return;
    gsap.to(intro, { opacity:0, duration:0.9, ease:'power2.out', onComplete: ()=>{
      intro.style.display='none';
    }});
  }

  async function run(){
    if(!intro) return;

    // Music autoplay attempt
    const audio = document.getElementById('bgMusic');
    if(audio){
      audio.play().catch(()=>{});
      window.addEventListener('pointerdown', ()=>audio.play().catch(()=>{}), { once:true });
    }

    // Balloons + fireworks
    createBalloons();
    if(window.__initFireworks) window.__initFireworks('fireworks', 1);

    // Initial shimmer
    gsap.set('.glow-vignette', { opacity: 1 });

    // Voice
    const text = 'كل سنة وانتي طيبة يا ندى ❤️';
    voiceEl.textContent = text;

    await new Promise(r=>setTimeout(r, 650));
    // Keep text visible and attempt speech in parallel
    speakArabic(text);

    await new Promise(r=>setTimeout(r, 1100));
    fadeIn(titleEl);
    await new Promise(r=>setTimeout(r, 300));
    fadeIn(subEl);

    // Hearts everywhere
    if(window.__createFloatingHeartsInto) window.__createFloatingHeartsInto(heartsExplosion);

    // CTA after 5 seconds
    await new Promise(r=>setTimeout(r, 5000));
    ctaWrap && gsap.fromTo(ctaWrap, { opacity:0, y:20 }, { opacity:1, y:0, duration:1.0, ease:'power3.out' });
    ctaWrap && (ctaWrap.setAttribute('aria-hidden','false'));

    // Button actions
    const go = () => {
      fadeOutIntro();
      window.location.href = './home.html';
    };

    startBtn && startBtn.addEventListener('click', go);
    skipBtn && skipBtn.addEventListener('click', () => { fadeOutIntro(); window.location.href='./home.html'; });
  }

  document.addEventListener('DOMContentLoaded', run);
})();

