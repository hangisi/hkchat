/* HK CHAT — kayıt, kamera, düzenleyici, çıkartma, konum, anket, hikâye, özet, istatistik */
'use strict';
const hkExtras = (() => {
  const H = window.HK; const { S, sb, $, $$, h, esc, I, D } = H;
  const isTouch = () => matchMedia('(pointer:coarse)').matches;
  const isAndroid = /android/i.test(navigator.userAgent), isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const pickMime = (cands) => cands.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported?.(m)) || '';

  /* ---------- ses kaydı (sesli mesaj + telsiz) ---------- */
  async function recorder({ ptt } = {}) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const mime = pickMime(['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']);
    const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 48000 } : {});
    const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    const a = H.actx(); const src = a.createMediaStreamSource(stream); const an = a.createAnalyser(); an.fftSize = 512; src.connect(an);
    const buf = new Uint8Array(an.fftSize); const levels = [];
    const t0 = Date.now();
    const lvlT = setInterval(() => { an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += (v - 128) ** 2; levels.push(Math.min(1, Math.sqrt(s / buf.length) / 40)); }, 80);
    let rec = null, transcript = '';
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR && !isAndroid && !isIOS && !ptt) {
      try { rec = new SR(); rec.lang = 'tr-TR'; rec.continuous = true; rec.interimResults = false; rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) transcript += e.results[i][0].transcript + ' '; }; rec.onerror = () => { }; rec.start(); } catch (e) { rec = null; }
    }
    mr.start(250);
    const stop = (cancel) => new Promise(res => {
      clearInterval(lvlT); try { rec?.stop(); } catch (e) { }
      mr.onstop = async () => {
        stream.getTracks().forEach(t => t.stop()); src.disconnect();
        if (cancel) return res(null);
        await new Promise(r => setTimeout(r, rec ? 600 : 0));
        const dur = (Date.now() - t0) / 1000;
        const type = (mr.mimeType || 'audio/webm').split(';')[0];
        const blob = new Blob(chunks, { type });
        const n = 40, wave = []; for (let i = 0; i < n; i++) { const sl = levels.slice(Math.floor(i * levels.length / n), Math.floor((i + 1) * levels.length / n)); wave.push(+(sl.length ? Math.max(...sl) : .05).toFixed(2)); }
        const mx = Math.max(.1, ...wave);
        res({ blob, dur, wave: wave.map(v => +(Math.max(.08, v / mx)).toFixed(2)), transcript: transcript.trim(), ext: type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm' });
      };
      try { mr.stop(); } catch (e) { res(null); }
    });
    return { stop, levels, t0 };
  }
  async function sendVoice(r, extraMeta = {}) {
    if (!r || r.dur < .7) { if (r) H.toast('Kayıt çok kısa'); return null; }
    if (window.hkMore?.voiceFx && !extraMeta.ptt) { try { r = await hkMore.voiceFx(r); } catch (e) { console.error(e); } }
    const f = new File([r.blob], `ses-${Date.now()}.${r.ext}`, { type: r.blob.type });
    const meta = { dur: Math.round(r.dur), wave: r.wave, ...(r.transcript ? { transcript: r.transcript } : {}), ...extraMeta };
    return H.sendFile(f, { kind: 'audio', meta });
  }
  function wireRecord(btn, canRec) {
    let R = null, downAt = 0, sx = 0, locked = false, bar = null, timer = null, starting = false;
    const cleanup = () => { clearInterval(timer); bar?.remove(); bar = null; btn.classList.remove('rec'); R = null; locked = false; };
    const finish = async (cancel) => { if (!R) return; const r = R; cleanup(); const res = await r.stop(cancel); if (!cancel) sendVoice(res); };
    const showBar = () => {
      bar = h(`<div id="recBar"><button class="ib" data-x title="İptal">${I('trash')}</button><span class="dotr"></span><span data-t>0:00</span><canvas></canvas><span style="font-size:12px;color:var(--ink3)" data-hint>${isTouch() ? '◀ iptal için kaydır' : ''}</span><button class="ib" data-s style="background:var(--accg);color:#fff" title="Gönder">${I('send')}</button></div>`);
      $('#composer').appendChild(bar); window.hkMore?.recChips?.(bar);
      const cv = bar.querySelector('canvas'); const ctx = cv.getContext('2d');
      bar.querySelector('[data-x]').onclick = () => finish(true);
      bar.querySelector('[data-s]').onclick = () => finish(false);
      timer = setInterval(() => {
        if (!R) return; bar.querySelector('[data-t]').textContent = H.fmtDur((Date.now() - R.t0) / 1000);
        cv.width = cv.clientWidth * 2; cv.height = cv.clientHeight * 2; ctx.clearRect(0, 0, cv.width, cv.height);
        const L = R.levels.slice(-Math.floor(cv.width / 8)); ctx.fillStyle = getComputedStyle(D().body).getPropertyValue('--acc2') || '#60a5fa';
        L.forEach((v, i) => { const hh = Math.max(4, v * cv.height); ctx.fillRect(cv.width - (L.length - i) * 8, (cv.height - hh) / 2, 5, hh); });
      }, 100);
    };
    btn.addEventListener('pointerdown', async e => {
      if (!canRec() || R || starting) return;
      e.preventDefault(); starting = true; downAt = Date.now(); sx = e.clientX;
      try { btn.setPointerCapture(e.pointerId); } catch (er) { }
      try { R = await recorder(); btn.classList.add('rec'); H.vib(30); showBar(); }
      catch (er) { H.toast('Mikrofona erişilemedi: izin ver'); R = null; }
      starting = false;
    });
    btn.addEventListener('pointermove', e => { if (R && !locked && sx - e.clientX > 90) finish(true); });
    btn.addEventListener('pointerup', () => {
      if (!R) return;
      if (Date.now() - downAt < 450) { locked = true; const hint = bar?.querySelector('[data-hint]'); if (hint) hint.textContent = 'kaydediliyor · bitince gönder'; return; }
      if (!locked) finish(false);
    });
    btn.addEventListener('pointercancel', () => { if (R && !locked) finish(true); });
  }
  function wirePTT(btn) {
    let R = null, busy = false;
    const down = async e => {
      e.preventDefault(); if (R || busy) return; busy = true;
      try { btn.setPointerCapture(e.pointerId); } catch (er) { }
      try { R = await recorder({ ptt: true }); btn.classList.add('on'); H.vib(40); H.beep([[1046, .06]], .08); H.toast('📻 Konuş… (bırakınca herkese gider)', 1500); }
      catch (er) { H.toast('Mikrofona erişilemedi'); }
      busy = false;
    };
    const up = async () => {
      if (!R) return; const r = R; R = null; btn.classList.remove('on'); H.beep([[784, .06]], .08);
      const res = await r.stop(false); const chat = S.cur;
      const m = await sendVoice(res, { ptt: true });
      if (m?.file_url) H.pttSend({ from: S.me.id, chat, url: m.file_url });
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }

  /* ---------- kamera: fotoğraf + sınırsız video ---------- */
  async function camera() {
    let facing = 'user', mode = 'photo', stream, mic, mr, chunks = [], t0, tick, size = 0, opening = false, closed = false, starting = false;
    const mob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
    const el = h(`<div class="cam"><div class="top2"><button class="ib" data-x>${I('x')}</button><div class="seg" style="background:#0006;border-radius:14px;padding:3px"><button data-m="photo" class="on">Fotoğraf</button><button data-m="video">Video</button></div><button class="ib" data-f>${I('flip')}</button></div><video autoplay playsinline muted></video><div class="ctl"><button class="ib" data-g title="Galeriden seç">${I('image')}</button><button class="shutter" data-s></button><span style="width:40px"></span></div></div>`);
    H.appEl.appendChild(el);
    const v = el.querySelector('video'), sh = el.querySelector('[data-s]');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const camErr = n => ({ NotAllowedError: 'Kamera izni verilmedi. Adres çubuğundaki kilit simgesinden kameraya izin ver.', NotReadableError: 'Kamera başka bir uygulamada açık olabilir (Zoom, Teams, WhatsApp…). Onu kapatıp tekrar dene.', NotFoundError: 'Kamera bulunamadı.', OverconstrainedError: 'Kamera bu ayarı desteklemiyor.' })[n] || ('Kamera açılamadı (' + n + ')');
    const showErr = msg => { el.querySelector('.camerr')?.remove(); const d = h(`<div class="camerr"><div>${esc(msg)}</div><button class="btn">Tekrar dene</button></div>`); d.querySelector('button').onclick = () => { d.remove(); open(); }; el.appendChild(d); };
    const open = async () => {
      if (opening || closed) return; opening = true; el.querySelector('.camerr')?.remove();
      stream?.getTracks().forEach(t => t.stop()); stream = null; v.srcObject = null;
      await wait(250); // sürücünün kamerayı bırakması için kısa bekleme
      const base = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } };
      const tries = [mob ? { ...base, facingMode: facing } : base, mob ? { facingMode: facing } : true];
      let err;
      for (const vc of tries) {
        for (let k = 0; k < 2 && !stream; k++) {
          try { stream = await navigator.mediaDevices.getUserMedia({ video: vc, audio: false }); }
          catch (e) { err = e; if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') break; await wait(600); }
        }
        if (stream || err?.name === 'NotAllowedError' || err?.name === 'NotFoundError') break;
      }
      opening = false;
      if (closed) { stream?.getTracks().forEach(t => t.stop()); return; }
      if (!stream) return showErr(camErr(err?.name));
      v.srcObject = stream; v.style.transform = facing === 'user' ? 'scaleX(-1)' : '';
    };
    const stopAll = () => { stream?.getTracks().forEach(t => t.stop()); mic?.getTracks().forEach(t => t.stop()); stream = mic = null; };
    const close = () => { if (closed) return; closed = true; clearInterval(tick); try { if (mr?.state === 'recording') { mr.onstop = null; mr.stop(); } } catch (e) { } stopAll(); el.remove(); };
    el.querySelector('[data-x]').onclick = close;
    el.querySelector('[data-f]').onclick = () => { if (mr?.state === 'recording' || opening) return; facing = facing === 'user' ? 'environment' : 'user'; open(); };
    if (!mob) navigator.mediaDevices.enumerateDevices().then(d => { if (d.filter(x => x.kind === 'videoinput').length < 2) el.querySelector('[data-f]').style.visibility = 'hidden'; }).catch(() => { });
    el.querySelector('[data-g]').onclick = async () => { const f = await H.pickFile('image/*,video/*', true); if (f.length) { close(); H.handleFiles(f); } };
    // mod değişince kamera kapatılıp açılmıyor (eski sürümde bazı bilgisayarlarda kamera sürücüsünü kilitliyordu)
    $$('[data-m]', el).forEach(b => b.onclick = () => { if (mr?.state === 'recording') return; mode = b.dataset.m; $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === b)); sh.classList.toggle('vid', mode === 'video'); });
    sh.onclick = async () => {
      if (!stream || opening || starting) return;
      if (mode === 'photo') {
        if (!v.videoWidth) return;
        const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; const x = c.getContext('2d');
        if (facing === 'user') { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(v, 0, 0);
        H.beep([[1500, .03]], .05);
        c.toBlob(b => { close(); H.handleFiles([new File([b], 'foto.jpg', { type: 'image/jpeg' })]); }, 'image/jpeg', .92);
        return;
      }
      if (mr?.state === 'recording') { if (Date.now() - t0 < 800) return; mr.stop(); return; }
      if (!window.MediaRecorder) return H.toast('Bu tarayıcı video kaydını desteklemiyor. Galeriden video seçebilirsin.');
      starting = true;
      if (!mic) { try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { mic = null; H.toast('Mikrofon açılamadı, video sessiz kaydedilecek'); } }
      if (closed) { starting = false; return; }
      const rs = new MediaStream([...stream.getVideoTracks(), ...(mic ? mic.getAudioTracks() : [])]);
      const mime = pickMime(['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4;codecs=avc1,mp4a', 'video/mp4']);
      chunks = []; size = 0;
      try { mr = new MediaRecorder(rs, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 2_500_000, audioBitsPerSecond: 128000 }); }
      catch (e) { starting = false; return H.toast('Video kaydı başlatılamadı'); }
      mr.onerror = () => { H.toast('Kayıt hatası oluştu'); try { mr.stop(); } catch (e) { } };
      mr.ondataavailable = e => { if (e.data.size) { chunks.push(e.data); size += e.data.size; } };
      mr.onstop = () => {
        clearInterval(tick); const type = (mr.mimeType || 'video/webm').split(';')[0]; const blob = new Blob(chunks, { type });
        if (!chunks.length) { close(); return H.toast('Video kaydedilemedi'); }
        close(); previewVideo(new File([blob], `video-${Date.now()}.${type.includes('mp4') ? 'mp4' : 'webm'}`, { type }));
      };
      mr.start(1000); t0 = Date.now(); sh.classList.add('rec'); starting = false;
      const tm = h('<div class="tmr">● 0:00</div>'); el.appendChild(tm);
      tick = setInterval(() => tm.textContent = `● ${H.fmtDur((Date.now() - t0) / 1000)} · ${H.fmtSize(size)}`, 500);
    };
    open();
  }
  function previewVideo(file) { H.handleFiles([file]); }

  /* ---------- fotoğraf düzenleyici ---------- */
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  async function editor(file, cb, opts = {}) {
    let img; try { img = await loadImg(URL.createObjectURL(file)); } catch (e) { return H.toast('Fotoğraf açılamadı'); }
    const MAX = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 4096 : 6144; let sc = Math.min(1, MAX / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
    const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, cv.width, cv.height);
    const undo = [];
    const snap = () => { undo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 15) undo.shift(); };
    let tool = opts.square ? 'crop' : null, color = '#ff3b5c', drawing = false, last = null, crop = null;
    const el = h(`<div class="ed"><div class="stage"></div>
      <div class="colors hide">${['#ffffff', '#000000', '#ff3b5c', '#ffb547', '#3ddc97', '#53bdfe', '#8b5cff', '#ff6fd8'].map(c => `<i style="background:${c}" data-col="${c}" class="${c === color ? 'on' : ''}"></i>`).join('')}</div>
      <div class="tools"><button class="ib" data-t="rot" title="Döndür">${I('flip')}</button><button class="ib" data-t="crop" title="Kırp">✂️</button><button class="ib" data-t="draw" title="Çiz">${I('edit')}</button><button class="ib" data-t="text" title="Yazı ekle"><b style="font-size:18px">T</b></button><button class="ib" data-t="emoji" title="Emoji">${I('smile')}</button><button class="ib" data-t="undo" title="Geri al">↶</button></div>
      <div class="foot"><button class="ib" data-x style="color:#fff">${I('x')}</button>${opts.noCaption ? '<span style="flex:1"></span>' : `<input placeholder="Açıklama ekle…" data-c><label style="color:#fff;font-size:12px;display:flex;align-items:center;gap:4px;white-space:nowrap"><input type="checkbox" data-o style="width:16px;height:16px">1×</label>`}<button class="btn" data-ok>${esc(opts.okText || 'Gönder')}</button></div></div>`);
    const stage = el.querySelector('.stage'); stage.appendChild(cv); H.appEl.appendChild(el);
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
    const setTool = t => { tool = tool === t ? null : t; $$('[data-t]', el).forEach(b => b.classList.toggle('on', b.dataset.t === tool)); el.querySelector('.colors').classList.toggle('hide', !['draw', 'text'].includes(tool)); crop?.remove(); crop = null; if (tool === 'crop') startCrop(); };
    $$('[data-col]', el).forEach(c => c.onclick = () => { color = c.dataset.col; $$('[data-col]', el).forEach(x => x.classList.toggle('on', x === c)); });
    el.querySelector('[data-t=rot]').onclick = () => { snap(); const t = document.createElement('canvas'); t.width = cv.height; t.height = cv.width; const x = t.getContext('2d'); x.translate(t.width / 2, t.height / 2); x.rotate(Math.PI / 2); x.drawImage(cv, -cv.width / 2, -cv.height / 2); cv.width = t.width; cv.height = t.height; ctx.drawImage(t, 0, 0); if (crop) { crop.remove(); crop = null; startCrop(); } };
    el.querySelector('[data-t=crop]').onclick = () => setTool('crop');
    el.querySelector('[data-t=draw]').onclick = () => setTool('draw');
    el.querySelector('[data-t=text]').onclick = () => setTool('text');
    el.querySelector('[data-t=emoji]').onclick = () => { setTool(null); H.togglePicker(e => { snap(); const s = cv.width / 6; ctx.font = `${s}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, cv.width / 2, cv.height / 2); H.toast('Emoji ortaya eklendi'); }); };
    el.querySelector('[data-t=undo]').onclick = () => { const d = undo.pop(); if (!d) return; cv.width = d.width; cv.height = d.height; ctx.putImageData(d, 0, 0); };
    cv.addEventListener('pointerdown', async e => {
      if (tool === 'draw') { snap(); drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); ctx.strokeStyle = color; ctx.lineWidth = Math.max(4, cv.width / 120); ctx.lineCap = ctx.lineJoin = 'round'; }
      if (tool === 'text') {
        const p = pos(e); const r = await H.prompt2('Yazı ekle', [{ name: 't', label: 'Yazı' }], 'Ekle'); if (!r?.t) return; snap();
        const s = Math.max(24, cv.width / 14); ctx.font = `800 ${s}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = s / 8; ctx.strokeStyle = color === '#000000' ? '#fff' : '#000'; ctx.strokeText(r.t, p.x, p.y); ctx.fillStyle = color; ctx.fillText(r.t, p.x, p.y);
      }
    });
    cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; });
    cv.addEventListener('pointerup', () => drawing = false);
    function startCrop() {
      const r = cv.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const ox = r.left - sr.left, oy = r.top - sr.top;
      let w = r.width * .8, hh = r.height * .8; if (opts.square) w = hh = Math.min(r.width, r.height) * .8;
      crop = h(`<div class="cropbox"><i></i><button class="btn sm" style="position:absolute;left:50%;bottom:-44px;transform:translateX(-50%)">Kırp ✓</button></div>`);
      Object.assign(crop.style, { left: ox + (r.width - w) / 2 + 'px', top: oy + (r.height - hh) / 2 + 'px', width: w + 'px', height: hh + 'px' });
      stage.appendChild(crop);
      let mode = null, sx, sy, sl, st, sw, shh;
      crop.addEventListener('pointerdown', e => { if (e.target.tagName === 'BUTTON') return; mode = e.target.tagName === 'I' ? 'size' : 'move'; sx = e.clientX; sy = e.clientY; sl = crop.offsetLeft; st = crop.offsetTop; sw = crop.offsetWidth; shh = crop.offsetHeight; crop.setPointerCapture(e.pointerId); e.stopPropagation(); });
      crop.addEventListener('pointermove', e => {
        if (!mode) return; const dx = e.clientX - sx, dy = e.clientY - sy;
        if (mode === 'move') { crop.style.left = Math.max(ox, Math.min(ox + r.width - sw, sl + dx)) + 'px'; crop.style.top = Math.max(oy, Math.min(oy + r.height - shh, st + dy)) + 'px'; }
        else { let nw = Math.max(40, Math.min(ox + r.width - sl, sw + dx)), nh = Math.max(40, Math.min(oy + r.height - st, shh + dy)); if (opts.square) nw = nh = Math.min(nw, nh); crop.style.width = nw + 'px'; crop.style.height = nh + 'px'; }
      });
      crop.addEventListener('pointerup', () => mode = null);
      crop.querySelector('button').onclick = () => {
        snap(); const k = cv.width / r.width;
        const x = (crop.offsetLeft - ox) * k, y = (crop.offsetTop - oy) * k, cw = crop.offsetWidth * k, ch = crop.offsetHeight * k;
        const d = ctx.getImageData(Math.round(x), Math.round(y), Math.round(cw), Math.round(ch)); cv.width = d.width; cv.height = d.height; ctx.putImageData(d, 0, 0);
        setTool('crop');
      };
    }
    if (opts.square) setTimeout(startCrop, 60);
    el.querySelector('[data-x]').onclick = () => el.remove();
    el.querySelector('[data-ok]').onclick = () => {
      const cap = el.querySelector('[data-c]')?.value.trim() || null; const once = el.querySelector('[data-o]')?.checked;
      cv.toBlob(b => { el.remove(); cb(b, cap, once); }, 'image/jpeg', .9);
    };
  }
  async function squareCrop(blob, size) {
    const img = await loadImg(URL.createObjectURL(blob)); const s = Math.min(img.width, img.height);
    const c = document.createElement('canvas'); c.width = c.height = Math.min(size, s);
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, 'image/jpeg', .9));
  }

  /* ---------- MediaPipe segmentasyon (çıkartma + arka plan bulanıklaştırma) ---------- */
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const segCache = {};
  function segmenter(mode) {
    if (!segCache[mode]) segCache[mode] = (async () => {
      const v = await import(MP + '/vision_bundle.mjs');
      const fs = await v.FilesetResolver.forVisionTasks(MP + '/wasm');
      const mk = delegate => v.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite', delegate }, runningMode: mode, outputCategoryMask: false, outputConfidenceMasks: true });
      try { return await mk('GPU'); } catch (e) { return await mk('CPU'); }
    })().catch(e => { delete segCache[mode]; throw e; });
    return segCache[mode];
  }
  async function blurTrack(track) {
    const seg = await segmenter('VIDEO');
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = new MediaStream([track]); await v.play();
    const st = track.getSettings(); const W = 640, Hh = Math.round(640 * ((st.height || 480) / (st.width || 640)));
    const out = document.createElement('canvas'); out.width = W; out.height = Hh; const o = out.getContext('2d');
    const small = document.createElement('canvas'); small.width = 256; small.height = Math.round(256 * Hh / W); const sx = small.getContext('2d', { willReadFrequently: true });
    const mk = document.createElement('canvas'); mk.width = small.width; mk.height = small.height; const mx = mk.getContext('2d');
    const pl = document.createElement('canvas'); pl.width = W; pl.height = Hh; const px = pl.getContext('2d');
    const img = mx.createImageData(mk.width, mk.height);
    let running = true;
    const frame = () => {
      if (!running || v.readyState < 2) return;
      sx.drawImage(v, 0, 0, small.width, small.height);
      try {
        seg.segmentForVideo(small, performance.now(), r => {
          const m = r.confidenceMasks?.[0]; if (!m) return; const a = m.getAsFloat32Array();
          for (let i = 0; i < a.length; i++) { img.data[i * 4 + 3] = Math.min(255, a[i] * 300); }
          mx.putImageData(img, 0, 0);
        });
      } catch (e) { }
      o.filter = 'blur(14px)'; o.drawImage(v, -20, -20, W + 40, Hh + 40); o.filter = 'none';
      px.globalCompositeOperation = 'copy'; px.filter = 'blur(2px)'; px.drawImage(mk, 0, 0, W, Hh); px.filter = 'none';
      px.globalCompositeOperation = 'source-in'; px.drawImage(v, 0, 0, W, Hh);
      o.drawImage(pl, 0, 0);
    };
    const t = setInterval(frame, 1000 / 20);
    const ot = out.captureStream(20).getVideoTracks()[0];
    return { track: ot, stop() { running = false; clearInterval(t); ot.stop(); v.srcObject = null; } };
  }
  async function makeSticker(file) {
    const body = h(`<div style="display:flex;flex-direction:column;align-items:center;gap:10px"><div style="width:240px;height:240px;border-radius:16px;background:repeating-conic-gradient(#8884 0 25%,transparent 0 50%) 0 0/20px 20px;display:flex;align-items:center;justify-content:center"><canvas width="512" height="512" style="width:220px;height:220px"></canvas></div><div data-st style="font-size:13px;color:var(--ink2)">✂️ Arka plan siliniyor…</div><label class="chk"><input type="checkbox" data-bg checked>Arka planı kaldır</label><input placeholder="Üstüne yazı (isteğe bağlı)" data-t maxlength="30"></div>`);
    const ov = H.sheet('Çıkartma yap', body, { foot: '<button class="btn ghost" data-n>Vazgeç</button><button class="btn" data-y>Kaydet ve gönder</button>' });
    const cv = body.querySelector('canvas'), x = cv.getContext('2d');
    const img = await loadImg(URL.createObjectURL(file));
    let cut = null;
    try {
      const seg = await segmenter('IMAGE');
      const s = Math.min(1, 768 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const r = seg.segment(c); const a = r.confidenceMasks[0].getAsFloat32Array(); const mw = r.confidenceMasks[0].width, mh = r.confidenceMasks[0].height;
      const id = c.getContext('2d').getImageData(0, 0, c.width, c.height);
      let minx = 1e9, miny = 1e9, maxx = 0, maxy = 0;
      for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) { const mi = Math.floor(y * mh / c.height) * mw + Math.floor(xx * mw / c.width); const al = Math.min(255, Math.max(0, (a[mi] - .25) * 400)); id.data[(y * c.width + xx) * 4 + 3] = al; if (al > 60) { minx = Math.min(minx, xx); maxx = Math.max(maxx, xx); miny = Math.min(miny, y); maxy = Math.max(maxy, y); } }
      if (maxx > minx) { c.getContext('2d').putImageData(id, 0, 0); cut = { c, minx, miny, w: maxx - minx, h: maxy - miny }; body.querySelector('[data-st]').textContent = '✓ Arka plan silindi'; }
      else body.querySelector('[data-st]').textContent = 'Kişi/nesne bulunamadı, fotoğraf olduğu gibi kullanılacak';
      r.close?.();
    } catch (e) { console.warn(e); body.querySelector('[data-st]').textContent = 'Arka plan silme bu cihazda çalışmadı; fotoğraf olduğu gibi kullanılacak'; body.querySelector('[data-bg]').checked = false; }
    const draw = () => {
      x.clearRect(0, 0, 512, 512); const useCut = cut && body.querySelector('[data-bg]').checked;
      const src = useCut ? cut.c : img; const sx = useCut ? cut.minx : 0, sy = useCut ? cut.miny : 0, sw = useCut ? cut.w : img.width, sh = useCut ? cut.h : img.height;
      const k = Math.min(470 / sw, 430 / sh); const dw = sw * k, dh = sh * k;
      if (useCut) { x.shadowColor = '#fff'; x.shadowBlur = 0; for (const [ox, oy] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, 4], [-4, 4], [4, -4]]) { x.save(); x.filter = 'brightness(0) invert(1)'; x.drawImage(src, sx, sy, sw, sh, (512 - dw) / 2 + ox, (512 - dh) / 2 + oy, dw, dh); x.restore(); } }
      else { x.save(); x.beginPath(); x.roundRect?.((512 - dw) / 2, (512 - dh) / 2, dw, dh, 40); x.clip(); }
      x.drawImage(src, sx, sy, sw, sh, (512 - dw) / 2, (512 - dh) / 2, dw, dh); if (!useCut) x.restore();
      const t = body.querySelector('[data-t]').value.trim(); if (t) { x.font = '900 54px system-ui,sans-serif'; x.textAlign = 'center'; x.lineWidth = 10; x.strokeStyle = '#000'; x.fillStyle = '#fff'; x.strokeText(t, 256, 480); x.fillText(t, 256, 480); }
    };
    body.querySelector('[data-bg]').onchange = draw; body.querySelector('[data-t]').oninput = draw; draw();
    ov.el.querySelector('[data-n]').onclick = () => ov.close();
    ov.el.querySelector('[data-y]').onclick = () => cv.toBlob(async b => {
      ov.close();
      try { const { url } = await H.upload(new File([b], 'sticker.webp', { type: b.type })); await sb.from('stickers').insert({ url, is_gif: false, created_by: S.me.id }); S.stickers.unshift({ url, is_gif: false }); if (S.cur) H.sendMsg({ kind: 'sticker', file_url: url }); H.toast('✨ Çıkartma kaydedildi (Emoji → Çıkartma)'); }
      catch (e) { H.errT(e); }
    }, 'image/webp', .9);
  }

  /* ---------- konum / anket ---------- */
  function location() {
    if (!navigator.geolocation) return H.toast('Konum desteklenmiyor');
    H.toast('📍 Konum alınıyor…');
    navigator.geolocation.getCurrentPosition(async p => {
      const { latitude: lat, longitude: lng, accuracy: acc } = p.coords; let body = 'Konumum';
      try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=17&accept-language=tr`); const j = await r.json(); if (j.display_name) body = j.display_name.split(',').slice(0, 3).join(','); } catch (e) { }
      H.sendMsg({ kind: 'location', body, meta: { lat, lng, acc } });
    }, e => H.toast('Konum alınamadı: ' + (e.code === 1 ? 'izin verilmedi' : 'sinyal yok')), { enableHighAccuracy: true, timeout: 15000 });
  }
  function poll() {
    const body = h(`<div style="display:flex;flex-direction:column;gap:8px"><input data-q placeholder="Soru (ör. Akşam nerede buluşalım?)" maxlength="200"><div class="sec">Seçenekler</div><div data-o></div><button class="btn ghost sm" data-add>+ Seçenek ekle</button></div>`);
    const add = (v = '') => { const n = $$('[data-o] input', body).length; if (n >= 10) return; body.querySelector('[data-o]').appendChild(h(`<input placeholder="Seçenek ${n + 1}" value="${esc(v)}" maxlength="80" style="margin-bottom:6px">`)); };
    add(); add(); body.querySelector('[data-add]').onclick = () => add();
    const ov = H.sheet('Anket oluştur', body, { foot: '<button class="btn" data-y>Gönder</button>' });
    ov.el.querySelector('[data-y]').onclick = () => {
      const q = body.querySelector('[data-q]').value.trim(); const opts = $$('[data-o] input', body).map(i => i.value.trim()).filter(Boolean);
      if (!q || opts.length < 2) return H.toast('Soru ve en az 2 seçenek yaz');
      ov.close(); H.sendMsg({ kind: 'poll', body: q, meta: { opts } });
    };
  }

  /* ---------- sohbet özeti ---------- */
  const STOP = new Set('ve veya ile ama fakat ki de da bu şu o bir için gibi daha çok en mi mı mu mü ne ben sen biz siz onlar var yok evet hayır tamam olur oldu olsun şey diye kadar sonra önce şimdi hep her hiç değil değilim benim senin onun bunu şunu bana sana ona bize size zaten artık yani işte abi kanka hadi tabi tabii bence gerek lazım nasıl neden niye nerede ne zaman kim hangi mısın misin musun müsün mıyım miyim çünkü the and you'.split(' '));
  function summary(c) {
    const all = H.visibleMsgs(c).filter(m => !m.deleted);
    const since = S.prevRead?.[c];
    let ms = since ? all.filter(m => m.created_at > since && m.sender !== S.me.id) : [];
    let note = 'Sen yokken';
    if (ms.length < 3) { ms = all.slice(-60); note = 'Son konuşmalarda'; }
    if (!ms.length) return H.sheet('Sohbet özeti', '<div>Özetlenecek mesaj yok.</div>');
    const by = {}; const kinds = {}; const words = {};
    ms.forEach(m => { by[m.sender] = (by[m.sender] || 0) + 1; kinds[m.kind] = (kinds[m.kind] || 0) + 1; (m.body || '').toLowerCase().replace(/https?:\S+/g, '').match(/[a-zçğıöşü]{4,}/g)?.forEach(w => { if (!STOP.has(w)) words[w] = (words[w] || 0) + 1; }); });
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]);
    const kw = Object.entries(words).sort((a, b) => b[1] - a[1]).filter(([, n]) => n > 1).slice(0, 6).map(([w]) => w);
    const parts = [];
    parts.push(`${note} ${H.fmtFull(ms[0].created_at)} ile ${H.fmtT(ms[ms.length - 1].created_at)} arasında <b>${ms.length} mesaj</b> yazıldı.`);
    parts.push(`En çok ${top.slice(0, 3).map(([u, n]) => `<b>${esc(H.pname(u))}</b> (${n})`).join(', ')} konuştu.`);
    if (kw.length) parts.push(`Öne çıkan konular: <b>${kw.map(esc).join(', ')}</b>.`);
    const extra = []; if (kinds.image) extra.push(`${kinds.image} fotoğraf`); if (kinds.video) extra.push(`${kinds.video} video`); if (kinds.audio) extra.push(`${kinds.audio} sesli mesaj`); if (kinds.file) extra.push(`${kinds.file} belge`); if (kinds.location) extra.push(`${kinds.location} konum`); if (kinds.sticker || kinds.gif) extra.push(`${(kinds.sticker || 0) + (kinds.gif || 0)} çıkartma/GIF`);
    if (extra.length) parts.push(`Paylaşılanlar: ${extra.join(', ')}.`);
    const polls = ms.filter(m => m.kind === 'poll'); if (polls.length) parts.push(`Anket açıldı: “${esc(polls[polls.length - 1].body)}”.`);
    const calls = ms.filter(m => m.kind === 'call'); if (calls.length) parts.push(`${calls.length} arama yapıldı.`);
    const ment = ms.filter(m => H.mentionsMe(m)); if (ment.length) parts.push(`⚠️ Senden <b>${ment.length} kez</b> bahsedildi (${ment.map(m => esc(H.pname(m.sender))).filter((v, i, a) => a.indexOf(v) === i).join(', ')}).`);
    const q = ms.filter(m => m.kind === 'text' && /\?\s*$/.test(m.body || '')).slice(-2); if (q.length) parts.push(`Sorulan sorular: ${q.map(m => `“${esc(m.body.slice(0, 80))}”`).join(' · ')}.`);
    const highlights = ms.filter(m => m.kind === 'text' && (m.body || '').length > 25).sort((a, b) => ((S.reacts.get(b.id)?.size || 0) - (S.reacts.get(a.id)?.size || 0)) || b.body.length - a.body.length).slice(0, 3);
    H.sheet('Ben yokken ne konuşuldu?', `<div style="line-height:1.6">${parts.join(' ')}</div>${highlights.length ? `<div class="sec">Öne çıkan mesajlar</div>${highlights.map(m => `<div class="row" style="align-items:flex-start">${H.avHTML(S.prof.get(m.sender), 's')}<div class="mid"><div class="nm">${esc(H.pname(m.sender))}</div><div style="font-size:13px;color:var(--ink2)">${esc(m.body.slice(0, 200))}</div></div></div>`).join('')}` : ''}`);
  }

  /* ---------- grup istatistikleri ---------- */
  async function groupStats(c) {
    const ov = H.sheet('Grup istatistikleri · ' + esc(H.chatName(c)), '<div>Hesaplanıyor…</div>', { wide: true });
    let all = [], from = 0;
    while (from < 20000) { const { data } = await sb.from('messages').select('sender,kind,body,created_at').eq('chat', c).eq('deleted', false).range(from, from + 999); all.push(...(data || [])); if (!data || data.length < 1000) break; from += 1000; }
    const st = {}; const emo = /\p{Extended_Pictographic}/gu;
    const g = u => st[u] = st[u] || { n: 0, emoji: 0, media: 0, voice: 0, night: 0, morning: 0, words: 0, q: 0, sticker: 0, call: 0 };
    all.forEach(m => { const s = g(m.sender); s.n++; s.emoji += ((m.body || '').match(emo) || []).length; if (['image', 'video'].includes(m.kind)) s.media++; if (m.kind === 'audio') s.voice++; if (['sticker', 'gif'].includes(m.kind)) s.sticker++; if (m.kind === 'call') s.call++; const hr = new Date(m.created_at).getHours(); if (hr < 5) s.night++; if (hr >= 5 && hr < 9) s.morning++; s.words += (m.body || '').split(/\s+/).filter(Boolean).length; if (/\?/.test(m.body || '')) s.q++; });
    const best = (k, min = 1) => { const e = Object.entries(st).sort((a, b) => b[1][k] - a[1][k])[0]; return e && e[1][k] >= min ? e : null; };
    const badges = [['n', '🗣️', 'Geveze', 'en çok mesaj'], ['emoji', '😂', 'Emoji Kralı', 'en çok emoji'], ['media', '📸', 'Fotoğrafçı', 'en çok fotoğraf/video'], ['voice', '🎙️', 'Radyo Spikeri', 'en çok sesli mesaj'], ['sticker', '✨', 'Çıkartma Ustası', 'en çok çıkartma/GIF'], ['night', '🦉', 'Gece Kuşu', 'gece 00-05 arası en aktif'], ['morning', '🐓', 'Erkenci', 'sabah 05-09 arası en aktif'], ['q', '❓', 'Meraklı', 'en çok soru soran'], ['call', '📞', 'Telefoncu', 'en çok arama başlatan']]
      .map(([k, e, t, d]) => { const b = best(k); return b ? `<div class="badgecard">${H.avHTML(S.prof.get(b[0]), 's')}<span class="e">${e}</span><div style="flex:1"><b>${t}</b><div style="font-size:12px;color:var(--ink2)">${esc(H.pname(b[0]))} · ${d} (${b[1][k]})</div></div></div>` : ''; }).join('');
    const days = {}; all.forEach(m => { const d = m.created_at.slice(0, 10); days[d] = (days[d] || 0) + 1; }); const busiest = Object.entries(days).sort((a, b) => b[1] - a[1])[0];
    const hours = Array(24).fill(0); all.forEach(m => hours[new Date(m.created_at).getHours()]++); const mxh = Math.max(1, ...hours);
    const rank = Object.entries(st).sort((a, b) => b[1].n - a[1].n);
    ov.body.innerHTML = `<div class="stat"><div><b>${all.length}</b><span>mesaj</span></div><div><b>${Object.keys(st).length}</b><span>konuşan kişi</span></div><div><b>${all.filter(m => ['image', 'video'].includes(m.kind)).length}</b><span>medya</span></div><div><b>${busiest ? new Date(busiest[0]).toLocaleDateString('tr-TR') : '-'}</b><span>en hareketli gün${busiest ? ` (${busiest[1]})` : ''}</span></div></div>
      <div class="sec">Rozetler</div>${badges || '<div style="color:var(--ink3)">Henüz yeterli mesaj yok</div>'}
      <div class="sec">⏰ Saatlere göre</div><div style="display:flex;align-items:flex-end;gap:2px;height:80px">${hours.map((n, i) => `<div title="${i}:00 · ${n}" style="flex:1;height:${Math.max(3, n / mxh * 100)}%;background:var(--accg);border-radius:3px 3px 0 0;opacity:${.35 + n / mxh * .65}"></div>`).join('')}</div><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink3)"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
      <div class="sec">Sıralama</div>${rank.map(([u, s], i) => `<div class="row">${i + 1}. ${H.avHTML(S.prof.get(u), 's')}<div class="mid"><div class="nm">${esc(H.pname(u))}</div><div style="height:6px;background:var(--panel2);border-radius:4px;margin-top:4px"><div style="height:100%;width:${s.n / rank[0][1].n * 100}%;background:var(--accg);border-radius:4px"></div></div></div><b>${s.n}</b></div>`).join('')}`;
  }

  /* ---------- hikâye / durum ---------- */
  const BGS = ['linear-gradient(135deg,#1e3a8a,#3b9dff)', 'linear-gradient(135deg,#00b4db,#0083b0)', 'linear-gradient(135deg,#f7971e,#ffd200)', 'linear-gradient(135deg,#11998e,#38ef7d)', 'linear-gradient(135deg,#232526,#414345)', 'linear-gradient(135deg,#ee0979,#ff6a00)'];
  function addStory() {
    let bg = BGS[0];
    const body = h(`<div style="display:flex;flex-direction:column;gap:10px"><div style="color:var(--ink2);font-size:13px">Durumun 24 saat sonra kendiliğinden kaybolur.</div><button class="btn" data-m>📷 Fotoğraf / video paylaş</button><div class="sec">veya yazı</div><div data-pv style="height:180px;border-radius:16px;display:flex;align-items:center;justify-content:center;padding:16px;color:#fff;font-weight:800;font-size:22px;text-align:center;background:${bg}"><textarea data-t placeholder="Bir şey yaz…" maxlength="250" style="background:none;border:0;color:#fff;text-align:center;font-weight:800;font-size:22px;resize:none;height:100%"></textarea></div><div class="seg">${BGS.map((b, i) => `<button data-bg="${i}" style="background:${b};width:34px;height:34px;border-radius:50%;padding:0"></button>`).join('')}</div><button class="btn ghost" data-s>Yazıyı paylaş</button></div>`);
    const ov = H.sheet('Durum paylaş', body);
    $$('[data-bg]', body).forEach(b => b.onclick = () => { bg = BGS[+b.dataset.bg]; body.querySelector('[data-pv]').style.background = bg; });
    body.querySelector('[data-s]').onclick = async () => { const t = body.querySelector('[data-t]').value.trim(); if (!t) return; ov.close(); const { error } = await sb.from('stories').insert({ user_id: S.me.id, kind: 'text', body: t, bg }); if (error) H.errT(error); else H.toast('Durum paylaşıldı ✓'); };
    body.querySelector('[data-m]').onclick = async () => {
      const f = await H.pickFile('image/*,video/*'); if (!f.length) return; ov.close();
      const go = async (file, cap) => { try { H.toast('Yükleniyor…'); const { url, path } = await H.upload(file); const { error } = await sb.from('stories').insert({ user_id: S.me.id, kind: file.type.startsWith('video') ? 'video' : 'image', body: cap, file_url: url, file_path: path }); if (error) throw error; H.toast('Durum paylaşıldı ✓'); } catch (e) { H.errT(e); } };
      hkMedia.compose([f[0]], { mode: 'story', maxDur: 60, okText: 'Paylaş', onSend: list => list[0] && go(list[0].file, list[0].caption) });
    };
  }
  const REACTS = ['❤️', '😂', '😮', '😢', '👏', '🔥'];
  function viewStories(uid, by, order, startId) {
    const users = order ? order.slice(order.indexOf(uid)) : [uid];
    let ui = 0, si = Math.max(0, startId ? (by[uid] || []).findIndex(s => s.id === startId) : 0), timer = null, prog = 0, dur = 5000, closed = false;
    const holds = new Set(); const paused = () => holds.size > 0;
    const el = h(`<div class="sv in"><div class="svbg"></div><div class="frame"><div class="bars"></div><div class="hd"></div><div class="content"></div><div class="nav" style="left:0" data-p></div><div class="nav" style="right:0" data-n></div><div class="ft"></div></div>
      <div class="vpanel"><div class="vgrab"><i></i></div><div class="vhead"></div><div class="vlist"></div></div></div>`);
    H.appEl.appendChild(el);
    const frame = el.querySelector('.frame'), bg = el.querySelector('.svbg'), panel = el.querySelector('.vpanel');
    const seen = new Set(JSON.parse(localStorage.getItem('hk-st-seen') || '[]'));
    const vid = () => el.querySelector('.content video');
    const setPause = (k, on) => { on ? holds.add(k) : holds.delete(k); const v = vid(); if (v) { if (paused()) v.pause(); else v.play().catch(() => { }); } };
    const close = () => {
      if (closed) return; closed = true; clearInterval(timer); vid()?.pause();
      localStorage.setItem('hk-st-seen', JSON.stringify([...seen].slice(-500)));
      el.classList.add('out'); frame.style.transition = 'transform .32s cubic-bezier(.3,.7,.3,1), opacity .32s'; frame.style.transform = `translateY(${Math.max(innerHeight * .9, 400)}px) scale(.7)`; frame.style.opacity = '0';
      setTimeout(() => { el.remove(); H.renderStories(); }, 330);
    };
    const cube = d => { if (D().body.classList.contains('anim-off')) return; frame.classList.remove('cubeN', 'cubeP'); void frame.offsetWidth; frame.classList.add(d > 0 ? 'cubeN' : 'cubeP'); setTimeout(() => frame.classList.remove('cubeN', 'cubeP'), 650); };
    const next = () => { const list = by[users[ui]]; if (si < list.length - 1) si++; else if (ui < users.length - 1) { ui++; si = 0; cube(1); } else return close(); show(); };
    const prev = () => { if (si > 0) si--; else if (ui > 0) { ui--; si = 0; cube(-1); } else prog = 0; show(); };

    /* ---- görenler paneli ---- */
    let views = [], vOpen = false;
    const renderViews = () => {
      const s = by[users[ui]][si];
      el.querySelector('.vhead').innerHTML = `<b>${I('eye')} ${views.length} görüntüleme</b>${views.some(v => v.reaction) ? `<span class="vre">${views.filter(v => v.reaction).length} tepki</span>` : ''}<button class="ib" data-vdel title="Hikâyeyi sil">${I('trash')}</button>`;
      el.querySelector('.vlist').innerHTML = views.length ? views.map(x => `<div class="row" data-u="${x.user_id}">${H.avHTML(S.prof.get(x.user_id), 's')}<div class="mid"><div class="nm">${esc(H.pname(x.user_id))}</div><div class="pv">${H.fmtT(x.viewed_at)}</div></div>${x.reaction ? `<span class="vr">${esc(x.reaction)}</span>` : ''}</div>`).join('') : `<div class="vempty">${I('eye')}<div>Henüz kimse görmedi</div><small>Hikâyeni görenler burada sırayla listelenir.</small></div>`;
      el.querySelector('[data-vdel]').onclick = () => delStory(s);
      $$('.vlist .row', el).forEach(r => r.onclick = () => { closeViews(); close(); setTimeout(() => hkSocial.profile(r.dataset.u), 340); });
    };
    const openViews = () => { if (users[ui] !== S.me.id) return; vOpen = true; setPause('views', true); renderViews(); panel.style.transform = ''; frame.style.transform = ''; el.classList.add('vopen'); };
    const closeViews = () => { vOpen = false; panel.style.transform = ''; frame.style.transform = ''; el.classList.remove('vopen'); setPause('views', false); };
    const delStory = async s => {
      if (!await H.ask('Bu hikâye silinsin mi?', 'Sil')) return;
      const list = by[users[ui]];
      const { error } = await sb.from('stories').delete().eq('id', s.id); if (error) return H.errT(error);
      if (s.file_path) H.rmMedia(s.file_path);
      S.stories = S.stories.filter(x => x.id !== s.id);
      list.splice(si, 1); closeViews(); H.toast('Hikâye silindi');
      if (!list.length) return close(); si = Math.min(si, list.length - 1); show();
    };

    const show = async () => {
      clearInterval(timer); prog = 0; const u = users[ui]; const list = by[u]; const s = list[si]; const mine = u === S.me.id;
      seen.add(s.id); if (!mine) sb.from('story_views').insert({ story_id: s.id, user_id: S.me.id }).then(() => { });
      el.querySelector('.bars').innerHTML = list.map((_, i) => `<i><b style="width:${i < si ? 100 : 0}%"></b></i>`).join('');
      el.querySelector('.hd').innerHTML = `<span data-prof style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;cursor:pointer">${H.avHTML(S.prof.get(u), 's')}<span style="min-width:0"><b>${esc(mine ? 'Hikâyem' : H.pname(u))}</b><span class="tm">${H.fmtT(s.created_at)}</span></span></span><button class="ib" data-mute title="Ses" style="${s.kind === 'video' ? '' : 'display:none'}">${I('vol')}</button><button class="ib" data-x>${I('x')}</button>`;
      el.querySelector('[data-prof]').onclick = () => { close(); setTimeout(() => hkSocial.profile(u), 340); };
      const ct = el.querySelector('.content');
      dur = 5000;
      if (s.kind === 'text') ct.innerHTML = `<div class="txtst" style="background:${esc(s.bg || BGS[0])}">${esc(s.body)}</div>`;
      else if (s.kind === 'image') { ct.innerHTML = `<div class="stload"></div><img src="${esc(s.file_url)}" alt="">${s.body ? `<div class="stcap">${esc(s.body)}</div>` : ''}`; const im = ct.querySelector('img'); setPause('load', true); im.onload = im.onerror = () => { ct.querySelector('.stload')?.remove(); setPause('load', false); }; }
      else {
        ct.innerHTML = `<div class="stload"></div><video src="${esc(s.file_url)}" playsinline ${localStorage.getItem('hk-st-mute') === '1' ? 'muted' : ''}></video>${s.body ? `<div class="stcap">${esc(s.body)}</div>` : ''}`;
        const v = ct.querySelector('video'); dur = 15000; setPause('load', true);
        v.onloadedmetadata = () => dur = Math.min(60000, (v.duration || 15) * 1000);
        v.oncanplay = () => { ct.querySelector('.stload')?.remove(); setPause('load', false); };
        v.onerror = () => { ct.querySelector('.stload')?.remove(); setPause('load', false); };
        v.play().catch(() => { v.muted = true; v.play().catch(() => { }); });
        const mb = el.querySelector('[data-mute]'); const upd = () => mb.innerHTML = I(v.muted ? 'mute' : 'vol'); upd();
        mb.onclick = e => { e.stopPropagation(); v.muted = !v.muted; localStorage.setItem('hk-st-mute', v.muted ? '1' : '0'); upd(); };
      }
      const ft = el.querySelector('.ft');
      if (mine) {
        ft.innerHTML = `<button class="vbtn" data-v><span class="up">${I('up')}</span>${I('eye')} <b data-vc>…</b> görüntüleme</button>`;
        ft.querySelector('[data-v]').onclick = e => { e.stopPropagation(); openViews(); };
        const sid = s.id; const { data } = await sb.from('story_views').select('*').eq('story_id', sid).order('viewed_at', { ascending: false });
        if (by[users[ui]][si]?.id !== sid) return;
        views = (data || []).filter(x => x.user_id !== S.me.id); ft.querySelector('[data-vc]').textContent = views.length;
        if (vOpen) renderViews();
      } else {
        const my = (await sb.from('story_views').select('reaction').eq('story_id', s.id).eq('user_id', S.me.id).maybeSingle()).data;
        ft.innerHTML = `<div class="sreacts hide">${REACTS.map(r => `<button data-r="${r}">${r}</button>`).join('')}</div><input placeholder="Yanıtla…" maxlength="500"><button class="ib heart ${my?.reaction ? 'on' : ''}" data-h title="Beğen">${I('heart')}</button><button class="ib" data-send title="Gönder">${I('send')}</button>`;
        const inp = ft.querySelector('input'), sr = ft.querySelector('.sreacts');
        inp.onfocus = () => { setPause('type', true); sr.classList.remove('hide'); };
        inp.onblur = () => setTimeout(() => { setPause('type', false); sr.classList.add('hide'); }, 150);
        const sm = { id: s.id, owner: u, kind: s.kind, url: s.file_url || null, text: s.kind === 'text' ? (s.body || '').slice(0, 120) : null, bg: s.bg || null, exp: s.expires_at || null };
        const react = async r => {
          const { error } = await sb.from('story_views').upsert({ story_id: s.id, user_id: S.me.id, reaction: r }, { onConflict: 'story_id,user_id' });
          if (error) return H.errT(error);
          H.sendMsg({ kind: 'text', body: r, meta: { story: { ...sm, react: true } }, noReply: true }, H.dmId(S.me.id, u));
          ft.querySelector('[data-h]').classList.add('on'); burst(r); H.vib?.(20);
        };
        const send = () => { const t = inp.value.trim(); if (!t) return; H.sendMsg({ kind: 'text', body: t, meta: { story: sm }, noReply: true }, H.dmId(S.me.id, u)); inp.value = ''; inp.blur(); H.toast('Yanıt gönderildi'); };
        ft.querySelector('[data-send]').onclick = send; inp.onkeydown = e => { if (e.key === 'Enter') send(); };
        ft.querySelector('[data-h]').onclick = e => { e.stopPropagation(); react('❤️'); };
        $$('[data-r]', sr).forEach(b => b.onpointerdown = e => { e.preventDefault(); react(b.dataset.r); inp.blur(); });
      }
      el.querySelector('[data-x]').onclick = close;
      const bar = el.querySelectorAll('.bars b')[si];
      timer = setInterval(() => { if (paused() || closed) return; prog += 100; bar.style.width = Math.min(100, prog / dur * 100) + '%'; if (prog >= dur) next(); }, 100);
    };
    function burst(r) { for (let i = 0; i < 9; i++) { const b = h(`<span class="sburst">${r}</span>`); b.style.left = 40 + Math.random() * 20 + '%'; b.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); b.style.animationDelay = i * 45 + 'ms'; frame.appendChild(b); setTimeout(() => b.remove(), 1400); } }

    /* ---- dokunma / kaydırma ---- */
    let sx = 0, sy = 0, dy = 0, drag = null, moved = false, downT = 0;
    frame.addEventListener('pointerdown', e => {
      if (e.target.closest('input,button,.ft')) return;
      sx = e.clientX; sy = e.clientY; dy = 0; drag = 'pending'; moved = false; downT = Date.now(); setPause('hold', true);
      try { frame.setPointerCapture(e.pointerId); } catch (_) { }
    });
    frame.addEventListener('pointermove', e => {
      if (!drag) return; const ddx = e.clientX - sx, ddy = e.clientY - sy;
      if (drag === 'pending') { if (Math.abs(ddy) > 10 && Math.abs(ddy) > Math.abs(ddx)) { drag = vOpen ? 'panel' : 'v'; moved = true; frame.style.transition = 'none'; panel.style.transition = 'none'; } else if (Math.abs(ddx) > 10) { moved = true; drag = 'h'; } else return; }
      if (drag === 'v') {
        dy = ddy;
        if (dy > 0) { frame.style.transform = `translateY(${dy}px) scale(${Math.max(.75, 1 - dy / 1400)})`; frame.style.borderRadius = Math.min(24, dy / 6) + 'px'; bg.style.opacity = Math.max(.15, 1 - dy / 500); }
        else if (users[ui] === S.me.id) { const p = Math.min(1, -dy / 260); panel.style.transform = `translateY(${100 - p * 100}%)`; frame.style.transform = `translateY(${dy * .35}px) scale(${1 - p * .1})`; }
      } else if (drag === 'panel') { dy = Math.max(0, ddy); panel.style.transform = `translateY(${dy}px)`; }
    });
    const end = e => {
      if (!drag) return; const d = drag; drag = null; setPause('hold', false);
      frame.style.transition = ''; panel.style.transition = ''; frame.style.borderRadius = ''; bg.style.opacity = '';
      if (d === 'v') { if (dy > 110) return close(); if (dy < -70 && users[ui] === S.me.id) return openViews(); frame.style.transform = ''; panel.style.transform = ''; return; }
      if (d === 'panel') { if (dy > 90) closeViews(); else panel.style.transform = ''; return; }
      if (d === 'h' && Math.abs(e.clientX - sx) > 60) { (e.clientX - sx < 0 ? next : prev)(); return; }
      if (!moved && vOpen) return closeViews();
      if (!moved && Date.now() - downT < 280) { const r = frame.getBoundingClientRect(); (e.clientX - r.left < r.width * .33 ? prev : next)(); }
    };
    frame.addEventListener('pointerup', end); frame.addEventListener('pointercancel', end);
    /* panel: tutamaçtan veya liste en üstteyken aşağı çek */
    let py = 0, pdrag = false, pdy = 0;
    panel.addEventListener('pointerdown', e => { const lst = el.querySelector('.vlist'); if (e.target.closest('button,.row') && !e.target.closest('.vgrab')) return; if (lst.scrollTop > 0 && !e.target.closest('.vgrab,.vhead')) return; py = e.clientY; pdrag = true; pdy = 0; panel.style.transition = 'none'; });
    panel.addEventListener('pointermove', e => { if (!pdrag) return; pdy = Math.max(0, e.clientY - py); if (pdy > 6) panel.style.transform = `translateY(${pdy}px)`; });
    const pend = () => { if (!pdrag) return; pdrag = false; panel.style.transition = ''; if (pdy > 90) closeViews(); else panel.style.transform = ''; };
    panel.addEventListener('pointerup', pend); panel.addEventListener('pointercancel', pend);
    el.querySelector('.svbg').onclick = () => vOpen ? closeViews() : close();
    const onKey = e => { if (!document.body.contains(el)) return D().removeEventListener('keydown', onKey); if (e.key === 'Escape') { vOpen ? closeViews() : close(); } else if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); };
    D().addEventListener('keydown', onKey);
    el.closeTop = () => { vOpen ? closeViews() : close(); return true; };
    setTimeout(() => el.classList.remove('in'), 400);
    show();
  }

  return { wireRecord, wirePTT, camera, editor, squareCrop, makeSticker, location, poll, summary, groupStats, addStory, viewStories, blurTrack };
})();
