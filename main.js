/* Nordexpert – Scroll-Szenen & Animationen (Vanilla JS, kein Build) */
(() => {
  const H = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIOQ = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeOutCubic = k => 1 - Math.pow(1 - k, 3);

  const hwrap = $('.hwrap'), hero = $('.hero'), hf = $('.hf'), copy = $('.copy');
  const heroVid = $('.bgv'), vwrap = $('.vwrap'), hz = $('.hz');
  const lines = $$('.hl .ln'), chrome = [$('.logo'), $('.vnav')];
  const track = $('.track'), scene = $('.scene'), strip = $('.strip'), giant = $('.giant');
  const cards = $$('.svc'), kmh = $('.kmh span');

  let vw = 0, vh = 0, wrapH = 0, trackTop = 0, stripW = 0, giantW = 0, B = 1;
  let sticky = false, heroDone = RM;

  /* ---------- Layout & Einheiten ---------- */
  function layout() {
    vw = H.clientWidth; vh = H.clientHeight;
    const port = vw <= vh, land = !port && vh < 500;
    sticky = !port && !land;
    H.classList.toggle('m-port', port);
    H.classList.toggle('m-land', land);
    H.classList.toggle('m-hp', port || land || vw < 768);
    H.classList.toggle('sticky', sticky);

    let uc = Math.min(vw / 1440, vh / 900);
    if (vh < 520) uc = Math.min(vw / 1440, Math.max(vh / 900, .6));
    const u = (port || vw < 768) ? Math.min(vw / 430, 1.4) : land ? vh / 430 : Math.min(vw / 1440, vh / 960);
    H.style.setProperty('--uc', uc + 'px');
    H.style.setProperty('--us', vw / 1440 + 'px');
    H.style.setProperty('--u', u + 'px');
    H.style.setProperty('--hftop', Math.max(0, (vh - 900 * uc) / 2) + 'px');

    // Querformat-Handy: Hero wächst mit dem Text
    if (land) {
      const bottom = Math.max(0, (vh - 900 * uc) / 2) + copy.offsetTop + copy.offsetHeight + 28;
      hero.style.height = Math.max(vh, 900 * uc, bottom) + 'px';
    } else hero.style.height = '';

    // Wrapper reserviert den Scrollweg für den Glow
    // Handy/Tablet hochkant: kein Glow-Übergang, Inhalt folgt direkt auf den Hero
    hwrap.style.height = sticky ? '' : hero.offsetHeight + 'px';
    if (!sticky) { hz.style.display = 'none'; copy.style.opacity = ''; copy.style.transform = ''; chrome.forEach(c => (c.style.opacity = '')); vwrap.style.opacity = ''; }
    wrapH = hwrap.offsetHeight;

    // Leistungs-Szene: Höhe aus Breite des Streifens
    stripW = strip.scrollWidth;
    giantW = giant.scrollWidth;
    B = (stripW + .45 * vw) / vw * 1.1;
    track.style.height = (1 + B) * vh + 'px';
    trackTop = track.getBoundingClientRect().top + scrollY;
  }

  /* ---------- Animationen ---------- */
  const GLITCH = [
    { offset: 0,   opacity: 0,  clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-.05em)',  textShadow: '-.12em 0 0 rgba(31,111,192,.8), .07em 0 0 rgba(17,17,17,.25)' },
    { offset: .3,  opacity: 1,  clipPath: 'inset(0 38% 0 0)',  transform: 'translateX(.035em)',  textShadow: '.09em 0 0 rgba(31,111,192,.65), -.05em 0 0 rgba(17,17,17,.3)' },
    { offset: .55, opacity: .8, clipPath: 'inset(0 0% 0 0)',   transform: 'translateX(-.018em)', textShadow: '-.045em 0 0 rgba(31,111,192,.55), .025em 0 0 rgba(17,17,17,.2)' },
    { offset: .78, opacity: 1,  clipPath: 'inset(0 0% 0 0)',   transform: 'translateX(.008em)',  textShadow: '.015em 0 0 rgba(31,111,192,.35), 0 0 0 rgba(0,0,0,0)' },
    { offset: 1,   opacity: 1,  clipPath: 'inset(0 0% 0 0)',   transform: 'none',                textShadow: '0 0 0 rgba(0,0,0,0)' }
  ];
  const done = el => el.classList.remove('ent');
  function glitch(el, delay = 0) {
    if (RM) return Promise.resolve(done(el));
    const a = el.animate(GLITCH, { duration: 900, delay, easing: 'steps(14, end)', fill: 'backwards' });
    return a.finished.then(() => done(el)).catch(() => done(el));
  }
  function fadeUp(el, delay = 0, y = 12, dur = 700) {
    if (RM) return Promise.resolve(done(el));
    const a = el.animate(
      [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
      { duration: dur, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    return a.finished.then(() => done(el)).catch(() => done(el));
  }

  function heroIntro() {
    const nav = $$('.vnav li');
    fadeUp($('.logo'), 0, 8);
    // Menü-Pills: gestaffelt mit Blur einblenden
    nav.forEach((li, i) => {
      if (RM) return done(li);
      li.animate(
        [{ opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
        { duration: 600, delay: 150 + i * 90, easing: 'cubic-bezier(.215,.61,.355,1)', fill: 'backwards' }
      ).finished.then(() => done(li)).catch(() => done(li));
    });
    fadeUp($('.copy .over'), 150, 10);
    const last = lines.map((ln, i) => glitch(ln, 260 + i * 130));
    fadeUp($('.lede'), 900, 14, 800);
    fadeUp($('.btns'), 1040, 14, 800);
    Promise.all(last).then(() => { heroDone = true; });
    setTimeout(() => H.classList.add('anim-done'), 4000);
  }

  /* ---------- Stats-Reveals ---------- */
  const fmt = (v, el) => {
    const dec = +(el.dataset.dec || 0);
    let s = v.toFixed(dec);
    if (!dec) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return s + (el.dataset.suffix || '');
  };
  // Number-Ticker: zählt weich (federartig) vom Start- zum Zielwert
  const easeOutExpo = k => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
  function countUp(el) {
    const to = +el.dataset.to, from = +(el.dataset.from || 0);
    if (RM || to === from) { el.textContent = fmt(to, el); return; }
    const t0 = performance.now();
    const step = now => {
      const k = clamp((now - t0) / 2200);
      el.textContent = fmt(Math.round(from + (to - from) * easeOutExpo(k)), el);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (!RM) $$('.n[data-to]').forEach(el => (el.textContent = fmt(+(el.dataset.from || 0), el)));

  function once(targets, fn, margin = '0px 0px -15% 0px') {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); fn(en.target); } });
    }, { threshold: 0, rootMargin: margin });
    targets.forEach(t => io.observe(t));
  }

  const ph = $('.ph');
  if (!RM) { ph.style.clipPath = 'inset(100% 0 0 0)'; }
  once([ph], () => {
    if (!RM) {
      ph.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
        { duration: 1100, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' })
        .finished.then(() => (ph.style.clipPath = ''));
      ph.querySelector('i').animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
        { duration: 1600, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    fadeUp($('.intro'), 250, 14, 900);
  });
  once([$('.big')], big => big.querySelectorAll('.ln').forEach((ln, i) => glitch(ln, i * 130)));
  once($$('.nums li'), li => {
    fadeUp(li, 0, 12, 700);
    const n = li.querySelector('.n');
    if (!RM) {
      li.animate([{ '--hl': 0 }, { '--hl': 1 }], { duration: 900, delay: 60, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'backwards' });
      if (n.dataset.to) setTimeout(() => countUp(n), 60);
    } else if (n.dataset.to) countUp(n);
  });

  // Inhaltssektionen
  once($$('.rv'), el => el.classList.add('in'), '0px 0px -10% 0px');

  /* ---------- Scroll-Loop ---------- */
  let lastY = scrollY, lastT = performance.now(), speed = 0, heroHidden = false;

  function frame(now) {
    const y = scrollY;

    if (!sticky) {
      const hide = y > hero.offsetHeight;
      if (hide !== heroHidden) { heroHidden = hide; if (hide) heroVid.pause(); else heroVid.play().catch(() => {}); }
    } else {
    // --- Horizon glow ---
    const e = (wrapH - y) / vh - .47;
    const op = 1 - easeIOQ(clamp((-.12 - e) / .4));
    if (op < .002 || e > 1.04) {
      hz.style.display = 'none';
    } else {
      const edge = e > .12 ? e : -.03 + .15 * Math.exp((e - .12) / .15);
      const Rx = Math.max(.75 * vw, .9 * vh), Ry = .72 * vh, cy = edge * vh - Ry;
      const p = m => (m * Rx).toFixed(1) + 'px';
      hz.style.display = 'block';
      hz.style.opacity = op;
      hz.style.background = `radial-gradient(${Rx}px ${Ry}px at 50% ${cy}px,` +
        `rgba(255,255,255,0) 0px, rgba(234,244,250,0) ${p(.985)}, rgba(208,232,244,.6) ${p(1)},` +
        `#9fd0e6 ${p(1.06)}, #51aacc ${p(1.14)}, #1f6fc0 ${p(1.236)}, #3f8fc9 ${p(1.32)},` +
        `#a8d4e8 ${p(1.42)}, #e3f1f8 ${p(1.53)}, #ffffff ${p(1.65)})`;
    }

    // --- Hero reagiert auf den Glow ---
    const k = clamp((.95 - e) / .42);
    copy.style.opacity = 1 - k;
    copy.style.transform = k ? `translateY(${-5 * k}vh)` : '';
    if (heroDone) {
      if (k > 0 && k < 1) {
        const j = ((Math.floor(k * 16) * 9301 + 49297) % 233280) / 233280 - .5;
        lines.forEach((ln, i) => {
          const o = j * .09 * (i % 2 ? -1 : 1);
          ln.style.transform = `translateX(${o}em)`;
          ln.style.textShadow = `${-1.6 * o}em 0 0 rgba(31,111,192,${.7 * k + .15}), ${.8 * o}em 0 0 rgba(255,255,255,.25)`;
          ln.style.clipPath = `inset(0 ${k * k * 100}% 0 0)`;
        });
      } else {
        lines.forEach(ln => {
          ln.style.transform = ''; ln.style.textShadow = '';
          ln.style.clipPath = k >= 1 ? 'inset(0 100% 0 0)' : '';
        });
      }
    }
    const co = 1 - clamp((.85 - e) / .4);
    chrome.forEach(c => (c.style.opacity = co));
    vwrap.style.opacity = .45 + .55 * clamp(e / .7);

    const hide = sticky ? e < -.06 : e < -.6;
    if (hide !== heroHidden) {
      heroHidden = hide;
      if (sticky) hero.style.visibility = hide ? 'hidden' : '';
      if (hide) heroVid.pause(); else heroVid.play().catch(() => {});
    }
    }

    // --- Leistungs-Szene ---
    const r = clamp((y - trackTop) / (B * vh));
    strip.style.transform = `translate(${vw - r * (stripW + .45 * vw)}px, -50%)`;
    giant.style.transform = `translateX(${.06 * vw - r * giantW}px)`;
    scene.style.setProperty('--ph', y >= trackTop - 2 ? 1 : 0);
    if (r > 0 && r < 1 || Math.abs(y - trackTop) < vh) {
      cards.forEach(c => {
        const left = c.getBoundingClientRect().left;
        c.style.setProperty('--s', clamp((.98 - left / vw) / .3, -.4, 1.6) * 100 + '%');
      });
    }

    // --- KM/H-Anzeige (Scroll-Geschwindigkeit) ---
    const dt = Math.max(1, now - lastT);
    const inst = Math.abs(y - lastY) / dt * 1000 / 32;
    speed += (inst - speed) * .1;
    kmh.textContent = String(Math.min(99, Math.round(speed))).padStart(2, '0');
    lastY = y; lastT = now;

    requestAnimationFrame(frame);
  }

  /* ---------- Start ---------- */
  layout();
  addEventListener('resize', layout);
  if (document.fonts) document.fonts.ready.then(layout);
  addEventListener('load', layout);
  if (RM) { $$('.ent').forEach(done); H.classList.add('anim-done'); }
  else heroIntro();
  requestAnimationFrame(frame);

  /* ---------- Menü-Walze: einmal nacheinander drehen (auch für Handys ohne Hover) ---------- */
  if (!RM) {
    const pills = $$('.vnav a');
    setTimeout(() => pills.forEach((a, i) => setTimeout(() => {
      a.classList.add('roll-once');
      a.addEventListener('animationend', () => a.classList.remove('roll-once'), { once: true });
    }, i * 160)), 1600);
  }

  /* ---------- Fahrzeug-Feld: Markenvorschläge (nur Anfangsbuchstaben) ---------- */
  const acIn = $('input[name="fahrzeug"]'), acList = $('#marken-liste');
  if (acIn && acList) {
    const BRANDS = ['Abarth','Alfa Romeo','Alpine','Aston Martin','Audi','Bentley','BMW','Bugatti','BYD','Cadillac','Chevrolet','Chrysler','Citroën','Cupra','Dacia','Daihatsu','Dodge','DS','Ferrari','Fiat','Ford','Genesis','Honda','Hyundai','Infiniti','Ineos','Iveco','Jaguar','Jeep','Kia','Koenigsegg','Lamborghini','Lancia','Land Rover','Leapmotor','Lexus','Lotus','Lynk & Co','Maserati','Maybach','Mazda','McLaren','Mercedes-AMG','Mercedes-Benz','MG','Mini','Mitsubishi','Nissan','NIO','Opel','Pagani','Peugeot','Polestar','Porsche','Ram','Renault','Rolls-Royce','Saab','Seat','Škoda','Smart','SsangYong / KGM','Subaru','Suzuki','Tesla','Toyota','Volkswagen','Volvo','Xpeng','Oldtimer','Motorrad','Wohnmobil / Transporter'];
    const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let hits = [], act = -1;
    const close = () => { acList.hidden = true; acIn.setAttribute('aria-expanded', 'false'); acIn.removeAttribute('aria-activedescendant'); act = -1; };
    const mark = i => {
      act = i;
      [...acList.children].forEach((li, k) => li.setAttribute('aria-selected', k === i ? 'true' : 'false'));
      if (i >= 0) { acIn.setAttribute('aria-activedescendant', 'mk-' + i); acList.children[i].scrollIntoView({ block: 'nearest' }); }
    };
    const pick = i => { acIn.value = hits[i] + ' '; close(); acIn.focus(); };
    const update = () => {
      const q = norm(acIn.value.trimStart());
      hits = q ? BRANDS.filter(b => norm(b).startsWith(q) && norm(b) !== q.trim()) : [];
      if (!hits.length) return close();
      acList.innerHTML = hits.map((b, i) =>
        `<li id="mk-${i}" role="option" aria-selected="false"><b>${esc(b.slice(0, q.length))}</b>${esc(b.slice(q.length))}</li>`).join('');
      acList.hidden = false; acIn.setAttribute('aria-expanded', 'true'); act = -1;
    };
    acIn.addEventListener('input', update);
    acIn.addEventListener('keydown', e => {
      if (acList.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); mark((act + 1) % hits.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark((act - 1 + hits.length) % hits.length); }
      else if (e.key === 'Enter' && act >= 0) { e.preventDefault(); pick(act); }
      else if (e.key === 'Escape') close();
    });
    acList.addEventListener('mousedown', e => {
      e.preventDefault();
      const li = e.target.closest('li'); if (li) pick([...acList.children].indexOf(li));
    });
    acIn.addEventListener('blur', () => setTimeout(close, 120));
  }

  /* ---------- Nachricht-Hinweis passend zum Anliegen ---------- */
  const anl = $('select[name="anliegen"]'), msg = $('textarea[name="nachricht"]');
  if (anl && msg) {
    const HINTS = {
      'Unfallgutachten (unverschuldet)': 'Wann und wo ist der Unfall passiert? Was ist beschädigt? Ist das Fahrzeug noch fahrbereit und wo steht es?',
      'Kaskogutachten': 'Was ist passiert (z. B. Hagel, Wildunfall, Vandalismus, Glasschaden)? Bei welcher Versicherung sind Sie kaskoversichert?',
      'Fahrzeugbewertung': 'Wofür brauchen Sie die Bewertung (Kauf, Verkauf, Versicherung, Oldtimer)? Baujahr, Kilometerstand, Ausstattung?',
      'Leasingrückgabe': 'Wann ist der Rückgabetermin? Bei welcher Leasinggesellschaft? Gibt es bekannte Schäden oder Gebrauchsspuren?',
      'Beweissicherung': 'Worum geht es (z. B. Reparaturmangel, Streit mit Werkstatt oder Verkäufer)? Was soll dokumentiert werden?',
      'Kostenvoranschlag': 'Welcher Schaden soll kalkuliert werden (z. B. Kratzer, Delle, Stoßstange)? Gern mit Foto per WhatsApp.',
      'Sonstiges': 'Wie können wir Ihnen helfen? Beschreiben Sie kurz Ihr Anliegen.'
    };
    const setHint = () => { msg.placeholder = HINTS[anl.value] || HINTS['Sonstiges']; };
    anl.addEventListener('change', setHint);
    setHint();
  }

  /* ---------- Bewertungs-Stapel: alle 2,2 s rückt die nächste Karte nach (Klick/Tipp = sofort) ---------- */
  const rstack = $('.rstack');
  if (rstack) {
    const cards = [...rstack.querySelectorAll('.rs')];
    let busy = false, timer = null, hover = false, visible = false;
    const next = () => {
      if (busy) return; busy = true;
      const front = cards.find(c => c.dataset.pos === '0');
      front.classList.add('is-out');
      cards.forEach(c => { if (c !== front) c.dataset.pos = String(+c.dataset.pos - 1); });
      setTimeout(() => {
        front.style.transition = 'none'; front.classList.remove('is-out'); front.dataset.pos = String(cards.length - 1);
        front.style.opacity = '0'; void front.offsetWidth;
        front.style.transition = ''; front.style.opacity = '';
        cards.forEach(c => c.toggleAttribute('aria-hidden', c.dataset.pos !== '0'));
        busy = false;
      }, 420);
    };
    const loop = () => { clearInterval(timer); timer = null; if (!RM && visible && !hover) timer = setInterval(next, 2200); };
    rstack.addEventListener('click', next);
    rstack.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; loop(); } });
    rstack.addEventListener('pointerleave', () => { hover = false; loop(); });
    let sx = null;
    rstack.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    rstack.addEventListener('touchend', e => { if (sx !== null && Math.abs(e.changedTouches[0].clientX - sx) > 40) next(); sx = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; loop(); }).observe(rstack);
    else { visible = true; loop(); }
  }

  /* ---------- WhatsApp-Knopf ---------- */
  // Ausgeblendet, solange Hero-Buttons, Kontaktbereich oder Footer sichtbar sind –
  // dort gibt es eigene Kontaktwege, und der Knopf würde Inhalte verdecken.
  const fab = $('.fab');
  if (fab && 'IntersectionObserver' in window) {
    const seen = new Set();
    const fio = new IntersectionObserver(entries => {
      entries.forEach(en => (en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
      fab.classList.toggle('fab--hide', seen.size > 0);
    });
    [$('.btns'), $('#kontakt'), $('.foot')].filter(Boolean).forEach(t => fio.observe(t));
  }

  /* ---------- Kleinkram ---------- */
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  // Anfrageformular → WhatsApp mit vorausgefüllter Nachricht
  const form = $('#anfrage-form');
  if (form) form.addEventListener('submit', ev => {
    ev.preventDefault();
    const d = new FormData(form);
    const v = k => (d.get(k) || '').toString().trim();
    const anliegen = v('anliegen') === 'Sonstiges' ? 'eine Frage' : `folgendes Anliegen: *${v('anliegen')}*`;
    const text =
      `Hey Saleh, mein Name ist ${v('name')}.\n` +
      `Ich habe ${anliegen}.\n\n` +
      (v('nachricht') ? `${v('nachricht')}\n\n` : '') +
      (v('fahrzeug') ? `Fahrzeug: ${v('fahrzeug')}\n` : '') +
      `Telefon: ${v('telefon')}` +
      (v('email') ? `\nE-Mail: ${v('email')}` : '');
    const url = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`;
    const win = window.open(url, '_blank', 'noopener');
    if (!win) location.href = url;
  });
})();
