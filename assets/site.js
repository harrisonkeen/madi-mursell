/* Madi Mursell, shared by p1.html and p2.html: YouTube players ([data-yt], click to load), reel tabs, lightbox (a[data-lb]), menu, bar states, drift ([data-speed]). */
(() => {
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; root.classList.add('js');
  $$('[data-mail]').forEach(a => { const m = a.dataset.mail.replace('|', '@'); a.href = 'mailto:' + m; a.textContent = m; });

  const phone = matchMedia('(max-width: 900px)'), faces = () => $$('[data-face-phone]').forEach(i => { i.dataset.faceWide ||= i.dataset.face; i.dataset.face = phone.matches ? i.dataset.facePhone : i.dataset.faceWide; }); faces(); phone.addEventListener('change', faces);
  const nav = $('.nav'), btn = $('.menu-btn'), sheet = $('#menu');
  const menu = o => { root.classList.toggle('menu-open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu'; sheet.inert = !o; };
  menu(false); btn.addEventListener('click', () => menu(!root.classList.contains('menu-open'))); $$('a', sheet).forEach(a => a.addEventListener('click', () => menu(false)));

  const start = box => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&playsinline=1&rel=0`; f.title = box.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; box.replaceChildren(f); };
  const cover = box => { box.innerHTML = `<button class="yt-start" aria-label="Play ${box.dataset.title}"><img src="${box.dataset.poster}" loading="${'main' in box.dataset ? 'eager' : 'lazy'}" width="1280" height="720" alt="" class="${box.dataset.fit || ''}"><span class="btn play"><i></i>${box.dataset.label || 'Play'}</span></button>`; $('button', box).addEventListener('click', () => { start(box); mark(box); }); };
  const main = $('.player[data-main]'), clips = $$('.clip');
  const mark = box => { if (box === main) clips.forEach(c => { const on = c.dataset.yt === main.dataset.yt; c.classList.toggle('on', on); $('em', c).textContent = on ? 'Now playing' : 'Play'; }); };
  $$('[data-yt].player').forEach(cover);
  clips.forEach(c => c.addEventListener('click', () => { Object.assign(main.dataset, { yt: c.dataset.yt, title: c.dataset.title }); start(main); mark(main); const r = main.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) main.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); }));
  $$('[data-start]').forEach(a => a.addEventListener('click', () => { start(main); mark(main); }));

  $$('[data-turn]').forEach(b => b.addEventListener('click', () => { const s = $('.strip'); s.scrollBy({ left: b.dataset.turn * s.clientWidth * .7, behavior: still ? 'auto' : 'smooth' }); }));
  const box = document.createElement('div'); box.className = 'lb'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo');
  box.innerHTML = '<button class="lb-x" aria-label="Close">&times;</button><button class="lb-p" aria-label="Previous">&#8249;</button><img alt=""><button class="lb-n" aria-label="Next">&#8250;</button>'; document.body.append(box);
  let set = [], i = 0, from; const big = $('img', box);
  const show = n => { i = (n + set.length) % set.length; big.src = set[i].href; big.alt = $('img', set[i]).alt; }, close = () => { box.hidden = true; root.style.overflow = ''; from && from.focus({ preventScroll: true }); };
  $$('a[data-lb]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); from = a; set = $$(`a[data-lb="${a.dataset.lb}"]`); show(set.indexOf(a)); box.hidden = false; root.style.overflow = 'hidden'; $('.lb-x').focus(); }));
  box.addEventListener('click', e => { if (e.target === box || e.target.matches('.lb-x')) close(); }); $('.lb-p').addEventListener('click', () => show(i - 1)); $('.lb-n').addEventListener('click', () => show(i + 1));
  addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); if (!box.hidden) close(); } if (box.hidden) return; if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'Tab') { e.preventDefault(); const f = $$('button', box); f[(f.indexOf(document.activeElement) + (e.shiftKey ? 2 : 1)) % 3].focus(); } });
  let x0; box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.target.tagName === 'VIDEO') { if (!still) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); } else e.target.classList.toggle('off', !e.isIntersecting); }), { rootMargin: '150px' });
    $$('video[loop], .hero').forEach(v => io.observe(v));
  }
  const hero = $('.hero'), contact = $('#contact'), links = $$('.links a'), drift = still ? [] : $$('[data-speed]'); let tick = false;
  const run = () => { tick = false; const vh = innerHeight; nav.classList.toggle('solid', hero.getBoundingClientRect().bottom < 90);
    const end = contact.getBoundingClientRect().top < 80; nav.classList.toggle('away', end); root.classList.toggle('at-end', end);
    let cur; links.forEach(a => { if ($(a.getAttribute('href')).getBoundingClientRect().top < vh / 2) cur = a; }); links.forEach(a => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    drift.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) el.style.transform = `translate3d(0,${(-(r.top + r.height / 2 - vh / 2) * el.dataset.speed).toFixed(1)}px,0)`; }); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true }); addEventListener('resize', run); addEventListener('load', run); run();
})();
