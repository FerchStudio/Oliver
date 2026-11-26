/* Ferch Studio | Konzeptseite Golf Club Bad Saarow | dark edition */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger, SP = window.SplitText;
  if (G && ST) G.registerPlugin(ST); if (G && SP) G.registerPlugin(SP);
  const html = document.documentElement;
  const stage = $('.kd-stage'); if (stage && !stage.id) stage.id = 'kd-film';

  /* hero title: words rise out of a mask once the loader has gone */
  let heroWords = null;
  const title = $('[data-kd-title]');
  if (G && SP && title && !RM) { heroWords = SP.create(title, { type: 'words', mask: 'words' }).words; G.set(heroWords, { yPercent: 115 }); G.set('.kd-hero-top, .kd-hero-row, .kd-brief, .kd-btns', { opacity: 0, y: 24 }); }
  const intro = () => { if (!G || RM) return; const tl = G.timeline({ defaults: { ease: 'expo.out' } });
    if (heroWords) tl.to(heroWords, { yPercent: 0, duration: 1.5, stagger: .08 }, 0);
    tl.to('.kd-hero-top, .kd-hero-row, .kd-brief, .kd-btns', { opacity: 1, y: 0, duration: 1.2, stagger: .08 }, .35); };

  /* loader: Osmo Welcoming Words, once per visit */
  function initWelcomingWordsLoader() {
    const loadingContainer = $('[data-loading-container]');
    if (!loadingContainer || html.classList.contains('kd-seen') || !G || RM) { if (loadingContainer) loadingContainer.style.display = 'none'; intro(); return; }
    try { sessionStorage.setItem('kd-loader', '1'); } catch (_) {}
    const loadingWords = loadingContainer.querySelector('[data-loading-words]');
    const wordsTarget = loadingWords.querySelector('[data-loading-words-target]');
    const words = loadingWords.getAttribute('data-loading-words').split(',').map(w => w.trim());
    loadingContainer.style.animation = 'none';
    const shown = parseFloat(getComputedStyle(loadingWords).opacity) > .5;
    const tl = G.timeline(), step = .55, t1 = shown ? .45 : 1.05, tEnd = t1 + (words.length - 1) * step + .9;
    if (shown) { G.set(loadingWords, { opacity: 1, yPercent: 0 }); loadingWords.style.animation = 'none'; }
    else { tl.set(loadingWords, { yPercent: 50 }, 0); tl.to(loadingWords, { opacity: 1, yPercent: 0, duration: 1, ease: 'expo.inOut' }, 0); }
    words.forEach((word, i) => { tl.call(() => { wordsTarget.textContent = word; }, null, t1 + i * step); });
    tl.to(loadingWords, { opacity: 0, yPercent: -75, duration: .8, ease: 'expo.in' }, tEnd);
    tl.to(loadingContainer, { autoAlpha: 0, duration: .6, ease: 'power1.inOut' }, tEnd + .6);
    tl.call(intro, null, tEnd + .75);
  }
  initWelcomingWordsLoader();

  /* stage: fotorealistisches Golf-Mockup, die beiden Aufnahmen laufen in den Bildschirmen. data-kd-keep auf .kd-devices behält die alten Geräte */
  const BASE = ((document.currentScript && document.currentScript.src) || 'https://cdn.jsdelivr.net/gh/FerchStudio/oliver@main/saarow/kd/kd.js').replace(/[^/]*$/, '');
  /* Mockup je Seite: window.KD_MOCK im Seiten-Code. Fehlt es, gilt das Golf-Mockup. null = noch kein Foto, dann bleiben die CSS-Geräte */
  const MOCK = window.KD_MOCK === undefined ? { img: 'mockup-golf', w: 1672, h: 941, alt: 'Laptop und Handy auf einem Golfplatz, auf beiden läuft die Konzept-Website' } : window.KD_MOCK;
  const devs = $('.kd-devices');
  if (MOCK && devs && !devs.hasAttribute('data-kd-keep')) {
    const vids = $$('video[data-kd-video]', devs);
    const desk = vids.find(v => +v.getAttribute('width') > +v.getAttribute('height')) || vids[0];
    const phone = vids.find(v => v !== desk);
    if (desk && phone) {
      const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
      const m = mk('div', 'kd-mock'), inn = mk('div', 'kd-mock-in'), sd = mk('div', 'kd-mock-scr is-desk'), sp = mk('div', 'kd-mock-scr is-phone'), img = mk('img', 'kd-mock-img');
      sd.appendChild(desk); sp.appendChild(phone);
      const MB = MOCK.base || BASE, MW = MOCK.w || 1672;
      img.src = MB + MOCK.img + '-' + MW + '.webp';
      img.srcset = MB + MOCK.img + '-1000.webp 1000w, ' + MB + MOCK.img + '-' + MW + '.webp ' + MW + 'w';
      img.sizes = '(max-width: 991px) 136vw, min(96vw, 1300px)';
      img.width = MW; img.height = MOCK.h || 941; img.loading = 'lazy'; img.decoding = 'async';
      img.alt = MOCK.alt || 'Laptop und Handy, auf beiden läuft die Konzept-Website';
      /* Bildschirm-Ausschnitte (in %, wie im Foto gemessen) als CSS-Variablen; ohne Angabe gelten die Golf-Werte aus kd.css */
      const setBox = (el, b, pre) => { if (b) ['l', 't', 'w', 'h'].forEach((k, i) => el.style.setProperty('--kd-' + pre + k, b[i] + '%')); };
      setBox(sd, MOCK.desk, 'd'); setBox(sp, MOCK.phone, 'p'); setBox(sp, MOCK.pv, 'v');
      if (MOCK.skew != null) sp.style.setProperty('--kd-skew', MOCK.skew + 'deg');
      if (MOCK.h && MW && stage) { stage.style.setProperty('--kd-mw', MW); stage.style.setProperty('--kd-mh', MOCK.h); }
      inn.append(sd, sp, img);
      /* Ferch-Hase als zarte Bildmarke rechts, angeschnitten (dekorativ) */
      const mark = mk('img', 'kd-mock-mark'); mark.src = 'https://cdn.prod.website-files.com/669e359808e6fba70b4df16a/6af5d5ab525216ccb31ff485_fx-intro-bunny.svg'; mark.alt = ''; mark.setAttribute('aria-hidden', 'true'); mark.decoding = 'async';
      m.appendChild(inn);
      if (stage && stage.contains(devs)) { stage.classList.add('has-mock'); stage.insertBefore(m, stage.firstChild); m.after(mark); devs.remove(); } else { m.appendChild(mark); devs.replaceWith(m); }
    }
  }

  /* videos play only while visible. Stumm + Endlosschleife, sonst verweigert Chrome/Safari das automatische Abspielen */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!RM) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '200px' });
  $$('video[data-kd-video]').forEach(v => { v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.loop = true; v.playsInline = true; vio.observe(v); });

  /* statements: Osmo Gradient Wave Text (osmo-gradient-wave.js). Die Osmo-Attribute werden hier gesetzt, im Designer überschreibbar */
  $$('[data-kd-words]').forEach(p => { if (p.hasAttribute('data-gradient-wave-text')) return; p.setAttribute('data-gradient-wave-text', '');
    if (!p.hasAttribute('data-gradient-wave-color-start')) p.setAttribute('data-gradient-wave-color-start', 'rgba(243, 243, 241, 0.18)');
    if (!p.hasAttribute('data-gradient-wave-color-wave')) p.setAttribute('data-gradient-wave-color-wave', '#8B8DF7'); });

  /* Farbchips im Markenbaukasten: data-kd-color setzt Fläche und lesbare Schriftfarbe */
  $$('[data-kd-color]').forEach(c => { const hx = c.dataset.kdColor.replace('#', ''), n = parseInt(hx.length === 3 ? hx.replace(/./g, '$&$&') : hx, 16);
    const L = (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; c.style.background = '#' + hx; c.style.setProperty('--kd-chip-ink', L > .6 ? '#111111' : '#f3f3f1'); });

  /* Wortmarke: lange Namen (z. B. ein einzelnes langes Wort) passend in die Kachel verkleinern */
  const fitEls = $$('.kd-wordmark, .kd-aabb');
  if (fitEls.length) { const fit = () => fitEls.forEach(el => { el.style.fontSize = ''; const t = el.closest('.kd-tile'); if (!t) return;
      const cs = getComputedStyle(t), avail = t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const r = document.createRange(); r.selectNodeContents(el); const need = Math.max(el.scrollWidth, r.getBoundingClientRect().width);
      if (need > avail && avail > 0) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * avail / need * .97) + 'px'; });
    fit(); document.fonts && document.fonts.ready.then(fit); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 150); }); }

  /* before / after slider */
  $$('[data-kd-compare]').forEach(c => { const h = c.querySelector('.kd-handle'); let x = 50;
    const set = v => { x = Math.max(0, Math.min(100, v)); c.style.setProperty('--x', x + '%'); h && h.setAttribute('aria-valuenow', Math.round(x)); };
    const fromE = e => { const r = c.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    let drag = false;
    c.addEventListener('pointerdown', e => { drag = true; c.setPointerCapture(e.pointerId); fromE(e); });
    c.addEventListener('pointermove', e => { if (drag || (e.pointerType === 'mouse' && matchMedia('(hover:hover)').matches)) fromE(e); });
    c.addEventListener('pointerup', () => { drag = false; }); c.addEventListener('pointercancel', () => { drag = false; });
    h && h.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { set(x - 5); e.preventDefault(); } if (e.key === 'ArrowRight') { set(x + 5); e.preventDefault(); } });
    set(50);
    if (!RM) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); let t0 = null; const f = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 1800); set(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .5 }); io.observe(c); } });

  /* score rings */
  $$('[data-kd-ring]').forEach(el => { const v = +el.dataset.kdRing, c = el.querySelector('.fg'), L = 2 * Math.PI * 42; c.style.strokeDasharray = L; c.style.strokeDashoffset = L;
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); requestAnimationFrame(() => { c.style.strokeDashoffset = L * (1 - v / 100); }); }, { threshold: .4 }); io.observe(el); });

  /* count-ups */
  $$('[data-kd-count]').forEach(el => { const to = +el.dataset.kdCount, dec = +(el.dataset.kdDec || 0), fmt = v => v.toFixed(dec).replace('.', ',');
    if (RM || !G) return; el.textContent = fmt(dec ? 17.2 : 0); const from = dec ? 17.2 : 0, o = { v: from };
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); G.to(o, { v: to, duration: 2, ease: 'expo.out', onUpdate: () => { el.textContent = fmt(o.v); } }); }, { threshold: .6 }); io.observe(el); });

  /* reveals */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-kd-reveal]').forEach(el => rio.observe(el));
  const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = $$('[data-kd-tile]').indexOf(e.target); e.target.style.transitionDelay = (i % 3) * .08 + 's'; e.target.classList.add('is-in'); tio.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  $$('[data-kd-tile]').forEach(el => tio.observe(el));

  /* "Drei Fragen": Osmo Tab System with Autoplay Option (osmo-tabs.js, Code unverändert).
     Desktop/Tablet: Autoplay mit Fortschrittslinie, Hover öffnet die Karte und hält den Autoplay an.
     Handy (≤ 767 px): kein Autoplay, offen ist die Karte in der Bildschirmmitte. Start erst, wenn die Karten sichtbar sind. */
  $$('[data-kd-cards]').forEach(g => { const cards = $$('[data-kd-card]', g); if (!cards.length || !G) return;
    const mobile = matchMedia('(max-width: 767px)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!g.hasAttribute('data-tabs-autoplay')) g.setAttribute('data-tabs-autoplay', mobile || RM ? 'false' : 'true');
    if (!g.hasAttribute('data-tabs-autoplay-duration')) g.setAttribute('data-tabs-autoplay-duration', '5000');
    cards.forEach(c => { c.classList.remove('is-active'); c.setAttribute('data-tabs', 'content-item'); c.tabIndex = 0;
      const a = c.querySelector('.kd-ch-a'); if (a && !a.closest('[data-tabs="item-details"]')) { const d = document.createElement('div'); d.className = 'kd-ch-d'; d.setAttribute('data-tabs', 'item-details'); a.before(d); d.appendChild(a); a.setAttribute('data-tabs', 'visual-item'); }
      if (!c.querySelector('[data-tabs="item-progress"]')) { const b = document.createElement('div'); b.className = 'kd-ch-bar'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<div class="kd-ch-prog" data-tabs="item-progress"></div>'; c.appendChild(b); }
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } }); });
    g.classList.add('is-tabs');
    let seen = false, ready = document.readyState !== 'loading', inView = false, hover = false;
    const start = () => { if (g.getAttribute('data-tabs') === 'wrapper') return; g.setAttribute('data-tabs', 'wrapper'); if (typeof window.initTabSystem === 'function') window.initTabSystem(); };
    /* erst nach dem DOMContentLoaded-Aufruf von Osmo starten, sonst würde das Tab-System doppelt initialisiert */
    if (!ready) addEventListener('DOMContentLoaded', () => setTimeout(() => { ready = true; if (seen) start(); }), { once: true });
    new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) { seen = true; if (ready) start(); } }, { threshold: .25 }).observe(g);
    /* Autoplay hält an, solange die Maus auf den Karten liegt, die Karten nicht im Bild sind oder der Tab im Hintergrund ist */
    const bars = $$('[data-tabs="item-progress"]', g);
    if (g.getAttribute('data-tabs-autoplay') === 'true') G.ticker.add(() => { const hold = hover || !inView || document.hidden;
      bars.forEach(b => G.getTweensOf(b).forEach(t => { if (t.parent === G.globalTimeline && t.paused() !== hold) t.paused(hold); })); });
    if (mouse && !mobile) { g.addEventListener('pointerenter', () => { hover = true; }); g.addEventListener('pointerleave', () => { hover = false; });
      /* läuft gerade ein Wechsel, ignoriert Osmo den Klick: dann kurz danach erneut versuchen, solange die Maus auf der Karte bleibt */
      let want = null, tmr = 0;
      const open = () => { clearTimeout(tmr); if (!want || !hover) return; if (!want.classList.contains('active')) { want.click(); if (!want.classList.contains('active')) tmr = setTimeout(open, 100); } };
      cards.forEach(c => { c.addEventListener('pointerenter', () => { want = c; open(); }); c.addEventListener('pointerleave', () => { if (want === c) want = null; }); }); }
    if (mobile) { let raf = 0, late = 0;
      const pick = () => { raf = 0; if (!inView) return; const mid = innerHeight / 2; let best = null, dist = 1e9;
        cards.forEach(c => { const r = c.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < dist) { dist = d; best = c; } });
        if (best && !best.classList.contains('active')) best.click(); };
      addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pick); clearTimeout(late); late = setTimeout(pick, 750); }, { passive: true }); } });

  /* putt element: the ball rolls the full width of its tile */
  $$('.kd-putt').forEach(p => { const set = () => p.style.setProperty('--kd-putt-w', p.clientWidth + 'px'); set(); addEventListener('resize', set); });

  if (!G || !ST || RM) { $$('.kd-statement .kd-w').forEach(w => { w.style.opacity = 1; }); return; }
  /* statements light up word by word while scrolling (nur noch, wenn ein Statement kein Gradient Wave nutzt) */
  $$('[data-kd-words]:not([data-gradient-wave-text])').forEach(p => { const w = SP ? SP.create(p, { type: 'words', wordsClass: 'kd-w' }).words : [];
    if (w.length) G.fromTo(w, { opacity: .18 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 45%', scrub: 1 } }); });
  /* stage grows into place, image tile drifts */
  if (stage) G.fromTo(stage, { scale: .9, borderRadius: '2rem' }, { scale: 1, borderRadius: '.5rem', ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'top 25%', scrub: 1 } });
  $$('.kd-tile-img').forEach(im => G.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  addEventListener('load', () => ST.refresh());
})();
