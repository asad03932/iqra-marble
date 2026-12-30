/* Footer section */

/* ---------- footer ---------- */
{
  const foot = $('#foot'),
    big = $('#fbig'),
    FPf = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (G) {
    /* columns rise one after another, then the gold rule draws across */
    gsap
      .timeline({ scrollTrigger: { trigger: '#ftCols', start: 'top 90%', once: true } })
      .from('#ftCols > div', { y: 40, opacity: 0, duration: 1, ease: PULL, stagger: F3 * 2 })
      .from(
        '#ftCols li, #ftCols h4',
        { y: 12, opacity: 0, duration: 0.7, ease: PULL, stagger: F3 * 0.6 },
        '<.15',
      )
      .fromTo('#ftCols .seal', { rotate: -90 }, { rotate: 0, duration: 1.6, ease: PULL }, '<');
    gsap.from('.fline', {
      scaleX: 0,
      duration: 1.6,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: '.fb', start: 'top 98%', once: true },
    });
  }
  if (canSplit) {
    const fs = new SplitText('#fbig', {
      type: 'words,chars',
      mask: 'chars',
      charsClass: 'char',
      wordsClass: 'word',
    });
    gsap.from(fs.chars, {
      yPercent: 110,
      duration: 1.1,
      ease: PULL,
      stagger: F3,
      scrollTrigger: { trigger: '#fbig', start: 'top 95%', once: true },
      onComplete: () => {
        /* free the letters from their masks so they can lift toward the cursor */
        (fs.masks || []).forEach((m) => {
          m.style.overflow = 'visible';
          m.style.clipPath = 'none';
        });
        if (!FPf) return;
        const ch = fs.chars.map((c) => ({
          el: c,
          qy: gsap.quickTo(c, 'y', { duration: 0.7, ease: 'power3.out' }),
          qr: gsap.quickTo(c, 'rotation', { duration: 0.7, ease: 'power3.out' }),
          x: 0,
          y: 0,
        }));
        const measure = () => {
          const b = big.getBoundingClientRect();
          ch.forEach((o) => {
            const r = o.el.getBoundingClientRect();
            o.x = r.left - b.left + r.width / 2;
            o.y = r.top - b.top + r.height / 2;
          });
        };
        measure();
        addEventListener('resize', measure);
        foot.addEventListener('pointermove', (e) => {
          const b = big.getBoundingClientRect(),
            px = e.clientX - b.left,
            py = e.clientY - b.top,
            R = Math.max(160, b.height * 1.3);
          ch.forEach((o) => {
            const dx = o.x - px,
              dy = o.y - py,
              f = Math.max(0, 1 - Math.hypot(dx, dy) / R);
            o.qy(-f * f * b.height * 0.16);
            o.qr((dx > 0 ? 1 : -1) * f * f * 7);
          });
        });
        foot.addEventListener('pointerleave', () =>
          ch.forEach((o) => {
            o.qy(0);
            o.qr(0);
          }),
        );
      },
    });
  }
  /* the girih pattern brightens in a soft circle under the cursor */
  if (FPf) {
    let raf = 0,
      mx = 0,
      my = 0;
    foot.addEventListener('pointermove', (e) => {
      const r = foot.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          foot.style.setProperty('--mx', mx + 'px');
          foot.style.setProperty('--my', my + 'px');
        });
      foot.classList.add('lit');
    });
    foot.addEventListener('pointerleave', () => foot.classList.remove('lit'));
  }
}
