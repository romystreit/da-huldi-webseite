/* Osteria da Huldi · Onepager */

/* Navigation: Hintergrund beim Scrollen */
const nav = document.querySelector('.nav');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* Mobile Menü */
const toggle = document.querySelector('.nav__toggle');
const ICON_MENU = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M2 6h18M2 11h18M2 16h18" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const ICON_X = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M4 4l14 14M18 4L4 18" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
const mobile = document.getElementById('mobile-menu');
const setMenu = (open) => {
  mobile.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.innerHTML = open ? ICON_X : ICON_MENU;
  toggle.setAttribute('aria-label', open ? (toggle.dataset.open || 'Navigation schliessen') : (toggle.dataset.closed || 'Navigation öffnen'));
  document.body.style.overflow = open ? 'hidden' : '';
};
toggle.addEventListener('click', () => setMenu(mobile.hidden));
mobile.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

/* Einblenden beim Scrollen */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------- Ravioli Cursor mit Tomatensauce ---------- */
(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm) return;

  const pasta = document.querySelector('.farfalle');
  const canvas = document.querySelector('.sauce');
  const ctx = canvas.getContext('2d');
  document.body.classList.add('has-farfalle');

  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  };
  resize();
  addEventListener('resize', resize);

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const pos = { x: mouse.x, y: mouse.y };
  let angle = 0;
  let lastDrop = { x: mouse.x, y: mouse.y };
  const drops = [];

  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener('mouseleave', () => { pasta.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { pasta.style.opacity = ''; });

  /* Grösser über Links */
  document.addEventListener('mouseover', (e) => {
    pasta.classList.toggle('is-hover', !!e.target.closest('a, button'));
    pasta.classList.toggle('on-light', !!e.target.closest('.section--light, .divider--light, .card'));
  });

  /* Klick: kleiner Spritzer */
  addEventListener('mousedown', () => {
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 6 + Math.random() * 18;
      addDrop(pos.x + Math.cos(a) * d, pos.y + Math.sin(a) * d, 1.5 + Math.random() * 3.5);
    }
  });

  /* Beim Scrollen wandert die Sauce mit der Seite */
  let lastScroll = scrollY;
  addEventListener('scroll', () => {
    const dy = scrollY - lastScroll;
    lastScroll = scrollY;
    drops.forEach((d) => { d.y -= dy; });
  }, { passive: true });

  function addDrop(x, y, r) {
    /* unregelmässige Form: Punkte auf einem wackligen Kreis */
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i++) pts.push(0.75 + Math.random() * 0.45);
    drops.push({ x, y, r, pts, life: 1, rot: Math.random() * Math.PI });
  }

  function drawDrop(d) {
    ctx.save();
    ctx.translate(d.x * dpr, d.y * dpr);
    ctx.rotate(d.rot);
    const r = d.r * dpr;
    ctx.globalAlpha = Math.min(1, d.life * 1.4) * 0.9;
    ctx.beginPath();
    const n = d.pts.length;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * d.pts[i % n];
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#6f1c08';      /* dunkle Tomatensauce */
    ctx.fill();
    /* kleiner Glanzpunkt */
    ctx.globalAlpha *= 0.55;
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, Math.max(0.8, r * 0.28), 0, Math.PI * 2);
    ctx.fillStyle = '#e0613a';
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    /* Ravioli folgt weich der Maus und dreht sich in Laufrichtung */
    const dx = mouse.x - pos.x, dy = mouse.y - pos.y;
    pos.x += dx * 0.22;
    pos.y += dy * 0.22;
    const speed = Math.hypot(dx, dy);
    const target = Math.max(-35, Math.min(35, dx * 0.6));
    angle += (target - angle) * 0.12;
    pasta.style.transform = `translate(${pos.x - 22}px, ${pos.y - 23}px) rotate(${angle}deg)`;

    /* Sauce tropft, wenn sich die Pasta bewegt */
    const moved = Math.hypot(pos.x - lastDrop.x, pos.y - lastDrop.y);
    if (moved > 22 && speed > 1) {
      addDrop(pos.x + (Math.random() - 0.5) * 10, pos.y + 8 + Math.random() * 6, 2 + Math.random() * 3.8);
      if (Math.random() < 0.25) addDrop(pos.x + (Math.random() - 0.5) * 16, pos.y + 12, 0.8 + Math.random() * 1.4);
      lastDrop = { x: pos.x, y: pos.y };
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life -= 0.022;                 /* verblasst nach knapp 1 Sekunde */
      if (d.life <= 0) { drops.splice(i, 1); continue; }
      drawDrop(d);
    }
    if (drops.length > 260) drops.splice(0, drops.length - 260);

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* ---------- Sprache DE / EN ---------- */
{
  const items = document.querySelectorAll('[data-en]');
  items.forEach((el) => { el.dataset.de = el.innerHTML; });
  const mail = document.querySelector('.button[href^="mailto:"]');
  const meta = {
    de: { title: 'Osteria da Huldi · Pasta, Aperitivo, Vino', toggle: 'Navigation öffnen', close: 'Navigation schliessen', mail: 'Anfrage%20Private%20Event' },
    en: { title: 'Osteria da Huldi · Pasta, Aperitivo, Vino', toggle: 'Open navigation', close: 'Close navigation', mail: 'Private%20event%20inquiry' }
  };

  const setLang = (lang) => {
    document.documentElement.lang = lang;
    items.forEach((el) => { el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.de; });
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (mail) mail.href = 'mailto:pasta@da-huldi.ch?subject=' + meta[lang].mail;
    const t = document.querySelector('.nav__toggle');
    t.dataset.open = meta[lang].close;
    t.dataset.closed = meta[lang].toggle;
    t.setAttribute('aria-label', t.getAttribute('aria-expanded') === 'true' ? meta[lang].close : meta[lang].toggle);
    try { localStorage.setItem('huldi-lang', lang); } catch (e) {}
  };

  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  let start = 'de';
  try { start = localStorage.getItem('huldi-lang') || (navigator.language.startsWith('de') ? 'de' : 'en'); } catch (e) {}
  if (start === 'en') setLang('en');
}
