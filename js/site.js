// Evolution Air site behaviour (Augment motion): hero opener, brand ticker, word reveals, the page dimming to black for two chapters,
// the numbered list that follows the card in view, tabs that advance on their own, review panels that open, and the map sequence.
// Nothing runs while its section is off screen.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = 'cubic-bezier(.12,.23,.17,.99)', SPRING = 'cubic-bezier(.2,.9,.25,1)';
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let lenis = null;
  if (fine && window.Lenis) { try { lenis = window.__lenis = new Lenis(); } catch (e) {} }
  if (lenis) { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  const onView = (el, fn, amount = .2, once = true) => new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; if (once) o.unobserve(e.target); fn(e.target); }), { threshold: amount }).observe(el);

  // background layer covers everything above the footer
  const bg = $('#bg'), main = $('#main'); const sizeBg = () => { bg.style.height = main.offsetHeight + 'px'; }; sizeBg(); addEventListener('resize', sizeBg); addEventListener('load', sizeBg);

  // menu
  const burger = $('.burger'); const setMenu = o => { document.body.classList.toggle('mo', o); burger.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('mo'))); $$('.sheet a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // hero opener
  $$('.appear').forEach(el => { el.style.opacity = 1; el.animate([{ opacity: .001, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 150 + (+el.dataset.delay || 0) * 1000, easing: SPRING, fill: 'backwards' }); });

  // hero film: plays only while on screen
  const film = $('#heroFilm');
  if (film) new IntersectionObserver(es => { if (es[0].isIntersecting) { const p = film.play(); if (p && p.catch) p.catch(() => {}); } else film.pause(); }, { threshold: .05 }).observe(film);

  // brand ticker: moves only while on screen
  const tick = $('#tick');
  if (tick) { tick.innerHTML += tick.innerHTML + tick.innerHTML; let x = 0, last = 0, on = false, id = 0;
    const loop = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; x -= 45 * dt; const w = tick.scrollWidth / 3; if (-x >= w) x += w; tick.style.transform = `translateX(${x.toFixed(1)}px)`; if (on) id = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { on = es[0].isIntersecting; cancelAnimationFrame(id); if (on) { last = performance.now(); id = requestAnimationFrame(loop); } }).observe(tick.parentElement); }

  // word-by-word reveals and rising panels
  $$('.words').forEach(el => { const words = el.textContent.trim().split(/\s+/); el.innerHTML = words.map(w => `<span style="display:inline-block">${w}</span>`).join(' ');
    const sp = $$('span', el); sp.forEach(s => s.style.opacity = 0);
    onView(el, () => sp.forEach((s, i) => { s.style.opacity = 1; s.animate([{ opacity: .001, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 200 + i * 20, easing: SPRING, fill: 'backwards' }); }), 0); });
  $$('.rise, .lr, .prow, .feed blockquote, .qa, .story p, .tcard, .glance').forEach(el => onView(el, t => t.animate([{ opacity: .001, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 800, easing: SPRING }), .15));
  $$('#bento>div').forEach(el => { el.style.opacity = 0; onView(el, t => { t.style.opacity = 1; t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: (+t.dataset.delay || 0) * 1000, easing: EASE, fill: 'backwards' }); }, .3); });

  // the page dims to black when the record chapter arrives and returns to paper at the reviews
  const targets = $$('[data-theme-target]'), flips = $$('.flip-head'); let theme = 'light';
  const evalTheme = () => { let t = 'light'; for (const el of targets) if (el.getBoundingClientRect().top <= +el.dataset.offset) t = el.dataset.themeTarget;
    if (t !== theme) { theme = t; document.body.classList.toggle('dark', t === 'dark'); }
    flips.forEach(h => { const sec = h.closest('section'), passed = sec.getBoundingClientRect().top <= +sec.dataset.offset; h.classList.toggle('on-dark', h.dataset.on === 'dark' ? passed : !passed); }); };
  if (targets.length) { let q = false; addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; evalTheme(); }); } }, { passive: true }); evalTheme(); }

  // numbered list follows the card in view
  const tabs = $$('#sidebar .tab');
  tabs.forEach((t, i) => { const shot = $(t.getAttribute('href') + ' .shot'); new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) tabs.forEach((x, k) => x.classList.toggle('active', k === i)); }), { threshold: .5 }).observe(shot);
    t.addEventListener('click', e => { e.preventDefault(); const y = $(t.getAttribute('href')).getBoundingClientRect().top + scrollY - 100; lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); }); });

  // rebate tabs: 5 seconds each with a progress line, only while on screen
  const stabs = $$('#stabs .stab');
  if (stabs.length) { const descs = $$('#sdesc>div'), imgs = $$('#simg>div'); let cur = 0, timer = 0, bar = null, seen = false;
    const set = i => { cur = i; clearTimeout(timer); if (bar) bar.cancel();
      stabs.forEach((b, k) => { b.classList.toggle('active', k === i); b.setAttribute('aria-selected', k === i); }); descs.forEach((d, k) => d.classList.toggle('on', k === i)); imgs.forEach((d, k) => d.classList.toggle('on', k === i));
      if (seen) { bar = $('.bar i', stabs[i]).animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 5000, easing: 'linear' }); timer = setTimeout(() => set((cur + 1) % stabs.length), 5000); } };
    stabs.forEach((b, i) => b.addEventListener('click', () => set(i)));
    new IntersectionObserver(es => { seen = es[0].isIntersecting; set(cur); }, { threshold: .2 }).observe($('#stabs').parentElement); }

  // review panels: the one you point at (or tap) opens
  const tcards = $$('.tcard'); tcards.forEach(c => { const open = () => tcards.forEach(x => x.classList.toggle('open', x === c)); c.addEventListener('mouseenter', open); c.addEventListener('focus', open); });

  // maintenance checklists
  const ct = $$('.ctabs button'); ct.forEach(b => b.addEventListener('click', () => { ct.forEach(x => x.setAttribute('aria-selected', x === b)); $$('.clist').forEach(l => l.classList.toggle('off', l.dataset.c !== b.dataset.c)); }));

  // service-area map: outline draws, covered counties light up, towns land one by one
  const amap = $('.amap');
  if (amap) { const pins = $$('.pin', amap), minor = $$('.am-minor', amap);
    const play = () => { amap.classList.add('on'); const o = { easing: SPRING, fill: 'backwards' };
      $$('img', amap).forEach(i => i.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { ...o, duration: 2600 }));
      $('.am-trace', amap).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 150, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
      $('.am-lit', amap).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 1100, easing: 'ease-out', fill: 'backwards' });
      pins.forEach((g, i) => g.animate([{ opacity: 0, transform: 'translateY(-22px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 650, delay: 2000 + i * 170 }));
      minor.forEach((g, i) => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 2750 + i * 70, easing: 'ease-out', fill: 'backwards' })); };
    new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); play(); }, { threshold: .45 }).observe(amap);
    const light = (t, on) => { $$('.alist li').forEach(li => li.classList.toggle('hot', on && li.dataset.town === t)); pins.forEach(g => g.classList.toggle('hot', on && g.dataset.town === t)); };
    $$('.alist li').forEach(li => { li.addEventListener('pointerenter', () => light(li.dataset.town, true)); li.addEventListener('pointerleave', () => light('', false)); li.addEventListener('click', () => light(li.dataset.town, true)); }); }

  // prefetch a page when the pointer or finger reaches its link
  const done = new Set();
  const pre = e => { const a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a || done.has(a.href) || a.href === location.href) return; done.add(a.href);
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l); };
  addEventListener('pointerover', pre, { passive: true }); addEventListener('touchstart', pre, { passive: true });
})();
