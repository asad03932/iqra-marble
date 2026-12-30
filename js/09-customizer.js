/* Customizer section */

      /* ---------- CUSTOMISER ---------- */
      const stones = [
        { n: 'Botticino', k: 'botticino', c: '#E8DCC4' },
        { n: 'Thassos', k: 'thassos', c: '#F4F2EC' },
        { n: 'Verde Guatemala', k: 'verde', c: '#1F4A3E' },
        { n: 'Nero Marquina', k: 'nero', c: '#1E1E1E' },
        { n: 'Rosso Levanto', k: 'rosso', c: '#7A2E2A' },
        { n: 'Giallo Siena', k: 'giallo', c: '#C9A25C' },
        { n: 'Azul Macaubas', k: 'azul', c: '#4F7C93' },
        { n: 'Rosa Portogallo', k: 'rosa', c: '#D9B3A3' },
      ];
      const roles = [
        ['field', 'Field', 'f'],
        ['primary', 'Primary', 'p'],
        ['accent', 'Accent', 'a'],
        ['border', 'Border', 'b'],
      ];
      const LK = { f: 'field', p: 'primary', a: 'accent', b: 'border' },
        LN = { f: 'Field', p: 'Primary', a: 'Accent', b: 'Border' };
      const presets = [
        { n: 'Classic court', s: ['Thassos', 'Verde Guatemala', 'Giallo Siena', 'Rosso Levanto'] },
        { n: 'Noir & gold', s: ['Nero Marquina', 'Giallo Siena', 'Botticino', 'Giallo Siena'] },
        { n: 'Rose garden', s: ['Botticino', 'Rosa Portogallo', 'Verde Guatemala', 'Rosso Levanto'] },
        { n: 'Coastal', s: ['Thassos', 'Azul Macaubas', 'Botticino', 'Nero Marquina'] },
      ];
      const PATS = ['Rosette', 'Compass', 'Star', 'Mughal bloom'];
      const DEF = {
        pat: 'Rosette',
        view: 'med',
        field: 'Thassos',
        primary: 'Verde Guatemala',
        accent: 'Giallo Siena',
        border: 'Rosso Levanto',
      };
      let st = { ...DEF };
      const hist = [];
      try {
        const s = JSON.parse(localStorage.getItem('iqra-cz') || 'null');
        if (s && PATS.includes(s.pat)) st = { ...DEF, ...s, view: 'med' };
      } catch (e) {}
      roles.forEach(([key]) => {
        if (!stones.some((s) => s.n === st[key])) st[key] = DEF[key];
      });
      const stone = (n) => stones.find((s) => s.n === n) || stones[0];
      const FINE = matchMedia('(pointer:fine)').matches;
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

      /* ---- drawing: a shared ring, and each pattern as tiers that can assemble one by one ---- */
      const S = (n, r1, r2, rot = 0) =>
        Array.from({ length: n * 2 }, (_, i) => {
          const r = i % 2 ? r2 : r1,
            a = (i / (n * 2)) * Math.PI * 2 + rot - Math.PI / 2;
          return `${(200 + r * Math.cos(a)).toFixed(1)},${(200 + r * Math.sin(a)).toFixed(1)}`;
        }).join(' ');
      const ringArt = () =>
        `<circle cx="200" cy="200" r="196" class="cb"/><circle cx="200" cy="200" r="182" class="cf"/>` +
        Array.from(
          { length: 48 },
          (_, i) =>
            `<circle cx="${(200 + 189 * Math.cos((i / 48) * 6.283)).toFixed(1)}" cy="${(200 + 189 * Math.sin((i / 48) * 6.283)).toFixed(1)}" r="3" class="cf"/>`,
        ).join('');
      const tiers = (pat) => {
        if (pat === 'Rosette')
          return [
            `<polygon points="${S(16, 176, 110)}" class="cp"/>`,
            `<polygon points="${S(16, 150, 100, 0.196)}" class="ca"/>`,
            `<polygon points="${S(16, 112, 62)}" class="cf"/>`,
            `<polygon points="${S(8, 92, 40, 0.39)}" class="cp"/>`,
            `<circle cx="200" cy="200" r="34" class="ca"/>`,
            `<polygon points="${S(8, 30, 12)}" class="cb"/>`,
          ];
        if (pat === 'Compass')
          return [
            `<circle cx="200" cy="200" r="150" fill="none" class="sa" stroke-width="3"/>`,
            `<polygon points="${S(16, 176, 60, 0.196)}" class="ca"/>`,
            `<polygon points="${S(8, 176, 46)}" class="cp"/>`,
            `<polygon points="${S(4, 176, 30)}" class="cb"/>`,
            `<circle cx="200" cy="200" r="24" class="cf"/>`,
            `<circle cx="200" cy="200" r="10" class="ca"/>`,
          ];
        if (pat === 'Star')
          return [
            `<polygon points="${S(12, 178, 128)}" class="cp"/>`,
            `<polygon points="${S(12, 150, 96, 0.26)}" class="cf"/>`,
            `<polygon points="${S(12, 128, 84)}" class="ca"/>`,
            `<polygon points="${S(6, 96, 52, 0.52)}" class="cp"/>`,
            `<polygon points="${S(6, 52, 30)}" class="cb"/>`,
            `<circle cx="200" cy="200" r="14" class="cf"/>`,
          ];
        return [
          Array.from(
            { length: 12 },
            (_, i) =>
              `<path d="M200 200C176 150 182 70 200 34C218 70 224 150 200 200Z" class="${i % 2 ? 'ca' : 'cp'}" transform="rotate(${i * 30} 200 200)"/>`,
          ).join(''),
          Array.from(
            { length: 12 },
            (_, i) =>
              `<ellipse cx="200" cy="96" rx="9" ry="22" class="cb" transform="rotate(${i * 30 + 15} 200 200)"/>`,
          ).join(''),
          `<circle cx="200" cy="200" r="44" class="cf"/>`,
          `<polygon points="${S(12, 40, 22)}" class="cb"/>`,
          `<circle cx="200" cy="200" r="12" class="ca"/>`,
        ];
      };
      const motif = (pat) =>
        tiers(pat)
          .map((t) => `<g class="t">${t}</g>`)
          .join('');
      const art = (pat) => ringArt() + tiers(pat).join('');
      // realistic finish: hairline joints, stone veining (turns with the stone); the polish light sits above in .cz-sheen
      const medSVG = (
        id,
      ) => `<svg viewBox="0 0 400 400" role="img" aria-label="Medallion preview"><defs><clipPath id="czc${id}"><circle cx="200" cy="200" r="196"/></clipPath></defs>
<g class="art" stroke="rgba(30,24,18,.35)" stroke-width=".7"><g class="ring">${ringArt()}</g></g>
<image href="img/veins.webp" x="0" y="0" width="400" height="400" clip-path="url(#czc${id})" style="mix-blend-mode:multiply" opacity=".9"/>
<image href="img/veins.webp" x="0" y="0" width="400" height="400" clip-path="url(#czc${id})" transform="rotate(120 200 200)" style="mix-blend-mode:screen" opacity=".35"/></svg>`;
      const icon = (pat) =>
        `<svg viewBox="0 0 400 400" aria-hidden="true">${art(pat)
          .replace(/class="cf"/g, 'fill="#F4F2EC"')
          .replace(/class="cp"/g, 'fill="#1F4A3E"')
          .replace(/class="ca"/g, 'fill="#C9A25C"')
          .replace(/class="cb"/g, 'fill="#7A2E2A"')
          .replace(/class="sa"/g, 'stroke="#C9A25C"')}</svg>`;

      /* ---- build the views ---- */
      const view = $('#view'),
        vm = $('#czVm'),
        vr = $('#czVr'),
        rotBox = $('#czRot'),
        plane = $('#czPlane');
      $('#czDefs').innerHTML = 'fpab'
        .split('')
        .map(
          (k) =>
            `<radialGradient id="czg-${k}" gradientUnits="userSpaceOnUse" cx="200" cy="200" r="200">${'<stop offset="0"/>'.repeat(5)}</radialGradient>`,
        )
        .join('');
      rotBox.innerHTML = medSVG('m');
      plane.innerHTML = `<svg class="cz-floor" viewBox="0 0 400 400" role="img" aria-label="Room plan"><defs><pattern id="czfl" patternUnits="userSpaceOnUse"><image href="img/floor-tile.webp"/></pattern><radialGradient id="czcs"><stop offset=".75" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="czrv" cx="50%" cy="45%" r="70%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
<rect class="rf" fill="url(#czfl)"/><rect class="rv" fill="url(#czrv)"/><rect class="rb" fill="none" stroke="#CDB487" stroke-width="2"/>
<g class="rc" stroke="#7D6438" stroke-opacity=".75" stroke-width="1.2" stroke-dasharray="3 4"><line/><line/><line/><line/></g>
<circle class="rs" cx="200" cy="203" fill="url(#czcs)"/>
<text class="tw" fill="#CDB487" font-size="13" text-anchor="middle" font-family="Manrope"></text><text class="tl" fill="#CDB487" font-size="13" text-anchor="middle" font-family="Manrope"></text></svg><div class="cz-rmed">${medSVG('r')}</div>`;
      const artM = rotBox.querySelector('.art'),
        rmed = plane.querySelector('.cz-rmed'),
        artR = rmed.querySelector('.art'),
        floor = plane.querySelector('.cz-floor');
      const rotEls = [rotBox, rmed.querySelector('svg')];
      rotEls[1].removeAttribute('role');
      rotEls[1].setAttribute('aria-hidden', 'true');
      const grads = {};
      'fpab'.split('').forEach((k) => (grads[k] = [...document.getElementById('czg-' + k).children]));

      $('#pchips').insertAdjacentHTML(
        'beforeend',
        PATS.map((p) => `<button type="button" data-p="${p}">${icon(p)}${p}</button>`).join(''),
      );
      $('#presets').innerHTML = presets
        .map(
          (p, i) =>
            `<button type="button" class="brk" data-i="${i}"><span class="dots" aria-hidden="true">${p.s.map((n, j) => `<i style="--i:${j};background-image:url(img/st-${stone(n).k}.webp)"></i>`).join('')}</span>${p.n}</button>`,
        )
        .join('');
      $('#swatches').innerHTML =
        `<div class="cz-lt" id="czLt" role="group" aria-label="Layer to colour">${roles.map(([, l, k]) => `<button type="button" data-k="${k}" aria-pressed="false"><i aria-hidden="true"></i>${l}</button>`).join('')}<span class="cz-ul" aria-hidden="true"></span></div>
<div class="cz-sws" id="czSws"><span class="cz-ring" aria-hidden="true"></span>${stones.map((s) => `<button type="button" class="sw" data-s="${s.n}" style="background-image:url(img/st-${s.k}.webp)" aria-label="${s.n}" aria-pressed="false"></button>`).join('')}</div>
<p class="cz-swn" aria-hidden="true"><span id="czSwn"></span></p>`;
      const lt = $('#czLt'),
        ul = lt.querySelector('.cz-ul'),
        sws = $('#czSws'),
        ring = sws.querySelector('.cz-ring'),
        swn = $('#czSwn');
      const capK = $('#czCk'),
        capN = $('#czCn');
      $('#czHint').textContent = FINE ? 'Drag to turn, click a layer' : 'Swipe to turn, tap a layer';

      /* ---- stone ripple: each layer is filled by a radial gradient whose edge sweeps out from the centre ---- */
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      const glint = (h) => {
        const a = hex(h),
          b = [255, 244, 220];
        return (
          '#' +
          a
            .map((v, i) =>
              Math.round(v + (b[i] - v) * 0.45)
                .toString(16)
                .padStart(2, '0'),
            )
            .join('')
        );
      };
      const shown = {},
        ripT = {};
      const setGrad = (k, from, to, t) => {
        const s = grads[k],
          o = [0, clamp(t, 0, 1), clamp(t + 0.025, 0, 1), clamp(t + 0.09, 0, 1), 1],
          c = [to, to, glint(to), from, from];
        s.forEach((el, i) => {
          el.setAttribute('offset', o[i]);
          el.setAttribute('stop-color', c[i]);
        });
      };
      const ripple = (k, to, delay, anim) => {
        const from = shown[k] || to;
        shown[k] = to;
        if (ripT[k]) {
          ripT[k].kill();
          ripT[k] = null;
        }
        if (!anim || from === to) {
          setGrad(k, to, to, 1);
          return;
        }
        const o = { t: -0.12 };
        setGrad(k, from, to, o.t);
        ripT[k] = gsap.to(o, {
          t: 1,
          duration: 0.8,
          delay,
          ease: 'power1.inOut',
          onUpdate: () => setGrad(k, from, to, o.t),
          onComplete: () => {
            setGrad(k, to, to, 1);
            ripT[k] = null;
          },
        });
      };

      /* ---- pattern swap: old tiers turn away, new ones assemble from the centre (under 0.9s) ---- */
      const swapIn = (artG, pat, anim) => {
        artG.querySelectorAll('.mot.old').forEach((o) => {
          if (window.gsap) gsap.killTweensOf(o.children);
          o.remove();
        });
        const old = artG.querySelector('.mot');
        const nu = document.createElementNS(NS, 'g');
        nu.setAttribute('class', 'mot');
        nu.innerHTML = motif(pat);
        artG.appendChild(nu);
        if (!old) return;
        if (!anim) {
          if (window.gsap) gsap.killTweensOf(old.children);
          old.remove();
          return;
        }
        old.classList.add('old');
        gsap.killTweensOf(old.children);
        gsap.to(old.children, {
          rotation: 32,
          scale: 0.5,
          opacity: 0,
          svgOrigin: '200 200',
          duration: 0.32,
          ease: 'power2.in',
          stagger: { each: F3 / 2, from: 'end' },
          onComplete: () => old.remove(),
        });
        gsap.from(nu.children, {
          rotation: -48,
          scale: 0.22,
          opacity: 0,
          svgOrigin: '200 200',
          duration: 0.56,
          ease: PULL,
          stagger: { each: F3, from: 'end' },
          delay: 0.08,
        });
      };

      /* ---- room plan, drawn to scale; resizes are tweened ---- */
      const geo = (W, L, D) => {
        const long = Math.max(W, L),
          short = Math.min(W, L),
          sc = 340 / long;
        return { rw: W * sc, rl: L * sc, r: (Math.min(D, short) * sc) / 2, tile: 6 * sc };
      };
      const rg = { rw: 0, rl: 0, r: 0, tile: 1 };
      let roomT = null;
      const fRect = [...floor.querySelectorAll('rect')],
        fPat = floor.querySelector('pattern'),
        fImg = fPat.firstElementChild,
        fLines = [...floor.querySelectorAll('.rc line')],
        fShadow = floor.querySelector('.rs'),
        tW = floor.querySelector('.tw'),
        tL = floor.querySelector('.tl');
      const attrs = (el, o) => {
        for (const k in o) el.setAttribute(k, typeof o[k] === 'number' ? +o[k].toFixed(2) : o[k]);
      };
      const applyRoom = () => {
        const rw = Math.max(1, rg.rw),
          rl = Math.max(1, rg.rl),
          r = Math.max(0, rg.r),
          x = (400 - rw) / 2,
          y = (400 - rl) / 2,
          tile = Math.max(2, rg.tile);
        fRect.forEach((el) => attrs(el, { x, y, width: rw, height: rl }));
        attrs(fPat, { x, y, width: tile, height: tile });
        attrs(fImg, { width: tile, height: tile });
        const L4 = [
          [x, 200, 200 - r, 200],
          [200 + r, 200, x + rw, 200],
          [200, y, 200, 200 - r],
          [200, 200 + r, 200, y + rl],
        ];
        fLines.forEach((el, i) => attrs(el, { x1: L4[i][0], y1: L4[i][1], x2: L4[i][2], y2: L4[i][3] }));
        attrs(fShadow, { r: r * 1.06 });
        attrs(tW, { x: 200, y: y - 8 });
        attrs(tL, { x: x - 8, y: 200, transform: `rotate(-90 ${(x - 8).toFixed(2)} 200)` });
        const s = (r / 200).toFixed(4);
        rmed.style.transform = `scale(${s})`;
      };
      const setRoom = (W, L, D, anim) => {
        const g = geo(W, L, D);
        tW.textContent = `${W} ft`;
        tL.textContent = `${L} ft`;
        floor.setAttribute('aria-label', `Room plan, ${W} by ${L} feet, with a ${D} foot medallion`);
        if (g.rw === rg.rw && g.rl === rg.rl && g.r === rg.r) return;
        const busy = roomT && roomT.isActive();
        if (roomT) roomT.kill();
        if (!anim) {
          Object.assign(rg, g);
          applyRoom();
          return;
        }
        roomT = gsap.to(rg, {
          ...g,
          duration: busy ? 0.45 : 0.75,
          ease: busy ? 'power3.out' : PULL,
          onUpdate: applyRoom,
        });
      };

      /* ---- views: the medallion shrinks into its place in the room ---- */
      let vtl = null,
        vBusy = false,
        onScreen = false,
        bandTL = null;
      const vis = (el, on) => {
        if (G) gsap.set(el, { autoAlpha: on ? 1 : 0, scale: 1 });
        else {
          el.style.opacity = on ? 1 : 0;
          el.style.visibility = on ? 'visible' : 'hidden';
        }
      };
      const showView = (v, anim) => {
        const toRoom = v === 'room';
        vm.setAttribute('aria-hidden', toRoom);
        vr.setAttribute('aria-hidden', !toRoom);
        $('#czHint').textContent = toRoom
          ? 'Drawn to scale'
          : FINE
            ? 'Drag to turn, click a layer'
            : 'Swipe to turn, tap a layer';
        if (vtl) {
          vtl.kill();
          vtl = null;
        }
        if (bandTL) toRoom || !onScreen ? bandTL.pause() : bandTL.play();
        if (!anim) {
          vis(vm, !toRoom);
          vis(vr, toRoom);
          if (G) gsap.set(plane, { rotationX: 0, rotationY: 0, scale: 1 });
          vBusy = false;
          return;
        }
        const k = Math.max(0.05, rg.r / 200);
        vBusy = true;
        if (toRoom)
          vtl = gsap
            .timeline({
              onComplete: () => {
                gsap.set(vm, { scale: 1 });
                vBusy = false;
              },
            })
            .to(vm, { scale: k, duration: 0.7, ease: 'power3.inOut' }, 0)
            .to(vm, { autoAlpha: 0, duration: 0.25, ease: 'none' }, 0.48)
            .to(vr, { autoAlpha: 1, duration: 0.45, ease: 'none' }, 0.3)
            .fromTo(
              plane,
              { rotationX: 26, rotationY: 0, scale: 1.06, transformPerspective: 1100 },
              { rotationX: 0, scale: 1, duration: 0.85, ease: PULL },
              0.25,
            );
        else {
          if (+gsap.getProperty(vm, 'opacity') < 0.05) gsap.set(vm, { scale: k });
          vtl = gsap
            .timeline({
              onComplete: () => {
                vBusy = false;
              },
            })
            .to(vr, { autoAlpha: 0, duration: 0.3, ease: 'none' }, 0)
            .to(vm, { autoAlpha: 1, duration: 0.3, ease: 'none' }, 0.08)
            .to(vm, { scale: 1, duration: 0.75, ease: PULL }, 0.08);
        }
      };

      /* ---- layer focus: hover or tap a region, or pick a layer tab ---- */
      let active = 'p',
        hoverK = null,
        flashT = 0,
        capKey = '';
      const layerOf = (el) => {
        const m = el && el.closest && el.closest('.cf,.cp,.ca,.cb,.sa');
        if (!m) return null;
        if (m.classList.contains('sa')) return 'a';
        return 'fpab'.split('').find((k) => m.classList.contains('c' + k)) || null;
      };
      const caption = () => {
        const k = hoverK || active,
          n = st[LK[k]],
          key = k + n;
        if (key === capKey) return;
        capKey = key;
        capK.textContent = LN[k];
        capN.textContent = n;
        if (G)
          gsap.fromTo(
            [capK, capN],
            { yPercent: 70, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: F3, overwrite: true },
          );
      };
      const setHL = (k) => {
        if (k === hoverK) return;
        hoverK = k;
        if (k) view.dataset.hl = k;
        else delete view.dataset.hl;
        caption();
      };
      const swName = (n, preview) => {
        if (swn.textContent === n && swn.parentElement.classList.contains('pv') === !!preview) return;
        swn.textContent = n;
        swn.parentElement.classList.toggle('pv', !!preview);
        if (G)
          gsap.fromTo(
            swn,
            { yPercent: 60, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power3.out', overwrite: true },
          );
      };
      const place = (el, x, y, sx, anim, hopIt) => {
        if (!G) {
          el.style.transform = `translate(${x}px,${y}px)` + (sx != null ? ` scaleX(${sx})` : '');
          el.style.opacity = 1;
          return;
        }
        const to = { x, y, opacity: 1 };
        if (sx != null) to.scaleX = sx;
        if (!anim) {
          gsap.set(el, to);
          return;
        }
        gsap.to(el, { ...to, duration: 0.6, ease: PULL, overwrite: 'auto' });
        if (hopIt)
          gsap.fromTo(
            el,
            { scale: 1 },
            {
              keyframes: [
                { scale: 0.78, duration: 0.2, ease: 'power2.in' },
                { scale: 1, duration: 0.5, ease: 'back.out(3)' },
              ],
              overwrite: false,
            },
          );
      };
      let ulKey = '',
        ringKey = '';
      const placeUl = (anim) => {
        const b = lt.querySelector(`button[data-k="${active}"]`);
        if (!b || !b.offsetWidth || (anim && ulKey === active)) return;
        ulKey = active;
        place(ul, b.offsetLeft, b.offsetTop + b.offsetHeight - 7, b.offsetWidth / 100, anim);
      };
      const placeRing = (anim) => {
        const n = st[LK[active]],
          b = sws.querySelector(`.sw[data-s="${n}"]`);
        if (!b || !b.offsetWidth || (anim && ringKey === n)) return;
        ringKey = n;
        const w = b.offsetWidth + 8;
        ring.style.width = ring.style.height = w + 'px';
        place(ring, b.offsetLeft - 4, b.offsetTop - 4, null, anim, anim);
      };
      const selectLayer = (k, anim, flash) => {
        if (!LK[k]) return;
        active = k;
        $$('#czLt button').forEach((b) => {
          const on = b.dataset.k === k;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on);
        });
        sws.setAttribute('aria-label', `${LN[k]} stone`);
        $$('#czSws .sw').forEach((s) => {
          const on = s.dataset.s === st[LK[k]];
          s.classList.toggle('on', on);
          s.setAttribute('aria-pressed', on);
          s.setAttribute('aria-label', `${LN[k]}: ${s.dataset.s}`);
        });
        placeUl(anim);
        placeRing(anim);
        swName(st[LK[k]]);
        caption();
        if (flash) {
          setHL(k);
          clearTimeout(flashT);
          flashT = setTimeout(
            () => {
              if (hoverK === k) setHL(null);
            },
            FINE ? 900 : 1400,
          );
        }
      };

      /* ---- render ---- */
      const num = (id, d) => {
        const v = parseFloat($(id).value);
        return isFinite(v) && v > 0 ? v : d;
      };
      let inspName = '',
        shownPat = null,
        shownView = null;
      const setStat = (id, v, dec) => {
        const el = $(id);
        if (!G) {
          el.textContent = v.toFixed(dec);
          return;
        }
        const o = { v: parseFloat(el.textContent) || 0 };
        gsap.to(o, {
          v,
          duration: 0.8,
          ease: 'power2.out',
          overwrite: true,
          onUpdate: () => (el.textContent = o.v.toFixed(dec)),
        });
      };
      const summary = (W, L, D) =>
        `Hello IQRA Marble Art, I'd like a quote for this medallion.\nPattern: ${st.pat}\nStones: field ${st.field}, primary ${st.primary}, accent ${st.accent}, border ${st.border}\nRoom: ${W} × ${L} ft\nMedallion: ${D} ft diameter${inspName ? '\nI have an inspiration photo to share.' : ''}`;
      const fitEl = $('#fit');
      const render = (animate = true) => {
        const A = G && animate,
          first = shownView === null;
        const W = num('#rw', 12),
          L = num('#rl', 16),
          D = num('#md', 6),
          short = Math.min(W, L),
          long = Math.max(W, L),
          Dc = Math.min(D, short);
        let n = 0;
        roles.forEach(([key, , k]) => {
          const c = stone(st[key]).c;
          if (shown[k] !== c) {
            ripple(k, c, n * F3 * 2, A && !!shown[k]);
            n++;
          }
        });
        if (shownPat !== st.pat) {
          swapIn(artM, st.pat, A && st.view === 'med' && shownView === 'med');
          swapIn(artR, st.pat, A && st.view === 'room' && shownView === 'room');
          rotBox.querySelector('svg').setAttribute('aria-label', `${st.pat} medallion preview`);
          $$('#pchips button').forEach((b) => b.classList.toggle('on', b.dataset.p === st.pat));
          hop($('#pchips'), $(`#pchips button[data-p="${st.pat}"]`), !A);
          shownPat = st.pat;
        }
        setRoom(W, L, D, A && st.view === 'room' && shownView === 'room');
        if (shownView !== st.view) {
          showView(st.view, A && !first);
          $$('#vtabs button').forEach((b) => {
            const on = b.dataset.v === st.view;
            b.classList.toggle('on', on);
            b.setAttribute('aria-selected', on);
          });
          hop($('#vtabs'), $(`#vtabs button[data-v="${st.view}"]`), !A);
          shownView = st.view;
        }
        setStat('#sArea', Math.PI * (Dc / 2) ** 2, 0);
        setStat('#sSide', (short - Dc) / 2, 1);
        setStat('#sEnd', (long - Dc) / 2, 1);
        const ratio = D / short,
          ideal = Math.round(short * 0.55 * 2) / 2;
        const fit =
          D > short
            ? `The medallion is wider than the room. Try about ${ideal} ft.`
            : ratio > 0.8
              ? `A little tight at the sides. About ${ideal} ft gives it room to breathe.`
              : ratio < 0.3
                ? `Could be bolder. In a ${short} ft room, about ${ideal} ft reads as a centrepiece.`
                : `Good proportion for a ${W} × ${L} ft room.`;
        if (fitEl.textContent !== fit) {
          fitEl.textContent = fit;
          fitEl.classList.toggle('warn', D > short || ratio > 0.8);
          if (A)
            gsap.fromTo(
              fitEl,
              { opacity: 0, y: 6 },
              { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: true },
            );
        }
        $$('#czLt button i').forEach((i) => {
          i.style.backgroundImage = `url(img/st-${stone(st[LK[i.parentElement.dataset.k]]).k}.webp)`;
        });
        selectLayer(active, A, false);
        $$('#presets button').forEach((b) => {
          const p = presets[b.dataset.i].s;
          b.classList.toggle(
            'on',
            p[0] === st.field && p[1] === st.primary && p[2] === st.accent && p[3] === st.border,
          );
        });
        $('#undo').disabled = !hist.length;
        $('#wa').href = 'https://wa.me/923335573526?text=' + encodeURIComponent(summary(W, L, D));
        try {
          localStorage.setItem('iqra-cz', JSON.stringify(st));
        } catch (e) {}
      };
      const change = (fn) => {
        const before = JSON.stringify(st);
        fn();
        if (JSON.stringify(st) === before) return;
        hist.push(before);
        if (hist.length > 40) hist.shift();
        render();
      };

      /* ---- controls ---- */
      $('#pchips').addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (b && b.dataset.p !== st.pat) change(() => (st.pat = b.dataset.p));
      });
      $('#vtabs').addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (b && b.dataset.v !== st.view) {
          st.view = b.dataset.v;
          render();
        }
      });
      lt.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (b) selectLayer(b.dataset.k, true, true);
      });
      sws.addEventListener('click', (e) => {
        const b = e.target.closest('.sw');
        if (!b) return;
        if (G)
          gsap.fromTo(
            b,
            { scale: 0.84 },
            { scale: 1, duration: 0.55, ease: 'back.out(3)', overwrite: true },
          );
        change(() => (st[LK[active]] = b.dataset.s));
      });
      if (G) {
        sws.addEventListener('pointerdown', (e) => {
          const b = e.target.closest('.sw');
          if (b) gsap.to(b, { scale: 0.84, duration: 0.14, ease: 'power2.out', overwrite: true });
        });
        ['pointercancel', 'pointerout'].forEach((ev) =>
          sws.addEventListener(ev, (e) => {
            const b = e.target.closest('.sw');
            if (b && +gsap.getProperty(b, 'scale') < 1)
              gsap.to(b, { scale: 1, duration: 0.4, ease: 'back.out(3)', overwrite: true });
          }),
        );
      }
      if (FINE) {
        lt.addEventListener('pointerover', (e) => {
          const b = e.target.closest('button');
          if (b) setHL(b.dataset.k);
        });
        lt.addEventListener('pointerleave', () => setHL(null));
        sws.addEventListener('pointerover', (e) => {
          const b = e.target.closest('.sw');
          setHL(active);
          if (b) swName(b.dataset.s, b.dataset.s !== st[LK[active]]);
        });
        sws.addEventListener('pointerleave', () => {
          setHL(null);
          swName(st[LK[active]]);
        });
      }
      $('#presets').addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (G)
          gsap.fromTo(
            b.querySelectorAll('.dots i'),
            { scale: 0.55 },
            { scale: 1, duration: 0.6, ease: PULL, stagger: F3, overwrite: true },
          );
        change(() => {
          [st.field, st.primary, st.accent, st.border] = presets[b.dataset.i].s;
        });
      });
      $('#shuffle').addEventListener('click', (e) => {
        const sv = e.currentTarget.firstElementChild;
        change(() => {
          const pick = () => stones[Math.floor(Math.random() * stones.length)].n;
          st.field = ['Thassos', 'Botticino', 'Nero Marquina'][Math.floor(Math.random() * 3)];
          do {
            st.primary = pick();
          } while (st.primary === st.field);
          st.accent = pick();
          st.border = pick();
        });
        if (G) gsap.fromTo(sv, { rotation: 0 }, { rotation: 360, duration: 0.8, ease: PULL });
      });
      $('#undo').addEventListener('click', (e) => {
        if (!hist.length) return;
        const v = st.view;
        st = { ...JSON.parse(hist.pop()), view: v };
        if (G)
          gsap.fromTo(
            e.currentTarget.firstElementChild,
            { rotation: 0 },
            { rotation: -360, duration: 0.8, ease: PULL },
          );
        render();
      });
      const dimInput = () => {
        if (st.view !== 'room') st.view = 'room';
        render();
      };
      ['#rw', '#rl', '#md'].forEach((id) => $(id).addEventListener('input', dimInput));

      /* steppers: tap to step, hold to repeat */
      $$('.cz-sb').forEach((b) => {
        const inp = document.getElementById(b.dataset.for),
          dir = +b.dataset.d;
        let t1 = 0,
          t2 = 0;
        const step = () => {
          const s = parseFloat(inp.step) || 1,
            min = +inp.min,
            max = +inp.max;
          let v = parseFloat(inp.value);
          if (!isFinite(v)) v = parseFloat(inp.defaultValue);
          const nv = clamp(Math.round((v + dir * s) / s) * s, min, max);
          if (G)
            gsap.fromTo(
              b.querySelectorAll('i'),
              { scale: 0.55 },
              { scale: 1, duration: 0.45, ease: 'back.out(3)', overwrite: true },
            );
          if (nv === v && String(nv) === inp.value) return;
          inp.value = String(nv);
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        };
        const stop = () => {
          clearTimeout(t1);
          clearInterval(t2);
        };
        b.addEventListener('pointerdown', (e) => {
          if (e.button) return;
          step();
          stop();
          t1 = setTimeout(() => {
            t2 = setInterval(step, 90);
          }, 450);
        });
        ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((ev) =>
          b.addEventListener(ev, stop),
        );
        b.addEventListener('click', (e) => {
          if (e.detail === 0) step();
        });
        b.addEventListener('contextmenu', (e) => e.preventDefault());
      });

      /* inspiration photo: pick or drop */
      const dropL = $('#dropL');
      let inspURL = '';
      const clearInsp = () => {
        $('#insp').value = '';
        inspName = '';
        dropL.querySelector('img')?.remove();
        if (inspURL) URL.revokeObjectURL(inspURL);
        inspURL = '';
        $('#inspTx').textContent = 'Add an inspiration photo';
        dropL.classList.remove('x-on');
      };
      const takeFile = (f) => {
        if (!f || (f.type && !/^image\//.test(f.type))) return;
        inspName = f.name;
        dropL.querySelector('img')?.remove();
        if (inspURL) URL.revokeObjectURL(inspURL);
        const im = document.createElement('img');
        im.src = inspURL = URL.createObjectURL(f);
        im.alt = 'Your inspiration photo';
        dropL.insertBefore(im, $('#inspTx'));
        $('#inspTx').textContent = 'Photo added. Tap × to remove, and attach it in WhatsApp.';
        dropL.classList.add('x-on');
        if (G) gsap.from(im, { scale: 0.4, rotation: -10, opacity: 0, duration: 0.7, ease: PULL });
        render();
      };
      $('#insp').addEventListener('change', (e) => takeFile(e.target.files[0]));
      dropL.addEventListener('click', (e) => {
        if (dropL.classList.contains('x-on')) {
          e.preventDefault();
          clearInsp();
          render();
        }
      });
      ['dragenter', 'dragover'].forEach((ev) =>
        dropL.addEventListener(ev, (e) => {
          e.preventDefault();
          dropL.classList.add('cz-over');
        }),
      );
      ['dragleave', 'dragend'].forEach((ev) =>
        dropL.addEventListener(ev, (e) => {
          if (!dropL.contains(e.relatedTarget)) dropL.classList.remove('cz-over');
        }),
      );
      dropL.addEventListener('drop', (e) => {
        e.preventDefault();
        dropL.classList.remove('cz-over');
        const f = e.dataTransfer && e.dataTransfer.files[0];
        if (f) takeFile(f);
      });
      $('#copy').addEventListener('click', async (e) => {
        const b = e.currentTarget;
        try {
          await navigator.clipboard.writeText(summary(num('#rw', 12), num('#rl', 16), num('#md', 6)));
          b.style.borderColor = 'var(--gold)';
          b.setAttribute('aria-label', 'Design copied');
          const t = b.firstElementChild;
          const old = t.innerHTML;
          t.textContent = 'Copied ✓';
          if (G) gsap.from(t, { yPercent: 60, opacity: 0, duration: 0.4, ease: 'power3.out' });
          setTimeout(() => {
            t.innerHTML = old;
            b.style.borderColor = '';
            b.removeAttribute('aria-label');
          }, 1800);
        } catch (err) {
          b.style.borderColor = '#b33';
        }
      });

      /* ---- the preview itself: hover a region, tap to pick its layer, drag to turn (with inertia) ---- */
      let rot = 0,
        drag = null,
        spinT = null;
      const setRot = () => {
        const t = `rotate(${rot.toFixed(2)}deg)`;
        rotEls.forEach((el) => (el.style.transform = t));
      };
      if (FINE) {
        view.addEventListener('pointermove', (e) => {
          if (!drag) setHL(layerOf(e.target));
        });
        view.addEventListener('pointerleave', () => {
          if (!drag) setHL(null);
        });
      }
      vm.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const r = rotBox.getBoundingClientRect();
        drag = {
          id: e.pointerId,
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
          x0: e.clientX,
          y0: e.clientY,
          moved: false,
          hit: layerOf(e.target),
          t: performance.now(),
          v: 0,
        };
        drag.a = (Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * 180) / Math.PI;
        if (spinT) {
          spinT.kill();
          spinT = null;
        }
      });
      vm.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved) {
          if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
          drag.moved = true;
          vm.classList.add('cz-drag');
          setHL(null);
          try {
            vm.setPointerCapture(e.pointerId);
          } catch (err) {}
        }
        const a = (Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * 180) / Math.PI,
          now = performance.now(),
          dt = Math.max(1, now - drag.t);
        let d = a - drag.a;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        if (Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) < 24) d = 0; // too close to the centre to read an angle
        rot += d;
        drag.a = a;
        drag.v = drag.v * 0.5 + (d / dt) * 0.5;
        drag.t = now;
        setRot();
      });
      const endDrag = (e, cancelled) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        vm.classList.remove('cz-drag');
        if (!d.moved) {
          if (!cancelled && d.hit) selectLayer(d.hit, true, true);
          return;
        }
        const v = performance.now() - d.t > 90 ? 0 : d.v;
        if (G && Math.abs(v) > 0.03) {
          const o = { r: rot };
          spinT = gsap.to(o, {
            r: rot + clamp(v * 520, -540, 540),
            duration: clamp(Math.abs(v) * 1.6, 0.9, 2.2),
            ease: 'power3.out',
            onUpdate: () => {
              rot = o.r;
              setRot();
            },
          });
        }
      };
      vm.addEventListener('pointerup', (e) => endDrag(e, false));
      vm.addEventListener('pointercancel', (e) => endDrag(e, true));
      vm.addEventListener('dragstart', (e) => e.preventDefault());

      if (G) {
        // polish light: a glint that leans toward the pointer, and a slow sweep across the stone
        const glintEl = $('#czGlint'),
          gx = gsap.quickTo(glintEl, 'x', { duration: 0.9, ease: 'power3' }),
          gy = gsap.quickTo(glintEl, 'y', { duration: 0.9, ease: 'power3' });
        if (FINE) {
          vm.addEventListener('pointermove', (e) => {
            const r = vm.getBoundingClientRect();
            gx((e.clientX - r.left - r.width * 0.34) * 0.3);
            gy((e.clientY - r.top - r.height * 0.28) * 0.3);
          });
          vm.addEventListener('pointerleave', () => {
            gx(0);
            gy(0);
          });
          // room: gentle perspective parallax
          gsap.set(plane, { transformPerspective: 1100 });
          const px = gsap.quickTo(plane, 'rotationY', { duration: 0.9, ease: 'power3' }),
            py = gsap.quickTo(plane, 'rotationX', { duration: 0.9, ease: 'power3' });
          vr.addEventListener('pointermove', (e) => {
            if (vBusy || st.view !== 'room') return;
            const r = vr.getBoundingClientRect();
            px(((e.clientX - r.left) / r.width - 0.5) * 12);
            py(-((e.clientY - r.top) / r.height - 0.5) * 10);
          });
          vr.addEventListener('pointerleave', () => {
            if (!vBusy) {
              px(0);
              py(0);
            }
          });
        }
        if (!LITE)
          bandTL = gsap
            .timeline({ repeat: -1, repeatDelay: 5, paused: true, delay: 1.5 })
            .fromTo('#czBand', { xPercent: -100 }, { xPercent: 100, duration: 2.6, ease: 'power2.inOut' });
        ScrollTrigger.create({
          trigger: sws,
          start: 'top 92%',
          once: true,
          onEnter: () =>
            gsap.from('#czSws .sw', {
              scale: 0.4,
              opacity: 0,
              duration: 0.6,
              ease: PULL,
              stagger: F3,
              delay: 0.25,
            }),
        });
      }
      // pause ambient motion off screen
      new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        $('#customizer').classList.toggle('cz-off', !onScreen);
        if (bandTL) onScreen && st.view === 'med' ? bandTL.play() : bandTL.pause();
      }).observe($('#customizer'));
      // keep layer underline and stone ring aligned when the panel reflows
      if (window.ResizeObserver)
        new ResizeObserver(() => {
          placeUl(false);
          placeRing(false);
        }).observe(sws);

      render(false);
      // first view: the blank slab scrolls in, then the pattern assembles from the centre while you watch
      if (G) {
        gsap.set(artM.querySelectorAll('.mot > .t'), { opacity: 0 });
        ScrollTrigger.create({
          trigger: view,
          start: 'top 72%',
          end: 'max',
          once: true,
          onEnter: () => {
            const t = artM.querySelectorAll('.mot:not(.old) > .t');
            gsap.fromTo(
              t,
              { rotation: -70, scale: 0.15, opacity: 0, svgOrigin: '200 200' },
              {
                rotation: 0,
                scale: 1,
                opacity: 1,
                svgOrigin: '200 200',
                duration: 1,
                ease: PULL,
                stagger: { each: F3 * 2, from: 'end' },
                overwrite: true,
              },
            );
          },
        });
      }
