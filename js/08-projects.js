/* Projects section */

 /* ---------- PROJECTS: one-screen index, cinematic stage, auto-advance ---------- */
 {
   const PJ = [
     {
       img: 'rosette',
       title: 'Entrance rosette',
       kind: 'Floor medallion',
       loc: 'DHA Phase II, Islamabad',
       size: '8 ft diameter',
       stones: 'Botticino, Verde Guatemala, Rosso Levanto',
       time: '6 weeks',
       alt: 'Round inlaid marble rosette with a Greek key border, set into a dark stone entrance floor',
     },
     {
       img: 'calligraphy',
       title: 'Mihrab calligraphy',
       kind: 'Wall panel',
       loc: 'Satellite Town, Rawalpindi',
       size: '4 × 1.2 m',
       stones: 'Nero Marquina, Thassos',
       time: '5 weeks',
       alt: 'Arabic calligraphy band in light stone above a dark arched doorway',
       pos: '38% 50%',
     },
     {
       img: 'vines',
       title: 'Garden mosaic',
       kind: 'Lobby wall panel',
       loc: 'Mall Road, Murree',
       size: '2.4 × 1.5 m',
       stones: 'Thassos, Rosa Portogallo, Verde Guatemala',
       time: '8 weeks',
       alt: 'Floral marble mosaic of roses and lilies framed in a rough stone wall',
     },
     {
       img: 'wave',
       title: 'Wave feature wall',
       kind: 'Reception wall',
       loc: 'Blue Area, Islamabad',
       size: '6 × 3 m',
       stones: 'Calacatta, Nero Marquina, Rosa Portogallo, brass',
       time: '7 weeks',
       alt: 'Sweeping wall mosaic of white, black and rose marble with brass ribbons in a bright lobby',
     },
     {
       img: 'courtyard',
       title: 'Courtyard pathway',
       kind: 'Patterned floor',
       loc: 'Bahria Town, Rawalpindi',
       size: '140 m²',
       stones: 'Ziarat white, Rosso Levanto, Verde Guatemala',
       time: '10 weeks',
       alt: 'Garden path paved with an interlaced marble inlay pattern between flower pots',
     },
     {
       img: 'star',
       title: 'Girih star table',
       kind: 'Dining table top',
       loc: 'F-7, Islamabad',
       size: '1.8 × 0.9 m',
       stones: 'Verde Guatemala, Rosso Levanto, Giallo Siena, Thassos',
       time: '3 weeks',
       alt: 'Table top inlaid with a geometric girih star pattern in four coloured marbles',
       pos: '50% 46%',
     },
   ];
   const N = PJ.length,
     DUR = 7;
   const sec = $('#projects'),
     inner = $('#pjIn'),
     list = $('#pjList'),
     stageEl = $('#pjStage'),
     panel = $('#pjPanel'),
     ctl = $('.pj-ctl'),
     playBtn = $('#pjPlay');
   const tabs = $$('#pjList .pj-it'),
     bars = tabs.map((t) => t.querySelector('.pj-bar'));
   const vals = {
     loc: $('#pjLoc'),
     size: $('#pjSize'),
     stones: $('#pjStones'),
     time: $('#pjTime'),
     kind: $('#pjKind'),
   };
   const titleEl = $('#pjTitle');
   const AUTO = !!G && !LITE; // auto-advance only with motion allowed and GSAP loaded
   let cur = 0,
     playing = AUTO,
     hovering = false,
     focused = false,
     inView = false,
     swapTl = null,
     textTl = null,
     prog = null,
     drift = null;

   const imgTag = (p, deco) =>
     `<img src="img/${p.img}.webp" alt="${deco ? '' : p.alt}"${deco ? ' aria-hidden="true"' : ''}${p.pos ? ` style="object-position:${p.pos}"` : ''} decoding="async">`;

   /* title split into words > letters, each word masked; screen readers get the plain text */
   const writeTitle = (t) => {
     titleEl.innerHTML =
       `<span class="pj-sr">${t}</span><span aria-hidden="true">` +
       t
         .split(' ')
         .map((w) => `<span class="pj-w">${[...w].map((c) => `<span>${c}</span>`).join('')}</span>`)
         .join(' ') +
       '</span>';
     return $$('#pjTitle .pj-w > span');
   };
   writeTitle(PJ[0].title);

   /* text: old lines slide up out of their masks, new ones rise in, letters 1 frame apart */
   const setText = (i, animate) => {
     const p = PJ[i];
     if (textTl) {
       textTl.kill();
       textTl = null;
     }
     const fill = () => {
       Object.keys(vals).forEach(
         (k) =>
           (vals[k].textContent =
             k === 'stones'
               ? p[k]
                   .split(', ')
                   .map((s) => s.replace(/ /g, '\u00A0'))
                   .join(', ')
               : p[k]),
       );
       return writeTitle(p.title);
     };
     if (!animate) {
       fill();
       return;
     }
     const olds = [...$$('#pjTitle .pj-w > span'), ...Object.values(vals)];
     const ins = [vals.kind, vals.loc, vals.size, vals.stones, vals.time];
     textTl = gsap.to(olds, {
       yPercent: -110,
       duration: 0.32,
       ease: 'power2.in',
       stagger: 0.008,
       onComplete: () => {
         const chars = fill();
         gsap.set(ins, { yPercent: 110 });
         textTl = gsap
           .timeline()
           .fromTo(
             chars,
             { yPercent: 115 },
             { yPercent: 0, duration: 0.9, ease: PULL, stagger: 0.018 },
             0,
           )
           .to(ins, { yPercent: 0, duration: 0.85, ease: PULL, stagger: F3 }, 0.12);
       },
     });
   };

   /* slow camera drift on the image at rest */
   const startDrift = (img) => {
     if (!G || !img) return;
     drift && drift.kill();
     drift = gsap.fromTo(img, { scale: 1 }, { scale: 1.06, duration: DUR + 3, ease: 'none' });
   };

   /* image: the new photograph rises in vertical slabs, one after another, settling from a slight zoom */
   const swapImage = (i, dir) => {
     const p = PJ[i];
     if (!G) {
       const l = document.createElement('div');
       l.className = 'pj-layer';
       l.innerHTML = imgTag(p);
       stageEl.replaceChildren(l);
       return;
     }
     /* an interrupted reveal is not snapped to its end: it simply stops where it is and the
next photograph rises over it, so skimming the index never jumps */
     if (swapTl) {
       swapTl.kill();
       swapTl = null;
     }
     drift && drift.kill();
     const top = stageEl.lastElementChild,
       old = top ? [...top.querySelectorAll('img')] : [];
     const n = innerWidth < 900 ? 4 : 6,
       layer = document.createElement('div');
     layer.className = 'pj-layer';
     const strips = [];
     for (let k = 0; k < n; k++) {
       const s = document.createElement('div');
       s.className = 'pj-strip';
       const L = Math.max(0, (k / n) * 100 - 0.15),
         R = Math.max(0, 100 - ((k + 1) / n) * 100 - 0.15);
       s.style.clipPath = `inset(100% ${R}% 0% ${L}%)`;
       s.dataset.l = L;
       s.dataset.r = R;
       s.innerHTML = imgTag(p, true);
       strips.push(s);
       layer.appendChild(s);
     }
     stageEl.appendChild(layer);
     const imgs = strips.map((s) => s.firstElementChild);
     swapTl = gsap.timeline({
       onComplete: () => {
         const fin = document.createElement('div');
         fin.className = 'pj-layer';
         fin.innerHTML = imgTag(p);
         stageEl.replaceChildren(fin);
         swapTl = null;
         startDrift(fin.firstElementChild);
       },
     });
     /* the outgoing photograph pulls back a touch, then is pushed aside and dimmed */
     if (old.length)
       swapTl
         .to(old, { scale: '+=0.05', xPercent: '-=' + 3 * dir, duration: 1.3, ease: PULL }, 0)
         .to(old, { filter: 'brightness(.55)', duration: 1.1, ease: 'power2.inOut' }, 0);
     swapTl
       .to(
         strips,
         {
           clipPath: (k, s) => `inset(0% ${s.dataset.r}% 0% ${s.dataset.l}%)`,
           duration: 1.15,
           ease: 'expo.inOut',
           stagger: { each: F3 * 1.5, from: dir > 0 ? 'start' : 'end' },
         },
         0,
       )
       .fromTo(
         imgs,
         { scale: 1.22, xPercent: 4 * dir },
         { scale: 1, xPercent: 0, duration: 1.8, ease: 'power3.out' },
         0.1,
       );
   };

   /* progress line under the active project: fills while it plays, pauses on hover */
   const applyPlay = () => {
     if (prog)
       playing && !hovering && !focused && inView && !document.hidden ? prog.play() : prog.pause();
   };
   const startProg = () => {
     prog && prog.kill();
     prog = null;
     if (!AUTO) return;
     gsap.set(bars[cur], { transformOrigin: 'left center' });
     prog = gsap.fromTo(
       bars[cur],
       { scaleX: 0 },
       {
         scaleX: 1,
         duration: DUR,
         ease: 'none',
         paused: true,
         onComplete: () => go(cur + 1, 1, false),
       },
     );
     applyPlay();
   };

   const go = (i, dir, user) => {
     i = (i + N) % N;
     if (i === cur) return;
     const was = cur;
     cur = i;
     panel.setAttribute('aria-live', user ? 'polite' : 'off');
     tabs.forEach((t, k) => {
       const on = k === i;
       t.classList.toggle('is-on', on);
       t.setAttribute('aria-selected', on);
       t.tabIndex = on ? 0 : -1;
     });
     panel.setAttribute('aria-labelledby', tabs[i].id);
     if (AUTO)
       gsap.fromTo(
         bars[was],
         { transformOrigin: 'right center' },
         { scaleX: 0, duration: 0.7, ease: 'power3.inOut', overwrite: true },
       );
     swapImage(i, dir || (i > was ? 1 : -1));
     setText(i, !!G);
     startProg();
   };

   /* input: click, hover with a short intent delay, arrows, swipe */
   tabs.forEach((t, k) => {
     t.addEventListener('click', () => go(k, k > cur ? 1 : -1, true));
     let ht;
     t.addEventListener('pointerenter', (e) => {
       if (e.pointerType !== 'mouse') return;
       clearTimeout(ht);
       ht = setTimeout(() => go(k, k > cur ? 1 : -1, true), 140);
     });
     t.addEventListener('pointerleave', () => clearTimeout(ht));
   });
   $('#pjPrev').addEventListener('click', () => go(cur - 1, -1, true));
   $('#pjNext').addEventListener('click', () => go(cur + 1, 1, true));
   inner.addEventListener('keydown', (e) => {
     const k = e.key,
       inList = list.contains(e.target);
     let to = null;
     if (k === 'ArrowRight' || (inList && k === 'ArrowDown')) to = cur + 1;
     else if (k === 'ArrowLeft' || (inList && k === 'ArrowUp')) to = cur - 1;
     else if (inList && k === 'Home') to = 0;
     else if (inList && k === 'End') to = N - 1;
     if (to === null) return;
     e.preventDefault();
     const d = to > cur ? 1 : -1;
     go(to, d, true);
     if (inList) tabs[cur].focus();
   });
   let sx = null,
     sy = 0;
   stageEl.addEventListener('pointerdown', (e) => {
     sx = e.clientX;
     sy = e.clientY;
   });
   stageEl.addEventListener('pointerup', (e) => {
     if (sx === null) return;
     const dx = e.clientX - sx,
       dy = e.clientY - sy;
     sx = null;
     if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2)
       go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
   });
   stageEl.addEventListener('pointercancel', () => {
     sx = null;
   });

   /* auto-advance: only on screen, paused on hover, focus, hidden tab or by the pause button */
   if (AUTO) {
     playBtn.hidden = false;
     playBtn.addEventListener('click', () => {
       playing = !playing;
       ctl.classList.toggle('paused', !playing);
       playBtn.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
       applyPlay();
     });
     if (matchMedia('(pointer:fine)').matches) {
       [list, stageEl].forEach((el) => {
         el.addEventListener('pointerenter', () => {
           hovering = true;
           applyPlay();
         });
         el.addEventListener('pointerleave', () => {
           hovering = false;
           applyPlay();
         });
       });
     }
     inner.addEventListener('focusin', (e) => {
       focused = e.target !== playBtn && e.target.matches(':focus-visible');
       applyPlay();
     });
     inner.addEventListener('focusout', (e) => {
       if (!inner.contains(e.relatedTarget)) {
         focused = false;
         applyPlay();
       }
     });
     document.addEventListener('visibilitychange', applyPlay);
     gsap.set(bars, { scaleX: 0 }); // the line grows from empty once the section is on screen
   }
   let warmed = false;
   new IntersectionObserver(
     (es) =>
       es.forEach((e) => {
         if (e.isIntersecting && !warmed && !LITE) {
           warmed = true;
           PJ.forEach((p) => {
             const im = new Image();
             im.src = `img/${p.img}.webp`;
           });
         }
       }),
     { rootMargin: '600px 0px' },
   ).observe(sec);
   new IntersectionObserver(
     (es) =>
       es.forEach((e) => {
         inView = e.isIntersecting;
         if (inView && AUTO && !prog) startProg();
         applyPlay();
       }),
     { threshold: 0.45 },
   ).observe(sec);

   /* entrance: heading letters rise, the stage opens from the bottom, the index follows 3 frames apart */
   if (G) {
     const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 62%', once: true } });
     if (canSplit) {
       const sp = new SplitText('#pjH', { type: 'words,chars', mask: 'chars' });
       tl.from(sp.chars, { yPercent: 115, duration: 1.1, ease: PULL, stagger: F3 / 2 }, 0);
     } else tl.from('#pjH', { y: 40, opacity: 0, duration: 1.1, ease: PULL }, 0);
     tl.fromTo(
       stageEl,
       { clipPath: 'inset(100% 0% 0% 0%)' },
       { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' },
       0.1,
     )
       .from('#pjStage img', { scale: 1.3, duration: 2.2, ease: 'power3.out' }, 0.15)
       .from(tabs, { y: 34, opacity: 0, duration: 1.05, ease: PULL, stagger: F3 }, 0.35)
       .from(
         ['.pj-cap', '.pj-dl > div', '.pj-foot', '.pj-note'],
         { y: 26, opacity: 0, duration: 0.95, ease: PULL, stagger: F3 },
         0.7,
       )
       .add(() => {
         if (!swapTl) startDrift(stageEl.querySelector('.pj-layer img'));
       });
   }
 }
