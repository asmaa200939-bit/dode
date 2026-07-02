/* Love reasons + timeline interactions */

(function(){
  const reasons = [
    { icon:'❤️', title:'ضحكتك' },
    { icon:'🌸', title:'طيبتك' },
    { icon:'😊', title:'اهتمامك' },
    { icon:'🌙', title:'وجودك' },
    { icon:'💖', title:'قلبك' },
    { icon:'☀️', title:'روحك' }
  ];

  function initReasonsGrid(){
    const grid = document.getElementById('reasons');
    if(!grid) return;

    // Inject CSS
    if(!document.getElementById('reasonsStyle')){
      const st = document.createElement('style');
      st.id='reasonsStyle';
      st.textContent = `
        .reasonsGrid{ width:min(1100px, 96vw); margin: 22px auto 0; display:grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        .reasonCard{ border-radius: 26px; padding: 18px; background: linear-gradient(135deg, rgba(255,77,163,.10), rgba(15,7,21,.62)); border:1px solid rgba(255,119,200,.25); box-shadow: 0 0 45px rgba(255,77,163,.12); cursor:default; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; position:relative; overflow:hidden; }
        .reasonCard:before{ content:''; position:absolute; inset:-1px; background: radial-gradient(420px 140px at 20% 0%, rgba(255,77,163,.28), transparent 60%); opacity:.8; }
        .reasonCard:hover{ transform: translateY(-4px); border-color: rgba(255,119,200,.55); box-shadow: 0 0 80px rgba(255,77,163,.18); }
        .reasonCard__row{ position:relative; display:flex; gap:12px; align-items:center; }
        .reasonCard__icon{ font-size: 28px; filter: drop-shadow(0 0 12px rgba(255,77,163,.55)); }
        .reasonCard__title{ font-weight:900; color: rgba(255,196,227,.96); text-shadow: 0 0 22px rgba(255,77,163,.35); font-size:18px; }
        @media(max-width: 980px){ .reasonsGrid{ grid-template-columns: repeat(2, 1fr);} }
        @media(max-width: 560px){ .reasonsGrid{ grid-template-columns: 1fr;} }
      `;
      document.head.appendChild(st);
    }

    grid.innerHTML='';
    const frag = document.createDocumentFragment();
    reasons.forEach(r => {
      const c = document.createElement('div');
      c.className = 'reasonCard';
      c.innerHTML = `<div class="reasonCard__row"><div class="reasonCard__icon">${r.icon}</div><div class="reasonCard__title">${r.title}</div></div>`;
      frag.appendChild(c);
    });
    grid.appendChild(frag);
  }

  function initTimeline(){
    const el = document.getElementById('timeline');
    if(!el) return;

    const data = [
      { t:'لحظة البداية', d:'بداية القصّة… وقلبي اتعلم يحب أكتر ❤️' },
      { t:'أيام الضحك', d:'كل ضحكة كانت بتلمّع في عيونّي…' },
      { t:'الخروجات', d:'طريقنا كان حلو… بس وجودك كان الأجمل ✈️' },
      { t:'تفاصيل صغيرة', d:'أصغر حاجة فيكي… كانت بتفرق معايا 🌸' },
      { t:'قلبي فيك', d:'وكل مرة أفتكر… بحس انتي أقرب ❤️' }
    ];

    const modal = document.getElementById('timelineModal');
    const modalTitle = document.getElementById('timelineModalTitle');
    const modalBody = document.getElementById('timelineModalBody');
    const closeBtn = document.getElementById('timelineModalClose');

    if(!document.getElementById('timelineStyle')){
      const st = document.createElement('style');
      st.id='timelineStyle';
      st.textContent = `
        .timelineItem{ position:relative; display:grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items:center; padding: 18px 0; }
        .timelineItem:nth-child(odd) .timelineCard{ grid-column: 1 / 2; }
        .timelineItem:nth-child(even) .timelineCard{ grid-column: 2 / 3; }
        .timelineDot{ position:absolute; right: calc(50% - 12px); width:24px; height:24px; border-radius:50%; background: rgba(255,77,163,.95); box-shadow: 0 0 30px rgba(255,77,163,.45); border:1px solid rgba(255,196,227,.35); }
        @media(max-width:560px){ .timelineDot{ right: 6px; } .timelineItem{ grid-template-columns: 1fr; padding-right: 10px; } .timelineItem:nth-child(odd) .timelineCard, .timelineItem:nth-child(even) .timelineCard{ grid-column: 1 / -1; } }
        .timelineCard{ justify-self: start; width: min(440px, 86vw); border-radius: 26px; padding: 16px; background: linear-gradient(135deg, rgba(255,77,163,.10), rgba(15,7,21,.62)); border: 1px solid rgba(255,119,200,.25); box-shadow: 0 0 50px rgba(255,77,163,.10); cursor:pointer; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; position:relative; overflow:hidden; }
        .timelineCard:before{ content:''; position:absolute; inset:-1px; background: radial-gradient(420px 160px at 20% 0%, rgba(255,77,163,.28), transparent 60%); opacity:.85; }
        .timelineCard:hover{ transform: translateY(-4px); border-color: rgba(255,119,200,.55); box-shadow: 0 0 90px rgba(255,77,163,.18); }
        .timelineCard__title{ position:relative; font-weight: 900; color: rgba(255,196,227,.96); text-shadow: 0 0 22px rgba(255,77,163,.35); font-size: 18px; }
        .timelineCard__desc{ position:relative; margin-top: 10px; color: rgba(255,196,227,.88); line-height:1.8; font-size: 15px; }
      `;
      document.head.appendChild(st);
    }

    el.innerHTML='';
    data.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'timelineItem';

      const dot = document.createElement('div');
      dot.className = 'timelineDot';

      const card = document.createElement('div');
      card.className = 'timelineCard';
      card.innerHTML = `<div class="timelineCard__title">${item.t}</div><div class="timelineCard__desc">${item.d}</div>`;
      card.addEventListener('click', ()=>{
        modalTitle.textContent = item.t;
        modalBody.textContent = item.d;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden','false');
        gsap.fromTo(modal, { opacity:0, y:10 }, { opacity:1, y:0, duration:.35, ease:'power2.out' });
      });

      row.appendChild(card);
      row.appendChild(dot);
      el.appendChild(row);

      dot.style.top = '50%';
    });

    const overlay = modal.querySelector('[data-close]');
    overlay && overlay.addEventListener('click', ()=>{ modal.classList.remove('is-open'); modal.setAttribute('aria-hidden','true'); });
    closeBtn && closeBtn.addEventListener('click', ()=>{ modal.classList.remove('is-open'); modal.setAttribute('aria-hidden','true'); });

    // Animate dots glow
    const dots = el.querySelectorAll('.timelineDot');
    dots.forEach((d,i)=>{
      gsap.fromTo(d, { scale:0.92, opacity:.85 }, { scale:1.05, opacity:1, duration:1.6, repeat:-1, delay:i*0.15, ease:'sine.inOut' });
    });
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    initReasonsGrid();
    initTimeline();
  });
})();

