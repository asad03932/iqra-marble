/* Hero section */

/* ---------- HERO: the real medallion, cut into inlay pieces ---------- */
const C = 300,
  rings = [
    [0, 56, 8],
    [56, 116, 16],
    [116, 190, 24],
    [190, 268, 32],
  ];
const arc = (r0, r1, a0, a1) => {
  const p = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
  const [x1, y1] = p(r1, a0),
    [x2, y2] = p(r1, a1),
    [x3, y3] = p(r0, a1),
    [x4, y4] = p(r0, a0);
  return r0 === 0
    ? `M${C} ${C}L${x1} ${y1}A${r1} ${r1} 0 0 1 ${x2} ${y2}Z`
    : `M${x1} ${y1}A${r1} ${r1} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 0 0 ${x4} ${y4}Z`;
};
const pieces = [],
  heroEl = $('.hero'),
  med = $('#med'),
  medTilt = $('#medTilt'),
  medHint = $('#medHint');
const HFINE = matchMedia('(pointer:fine)').matches;
rings.forEach(([r0, r1, n], ri) => {
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2,
      a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2,
      m = (a0 + a1) / 2,
      rc = r0 ? (r0 + r1) / 2 : r1 * 0.6;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', arc(r0, r1, a0, a1));
    p.setAttribute('fill', 'url(#photo)');
    p.setAttribute('stroke', '#0B221D');
    p.setAttribute('stroke-width', G ? '1.2' : '.4');
    p.dataset.mid = m;
    p.dataset.ri = ri;
    p.dataset.k = Math.round((i / n) * 14);
    p.dataset.o = `${(C + Math.cos(m) * rc).toFixed(1)} ${(C + Math.sin(m) * rc).toFixed(1)}`;
    $('#pieces').appendChild(p);
    pieces.push(p);
  }
});
// at rest the stone is one baked image of the same cut (cheap for the compositor); the 80 vector pieces only show while they move
const solid = (on) => {
  $('#disc').hidden = !on;
  $('#pieces').style.display = on ? 'none' : '';
};
if (!G) solid(true);

/* outer gold orbit: fine beads with four compass diamonds, turning slowly against the stone */
{
  let o = '';
  const R = 292;
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    if (i % 24 === 0) continue;
    o += `<circle cx="${(C + R * Math.cos(a)).toFixed(2)}" cy="${(C + R * Math.sin(a)).toFixed(2)}" r="${i % 6 ? 1 : 1.7}"/>`;
  }
  for (let i = 0; i < 4; i++)
    o += `<path d="M300 ${C - R - 7}L303.6 ${C - R}L300 ${C - R + 7}L296.4 ${C - R}Z" transform="rotate(${i * 90} 300 300)"/>`;
  $('#orbit').innerHTML = o;
  $('#orbit').setAttribute('fill', '#B49663');
}

