/* HK CHAT v15 — görsel efektler: hareketli arka planlar, 3D geçişler, dokunuş dalgası, kutlamalar, animasyon ayarı */
'use strict';
window.hkFx = (() => {
  const H = window.HK; const { S, sb, $, $$, h, esc, I } = H;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const lvl = () => S.prefs.anim || (RM.matches ? 'low' : 'full');
  const off = () => lvl() === 'off'; const full = () => lvl() === 'full';
  const isTouch = () => matchMedia('(pointer:coarse)').matches;
  const rgb = v => (getComputedStyle(H.D().body).getPropertyValue(v).trim() || '59 130 246').split(/\s+/).map(Number);
  const now = () => performance.now();

  /* ===================== ANİMASYON SEVİYESİ + TEMA GEÇİŞİ ===================== */
  let wasLight = null;
  H.on('theme', d => {
    const L = lvl(); d.body.classList.toggle('anim-low', L === 'low'); d.body.classList.toggle('anim-off', L === 'off'); d.body.classList.toggle('anim-full', L === 'full');
    if (d !== document) return;
    const light = d.body.classList.contains('light');
    if (wasLight !== null && wasLight !== light && !off()) dayNight(light);
    wasLight = light; applyWall();
  });
  function dayNight(light) {
    const el = h(`<div class="daynight ${light ? 'to-light' : 'to-dark'}"><div class="dnsky"></div><div class="dnorb"></div>${light ? '' : '<div class="dnstars"></div>'}</div>`);
    H.appEl.appendChild(el); setTimeout(() => el.remove(), 1600);
  }

  /* ===================== HAREKETLİ ARKA PLANLAR ===================== */
  const ANIM = [['waves', 'Okyanus dalgaları'], ['clouds', 'Bulutlar'], ['particles', 'Parçacıklar'], ['flow', 'Gradyan akışı'], ['season', 'Mevsim teması'], ['stars', 'Yıldızlar'], ['aurora2', 'Canlı aurora']];
  const STATIC = [['none', 'Düz'], ['aurora', 'Aurora'], ['dots', 'Noktalar'], ['sunset', 'Gün batımı'], ['ocean', 'Okyanus'], ['forest', 'Orman'], ['grid', 'Kareli']];
  const isAnim = k => ANIM.some(a => a[0] === k);
  const wallList = () => [...ANIM.map(([k, n]) => [k, '✦ ' + n]), ...STATIC];
  let WF = null; // { cv, ctx, kind, raf, ro, parts, t0 }
  function effWall() { const c = S.cur; const cw = c && (S.prefs.chatTheme || {})[c]?.wall; return cw || (S.prefs.wallImg ? 'img' : (S.prefs.wall || 'aurora')); }
  function applyWall() {
    const msgs = $('#msgs'); const k = effWall();
    const cw = S.cur && (S.prefs.chatTheme || {})[S.cur]?.wall;
    if (msgs) {
      if (isAnim(k)) msgs.style.background = 'transparent';
      else if (cw && WALLS[cw] !== undefined) msgs.style.background = (WALLS[cw] === 'none' ? 'none' : WALLS[cw]);
      else msgs.style.background = '';
    }
    if (!msgs || !isAnim(k)) { stopWall(); return; }
    if (WF && WF.kind === k && WF.msgs === msgs && WF.cv.isConnected) return;
    stopWall(); startWall(msgs, k);
  }
  function stopWall() { if (!WF) return; cancelAnimationFrame(WF.raf); WF.ro?.disconnect(); WF.cv.remove(); WF.msgs?.removeEventListener('pointerdown', WF.tap); WF = null; }
  function startWall(msgs, kind) {
    const pane = msgs.parentElement; const cv = H.D().createElement('canvas'); cv.className = 'wallfx'; pane.insertBefore(cv, msgs);
    const ctx = cv.getContext('2d'); WF = { cv, ctx, kind, msgs, parts: [], t0: now(), last: 0, burst: [] };
    const fit = () => { const dpr = Math.min(1.5, devicePixelRatio || 1); cv.style.top = msgs.offsetTop + 'px'; cv.style.height = msgs.offsetHeight + 'px'; cv.width = Math.max(1, msgs.offsetWidth * dpr); cv.height = Math.max(1, msgs.offsetHeight * dpr); WF.dpr = dpr; WF.w = cv.width; WF.h = cv.height; seed(); };
    WF.ro = new ResizeObserver(fit); WF.ro.observe(msgs); fit();
    WF.tap = e => { if (kind !== 'particles' || off()) return; const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * WF.dpr, y = (e.clientY - r.top) * WF.dpr; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, sp = (1 + Math.random() * 4) * WF.dpr; WF.burst.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1 }); } };
    msgs.addEventListener('pointerdown', WF.tap);
    const loop = t => {
      if (!WF || WF.cv !== cv) return; if (!cv.isConnected) return stopWall(); WF.raf = requestAnimationFrame(loop);
      if (H.D().hidden) return; const fps = off() ? 0 : lvl() === 'low' ? 14 : 40;
      if (fps === 0 && WF.drawn) return; if (fps && t - WF.last < 1000 / fps) return; WF.last = t; WF.drawn = true;
      try { DRAW[kind]((t - WF.t0) / 1000); } catch (e) { console.error(e); stopWall(); }
    };
    WF.raf = requestAnimationFrame(loop);
  }
  function seed() {
    const { w, h: hh, kind } = WF; const n = kind === 'particles' ? Math.round(w * hh / 26000) + 20 : kind === 'stars' ? Math.round(w * hh / 9000) + 40 : kind === 'season' ? 46 : 0;
    WF.parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * hh, r: Math.random(), vx: (Math.random() - .5), vy: Math.random(), p: Math.random() * 6.28 }));
  }
  const light = () => H.D().body.classList.contains('light');
  const DRAW = {
    waves(t) {
      const { ctx, w, h: hh } = WF; const [r, g, b] = rgb('--accrgb'); const lg = light();
      const gr = ctx.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, lg ? '#e8f4ff' : '#04142a'); gr.addColorStop(1, lg ? '#bfe0ff' : '#062a4a'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, hh);
      for (let k = 0; k < 4; k++) {
        const base = hh * (.45 + k * .14), amp = hh * (.03 + k * .012), sp = .35 + k * .18, len = w / (1.2 + k * .4);
        ctx.beginPath(); ctx.moveTo(0, hh);
        for (let x = 0; x <= w + 10; x += 12) ctx.lineTo(x, base + Math.sin(x / len * 6.28 + t * sp + k) * amp + Math.sin(x / len * 2.1 - t * sp * .7) * amp * .5);
        ctx.lineTo(w, hh); ctx.closePath(); ctx.fillStyle = `rgba(${r},${g},${b},${lg ? .10 + k * .05 : .10 + k * .07})`; ctx.fill();
      }
    },
    clouds(t) {
      const { ctx, w, h: hh } = WF; const hr = new Date().getHours(); const night = hr < 6 || hr >= 20, eve = hr >= 17 && hr < 20, morn = hr >= 6 && hr < 9;
      const sky = night ? ['#020617', '#0b1a3a'] : eve ? ['#3b1d5e', '#f59e5b'] : morn ? ['#7dd3fc', '#fde2b8'] : ['#4ea8ff', '#cdeaff'];
      const gr = ctx.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, hh);
      if (night) { ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % (hh * .6); ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(t + i)); ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1; }
      const sunX = w * .8, sunY = hh * .18; const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, hh * .16); sg.addColorStop(0, night ? 'rgba(240,240,255,.95)' : 'rgba(255,250,220,.95)'); sg.addColorStop(.3, night ? 'rgba(200,210,255,.35)' : 'rgba(255,230,150,.5)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, w, hh * .5);
      for (let i = 0; i < 7; i++) {
        const sp = 8 + i * 3, cw = w * (.25 + (i % 3) * .1); const x = ((t * sp * WF.dpr + i * w / 3.3) % (w + cw * 2)) - cw, y = hh * (.12 + (i * .13) % .7);
        ctx.fillStyle = night ? 'rgba(160,170,200,.12)' : 'rgba(255,255,255,.75)';
        for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.ellipse(x + j * cw * .18, y + Math.sin(j * 1.7) * cw * .05, cw * .2, cw * .11, 0, 0, 6.28); ctx.fill(); }
      }
    },
    particles(t) {
      const { ctx, w, h: hh, parts, dpr } = WF; const [r, g, b] = rgb('--accrgb'); const lg = light();
      ctx.fillStyle = lg ? '#f2f6fc' : '#050913'; ctx.fillRect(0, 0, w, hh);
      for (const p of parts) { p.x += p.vx * .35 * dpr; p.y += (p.vy - .5) * .35 * dpr; if (p.x < 0) p.x += w; if (p.x > w) p.x -= w; if (p.y < 0) p.y += hh; if (p.y > hh) p.y -= hh; }
      ctx.lineWidth = dpr * .7;
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) { const a = parts[i], c = parts[j]; const d = Math.hypot(a.x - c.x, a.y - c.y); const L = 120 * dpr; if (d < L) { ctx.strokeStyle = `rgba(${r},${g},${b},${(1 - d / L) * .35})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke(); } }
      for (const p of parts) { ctx.fillStyle = `rgba(${r},${g},${b},${.5 + p.r * .5})`; ctx.beginPath(); ctx.arc(p.x, p.y, (1.2 + p.r * 2) * dpr, 0, 6.28); ctx.fill(); }
      WF.burst = WF.burst.filter(q => q.l > 0); for (const q of WF.burst) { q.x += q.vx; q.y += q.vy; q.vx *= .95; q.vy *= .95; q.l -= .02; ctx.fillStyle = `rgba(${Math.min(255, r + 80)},${Math.min(255, g + 80)},255,${q.l})`; ctx.beginPath(); ctx.arc(q.x, q.y, 2.2 * dpr * q.l + .5, 0, 6.28); ctx.fill(); }
    },
    flow(t) {
      const { ctx, w, h: hh } = WF; const A = rgb('--accrgb'), B = rgb('--acc2rgb'); const lg = light();
      ctx.fillStyle = lg ? '#eef3fa' : '#060b17'; ctx.fillRect(0, 0, w, hh);
      const blobs = [[A, .3, .3, .7], [B, .7, .6, .9], [[168, 85, 247], .5, .9, .5], [[236, 72, 153], .2, .8, .6]];
      ctx.globalCompositeOperation = lg ? 'multiply' : 'screen';
      blobs.forEach(([c, x, y, s], i) => { const cx = w * (x + .2 * Math.sin(t * .2 + i * 1.7)), cy = hh * (y + .15 * Math.cos(t * .17 + i)); const R = Math.max(w, hh) * .55 * s; const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${lg ? .22 : .38})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh); });
      ctx.globalCompositeOperation = 'source-over';
    },
    season(t) {
      const { ctx, w, h: hh, parts, dpr } = WF; const mo = new Date().getMonth(); const lg = light();
      const S_ = mo >= 8 && mo <= 10 ? 'fall' : (mo === 11 || mo <= 1) ? 'winter' : mo <= 4 ? 'spring' : 'summer';
      const bg = { fall: ['#1c0f05', '#3d1f0a'], winter: ['#0a1428', '#1b2f52'], spring: ['#1a0d1f', '#2d1636'], summer: ['#071a14', '#0f3326'] }[S_];
      const gr = ctx.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, lg ? '#f7f9fc' : bg[0]); gr.addColorStop(1, lg ? '#e6eef8' : bg[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, hh);
      for (const p of parts) {
        const sz = (S_ === 'winter' ? 2 + p.r * 3 : 5 + p.r * 7) * dpr; const fall = (S_ === 'summer' ? -.2 : .5 + p.r) * dpr;
        p.y += fall; p.x += Math.sin(t + p.p) * .6 * dpr; p.p += .01; if (p.y > hh + 20) { p.y = -20; p.x = Math.random() * w; } if (p.y < -20) { p.y = hh + 20; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * (p.r - .5) * 2 + p.p);
        if (S_ === 'winter') { ctx.fillStyle = `rgba(255,255,255,${lg ? .9 : .8})`; if (lg) { ctx.fillStyle = 'rgba(150,180,220,.8)'; } ctx.beginPath(); ctx.arc(0, 0, sz, 0, 6.28); ctx.fill(); }
        else if (S_ === 'fall') { ctx.fillStyle = ['#e76f16', '#c2410c', '#f59e0b', '#b45309'][Math.floor(p.r * 4)]; ctx.beginPath(); ctx.ellipse(0, 0, sz, sz * .55, 0, 0, 6.28); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.lineTo(sz, 0); ctx.stroke(); }
        else if (S_ === 'spring') { ctx.fillStyle = ['#f9a8d4', '#fbcfe8', '#f472b6'][Math.floor(p.r * 3)]; for (let k = 0; k < 2; k++) { ctx.rotate(1.57); ctx.beginPath(); ctx.ellipse(0, sz * .3, sz * .45, sz * .75, 0, 0, 6.28); ctx.fill(); } }
        else { const a = .3 + .7 * Math.abs(Math.sin(t * 2 + p.p * 3)); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, sz); g.addColorStop(0, `rgba(253,230,138,${a})`); g.addColorStop(1, 'rgba(253,230,138,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sz, 0, 6.28); ctx.fill(); }
        ctx.restore();
      }
    },
    stars(t) {
      const { ctx, w, h: hh, parts, dpr } = WF; const lg = light();
      const gr = ctx.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, lg ? '#dfe8f7' : '#01030a'); gr.addColorStop(1, lg ? '#f4f7fc' : '#0b1530'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, hh);
      for (const p of parts) { const a = .25 + .75 * Math.abs(Math.sin(t * (0.6 + p.r) + p.p)); ctx.fillStyle = lg ? `rgba(60,80,130,${a * .6})` : `rgba(255,255,255,${a})`; const s = (p.r * 1.6 + .5) * dpr; ctx.fillRect(p.x, p.y, s, s); }
      const cyc = t % 7; if (cyc < 1.1) { const k = Math.floor(t / 7); const sx = ((k * 373) % 100) / 100 * w, sy = ((k * 191) % 40) / 100 * hh; const x = sx + cyc * w * .35, y = sy + cyc * hh * .22; const g = ctx.createLinearGradient(x, y, x - 120 * dpr, y - 75 * dpr); g.addColorStop(0, lg ? 'rgba(60,80,140,.8)' : 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 120 * dpr, y - 75 * dpr); ctx.stroke(); }
    },
    aurora2(t) {
      const { ctx, w, h: hh } = WF; const A = rgb('--accrgb'), B = rgb('--acc2rgb'); const lg = light();
      ctx.fillStyle = lg ? '#eef3fa' : '#030712'; ctx.fillRect(0, 0, w, hh);
      ctx.globalCompositeOperation = lg ? 'multiply' : 'lighter';
      const cols = [[52, 211, 153], A, B, [167, 139, 250]];
      cols.forEach((c, k) => {
        ctx.beginPath(); const yb = hh * (.18 + k * .1);
        for (let x = 0; x <= w; x += 16) { const y = yb + Math.sin(x / w * 5 + t * .4 + k * 1.3) * hh * .06 + Math.sin(x / w * 11 - t * .25) * hh * .02; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.lineTo(w, yb + hh * .45); ctx.lineTo(0, yb + hh * .45); ctx.closePath();
        const g = ctx.createLinearGradient(0, yb - hh * .05, 0, yb + hh * .45); g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`); g.addColorStop(.15, `rgba(${c[0]},${c[1]},${c[2]},${lg ? .16 : .28})`); g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`); ctx.fillStyle = g; ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }
  };
  function previewWalls(root) {
    $$('[data-w]', root).forEach(el => { const k = el.dataset.w; if (isAnim(k)) el.classList.add('wanim', 'wp-' + k); else if (k && WALLS[k] !== undefined) el.style.background = (WALLS[k] === 'none' ? 'var(--bg)' : WALLS[k] + ',var(--bg)'); else if (!k) el.style.background = 'var(--panel2)'; });
  }
  H.on('open', () => { const p = $('#pane'); if (p && !off()) { p.classList.remove('penter'); void p.offsetWidth; p.classList.add('penter'); setTimeout(() => p.classList.remove('penter'), 600); } applyWall(); });
  // ana sayfaya ya da sohbet dışına çıkınca durdur
  setInterval(() => { if (WF && !WF.cv.isConnected) stopWall(); }, 2000);

  /* ===================== AYARLAR (tema penceresi) ===================== */
  H.on('themeSheet', (b) => {
    const cur = lvl(); const wk = S.prefs.wallImg ? '' : (S.prefs.wall || 'aurora');
    const box = h(`<div><div class="sec">Hareketli arka planlar</div><div class="grid">${ANIM.map(([k, n]) => `<div class="gi wsel ${wk === k ? 'on' : ''}" data-aw="${k}"><span>${n}</span></div>`).join('')}</div>
      <div class="sec">Animasyonlar</div><div class="seg" data-an><button data-a="full" class="${cur === 'full' ? 'on' : ''}">Tam</button><button data-a="low" class="${cur === 'low' ? 'on' : ''}">Az</button><button data-a="off" class="${cur === 'off' ? 'on' : ''}">Kapalı</button></div>
      <div style="font-size:12px;color:var(--ink3);margin-top:4px">Eski telefonlarda pil ve akıcılık için "Az" ya da "Kapalı" seç. Telefonda "Hareketi azalt" açıksa uygulama kendiliğinden "Az"da başlar.</div>
      ${isTouch() ? `<label class="chk"><input type="checkbox" data-tilt ${S.prefs.tilt ? 'checked' : ''}>Telefonu eğince derinlik efekti (paralaks)</label>` : ''}</div>`);
    const sec = [...b.querySelectorAll('.sec')].find(x => x.textContent === 'Diğer'); (sec || b.lastChild).before(box);
    $$('[data-aw]', box).forEach(el => { el.classList.add('wanim', 'wp-' + el.dataset.aw); el.onclick = () => { S.prefs.wall = el.dataset.aw; delete S.prefs.wallImg; H.savePrefs(); $$('.wsel,[data-w]', b).forEach(x => { x.classList.remove('on'); if (x.dataset.w) x.style.outline = 'none'; }); el.classList.add('on'); }; });
    $$('[data-w]', b).forEach(x => x.addEventListener('click', () => $$('[data-aw]', box).forEach(y => y.classList.remove('on'))));
    $$('[data-a]', box).forEach(x => x.onclick = () => { S.prefs.anim = x.dataset.a; H.savePrefs(); $$('[data-a]', box).forEach(y => y.classList.toggle('on', y === x)); });
    box.querySelector('[data-tilt]')?.addEventListener('change', async e => { S.prefs.tilt = e.target.checked; H.savePrefs(); if (e.target.checked) await askTilt(); });
  });

  /* ===================== DOKUNUŞ DALGASI ===================== */
  function ripple(e) {
    if (off() || e.button > 0) return;
    const t = e.target.closest?.('button,.row,.opt,.ib,.btn,.hq button,.gi'); if (!t || t.disabled || t.closest('#msgs .b,.reel,.vfxc,.hkeys,.rpad,.card3d,#call')) return;
    const doc = t.ownerDocument; const r = t.getBoundingClientRect(); if (r.width < 8 || r.width > 900) return;
    const cs = getComputedStyle(t); const box = doc.createElement('div'); box.className = 'rpl';
    Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: cs.borderRadius });
    const s = doc.createElement('i'); const d = Math.max(r.width, r.height) * 2.2; Object.assign(s.style, { width: d + 'px', height: d + 'px', left: (e.clientX - r.left - d / 2) + 'px', top: (e.clientY - r.top - d / 2) + 'px' });
    box.appendChild(s); doc.body.appendChild(box); setTimeout(() => box.remove(), 650);
    if (e.pointerType === 'touch' && S.prefs.vibrate !== false && t.matches('button,.ib,.btn,.opt')) H.vib(6);
  }
  document.addEventListener('pointerdown', ripple, true);
  H.on('theme', d => { if (d !== document && !d._rpl) { d._rpl = 1; d.addEventListener('pointerdown', ripple, true); } });

  /* ===================== EĞME / PARALAKS ===================== */
  let tq = null;
  const setTilt = (x, y) => { if (tq) return; tq = requestAnimationFrame(() => { tq = null; const de = document.documentElement; de.style.setProperty('--tx', x.toFixed(3)); de.style.setProperty('--ty', y.toFixed(3)); }); };
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !full()) return; setTilt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
  function onOri(e) { if (!full() || e.gamma == null) return; setTilt(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 40) / 30))); }
  let oriOn = false;
  async function askTilt() {
    if (oriOn) return; try { if (window.DeviceOrientationEvent?.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return H.toast('Hareket izni verilmedi'); } window.addEventListener('deviceorientation', onOri); oriOn = true; } catch (e) { }
  }
  H.on('boot', () => { if (S.prefs.tilt && !window.DeviceOrientationEvent?.requestPermission) askTilt(); else if (S.prefs.tilt) document.addEventListener('touchend', function f() { document.removeEventListener('touchend', f); askTilt(); }); });

  /* ===================== MESAJ EFEKTLERİ ===================== */
  const RENDERED = new Set(); const READ = new Map();
  H.on('msgEl', (el, m) => {
    const fresh = !RENDERED.has(m.id) && Date.now() - new Date(m.created_at) < 5000; RENDERED.add(m.id);
    if (fresh && !off()) { if (m.sender === S.me.id) el.classList.add('fly'); else el.classList.add('shine'); }
    const tk = el.querySelector('.tk'); if (tk) { const r = tk.classList.contains('read'); if (READ.get(m.id) === false && r && !off()) tk.classList.add('spark'); READ.set(m.id, r); }
  });
  H.on('react', (m, e) => {
    if (off()) return; const el = $(`.m[data-id="${m.id}"] .b`); if (!el) return; const r = el.getBoundingClientRect(); const doc = el.ownerDocument;
    const n = full() ? 12 : 5;
    for (let i = 0; i < n; i++) {
      const s = doc.createElement('span'); s.className = 'rburst'; s.textContent = e;
      const a = (-90 + (Math.random() - .5) * 140) * Math.PI / 180, d = 60 + Math.random() * 90;
      s.style.left = (r.left + r.width * (m.sender === S.me.id ? .2 : .8)) + 'px'; s.style.top = (r.bottom - 10) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px'); s.style.setProperty('--rz', ((Math.random() - .5) * 720) + 'deg'); s.style.setProperty('--ry', ((Math.random() - .5) * 720) + 'deg'); s.style.animationDelay = i * 25 + 'ms'; s.style.fontSize = (16 + Math.random() * 16) + 'px';
      doc.body.appendChild(s); setTimeout(() => s.remove(), 1400);
    }
    const big = doc.createElement('span'); big.className = 'rbig'; big.textContent = e; big.style.left = (r.left + r.width / 2) + 'px'; big.style.top = (r.top + r.height / 2) + 'px'; doc.body.appendChild(big); setTimeout(() => big.remove(), 900);
  });
  H.on('dust', old => {
    if (off() || !old.isConnected) return; const r = old.querySelector('.b')?.getBoundingClientRect() || old.getBoundingClientRect(); if (!r.width || r.bottom < 0) return;
    const doc = old.ownerDocument; const ob = old.querySelector('.b') || old; const cl = ob.cloneNode(true); const ocs = getComputedStyle(ob); cl.style.background = ocs.background; cl.style.color = ocs.color; cl.style.borderRadius = ocs.borderRadius; cl.style.margin = '0'; cl.style.maxWidth = 'none'; cl.style.width = '100%';
    const wrap = doc.createElement('div'); wrap.className = 'dust'; Object.assign(wrap.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); wrap.appendChild(cl); doc.body.appendChild(wrap);
    const col = getComputedStyle(old.querySelector('.b') || old).backgroundColor || '#3b82f6';
    const n = full() ? 40 : 14;
    for (let i = 0; i < n; i++) { const p = doc.createElement('i'); p.className = 'dp'; p.style.left = (r.left + Math.random() * r.width) + 'px'; p.style.top = (r.top + Math.random() * r.height) + 'px'; p.style.background = col; p.style.setProperty('--dx', (20 + Math.random() * 70) + 'px'); p.style.setProperty('--dy', (-30 - Math.random() * 60) + 'px'); p.style.animationDelay = (Math.random() * 300) + 'ms'; doc.body.appendChild(p); setTimeout(() => p.remove(), 1300); }
    setTimeout(() => wrap.remove(), 900);
  });

  /* ===================== YAZIYOR ANİMASYONU ===================== */
  const PEN = '<svg viewBox="0 0 24 24" class="pen"><path d="M4 20l1-4.5L15.8 4.7a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z" fill="currentColor"/></svg>';
  H.on('top', (c, t) => {
    const sub = t.querySelector('.sub.typing'); if (!sub || off()) return;
    const ty = [...S.online].filter(([u, s]) => s.typing === c && u !== S.me.id).map(([u]) => u).slice(0, 3);
    sub.innerHTML = `<span class="tyav">${ty.map(u => `<span class="tya">${H.avHTML(S.prof.get(u), 's')}${PEN}</span>`).join('')}</span>${sub.innerHTML}<span class="tydots"><i></i><i></i><i></i></span>`;
  });
  H.on('list', L => { if (off()) return; $$('.pv.typing', L).forEach(p => { if (!p.querySelector('.pen')) p.insertAdjacentHTML('afterbegin', PEN); }); });

  /* ===================== SOHBET LİSTESİ: kaydırma eylemleri, 3D önizleme, çekip yenile, 3D tekerlek ===================== */
  let openRow = null;
  const closeRow = () => { if (openRow) { openRow.style.transform = ''; openRow.classList.remove('swopen'); openRow = null; } };
  function hideChat(c) { const o = { ...(S.prefs.hideChats || {}) }; o[c] = new Date().toISOString(); S.prefs.hideChats = o; H.savePrefs(); H.renderList(); H.toast('Sohbet listeden kaldırıldı; yeni mesaj gelince geri gelir'); }
  function wireRow(r) {
    const c = r.dataset.c; if (!c || r._fx) return; r._fx = 1;
    const muted = H.isMuted(c); const pinned = (S.prefs.pinChats || []).includes(c);
    const act = h(`<div class="swact"><button data-s="pin" style="background:#2563eb">${I('pin')}<small>${pinned ? 'Kaldır' : 'Sabitle'}</small></button><button data-s="mute" style="background:#64748b">${I(muted ? 'bell' : 'belloff')}<small>${muted ? 'Sesi aç' : 'Sessiz'}</small></button><button data-s="del" style="background:#e11d48">${I('trash')}<small>Sil</small></button></div>`);
    r.appendChild(act);
    act.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-s]'); if (!b) return; closeRow(); const s = b.dataset.s; if (s === 'pin') H.togglePrefList('pinChats', c); else if (s === 'mute') muted ? H.setMute(c, null) : H.muteSheet(c); else hideChat(c); });
    let sx = 0, sy = 0, dx = 0, mode = null, pid = null, lp = null, base = 0;
    r.addEventListener('pointerdown', e => {
      if (e.button > 0) return; sx = e.clientX; sy = e.clientY; dx = 0; mode = null; pid = e.pointerId; base = r.classList.contains('swopen') ? -act.offsetWidth : 0;
      if (openRow && openRow !== r) closeRow();
      if (e.pointerType === 'touch') lp = setTimeout(() => { lp = null; if (!mode) { mode = 'lp'; H.vib(25); preview(c); } }, 480);
    });
    r.addEventListener('pointermove', e => {
      if (pid !== e.pointerId || mode === 'lp') return; const mx = e.clientX - sx, my = e.clientY - sy;
      if (!mode && (Math.abs(mx) > 8 || Math.abs(my) > 8)) { clearTimeout(lp); lp = null; mode = Math.abs(mx) > Math.abs(my) * 1.3 && (mx < 0 || base) && e.pointerType !== 'mouse' ? 'sw' : 'no'; if (mode === 'sw') r.classList.add('swiping'); }
      if (mode === 'sw') { dx = Math.min(0, Math.max(-act.offsetWidth - 40, base + mx)); r.style.transform = `translateX(${dx}px)`; }
    });
    const end = e => {
      clearTimeout(lp); lp = null; if (pid !== e.pointerId) return; pid = null;
      if (mode === 'sw') { r.classList.remove('swiping'); const W = act.offsetWidth; if (dx < -W * .45) { r.style.transform = `translateX(${-W}px)`; r.classList.add('swopen'); openRow = r; H.vib(10); } else { r.style.transform = ''; r.classList.remove('swopen'); if (openRow === r) openRow = null; } r._block = Date.now(); }
      if (mode === 'lp') r._block = Date.now();
    };
    r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
    r.addEventListener('click', e => { if (r._block && Date.now() - r._block < 400) { e.stopImmediatePropagation(); e.preventDefault(); } else if (r.classList.contains('swopen')) { e.stopImmediatePropagation(); closeRow(); } }, true);
    r.addEventListener('contextmenu', e => { if (isTouch() && (mode === 'lp' || $('.pv3d'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }
  function preview(c) {
    const arr = (S.msgs.get(c) || []).filter(m => !m.deleted || true).slice(-7);
    const muted = H.isMuted(c); const pinned = (S.prefs.pinChats || []).includes(c);
    const ov = H.overlay(`<div class="pv3d"><div class="pvc"><div class="pvh">${H.chatAvatar(c)}<b>${esc(H.chatName(c))}</b></div><div class="pvm">${arr.map(m => `<div class="pmm ${m.sender === S.me.id ? 'me' : ''}"><span>${S.chats.get(c)?.kind !== 'dm' && m.sender !== S.me.id ? `<b>${esc(H.pname(m.sender).split(' ')[0])}</b> ` : ''}${esc(H.previewOf(m)).slice(0, 120)}</span></div>`).join('') || '<div class="pmm"><span>Henüz mesaj yok</span></div>'}</div></div>
      <div class="pva"><button data-p="open">${I('chat')} Aç</button><button data-p="pin">${I('pin')} ${pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}</button><button data-p="mute">${I(muted ? 'bell' : 'belloff')} ${muted ? 'Sesi aç' : 'Sessize al'}</button><button data-p="del" class="red">${I('trash')} Listeden kaldır</button></div></div>`, { cls: 'pvov' });
    ov.querySelector('.pvc').onclick = () => { ov.close(); H.openChat(c); };
    $$('[data-p]', ov).forEach(b => b.onclick = () => { ov.close(); const p = b.dataset.p; if (p === 'open') H.openChat(c); else if (p === 'pin') H.togglePrefList('pinChats', c); else if (p === 'mute') muted ? H.setMute(c, null) : H.muteSheet(c); else hideChat(c); });
    const pvm = ov.querySelector('.pvm'); pvm.scrollTop = pvm.scrollHeight;
  }
  function pullRefresh(L) {
    if (L._ptr) return; L._ptr = 1; let y0 = null, dy = 0, busy = false;
    const ind = h(`<div class="ptr">${H.logoSVG()}</div>`); L.before(ind);
    L.addEventListener('touchstart', e => { if (L.scrollTop <= 0 && !busy) { y0 = e.touches[0].clientY; dy = 0; } else y0 = null; }, { passive: true });
    L.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy < 0) { dy = 0; return; } const d = Math.min(90, dy * .5); ind.style.height = d + 'px'; ind.style.opacity = Math.min(1, d / 60); ind.firstElementChild.style.transform = `rotate(${d * 4}deg) scale(${.5 + d / 180})`; ind.classList.toggle('ready', d > 60); }, { passive: true });
    L.addEventListener('touchend', async () => {
      if (y0 == null) return; y0 = null; const go = dy * .5 > 60; dy = 0;
      if (!go) { ind.style.height = '0'; ind.style.opacity = 0; return; }
      busy = true; ind.classList.add('spin'); ind.style.height = '56px'; H.vib(15);
      try { await H.resync(); const { data } = await sb.from('stories').select('*').order('created_at'); S.stories = data || []; H.renderStories(); H.renderList(); } catch (e) { }
      setTimeout(() => { ind.classList.remove('spin', 'ready'); ind.style.height = '0'; ind.style.opacity = 0; busy = false; H.toast('Güncellendi'); }, 600);
    });
  }
  function wheel(L) {
    if (L._wh) return; L._wh = 1; let lastY = L.scrollTop, lastT = now(), v = 0, raf = null;
    const step = () => {
      raf = null; v *= .86; const rows = $$('.row', L); const R = L.getBoundingClientRect(); const mid = R.top + R.height / 2;
      const k = Math.max(-1, Math.min(1, v / 2.5));
      rows.forEach(r => { if (r.classList.contains('swopen') || r.classList.contains('swiping')) return; const rr = r.getBoundingClientRect(); if (rr.bottom < R.top - 50 || rr.top > R.bottom + 50) return; const d = (rr.top + rr.height / 2 - mid) / (R.height / 2); r.style.transform = Math.abs(k) < .02 ? '' : `perspective(700px) rotateX(${(-d * 14 * Math.abs(k) - k * 6).toFixed(2)}deg) scale(${(1 - Math.abs(d) * .04 * Math.abs(k)).toFixed(3)})`; });
      if (Math.abs(v) > .02) raf = requestAnimationFrame(step); else rows.forEach(r => { if (!r.classList.contains('swopen')) r.style.transform = ''; });
    };
    L.addEventListener('scroll', () => { if (!full()) return; const t = now(); const dv = (L.scrollTop - lastY) / Math.max(1, t - lastT); lastY = L.scrollTop; lastT = t; v = v * .5 + dv * .5; if (!raf) raf = requestAnimationFrame(step); }, { passive: true });
  }
  H.on('list', L => { openRow = null; if (S.tab === 'chats') $$('.row[data-c]', L).forEach(wireRow); pullRefresh(L); wheel(L); });

  /* ===================== REELS 3D GEÇİŞ ===================== */
  const mo = new MutationObserver(() => { const f = $('#reels .rfeed'); if (f && !f._fx) { f._fx = 1; f.addEventListener('scroll', () => reel3d(f), { passive: true }); } });
  mo.observe(H.appEl, { childList: true, subtree: false });
  let rq = null;
  function reel3d(f) {
    if (rq || !full()) return; rq = requestAnimationFrame(() => {
      rq = null; const H0 = f.clientHeight; const st = f.scrollTop;
      $$('.reel', f).forEach(r => { const d = (r.offsetTop - st) / H0; if (Math.abs(d) > 1.2) { r.style.transform = ''; return; } const ad = Math.abs(d); r.style.transform = d > 0 ? `perspective(900px) translateZ(${-ad * 260}px) rotateX(${-d * 12}deg) scale(${1 - ad * .1})` : `perspective(900px) translateZ(${-ad * 120}px) scale(${1 - ad * .06})`; r.style.opacity = String(1 - ad * .45); if (ad < .01) { r.style.transform = ''; r.style.opacity = ''; } });
    });
  }

  /* ===================== ÖZEL ANLAR ===================== */
  function banner(cls, html, ms = 2600) {
    if (off()) return; const el = h(`<div class="fxban ${cls}">${html}</div>`); H.appEl.appendChild(el); setTimeout(() => el.classList.add('out'), ms - 500); setTimeout(() => el.remove(), ms);
  }
  // ilk mesaj
  H.on('sent', () => { const c = S.cur; if (!c || !H.isDM(c)) return; const arr = (S.msgs.get(c) || []).filter(m => !m._pending); if (!arr.length) banner('wave', `<span class="wv">👋</span><b>Merhaba!</b><small>${esc(H.chatName(c))} ile ilk sohbetin</small>`); });
  H.on('newMsg', m => { if (m.sender !== S.me.id && H.isDM(m.chat) && S.cur === m.chat && (S.msgs.get(m.chat) || []).length === 1) banner('wave', `<span class="wv">👋</span><b>${esc(H.pname(m.sender).split(' ')[0])} sana ilk kez yazdı!</b>`); });
  // kilometre taşları
  const MS = [100, 250, 500, 1000, 2500, 5000, 10000, 25000];
  const msT = {};
  function milestone(c) {
    if (!c || H.isDM(c)) return; clearTimeout(msT[c]);
    msT[c] = setTimeout(async () => {
      const { count } = await sb.from('messages').select('id', { count: 'exact', head: true }).eq('chat', c); if (count == null) return;
      let o; try { o = JSON.parse(localStorage.getItem('hk-ms') || '{}'); } catch (e) { o = {}; }
      const prev = o[c]; o[c] = count; localStorage.setItem('hk-ms', JSON.stringify(o));
      if (prev == null) return; const hit = MS.filter(t => prev < t && count >= t).pop();
      if (hit && S.cur === c) { hkSocial.confetti(1.3); banner('mile', `<span class="mn">${hit.toLocaleString('tr-TR')}</span><b>${hit.toLocaleString('tr-TR')}. mesaj!</b><small>${esc(H.chatName(c))} grubunda tebrikler 🎉</small>`, 3800); H.vib([40, 60, 40, 60, 120]); }
    }, 1500);
  }
  H.on('newMsg', m => milestone(m.chat));
  H.on('sent', () => milestone(S.cur));
  H.on('open', c => milestone(c));

  /* ===================== EKRAN EFEKTLERİ ===================== */
  function layer(cls) { const el = h(`<div class="fxl ${cls}"></div>`); H.appEl.appendChild(el); return el; }
  function goal() {
    const el = layer('goal'); el.innerHTML = `<div class="ball">⚽</div><div class="gtx">GOOOL!</div>`; hkSocial.confetti(1.2); H.vib([80, 50, 80, 50, 200]); setTimeout(() => el.remove(), 3200);
  }
  function sunrise() { const el = layer('sunrise'); el.innerHTML = '<div class="sky"></div><div class="sun"></div><div class="gtx">Günaydın ☀️</div>'; setTimeout(() => el.remove(), 3600); }
  function goodnight() { const el = layer('night'); el.innerHTML = `<div class="sky"></div><div class="moon"></div>${Array.from({ length: 40 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 70}%;animation-delay:${Math.random() * 1.5}s"></i>`).join('')}<div class="gtx">İyi geceler 🌙</div>`; setTimeout(() => el.remove(), 3800); }
  function laugh() {
    const el = layer('laugh'); const em = ['😂', '🤣', '😆', '😹'];
    el.innerHTML = Array.from({ length: full() ? 26 : 10 }, (_, i) => `<span style="left:${Math.random() * 92}%;animation-delay:${Math.random() * 1.2}s;font-size:${26 + Math.random() * 30}px;--r:${(Math.random() - .5) * 60}deg">${em[i % 4]}</span>`).join(''); setTimeout(() => el.remove(), 3600);
  }
  const TFX = [[/(^|\s)go+o*l+(!|\s|$)|\bgo{2,}l\b/i, goal], [/günayd[ıi]n/i, sunrise], [/iyi gece(ler)?/i, goodnight], [/^(ha){2,}h?a*|^(ah){2,}|😂{2,}|🤣{2,}|^ka+ha+/i, laugh]];
  function textFX(m) { if (off()) return true; for (const [re, f] of TFX) if (re.test(m.body || '')) { f(); return true; } return false; }

  /* ===================== YÜZEN PENCERE SİMGESİ ===================== */
  H.on('theme', d => { const b = d.getElementById?.('bubble'); if (b && !b.querySelector('.bglow')) b.insertAdjacentHTML('afterbegin', '<i class="bglow"></i>'); });
  setInterval(() => { for (const d of [document, H.pip?.win?.document].filter(Boolean)) { const b = d.getElementById('bubble'); if (b && !b.querySelector('.bglow')) b.insertAdjacentHTML('afterbegin', '<i class="bglow"></i>'); } }, 1500);

  return { applyWall, wallList, previewWalls, textFX, lvl, preview, hideChat };
})();
