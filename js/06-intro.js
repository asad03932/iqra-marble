/* Intro section */

/* ---------- INTRO ---------- */
{
  const big = $('#big'),
    trio = $('.trio'),
    figs = $$('.trio figure'),
    pen = $('#introPen');
  const hoverOK = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (G) {
    // words darken (and settle 8px) as the paragraph scrolls through; "hand" is underlined the moment it is read
    if (canSplit) {
      const sp = new SplitText(big, { type: 'words', wordsClass: 'word' });
      const hi = sp.words.findIndex((w) => pen && (pen.contains(w) || w.contains(pen)));
      if (pen) penObs.unobserve(pen);
      const total = (sp.words.length - 1) * F3 + 0.5,
        at = hi < 0 ? 0.7 : (hi * F3 + 0.3) / total;
      gsap.fromTo(
        sp.words,
        { y: 8 },
        {
          y: 0,
          color: (i, el) => (el.closest('em') ? '#B49663' : '#222222'),
          stagger: F3,
          ease: 'none',
          scrollTrigger: {
            trigger: big,
            start: 'top 80%',
            end: 'bottom 60%',
            scrub: 0.5,
            onUpdate: (s) => {
              if (pen && s.progress >= at) pen.classList.add('on');
            },
          },
        },
      );
    } else big.style.color = 'var(--ink)';

    // slow drift at three speeds while the trio scrolls past
    $$('.trio [data-speed]').forEach((el) =>
      gsap.fromTo(
        el,
        { y: -+el.dataset.speed },
        {
          y: +el.dataset.speed,
          ease: 'none',
          scrollTrigger: { trigger: trio, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      ),
    );

    // each image is uncovered by a rising mask with a gold cut line riding its edge, 12 frames apart
    trio.classList.add('anim');
    const ks = figs.map((f) => f.querySelector('.k')),
      cuts = figs.map((f) => f.querySelector('.cut')),
      imgs = figs.map((f) => f.querySelector('img')),
      caps = figs.map((f) => f.querySelector('.icap'));
    gsap.set(ks, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(cuts, { yPercent: 101, opacity: 1 });
    gsap.set(caps, { y: 18, opacity: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: trio, start: 'top 78%', once: true } });
    figs.forEach((f, i) => {
      const t = i * F3 * 4;
      tl.to(ks[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut' }, t)
        .to(cuts[i], { yPercent: 0, duration: 1.5, ease: 'power3.inOut' }, t)
        .to(cuts[i], { opacity: 0, duration: 0.6, ease: 'power1.out' }, t + 1.15)
        .fromTo(imgs[i], { scale: 1.42 }, { scale: 1.08, duration: 2.3, ease: 'power3.out' }, t)
        .call(() => f.classList.add('in'), null, t + 1.2)
        .to(caps[i], { y: 0, opacity: 1, duration: 1.1, ease: PULL }, t + 0.95);
    });

    // cursor depth: each image floats at its own depth, the hovered one leans toward the pointer
    if (hoverOK) {
      const depth = [24, 13, 36],
        sec = $('#intro');
      const qs = figs.map((f) => {
        const d = f.querySelector('.d');
        return [
          gsap.quickTo(d, 'x', { duration: 1.1, ease: 'power3' }),
          gsap.quickTo(d, 'y', { duration: 1.1, ease: 'power3' }),
        ];
      });
      let ev = null,
        raf = 0;
      const apply = () => {
        raf = 0;
        if (!ev) return;
        const r = trio.getBoundingClientRect(),
          cl = (v) => Math.max(-1, Math.min(1, v));
        const nx = cl((ev.clientX - r.left - r.width / 2) / (innerWidth / 2)),
          ny = cl((ev.clientY - r.top - r.height / 2) / (innerHeight / 2));
        figs.forEach((f, i) => {
          let x = -nx * depth[i],
            y = -ny * depth[i];
          if (f.classList.contains('is-on')) {
            const m = f.querySelector('.m').getBoundingClientRect();
            x += (ev.clientX - m.left - m.width / 2) * 0.06;
            y += (ev.clientY - m.top - m.height / 2) * 0.06;
          }
          qs[i][0](x);
          qs[i][1](y);
        });
      };
      sec.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        ev = e;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      sec.addEventListener('pointerleave', () => {
        ev = null;
        qs.forEach(([qx, qy]) => {
          qx(0);
          qy(0);
        });
      });
    }
  }
  // hover one image: it comes forward, the other two step back
  if (hoverOK)
    figs.forEach((f) => {
      f.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        trio.classList.add('hov');
        f.classList.add('is-on');
      });
      f.addEventListener('pointerleave', () => {
        trio.classList.remove('hov');
        f.classList.remove('is-on');
      });
    });
  figs.forEach(tilt);
}