if (G) {
  let busy = true; // true while the medallion assembles or scatters
  const sheenOn = () => gsap.to('.m-sheen', { opacity: 1, duration: 1.2, ease: 'power2.out' });
  const glint = () =>
    gsap.fromTo(
      '#glint',
      { xPercent: -130, opacity: 1 },
      {
        xPercent: 330,
        duration: 1.5,
        ease: 'power2.inOut',
        onComplete: () => gsap.set('#glint', { opacity: 0 }),
      },
    );
  gsap.set('#glint', { skewX: -12, xPercent: -130 });
  gsap.set('#sheen', { x: 0, y: 0, xPercent: -20, yPercent: -24 });
  gsap.set(['.m-sheen', '.m-shadow'], { opacity: 0 });

  /* first load: the headline rises, the pieces fly in and set (whole medallion in ~1.6s) */
  // the timeline is stepped by hand with each frame's time capped, so a slow first paint can never skip the assembly
  const tl = gsap.timeline({
    paused: true,
    onComplete: () => {
      solid(true);
      busy = false;
    },
  });
  if (canSplit) {
    const sp = new SplitText('#h1', { type: 'words,chars', mask: 'chars' });
    tl.from(sp.chars, { yPercent: 115, duration: 1.1, ease: PULL, stagger: F3 }, 0);
  }
  tl.from('.hero .hr', { y: 40, opacity: 0, duration: 1, ease: PULL, stagger: F3 }, 0.45);
  pieces.forEach((p) => {
    const m = +p.dataset.mid,
      d = 360 + +p.dataset.ri * 70 + Math.random() * 120;
    gsap.set(p, {
      x: Math.cos(m) * d,
      y: Math.sin(m) * d,
      rotation: (Math.random() - 0.5) * 200,
      opacity: 0,
      svgOrigin: `${(C + Math.cos(m) * 150).toFixed(1)} ${(C + Math.sin(m) * 150).toFixed(1)}`,
    });
  });
  // every piece pulls back before it moves; a clockwise sweep, each step 3 frames after the last
  tl.to(
    pieces,
    {
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      duration: 0.85,
      ease: PULL,
      stagger: (i, el) => +el.dataset.k * F3 + +el.dataset.ri * F3,
    },
    0.15,
  )
    .from(
      '#med .ring',
      { attr: { 'stroke-dashoffset': 1 }, duration: 1.1, ease: 'power2.inOut' },
      '-=.55',
    )
    .from(
      '#orbit',
      { opacity: 0, scale: 0.94, svgOrigin: '300 300', duration: 1.2, ease: 'power3.out' },
      '<',
    )
    .from('#glow', { opacity: 0, duration: 1 }, '<')
    .to('.m-shadow', { opacity: 1, duration: 1 }, '<')
    .add(sheenOn, '<.2')
    .add(glint, '<.1')
    .to(pieces, { attr: { 'stroke-width': 0.4 }, duration: 0.7 }, '-=1')
    .add(() => medHint.classList.add('on'), '+=.4');
  let el = -0.2;
  const step = (t, dt) => {
    el += Math.min(dt, 100) / 1000;
    if (el > 0) tl.time(Math.min(el, tl.duration()));
    if (el >= tl.duration()) gsap.ticker.remove(step);
  };
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    gsap.ticker.add(step);
  };
  const im = new Image();
  im.src = 'img/medallion.webp';
  (im.decode ? im.decode() : Promise.resolve()).then(go, go);
  setTimeout(go, 1500);

  /* click or tap: the pieces scatter in a wave from the touch point, hang, and set again */
  medHint.querySelector('span').textContent = HFINE
    ? 'Click to scatter the pieces'
    : 'Tap to scatter the pieces';
  med.classList.add('live');
  med.tabIndex = 0;
  med.setAttribute('role', 'button');
  med.setAttribute(
    'aria-label',
    'Marble medallion. Press to scatter the inlay pieces and set them again',
  );
  let cur = null;
  const home = (p) => {
    gsap.killTweensOf(p);
    gsap.set(p, { x: 0, y: 0, scale: 1 });
    p.classList.remove('up');
    $('#pieces').appendChild(p);
  };
  const drop = () => {
    if (!cur) return;
    const p = cur;
    cur = null;
    p.classList.remove('up');
    gsap.to(p, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.55,
      ease: 'power3.out',
      overwrite: 'auto',
      onComplete: () => {
        if (p !== cur && p.parentNode.id === 'liftG') $('#pieces').appendChild(p);
      },
    });
  };
  const scatter = (ox, oy) => {
    if (busy) return;
    busy = true;
    cur = null;
    [...$('#liftG').children].forEach(home);
    solid(false);
    medHint.classList.remove('on');
    const S = med.getBoundingClientRect().width || 1,
      wave = 0.3;
    const st = gsap.timeline({
      onComplete: () => {
        solid(true);
        busy = false;
      },
    });
    st.to('.m-sheen', { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0)
      .to(pieces, { attr: { 'stroke-width': 1.3 }, duration: 0.35 }, 0)
      .to('#med .ring', { attr: { 'stroke-width': 2 }, duration: 0.45, ease: 'power2.out' }, 0);
    pieces.forEach((p) => {
      const b = p.getBoundingClientRect(),
        d = Math.min(1.4, Math.hypot(b.left + b.width / 2 - ox, b.top + b.height / 2 - oy) / S);
      const m = +p.dataset.mid,
        ri = +p.dataset.ri,
        out = 20 + ri * 15 + Math.random() * 24;
      st.to(
        p,
        {
          x: Math.cos(m) * out,
          y: Math.sin(m) * out,
          rotation: (Math.random() - 0.5) * 56,
          svgOrigin: p.dataset.o,
          duration: 0.6,
          ease: 'back.inOut(1.6)',
        },
        d * wave,
      ).to(p, { x: 0, y: 0, rotation: 0, duration: 0.85, ease: PULL }, 0.8 + d * wave + ri * F3);
    });
    st.to(pieces, { attr: { 'stroke-width': 0.4 }, duration: 0.6 }, '-=.45')
      .to('#med .ring', { attr: { 'stroke-width': 1.2 }, duration: 0.8 }, '<')
      .add(sheenOn, '<')
      .add(glint, '<');
  };
  med.addEventListener('click', (e) => {
    if (!e.detail) return;
    const r = med.getBoundingClientRect();
    if (
      Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) <
      r.width * 0.47
    )
      scatter(e.clientX, e.clientY);
  });
  med.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const r = med.getBoundingClientRect();
    scatter(r.left + r.width / 2, r.top + r.height / 2);
  });

  /* pointer: the stone turns toward the cursor, light glides across its polish, a piece lifts with a gold edge */
  if (HFINE) {
    medTilt.setAttribute('data-tilt', ''); // the shared cursor ring grows over the medallion
    const rx = gsap.quickTo(medTilt, 'rotationX', { duration: 1.1, ease: 'power3' }),
      ry = gsap.quickTo(medTilt, 'rotationY', { duration: 1.1, ease: 'power3' });
    const sx = gsap.quickTo('#sheen', 'xPercent', { duration: 0.9, ease: 'power3' }),
      sy = gsap.quickTo('#sheen', 'yPercent', { duration: 0.9, ease: 'power3' });
    let hr = null,
      mr = null;
    const rects = () => {
      hr = heroEl.getBoundingClientRect();
      mr = med.getBoundingClientRect();
    };
    addEventListener(
      'scroll',
      () => {
        hr = null;
      },
      { passive: true },
    );
    addEventListener('resize', () => {
      hr = null;
    });
    heroEl.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!hr) rects();
      const R = (mr.width * 268) / 600 || 1,
        dx = e.clientX - (mr.left + mr.width / 2),
        dy = e.clientY - (mr.top + mr.height / 2),
        dist = Math.hypot(dx, dy);
      const f = dist <= R * 1.15 ? 1 : Math.max(0.3, 1 - (dist - R * 1.15) / (R * 1.5)),
        cl = (v) => Math.max(-1, Math.min(1, v));
      ry(cl(dx / R) * 9 * f);
      rx(-cl(dy / R) * 9 * f);
      const k = Math.min(1, 1.1 / Math.max(1e-6, dist / R)),
        u = (dx / R) * Math.min(1, k),
        v = (dy / R) * Math.min(1, k);
      sx(u * 56);
      sy(v * 56);
    });
    heroEl.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
      sx(-20);
      sy(-24);
      drop();
    });
    // at rest the pointer is over the photo disc, so find the piece under it by its polar position
    const stone = $('.m-stone'),
      pt = stone.createSVGPoint();
    const pieceAt = (e) => {
      pt.x = e.clientX;
      pt.y = e.clientY;
      const m = stone.getScreenCTM();
      if (!m) return null;
      const q = pt.matrixTransform(m.inverse());
      const dx = q.x - C,
        dy = q.y - C,
        r = Math.hypot(dx, dy);
      let ri = rings.findIndex(([r0, r1]) => r >= r0 && r < r1);
      if (ri < 0) return null;
      const n = rings[ri][2];
      let a = Math.atan2(dy, dx) + Math.PI / 2;
      if (a < 0) a += Math.PI * 2;
      return pieces[
        rings.slice(0, ri).reduce((s, g) => s + g[2], 0) + (Math.floor((a / (Math.PI * 2)) * n) % n)
      ];
    };
    stone.addEventListener('pointermove', (e) => {
      if (busy || e.pointerType !== 'mouse') return;
      const p = pieceAt(e);
      if (!p) {
        drop();
        return;
      }
      if (p === cur) return;
      drop();
      cur = p;
      $('#liftG').appendChild(p);
      p.classList.add('up');
      const m = +p.dataset.mid;
      gsap.to(p, {
        x: Math.cos(m) * 5,
        y: Math.sin(m) * 5,
        scale: 1.1,
        svgOrigin: p.dataset.o,
        duration: 0.45,
        ease: 'back.out(2.2)',
        overwrite: 'auto',
      });
    });
    stone.addEventListener('pointerleave', drop);
  }

  /* scroll into the intro: the headline rises away faster than the stone, which settles back and turns */
  gsap
    .timeline({ scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: 0.6 } })
    .to('#h1', { y: -130, duration: 1, ease: 'none' }, 0)
    .to('.hero-copy', { y: -30, opacity: 0, duration: 0.8, ease: 'power1.in' }, 0)
    .to(med, { y: 90, scale: 0.84, rotation: 14, duration: 1, ease: 'none' }, 0)
    .to('.cue', { opacity: 0, duration: 0.15 }, 0);

  /* rest the ambient loops while the hero is off screen */
  new IntersectionObserver(([e]) => heroEl.classList.toggle('off', !e.isIntersecting)).observe(
    heroEl,
  );
}
