/* Beforeafter section */

/* ---------- BEFORE / AFTER: same photo, new floor ---------- */
{
  const ba = $('#ba'),
    baR = $('#baR'),
    baF = $('#baFrame');
  const REST = 30,
    st = { v: REST };
  const paint = () => {
    const v = Math.max(0, Math.min(100, st.v));
    ba.style.setProperty('--p', v.toFixed(2) + '%');
    ba.style.setProperty('--pv', v.toFixed(2));
  };
  const say = (v) => {
    const a = 100 - Math.round(v);
    baR.setAttribute(
      'aria-valuetext',
      a >= 96
        ? 'New floor shown in full'
        : a <= 4
          ? 'Original floor shown in full'
          : `${a}% new floor, ${100 - a}% original`,
    );
  };
  let sweep = null,
    touched = false;
  const stopSweep = () => {
    touched = true;
    if (sweep) {
      sweep.kill();
      sweep = null;
    }
  };
  const go = (v) => {
    v = +v;
    say(v);
    if (G) gsap.to(st, { v, duration: 0.45, ease: 'power3.out', overwrite: true, onUpdate: paint });
    else {
      st.v = v;
      paint();
    }
  };
  baR.addEventListener('input', () => {
    stopSweep();
    go(baR.value);
  });
  const on = () => {
      stopSweep();
      ba.classList.add('is-drag');
    },
    off = () => ba.classList.remove('is-drag');
  baR.addEventListener('pointerdown', on);
  addEventListener('pointerup', off);
  addEventListener('pointercancel', off);
  baR.addEventListener('keydown', stopSweep);
  say(REST);
  paint();

  if (G) {
    const imgs = $$('#ba .bx-img');
    gsap.set(baF, { clipPath: 'inset(7% 6% round 6px)' });
    gsap.set(imgs, { scale: 1.14 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: baF, start: 'top 78%', once: true } });
    tl.to(baF, { clipPath: 'inset(0% 0% round 6px)', duration: 1.6, ease: 'power3.inOut' })
      .to(imgs, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
      .from(
        '#ba .bx-line',
        { opacity: 0, scaleY: 0, transformOrigin: '50% 50%', duration: 1, ease: PULL },
        0.7,
      )
      .from(
        '#ba .bx-lab',
        {
          opacity: 0,
          y: 18,
          duration: 0.9,
          ease: PULL,
          stagger: F3 * 2,
          clearProps: 'opacity,transform',
        },
        0.9,
      );
    // one gentle sweep once the floor itself is in view: open on the original, then draw the line back to the new floor (every move pulls back first)
    ScrollTrigger.create({
      trigger: baF,
      start: 'bottom 92%',
      once: true,
      onEnter: () => {
        if (touched) return;
        sweep = gsap
          .timeline({
            delay: Math.max(0.35, 1.6 - tl.time()),
            onComplete: () => {
              sweep = null;
              baR.value = REST;
              say(REST);
            },
          })
          .to(st, { v: 84, duration: 1.4, ease: PULL, onUpdate: paint })
          .to(st, { v: REST, duration: 1.7, ease: PULL, onUpdate: paint }, '+=.35');
      },
    });
  }
}
