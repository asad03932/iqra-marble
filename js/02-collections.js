/* Collections section */

/* ---------- collections (built before letter roll runs) ---------- */
const colls = [
  [
    'rosette',
    'Medallions',
    'Floors',
    'Rosettes and compass medallions, drawn to the size of your hall.',
    'Round floor medallion with a central rosette and a Greek key border',
    '#customizer',
    'Design yours',
    'Design',
  ],
  [
    'calligraphy',
    'Calligraphy',
    'Walls & panels',
    'Verses and names cut into stone for walls, arches and panels.',
    'Dark panel with light Arabic calligraphy set into stone',
    '#inquiry',
    'Enquire',
    'Enquire',
  ],
  [
    'courtyard',
    'Flooring',
    'Halls & courtyards',
    'Borders and field patterns laid across halls and courtyards.',
    'Courtyard path with a patterned marble inlay floor',
    '#inquiry',
    'Enquire',
    'Enquire',
  ],
  [
    'collections-star',
    'Table tops',
    'Furniture',
    'Girih stars and florals for dining, coffee and side tables.',
    'Geometric star pattern table top in coloured marble',
    '#inquiry',
    'Enquire',
    'Enquire',
  ],
  [
    'vines',
    'Bespoke',
    'Your own drawing',
    'Bring a sketch, a motif or a photograph and we draw it in stone.',
    'Pale floral mosaic set in a stone frame',
    '#inquiry',
    'Enquire',
    'Enquire',
  ],
];
{
  const acc = $('#acc');
  acc.innerHTML = colls
    .map(
      ([img, t, sub, ds, alt, href, go], i) =>
        `<a href="${href}" data-i="${i}" aria-label="${t}, ${sub}. ${go}"><span class="ph"><img src="img/${img}.webp" alt="${alt}" loading="lazy" draggable="false"></span><span class="pc" aria-hidden="true"></span><div class="cap"><span class="ln" aria-hidden="true"><i></i></span><h3>${t}</h3><p class="sb">${sub}</p><p class="ds">${ds}</p><span class="go">${go} ${ARR}</span></div></a>`,
    )
    .join('');
  const panels = [...acc.children],
    q = (p, s) => p.querySelector(s);
  const mq = matchMedia('(max-width:860px)'),
    fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let mob = mq.matches,
    cur = 0,
    inView = false;
  acc.classList.toggle('gs', !!G);

  // how far each caption sits lowered while closed: the hidden lines below the title (desktop keeps the sub line when it fits)
  // if any sub line is too wide for a closed panel, closed panels show titles only (kept uniform, never clipped)
  const measure = () => {
    const closedW = (acc.clientWidth - 48) / 6.6,
      nosb = mob || panels.some((p) => q(p, '.sb').offsetWidth + 34 > closedW);
    panels.forEach((p) => {
      p._nosb = nosb;
      p.classList.toggle('nosb', nosb);
      const ref = q(p, p._nosb ? 'h3' : '.sb');
      p._off = q(p, '.cap').offsetHeight - (ref.offsetTop + ref.offsetHeight);
      p.style.setProperty('--off', p._off + 'px');
    });
  };

  // caption: title, line and sub settle; then detail and link rise 3 frames apart
  const capTo = (p, on, instant) => {
    const cap = q(p, '.cap'),
      h3 = q(p, 'h3'),
      ln = q(p, '.ln'),
      sb = q(p, '.sb'),
      more = [q(p, '.ds'), q(p, '.go')],
      pc = q(p, '.pc');
    // delayed tweens need a hard overwrite (a pending one would otherwise fire later); the caption keeps 'auto' so its entrance fade survives
    const go = (el, v, o) => {
      const ow = { overwrite: el === cap ? 'auto' : true };
      return instant
        ? gsap.set(el, Object.assign({}, v, ow))
        : gsap.to(el, Object.assign({}, o, v, ow));
    };
    if (on) {
      go(cap, { y: 0 }, { duration: 1.1, ease: PULL });
      go(h3, { scale: 1 }, { duration: 1.1, ease: PULL });
      go(ln, { scaleX: 1, opacity: 1 }, { duration: 0.9, ease: PULL, delay: 0.1 });
      go(sb, { opacity: 1 }, { duration: 0.6, delay: 0.2 });
      go(more, { y: 0, opacity: 1 }, { duration: 0.9, ease: PULL, delay: 0.4, stagger: F3 });
      go(pc, { opacity: 0 }, { duration: 0.3 });
    } else {
      go(more, { y: 14, opacity: 0 }, { duration: 0.35, ease: 'power2.in' });
      go(cap, { y: p._off }, { duration: 1, ease: PULL });
      go(h3, { scale: mob ? 1 : 0.72 }, { duration: 1, ease: PULL });
      go(ln, { scaleX: mob ? 0 : 0.44, opacity: mob ? 0 : 1 }, { duration: 0.8, ease: PULL });
      go(sb, { opacity: p._nosb ? 0 : 1 }, { duration: 0.4 });
      go(pc, { opacity: 1 }, { duration: 0.5, delay: 0.4 });
    }
  };

  // the open panel's image drifts slowly (Ken Burns); closed ones rest slightly zoomed
  const drift = (p, on, instant) => {
    const img = q(p, 'img');
    if (p._kb) {
      p._kb.kill();
      p._kb = null;
    }
    if (on) {
      const dir = +p.dataset.i % 2 ? -1 : 1;
      if (instant) gsap.set(img, { scale: 1.03, xPercent: 0, yPercent: 0 });
      p._kb = gsap
        .timeline()
        .to(img, {
          scale: 1.03,
          xPercent: 0,
          yPercent: 0,
          duration: instant ? 0 : 1.6,
          ease: 'power2.out',
        })
        .to(img, {
          scale: 1.11,
          xPercent: 2.2 * dir,
          yPercent: -1.6,
          duration: 12,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      if (!inView) p._kb.pause();
    } else if (instant) gsap.set(img, { scale: 1.12, xPercent: 0, yPercent: 0, overwrite: true });
    else
      gsap.to(img, {
        scale: 1.12,
        xPercent: 0,
        yPercent: 0,
        duration: 1.4,
        ease: 'power2.inOut',
        overwrite: 'auto',
      });
  };

  const open = (i, instant) => {
    if (i === cur && !instant) return;
    cur = i;
    panels.forEach((p, k) => p.classList.toggle('on', k === i));
    if (!G) return;
    panels.forEach((p, k) => {
      const on = k === i,
        grow = mob ? (on ? 1 : 0) : on ? 2.6 : 1;
      // desktop pulls back before it opens; mobile uses a symmetric ease so the column height never changes
      instant
        ? gsap.set(p, { flexGrow: grow, overwrite: true })
        : gsap.to(p, {
            flexGrow: grow,
            duration: mob ? 0.9 : 1.2,
            ease: mob ? 'power3.inOut' : PULL,
            overwrite: 'auto',
          });
      capTo(p, on, instant);
      drift(p, on, instant);
      if (!on) gsap.set(q(p, '.ln i'), { scaleX: 1 });
    });
  };

  // slim idle hint (desktop): the open panel's gold line fills, then the next panel opens; any interaction pauses it
  let cyc = null,
    resume = null,
    held = false;
  const stopCycle = () => {
    if (cyc) {
      cyc.kill();
      cyc = null;
    }
    if (resume) {
      resume.kill();
      resume = null;
    }
    if (G)
      gsap.to(
        panels.map((p) => q(p, '.ln i')),
        { scaleX: 1, duration: 0.5, overwrite: true },
      );
  };
  const cycle = (delay = 2.4) => {
    if (cyc) {
      cyc.kill();
      cyc = null;
    }
    if (!G || LITE || mob || !inView || held) return;
    cyc = gsap
      .timeline({ delay })
      .fromTo(q(panels[cur], '.ln i'), { scaleX: 0 }, { scaleX: 1, duration: 5.5, ease: 'none' })
      .call(() => {
        open((cur + 1) % panels.length);
        cycle(1);
      });
  };
  const hold = () => {
    held = true;
    stopCycle();
  };
  const release = () => {
    held = false;
    if (resume) resume.kill();
    resume = G ? gsap.delayedCall(4, cycle, [0]) : null;
  };

  // hover (with a short intent delay), tap or click opens; a click on the open panel follows its link
  let hT = 0;
  panels.forEach((p, i) => {
    p.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || mob) return;
      clearTimeout(hT);
      hT = setTimeout(() => open(i), 110);
    });
    p.addEventListener('pointerleave', () => clearTimeout(hT));
    p.addEventListener('focus', () => {
      if (p.matches(':focus-visible')) open(i);
    });
    p.addEventListener('click', (e) => {
      if (i !== cur) {
        e.preventDefault();
        e.stopPropagation();
        clearTimeout(hT);
        open(i);
      }
    });
  });
  acc.addEventListener('keydown', (e) => {
    const i = panels.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const n = step
      ? (i + step + panels.length) % panels.length
      : e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? panels.length - 1
          : -1;
    if (n < 0) return;
    e.preventDefault();
    panels[n].focus();
  });
  acc.addEventListener('pointerenter', hold);
  acc.addEventListener('pointerleave', release);
  acc.addEventListener('focusin', hold);
  acc.addEventListener('focusout', (e) => {
    if (!acc.contains(e.relatedTarget)) release();
  });

  // cursor label that names the action of the panel under the pointer
  if (G && fine) {
    const cl = document.createElement('div');
    cl.className = 'acc-cur';
    cl.setAttribute('aria-hidden', 'true');
    cl.innerHTML = '<span></span>';
    $('#collections').appendChild(cl);
    const lab = q(cl, 'span');
    gsap.set(cl, { xPercent: -50, yPercent: -50, scale: 0.2, autoAlpha: 0 });
    const cx = gsap.quickTo(cl, 'x', { duration: 0.55, ease: 'power3' }),
      cy = gsap.quickTo(cl, 'y', { duration: 0.55, ease: 'power3' });
    let shown = false,
      txt = '';
    const say = (t) => {
      if (t === txt) return;
      const first = !txt;
      txt = t;
      if (first) {
        lab.textContent = t;
        return;
      }
      gsap
        .timeline({ overwrite: true })
        .to(lab, { yPercent: -120, opacity: 0, duration: 0.2, ease: 'power2.in' })
        .call(() => {
          lab.textContent = t;
        })
        .fromTo(
          lab,
          { yPercent: 120, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.45, ease: PULL },
        );
    };
    acc.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || mob) return;
      const p = e.target.closest('#acc > a');
      if (p) say(colls[+p.dataset.i][7]);
      if (!shown) {
        shown = true;
        cx(e.clientX, e.clientX);
        cy(e.clientY, e.clientY);
        document.body.classList.add('acc-cur-on');
        gsap.to(cl, { scale: 1, autoAlpha: 1, duration: 0.6, ease: PULL, overwrite: 'auto' });
      } else {
        cx(e.clientX);
        cy(e.clientY);
      }
    });
    acc.addEventListener('pointerleave', () => {
      if (!shown) return;
      shown = false;
      document.body.classList.remove('acc-cur-on');
      gsap.to(cl, { scale: 0.2, autoAlpha: 0, duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
    });
  }

  measure();
  open(0, true);
  if (G) {
    // entrance: panels are uncovered from below 6 frames apart while their images settle
    const phs = panels.map((p) => q(p, '.ph')),
      caps = panels.map((p) => q(p, '.cap'));
    gsap.set(panels, { clipPath: 'inset(100% 0% 0% 0% round 6px)' });
    gsap.set(phs, { scale: 1.3 });
    gsap.set(caps, { opacity: 0 });
    gsap
      .timeline({ scrollTrigger: { trigger: acc, start: 'top 85%', once: true } })
      .to(panels, {
        clipPath: 'inset(0% 0% 0% 0% round 6px)',
        duration: 1.4,
        ease: 'power3.inOut',
        stagger: F3 * 2,
        clearProps: 'clipPath',
      })
      .to(phs, { scale: 1, duration: 2, ease: 'power3.out', stagger: F3 * 2 }, 0.1)
      .to(caps, { opacity: 1, duration: 0.9, ease: 'power1.out', stagger: F3 * 2 }, 0.8);
    // run the drift and the idle hint only while the section is on screen
    ScrollTrigger.create({
      trigger: '#collections',
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => {
        inView = s.isActive;
        panels.forEach((p) => p._kb && (inView ? p._kb.play() : p._kb.pause()));
        if (inView) cycle();
        else stopCycle();
      },
    });
  }
  const relayout = () => {
    mob = mq.matches;
    measure();
    open(cur, true);
    if (mob) stopCycle();
    else if (!held) cycle();
  };
  mq.addEventListener('change', relayout);
  // re-measure when fonts land or the width changes; closed captions snap to their new resting place
  const resettle = () => {
    measure();
    if (G) panels.forEach((p, k) => k !== cur && capTo(p, false, true));
  };
  let rzT = 0,
    cW = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === cW) return;
    cW = innerWidth;
    clearTimeout(rzT);
    rzT = setTimeout(resettle, 200);
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(resettle);
}
