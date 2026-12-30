/* Craft section */

/* ---------- CRAFT: one slab becomes a medallion, scrubbed by scroll ---------- */
{
  const cr = $('#craft'),
    chs = $$('#crCh li'),
    names = $$('#crNames li');
  let cur = -1;
  const showCh = (i, instant) => {
    if (i === cur) return;
    const old = chs[cur];
    cur = i;
    names.forEach((n, j) => {
      n.classList.toggle('on', j === i);
      n.classList.toggle('past', j < i);
    });
    chs.forEach((c, j) => {
      if (j !== i && c !== old) {
        c.classList.remove('on');
        if (G) gsap.set(c.children, { opacity: 0 });
      }
    });
    const nu = chs[i];
    nu.classList.add('on');
    if (!G || instant) {
      if (old) old.classList.remove('on');
      if (G) gsap.set(nu.children, { opacity: 1, y: 0 });
      return;
    }
    if (old)
      gsap.to(old.children, {
        opacity: 0,
        y: -18,
        duration: 0.45,
        ease: 'power2.in',
        stagger: F3,
        overwrite: true,
        onComplete: () => old !== chs[cur] && old.classList.remove('on'),
      });
    gsap.fromTo(
      nu.children,
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: PULL,
        stagger: F3 * 2,
        delay: old ? 0.22 : 0,
        overwrite: true,
      },
    );
  };

  if (G && !LITE) {
    cr.classList.add('film');
    const svg = $('#crObj .cr-svg'),
      pcs = $$('#crPieces > *');
    const out = $$('#crDraw > *'),
      nums = $$('#crNums text');
    const rnd = (a, b) => a + Math.random() * (b - a);
    gsap.set(out, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(['#crPockets', '#crRays', '#crDim'], { opacity: 0 });
    gsap.set(nums, { opacity: 0 });
    gsap.set('#crRays', { scale: 0.7, svgOrigin: '300 300' });
    gsap.set(['#crGlossR', '#crObj .icap'], { opacity: 0 });
    gsap.set(svg, { rotationX: 46, rotationZ: -20, scale: 0.88, y: 24, transformOrigin: '50% 55%' });
    // each piece arrives from outside its place, hovers just above it, then sets
    pcs.forEach((p) => {
      const a = ((+p.dataset.a - 90) * Math.PI) / 180,
        d = +p.dataset.d,
        far = d * 3.2 + rnd(30, 70);
      p._hx = Math.cos(a) * d;
      p._hy = Math.sin(a) * d - (d ? 4 : 0);
      gsap.set(p, {
        x: Math.cos(a) * far,
        y: Math.sin(a) * far - 30,
        rotation: rnd(-50, 50),
        scale: 1.06,
        opacity: 0,
        transformOrigin: '50% 50%',
      });
    });
    chs.forEach((c) => gsap.set(c.children, { opacity: 0 }));
    showCh(0, true);

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: cr,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (s) => showCh(Math.min(3, Math.floor(s.progress * 4 + 0.02))),
      },
    });
    tl.to('#crFill', { scaleX: 1, duration: 4 }, 0)
      .fromTo('.cr-bg img', { scale: 1.12 }, { scale: 1, duration: 4 }, 0)
      .to('#crTicks', { rotation: 40, svgOrigin: '0 0', duration: 4 }, 0)
      // raw marble: the slab turns to face you, light runs along its veins
      .to(
        svg,
        { rotationX: 0, rotationZ: 0, scale: 1, y: 0, duration: 1.05, ease: 'power2.inOut' },
        0,
      )
      .to('#crSheen0', { attr: { x: 760 }, duration: 0.8, ease: 'power1.inOut' }, 0.12)
      // the drawing: full-scale lines trace themselves, every piece is numbered
      .to('#crDim', { opacity: 1, duration: 0.35 }, 1.02)
      .to('#crRays', { opacity: 0.6, scale: 1, duration: 0.5, ease: 'power2.out' }, 1.02)
      .to(
        out,
        { strokeDashoffset: 0, duration: 0.55, ease: 'power1.inOut', stagger: { each: 0.0035 } },
        1.05,
      )
      .to(nums, { opacity: 1, duration: 0.2, stagger: { each: 0.008, from: 'random' } }, 1.45)
      // cut and shaped: pockets appear, the pieces come in and hover over their places
      .to('#crPockets', { opacity: 1, duration: 0.3 }, 2)
      .to('#crRays', { opacity: 0, duration: 0.3 }, 2)
      .to(out, { opacity: 0.35, duration: 0.3 }, 2.05)
      .to(
        '#crDrop',
        { attr: { stdDeviation: 6, dy: 11, 'flood-opacity': 0.55 }, duration: 0.4 },
        2.05,
      )
      .to(
        pcs,
        {
          x: (i, p) => p._hx,
          y: (i, p) => p._hy,
          rotation: () => rnd(-3, 3),
          opacity: 1,
          duration: 0.62,
          ease: 'power3.out',
          stagger: { each: 0.004, from: 'end' },
        },
        2.05,
      )
      // set and polished: joints close, the drawing goes, a sheen crosses the surface
      .to(
        pcs,
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: 0.45,
          ease: PULL,
          stagger: { each: 0.002, from: 'start' },
        },
        3.02,
      )
      .to('#crDrop', { attr: { stdDeviation: 0.01, dy: 0, 'flood-opacity': 0 }, duration: 0.4 }, 3.08)
      .to([out, nums, '#crDim'], { opacity: 0, duration: 0.3 }, 3.05)
      .to('#crPockets', { opacity: 0, duration: 0.2 }, 3.4)
      .to('#crPieces', { attr: { 'stroke-opacity': 0.2 }, duration: 0.3 }, 3.4)
      .to('#crSheenR', { attr: { x: 760 }, duration: 0.5, ease: 'power1.inOut' }, 3.45)
      .to('#crGlossR', { opacity: 1, duration: 0.4 }, 3.55)
      .fromTo(
        '#crObj .icap',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
        3.62,
      )
      .to(svg, { scale: 1.03, duration: 0.5, ease: 'power1.inOut' }, 3.5);
    tilt($('#crObj'));
  } else {
    chs.forEach((c) => c.classList.add('on'));
  }
}
