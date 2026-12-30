/* Inquiry section */

/* ---------- INQUIRY ---------- */
const types = $('#types');
types.addEventListener('change', (e) => {
  hop(types, e.target.nextElementSibling);
  if (G)
    gsap.fromTo(e.target.nextElementSibling, { scale: 0.9 }, { scale: 1, duration: 0.6, ease: PULL });
});
$('#fRef').addEventListener('change', (e) => {
  const n = e.target.files.length;
  $('#fRefTx').textContent = n
    ? `${n} image${n > 1 ? 's' : ''} selected. Attach in WhatsApp.`
    : 'Add reference images';
  e.target.closest('.drop').classList.toggle('x-on', !!n);
});
{
  const inqSec = $('#inquiry'),
    fields = $$('#form .fld'),
    FP = matchMedia('(hover:hover) and (pointer:fine)').matches;
  /* filled state: label turns gold and a small check appears */
  const okVal = (el) =>
    el.type === 'tel' ? el.value.replace(/\D/g, '').length >= 7 : el.value.trim().length > 0;
  const mark = (el) => el.closest('.fld').classList.toggle('filled', okVal(el));
  $$('#form input:not([type=radio]):not([type=file]), #form textarea').forEach((el) => {
    el.addEventListener('input', () => mark(el));
    mark(el);
  });
  addEventListener('load', () =>
    setTimeout(
      () => $$('#form input:not([type=radio]):not([type=file]), #form textarea').forEach(mark),
      300,
    ),
  );
  /* a field the browser rejects gives a small shake */
  $('#form').addEventListener(
    'invalid',
    (e) => {
      const f = e.target.closest('.fld');
      if (G && f)
        gsap.fromTo(
          f,
          { x: 0 },
          {
            keyframes: { x: [-7, 6, -4, 2, 0] },
            duration: 0.5,
            ease: 'power2.out',
            overwrite: 'auto',
          },
        );
    },
    true,
  );

  if (G) {
    /* heading rises line by line, then the pen underline draws */
    gsap.from('#inqH .ln>span', {
      yPercent: 110,
      duration: 1.15,
      ease: PULL,
      stagger: F3 * 2,
      scrollTrigger: { trigger: '#inqH', start: 'top 85%', once: true },
    });
    /* contact icons draw themselves, then their text slides in */
    const ic = $$('#inqContact svg path, #inqContact svg circle');
    ic.forEach((p) => {
      const L = p.getTotalLength ? p.getTotalLength() : 60;
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
    });
    const ctl = gsap.timeline({
      scrollTrigger: { trigger: '#inqContact', start: 'top 90%', once: true },
    });
    ctl
      .from('#inqContact a', { x: -24, opacity: 0, duration: 0.9, ease: PULL, stagger: F3 * 2 })
      .to(ic, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: F3 }, '<.1');
    /* fields rise one after another, each base line drawing across */
    const inputs = $$('#form input:not([type=radio]):not([type=file]), #form textarea');
    gsap.set(inputs, { '--b': 0 });
    const ftl = gsap.timeline({ scrollTrigger: { trigger: '#form', start: 'top 85%', once: true } });
    ftl
      .from(fields, { y: 34, opacity: 0, duration: 1, ease: PULL, stagger: F3 })
      .to(inputs, { '--b': 100, duration: 1.1, ease: 'power3.inOut', stagger: F3 }, '<.25')
      .add(() => hop(types, $('#types input:checked').nextElementSibling, true));
  }

  /* a soft gold light follows the cursor across the section */
  if (FP) {
    let raf = 0,
      mx = 0,
      my = 0;
    inqSec.addEventListener('pointermove', (e) => {
      const r = inqSec.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          inqSec.style.setProperty('--sx', mx + 'px');
          inqSec.style.setProperty('--sy', my + 'px');
        });
      inqSec.classList.add('lit');
    });
    inqSec.addEventListener('pointerleave', () => inqSec.classList.remove('lit'));
  }

  /* the send button leans toward the cursor */
  const mag = $('#sendMag'),
    btn = $('#send');
  if (G && FP) {
    const qx = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' }),
      qy = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
    mag.addEventListener('pointermove', (e) => {
      const r = mag.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.25);
      qy((e.clientY - r.top - r.height / 2) * 0.35);
    });
    mag.addEventListener('pointerleave', () => {
      qx(0);
      qy(0);
    });
  }

  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim(),
      type = $('input[name=type]:checked').value;
    const msg = `New project inquiry\nType: ${type}\nDimensions: ${v('#fDim') || '-'}\nLocation: ${v('#fLoc') || '-'}\nName: ${v('#fName')}\nPhone: ${v('#fPhone')}\n${v('#fMsg')}`;
    btn.classList.add('sent');
    const tx = $('#sendTx'),
      d = $('#done');
    const showDone = () => {
      d.textContent = 'Thank you, ' + v('#fName') + '. ';
      const a = document.createElement('a');
      a.href = 'https://wa.me/923335573526?text=' + encodeURIComponent(msg);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'Open WhatsApp to send it →';
      d.append(a);
      d.classList.add('show');
      if (G) gsap.from(d, { y: 16, opacity: 0, duration: 0.9, ease: PULL });
    };
    if (G) {
      gsap
        .timeline()
        .to(btn, { scale: 0.94, duration: 0.15, ease: 'power2.in' })
        .to(btn, { scale: 1, duration: 0.6, ease: PULL })
        .fromTo(
          mag.querySelector('.ring'),
          { scale: 1, opacity: 0.9 },
          { scale: 1.45, opacity: 0, duration: 1, ease: 'power2.out' },
          '<',
        )
        .to(tx, { yPercent: -120, duration: 0.35, ease: 'power2.in' }, '<')
        .add(() => {
          tx.textContent = 'Ready ✓';
        })
        .fromTo(tx, { yPercent: 120 }, { yPercent: 0, duration: 0.55, ease: PULL })
        .add(showDone, '-=.2');
    } else {
      tx.textContent = 'Ready ✓';
      showDone();
    }
  });
}
