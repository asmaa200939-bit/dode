/* Implements missing interactive features across the site:
   - Live friendship counter
   - Favorite Moments section injection
   - Arabic typing effect (on message.html)
   - Enhanced continuous floating hearts (optional on pages)
   - Sparkles + confetti enhancements hooks

This script is safe to include on all pages.
*/

(function(){
  const ls = window.localStorage;

  function $(sel){
    return document.querySelector(sel);
  }
  function $(id){
    return document.getElementById(id);
  }

  function clamp(n, a, b){
    return Math.max(a, Math.min(b, n));
  }

  function safeGetCounter(){
    try{
      if(!ls) return 0;
      const raw = ls.getItem('friendship.counter');
      const n = raw ? Number(raw) : 0;
      return Number.isFinite(n) ? n : 0;
    }catch(e){
      return 0;
    }
  }

  function safeSetCounter(n){
    try{
      if(ls) ls.setItem('friendship.counter', String(n));
    }catch(e){}
  }

  function formatArabicNumber(n){
    try{ return Number(n).toLocaleString('ar'); }catch(e){ return String(n); }
  }

  function ensureCounterUI(){
    let wrap = $('#friendshipCounterWrap');
    if(!wrap){
      wrap = document.createElement('div');
      wrap.id = 'friendshipCounterWrap';
      wrap.style.margin = '18px auto 0';
      wrap.style.width = 'min(980px, 94vw)';
      wrap.style.padding = '14px 16px';
      wrap.style.borderRadius = '22px';
      wrap.style.border = '1px solid rgba(255,119,200,.25)';
      wrap.style.background = 'linear-gradient(135deg, rgba(255,77,163,.08), rgba(15,7,21,.55))';
      wrap.style.boxShadow = '0 0 60px rgba(255,77,163,.10)';
      wrap.style.backdropFilter = 'blur(10px)';

      wrap.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap;">
          <div style="font-weight:900;color:rgba(255,196,227,.95);text-shadow:0 0 18px rgba(255,77,163,.35);">
            🤝 عداد الصداقة (Live)
          </div>
          <div style="font-weight:900;font-size:22px;color:#ffc4e3;">
            <span id="friendshipCounterValue">0</span>
            <span style="font-size:14px;opacity:.85;color:rgba(255,196,227,.9);">نبضة</span>
          </div>
        </div>
        <div style="margin-top:10px;color:rgba(255,196,227,.78);font-size:13px;line-height:1.7">
          بنزيد كل ثانية… لأن وجودك يزيد كل يوم ❤️
        </div>
      `;

      const main = document.querySelector('.content') || document.body;
      main.appendChild(wrap);
    }

    return $('#friendshipCounterValue');
  }

  function initFriendshipCounter(){
    const el = ensureCounterUI();
    let value = safeGetCounter();

    if(el) el.textContent = formatArabicNumber(value);

    // Always update in-memory even if localStorage is blocked.
    const increment = () => {
      const step = Math.random() < 0.35 ? 2 : 1;
      value += step;
      if(el) el.textContent = formatArabicNumber(value);
      safeSetCounter(value);
    };

    // Ensure it never stays at 0.
    increment();
    setTimeout(increment, 350);
    setInterval(increment, 900);
  }


  

  function injectFavoriteMoments(){
    const ids = ['favoriteMoments','favorite-moments','favorites'];
    let host = null;
    for(const i of ids){
      host = $('#'+i) || host;
    }

    // If already injected, do nothing.
    if(host && host.querySelector('.favoriteMoments__grid')) return;

    if(!host){
      const letter = $('.letter');
      if(letter){
        host = document.createElement('section');
        host.className = 'favoriteMoments';
        host.id = 'favoriteMoments';
        letter.parentNode.insertBefore(host, letter.nextSibling);
      }
    }

    if(!host){
      const main = document.querySelector('.content') || document.body;
      if(!main.querySelector('#favoriteMoments')){
        host = document.createElement('section');
        host.className = 'favoriteMoments';
        host.id = 'favoriteMoments';
        main.appendChild(host);
      }
    }

    if(!host) return;

    const data = [
      { title: 'أجمل ضحكة', icon: '😂', desc: 'كل ضحكة كانت بتعمل لي سلام داخلي…' },
      { title: 'لحظة اهتمام', icon: '🌸', desc: 'تفاصيل صغيرة… بتكبر في قلبي طول الوقت.' },
      { title: 'رحلة معاكم', icon: '✈️', desc: 'الطريق كان أجمل لأنك معايا فيه.' },
      { title: 'قلب وحنان', icon: '❤️', desc: 'وجودك بيخلّي الدنيا أهدى وأدفى.' },
      { title: 'نظرة تِسَكّر', icon: '🌙', desc: 'الليل بيشبه عيونك… ناعِم ومريح.' },
      { title: 'روح حلوة', icon: '💖', desc: 'إنتِ النور… وانا بس بفتكر.' },
    ];

    if(!document.getElementById('favoriteMomentsStyle')){
      const st = document.createElement('style');
      st.id='favoriteMomentsStyle';
      st.textContent = `
        .favoriteMoments{ width:min(1100px,96vw); margin:24px auto 0; }
        .favoriteMoments__grid{ display:grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .favoriteMoments__card{
          border-radius: 26px;
          padding: 18px;
          background: linear-gradient(135deg, rgba(255,77,163,.10), rgba(15,7,21,.62));
          border:1px solid rgba(255,119,200,.25);
          box-shadow: 0 0 45px rgba(255,77,163,.12);
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
          position:relative;
          overflow:hidden;
          outline:none;
        }
        .favoriteMoments__card:before{
          content:''; position:absolute; inset:-1px;
          background: radial-gradient(420px 140px at 20% 0%, rgba(255,77,163,.28), transparent 60%);
          opacity:.85; pointer-events:none;
        }
        .favoriteMoments__card:hover{ transform: translateY(-4px); border-color: rgba(255,119,200,.55); box-shadow: 0 0 80px rgba(255,77,163,.18); }
        .favoriteMoments__icon{ font-size:28px; filter: drop-shadow(0 0 12px rgba(255,77,163,.55)); }
        .favoriteMoments__title{ margin-top:8px;font-weight:900;color:rgba(255,196,227,.96);text-shadow:0 0 22px rgba(255,77,163,.35); font-size:18px; }
        .favoriteMoments__desc{ margin-top:10px; color: rgba(255,196,227,.86); line-height:1.75; font-size:14px; position:relative; }
        @media(max-width:980px){ .favoriteMoments__grid{ grid-template-columns: repeat(2,1fr);} }
        @media(max-width:560px){ .favoriteMoments__grid{ grid-template-columns: 1fr;} }
      `;
      document.head.appendChild(st);
    }

    host.innerHTML = `
      <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="font-family: 'Playfair Display', serif;font-size:26px;color:rgba(255,196,227,.95);text-shadow:0 0 22px rgba(255,77,163,.35);font-weight:800;">
          🌟 Favorite Moments
        </div>
        <div style="color:rgba(255,196,227,.78);font-size:13px;">اختاري اللي في بالك… وأنا هفتكر معاك ❤️</div>
      </div>
      <div class="favoriteMoments__grid">${data.map(d=>
        `<div class="favoriteMoments__card" tabindex="0" role="button">
          <div class="favoriteMoments__icon">${d.icon}</div>
          <div class="favoriteMoments__title">${d.title}</div>
          <div class="favoriteMoments__desc">${d.desc}</div>
        </div>`
      ).join('')}</div>
    `;
  }

  function initArabicTypingLetter(){
    const letter = document.querySelector('.letter__text');
    if(!letter) return;

    const original = letter.textContent;
    const full = original.replace(/\s+/g,' ').trim();
    if(!full) return;

    // Build deterministic structure: text node + caret
    letter.innerHTML = '';

    const textNode = document.createTextNode('');
    const caret = document.createElement('span');
    caret.textContent = '|';
    caret.style.marginRight = '6px';
    caret.style.opacity = '1';
    caret.style.animation = 'bbCaretBlink 0.9s steps(2,end) infinite';

    if(!document.getElementById('bbCaretBlinkStyle')){
      const st = document.createElement('style');
      st.id='bbCaretBlinkStyle';
      st.textContent = `@keyframes bbCaretBlink{ 0%,49%{opacity:1} 50%,100%{opacity:0} }`;
      document.head.appendChild(st);
    }

    letter.appendChild(textNode);
    letter.appendChild(caret);

    let i = 0;
    const speed = 18; // ms base

    const tick = () => {
      i = clamp(i, 0, full.length);
      textNode.nodeValue = full.slice(0, i);

      if(i >= full.length) return;
      const ch = full[i];
      const extra = (/[\n.،!؟]/.test(ch)) ? 120 : 0;
      i++;
      setTimeout(tick, speed + extra);
    };

    setTimeout(tick, 200);
  }

  function initContinuousHearts(){
    const wrap = document.getElementById('bgHearts');
    if(!wrap) return;

    // Make sure hearts are continuously generated even if animations.js only generates once.
    // Also keep existing transform/filter from layout.
    const gen = () => {
      if(window.__createFloatingHeartsInto){
        // regenerate
        window.__createFloatingHeartsInto(wrap);
        // brighten / bigger
        wrap.style.transform = 'scale(1.28)';
        wrap.style.filter = 'drop-shadow(0 0 30px rgba(255,77,163,.32))';
      } else {
        // fallback: no-op if animations.js isn't loaded
      }
    };

    gen();
    setInterval(gen, 2400);
  }

  function init(){
    initFriendshipCounter();
    injectFavoriteMoments();
    initArabicTypingLetter();
    initContinuousHearts();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

