/* HK CHAT — göndermeden önce fotoğraf / video düzenleme (kırp, kısalt, efekt, sessiz) */
'use strict';
const hkMedia = (() => {
  const H = window.HK; const { $$, h, esc, I } = H;

  /* ---- efektler: CSS filtre fonksiyonları (hepsi doğrusal renk matrisi, dışa aktarımda birebir aynı sonuç) ---- */
  const FX = [
    ['Normal', []],
    ['Canlı', [['saturate', 1.45], ['contrast', 1.08]]],
    ['Sıcak', [['sepia', .28], ['saturate', 1.25], ['brightness', 1.04]]],
    ['Soğuk', [['hue', 12], ['saturate', 1.1], ['brightness', 1.03], ['contrast', 1.04]]],
    ['Parlak', [['brightness', 1.15], ['contrast', 1.05]]],
    ['Dram', [['contrast', 1.35], ['saturate', 1.15], ['brightness', .92]]],
    ['Vintage', [['sepia', .45], ['contrast', .9], ['brightness', 1.06], ['saturate', .85]]],
    ['Soluk', [['contrast', .82], ['saturate', .7], ['brightness', 1.1]]],
    ['S/B', [['grayscale', 1], ['contrast', 1.12]]],
    ['Sepya', [['sepia', .9]]],
    ['Gece', [['hue', 200], ['saturate', .6], ['brightness', .85], ['contrast', 1.2]]]
  ];
  const cssOf = ops => ops.map(([k, v]) => k === 'hue' ? `hue-rotate(${v}deg)` : `${k}(${v})`).join(' ') || 'none';
  /* 4x5 renk matrisleri (satır: r,g,b,a ; sütun: r,g,b,a,ofset 0-1) */
  function matOf(ops) {
    let M = [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 1, 0]];
    const mul = A => { const R = []; for (let i = 0; i < 4; i++) { R[i] = []; for (let j = 0; j < 5; j++) { let s = j === 4 ? A[i][4] : 0; for (let k = 0; k < 4; k++) s += A[i][k] * M[k][j]; R[i][j] = s; } } M = R; };
    for (const [k, v] of ops) {
      if (k === 'brightness') mul([[v, 0, 0, 0, 0], [0, v, 0, 0, 0], [0, 0, v, 0, 0], [0, 0, 0, 1, 0]]);
      else if (k === 'contrast') { const o = .5 - .5 * v; mul([[v, 0, 0, 0, o], [0, v, 0, 0, o], [0, 0, v, 0, o], [0, 0, 0, 1, 0]]); }
      else if (k === 'saturate') { const s = v; mul([[.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, 0, 0], [.213 - .213 * s, .715 + .285 * s, .072 - .072 * s, 0, 0], [.213 - .213 * s, .715 - .715 * s, .072 + .928 * s, 0, 0], [0, 0, 0, 1, 0]]); }
      else if (k === 'grayscale') { const a = 1 - Math.min(1, v); mul([[.2126 + .7874 * a, .7152 - .7152 * a, .0722 - .0722 * a, 0, 0], [.2126 - .2126 * a, .7152 + .2848 * a, .0722 - .0722 * a, 0, 0], [.2126 - .2126 * a, .7152 - .7152 * a, .0722 + .9278 * a, 0, 0], [0, 0, 0, 1, 0]]); }
      else if (k === 'sepia') { const a = 1 - Math.min(1, v); mul([[.393 + .607 * a, .769 - .769 * a, .189 - .189 * a, 0, 0], [.349 - .349 * a, .686 + .314 * a, .168 - .168 * a, 0, 0], [.272 - .272 * a, .534 - .534 * a, .131 + .869 * a, 0, 0], [0, 0, 0, 1, 0]]); }
      else if (k === 'hue') { const r = v * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); mul([[.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, 0, 0], [.213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, 0, 0], [.213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072, 0, 0], [0, 0, 0, 1, 0]]); }
    }
    return M;
  }
  const ctxFilterOK = (() => { try { const c = document.createElement('canvas').getContext('2d'); if (!('filter' in c)) return false; c.filter = 'saturate(2)'; return c.filter === 'saturate(2)'; } catch (e) { return false; } })();
  /* tuvale efektli çizim: ctx.filter varsa onunla, yoksa (Safari) piksel matrisiyle */
  function drawFX(ctx, src, w, hh, ops) {
    if (!ops.length) { ctx.filter = 'none'; ctx.drawImage(src, 0, 0, w, hh); return; }
    if (ctxFilterOK) { ctx.filter = cssOf(ops); ctx.drawImage(src, 0, 0, w, hh); ctx.filter = 'none'; return; }
    ctx.drawImage(src, 0, 0, w, hh);
    const d = ctx.getImageData(0, 0, w, hh), p = d.data, M = matOf(ops);
    const [a, b, c, , e] = M[0], [f, g, k, , l] = M[1], [m, n, o, , q] = M[2];
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i] / 255, gg = p[i + 1] / 255, bb = p[i + 2] / 255;
      p[i] = (a * r + b * gg + c * bb + e) * 255; p[i + 1] = (f * r + g * gg + k * bb + l) * 255; p[i + 2] = (m * r + n * gg + o * bb + q) * 255;
    }
    ctx.putImageData(d, 0, 0);
  }

  const kindOf = f => (f.type || '').startsWith('video') ? 'video' : (f.type || '').startsWith('image') ? 'image' : 'file';
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60), x = Math.floor(s % 60), t = Math.floor((s * 10) % 10); return `${m}:${String(x).padStart(2, '0')}.${t}`; };

  /* ================= ana ekran ================= */
  /* opts: { mode:'chat'|'story'|'reel', okText, maxDur, onSend(items) } ; items: [{file, caption, once}] */
  function compose(files, opts = {}) {
    files = [...files].filter(f => ['image', 'video'].includes(kindOf(f)));
    if (!files.length) return;
    const mode = opts.mode || 'chat';
    const items = files.map(f => ({ src: f, file: f, kind: kindOf(f), url: URL.createObjectURL(f), fx: 0, cap: '', once: !!opts.once, start: 0, end: null, dur: 0, mute: false, edited: false }));
    let cur = 0, busy = false;
    const el = h(`<div class="mc">
      <div class="mctop"><button class="ib" data-x title="Vazgeç">${I('x')}</button><div class="mcn"></div>
        <div class="mctools"><button class="ib" data-mute title="Sesi kapat">${I('vol')}</button><button class="ib" data-edit title="Kırp, döndür, çiz, yazı">${I('crop')}</button><button class="ib" data-del title="Bunu çıkar">${I('trash')}</button></div></div>
      <div class="mcstage"></div>
      <div class="mctrim hide"><div class="tlabel"></div><div class="tstrip"><div class="tthumbs"></div><div class="tsel"><i class="hl"></i><i class="hr"></i></div><div class="tph"></div></div></div>
      <div class="mcfx"></div>
      <div class="mcbot"><div class="mclist"></div>
        <div class="mcsend">${mode === 'chat' ? `<button class="ib once" data-once title="Tek görüntülük">${I('once')}</button>` : ''}<input placeholder="${mode === 'reel' ? 'Açıklama yaz…' : 'Açıklama ekle…'}" maxlength="500" data-cap><button class="sendb" data-ok>${opts.okText ? `<span>${esc(opts.okText)}</span>` : ''}${I('send')}</button></div></div>
    </div>`);
    H.appEl.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const stage = el.querySelector('.mcstage'), fxBar = el.querySelector('.mcfx'), trim = el.querySelector('.mctrim'), capIn = el.querySelector('[data-cap]');
    const close = () => { el.classList.remove('on'); setTimeout(() => { el.remove(); items.forEach(it => URL.revokeObjectURL(it.url)); }, 250); };
    el.closeTop = () => { if (!busy) close(); return true; };

    function renderList() {
      el.querySelector('.mcn').textContent = items.length > 1 ? `${cur + 1} / ${items.length}` : '';
      const L = el.querySelector('.mclist');
      L.innerHTML = items.length > 1 || mode === 'chat' ? items.map((it, i) => `<button class="mct ${i === cur ? 'on' : ''}" data-i="${i}">${it.kind === 'video' ? `<video src="${it.url}#t=0.1" muted playsinline preload="metadata"></video><span>${I('play')}</span>` : `<img src="${it.url}" alt="">`}</button>`).join('') + (mode === 'chat' && items.length < 10 ? `<button class="mct add" data-add title="Ekle">${I('plus')}</button>` : '') : '';
      $$('[data-i]', L).forEach(b => b.onclick = () => { save(); cur = +b.dataset.i; show(); });
      L.querySelector('[data-add]')?.addEventListener('click', async () => { const f = (await H.pickFile('image/*,video/*', true)).filter(x => ['image', 'video'].includes(kindOf(x))); if (!f.length) return; save(); f.slice(0, 10 - items.length).forEach(x => items.push({ src: x, file: x, kind: kindOf(x), url: URL.createObjectURL(x), fx: 0, cap: '', once: false, start: 0, end: null, dur: 0, mute: false })); cur = items.length - 1; show(); });
    }
    const save = () => { const it = items[cur]; if (it) it.cap = capIn.value; };

    function show() {
      const it = items[cur]; renderList();
      capIn.value = it.cap || '';
      el.querySelector('[data-once]')?.classList.toggle('on', it.once);
      el.querySelector('[data-mute]').style.display = it.kind === 'video' ? '' : 'none';
      el.querySelector('[data-mute]').innerHTML = I(it.mute ? 'mute' : 'vol');
      el.querySelector('[data-edit]').style.display = it.kind === 'image' ? '' : 'none';
      el.querySelector('[data-del]').style.display = items.length > 1 ? '' : 'none';
      const css = cssOf(FX[it.fx][1]);
      stage.innerHTML = it.kind === 'image' ? `<img src="${it.url}" style="filter:${css}" alt="">` : `<video src="${it.url}" playsinline loop ${it.mute ? 'muted' : ''} style="filter:${css}"></video><button class="mcplay">${I('play')}</button>`;
      stage.firstElementChild.classList.add('pop');
      fxBar.innerHTML = FX.map(([n, ops], i) => `<button data-fx="${i}" class="${i === it.fx ? 'on' : ''}"><span class="fxp" style="background-image:url('${it.kind === 'image' ? it.url : (it.thumb || '')}');filter:${cssOf(ops)}"></span>${n}</button>`).join('');
      $$('[data-fx]', fxBar).forEach(b => b.onclick = () => { it.fx = +b.dataset.fx; $$('[data-fx]', fxBar).forEach(x => x.classList.toggle('on', x === b)); stage.firstElementChild.style.filter = cssOf(FX[it.fx][1]); });
      fxBar.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
      trim.classList.toggle('hide', it.kind !== 'video');
      if (it.kind === 'video') setupVideo(it);
    }

    /* ---- video: kısaltma şeridi ---- */
    function setupVideo(it) {
      const v = stage.querySelector('video'), pb = stage.querySelector('.mcplay');
      const tog = () => { if (v.paused) { if (v.currentTime < it.start || v.currentTime >= it.end - .05) v.currentTime = it.start; v.play().catch(() => { }); } else v.pause(); };
      pb.onclick = tog; v.onclick = tog;
      v.onplay = () => pb.classList.add('hide'); v.onpause = () => pb.classList.remove('hide');
      const sel = trim.querySelector('.tsel'), ph = trim.querySelector('.tph'), strip = trim.querySelector('.tstrip'), lab = trim.querySelector('.tlabel');
      const upd = () => {
        const D = it.dur || 1; sel.style.left = it.start / D * 100 + '%'; sel.style.right = (1 - it.end / D) * 100 + '%';
        const len = it.end - it.start; const over = opts.maxDur && len > opts.maxDur + .05;
        lab.innerHTML = `${fmt(it.start)} – ${fmt(it.end)} · <b class="${over ? 'bad' : ''}">${len.toFixed(1)} sn</b>${opts.maxDur ? ` <span>(en fazla ${opts.maxDur} sn)</span>` : ''}${it.start > .05 || it.end < it.dur - .05 ? ' · kısaltıldı' : ''}`;
      };
      const ready = () => {
        it.dur = isFinite(v.duration) ? v.duration : it.dur || 0;
        if (it.end == null) { it.end = it.dur; if (opts.maxDur && it.dur > opts.maxDur) it.end = opts.maxDur; }
        upd(); thumbs(it); v.currentTime = it.start;
      };
      if (v.readyState >= 1) ready(); else v.onloadedmetadata = () => {
        if (!isFinite(v.duration)) { v.currentTime = 1e7; v.ontimeupdate = () => { v.ontimeupdate = null; it.dur = v.duration; v.currentTime = 0; ready(); }; } else ready();
      };
      v.addEventListener('timeupdate', () => { if (!it.dur) return; if (v.currentTime >= it.end - .03 || v.currentTime < it.start - .3) { v.currentTime = it.start; if (v.currentTime >= it.end) v.pause(); } ph.style.left = v.currentTime / it.dur * 100 + '%'; });
      let drag = null;
      const at = e => { const r = strip.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * it.dur; };
      strip.onpointerdown = e => {
        if (!it.dur) return; e.preventDefault(); const t = at(e); const k = e.target.classList.contains('hl') ? 'l' : e.target.classList.contains('hr') ? 'r' : Math.abs(t - it.start) < Math.abs(t - it.end) ? 'l' : 'r';
        drag = k; v.pause(); move(e);
        const mv = ev => move(ev), up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (drag) { drag = null; v.currentTime = it.start; } };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      };
      const move = e => {
        if (!drag) return; const t = at(e), minL = Math.min(1, it.dur);
        if (drag === 'l') { it.start = Math.max(0, Math.min(t, it.end - minL)); if (opts.maxDur && it.end - it.start > opts.maxDur) it.end = it.start + opts.maxDur; v.currentTime = it.start; }
        else { it.end = Math.min(it.dur, Math.max(t, it.start + minL)); if (opts.maxDur && it.end - it.start > opts.maxDur) it.start = it.end - opts.maxDur; v.currentTime = Math.max(it.start, it.end - .05); }
        upd();
      };
    }
    async function thumbs(it) {
      const box = trim.querySelector('.tthumbs');
      if (it.thumbs) { box.innerHTML = it.thumbs.map(u => `<img src="${u}" alt="">`).join(''); return; }
      box.innerHTML = '';
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = it.url;
      await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 4000); });
      const n = 8, out = [], c = document.createElement('canvas'); const ar = (v.videoWidth || 16) / (v.videoHeight || 9); c.height = 80; c.width = Math.round(80 * ar);
      for (let i = 0; i < n; i++) {
        const t = Math.min(it.dur - .05, (i + .5) * it.dur / n);
        await new Promise(r => { const done = () => { v.onseeked = null; r(); }; v.onseeked = done; v.currentTime = Math.max(0, t); setTimeout(done, 1500); });
        try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); out.push(c.toDataURL('image/jpeg', .6)); } catch (e) { break; }
        if (items[cur] !== it) break;
      }
      it.thumbs = out; it.thumb = out[0] || '';
      if (items[cur] === it) { box.innerHTML = out.map(u => `<img src="${u}" alt="">`).join(''); $$('.fxp', fxBar).forEach(s => s.style.backgroundImage = `url('${it.thumb}')`); }
      v.removeAttribute('src'); v.load();
    }

    el.querySelector('[data-x]').onclick = () => { if (!busy) close(); };
    el.querySelector('[data-mute]').onclick = () => { const it = items[cur]; it.mute = !it.mute; const v = stage.querySelector('video'); if (v) v.muted = it.mute; el.querySelector('[data-mute]').innerHTML = I(it.mute ? 'mute' : 'vol'); H.toast(it.mute ? 'Video sessiz gönderilecek' : 'Ses açık'); };
    el.querySelector('[data-del]').onclick = () => { if (items.length < 2) return; URL.revokeObjectURL(items[cur].url); items.splice(cur, 1); cur = Math.min(cur, items.length - 1); show(); };
    el.querySelector('[data-once]')?.addEventListener('click', e => { const it = items[cur]; it.once = !it.once; e.currentTarget.classList.toggle('on', it.once); H.toast(it.once ? 'Tek görüntülük: bir kez açılınca kaybolur' : 'Tek görüntülük kapalı'); });
    el.querySelector('[data-edit]').onclick = () => {
      const it = items[cur]; save();
      hkExtras.editor(it.file, blob => { URL.revokeObjectURL(it.url); it.file = new File([blob], 'foto.jpg', { type: 'image/jpeg' }); it.url = URL.createObjectURL(it.file); it.edited = true; show(); }, { noCaption: true, okText: 'Bitti' });
    };
    capIn.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.querySelector('[data-ok]').click(); } };

    el.querySelector('[data-ok]').onclick = async () => {
      if (busy) return; save();
      if (opts.maxDur) { const bad = items.find(it => it.kind === 'video' && it.end - it.start > opts.maxDur + .05); if (bad) return H.toast(`Video en fazla ${opts.maxDur} saniye olabilir; şeritten kısalt`); }
      busy = true; stage.querySelector('video')?.pause();
      const prog = h(`<div class="mcprog"><div class="ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="p" cx="22" cy="22" r="19"/></svg><b>0%</b></div><div class="t">Hazırlanıyor…</div><button class="btn sm ghost" data-c>Vazgeç</button></div>`);
      let cancel = false; prog.querySelector('[data-c]').onclick = () => { cancel = true; };
      const setP = (p, t) => { prog.querySelector('b').textContent = Math.round(p * 100) + '%'; prog.querySelector('.p').style.strokeDashoffset = 119.4 * (1 - p); if (t) prog.querySelector('.t').textContent = t; };
      el.appendChild(prog);
      const out = [];
      try {
        for (let i = 0; i < items.length; i++) {
          const it = items[i]; const lbl = items.length > 1 ? ` (${i + 1}/${items.length})` : '';
          if (it.kind === 'image') { setP(i / items.length, 'Fotoğraf hazırlanıyor' + lbl); out.push({ file: await exportImage(it), caption: it.cap.trim() || null, once: it.once, kind: 'image' }); }
          else {
            const trimmed = it.start > .05 || (it.end != null && it.end < it.dur - .05);
            if (!trimmed && !it.fx && !it.mute) out.push({ file: it.src, caption: it.cap.trim() || null, once: it.once, kind: 'video', dur: it.dur });
            else { const f = await exportVideo(it, p => { if (cancel) throw new Error('cancel'); setP((i + p) / items.length, 'Video işleniyor' + lbl + ' · videonun süresi kadar sürer'); }); out.push({ file: f, caption: it.cap.trim() || null, once: it.once, kind: 'video', dur: it.end - it.start }); }
          }
          if (cancel) throw new Error('cancel');
        }
      } catch (e) { busy = false; prog.remove(); if (e.message !== 'cancel') H.toast('Hazırlanamadı: ' + (e.message || e)); return; }
      const big = out.find(o => o.file.size > 50 * 1024 * 1024);
      if (big) { busy = false; prog.remove(); return H.toast(`Dosya çok büyük (${H.fmtSize(big.file.size)}). En fazla 50 MB; videoyu kısalt.`); }
      prog.remove(); busy = false; close();
      (opts.onSend || (list => { for (const o of list) H.sendFile(o.file, { caption: o.caption, once: o.once }); }))(out);
    };
    show();
    return { close };
  }

  async function exportImage(it) {
    const ops = FX[it.fx][1];
    if (!ops.length && it.edited) return it.file;
    if (!ops.length && it.file.size < 1.5 * 1024 * 1024 && /jpe?g|png|webp/.test(it.file.type)) return it.file;
    if (/gif/.test(it.file.type) && !ops.length) return it.file;
    const img = await loadImg(it.url); const MAX = 2560; const s = Math.min(1, MAX / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    drawFX(c.getContext('2d', { willReadFrequently: !ctxFilterOK }), img, c.width, c.height, ops);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9));
    return new File([b], (it.src.name || 'foto').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  }

  function pickType() {
    const c = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm', 'video/mp4'];
    return c.find(t => window.MediaRecorder?.isTypeSupported?.(t)) || '';
  }
  /* kesilen aralığı gerçek zamanlı oynatıp efektle tuvale çizer ve kaydeder */
  function exportVideo(it, onP) {
    return new Promise(async (res, rej) => {
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return rej(new Error('Bu tarayıcı videoyu düzenleyemiyor'));
      const ops = FX[it.fx][1];
      const v = document.createElement('video'); v.src = it.url; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
      v.style.cssText = 'position:fixed;left:-9999px;width:2px;height:2px'; document.body.appendChild(v);
      const cleanup = () => { try { v.pause(); v.remove(); } catch (e) { } try { ac?.close(); } catch (e) { } };
      let ac = null;
      try {
        await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error('video açılamadı')); });
        const W = v.videoWidth, Hh = v.videoHeight; const s = Math.min(1, 1280 / Math.max(W, Hh));
        const c = document.createElement('canvas'); c.width = Math.round(W * s / 2) * 2; c.height = Math.round(Hh * s / 2) * 2;
        const ctx = c.getContext('2d', { willReadFrequently: !!ops.length && !ctxFilterOK });
        const stream = c.captureStream(30);
        if (!it.mute) {
          try {
            ac = new (window.AudioContext || window.webkitAudioContext)();
            const src = ac.createMediaElementSource(v); const dst = ac.createMediaStreamDestination(); src.connect(dst);
            dst.stream.getAudioTracks().forEach(t => stream.addTrack(t));
            if (ac.state === 'suspended') await ac.resume();
          } catch (e) { v.muted = true; }
        } else v.muted = true;
        const type = pickType();
        const mr = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 3_000_000, audioBitsPerSecond: 128_000 });
        const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
        await new Promise(r => { v.onseeked = r; v.currentTime = it.start; setTimeout(r, 2000); });
        drawFX(ctx, v, c.width, c.height, ops);
        let done = false, raf = 0;
        const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); v.pause(); try { mr.stop(); } catch (e) { } };
        mr.onstop = () => {
          cleanup(); const t = mr.mimeType || type || 'video/webm'; const ext = t.includes('mp4') ? 'mp4' : 'webm';
          const b = new Blob(chunks, { type: t.split(';')[0] });
          if (!b.size) return rej(new Error('video kaydedilemedi'));
          res(new File([b], `video-${Date.now()}.${ext}`, { type: t.split(';')[0] }));
        };
        const len = Math.max(.2, it.end - it.start);
        const frame = () => {
          if (done) return;
          try { onP(Math.min(1, (v.currentTime - it.start) / len)); } catch (e) { finish(); cleanup(); return rej(e); }
          drawFX(ctx, v, c.width, c.height, ops);
          if (v.currentTime >= it.end - .02 || v.ended) return finish();
          raf = requestAnimationFrame(frame);
        };
        v.onended = finish;
        mr.start(500);
        await v.play();
        raf = requestAnimationFrame(frame);
        const guard = setInterval(() => { if (done) return clearInterval(guard); if (v.currentTime >= it.end - .02) finish(); }, 200);
      } catch (e) { cleanup(); rej(e); }
    });
  }

  return { compose, FX, cssOf };
})();
