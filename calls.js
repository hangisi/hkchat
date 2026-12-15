/* HK CHAT — sesli / görüntülü arama (WebRTC, birebir ve grup) */
'use strict';
const hkCalls = (() => {
  const H = window.HK; const { S, sb, $, $$, h, esc, I } = H;
  const ICE = [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }
  ];
  let iceCache = null, iceAt = 0;
  async function getIce() {
    if (iceCache && Date.now() - iceAt < 6 * 3600e3) return iceCache;
    try {
      const r = await Promise.race([sb.functions.invoke('turn', { body: {} }), new Promise(res => setTimeout(() => res({}), 4000))]);
      const extra = r?.data?.iceServers || [];
      if (extra.length) { iceCache = [ICE[0], ...extra, ICE[1]]; iceAt = Date.now(); return iceCache; }
    } catch (e) { }
    return ICE;
  }
  let C = null;            // aktif arama
  let incoming = null;     // gelen arama
  const seenGroupCalls = new Set();
  const dismissed = new Set();
  let ringT = null;

  function init() { }
  const activeChat = () => C?.chat || null;

  /* ---------- medya ---------- */
  async function getMedia(video) {
    const a = { echoCancellation: true, noiseSuppression: H.S.prefs.noise !== false, autoGainControl: true };
    const v = { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' };
    const tries = video ? [{ audio: a, video: v }, { audio: a }, { video: v }] : [{ audio: a }];
    for (const c of tries) { try { return await navigator.mediaDevices.getUserMedia(c); } catch (e) { console.warn('gUM', c, e.name); if (e.name === 'NotAllowedError') { H.toast('Mikrofon/kamera izni verilmedi. Tarayıcı adres çubuğundaki kilit simgesinden izin ver.', 5000); break; } } }
    H.toast('Mikrofon bulunamadı; aramaya sadece dinleyici olarak katılıyorsun', 4000);
    return new MediaStream();
  }

  /* ---------- başlat / katıl ---------- */
  async function start(chat, video) {
    if (C) { if (C.chat === chat) return showUI(); return H.toast('Zaten bir aramadasın'); }
    const ch = S.chats.get(chat); if (!ch) return;
    if (ch.kind === 'dm') {
      if (ch.other === S.me.id) return H.toast('Kendini arayamazsın 🙂');
      if (S.blockedBy.has(ch.other) || S.blocks.has(ch.other)) return H.toast('Bu kişiyle arama yapılamaz');
    }
    if (!H.isDM(chat)) {
      const live = [...S.online].find(([u, s]) => s.call && s.call.chat === chat && u !== S.me.id);
      if (live) return join(chat, live[1].call.id, video);
    }
    const id = (H.isDM(chat) ? 'd' : 'g') + crypto.randomUUID().replace(/-/g, '').slice(0, 20);
    await enter({ id, chat, video, starter: true, group: !H.isDM(chat) });
    const m = await H.sendMsg({ kind: 'call', body: (C.group ? 'Grup ' : '') + (video ? 'görüntülü arama' : 'sesli arama'), meta: { callId: id, video, ringing: !C.group, group: C.group }, noReply: true }, chat);
    if (C && m) C.msgId = m.id;
    if (C && !C.group) { C.ringTimer = setTimeout(() => { if (C && !C.connectedAt) { C.result = 'missed'; leave(); } }, 45000); ringback(true); }
  }
  async function join(chat, id, video) {
    if (C) { if (C.id === id) return showUI(); await leave(); }
    stopIncoming();
    await enter({ id, chat, video, starter: false, group: !H.isDM(chat) });
  }
  async function enter(o) {
    C = { ...o, peers: new Map(), stream: null, camOn: false, micOn: true, screen: null, blur: null, startedAt: Date.now(), connectedAt: null, facing: 'user', remoteState: new Map() };
    showUI(true);
    const [st, ice] = await Promise.all([getMedia(o.video), getIce()]);
    C && (C.ice = ice); C ? C.stream = st : st.getTracks().forEach(t => t.stop());
    if (!C) { C?.stream?.getTracks().forEach(t => t.stop()); return; }
    C.camTrack = C.stream.getVideoTracks()[0] || null; C.camOn = !!C.camTrack;
    C.micTrack = C.stream.getAudioTracks()[0] || null; C.micOn = !!C.micTrack;
    renderUI();
    H.trackMe({ call: { id: C.id, chat: C.chat, video: !!o.video, ring: (!C.group && o.starter) ? [S.chats.get(C.chat).other] : null }, decline: null });
    const room = sb.channel('call-' + C.id, { config: { presence: { key: S.me.id }, broadcast: { self: false } } });
    C.room = room;
    room.on('presence', { event: 'sync' }, () => onRoomSync())
      .on('broadcast', { event: 'sig' }, ({ payload }) => onSig(payload))
      .on('broadcast', { event: 'st' }, ({ payload }) => { if (!C) return; C.remoteState.set(payload.from, payload); renderTiles(); })
      .subscribe(st => { if (st === 'SUBSCRIBED' && C) { room.track({ uid: S.me.id, at: Date.now() }); sendState(); } });
    C.tick = setInterval(updTimer, 1000);
    C.watch = setInterval(watchMedia, 1200);
    C.vad = setInterval(detectSpeaking, 250);
  }

  /* ---------- oda / eşler ---------- */
  function onRoomSync() {
    if (!C) return;
    const st = C.room.presenceState(); const ids = Object.keys(st).filter(k => k !== S.me.id);
    for (const pid of ids) if (!C.peers.has(pid)) { const p = makePeer(pid); if (S.me.id < pid) offer(p); }
    for (const pid of [...C.peers.keys()]) if (!ids.includes(pid)) dropPeer(pid);
    if (ids.length && !C.connectedAt) { C.connectedAt = Date.now(); clearTimeout(C.ringTimer); ringback(false); H.trackMe({ call: { ...myCall(), ring: null } }); if (C.msgId && C.starter && !C.group) sb.rpc('update_call', { p_id: C.msgId, p_body: C.video ? 'Görüntülü arama' : 'Sesli arama', p_meta: { ringing: false } }).then(() => { }); }
    if (!C.group && C.connectedAt && !ids.length) { setTimeout(() => { if (C && !Object.keys(C.room.presenceState()).some(k => k !== S.me.id)) { H.toast('Arama sona erdi'); leave(); } }, 2500); }
    renderTiles();
  }
  const myCall = () => ({ id: C.id, chat: C.chat, video: C.video });
  function makePeer(pid) {
    const pc = new RTCPeerConnection({ iceServers: C.ice || ICE, bundlePolicy: 'max-bundle' });
    const born = Date.now();
    const p = { id: pid, pc, stream: new MediaStream(), queue: [], tries: 0, offerT: null, discT: null, born };
    p.failT = setTimeout(() => { if (C && C.peers.get(pid) === p && pc.connectionState !== 'connected') { p.slow = true; renderTiles(); } }, 20000);
    C.peers.set(pid, p);
    pc.onicecandidate = e => { if (e.candidate) sig(pid, { cand: e.candidate.toJSON() }); };
    pc.ontrack = e => { if (!p.stream.getTracks().includes(e.track)) p.stream.addTrack(e.track); e.track.onunmute = () => renderTiles(); e.track.onmute = () => renderTiles(); renderTiles(); attachAnalyser(p); };
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState; renderTiles();
      if (s === 'connected') { clearTimeout(p.discT); p.tries = 0; p.slow = false; }
      if (s === 'failed') restart(p);
      if (s === 'disconnected') { clearTimeout(p.discT); p.discT = setTimeout(() => { if (pc.connectionState !== 'connected') restart(p); }, 5000); }
    };
    return p;
  }
  function localTrack(kind) { if (kind === 'audio') return C.micTrack; return C.screen?.track || C.blur?.track || (C.camOn ? C.camTrack : null); }
  async function offer(p, iceRestart) {
    try {
      const pc = p.pc;
      if (!pc.getTransceivers().length) { pc.addTransceiver(localTrack('audio') || 'audio', { direction: 'sendrecv', streams: [C.stream] }); pc.addTransceiver(localTrack('video') || 'video', { direction: 'sendrecv', streams: [C.stream] }); }
      const o = await pc.createOffer(iceRestart ? { iceRestart: true } : {}); await pc.setLocalDescription(o);
      sig(p.id, { sdp: pc.localDescription.toJSON() });
      clearTimeout(p.offerT); p.offerT = setTimeout(() => { if (C && C.peers.get(p.id) === p && pc.signalingState === 'have-local-offer' && p.tries++ < 4) offer(p, true); }, 6000);
    } catch (e) { console.warn('offer', e); }
  }
  function restart(p) {
    if (!C || C.peers.get(p.id) !== p) return;
    if (p.tries++ > 6) return;
    if (S.me.id < p.id) { try { p.pc.restartIce?.(); } catch (e) { } offer(p, true); }
    else sig(p.id, { restart: 1 });
  }
  async function onSig(m) {
    if (!C || m.to !== S.me.id) return;
    if (m.bye) { if (!C.group) { H.toast('Arama sona erdi'); leave(); } else dropPeer(m.from); return; }
    let p = C.peers.get(m.from); if (!p) p = makePeer(m.from);
    const pc = p.pc;
    try {
      if (m.restart && S.me.id < m.from) return offer(p, true);
      if (m.needvid) { if (C.camOn && !C.screen) { const lt = localTrack('video'); if (!lt || lt.readyState !== 'live' || lt.muted) await recoverCam(); else await setVideoTrack(); } return; }
      if (m.sdp) {
        if (m.sdp.type === 'offer') {
          if (pc.signalingState !== 'stable') { try { await pc.setLocalDescription({ type: 'rollback' }); } catch (e) { } }
          await pc.setRemoteDescription(m.sdp);
          for (const t of pc.getTransceivers()) { const k = t.receiver.track.kind; t.direction = 'sendrecv'; const lt = localTrack(k); if (t.sender.track !== lt) await t.sender.replaceTrack(lt); try { t.sender.setStreams?.(C.stream); } catch (e) { } }
          const a = await pc.createAnswer(); await pc.setLocalDescription(a);
          sig(m.from, { sdp: pc.localDescription.toJSON() });
        } else if (m.sdp.type === 'answer' && pc.signalingState === 'have-local-offer') { await pc.setRemoteDescription(m.sdp); clearTimeout(p.offerT); }
        for (const c of p.queue.splice(0)) await pc.addIceCandidate(c).catch(() => { });
      } else if (m.cand) {
        if (pc.remoteDescription) await pc.addIceCandidate(m.cand).catch(() => { }); else p.queue.push(m.cand);
      }
    } catch (e) { console.warn('sig', e); }
  }
  function sig(to, data) { C?.room?.send({ type: 'broadcast', event: 'sig', payload: { from: S.me.id, to, ...data } }); }
  function sendState() { C?.room?.send({ type: 'broadcast', event: 'st', payload: { from: S.me.id, cam: !!localTrack('video'), mic: C.micOn && !!C.micTrack, screen: !!C.screen } }); }
  function dropPeer(pid) { const p = C.peers.get(pid); if (!p) return; clearTimeout(p.offerT); clearTimeout(p.failT); clearTimeout(p.discT); try { p.pc.close(); } catch (e) { } C.peers.delete(pid); C.remoteState.delete(pid); }
  async function setVideoTrack() { const t = localTrack('video'); for (const p of C.peers.values()) { const tr = p.pc.getTransceivers().find(x => x.receiver.track.kind === 'video'); if (tr) await tr.sender.replaceTrack(t).catch(() => { }); } sendState(); renderTiles(); }
  async function setAudioTrack() { for (const p of C.peers.values()) { const tr = p.pc.getTransceivers().find(x => x.receiver.track.kind === 'audio'); if (tr) await tr.sender.replaceTrack(C.micTrack).catch(() => { }); } }

  /* ---------- konuşan tespiti ---------- */
  function attachAnalyser(p) {
    if (p.an || !p.stream.getAudioTracks().length) return;
    try { const a = H.actx(); const src = a.createMediaStreamSource(new MediaStream(p.stream.getAudioTracks())); const an = a.createAnalyser(); an.fftSize = 256; src.connect(an); p.an = an; p.buf = new Uint8Array(an.frequencyBinCount); } catch (e) { }
  }
  function detectSpeaking() {
    if (!C) return;
    for (const p of C.peers.values()) { if (!p.an) { attachAnalyser(p); continue; } p.an.getByteFrequencyData(p.buf); const v = p.buf.reduce((a, b) => a + b, 0) / p.buf.length; $(`#call .tile[data-p="${p.id}"]`)?.classList.toggle('speaking', v > 18); }
  }

  /* ---------- kontroller ---------- */
  function toggleMic() {
    if (!C.micTrack) return H.toast('Mikrofon yok');
    C.micOn = !C.micOn; C.micTrack.enabled = C.micOn; sendState(); renderUI(); H.vib(15);
  }
  async function toggleCam() {
    if (C.camOn) { C.camOn = false; stopBlur(); if (C.camTrack) C.camTrack.stop(); C.camTrack = null; }
    else {
      try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: C.facing, width: { ideal: 1280 }, height: { ideal: 720 } } }); C.camTrack = s.getVideoTracks()[0]; C.camOn = true; C.video = true; H.trackMe({ call: { ...myCall() } }); }
      catch (e) { return H.toast('Kamera açılamadı: ' + e.name); }
    }
    await setVideoTrack(); renderUI();
  }
  async function flipCam() {
    if (!C.camOn) return; C.facing = C.facing === 'user' ? 'environment' : 'user';
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: C.facing } } }); const old = C.camTrack; C.camTrack = s.getVideoTracks()[0]; old?.stop(); if (C.blur) { stopBlur(); await toggleBlur(); } else await setVideoTrack(); renderUI(); }
    catch (e) { C.facing = C.facing === 'user' ? 'environment' : 'user'; H.toast('Başka kamera bulunamadı'); }
  }
  const canScreen = () => !!navigator.mediaDevices?.getDisplayMedia && !/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  async function toggleScreen() {
    if (C.screen) { C.screen.track.stop(); C.screen = null; await setVideoTrack(); renderUI(); return; }
    if (!navigator.mediaDevices.getDisplayMedia) return H.toast('Bu cihaz ekran paylaşımını desteklemiyor (bilgisayarda Chrome/Edge kullan)');
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: false });
      const t = s.getVideoTracks()[0]; t.contentHint = 'detail'; C.screen = { track: t };
      t.onended = () => { if (C?.screen?.track === t) { C.screen = null; setVideoTrack(); renderUI(); } };
      await setVideoTrack(); renderUI(); H.toast('🖥️ Ekranın paylaşılıyor');
    } catch (e) { if (e.name !== 'NotAllowedError') H.toast('Ekran paylaşılamadı'); }
  }
  async function toggleBlur() {
    if (C.blur) { stopBlur(); await setVideoTrack(); renderUI(); return; }
    if (!C.camOn || !C.camTrack) return H.toast('Önce kamerayı aç');
    H.toast('Arka plan bulanıklaştırılıyor…');
    try { C.blur = await hkExtras.blurTrack(C.camTrack); await setVideoTrack(); renderUI(); }
    catch (e) { console.warn(e); C.blur = null; H.toast('Bulanıklaştırma bu cihazda çalışmadı'); }
  }
  function stopBlur() { if (C?.blur) { C.blur.stop(); C.blur = null; } }

  async function leave() {
    if (!C) return; const c = C; C = null;
    clearTimeout(c.ringTimer); clearInterval(c.tick); clearInterval(c.watch); clearInterval(c.vad); ringback(false);
    const dur = c.connectedAt ? Math.round((Date.now() - c.connectedAt) / 1000) : 0;
    if (c.msgId && c.starter) {
      const v = c.video ? 'görüntülü' : 'sesli';
      let body, meta;
      if (c.group) { body = `Grup ${v} araması`; meta = { dur }; }
      else if (dur) { body = c.video ? 'Görüntülü arama' : 'Sesli arama'; meta = { dur, ringing: false }; }
      else if (c.result === 'declined') { body = 'Arama reddedildi'; meta = { ringing: false }; }
      else { body = `Cevapsız ${v} arama`; meta = { missed: true, ringing: false, to: [S.chats.get(c.chat)?.other] }; }
      sb.rpc('update_call', { p_id: c.msgId, p_body: body, p_meta: meta }).then(() => { });
    }
    if (!c.group) for (const pid of c.peers.keys()) { try { c.room?.send({ type: 'broadcast', event: 'sig', payload: { from: S.me.id, to: pid, bye: 1 } }); } catch (e) { } }
    if (!c.group && c.peers.size) await new Promise(r => setTimeout(r, 200));
    for (const p of c.peers.values()) { try { p.pc.close(); } catch (e) { } }
    c.blur?.stop(); c.screen?.track.stop(); c.stream?.getTracks().forEach(t => t.stop()); c.camTrack?.stop();
    try { await c.room?.untrack(); } catch (e) { } try { sb.removeChannel(c.room); } catch (e) { }
    H.trackMe({ call: null });
    $('#call')?.remove(); H.renderCallBanner(); H.renderList();
    H.beep([[480, .15], [360, .25]], .08);
  }

  /* ---------- arayüz ---------- */
  function showUI(fresh) { const el = $('#call'); if (el) { el.classList.remove('mini'); return; } renderUI(); }
  function renderUI() {
    if (!C) return;
    let el = $('#call');
    if (!el) { el = h(`<div id="call"><div class="chead"><div class="t"><b></b><span></span></div><div class="acts"><button class="ib" data-a="chat" title="Arama sırasında sohbet">${I('chat')}</button><button class="ib" data-a="mini" title="Küçült">${I('down')}</button></div></div><div class="vids"></div><div class="cbar"></div></div>`); H.appEl.appendChild(el); el.addEventListener('click', e => { if (el.classList.contains('mini') && !e.target.closest('button')) el.classList.remove('mini'); }); }
    el.querySelector('.chead b').textContent = H.chatName(C.chat);
    el.querySelector('[data-a=chat]').onclick = () => { el.classList.add('mini'); H.openChat(C.chat); };
    el.querySelector('[data-a=mini]').onclick = () => el.classList.add('mini');
    const vid = !!localTrack('video');
    el.querySelector('.cbar').innerHTML = `
      <button class="ib ${C.micOn ? '' : 'off'}" data-c="mic" title="Mikrofon">${I(C.micOn ? 'mic' : 'micoff')}</button>
      <button class="ib ${C.camOn ? '' : 'off'}" data-c="cam" title="Kamera">${I(C.camOn ? 'video' : 'camoff')}</button>
      ${C.camOn ? `<button class="ib" data-c="flip" title="Kamerayı çevir">${I('flip')}</button><button class="ib ${C.blur ? 'off' : ''}" data-c="blur" title="Arka planı bulanıklaştır">${I('blur')}</button>` : ''}
      ${canScreen() ? `<button class="ib ${C.screen ? 'off' : ''}" data-c="screen" title="Ekran paylaş">${I('screen')}</button>` : ''}
      <button class="ib end" data-c="end" title="Kapat">${I('phoneoff')}</button>`;
    el.querySelector('[data-c=mic]').onclick = toggleMic;
    el.querySelector('[data-c=cam]').onclick = toggleCam;
    el.querySelector('[data-c=flip]')?.addEventListener('click', flipCam);
    el.querySelector('[data-c=blur]')?.addEventListener('click', toggleBlur);
    el.querySelector('[data-c=screen]')?.addEventListener('click', toggleScreen);
    el.querySelector('[data-c=end]').onclick = () => leave();
    renderTiles(); updTimer();
  }
  function updTimer() {
    const s = $('#call .chead span'); if (!s || !C) return;
    if (C.connectedAt) s.textContent = (C.group ? `${C.peers.size + 1} kişi · ` : '') + H.fmtDur((Date.now() - C.connectedAt) / 1000);
    else s.textContent = C.group ? 'Diğerlerinin katılması bekleniyor…' : (C.starter ? 'Çalıyor…' : 'Bağlanıyor…');
  }
  /* iPhone: kendi görüntümüz bazen boş kalıyor (oynatma engeli, kameranın arka planda kapanması, Safari'nin çizmemesi).
     Görüntüyü bağla, düzenli kontrol et; gerekirse yeniden bağla ya da kamerayı yeniden aç. */
  function bindLocal(v, lt) {
    v._t = lt; v._at = Date.now(); v._rb = 0;
    v.srcObject = lt ? new MediaStream([lt]) : null;
    if (lt) { v.onloadedmetadata = () => v.play().catch(() => { }); v.play().catch(() => { }); }
  }
  async function recoverCam(fromTap) {
    if (!C || C.screen || C._recov) return; C._recov = true;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: C.facing, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (!C) { s.getTracks().forEach(t => t.stop()); return; }
      const old = C.camTrack; C.camTrack = s.getVideoTracks()[0]; C.camOn = true; if (old && old !== C.camTrack) old.stop();
      if (C.blur) { stopBlur(); await toggleBlur(); } else await setVideoTrack();
      const fx = $('#call .camfix'); if (fx) fx.outerHTML = '';
    } catch (e) { if (fromTap) H.toast('Kamera açılamadı: ' + (e.name === 'NotAllowedError' ? 'izin verilmedi (Ayarlar → Safari → Kamera)' : e.name === 'NotReadableError' ? 'başka bir uygulama kamerayı kullanıyor' : e.message)); }
    finally { if (C) C._recov = false; }
  }
  function camFix() {
    const el = $('#call'); if (!el || el.querySelector('.camfix')) return;
    const b = h(`<button class="camfix">${I('video')} Görüntün gelmiyor mu? Dokun</button>`);
    b.onclick = () => { b.outerHTML = ''; recoverCam(true); };
    el.appendChild(b);
  }
  function watchMedia() {
    if (!C || !$('#call')) return;
    $$('#call video, #call audio').forEach(m => { if (m.srcObject && m.paused && m.srcObject.getTracks().some(t => t.readyState === 'live')) m.play().catch(() => { if (m.tagName === 'AUDIO') showUnlock(); }); });
    if (!C._stAt || Date.now() - C._stAt > 5000) { C._stAt = Date.now(); sendState(); }
    for (const [k, p] of C.peers) {
      const rv = $(`#call .tile[data-p="${k}"] video`); const rs = C.remoteState.get(k);
      if (!rv || rs?.cam === false || !p.stream.getVideoTracks().length || p.pc.connectionState !== 'connected') continue;
      if (rv.videoWidth) { p._nv = 0; continue; }
      if (!rv._at || Date.now() - rv._at < 4000) continue;
      rv._at = Date.now(); rv._rb = (rv._rb || 0) + 1;
      const vts = p.stream.getVideoTracks().filter(x => x.readyState !== 'ended');
      if (rv._rb <= 2 && vts.length) { rv.srcObject = null; rv.srcObject = new MediaStream(vts); rv.play().catch(() => { }); }
      else if (!p._nvAt || Date.now() - p._nvAt > 15000) { p._nvAt = Date.now(); sig(k, { needvid: 1 }); if (rv._rb > 4) restart(p); }
    }
    const lt = localTrack('video'); const v = $('#call .tile[data-p="me"] video');
    if (C.camOn && !C.screen && C.camTrack && C.camTrack.readyState === 'ended') { recoverCam(); return; }
    if (!lt || !v || lt.readyState !== 'live') return;
    if (v._t !== lt) return bindLocal(v, lt);
    if (!v.videoWidth && Date.now() - v._at > 2500) {
      if (v._rb < 2) { v._rb++; v._at = Date.now(); v.srcObject = null; v.srcObject = new MediaStream([lt]); v.play().catch(() => { }); }
      else camFix();
    } else if (v.videoWidth) { const fx = $('#call .camfix'); if (fx) fx.outerHTML = ''; }
  }
  let rtT = 0; function renderTilesSoon() { clearTimeout(rtT); rtT = setTimeout(renderTiles, 60); }
  function renderTiles() {
    const box = $('#call .vids'); if (!box || !C) return;
    const n = C.peers.size + 1; const cols = n <= 1 ? 1 : n <= 4 ? 2 : 3;
    box.style.gridTemplateColumns = `repeat(${W().innerWidth < 600 && n === 2 ? 1 : cols},1fr)`;
    const want = ['me', ...C.peers.keys()];
    $$('.tile', box).forEach(t => { if (!want.includes(t.dataset.p)) t.remove(); });
    for (const k of want) {
      let t = box.querySelector(`.tile[data-p="${k}"]`);
      const me = k === 'me'; const uid = me ? S.me.id : k; const p = me ? null : C.peers.get(k);
      if (!t) { t = h(`<div class="tile ${me ? 'me' : ''}" data-p="${k}"><video autoplay playsinline muted></video>${me ? '' : '<audio autoplay></audio>'}${H.avHTML(S.prof.get(uid))}<div class="nm"></div><div class="cwarn hide"></div></div>`); box.appendChild(t); }
      const v = t.querySelector('video'); v.muted = true;
      const stream = me ? new MediaStream([localTrack('video')].filter(Boolean)) : p.stream;
      if (me) { const lt = localTrack('video'); if (v._t !== lt) { bindLocal(v, lt); } }
      else {
        const vts = p.stream.getVideoTracks().filter(x => x.readyState !== 'ended'); const vid = vts.map(x => x.id).join();
        if (v._n !== vid) { v._n = vid; v._at = Date.now(); v._rb = 0; v.srcObject = vts.length ? new MediaStream(vts) : null; v.onloadedmetadata = () => v.play().catch(() => { }); v.onresize = () => renderTilesSoon(); }
        if (v.srcObject && v.paused) v.play().catch(() => { });
        const au = t.querySelector('audio'); const ats = p.stream.getAudioTracks();
        if (au && ats.length && au._n !== ats.map(x => x.id).join()) { au._n = ats.map(x => x.id).join(); au.srcObject = new MediaStream(ats); }
        if (au && au.srcObject && au.paused) au.play().then(() => $('#call .unlock')?.remove()).catch(() => showUnlock());
        const w = t.querySelector('.cwarn'); const cs = p.pc.connectionState;
        const bad = cs === 'failed' || (p.slow && cs !== 'connected');
        w.classList.toggle('hide', !bad); if (bad) w.innerHTML = `<b>Bağlantı kurulamıyor</b><span>İnternetiniz bu aramaya izin vermiyor olabilir (ör. mobil veri ↔ başka ağ). Yeniden deneniyor…</span>`;
      }
      const rs = me ? null : C.remoteState.get(k);
      const hasVid = me ? (!!localTrack('video') && localTrack('video').readyState === 'live') : (rs?.cam !== false && (v.videoWidth > 0 || p.stream.getVideoTracks().some(x => x.readyState === 'live' && !x.muted)));
      v.style.visibility = hasVid ? 'visible' : 'hidden'; t.classList.toggle('hasvid', hasVid);
      t.classList.toggle('screen', me ? !!C.screen : !!rs?.screen);
      t.classList.toggle('ringing', !me && false);
      const st = me ? '' : (p.pc.connectionState === 'connected' ? '' : ' · bağlanıyor…');
      const mic = me ? C.micOn : rs?.mic !== false;
      t.querySelector('.nm').innerHTML = `${mic ? '' : '<svg class="nmic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#ff6b81" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 12 4.9M19 11v0M12 18v3M3 3l18 18"/></svg>'} ${esc(me ? 'Sen' : H.pname(uid))}${rs?.screen ? ' · ekran paylaşıyor' : ''}${st}`;
    }
    if (!C.peers.size && !C.group && C.starter) { const t = box.querySelector('.tile[data-p="me"]'); if (t && !localTrack('video')) { t.querySelector('.av').outerHTML = H.avHTML(S.prof.get(S.chats.get(C.chat).other)); t.classList.add('ringing'); } }
    else { const t = box.querySelector('.tile[data-p="me"]'); if (t?.classList.contains('ringing')) { t.classList.remove('ringing'); t.querySelector('.av').outerHTML = H.avHTML(S.prof.get(S.me.id)); } }
    updTimer();
  }
  function showUnlock() {
    const el = $('#call'); if (!el || el.querySelector('.unlock')) return;
    const b = h(`<button class="unlock">${I('vol')} Sesi açmak için dokun</button>`);
    b.onclick = () => { $$('#call audio').forEach(a => a.play().catch(() => { })); $$('#call video').forEach(v => v.play().catch(() => { })); b.remove(); };
    el.appendChild(b);
  }
  function W() { return H.W(); }
  function ringback(on) { clearInterval(ringT); ringT = null; if (on) { const f = () => H.beep([[425, .9]], .05); f(); ringT = setInterval(f, 3000); } }

  /* ---------- gelen aramalar (presence üzerinden) ---------- */
  function onPresence() {
    if (!S.me) return;
    // ben arıyorsam ve karşı taraf reddettiyse
    if (C && C.starter && !C.group && !C.connectedAt) {
      const o = S.online.get(S.chats.get(C.chat)?.other);
      if (o?.decline === C.id) { H.toast('Arama reddedildi'); C.result = 'declined'; leave(); return; }
    }
    // birebir gelen arama
    let found = null;
    for (const [u, s] of S.online) {
      if (u === S.me.id || !s.call?.ring?.includes(S.me.id) || S.blocks.has(u)) continue;
      if (dismissed.has(s.call.id) || (C && C.id === s.call.id)) continue;
      found = { from: u, ...s.call };
    }
    if (found && (!incoming || incoming.id !== found.id)) showIncoming(found);
    if (!found && incoming && !incoming.group) stopIncoming(true);
    // grup araması başladı bildirimi
    for (const [u, s] of S.online) {
      const c = s.call; if (!c || u === S.me.id || H.isDM(c.chat) || !S.chats.has(c.chat)) continue;
      if (seenGroupCalls.has(c.id)) continue; seenGroupCalls.add(c.id);
      if (C?.id === c.id || H.isMuted(c.chat)) continue;
      if (Date.now() - (s.at || 0) > 120000) continue;
      showIncoming({ from: u, ...c, group: true });
    }
  }
  function showIncoming(c) {
    stopIncoming(); incoming = c;
    const el = h(`<div id="incoming" class="${c.group ? '' : 'full'}"><div class="inav"><i></i><i></i><i></i>${c.group ? H.chatAvatar(c.chat) : H.avHTML(S.prof.get(c.from))}</div><div class="t"><b>${esc(c.group ? H.chatName(c.chat) : H.pname(c.from))}</b><span>${c.group ? `${esc(H.pname(c.from))} grup ${c.video ? 'görüntülü' : 'sesli'} araması başlattı` : `Gelen ${c.video ? 'görüntülü' : 'sesli'} arama…`}</span></div>
      ${c.group ? `<button class="btn sm" data-ok style="background:var(--ok)">Katıl</button><button class="ib" data-no style="color:var(--ink2)">${I('x')}</button>` : `<button class="ib" data-no style="background:var(--bad)">${I('phoneoff')}</button><button class="ib" data-ok style="background:var(--ok)">${I(c.video ? 'video' : 'phone')}</button>`}</div>`);
    H.appEl.appendChild(el);
    el.querySelector('[data-ok]').onclick = () => { const x = incoming; stopIncoming(); dismissed.add(x.id); join(x.chat, x.id, x.video); };
    el.querySelector('[data-no]').onclick = () => { const x = incoming; stopIncoming(); dismissed.add(x.id); if (!x.group) { H.trackMe({ decline: x.id }); setTimeout(() => H.trackMe({ decline: null }), 6000); } };
    const ring = () => { H.beep(c.group ? [[660, .15], [880, .2]] : [[523, .25], [659, .25], [784, .35]], .14); H.vib(c.group ? 200 : [400, 200, 400]); };
    ring(); if (!c.group) incoming.t = setInterval(ring, 2200);
    else incoming.t = setTimeout(() => stopIncoming(), 25000);
    if (D().visibilityState !== 'visible' || !document.hasFocus()) {
      try { if (Notification.permission === 'granted') navigator.serviceWorker?.ready.then(r => r.showNotification(c.group ? 'Grup araması: ' + H.chatName(c.chat) : H.pname(c.from) + ' arıyor', { body: c.group ? 'Katılmak için dokun' : (c.video ? 'Görüntülü' : 'Sesli') + ' arama', icon: 'icon-192.png', badge: 'badge-72.png', tag: 'call-' + c.id, requireInteraction: !c.group, vibrate: [400, 200, 400], data: { chat: c.chat } })); } catch (e) { }
    }
  }
  function D() { return H.D(); }
  function stopIncoming(missed) {
    if (!incoming) return; clearInterval(incoming.t); clearTimeout(incoming.t);
    if (missed && !incoming.group) H.toast(`📵 ${H.pname(incoming.from)} sizi aradı (cevapsız)`, 4000);
    incoming = null; $('#incoming')?.remove();
  }

  window.addEventListener('beforeunload', () => { if (C) leave(); });
  // uygulamaya geri dönünce (iPhone arka planda kamerayı kapatır) ve ekrana her dokunuşta medyayı yeniden başlat
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && C) setTimeout(watchMedia, 300); });
  document.addEventListener('pointerdown', e => { if (C && e.target.closest?.('#call')) $$('#call video, #call audio').forEach(m => { if (m.srcObject && m.paused) m.play().catch(() => { }); }); }, true);
  function setNoise(on) { try { const t = C?.local?.getAudioTracks?.()[0] || C?.stream?.getAudioTracks?.()[0]; t?.applyConstraints({ echoCancellation: true, autoGainControl: true, noiseSuppression: on }); } catch (e) { } }
  return { init, start, join, leave, activeChat, onPresence, setNoise, answerFromPush() { } };
})();
