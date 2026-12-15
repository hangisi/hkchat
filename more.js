/* HK CHAT v15 — yeni oyunlar, depolama paneli, durum, rozetler, profil müziği, canlı konum, cihazlar, şikâyet,
   grup kuralları, ses efektleri, gürültü engelleme, sohbet teması, kısayollar, veri tasarrufu, arayüz sesleri */
'use strict';
window.hkMore = (() => {
  const H = window.HK; const { S, sb, $, $$, h, esc, I } = H;
  const sv = d => `<svg class="hki" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  // menü ikonları (app.js'deki P nesnesine eklenir)
  Object.assign(P, {
    music: '<path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="16" r="3" fill="none" stroke="currentColor" stroke-width="2"/>',
    flag: '<path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    device: '<rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    broom: '<path d="M14 4l6 6M4 20l7-7m-1-1l4 4-3 5H5v-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    mood: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 14.5c1 1.3 2.1 2 3.5 2s2.5-.7 3.5-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="9.5" r="1.2" fill="currentColor"/><circle cx="15" cy="9.5" r="1.2" fill="currentColor"/>',
    rules: '<path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 11h7M9 15h7M9 7h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  });
  const now = () => Date.now();
  const P2 = n => String(n).padStart(2, '0');
  const fmtMB = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

  /* ===================== ARAYÜZ SESLERİ ===================== */
  function ui(kind) {
    if (S.prefs.uisnd === false) return;
    const tones = { send: [[880, .04], [1320, .05]], react: [[1046, .05]], open: [[523, .03], [784, .04]], toggle: [[660, .03]], win: [[523, .08], [659, .08], [784, .08], [1046, .15]], lose: [[392, .12], [330, .2]], tap: [[1200, .02]] };
    try { H.beep(tones[kind] || tones.tap, .045); } catch (e) { }
  }
  H.on('sent', () => ui('send'));
  H.on('react', () => ui('react'));

  /* ===================== YENİ OYUNLAR ===================== */
  const GAMES = ['hang', 'chain', 'react'];
  const isGame = g => GAMES.includes(g);
  const GI = {
    hang: sv('<path d="M4 21h9M7 21V3h8v3"/><circle cx="15" cy="8.5" r="2.5"/><path d="M15 11v5m0-3-2.5 2m2.5-2 2.5 2M15 16l-2 3m2-3 2 3"/>'),
    chain: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    react: sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>')
  };
  function gameTiles() {
    return [['hang', `<span class="gti g1">${GI.hang}</span>`, 'Adam asmaca', 'Harf harf gizli kelimeyi bulun'],
    ['chain', `<span class="gti g2">${GI.chain}</span>`, 'Kelime zinciri', 'Son harfle yeni kelime türet'],
    ['react', `<span class="gti g3">${GI.react}</span>`, 'Kim daha hızlı?', 'Yeşil olunca ilk basan kazanır']];
  }
  async function newGame(k) {
    const chat = S.cur; if (!chat) return;
    if (!H.canPost(chat)) return H.toast('Bu sohbete yazamazsın');
    if (k === 'chain') return H.sendMsg({ kind: 'game', body: '🔗 Kelime zinciri', meta: { game: 'chain', words: [] }, noReply: true }, chat);
    const { data, error } = await sb.rpc(k === 'hang' ? 'hang_new' : 'react_new', { p_chat: chat });
    if (error) return H.errT(error); if (data !== 'ok') H.toast(data);
  }
  const fn = u => esc((H.pname(u) || '?').split(' ')[0]);
  const TRK = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
  function hangSVG(w) {
    const parts = ['<circle cx="70" cy="34" r="9"/>', '<path d="M70 43v26"/>', '<path d="M70 50l-12 10"/>', '<path d="M70 50l12 10"/>', '<path d="M70 69l-10 15"/>', '<path d="M70 69l10 15"/>'];
    return `<svg class="hangsvg" viewBox="0 0 110 100" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M12 95h50M28 95V8h42v17" opacity=".55"/>${parts.slice(0, w).map(p => `<g class="hp">${p}</g>`).join('')}</svg>`;
  }
  const chainDraft = new Map();
  function gameHTML(m) {
    const g = m.meta || {};
    if (g.game === 'hang') {
      const mask = [...(g.mask || '')]; const guessed = g.guessed || ''; const done = !!g.w;
      const word = done ? [...(g.word || '')] : mask;
      const top = Object.entries(g.by || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u, n]) => `${fn(u)} ${n}`).join(' · ');
      const st = g.w === 'win' ? `<span class="win">🎉 ${fn(g.winner)} kelimeyi buldu!</span>` : g.w === 'lose' ? `<span class="lose">Bilemediniz! Kelime: <b>${esc(g.word || '')}</b></span>` : `Hata: <b>${g.wrong || 0}/${g.max || 6}</b>${top ? ` · ${top}` : ''}`;
      return `<div class="game hang"><div class="gt">${GI.hang} Adam asmaca</div><div class="hangw">${hangSVG(g.wrong || 0)}<div class="hword">${word.map((c, i) => `<span class="${c === '_' ? '' : 'f'} ${done && mask[i] === '_' ? 'miss' : ''}">${c === '_' ? '' : esc(c)}</span>`).join('')}</div></div>
        ${done ? '' : `<div class="hkeys">${TRK.map(c => { const used = guessed.includes(c); const hit = used && mask.includes(c); return `<button data-hl="${c}" class="${used ? (hit ? 'hit' : 'no') : ''}" ${used ? 'disabled' : ''}>${c}</button>`; }).join('')}</div>`}
        <div class="gs">${st}</div>${done ? `<button class="pbtn" data-new="hang">Yeni kelime</button>` : ''}</div>`;
    }
    if (g.game === 'chain') {
      const ws = g.words || []; const last = ws[ws.length - 1]; const done = !!g.w;
      const need = last ? last.w.slice(-1).toLocaleUpperCase('tr') : null;
      const myTurn = !last || last.u !== S.me.id;
      const cnt = {}; ws.forEach(x => cnt[x.u] = (cnt[x.u] || 0) + 1);
      const board = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([u, n]) => `${fn(u)} <b>${n}</b>`).join(' · ');
      return `<div class="game chain"><div class="gt">${GI.chain} Kelime zinciri <span class="cc">${ws.length} kelime</span></div>
        <div class="cwords">${ws.length ? ws.slice(-24).map((x, i, a) => `<span class="cw ${i === a.length - 1 ? 'last' : ''}" style="--c:${H.colorOf(x.u)}" title="${fn(x.u)}">${esc(x.w.slice(0, -1))}<b>${esc(x.w.slice(-1))}</b></span>`).join('<i>→</i>') : '<span class="cempty">İlk kelimeyi sen yaz!</span>'}</div>
        ${done ? `<div class="gs"><span class="win">Zincir bitti!</span> ${board}</div><button class="pbtn" data-new="chain">Yeni zincir</button>`
          : `<div class="cin">${need ? `<span class="need">${esc(need)}</span>` : ''}<input data-cw placeholder="${need ? esc(need) + ' ile başlayan kelime' : 'Bir kelime yaz'}" maxlength="20" autocomplete="off" autocapitalize="none" ${myTurn ? '' : 'disabled'}><button class="btn sm" data-cadd ${myTurn ? '' : 'disabled'}>Ekle</button></div>
          <div class="gs">${myTurn ? (board || 'Sıra herkeste') : 'Sıra arkadaşlarında, onların kelimesini bekle'}${ws.length >= 2 ? ' · <span class="lnkbtn" data-cend>Bitir</span>' : ''}</div>`}</div>`;
    }
    if (g.game === 'react') {
      const res = g.res || {}; const mine = res[S.me.id];
      const rows = Object.entries(res).sort((a, b) => (a[1] < 0) - (b[1] < 0) || a[1] - b[1]);
      const best = rows.find(r => r[1] >= 0);
      return `<div class="game react"><div class="gt">${GI.react} Kim daha hızlı?</div>
        ${mine === undefined ? `<button class="rpad" data-rp><b>Başla</b><small>Kırmızıyken bekle, yeşil olunca hemen bas!</small></button>` : `<div class="rme">${mine < 0 ? 'Erken bastın! 😅' : `Senin süren: <b>${mine} ms</b>`}</div>`}
        ${rows.length ? `<div class="rlb">${rows.map(([u, v], i) => `<div class="${best && best[0] === u ? 'first' : ''}"><span>${v >= 0 ? (i + 1) + '.' : '✗'}</span>${fn(u)}<b>${v >= 0 ? v + ' ms' : 'erken'}</b></div>`).join('')}</div>` : ''}
        <div class="gs">${rows.length} kişi oynadı${best ? ` · Lider: <b>${fn(best[0])}</b>` : ''}</div><button class="pbtn" data-new="react">Yeni tur</button></div>`;
    }
    return `<div class="txt">${esc(m.body || 'Oyun')}</div>`;
  }
  const GL = new Map();
  function wireGame(el, m) {
    const g = m.meta || {}; const stop = e => e.stopPropagation();
    el.querySelector('[data-new]')?.addEventListener('click', e => { stop(e); if (S.cur === m.chat) newGame(e.currentTarget.dataset.new); });
    if (g.game === 'hang') {
      $$('[data-hl]', el).forEach(b => b.onclick = async e => { stop(e); b.disabled = true; H.vib(8); const { data, error } = await sb.rpc('hang_guess', { p_msg: m.id, p_letter: b.dataset.hl }); if (error) return H.errT(error); if (data === 'miss') H.vib([30, 40, 30]); else if (data !== 'ok') H.toast(data); });
      const prev = GL.get(m.id); GL.set(m.id, g.w || null);
      if (prev === null && g.w) { if (g.w === 'win') { if (g.winner === S.me.id) hkSocial.confetti(.9); ui('win'); } else ui('lose'); }
    }
    if (g.game === 'chain') {
      const inp = el.querySelector('[data-cw]'); const add = el.querySelector('[data-cadd]');
      if (inp) {
        inp.value = chainDraft.get(m.id) || '';
        ['pointerdown', 'click', 'keydown'].forEach(ev => inp.addEventListener(ev, stop));
        inp.oninput = () => chainDraft.set(m.id, inp.value);
        const go = async () => {
          const w = inp.value.trim().toLocaleLowerCase('tr'); if (!w) return;
          add.disabled = true; const { data, error } = await sb.rpc('chain_add', { p_msg: m.id, p_word: w }); add.disabled = false;
          if (error) return H.errT(error); if (data !== 'ok') { H.toast(data); H.vib([30, 40, 30]); return; }
          chainDraft.delete(m.id); ui('send');
        };
        inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); go(); } };
        add.onclick = e => { stop(e); go(); };
        if (GL.get('focus') === m.id) setTimeout(() => { inp.focus(); }, 0);
        inp.onfocus = () => GL.set('focus', m.id); inp.onblur = () => { if (GL.get('focus') === m.id) setTimeout(() => { if (D2().activeElement !== inp) GL.delete('focus'); }, 50); };
      }
      el.querySelector('[data-cend]')?.addEventListener('click', async e => { stop(e); if (!await H.ask('Zinciri bitir', 'Oyun bitsin mi? Puan tablosu gösterilecek.', 'Bitir')) return; const { error } = await sb.rpc('chain_end', { p_msg: m.id }); if (error) H.errT(error); });
      const prev = GL.get(m.id); GL.set(m.id, g.w || null); if (prev === null && g.w) ui('win');
    }
    if (g.game === 'react') {
      const pad = el.querySelector('[data-rp]'); if (!pad) return;
      pad.addEventListener('pointerdown', stop);
      pad.onclick = e => { stop(e); playReact(pad, m); };
    }
  }
  const D2 = () => H.D();
  function playReact(pad, m) {
    if (pad.dataset.st) return;
    pad.dataset.st = 'wait'; pad.className = 'rpad wait'; pad.innerHTML = '<b>Bekle…</b><small>Yeşil olunca bas</small>';
    const d = (m.meta.d || 3000) + Math.round((Math.random() - .5) * 1600);
    let t0 = 0; const tm = setTimeout(() => { pad.dataset.st = 'go'; pad.className = 'rpad go'; pad.innerHTML = '<b>ŞİMDİ BAS!</b>'; t0 = performance.now(); H.vib(20); }, Math.max(1200, d));
    const send = async ms => { pad.onpointerdown = null; pad.dataset.st = 'done'; const { data, error } = await sb.rpc('react_tap', { p_msg: m.id, p_ms: ms }); if (error) return H.errT(error); if (data !== 'ok') H.toast(data); };
    pad.onpointerdown = e => {
      e.stopPropagation(); e.preventDefault();
      if (pad.dataset.st === 'wait') { clearTimeout(tm); pad.className = 'rpad bad'; pad.innerHTML = '<b>Erken bastın!</b>'; H.vib([60, 40, 60]); ui('lose'); send(-1); }
      else if (pad.dataset.st === 'go') { const ms = Math.round(performance.now() - t0); pad.className = 'rpad done'; pad.innerHTML = `<b>${ms} ms</b>`; ui('win'); send(ms); }
    };
  }
  function previewGame(m) { const g = m.meta?.game; return g === 'hang' ? '🎯 Adam asmaca' : g === 'chain' ? '🔗 Kelime zinciri' : '⚡ Kim daha hızlı?'; }

  /* ===================== DURUM (ruh hâli) ===================== */
  const MOODS = ['🏃 Maçta', '😴 Uyuyor', '💼 İşte', '📚 Ders çalışıyor', '🎮 Oyunda', '🚗 Yolda', '🍽️ Yemekte', '🎬 Film izliyor', '🏋️ Sporda', '🎧 Müzik dinliyor', '☕ Molada', '🔕 Rahatsız etmeyin'];
  function moodOf(u) { const p = S.prof.get(u); if (!p?.mood) return null; if (p.mood_until && new Date(p.mood_until) < new Date()) return null; return p.mood; }
  const moodIcon = t => [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(t)][0]?.segment || '';
  function moodSheet() {
    const cur = moodOf(S.me.id);
    const body = h(`<div class="moods"><div class="mgrid">${MOODS.map(m => `<button data-m="${esc(m)}" class="${cur === m ? 'on' : ''}">${esc(m)}</button>`).join('')}</div>
      <input data-mc placeholder="Kendi durumunu yaz (ör. 🎂 Doğum günüm!)" maxlength="40" value="${cur && !MOODS.includes(cur) ? esc(cur) : ''}">
      <div class="sec">Ne kadar süre?</div><div class="seg" data-dur><button data-h="1">1 saat</button><button data-h="4" class="on">4 saat</button><button data-h="day">Bugün</button><button data-h="0">Süresiz</button></div>
      ${cur ? `<button class="opt red" data-clear>${I('x')}<span class="grow">Durumu kaldır</span></button>` : ''}</div>`);
    const ov = H.sheet('Ruh hâli / durum', body, { foot: '<button class="btn" data-ok>Kaydet</button>' });
    let pick = cur && MOODS.includes(cur) ? cur : null, dur = '4';
    $$('[data-m]', body).forEach(b => b.onclick = () => { pick = b.dataset.m; body.querySelector('[data-mc]').value = ''; $$('[data-m]', body).forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-h]', body).forEach(b => b.onclick = () => { dur = b.dataset.h; $$('[data-h]', body).forEach(x => x.classList.toggle('on', x === b)); });
    const save = async (mood, until) => { const { error } = await sb.from('profiles').update({ mood, mood_until: until }).eq('id', S.me.id); if (error) return H.errT(error); Object.assign(S.me, { mood, mood_until: until }); S.prof.set(S.me.id, S.me); H.renderList(); ov.close(); H.toast(mood ? 'Durumun: ' + mood : 'Durum kaldırıldı'); };
    body.querySelector('[data-clear]')?.addEventListener('click', () => save(null, null));
    ov.el.querySelector('[data-ok]').onclick = () => {
      const c = body.querySelector('[data-mc]').value.trim(); const mood = c || pick; if (!mood) return H.toast('Bir durum seç ya da yaz');
      let until = null; if (dur === 'day') { const d = new Date(); d.setHours(23, 59, 59, 0); until = d.toISOString(); } else if (+dur) until = new Date(now() + dur * 3600e3).toISOString();
      save(mood, until);
    };
  }
  H.on('list', L => {
    $$('.row[data-c],.row[data-u]', L).forEach(r => {
      const c = r.dataset.c; const u = r.dataset.u || (c && H.isDM(c) ? S.chats.get(c)?.other : null); if (!u || u === S.me.id && c) return;
      const md = moodOf(u); if (!md) return; const nm = r.querySelector('.nm'); if (nm && !nm.querySelector('.mood')) nm.insertAdjacentHTML('beforeend', `<span class="mood" title="${esc(md)}">${esc(moodIcon(md))}</span>`);
    });
  });
  H.on('top', (c, t) => {
    const ch = S.chats.get(c); if (ch?.kind !== 'dm') return; const md = moodOf(ch.other); if (!md) return;
    const sub = t.querySelector('.sub'); if (sub && !sub.classList.contains('typing')) sub.insertAdjacentHTML('afterbegin', `<span class="moodt">${esc(md)}</span> · `);
  });
  H.on('mainMenu', items => { const i = items.findIndex(x => x && x[0] === 'logout'); items.splice(i < 0 ? items.length : i, 0, ['mood', 'Ruh hâli / durum', moodSheet]); });

  /* ===================== PROFİL: müzik, rozetler, 3D kart ===================== */
  const ytId = u => hkSocial.ytId ? hkSocial.ytId(u) : null;
  const BADGES = [
    ['msgs', 100, '💬', 'İlk 100 mesaj'], ['msgs', 500, '🗣️', 'Sohbet ustası'], ['msgs', 1000, '🏆', 'Efsane konuşmacı'],
    ['night', 20, '🦉', 'Gece kuşu'], ['photos', 20, '📸', 'Fotoğrafçı'], ['videos', 10, '🎬', 'Yönetmen'], ['voice', 20, '🎙️', 'Ses sanatçısı'],
    ['games', 10, '🎮', 'Oyuncu'], ['posts', 5, '✍️', 'İçerik üreticisi'], ['stories', 10, '📖', 'Hikâye anlatıcısı']
  ];
  function badgeList(b) {
    const out = [];
    if (b.admin) out.push({ e: '👑', t: 'Yönetici', on: true });
    if (b.rank && b.rank <= 5) out.push({ e: '⭐', t: 'Kurucu üye', on: true });
    for (const [k, n, e, t] of BADGES) out.push({ e, t, on: (b[k] || 0) >= n, p: Math.min(1, (b[k] || 0) / n), need: `${Math.min(b[k] || 0, n)}/${n}` });
    return out;
  }
  H.on('profile', async (body, p, ov) => {
    const me = p.id === S.me.id; const head = body.querySelector('.phead'); if (!head) return;
    const md = moodOf(p.id);
    if (md) head.querySelector('.puser')?.insertAdjacentHTML('afterend', `<div class="pmood">${esc(md)}</div>`);
    if (me && !md) head.querySelector('.puser')?.insertAdjacentHTML('afterend', `<button class="pmood add" data-setmood>${I('mood')} Durum ekle</button>`);
    head.querySelector('[data-setmood]')?.addEventListener('click', () => { ov.close(); moodSheet(); });
    head.querySelector('.pmood:not(.add)')?.addEventListener('click', () => { if (me) { ov.close(); moodSheet(); } });
    // müzik
    const mu = (p.music || '').split('|'); const mid = mu[0], mt = mu.slice(1).join('|');
    const acts = head.querySelector('.pacts');
    if (mid) acts.insertAdjacentHTML('beforebegin', `<div class="pmusic" data-pm><div class="pmv" style="background-image:url('https://i.ytimg.com/vi/${esc(mid)}/hqdefault.jpg')"><span>${I('play')}</span></div><div class="pmt"><small>${I('music')} Profil müziği</small><b>${esc(mt || 'Şarkı')}</b></div>${me ? `<button class="ib" data-pmx title="Kaldır">${I('x')}</button>` : ''}</div>`);
    if (me) acts.insertAdjacentHTML('beforeend', `<button class="btn sm ghost" data-a="music">${I('music')} ${mid ? 'Müziği değiştir' : 'Profil müziği'}</button>`);
    acts.insertAdjacentHTML('beforeend', `<button class="btn sm ghost" data-card>${I('user')} Profil kartı</button>`);
    const pm = head.querySelector('[data-pm]');
    pm?.addEventListener('click', e => {
      if (e.target.closest('[data-pmx]')) return;
      const v = pm.querySelector('.pmv'); if (v.querySelector('iframe')) return;
      v.innerHTML = `<iframe src="https://www.youtube.com/embed/${esc(mid)}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media" title="Profil müziği"></iframe>`; pm.classList.add('on');
    });
    head.querySelector('[data-pmx]')?.addEventListener('click', async e => { e.stopPropagation(); await sb.from('profiles').update({ music: null }).eq('id', S.me.id); S.me.music = null; S.prof.set(S.me.id, S.me); ov.close(); hkSocial.profile(S.me.id); });
    head.querySelector('[data-a="music"]')?.addEventListener('click', async () => {
      const r = await H.prompt2('Profil müziği', [{ name: 'u', label: 'YouTube şarkı linki', type: 'text' }], 'Kaydet'); if (!r) return;
      const id = ytId(r.u); if (!id) return H.toast('Geçerli bir YouTube linki değil');
      let title = ''; try { const j = await (await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}&format=json`)).json(); title = j.title || ''; } catch (e) { }
      const v = id + '|' + (title || 'Şarkı').slice(0, 120);
      const { error } = await sb.from('profiles').update({ music: v }).eq('id', S.me.id); if (error) return H.errT(error);
      S.me.music = v; S.prof.set(S.me.id, S.me); ov.close(); H.toast('Profil müziği eklendi ✓'); hkSocial.profile(S.me.id);
    });
    // rozetler
    const bx = h(`<div class="pbadges"><div class="pbl">Rozetler yükleniyor…</div></div>`); acts.before(bx);
    let stats = null;
    const { data } = await sb.rpc('user_badges', { p_uid: p.id }); stats = data || {};
    const bl = badgeList(stats); const won = bl.filter(b => b.on);
    bx.innerHTML = `${won.map(b => `<span class="bdg" title="${esc(b.t)}">${b.e}<small>${esc(b.t)}</small></span>`).join('') || '<span class="pbl">Henüz rozet yok</span>'}${bl.length > won.length ? `<button class="bdg more" data-allb>+${bl.length - won.length} kilitli</button>` : ''}`;
    bx.querySelector('[data-allb]')?.addEventListener('click', () => H.sheet('Rozetler', `<div class="ball">${bl.map(b => `<div class="brow ${b.on ? 'on' : ''}"><span class="be">${b.e}</span><div class="grow"><b>${esc(b.t)}</b>${b.need ? `<div class="bbar"><i style="width:${Math.round((b.p || 0) * 100)}%"></i></div><small>${b.need}</small>` : '<small>Kazanıldı</small>'}</div></div>`).join('')}</div>`));
    head.querySelector('[data-card]')?.addEventListener('click', () => card3D(p, stats, won));
  });
  function card3D(p, st, won) {
    const md = moodOf(p.id);
    const ov = H.overlay(`<div class="card3d"><div class="c3in"><div class="c3f front" style="${p.cover_url ? `background-image:linear-gradient(180deg,transparent 30%,rgba(0,0,0,.75)),url('${esc(p.cover_url)}')` : ''}"><div class="c3logo">${H.logoSVG()}</div>${H.avHTML(p, 'xl', S.online.has(p.id))}<b>${esc(p.name)}</b><span>@${esc(p.username)}</span>${md ? `<em>${esc(md)}</em>` : ''}<small>Çevirmek için dokun ya da sürükle</small></div>
      <div class="c3f back"><div class="c3t">HK CHAT kartı</div><div class="c3s"><div><b>${st?.msgs ?? '-'}</b><span>grup mesajı</span></div><div><b>${st?.photos ?? '-'}</b><span>fotoğraf</span></div><div><b>${st?.videos ?? '-'}</b><span>video</span></div><div><b>${st?.posts ?? '-'}</b><span>gönderi</span></div></div>
      <div class="c3b">${won.map(b => `<span>${b.e} ${esc(b.t)}</span>`).join('') || '<span>Henüz rozet yok</span>'}</div><small>Üye: ${st?.since ? new Date(st.since).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}${st?.rank ? ` · ${st.rank}. üye` : ''}</small></div></div></div>`);
    const c = ov.querySelector('.c3in'); if (!c) return;
    let ry = 0, rx = 0, drag = null, moved = false;
    const set = (an) => { c.style.transition = an ? 'transform .6s cubic-bezier(.2,.9,.3,1.2)' : 'none'; c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
    c.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, ry, rx }; moved = false; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (!drag) { const r = c.getBoundingClientRect(); if (e.pointerType === 'mouse') { rx = -((e.clientY - r.top) / r.height - .5) * 14; const base = Math.round(ry / 180) * 180; c.style.transition = 'transform .15s'; c.style.transform = `rotateX(${rx}deg) rotateY(${base + ((e.clientX - r.left) / r.width - .5) * 18}deg)`; } return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true; ry = drag.ry + dx * .6; rx = Math.max(-25, Math.min(25, drag.rx - dy * .3)); set(false); };
    c.onpointerup = () => { if (!drag) return; drag = null; ry = moved ? Math.round(ry / 180) * 180 : ry + 180; rx = 0; set(true); H.vib(10); };
    setTimeout(() => { ry = 0; set(true); }, 30);
  }

  /* ===================== CANLI KONUM ===================== */
  const LIVE = new Map(); // msgId -> {watch, until, last}
  const origLoc = hkExtras.location;
  function locationSheet() {
    if (!navigator.geolocation) return H.toast('Bu cihaz konum vermiyor');
    const ov = H.sheet('Konum paylaş', `<button class="opt" data-l="0">${I('loc')}<span class="grow">Şu anki konumumu gönder</span></button>
      <div class="sec">Canlı konum</div><button class="opt" data-l="15">${I('loc')}<span class="grow">15 dakika</span></button><button class="opt" data-l="60">${I('loc')}<span class="grow">1 saat</span></button><button class="opt" data-l="480">${I('loc')}<span class="grow">8 saat</span></button>
      <div class="hint" style="font-size:12px;color:var(--ink3)">Canlı konum, HK CHAT açık olduğu sürece güncellenir. Telefonda uygulama tamamen kapanırsa güncelleme durur, son bilinen konum görünür.</div>`);
    $$('[data-l]', ov.body).forEach(b => b.onclick = () => { ov.close(); const mins = +b.dataset.l; if (!mins) return origLoc(); startLive(mins); });
  }
  function startLive(mins) {
    const chat = S.cur; H.toast('Konum alınıyor…');
    navigator.geolocation.getCurrentPosition(async p => {
      const { latitude: lat, longitude: lng, accuracy: acc } = p.coords; const until = new Date(now() + mins * 60000).toISOString();
      const m = await H.sendMsg({ kind: 'location', body: 'Canlı konum', meta: { lat, lng, acc, live: { until } } }, chat);
      if (!m) return; saveLive(m.id, until); runLive(m.id, until);
      H.toast(`🔴 Canlı konum paylaşılıyor (${mins >= 60 ? mins / 60 + ' saat' : mins + ' dk'})`);
    }, e => H.toast('Konum alınamadı: ' + (e.code === 1 ? 'izin verilmedi' : e.message)), { enableHighAccuracy: true, timeout: 15000 });
  }
  const liveStore = () => { try { return JSON.parse(localStorage.getItem('hk-live') || '{}'); } catch (e) { return {}; } };
  function saveLive(id, until) { const o = liveStore(); if (until) o[id] = until; else delete o[id]; localStorage.setItem('hk-live', JSON.stringify(o)); }
  function runLive(id, until) {
    if (LIVE.has(id)) return; const st = { until: new Date(until).getTime(), last: 0, pend: null };
    const push = async pos => {
      if (now() > st.until) return stopLive(id, true);
      st.pend = pos; if (now() - st.last < 10000) return; st.last = now();
      const { latitude: lat, longitude: lng, accuracy: acc } = st.pend.coords;
      const { data } = await sb.rpc('live_loc', { p_msg: id, p_lat: lat, p_lng: lng, p_acc: acc, p_stop: false }); if (data && data !== 'ok') stopLive(id, true);
    };
    st.watch = navigator.geolocation.watchPosition(push, () => { }, { enableHighAccuracy: true, maximumAge: 5000 });
    st.timer = setTimeout(() => stopLive(id, true), Math.max(0, st.until - now()) + 1000);
    LIVE.set(id, st);
  }
  async function stopLive(id, quiet) {
    const st = LIVE.get(id); if (st) { navigator.geolocation.clearWatch(st.watch); clearTimeout(st.timer); LIVE.delete(id); }
    saveLive(id, null); if (!quiet || (st && now() < st.until)) await sb.rpc('live_loc', { p_msg: id, p_lat: 0, p_lng: 0, p_acc: 0, p_stop: true });
    if (!quiet) H.toast('Canlı konum durduruldu');
  }
  hkExtras.location = locationSheet;
  H.on('msgEl', (el, m) => {
    if (m.kind !== 'location' || !m.meta?.live || m.deleted) return;
    const until = new Date(m.meta.live.until).getTime(); const act = !m.meta.ended && until > now();
    const left = Math.max(0, Math.round((until - now()) / 60000));
    const upd = m.meta.upd ? H.fmtT(m.meta.upd) : H.fmtT(m.created_at);
    const bar = h(`<div class="livebar ${act ? 'on' : ''}"><span class="ldot"></span>${act ? `Canlı · ${left >= 60 ? Math.floor(left / 60) + ' sa ' + (left % 60) + ' dk' : left + ' dk'} kaldı · son: ${upd}` : `Canlı konum sona erdi · son: ${upd}`}${act && m.sender === S.me.id ? '<button class="lnkbtn" data-lstop>Durdur</button>' : ''}</div>`);
    el.querySelector('.loc')?.after(bar);
    bar.querySelector('[data-lstop]')?.addEventListener('click', e => { e.stopPropagation(); stopLive(m.id); });
  });

  /* ===================== CİHAZLAR ===================== */
  const devId = () => { let d = localStorage.getItem('hk-dev'); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + now()); localStorage.setItem('hk-dev', d); } return d; };
  function devName() {
    const u = navigator.userAgent; const os = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Cihaz';
    const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Tarayıcı';
    const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone ? ' · uygulama' : '';
    return `${os} · ${br}${app}`;
  }
  async function devCheck() {
    if (!S.me) return; const id = devId();
    const { data: row } = await sb.from('devices').select('*').eq('id', id).maybeSingle();
    if (row?.revoked) {
      const { data: { user } } = await sb.auth.getUser();
      if (user?.last_sign_in_at && new Date(user.last_sign_in_at) > new Date(row.last_seen)) await sb.from('devices').update({ revoked: false }).eq('id', id);
      else { await sb.from('devices').delete().eq('id', id); localStorage.setItem('hk-kicked', '1'); await sb.auth.signOut({ scope: 'local' }); location.reload(); return; }
    }
    await sb.from('devices').upsert({ id, user_id: S.me.id, ua: navigator.userAgent.slice(0, 300), name: devName(), last_seen: new Date().toISOString() });
  }
  async function devSection(box) {
    const { data } = await sb.from('devices').select('*').order('last_seen', { ascending: false });
    const id = devId(); const list = (data || []).filter(d => !d.revoked);
    box.innerHTML = `<div class="sec">${I('device')} Giriş yapılan cihazlar (${list.length})</div>${list.map(d => `<div class="row" data-d="${esc(d.id)}"><span class="devi">${I('device')}</span><div class="mid"><div class="nm">${esc(d.name || 'Cihaz')}${d.id === id ? ' <span class="tag">Bu cihaz</span>' : ''}</div><div class="pv">Son: ${esc(H.fmtFull(d.last_seen))}</div></div>${d.id !== id ? '<button class="btn sm ghost" data-out>Çıkış yaptır</button>' : ''}</div>`).join('')}
      ${list.length > 1 ? `<button class="btn ghost" data-all>${I('logout')} Diğer tüm cihazlardan çıkış yap</button>` : ''}<div style="font-size:12px;color:var(--ink3)">Çıkış yaptırılan cihaz, açık olduğunda en geç 1 dakika içinde çıkar; kapalıysa bir sonraki açılışta çıkar.</div>`;
    $$('[data-out]', box).forEach(b => b.onclick = async () => { const d = b.closest('[data-d]').dataset.d; if (!await H.ask('Çıkış yaptır', 'Bu cihazdaki oturum kapatılsın mı?', 'Çıkış yaptır', true)) return; const { error } = await sb.from('devices').update({ revoked: true }).eq('id', d); if (error) return H.errT(error); H.toast('Cihazdan çıkış yaptırıldı'); devSection(box); });
    box.querySelector('[data-all]')?.addEventListener('click', async () => {
      if (!await H.ask('Tüm cihazlardan çıkış', 'Bu cihaz hariç bütün oturumlar kapatılsın mı?', 'Çıkış yaptır', true)) return;
      await sb.from('devices').update({ revoked: true }).neq('id', id); const { error } = await sb.auth.signOut({ scope: 'others' }); if (error) console.warn(error);
      H.toast('Diğer tüm cihazlardan çıkış yapıldı'); devSection(box);
    });
  }
  H.on('security', body => { const box = h('<div class="devs" style="display:flex;flex-direction:column;gap:8px"></div>'); body.appendChild(box); devSection(box); });

  /* ===================== ŞİKÂYET ===================== */
  H.on('msgMenu', (items, m) => {
    if (m.deleted || m.sender === S.me.id) return; const i = items.findIndex(x => x[0] === 'trash');
    items.splice(i < 0 ? items.length : i, 0, ['flag', 'Şikâyet et', () => report(m)]);
  });
  function report(m) {
    const rs = ['Hakaret / küfür', 'Spam / rahatsız edici', 'Uygunsuz içerik', 'Yanlış bilgi', 'Diğer'];
    const body = h(`<div style="display:flex;flex-direction:column;gap:8px"><div class="hint" style="font-size:13px;color:var(--ink2)">Bu mesaj yöneticiye bildirilecek. Gönderen kişi kimin şikâyet ettiğini görmez.</div>${rs.map((r, i) => `<label class="chk"><input type="radio" name="rr" value="${esc(r)}" ${i === 0 ? 'checked' : ''}>${esc(r)}</label>`).join('')}<textarea data-n rows="2" maxlength="300" placeholder="Not (isteğe bağlı)"></textarea></div>`);
    const ov = H.sheet('Şikâyet et', body, { foot: '<button class="btn" data-ok>Gönder</button>' });
    ov.el.querySelector('[data-ok]').onclick = async () => {
      const reason = body.querySelector('input[name=rr]:checked').value + (body.querySelector('[data-n]').value.trim() ? ' — ' + body.querySelector('[data-n]').value.trim() : '');
      const { error } = await sb.from('reports').insert({ msg_id: m.id, chat: m.chat, reason, sender: m.sender, snapshot: (H.previewOf(m) + (m.body && m.kind !== 'text' ? ' · ' + m.body : '')).slice(0, 500) });
      if (error) return H.errT(error); ov.close(); H.toast('Şikâyetin yöneticiye iletildi. Teşekkürler.');
    };
  }
  async function reportsSection(box, ov) {
    const { data } = await sb.from('reports').select('*').eq('status', 'open').order('created_at', { ascending: false });
    const list = data || [];
    box.innerHTML = `<div class="sec">${I('flag')} Şikâyetler (${list.length})</div>${list.map(r => `<div class="rep" data-r="${r.id}"><div class="pv"><b>${esc(H.pname(r.sender))}</b> · ${esc(r.chat ? H.chatName(r.chat) : '')} · ${esc(H.fmtFull(r.created_at))}</div><div class="rq">“${esc(r.snapshot || '')}”</div><div class="pv">Sebep: ${esc(r.reason || '')} · Bildiren: ${esc(H.pname(r.reporter))}</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sm ghost" data-go>Mesaja git</button><button class="btn sm ghost" data-del style="color:var(--bad)">Mesajı herkesten sil</button><button class="btn sm" data-ok>Kapat</button></div></div>`).join('') || '<div style="color:var(--ink3);font-size:13px">Açık şikâyet yok</div>'}`;
    $$('[data-r]', box).forEach(el => {
      const r = list.find(x => x.id === el.dataset.r);
      el.querySelector('[data-go]').onclick = () => { ov.close(); if (r.chat) H.openChat(r.chat, r.msg_id); };
      el.querySelector('[data-del]').onclick = async () => { if (!await H.ask('Mesajı sil', 'Mesaj herkesten silinecek.', 'Sil', true)) return; const { error } = await sb.rpc('admin_delete_message', { p_id: r.msg_id }); if (error) return H.errT(error); await sb.from('reports').update({ status: 'done' }).eq('id', r.id); H.toast('Mesaj silindi'); reportsSection(box, ov); };
      el.querySelector('[data-ok]').onclick = async () => { await sb.from('reports').update({ status: 'done' }).eq('id', r.id); reportsSection(box, ov); };
    });
  }

  /* ===================== DEPOLAMA PANELİ ===================== */
  const KIND_TR = { video: 'Video', image: 'Fotoğraf', audio: 'Ses', file: 'Belge' };
  async function storagePanel() {
    const body = h('<div class="stp"><div class="pbl">Dosyalar taranıyor…</div></div>');
    const ov = H.sheet('Depolama yönetimi', body, { wide: true });
    const load = async () => {
      const { data, error } = await sb.rpc('admin_storage_list'); if (error) { body.innerHTML = `<div class="pbl">${esc(error.message)}</div>`; return; }
      const list = data || []; const total = list.reduce((a, x) => a + Number(x.size), 0);
      const by = {}; list.forEach(x => { by[x.kind] = (by[x.kind] || 0) + Number(x.size); });
      const orph = list.filter(x => !x.refs && now() - new Date(x.created_at) > 3600e3); const orphS = orph.reduce((a, x) => a + Number(x.size), 0);
      const old = list.filter(x => x.kind === 'video' && now() - new Date(x.created_at) > 30 * 864e5); const oldS = old.reduce((a, x) => a + Number(x.size), 0);
      const pct = Math.min(100, total / 1073741824 * 100);
      const sel = new Set();
      body.innerHTML = `<div class="stbig"><b>${fmtMB(total)}</b> / 1 GB kullanılıyor · ${list.length} dosya</div>
        <div class="stbar">${['video', 'image', 'audio', 'file'].map(k => `<i class="k-${k}" style="width:${(by[k] || 0) / 1073741824 * 100}%" title="${KIND_TR[k]}"></i>`).join('')}</div>
        <div class="stleg">${['video', 'image', 'audio', 'file'].map(k => `<span><i class="k-${k}"></i>${KIND_TR[k]} ${fmtMB(by[k] || 0)}</span>`).join('')}</div>
        ${pct > 80 ? '<div class="warnline">Depolama dolmak üzere! Eski videoları temizlemen önerilir.</div>' : ''}
        <button class="opt" data-orph ${orph.length ? '' : 'disabled'}>${I('broom')}<span class="grow">Silinmiş mesajlardan kalan dosyaları temizle<small>${orph.length} dosya · ${fmtMB(orphS)} — hiçbir yerde kullanılmıyor, güvenle silinir</small></span></button>
        <button class="opt red" data-old ${old.length ? '' : 'disabled'}>${I('trash')}<span class="grow">30 günden eski videoları sil<small>${old.length} video · ${fmtMB(oldS)} — mesajlarda "silindi" olarak görünür</small></span></button>
        <div class="sec">En çok yer kaplayanlar</div>
        <div class="stl">${list.slice(0, 60).map(x => `<label class="strow"><input type="checkbox" data-n="${esc(x.name)}"><span class="stk k-${x.kind}">${KIND_TR[x.kind]}</span><span class="grow"><b>${fmtMB(Number(x.size))}</b> · ${esc(H.pname(x.owner))} · ${new Date(x.created_at).toLocaleDateString('tr-TR')}${x.refs ? '' : ' · <em>kullanılmıyor</em>'}</span><a href="${SB_URL}/storage/v1/object/public/media/${esc(x.name)}" target="_blank" rel="noopener" data-open>Aç</a></label>`).join('')}</div>
        <button class="btn" data-selx disabled>Seçilenleri sil</button>
        <div style="font-size:12px;color:var(--ink3)">Silinen dosyanın mesajı herkeste "Bu mesaj silindi" olarak görünür, hikâye ve reels kaydı kaldırılır. Geri alınamaz.</div>`;
      const btn = body.querySelector('[data-selx]');
      $$('[data-n]', body).forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.n) : sel.delete(c.dataset.n); btn.disabled = !sel.size; btn.textContent = sel.size ? `Seçilenleri sil (${sel.size})` : 'Seçilenleri sil'; });
      $$('[data-open]', body).forEach(a => a.onclick = e => e.stopPropagation());
      const del = async (names, q) => {
        if (!names.length || !await H.ask('Dosyaları sil', q, 'Sil', true)) return;
        const { data: r, error: e } = await sb.functions.invoke('storage-admin', { body: { names } });
        if (e || r?.error) return H.toast('Silinemedi: ' + (r?.error || e.message));
        H.toast(`🧹 ${r.removed} dosya silindi`); load();
      };
      body.querySelector('[data-orph]').onclick = () => del(orph.map(x => x.name), `${orph.length} kullanılmayan dosya silinecek (${fmtMB(orphS)}).`);
      body.querySelector('[data-old]').onclick = () => del(old.map(x => x.name), `${old.length} eski video herkesten silinecek (${fmtMB(oldS)}).`);
      btn.onclick = () => del([...sel], `${sel.size} dosya herkesten silinecek.`);
    };
    load();
  }
  H.on('admin', (body, ov) => {
    const k = body.querySelector('#admKeys');
    const b = h(`<button class="btn ghost">${I('broom')} Depolama yönetimi (büyük dosyalar, temizlik)</button>`); k.after(b); b.onclick = () => storagePanel();
    const rb = h('<div class="reps"></div>'); b.after(rb); reportsSection(rb, ov);
  });

  /* ===================== GRUP KURALLARI ===================== */
  const canRules = c => !H.isDM(c) && (H.isChatAdmin(c));
  const rulesFetched = new Set();
  async function showRules(c, force) {
    if (H.isDM(c)) return;
    let st = H.chatSet(c);
    if (!st.rules && !rulesFetched.has(c)) {
      rulesFetched.add(c);
      const { data } = await sb.from('chat_settings').select('*').eq('chat', c).maybeSingle();
      const ch = S.chats.get(c); if (data && ch) { ch.set = Object.assign(ch.set || {}, data); st = ch.set; }
    }
    if (!st.rules || S.cur !== c) return;
    const key = 'hk-rules-' + c; if (!force && localStorage.getItem(key) === (st.rules_at || '1')) return;
    const ov = H.sheet(`${H.chatName(c)} · Kurallar`, `<div class="rulesc">${I('rules')}<div class="rtx">${H.fmtText(st.rules)}</div></div>`, { foot: '<button class="btn" data-ok>Okudum, kabul ediyorum</button>' });
    ov.el.querySelector('[data-ok]').onclick = () => { localStorage.setItem(key, st.rules_at || '1'); ov.close(); };
  }
  H.on('open', c => setTimeout(() => { if (S.cur === c) showRules(c); }, 400));
  H.on('groupInfo', (b, c, ov) => {
    const st = H.chatSet(c); const adm = canRules(c);
    if (!st.rules && !adm) return;
    const box = h(`<div class="rulesbox"><div class="sec">${I('rules')} Grup kuralları</div>${st.rules ? `<div class="rtx">${H.fmtText(st.rules)}</div>` : '<div style="color:var(--ink3);font-size:13px">Henüz kural yok</div>'}${adm ? `<button class="btn sm ghost" data-er>${I('edit')} Kuralları ${st.rules ? 'düzenle' : 'ekle'}</button>` : ''}</div>`);
    const sec = [...b.querySelectorAll('.sec')].find(x => x.textContent.includes('Üyeler')); (sec || b.lastElementChild).before(box);
    box.querySelector('[data-er]')?.addEventListener('click', async () => {
      const r = await H.prompt2('Grup kuralları', [{ name: 'r', label: 'Kurallar (her satıra bir kural)', value: st.rules || '', area: true, max: 2000 }], 'Kaydet'); if (r === null || r === undefined) return;
      const { data, error } = await sb.rpc('set_chat_rules', { p_chat: c, p_rules: r.r }); if (error) return H.errT(error); if (data !== 'ok') return H.toast(data);
      localStorage.removeItem('hk-rules-' + c); ov.close(); H.toast(r.r.trim() ? 'Kurallar kaydedildi; üyelere bir kez gösterilecek' : 'Kurallar kaldırıldı');
    });
  });

  /* ===================== SES EFEKTLERİ ===================== */
  const VFX = [['none', 'Normal'], ['deep', 'Kalın'], ['high', 'İnce'], ['robot', 'Robot'], ['echo', 'Yankı']];
  let vfx = 'none';
  function recChips(bar) {
    vfx = 'none';
    const c = h(`<div class="vfxc">${VFX.map(([k, t]) => `<button data-v="${k}" class="${k === vfx ? 'on' : ''}">${t}</button>`).join('')}</div>`);
    bar.appendChild(c);
    $$('[data-v]', c).forEach(b => { b.onpointerdown = e => e.stopPropagation(); b.onclick = e => { e.stopPropagation(); vfx = b.dataset.v; $$('[data-v]', c).forEach(x => x.classList.toggle('on', x === b)); ui('toggle'); }; });
  }
  function wav(buf) {
    const ch = buf.getChannelData(0), sr = buf.sampleRate, n = ch.length; const ab = new ArrayBuffer(44 + n * 2); const v = new DataView(ab);
    const ws = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, n * 2, true);
    let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(ch[i])); const g = mx > .98 ? .98 / mx : 1;
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i] * g)) * 0x7fff, true);
    return new Blob([ab], { type: 'audio/wav' });
  }
  async function voiceFx(r) {
    const mode = vfx; vfx = 'none'; if (mode === 'none') return r;
    H.toast('Ses efekti uygulanıyor…', 1200);
    const ac = H.actx(); const src = await ac.decodeAudioData(await r.blob.arrayBuffer());
    const rate = mode === 'deep' ? .78 : mode === 'high' ? 1.45 : 1; const tail = mode === 'echo' ? 1.2 : 0;
    const SR = 24000; const len = Math.ceil((src.duration / rate + tail) * SR);
    const oc = new OfflineAudioContext(1, len, SR);
    const s = oc.createBufferSource(); s.buffer = src; s.playbackRate.value = rate;
    let out = s;
    if (mode === 'robot') {
      const mod = oc.createGain(); mod.gain.value = 0; const osc = oc.createOscillator(); osc.frequency.value = 55; osc.type = 'square';
      const og = oc.createGain(); og.gain.value = 1; osc.connect(og); og.connect(mod.gain); s.connect(mod);
      const sh = oc.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 2.5); } sh.curve = cv; mod.connect(sh); out = sh; osc.start();
    }
    if (mode === 'echo') {
      const dry = oc.createGain(); dry.gain.value = 1; const dl = oc.createDelay(1); dl.delayTime.value = .28; const fb = oc.createGain(); fb.gain.value = .42; const wet = oc.createGain(); wet.gain.value = .55;
      s.connect(dry); s.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); const mix = oc.createGain(); dry.connect(mix); wet.connect(mix); out = mix;
    }
    out.connect(oc.destination); s.start();
    const res = await oc.startRendering();
    return { ...r, blob: wav(res), ext: 'wav', dur: res.duration, transcript: r.transcript };
  }

  /* ===================== SOHBET TEMASI ===================== */
  const BUB = [['', 'Varsayılan', 'var(--accg)'], ['#7c3aed', 'Mor', 'linear-gradient(135deg,#5b21b6,#8b5cf6)'], ['#db2777', 'Pembe', 'linear-gradient(135deg,#9d174d,#ec4899)'], ['#059669', 'Yeşil', 'linear-gradient(135deg,#065f46,#10b981)'], ['#ea580c', 'Turuncu', 'linear-gradient(135deg,#9a3412,#f97316)'], ['#0891b2', 'Turkuaz', 'linear-gradient(135deg,#155e75,#06b6d4)'], ['#dc2626', 'Kırmızı', 'linear-gradient(135deg,#991b1b,#ef4444)'], ['#ca8a04', 'Altın', 'linear-gradient(135deg,#854d0e,#eab308)']];
  const BUBC = { '#7c3aed': ['#5b21b6', '#7c3aed'], '#db2777': ['#9d174d', '#db2777'], '#059669': ['#065f46', '#059669'], '#ea580c': ['#9a3412', '#ea580c'], '#0891b2': ['#155e75', '#0891b2'], '#dc2626': ['#991b1b', '#dc2626'], '#ca8a04': ['#854d0e', '#ca8a04'] };
  function chatTheme(c) { return (S.prefs.chatTheme || {})[c] || {}; }
  function applyChatTheme(c) {
    const pane = $('#pane'); if (!pane) return; const t = chatTheme(c); const bc = BUBC[t.bub];
    if (bc) { pane.style.setProperty('--me', bc[0]); pane.style.setProperty('--me2', bc[1]); } else { pane.style.removeProperty('--me'); pane.style.removeProperty('--me2'); }
    window.hkFx?.applyWall();
  }
  function chatThemeSheet(c) {
    const t = chatTheme(c); const walls = window.hkFx ? hkFx.wallList() : [];
    const body = h(`<div><div class="sec">Mesaj balonu rengi</div><div class="bubs">${BUB.map(([k, n, g]) => `<button data-b="${k}" class="${(t.bub || '') === k ? 'on' : ''}"><i style="background:${g}"></i>${n}</button>`).join('')}</div>
      <div class="sec">Bu sohbetin arka planı</div><div class="grid">${[['', 'Genel ayar']].concat(walls).map(([k, n]) => `<div class="gi wsel ${(t.wall || '') === k ? 'on' : ''}" data-w="${k}"><span>${n}</span></div>`).join('')}</div></div>`);
    const ov = H.sheet('Sohbet teması · ' + H.chatName(c), body);
    const save = () => { const all = { ...(S.prefs.chatTheme || {}) }; if (!t.bub && !t.wall) delete all[c]; else all[c] = { ...t }; S.prefs.chatTheme = all; H.savePrefs(); if (S.cur === c) applyChatTheme(c); };
    $$('[data-b]', body).forEach(b => b.onclick = () => { t.bub = b.dataset.b || undefined; $$('[data-b]', body).forEach(x => x.classList.toggle('on', x === b)); save(); });
    $$('[data-w]', body).forEach(b => b.onclick = () => { t.wall = b.dataset.w || undefined; $$('[data-w]', body).forEach(x => x.classList.toggle('on', x === b)); save(); });
    window.hkFx?.previewWalls(body);
  }
  H.on('chatMenu', (items, c) => { const i = items.findIndex(x => x && x[0] === 'clock'); items.splice(i < 0 ? items.length : i, 0, ['palette', 'Sohbet teması', () => chatThemeSheet(c)]); });
  H.on('open', c => applyChatTheme(c));

  /* ===================== VERİ TASARRUFU ===================== */
  const loaded = new Set();
  function saverOn() {
    const m = S.prefs.saver || 'off'; if (m === 'always') return true; if (m !== 'cell') return false;
    const c = navigator.connection; return !!(c && (c.saveData || c.type === 'cellular' || /2g|3g/.test(c.effectiveType || '')));
  }
  function hold(m) { return m.sender !== S.me.id && !loaded.has(m.id) && !m._pending && saverOn(); }
  function holdHTML(m) { return `<div class="hold" data-hold>${I(m.kind === 'video' ? 'video' : 'image')}<div><b>${m.kind === 'video' ? 'Video' : 'Fotoğraf'}</b><small>${m.file_size ? H.fmtSize(m.file_size) + ' · ' : ''}Veri tasarrufu açık · indirmek için dokun</small></div>${I('dl')}</div>`; }
  H.on('msgEl', (el, m) => { el.querySelector('[data-hold]')?.addEventListener('click', e => { e.stopPropagation(); loaded.add(m.id); H.refreshMsg(m.id); }); });

  /* ===================== AYARLAR ===================== */
  H.on('themeSheet', b => {
    const sv0 = S.prefs.saver || 'off';
    const box = h(`<div><div class="sec">Veri tasarrufu</div><div class="seg" data-sv><button data-s="off" class="${sv0 === 'off' ? 'on' : ''}">Kapalı</button><button data-s="cell" class="${sv0 === 'cell' ? 'on' : ''}">Mobil veride</button><button data-s="always" class="${sv0 === 'always' ? 'on' : ''}">Her zaman</button></div>
      <div style="font-size:12px;color:var(--ink3);margin-top:4px">Açıkken gelen fotoğraf ve videolar sen dokununca iner. "Mobil veride" seçeneği iPhone'da bağlantı türünü öğrenemediği için çalışmaz; orada "Her zaman"ı kullan.</div>
      <label class="chk"><input type="checkbox" data-x="uisnd" ${S.prefs.uisnd !== false ? 'checked' : ''}>Arayüz sesleri (gönderme, tepki, oyun)</label>
      <label class="chk"><input type="checkbox" data-x="noise" ${S.prefs.noise !== false ? 'checked' : ''}>Aramada gürültü engelleme</label></div>`);
    b.appendChild(box);
    $$('[data-s]', box).forEach(x => x.onclick = () => { S.prefs.saver = x.dataset.s; H.savePrefs(); $$('[data-s]', box).forEach(y => y.classList.toggle('on', y === x)); if (S.cur) H.renderMsgs(true); });
    $$('[data-x]', box).forEach(x => x.onchange = () => { S.prefs[x.dataset.x] = x.checked; H.savePrefs(); if (x.dataset.x === 'noise') hkCalls.setNoise?.(x.checked); ui('toggle'); });
  });

  /* ===================== AÇILIŞ: kısayollar, cihaz, canlı konum ===================== */
  H.on('boot', go => {
    if (go === 'reels') setTimeout(() => hkReels.open(), 300);
    else if (go === 'camera') setTimeout(() => { H.openChat('genel'); setTimeout(() => hkExtras.camera(), 400); }, 300);
    else if (go === 'home') setTimeout(() => H.openHome(), 300);
    devCheck(); setInterval(() => { if (H.D().visibilityState === 'visible') devCheck(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') devCheck(); });
    const o = liveStore(); for (const [id, until] of Object.entries(o)) { if (new Date(until) > new Date()) runLive(id, until); else saveLive(id, null); }
    if (S.me.is_admin) sb.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open').then(({ count }) => { if (count) H.toast(`🚩 ${count} açık şikâyet var (Menü → Yönetici paneli)`, 5000); });
  });

  if (localStorage.getItem('hk-kicked')) { localStorage.removeItem('hk-kicked'); setTimeout(() => H.toast('Bu cihazdaki oturum başka bir cihazdan kapatıldı. Tekrar giriş yapabilirsin.', 6000), 1500); }
  return { isGame, gameTiles, newGame, gameHTML, wireGame, previewGame, hold, holdHTML, voiceFx, recChips, moodOf, moodSheet, ui, chatTheme, applyChatTheme, storagePanel, stopLive };
})();
