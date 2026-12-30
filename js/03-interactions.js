/* Site-wide interactions: smooth scroll, nav, cursor ring, letter roll, tilt, selection hop, pen underline */

/* ---------- smooth scroll (Lenis) ---------- */
let lenis = null;
if (G && window.Lenis && !LITE) {
  lenis = new Lenis({ duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
/* ---------- pause decorative loops in sections that are off screen ---------- */
if ('IntersectionObserver' in window) {
  const offIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('off', !e.isIntersecting)),
    { rootMargin: '100px' },
  );
  document.querySelectorAll('section:not(.hero), footer').forEach((el) => offIO.observe(el));
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  const t = id === '#top' ? document.body : document.querySelector(id);
  if (!t) return;
  e.preventDefault();
  $('#links').classList.remove('open');
  $('#burger').setAttribute('aria-expanded', 'false');
  lenis
    ? lenis.scrollTo(id === '#top' ? 0 : t, { offset: -70 })
    : id === '#top'
      ? scrollTo({ top: 0 })
      : t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
});

/* ---------- letter roll: stacked letters, each 3 frames apart ---------- */
if (!LITE && matchMedia('(hover:hover) and (pointer:fine)').matches)
  $$('[data-roll]').forEach((el) => {
    const txt = el.textContent;
    el.textContent = '';
    const sr = document.createElement('span');
    sr.textContent = txt;
    sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    const wrap = document.createElement('span');
    wrap.className = 'roll';
    wrap.setAttribute('aria-hidden', 'true');
    [...txt].forEach((ch, i) => {
      const l = document.createElement('span');
      l.className = 'l';
      l.style.setProperty('--i', i);
      const a = document.createElement('span'),
        b = document.createElement('span');
      a.textContent = b.textContent = ch;
      l.append(a, b);
      wrap.appendChild(l);
    });
    el.append(sr, wrap);
  });

/* ---------- nav ---------- */
const nav = $('#nav');
let lastY = 0;
const navState = () => {
  const y = scrollY;
  nav.classList.toggle('solid', y > innerHeight * 0.7);
  nav.classList.toggle(
    'hide',
    y > lastY + 2 && y > innerHeight && !$('#links').classList.contains('open'),
  );
  if (y < lastY - 2) nav.classList.remove('hide');
  lastY = y;
};
addEventListener('scroll', navState, { passive: true });
navState();
$('#burger').addEventListener('click', (e) => {
  const o = $('#links').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', o);
});
const spy = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting)
        $$('#links a').forEach((a) =>
          a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id),
        );
    }),
  { rootMargin: '-45% 0px -50% 0px' },
);
['collections', 'gallery', 'projects', 'customizer', 'inquiry'].forEach((id) =>
  spy.observe(document.getElementById(id)),
);

/* ---------- cursor ring ---------- */
if (G && matchMedia('(pointer:fine)').matches) {
  const ring = $('#cring'),
    dot = $('#cdot');
  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' }),
    ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    document.body.classList.add('cur');
    rx(e.clientX);
    ry(e.clientY);
    gsap.set(dot, { x: e.clientX, y: e.clientY });
  });
  document.addEventListener('pointerleave', () => document.body.classList.remove('cur'));
  document.addEventListener('pointerover', (e) =>
    ring.classList.toggle('big', !!e.target.closest('a,button,label,[data-tilt],input[type=range]')),
  );
}

/* ---------- lift and tilt ---------- */
const tilt = (el) => {
  if (!G || !matchMedia('(pointer:fine)').matches) return;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, {
      rotationY: x * 12,
      rotationX: -y * 12,
      z: 30,
      transformPerspective: 900,
      duration: 0.5,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });
  el.addEventListener('pointerleave', () =>
    gsap.to(el, { rotationY: 0, rotationX: 0, z: 0, duration: 0.9, ease: PULL, overwrite: 'auto' }),
  );
};

/* ---------- selection hop ---------- */
const hop = (group, target, instant) => {
  const ind = group && group.querySelector('.ind');
  if (!ind || !target) return;
  const g = group.getBoundingClientRect(),
    r = target.getBoundingClientRect();
  const to = { x: r.left - g.left, y: r.top - g.top, width: r.width, height: r.height };
  if (!G || instant) {
    if (G) gsap.set(ind, to);
    else
      Object.assign(ind.style, {
        transform: `translate(${to.x}px,${to.y}px)`,
        width: to.width + 'px',
        height: to.height + 'px',
      });
    return;
  }
  gsap
    .timeline()
    .to(ind, { y: to.y - 10, duration: 0.2, ease: 'power2.out' })
    .to(ind, { x: to.x, width: to.width, height: to.height, duration: 0.6, ease: PULL }, '<')
    .to(ind, { y: to.y, duration: 0.4, ease: 'bounce.out' }, '-=.28');
};

/* ---------- pen underline ---------- */
const penObs = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('on'), e.target.id === 'heroPen' && G ? 1500 : 250);
        penObs.unobserve(e.target);
      }
    }),
  { threshold: 0.8 },
);
$$('.pen').forEach((p) => penObs.observe(p));
