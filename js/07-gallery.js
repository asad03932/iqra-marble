/* Gallery section */

/* ---------- GALLERY: a slow ring of stone panels; scroll speeds it, drag turns it, hover rests it ---------- */
{
  const G = window.gsap && window.ScrollTrigger && !RM && !LITE; // lite: no auto-rotation, drag still works
  const sec = $('#gallery'),
    scene = $('#galScene'),
    ring = $('#galRing'),
    cap = $('#galCap');
  const gps = $$('#galRing .gp'),
    N = gps.length,
    STEP = 360 / N,
    RAD = Math.PI / 180;
  const fine = matchMedia('(pointer:fine)').matches;
  const P = gps.map((el) => ({
    el,
    img: el.querySelector('.gp-f img'),
    sh: el.querySelector('.gp-sh'),
    hz: el.querySelector('.gp-f .gp-hz'),
    bz: el.querySelector('.gp-b .gp-hz'),
    r: el.querySelector('.gp-r'),
    s: el.querySelector('.gp-s'),
    t: el.querySelector('figcaption b').textContent,
    d: el.querySelector('figcaption small').textContent,
  }));
  $('#galHint').textContent = !fine
    ? G
      ? 'Swipe to turn the ring.'
      : 'Swipe or tap a piece to turn the ring.'
    : G
      ? 'Drag to turn, or rest on a piece to pause it.'
      : 'Drag to turn, or click a piece to bring it forward.';

  const st = { a: 0, v: 0, k: 1 }; // ring angle (deg), angular velocity (deg/s), entrance factor
  let front = 0,
    capI = 0,
    hover = null,
    hoverK = 1,
    dragging = false,
    seeking = null,
    running = !G,
    radius = 590;
  const readR = () => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;width:var(--R)';
    sec.appendChild(probe);
    radius = probe.offsetWidth || radius;
    probe.remove();
  };
  readR();
  let rW = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== rW) {
      rW = innerWidth;
      readR();
    }
  });
  const BASE = () => (innerWidth < 700 ? 360 / 70 : 360 / 96); // one turn in about a minute and a half

  /* caption of the panel nearest the front */
  let capTl = null;
  const setCap = (i, instant) => {
    const p = P[i],
      html = `<b>${p.t}</b><small>${p.d}</small>`;
    if (capTl) capTl.kill();
    if (!G || instant) {
      cap.innerHTML = html;
      if (G) gsap.set(cap, { yPercent: 0, opacity: 1 });
      return;
    }
    capTl = gsap
      .timeline()
      .to(cap, { yPercent: -60, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .add(() => {
        cap.innerHTML = html;
        cap.classList.remove('is-on');
      })
      .fromTo(
        cap,
        { yPercent: 70, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          ease: PULL,
          immediateRender: false,
          onStart: () => requestAnimationFrame(() => cap.classList.add('is-on')),
        },
      );
  };

  /* place light, haze and reflection on every panel for the current angle */
  const render = () => {
    ring.style.transform = `rotateY(${-st.a}deg)`;
    let best = -2,
      bi = front;
    P.forEach((p, i) => {
      const a = (i * STEP - st.a) * RAD,
        c = Math.cos(a),
        s = Math.sin(a),
        d = (1 - c) / 2,
        on = p.el === hover;
      if (c > best) {
        best = c;
        bi = i;
      }
      p.hz.style.opacity = (Math.min(0.9, d * 1.25) * (on ? 0.3 : 1)).toFixed(3);
      p.bz.style.opacity = (0.5 + d * 0.36).toFixed(3);
      p.r.style.opacity = (0.4 * st.k * Math.max(0, c) ** 1.4).toFixed(3);
      p.s.style.opacity = (st.k * (0.25 + 0.75 * Math.abs(c))).toFixed(3); // edge-on slabs cast almost nothing
      const g = Math.max(0, Math.cos(a - 0.5)) ** 10; // light from front right glints as a panel turns past it
      p.sh.style.opacity = (g * 0.95).toFixed(3);
      p.sh.style.transform = `translateX(${(-s * 34).toFixed(2)}%)`;
      p.img.style.transform = `translateX(${(-s * 4.5).toFixed(2)}%)`; // the stone drifts inside its frame
    });
    front = bi;
    const want = hover ? +hover.dataset.i : bi; // the caption names the piece you rest on, else the one in front
    if (want !== capI && (!G || hover || Math.abs(st.v) < 40 || seeking || dragging)) {
      capI = want;
      setCap(capI);
    } // no churn while it spins fast
  };

  /* bring panel i to the front by the shortest way */
  const seek = (i) => {
    let t = i * STEP;
    t = st.a + (((((t - st.a) % 360) + 540) % 360) - 180);
    if (!G) {
      st.a = t;
      render();
      return;
    }
    if (seeking) seeking.kill();
    seeking = gsap.to(st, {
      a: t,
      duration: 1.5,
      ease: 'power3.inOut',
      onUpdate: render,
      onComplete: () => {
        seeking = null;
        st.v = 0;
      },
    });
  };

  /* drag (pointer) with inertia */
  let x0 = 0,
    t0 = 0,
    moved = 0,
    vDrag = 0;
  scene.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = 0;
    vDrag = 0;
    x0 = e.clientX;
    t0 = performance.now();
    if (seeking) {
      seeking.kill();
      seeking = null;
    }
  });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now(),
      dx = e.clientX - x0,
      dt = Math.max(1, now - t0) / 1000;
    moved += Math.abs(dx);
    if (moved > 4 && !scene.classList.contains('drag')) {
      scene.classList.add('drag');
      try {
        scene.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    const k = (1 / (radius * RAD)) * 0.9,
      dA = -dx * k; // degrees per pixel at the front of the ring
    st.a += dA;
    vDrag = vDrag * 0.6 + (dA / dt) * 0.4;
    x0 = e.clientX;
    t0 = now;
    if (!G) render();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    scene.classList.remove('drag');
    st.v = Math.max(-220, Math.min(220, vDrag));
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  scene.addEventListener('click', (e) => {
    if (moved > 6) return;
    const g = e.target.closest('.gp');
    if (g) seek(+g.dataset.i);
  });
  scene.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      seek((front + (e.key === 'ArrowRight' ? 1 : N - 1)) % N);
    }
  });

  /* hover rests the ring and lifts the panel */
  if (fine) {
    scene.addEventListener('pointerover', (e) => {
      const g = e.target.closest('.gp');
      if (g === hover) return;
      if (hover) hover.classList.remove('is-hover');
      hover = g;
      if (g) g.classList.add('is-hover');
      if (!G) render();
    });
    scene.addEventListener('pointerleave', () => {
      if (hover) hover.classList.remove('is-hover');
      hover = null;
      if (!G) render();
    });
  }

  render();
  capI = front;
  setCap(capI, true);

  if (G) {
    const trig = ScrollTrigger.create({
      trigger: sec,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => {
        running = s.isActive;
      },
    });
    running = trig.isActive;
    gsap.ticker.add((time, dtMs) => {
      if (!running) return;
      const dt = Math.min(0.05, dtMs / 1000);
      hoverK += ((hover ? 0.12 : 1) - hoverK) * (1 - Math.exp(-dt * 3));
      if (!dragging && !seeking) {
        const sv = lenis ? lenis.velocity * 60 : trig.getVelocity(); // px/s of page scroll
        const boost = Math.max(-40, Math.min(40, sv * 0.016));
        st.v += (BASE() * hoverK + boost - st.v) * (1 - Math.exp(-dt * 1.4));
        st.a += st.v * dt;
      }
      render();
    });
    /* entrance: the ring sweeps in fast and settles; slabs rise onto the floor one after another */
    gsap.from($$('#galRing .gp-in'), {
      y: 120,
      duration: 1.5,
      ease: PULL,
      stagger: F3,
      scrollTrigger: { trigger: sec, start: 'top 72%' },
    });
    gsap.from($$('#galRing .gp-f, #galRing .gp-b'), {
      opacity: 0,
      duration: 1.1,
      ease: 'power2.out',
      stagger: F3,
      scrollTrigger: { trigger: sec, start: 'top 72%' },
    });
    st.k = 0;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 72%',
      once: true,
      onEnter: () => {
        st.v = 110;
        gsap.to(st, { k: 1, duration: 2, delay: 0.5, ease: 'power2.out' });
      },
    });
    gsap.from('.gal-foot', {
      opacity: 0,
      y: 24,
      duration: 1.1,
      ease: PULL,
      scrollTrigger: { trigger: sec, start: 'top 40%' },
    });
    if (canSplit) {
      const gs = new SplitText('#galT', { type: 'words,chars', mask: 'chars' });
      gsap.from(gs.chars, {
        yPercent: 110,
        duration: 1,
        ease: PULL,
        stagger: F3,
        scrollTrigger: { trigger: sec, start: 'top 60%' },
      });
    }
  }
}
