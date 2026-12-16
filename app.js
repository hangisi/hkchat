/* HK CHAT — ana uygulama */
'use strict';
const SB_URL = 'https://ehrdaknckyduayrulydf.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVocmRha25ja3lkdWF5cnVseWRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNTE5NTAsImV4cCI6MjExMjgyNzk1MH0.LGK4H5IeK27aWDN9RSyxJZQkTq9qq8peKG0wXIXqmlc';
const VAPID = 'BKQleuEbmNt5gSAVQNoTZOL-7CGVuwr_ciAKAwVNJw1a-yUYXMusUPSxnnXXT1WSlvjziJCVBOlpbUM0Qcz-aDs';
const MAIL = '@halka.app';
const PART = 45 * 1024 * 1024; // Supabase ücretsiz planı tek dosyada 50 MB'a izin verir; büyük dosyalar parçalara bölünür
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'hkchat-auth' }, realtime: { params: { eventsPerSecond: 30 } } });

/* ---------- küçük yardımcılar ---------- */
const appEl = document.getElementById('app');
const D = () => appEl.ownerDocument;
const W = () => D().defaultView;
const $ = (s, r) => (r || appEl).querySelector(s);
const $$ = (s, r) => [...(r || appEl).querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function h(html) { const t = D().createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const HOOKS = {};
function on(n, f) { (HOOKS[n] = HOOKS[n] || []).push(f); }
function emit(n, ...a) { for (const f of HOOKS[n] || []) { try { f(...a); } catch (e) { console.error('hook ' + n, e); } } }
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now());
const P = {
  dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  video: '<path d="m23 7-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  micoff: '<path d="m1 1 22 22M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.6"/><path d="M17 16.9A7 7 0 0 1 5 12v-2m14 0v2c0 .8-.1 1.5-.4 2.2M12 19v3"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  clip: '<path d="m21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  reply: '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  pin: '<path d="M12 17v5M9 10.8V4h6v6.8l3 3.2v2H6v-2z"/>',
  fwd: '<path d="m15 17 5-5-5-5"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  down: '<path d="m6 9 6 6 6-6"/>', up: '<path d="m18 15-6-6-6 6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  loc: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  poll: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  mega: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  belloff: '<path d="M13.7 21a2 2 0 0 1-3.4 0M18.6 13A17.9 17.9 0 0 1 18 8M6.3 6.3A6 6 0 0 0 6 8c0 7-3 9-3 9h14M18 8a6 6 0 0 0-9.3-5M1 1l22 22"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  block: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  camoff: '<path d="m1 1 22 22M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.7 0H14a2 2 0 0 1 2 2v3.3l1 1L23 7v10"/>',
  flip: '<path d="M20 7h-9M14 17H5M17 4l3 3-3 3M7 14l-3 3 3 3"/>',
  blur: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="10.5" stroke-dasharray="1 4"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 0 1-.9-3.8A8.4 8.4 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8z"/>',
  min: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/>',
  float: '<rect x="2" y="4" width="20" height="16" rx="2"/><rect x="11" y="11" width="9" height="7" rx="1" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M6 4l14 8-14 8z" fill="currentColor"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>',
  vol: '<path d="M11 5 6 9H2v6h4l5 4V5zM19.1 4.9a10 10 0 0 1 0 14.2M15.5 8.5a5 5 0 0 1 0 7"/>',
  tr: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  ptt: '<rect x="7" y="2" width="10" height="20" rx="3"/><path d="M10 6h4M12 2V0M10 13h4M10 16h4"/>',
  sticker: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9.5L21 14.5V5a2 2 0 0 0-2-2z"/><path d="M15 21v-4a2 2 0 0 1 2-2h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  phoneoff: '<path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8M23 1 1 23"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>', mute: '<path d="M11 5 6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6"/>', reels: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8.5h18M8 3l3 5.5M14 3l3 5.5"/><path d="M10 12v6l5-3z"/>', scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>', wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M3 21l9-9M12.2 6.2 11 5"/>', crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  archive: '<path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 10.8C22 6 17.5 2 12 2z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  once: '<circle cx="12" cy="12" r="10"/><path d="M11 8h1v8"/>',
  speaker: '<rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M12 6h.01"/>'
};
const I = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${P[n] || ''}</svg>`;

const S = {
  me: null, prof: new Map(), chats: new Map(), msgs: new Map(), byId: new Map(), full: new Set(),
  cur: null, reads: new Map(), seen: new Map(), reacts: new Map(), votes: new Map(), opens: new Map(), stars: new Set(),
  blocks: new Set(), blockedBy: new Set(), online: new Map(), stickers: [], stories: [], storyViews: new Map(),
  tab: 'chats', reply: null, edit: null, filter: '', typingT: 0, prefs: {}, unreadTotal: 0
};
const isDM = c => c.startsWith('dm_');
const dmId = (a, b) => 'dm_' + [a, b].sort().join('_');
const otherOf = c => c.slice(3).split('_').find(x => x !== S.me.id) || S.me.id;
const pname = id => (S.prof.get(id)?.name) || 'Biri';
const initials = n => (n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const palette = ['#2563eb', '#0ea5e9', '#0d9488', '#059669', '#4f46e5', '#0891b2', '#1e40af', '#047857', '#b45309', '#475569'];
const colorOf = id => palette[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length];
function avHTML(p, cls = '', dot = false) {
  if (!p) return `<div class="av ${cls}">?</div>`;
  const img = p.avatar_url || p.avatar;
  return `<div class="av ${cls}" style="${img ? `background-image:url('${esc(img)}')` : `background:${colorOf(p.id || p.name)}`}">${img ? '' : esc(initials(p.name))}${dot ? '<i class="dot"></i>' : ''}</div>`;
}
function fmtT(d) { d = new Date(d); return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); }
function fmtDay(d) {
  d = new Date(d); const n = new Date(); const y = new Date(); y.setDate(n.getDate() - 1);
  if (d.toDateString() === n.toDateString()) return 'Bugün';
  if (d.toDateString() === y.toDateString()) return 'Dün';
  return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: d.getFullYear() !== n.getFullYear() ? 'numeric' : undefined, weekday: (n - d) < 6 * 864e5 ? 'long' : undefined });
}
function fmtList(d) { d = new Date(d); const n = new Date(); if (d.toDateString() === n.toDateString()) return fmtT(d); if ((n - d) < 6 * 864e5) return d.toLocaleDateString('tr-TR', { weekday: 'short' }); return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: '2-digit' }); }
function fmtFull(d) { return new Date(d).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); }
function fmtSize(b) { if (!b) return ''; if (b < 1024) return b + ' B'; if (b < 1048576) return (b / 1024).toFixed(0) + ' KB'; return (b / 1048576).toFixed(1) + ' MB'; }
function fmtDur(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function lastSeenTxt(id) {
  if (S.online.has(id)) return 'çevrimiçi';
  const p = S.prof.get(id); if (!p?.last_seen) return '';
  const d = new Date(p.last_seen), n = new Date();
  if (d.toDateString() === n.toDateString()) return 'son görülme bugün ' + fmtT(d);
  const y = new Date(); y.setDate(n.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'son görülme dün ' + fmtT(d);
  return 'son görülme ' + d.toLocaleDateString('tr-TR') + ' ' + fmtT(d);
}
function vib(p) { try { if (S.prefs.vibrate !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
function toast(t, ms = 2600) { const e = h(`<div class="toast">${esc(t)}</div>`); appEl.appendChild(e); setTimeout(() => e.remove(), ms); }
function errT(e) { console.error(e); toast('Hata: ' + (e?.message || e)); }

/* ---------- overlay / sheet ---------- */
function overlay(inner, { onClose, cls = '' } = {}) {
  const ov = h(`<div class="ov ${cls}"></div>`); ov.appendChild(typeof inner === 'string' ? h(inner) : inner);
  const close = () => { ov.remove(); onClose && onClose(); };
  ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
  ov.close = close; appEl.appendChild(ov); return ov;
}
function sheet(title, body, { wide, foot, onClose, back } = {}) {
  const el = h(`<div class="sheet ${wide ? 'wide' : ''}"><div class="sh">${back ? `<button class="ib" data-back>${I('back')}</button>` : ''}<div class="t">${title}</div><button class="ib" data-x>${I('x')}</button></div><div class="sb"></div>${foot ? '<div class="sf"></div>' : ''}</div>`);
  const sbx = el.querySelector('.sb'); if (typeof body === 'string') sbx.innerHTML = body; else if (body) sbx.appendChild(body);
  if (foot) { const f = el.querySelector('.sf'); if (typeof foot === 'string') f.innerHTML = foot; else f.appendChild(foot); }
  const ov = overlay(el, { onClose }); el.querySelector('[data-x]').onclick = () => ov.close();
  if (back) el.querySelector('[data-back]').onclick = () => { ov.close(); back(); };
  ov.body = sbx; ov.el = el; return ov;
}
function ask(title, text, okTxt = 'Tamam', danger) {
  return new Promise(res => {
    const ov = sheet(esc(title), `<div style="color:var(--ink2)">${text}</div>`, { foot: `<button class="btn ghost" data-n>Vazgeç</button><button class="btn ${danger ? 'red' : ''}" data-y>${esc(okTxt)}</button>`, onClose: () => res(false) });
    ov.el.querySelector('[data-n]').onclick = () => ov.close();
    ov.el.querySelector('[data-y]').onclick = () => { ov.remove(); res(true); };
  });
}
function prompt2(title, fields, okTxt = 'Kaydet') {
  return new Promise(res => {
    const body = h('<div style="display:flex;flex-direction:column;gap:10px"></div>');
    fields.forEach(f => body.appendChild(h(`<label>${esc(f.label)}${f.area ? `<textarea rows="3" name="${f.name}" placeholder="${esc(f.ph || '')}">${esc(f.value || '')}</textarea>` : `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(f.value || '')}" placeholder="${esc(f.ph || '')}" ${f.max ? `maxlength="${f.max}"` : ''}>`}</label>`)));
    const ov = sheet(esc(title), body, { foot: `<button class="btn ghost" data-n>Vazgeç</button><button class="btn" data-y>${esc(okTxt)}</button>`, onClose: () => res(null) });
    const go = () => { const o = {}; $$('input,textarea', body).forEach(i => o[i.name] = i.value); ov.remove(); res(o); };
    ov.el.querySelector('[data-n]').onclick = () => ov.close();
    ov.el.querySelector('[data-y]').onclick = go;
    $$('input', body).forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
    setTimeout(() => $('input,textarea', body)?.focus(), 50);
  });
}
function pickFile(accept, multiple) {
  return new Promise(res => {
    const i = D().createElement('input'); i.type = 'file'; if (accept) i.accept = accept; i.multiple = !!multiple;
    i.onchange = () => res([...i.files]); i.style.display = 'none'; appEl.appendChild(i); i.click(); setTimeout(() => i.remove(), 60000);
  });
}

/* ---------- ses efektleri ---------- */
let AC;
function actx() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
function beep(seq, vol = .12) {
  try {
    const a = actx(); let t = a.currentTime;
    seq.forEach(([f, d, type]) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); t += d * .8; });
  } catch (e) { }
}
const sndMsg = () => S.prefs.sound !== false && beep([[880, .09], [1320, .14]]);
const sndSent = () => S.prefs.sound !== false && beep([[660, .06], [990, .08]], .05);

/* ---------- metin biçimleme ---------- */
const URL_RE = /\bhttps?:\/\/[^\s<]+[^\s<.,:;"')\]!?]/gi;
function fmtText(t, hlq) {
  let s = esc(t || '');
  const blocks = [];
  s = s.replace(/```([\s\S]+?)```/g, (_, c) => { blocks.push('<pre>' + c.replace(/^\n/, '') + '</pre>'); return '\u0000' + (blocks.length - 1) + '\u0000'; });
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => { codes.push('<code>' + c + '</code>'); return '\u0001' + (codes.length - 1) + '\u0001'; });
  s = s.replace(URL_RE, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,!?:;])/g, '$1<b>$2</b>');
  s = s.replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,!?:;])/g, '$1<i>$2</i>');
  s = s.replace(/(^|[\s(])~([^~\n]+)~(?=$|[\s).,!?:;])/g, '$1<s>$2</s>');
  s = s.replace(/(^|\s)@([a-z0-9._]{2,24})/gi, (m, a, u) => [...S.prof.values()].some(p => p.username === u.toLowerCase()) ? `${a}<span class="mention">@${u}</span>` : m);
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => codes[i]).replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i]);
  if (hlq) { const rx = new RegExp('(' + hlq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![^<]*>)', 'gi'); s = s.replace(rx, '<mark>$1</mark>'); }
  return s;
}
const onlyEmoji = t => t && t.length <= 12 && /^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s)+$/u.test(t) && !/^[\d#*\s]+$/.test(t);


/* ---------- tema renkli logo ---------- */
let lgN = 0;
function logoSVG(style = '') { const n = 'hk' + (++lgN); return `<svg class="hklogo" style="${style}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="b${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--lg-b1)"/><stop offset="1" style="stop-color:var(--lg-b2)"/></linearGradient><radialGradient id="g${n}" cx=".3" cy=".15" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient><path id="r${n}" fill-rule="evenodd" d="M44 318 C20 270 150 222 300 214 C420 208 486 236 470 270 C462 250 410 236 320 238 C190 244 70 282 74 330 C76 352 120 366 190 368 L246 368 L290 442 L300 366 C380 356 446 330 470 290 C460 340 360 378 248 384 C140 390 60 360 44 318 Z"/><clipPath id="f${n}"><rect x="0" y="300" width="512" height="212"/></clipPath><clipPath id="c${n}"><path d="M0 0 H512 V352 C400 362 300 362 200 356 C120 352 70 342 0 330 Z"/></clipPath></defs><rect width="512" height="512" rx="116" fill="url(#b${n})"/><rect width="512" height="512" rx="116" fill="url(#g${n})"/><rect x="3" y="3" width="506" height="506" rx="113" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="6"/><g transform="translate(46 44) scale(.82)"><g style="fill:var(--lg-ring)"><use href="#r${n}"/></g><g clip-path="url(#c${n})"><g style="fill:var(--lg-p1);stroke:var(--lg-gap)" stroke-width="10"><circle cx="158" cy="118" r="44"/><path d="M86 380 V224 C86 192 110 170 142 170 H174 C206 170 230 192 230 224 V380 Z"/><circle cx="354" cy="118" r="44"/><path d="M282 380 V224 C282 192 306 170 338 170 H370 C402 170 426 192 426 224 V380 Z"/></g><g style="fill:var(--lg-p2);stroke:var(--lg-gap)" stroke-width="12"><circle cx="256" cy="152" r="48"/><path d="M176 400 V262 C176 228 202 206 236 206 H276 C310 206 336 228 336 262 V400 Z"/></g></g><g style="fill:var(--lg-ring)" clip-path="url(#f${n})"><use href="#r${n}"/></g></g></svg>`; }
/* ---------- taslak, rozet, geri tuşu, kaydırarak geri, çevrimdışı ---------- */
function togglePrefList(k, c) { const l = S.prefs[k] || []; S.prefs[k] = l.includes(c) ? l.filter(x => x !== c) : [...l, c]; savePrefs(); renderList(); }
function isMobile() { return W().innerWidth <= 760; }
function saveDraft(c, v) { try { if (v && v.trim()) localStorage.setItem('hk-draft-' + c, v); else localStorage.removeItem('hk-draft-' + c); } catch (e) { } }
function draftOf(c) { const v = S['draft' + c] ?? localStorage.getItem('hk-draft-' + c); return v && v.trim() ? v.trim() : ''; }
function appBadge() {
  try {
    let n = 0; for (const c of S.chats.keys()) if (!isMuted(c)) n += unreadOf(c) || 0;
    if ('setAppBadge' in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { });
    document.title = (n ? `(${n}) ` : '') + 'HK CHAT';
  } catch (e) { }
}
function closeTop() {
  if ($('#ctx')) { closeCtx(); return true; }
  const lb = [...$$('.lb')].pop(); if (lb) { (lb.querySelector('.x') || lb).click(); return true; }
  const ov = [...$$('.ov')].pop(); if (ov && ov.close) { ov.close(); return true; }
  const svw = [...$$('.sv')].pop(); if (svw?.closeTop) return svw.closeTop();
  const rl = $('#reels'); if (rl?.closeTop) return rl.closeTop();
  if ($('#picker')) { $('#picker').remove(); return true; }
  return false;
}
function goBack() { if (history.state?.chat) history.back(); else closeChat(); }
window.addEventListener('popstate', () => {
  if (closeTop()) { if ((S.cur || S.view) && isMobile()) history.pushState({ chat: S.cur || 'home' }, ''); return; }
  if (S.cur || S.view) closeChat();
});
let swipeReady = false;
function setupSwipeBack() {
  if (swipeReady) return; swipeReady = true;
  let sx = 0, sy = 0, dx = 0, on = false, locked = false, el = null;
  const doc = document;
  doc.addEventListener('touchstart', e => {
    on = false;
    if (!isMobile() || e.touches.length !== 1) return;
    const t = e.touches[0]; if (t.clientX > 30) return;
    if (doc.querySelector('.cam, .ed, .sv, #call:not(.mini)')) return;
    const ov = [...doc.querySelectorAll('.ov')].pop();
    el = ov ? ov.querySelector('.sheet') : ((S.cur || S.view) && $('#main')?.classList.contains('chatting') ? $('#pane') : null);
    if (!el) return;
    sx = t.clientX; sy = t.clientY; dx = 0; on = true; locked = false;
  }, { passive: true });
  doc.addEventListener('touchmove', e => {
    if (!on) return; const t = e.touches[0]; dx = t.clientX - sx; const dy = t.clientY - sy;
    if (!locked) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { on = false; return; }
      if (dx < 10) return;
      locked = true; el.classList.add('swiping'); if (el.id === 'pane') $('#main').classList.add('swipe-peek');
    }
    el.style.transform = `translateX(${Math.max(0, dx)}px)`;
  }, { passive: true });
  const end = () => {
    if (!on) return; on = false; if (!locked) return;
    const p = el; p.classList.remove('swiping');
    const done = () => { p.style.transform = ''; $('#main')?.classList.remove('swipe-peek'); };
    if (dx > Math.min(110, W().innerWidth * .3)) {
      p.classList.add('swipe-out'); vib(8);
      setTimeout(() => { p.classList.remove('swipe-out'); done(); if (p.id === 'pane') goBack(); else closeTop(); }, 200);
    } else { p.classList.add('swipe-back'); setTimeout(() => { p.classList.remove('swipe-back'); done(); }, 230); }
  };
  doc.addEventListener('touchend', end, { passive: true });
  doc.addEventListener('touchcancel', end, { passive: true });
}
let offReady = false;
function setupOffline() {
  if (offReady) return; offReady = true;
  const upd = () => {
    document.getElementById('offbar')?.remove();
    if (!navigator.onLine) document.body.appendChild(h(`<div id="offbar">📡 Bağlantı yok — yeniden bağlanılıyor…</div>`));
    else toast('Bağlantı geri geldi ✓');
  };
  window.addEventListener('offline', upd); window.addEventListener('online', upd);
  if (!navigator.onLine) upd();
}

/* ---------- AUTH ---------- */
function showAuth(mode = 'login', msg = '') {
  $('#splash')?.remove();
  appEl.classList.remove('booting');
  appEl.innerHTML = `<div id="auth"><div class="auth-card">
    <div class="lg">${logoSVG()}<div class="wordmark">HK CHAT</div><div style="color:var(--ink3);font-size:13px">Arkadaşlarınla özel sohbet</div></div>
    <div class="tabs"><button data-m="login" class="${mode === 'login' ? 'on' : ''}">Giriş yap</button><button data-m="signup" class="${mode === 'signup' ? 'on' : ''}">Kayıt ol</button></div>
    <form id="af">
      ${mode === 'signup' ? '<input name="name" placeholder="Adın (ör. Ali Yılmaz)" maxlength="40" autocomplete="name" required>' : ''}
      ${mode !== 'forgot' && mode !== 'code' ? '<input name="u" placeholder="Kullanıcı adı" autocomplete="username" autocapitalize="none" required>' : ''}
      ${mode === 'code' ? `<div style="font-size:13px;color:var(--ink2)">Kurtarma kodunla yeni şifre belirle. Kod tek kullanımlıktır.</div>
        <input name="u" placeholder="Kullanıcı adı" autocapitalize="none" required><input name="code" placeholder="Kurtarma kodu (ABCD-EFGH-JKLM)" autocapitalize="characters" required><input name="p" type="password" placeholder="Yeni şifre (en az 6)" required>` : ''}
      ${mode === 'forgot' ? `<div class="fopts"><button type="button" class="opt" data-m="code">🛟<span class="grow"><b>Kurtarma kodum var</b><br><small>Kimseye sormadan hemen yeni şifre</small></span></button></div><div style="font-size:13px;color:var(--ink2)">Ya da kullanıcı adını ve <b>yeni</b> şifreni yaz. İsteğin yöneticiye gider; onaylayınca yeni şifrenle girersin.</div>
        <input name="u" placeholder="Kullanıcı adı" autocapitalize="none" required><input name="p" type="password" placeholder="Yeni şifre (en az 6)" required><input name="note" placeholder="Yöneticiye not (ör. ben Ali)">` : mode === 'code' ? '' : `<input name="p" type="password" placeholder="Şifre" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required>`}
      <div class="msg">${esc(msg)}</div>
      <button class="btn" type="submit">${mode === 'login' ? 'Giriş yap' : mode === 'signup' ? 'Hesap oluştur' : mode === 'code' ? 'Şifreyi yenile ve gir' : 'İsteği yöneticiye gönder'}</button>
      ${mode === 'login' ? '<button type="button" class="lnk" data-m="forgot">Şifremi unuttum</button>' : mode === 'forgot' || mode === 'code' ? '<button type="button" class="lnk" data-m="login">Girişe dön</button>' : ''}
    </form></div></div>`;
  $$('[data-m]').forEach(b => b.onclick = () => showAuth(b.dataset.m));
  $('#af').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const m = $('.msg'); const btn = $('#af .btn');
    const u = (f.u || '').trim().toLowerCase(); btn.disabled = true; m.textContent = 'Bekle…';
    try {
      if (mode === 'code') {
        const { data, error } = await sb.rpc('reset_with_code', { p_username: u, p_code: (f.code || '').trim(), p_new: f.p });
        if (error) throw error; if (data !== 'ok') throw new Error(data);
      }
      if (mode === 'forgot') {
        const { data, error } = await sb.rpc('request_reset', { p_username: u, p_password: f.p, p_note: f.note || '' });
        if (error) throw error; if (!data) throw new Error('Kullanıcı bulunamadı ya da şifre çok kısa.');
        showAuth('login', 'İstek gönderildi ✓ Yönetici onaylayınca yeni şifrenle girebilirsin.'); return;
      }
      if (mode === 'signup') {
        const { data, error } = await sb.rpc('sign_up', { p_username: u, p_password: f.p, p_name: f.name });
        if (error) throw error; if (data !== 'ok') throw new Error(data);
      }
      const { error } = await sb.auth.signInWithPassword({ email: u + MAIL, password: f.p });
      if (error) throw new Error(/banned/i.test(error.message) ? 'Bu hesap uygulamadan çıkarıldı.' : 'Kullanıcı adı ya da şifre yanlış.');
      if (mode === 'code') toast('✅ Şifren yenilendi. Güvenlik bölümünden yeni bir kurtarma kodu oluşturmayı unutma.', 6000);
      boot();
    } catch (er) { m.textContent = er.message; btn.disabled = false; }
  };
}

function showPending() {
  $('#splash')?.remove(); appEl.classList.remove('booting');
  appEl.innerHTML = `<div id="auth"><div class="auth-card" style="text-align:center"><div class="lg">${logoSVG()}<div class="wordmark">HK CHAT</div></div>
    <div style="font-size:40px">⏳</div><h3 style="margin:4px 0">Onay bekleniyor</h3>
    <div style="color:var(--ink2);font-size:14px">Merhaba <b>${esc(S.me.name)}</b>! Hesabın oluşturuldu. Yönetici onayladığında uygulama kendiliğinden açılacak.</div>
    <button class="btn" id="pChk" style="margin-top:14px">Tekrar kontrol et</button><button class="lnk" id="pOut">Çıkış yap</button></div></div>`;
  const chk = async () => { const { data } = await sb.from('profiles').select('approved,banned').eq('id', S.me.id).single(); if (!data) { await sb.auth.signOut(); return showAuth('login', 'Kaydın reddedildi.'); } if (data.approved) { clearInterval(t); boot(); } };
  const t = setInterval(chk, 10000);
  $('#pChk').onclick = chk; $('#pOut').onclick = async () => { clearInterval(t); await sb.auth.signOut(); location.reload(); };
}

/* ---------- AÇILIŞ ---------- */
let booted = false;
async function start() {
  if (/netlify\.app$/.test(location.hostname)) document.body.classList.add('nf'); // Netlify rozetinin altında kalmasın
  loadPrefs();
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return setTimeout(() => showAuth(), 700);
  boot();
}
function loadPrefs() {
  try { S.prefs = JSON.parse(localStorage.getItem('hk-prefs') || '{}'); } catch (e) { S.prefs = {}; }
  applyTheme();
}
function savePrefs() { localStorage.setItem('hk-prefs', JSON.stringify(S.prefs)); applyTheme(); if (S.me) sb.from('profiles').update({ prefs: S.prefs }).eq('id', S.me.id).then(() => { }); }
const WALLS = {
  none: 'none',
  aurora: 'radial-gradient(900px 500px at 0% 0%,rgb(var(--accrgb) / .2),transparent),radial-gradient(800px 500px at 100% 100%,rgb(var(--acc2rgb) / .12),transparent)',
  dots: 'radial-gradient(circle at 1px 1px,rgb(var(--accrgb) / .19) 1px,transparent 0) 0 0/22px 22px',
  sunset: 'linear-gradient(160deg,#ff7e5f22,#feb47b22,#6a309333)',
  ocean: 'linear-gradient(160deg,#2193b033,#6dd5ed22,#1c1c4033)',
  forest: 'linear-gradient(160deg,#13403533,#71b28022,#0b3d2033)',
  grid: 'linear-gradient(rgb(var(--accrgb) / .08) 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,rgb(var(--accrgb) / .08) 1px,transparent 1px) 0 0/26px 26px'
};
function applyTheme() {
  const docs = [document]; if (pip.win) docs.push(pip.win.document);
  for (const d of docs) {
    d.body.classList.toggle('light', S.prefs.theme === 'light');
    const w = S.prefs.wallImg ? `url('${S.prefs.wallImg}')` : (WALLS[S.prefs.wall || 'aurora'] || 'none');
    d.documentElement.style.setProperty('--wall', w);
    ['--accg', '--me', '--me2', '--acc', '--acc2'].forEach(k => d.documentElement.style.removeProperty(k)); // eski renk ayarlarını temizle
    d.body.classList.toggle('th-emerald', S.prefs.accent === 'emerald');
    d.body.classList.toggle('th-graphite', S.prefs.accent === 'graphite');
    d.body.classList.toggle('th-neon', S.prefs.accent === 'neon');
    d.body.classList.toggle('th-gold', S.prefs.accent === 'gold');
    emit('theme', d);
  }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', S.prefs.theme === 'light' ? '#ffffff' : ({ emerald: '#03100c', graphite: '#0a0b0e', neon: '#05010d', gold: '#0d0a05' }[S.prefs.accent] || '#060b17'));
}

async function boot() {
  if (booted) return; booted = true;
  try {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { booted = false; return showAuth(); }
    const { data: me, error } = await sb.from('profiles').select('*').eq('id', user.id).single();
    if (error || !me) { await sb.auth.signOut(); booted = false; return showAuth('login', 'Profil bulunamadı.'); }
    if (me.banned) { await sb.auth.signOut(); booted = false; return showAuth('login', 'Bu hesap uygulamadan çıkarıldı.'); }
    S.me = me; if (me.prefs && typeof me.prefs === 'object') { S.prefs = { ...me.prefs, ...S.prefs }; applyTheme(); }
    if (me.approved === false) { booted = false; return showPending(); }
    await loadAll();
    renderShell();
    subscribe();
    hkCalls.init();
    registerSW();
    setInterval(() => { if (D().visibilityState === 'visible') sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', S.me.id).then(() => { }); }, 60000);
    sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', S.me.id).then(() => { });
    setupSwipeBack(); setupOffline();
    const q = new URLSearchParams(location.search); const c = q.get('chat'); const go = q.get('go');
    history.replaceState(null, '', location.pathname);
    if (c && S.chats.has(c)) openChat(c); else openHome(true);
    let hidAt = 0;
    D().addEventListener('visibilitychange', () => {
      if (D().visibilityState === 'hidden') { hidAt = Date.now(); return; }
      if (hidAt && Date.now() - hidAt > 10 * 60e3 && !$('#call') && !D().querySelector('.ov') && S.view !== 'home') { if (isMobile() && S.cur) closeChat(); openHome(true); }
      hidAt = 0;
    });
    emit('boot', go);
    if (q.get('float') === '1') setTimeout(() => toast('Yüzen pencere için sağ üstteki ▣ düğmesine bas'), 1500);
  } catch (e) { console.error(e); booted = false; showAuth('login', 'Bağlantı hatası, tekrar dene.'); }
}

async function loadAll() {
  const [pr, ch, cm, cs, rd, st, bl, bl2, sk, ms, sto] = await Promise.all([
    sb.from('profiles').select('*'),
    sb.from('chats').select('*'),
    sb.from('chat_members').select('*'),
    sb.from('chat_settings').select('*'),
    sb.from('reads').select('*').eq('user_id', S.me.id),
    sb.from('stars').select('message_id').eq('user_id', S.me.id),
    sb.from('blocks').select('*').eq('user_id', S.me.id),
    sb.from('blocks').select('*').eq('blocked_id', S.me.id),
    sb.from('stickers').select('*').order('created_at', { ascending: false }).limit(300),
    sb.from('messages').select('*').order('created_at', { ascending: false }).limit(1500),
    sb.from('stories').select('*').order('created_at')
  ]);
  (pr.data || []).forEach(p => { if (p.approved !== false || p.id === S.me.id) S.prof.set(p.id, p); });
  S.chats.clear();
  S.chats.set('genel', { id: 'genel', kind: 'group', name: 'Genel', description: 'Herkesin olduğu ana grup', members: null, admins: new Set() });
  (ch.data || []).forEach(c => S.chats.set(c.id, { ...c, members: new Set(), admins: new Set() }));
  (cm.data || []).forEach(m => { const c = S.chats.get(m.chat_id); if (c) { c.members.add(m.user_id); if (m.role === 'admin') c.admins.add(m.user_id); } });
  (cs.data || []).forEach(x => { const c = S.chats.get(x.chat); if (c) c.set = x; else S.pendingSet = { ...(S.pendingSet || {}), [x.chat]: x }; });
  S.dmSet = S.pendingSet || {};
  (rd.data || []).forEach(r => S.reads.set(r.chat, r));
  (st.data || []).forEach(r => S.stars.add(r.message_id));
  (bl.data || []).forEach(r => S.blocks.add(r.blocked_id));
  (bl2.data || []).forEach(r => S.blockedBy.add(r.user_id));
  S.stickers = sk.data || [];
  S.stories = sto.data || [];
  const msgs = (ms.data || []).reverse();
  msgs.forEach(m => { ensureDM(m.chat); addMsg(m, true); });
  await loadMeta(msgs.map(m => m.id));
}
function ensureDM(c) {
  if (!isDM(c) || S.chats.has(c)) return S.chats.get(c);
  const o = otherOf(c); const ch = { id: c, kind: 'dm', other: o, members: new Set([S.me.id, o]), admins: new Set(), set: S.dmSet?.[c] };
  S.chats.set(c, ch); return ch;
}
function chatName(c) { const ch = S.chats.get(c); if (!ch) return ''; if (ch.kind === 'dm') return ch.other === S.me.id ? pname(S.me.id) + ' (Sen)' : pname(ch.other); return ch.name || 'Grup'; }
function chatAvatar(c, cls = '') {
  const ch = S.chats.get(c); if (!ch) return avHTML(null, cls);
  if (ch.kind === 'dm') return avHTML(S.prof.get(ch.other), cls, S.online.has(ch.other) && ch.other !== S.me.id);
  if (c === 'genel') return `<div class="av ${cls}" style="background:var(--accg)">${logoSVG('width:100%;height:100%;display:block')}</div>`;
  if (ch.avatar_url) return `<div class="av ${cls}" style="background-image:url('${esc(ch.avatar_url)}')"></div>`;
  return `<div class="av ${cls}" style="background:${colorOf(c)}">${ch.kind === 'channel' ? I('mega') : esc(initials(ch.name))}</div>`;
}
function members(c) {
  const ch = S.chats.get(c); if (!ch) return [];
  if (c === 'genel') return [...S.prof.values()].filter(p => !p.banned).map(p => p.id);
  return [...ch.members];
}
function isChatAdmin(c) { const ch = S.chats.get(c); return S.me.is_admin || (ch && ch.admins.has(S.me.id)); }
function canPost(c) { const ch = S.chats.get(c); if (!ch) return false; if (ch.kind === 'channel') return isChatAdmin(c); if (ch.kind === 'dm' && (S.blockedBy.has(ch.other))) return false; return true; }
function chatSet(c) { return S.chats.get(c)?.set || {}; }

function addMsg(m, silent) {
  if (m.hidden_for && m.hidden_for.includes(S.me.id)) { removeMsg(m.id); return null; }
  if (m.expires_at && new Date(m.expires_at) < new Date()) return null;
  const arr = S.msgs.get(m.chat) || []; S.msgs.set(m.chat, arr);
  const old = S.byId.get(m.id);
  if (old) { Object.assign(old, m); return old; }
  S.byId.set(m.id, m);
  if (!arr.length || arr[arr.length - 1].created_at <= m.created_at) arr.push(m);
  else { let i = arr.length; while (i > 0 && arr[i - 1].created_at > m.created_at) i--; arr.splice(i, 0, m); }
  return m;
}
function removeMsg(id) { const m = S.byId.get(id); if (!m) return; S.byId.delete(id); const arr = S.msgs.get(m.chat) || []; const i = arr.indexOf(m); if (i >= 0) arr.splice(i, 1); const el = $(`[data-id="${id}"]`); if (el) { emit('dust', el); el.remove(); } }

async function loadMeta(ids) {
  if (!ids.length) return;
  for (let i = 0; i < ids.length; i += 300) {
    const part = ids.slice(i, i + 300);
    const [r, s, v, o] = await Promise.all([
      sb.from('reactions').select('*').in('message_id', part),
      sb.from('seen').select('*').in('message_id', part),
      sb.from('poll_votes').select('*').in('message_id', part),
      sb.from('opens').select('*').in('message_id', part)
    ]);
    (r.data || []).forEach(x => setReact(x));
    (s.data || []).forEach(x => setSeen(x));
    (v.data || []).forEach(x => setVote(x));
    (o.data || []).forEach(x => { const mm = S.opens.get(x.message_id) || new Map(); mm.set(x.user_id, x.opened_at); S.opens.set(x.message_id, mm); });
  }
}
function setReact(x, del) { const mm = S.reacts.get(x.message_id) || new Map(); if (del) mm.delete(x.user_id); else mm.set(x.user_id, x.emoji); S.reacts.set(x.message_id, mm); }
function setSeen(x) { const mm = S.seen.get(x.message_id) || new Map(); mm.set(x.user_id, x.seen_at); S.seen.set(x.message_id, mm); }
function setVote(x, del) { const mm = S.votes.get(x.message_id) || new Map(); if (del) mm.delete(x.user_id); else mm.set(x.user_id, x.option); S.votes.set(x.message_id, mm); }

/* ---------- REALTIME ---------- */
let dbCh, onCh;
function subscribe() {
  dbCh = sb.channel('db-' + S.me.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, p => onMsg(p))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reactions' }, p => { setReact(p.eventType === 'DELETE' ? p.old : p.new, p.eventType === 'DELETE'); refreshMsg((p.new || p.old).message_id); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'seen' }, p => { setSeen(p.new); const m = S.byId.get(p.new.message_id); if (m && m.sender === S.me.id) refreshMsg(m.id); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'poll_votes' }, p => { setVote(p.eventType === 'DELETE' ? p.old : p.new, p.eventType === 'DELETE'); refreshMsg((p.new || p.old).message_id); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'opens' }, p => { const mm = S.opens.get(p.new.message_id) || new Map(); mm.set(p.new.user_id, p.new.opened_at); S.opens.set(p.new.message_id, mm); refreshMsg(p.new.message_id); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, p => { if (p.new?.id && p.new.approved === false) { if (S.me.is_admin && p.eventType === 'INSERT') { toast(`🛡️ Yeni kayıt onay bekliyor: ${p.new.name}`, 6000); notify({ id: 'appr' + p.new.id, chat: null, sender: p.new.id, kind: 'text', body: 'Yeni kayıt onay bekliyor' }); hkSocial.approvals($('#hApprove')); } return; } if (p.new?.id) { S.prof.set(p.new.id, p.new); if (p.new.id === S.me.id) { S.me = p.new; if (p.new.banned) { sb.auth.signOut(); location.reload(); } } renderList(); if (S.cur) renderChatTop(); } })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chats' }, () => reloadChats())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_members' }, () => reloadChats())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_settings' }, p => { const x = p.new; if (!x?.chat) return; const c = S.chats.get(x.chat); if (c) c.set = x; if (S.cur === x.chat) { renderPinned(); renderChatTop(); } })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, async () => { const { data } = await sb.from('stories').select('*').order('created_at'); S.stories = data || []; renderStories(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'stickers' }, p => { if (!S.stickers.some(s => s.id === p.new.id)) S.stickers.unshift(p.new); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'blocks' }, async () => {
      const [a, b] = await Promise.all([sb.from('blocks').select('*').eq('user_id', S.me.id), sb.from('blocks').select('*').eq('blocked_id', S.me.id)]);
      S.blocks = new Set((a.data || []).map(r => r.blocked_id)); S.blockedBy = new Set((b.data || []).map(r => r.user_id)); if (S.cur) renderComposer();
    })
    .subscribe(st => { if (st === 'SUBSCRIBED' && S.lostConn) { S.lostConn = false; resync(); } if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') S.lostConn = true; });

  onCh = sb.channel('online', { config: { presence: { key: S.me.id } } })
    .on('presence', { event: 'sync' }, () => {
      const st = onCh.presenceState(); S.online.clear();
      for (const k in st) { const last = st[k][st[k].length - 1]; S.online.set(k, last); }
      renderList(); if (S.cur) renderChatTop(); hkCalls.onPresence(); renderCallBanner();
    })
    .on('broadcast', { event: 'ptt' }, ({ payload }) => onPTT(payload))
    .subscribe(async st => { if (st === 'SUBSCRIBED') trackMe(); });
  D().addEventListener('visibilitychange', onVis);
  window.addEventListener('online', () => resync());
}
let myState = { typing: null, call: null };
function pttSend(p) { try { onCh?.send({ type: 'broadcast', event: 'ptt', payload: p }); } catch (e) { } }
let trackT = null, lastTrack = 0;
function trackMe(patch) {
  if (patch) Object.assign(myState, patch);
  clearTimeout(trackT);
  const go = () => { lastTrack = Date.now(); try { onCh?.track({ uid: S.me.id, ...myState, at: Date.now() }); } catch (e) { } };
  const wait = Math.max(0, 400 - (Date.now() - lastTrack)); // art arda gelenleri birleştir (sunucu hız sınırı)
  if (wait) trackT = setTimeout(go, wait); else go();
}
setInterval(() => { if (myState.call && S.me) trackMe(); }, 12000); // arama sürerken durumu tazele
function onVis() { if (D().visibilityState === 'visible') { if (S.cur) markRead(S.cur); resync(); } }
let resyncing = false;
async function resync() {
  if (resyncing || !S.me) return; resyncing = true;
  try {
    const since = [...S.byId.values()].reduce((a, m) => m.created_at > a ? m.created_at : a, '1970');
    const { data } = await sb.from('messages').select('*').gt('created_at', since).order('created_at');
    (data || []).forEach(m => { ensureDM(m.chat); addMsg(m); });
    if (data?.length) { await loadMeta(data.map(m => m.id)); renderList(); if (S.cur) renderMsgs(true); }
  } finally { resyncing = false; }
}
async function reloadChats() {
  const [ch, cm] = await Promise.all([sb.from('chats').select('*'), sb.from('chat_members').select('*')]);
  const keep = new Map([...S.chats].filter(([k, v]) => v.kind === 'dm' || k === 'genel'));
  (ch.data || []).forEach(c => { const old = S.chats.get(c.id); keep.set(c.id, { ...c, members: new Set(), admins: new Set(), set: old?.set }); });
  (cm.data || []).forEach(m => { const c = keep.get(m.chat_id); if (c) { c.members.add(m.user_id); if (m.role === 'admin') c.admins.add(m.user_id); } });
  S.chats = keep;
  if (S.cur && !S.chats.has(S.cur)) closeChat();
  renderList(); if (S.cur) { renderChatTop(); renderComposer(); }
}
function onMsg(p) {
  if (p.eventType === 'DELETE') { removeMsg(p.old.id); renderList(); return; }
  const m = p.new; ensureDM(m.chat);
  if (!S.chats.has(m.chat)) { reloadChats(); }
  const existed = S.byId.has(m.id);
  if (m.hidden_for?.includes(S.me.id)) { removeMsg(m.id); renderList(); return; }
  const mm = addMsg(m); if (!mm) return;
  if (p.eventType === 'INSERT' && !existed) {
    emit('newMsg', m);
    if (m.sender !== S.me.id) { incoming(m); if (S.cur === m.chat) hkSocial.textFX(m); }
    if (S.cur === m.chat) { appendMsg(m); if (m.sender !== S.me.id && D().visibilityState === 'visible') markRead(m.chat); }
  } else refreshMsg(m.id);
  renderList();
}
function isMuted(c) { const r = S.reads.get(c); return r?.muted_until && new Date(r.muted_until) > new Date(); }
function mentionsMe(m) { return (m.body || '').toLowerCase().includes('@' + S.me.username) || (m.meta?.mentions || []).includes(S.me.id); }
function incoming(m) {
  if (S.blocks.has(m.sender)) return;
  const muted = isMuted(m.chat) && !mentionsMe(m);
  const visibleHere = S.cur === m.chat && D().visibilityState === 'visible' && !floatState.bubble;
  if (!muted && !visibleHere) { sndMsg(); vib(m.kind === 'call' ? [200, 100, 200] : 120); notify(m); }
  else if (visibleHere && !muted) beep([[1200, .05]], .04);
  updateBadge();
}
function previewOf(m) {
  if (!m) return '';
  if (m.deleted) return '🚫 Bu mesaj silindi';
  if (m.view_once) return '🔒 Tek görüntülük ' + (m.kind === 'video' ? 'video' : 'fotoğraf');
  const k = { image: '📷 Fotoğraf', video: '🎬 Video', audio: m.meta?.ptt ? '📻 Telsiz mesajı' : '🎤 Sesli mesaj', file: '📄 ' + (m.file_name || 'Belge'), sticker: '✨ Çıkartma', gif: '🎞️ GIF', poll: '📊 ' + (m.body || 'Anket'), location: '📍 Konum', call: '📞 ' + (m.body || 'Arama') };
  if (m.kind === 'game') return hkSocial.previewGame(m);
  if (m.kind === 'watch') return '📺 Birlikte izle: ' + (m.body || 'YouTube');
  if (m.kind === 'video' && m.meta?.round) return '🔵 Görüntülü not';
  const base = k[m.kind] || (m.body || '');
  return (m.kind !== 'text' && m.kind !== 'poll' && m.kind !== 'call' && m.body) ? base + ' · ' + m.body : base;
}
function notify(m) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (D().visibilityState === 'visible' && document.hasFocus() && !floatState.bubble) return;
  try {
    const ch = S.chats.get(m.chat); const title = pname(m.sender) + (ch && ch.kind !== 'dm' ? ' · ' + chatName(m.chat) : '');
    navigator.serviceWorker?.ready.then(r => r.showNotification(title, { body: (mentionsMe(m) ? 'Senden bahsetti: ' : '') + previewOf(m), icon: 'icon-192.png', badge: 'badge-72.png', tag: m.chat, renotify: true, data: { chat: m.chat }, vibrate: [120] })).catch(() => { });
  } catch (e) { }
}
function unreadOf(c) {
  const r = S.reads.get(c); const lr = r?.last_read || '1970';
  let n = 0, men = false;
  for (const m of (S.msgs.get(c) || [])) if (m.created_at > lr && m.sender !== S.me.id && !m.deleted && !S.blocks.has(m.sender)) { n++; if (mentionsMe(m)) men = true; }
  return { n, men };
}
function updateBadge() {
  let t = 0; for (const c of S.chats.keys()) { if (!isMuted(c)) t += unreadOf(c).n; }
  S.unreadTotal = t;
  document.title = (t ? `(${t}) ` : '') + 'HK CHAT';
  if (pip.win) pip.win.document.title = document.title;
  try { if (navigator.setAppBadge) t ? navigator.setAppBadge(t) : navigator.clearAppBadge(); } catch (e) { }
  updateBubble();
}
let readTimers = {};
function markRead(c) {
  const now = new Date().toISOString(); const prev = S.reads.get(c) || {};
  S.reads.set(c, { ...prev, user_id: S.me.id, chat: c, last_read: now });
  clearTimeout(readTimers[c]);
  readTimers[c] = setTimeout(() => {
    sb.from('reads').upsert({ user_id: S.me.id, chat: c, last_read: now, muted_until: prev.muted_until || null }).then(() => { });
    sb.rpc('mark_seen', { p_chat: c }).then(() => { });
  }, 400);
  renderList(); updateBadge();
}

/* ---------- ALT SEKME ÇUBUĞU ---------- */
let pendingTab = null;
function tabPage() { const a = $$('.tabpage'); return a[a.length - 1] || null; }
function closeTabPages() {
  $$('.ov.tabpage').forEach(o => { o._byTab = true; o.close ? o.close() : o.remove(); });
  const r = $('#reels.tabpage'); if (r) r.querySelector('[data-x]')?.click();
}
function watchTabPages() {
  let ret = null, retEl = null;
  new MutationObserver(ms => {
    let goneTab = null;
    for (const m of ms) for (const n of m.removedNodes) if (n.nodeType === 1 && n.classList?.contains('tabpage') && n.dataset.tab !== 'reels' && !n._byTab) goneTab = n.dataset.tab;
    for (const m of ms) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (pendingTab && ((pendingTab === 'reels' && n.id === 'reels') || (pendingTab !== 'reels' && n.classList.contains('ov')))) { n.classList.add('tabpage'); n.dataset.tab = pendingTab; pendingTab = null; }
      else if (goneTab && n.classList.contains('ov')) { ret = goneTab; retEl = n; }
    }
    if (retEl && !retEl.isConnected) { const t = ret; ret = retEl = null; if (!S.cur && !$$('.ov').length) setTimeout(() => { if (!S.cur && !$$('.ov').length) $(`#tabbar [data-tab="${t}"]`)?.click(); }, 50); }
    updTab();
  }).observe(appEl, { childList: true });
}
function updTab() {
  const bar = $('#tabbar'); if (!bar) return;
  const b = D().body; b.classList.toggle('inchat', !!S.cur);
  const tp = tabPage();
  b.classList.toggle('reelstab', !!$('#reels.tabpage'));
  b.classList.toggle('ovopen', !!$$('.ov').find(o => !o.classList.contains('tabpage')) || !!$('#call:not(.mini)') || (!!$('#reels') && !$('#reels.tabpage')));
  if (tp && !b.classList.contains('ovopen')) b.classList.remove('inchat');
  appEl.style.setProperty('--tabh', (bar.offsetHeight || 64) + 'px');
  const act = tp ? tp.dataset.tab : S.cur ? '' : S.view === 'home' ? 'home' : 'chats';
  $$('[data-tab]', bar).forEach(b => b.classList.toggle('on', b.dataset.tab === act));
  const n = S.unreadTotal || 0; const bn = bar.querySelector('.tbn'); if (bn) { bn.classList.toggle('hide', !n); bn.textContent = n > 99 ? '99+' : n; }
}
on('list', updTab); on('open', () => { if (tabPage()) closeTabPages(); updTab(); }); on('home', updTab);
/* ---------- KABUK ---------- */
function renderShell() {
  appEl.classList.remove('booting');
  appEl.innerHTML = `
  <div id="main">
    <aside id="side">
      <div class="top">
        <div class="ttl"><div class="brand">${logoSVG()}<span>HK CHAT</span></div></div>
        <button class="ib" id="bHome" title="Ana sayfa">${I('home')}</button><button class="ib" id="bReels" title="Reels">${I('reels')}</button>
        <button class="ib" id="bFloat" title="Yüzen pencere">${I('float')}</button>
        <button class="ib" id="bNew" title="Yeni sohbet / grup">${I('plus')}</button>
        <button class="ib" id="bMenu" title="Menü">${I('dots')}</button>
      </div>
      <div class="search"><input id="q" placeholder="Ara veya yeni sohbet başlat" autocomplete="off"></div>
      <div id="stories"></div>
      <div class="stabs"><button data-t="chats" class="on">Sohbetler</button><button data-t="calls">Aramalar <span class="cnt hide" id="missN"></span></button><button data-t="stars">Yıldızlı</button><button data-t="people">Kişiler</button></div>
      <div id="list"></div>
    </aside>
    <nav id="tabbar">
      <button data-tab="home">${I('home')}<span>Ana sayfa</span></button>
      <button data-tab="chats">${I('chat')}<span>Sohbetler</span><i class="tbn hide"></i></button>
      <button data-tab="reels">${I('reels')}<span>Reels</span></button>
      <button data-tab="me">${I('user')}<span>Profilim</span></button>
      <button data-tab="theme">${I('palette')}<span>Tema</span></button>
    </nav>
    <section id="pane"><div class="empty">${logoSVG()}<div class="wordmark">HK CHAT</div><div>Soldan bir sohbet seç.<br>Mesajlar uçtan uca saklanır, hiçbiri kaybolmaz.</div></div></section>
  </div>`;
  $('#bMenu').onclick = e => mainMenu(e.currentTarget);
  $('#bNew').onclick = newChatSheet;
  $('#bFloat').onclick = () => goFloat();
  $('#bHome').onclick = () => openHome();
  $('#bReels').onclick = () => hkReels.open();
  watchTabPages();
  $$('#tabbar [data-tab]').forEach(b => b.onclick = () => {
    vib(8); const t = b.dataset.tab;
    const cur = tabPage(); if (cur && cur.dataset.tab === t) return;
    closeTabPages();
    if (!D().body.classList.contains('inpage-win') && ['reels', 'me', 'theme'].includes(t)) pendingTab = t;
    if (t === 'home') openHome();
    else if (t === 'chats') { if (S.cur || S.view === 'home') { if (isMobile()) { S.view = null; closeChat(); } else openHome(true); } $('#list')?.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (t === 'reels') hkReels.open();
    else if (t === 'me') profileSheet(S.me.id);
    else if (t === 'theme') themeSheet();
    updTab();
  });
  $('#q').oninput = e => { S.filter = e.target.value.trim().toLowerCase(); renderList(); };
  $$('.stabs button').forEach(b => b.onclick = () => { S.tab = b.dataset.t; $$('.stabs button').forEach(x => x.classList.toggle('on', x === b)); renderList(); });
  renderStories(); renderList(); updateBadge();
  if (S.me.is_admin) sb.rpc('list_resets').then(({ data }) => { if (data?.length) toast(`🔑 ${data.length} şifre sıfırlama isteği var (Menü → Yönetici)`, 5000); });
}

function lastMsg(c) { const a = S.msgs.get(c) || []; for (let i = a.length - 1; i >= 0; i--) if (!S.blocks.has(a[i].sender)) return a[i]; return null; }
function renderList() {
  const L = $('#list'); if (!L) return;
  const q = S.filter;
  if (S.tab === 'calls') return renderCalls(L);
  if (S.tab === 'stars') return renderStarred(L);
  if (S.tab === 'people') return renderPeople(L);
  const ids = [...S.chats.keys()].filter(c => {
    const ch = S.chats.get(c);
    if (ch.kind === 'dm' && !(S.msgs.get(c) || []).length && c !== S.cur) return false;
    if (q && !chatName(c).toLowerCase().includes(q)) return false;
    const hid = (S.prefs.hideChats || {})[c]; if (hid && !q && c !== S.cur && !((lastMsg(c)?.created_at || '') > hid)) return false;
    return true;
  });
  ids.sort((a, b) => (lastMsg(b)?.created_at || S.chats.get(b).created_at || '0').localeCompare(lastMsg(a)?.created_at || S.chats.get(a).created_at || '0'));
  const pins = S.prefs.pinChats || []; ids.sort((a, b) => (pins.includes(b) ? 1 : 0) - (pins.includes(a) ? 1 : 0));
  if (q) { // kişiler de görünsün
    const extra = [...S.prof.values()].filter(p => p.id !== S.me.id && !p.banned && (p.name.toLowerCase().includes(q) || p.username.includes(q)) && !ids.includes(dmId(S.me.id, p.id)));
    ids.push(...extra.map(p => 'user:' + p.id));
  }
  const typingBy = {}; for (const [u, st] of S.online) if (st.typing && u !== S.me.id) (typingBy[st.typing] = typingBy[st.typing] || []).push(u);
  L.innerHTML = ids.map((c, i) => {
    if (c.startsWith('user:')) { const p = S.prof.get(c.slice(5)); return `<div class="row" data-u="${p.id}" style="animation-delay:${i * 15}ms">${avHTML(p, '', S.online.has(p.id))}<div class="mid"><div class="nm">${esc(p.name)}</div><div class="pv">@${esc(p.username)} · yeni sohbet</div></div></div>`; }
    const ch = S.chats.get(c); const lm = lastMsg(c); const un = unreadOf(c); const muted = isMuted(c);
    const ty = typingBy[c]; let pv;
    if (ty?.length) pv = `<div class="pv typing">${ch.kind === 'dm' ? 'yazıyor…' : esc(pname(ty[0])) + ' yazıyor…'}</div>`;
    else if (c !== S.cur && draftOf(c)) pv = `<div class="pv"><span class="drf">Taslak:</span> ${esc(draftOf(c).slice(0, 60))}</div>`;
    else pv = `<div class="pv">${lm ? (lm.sender === S.me.id ? tick(lm, true) + ' ' : (ch.kind !== 'dm' ? esc(pname(lm.sender).split(' ')[0]) + ': ' : '')) + esc(previewOf(lm)) : esc(ch.description || (ch.kind === 'channel' ? 'Duyuru kanalı' : 'Henüz mesaj yok'))}</div>`;
    const active = [...S.online.values()].some(s => s.call && s.call.chat === c);
    return `<div class="row ${S.cur === c ? 'on' : ''}" data-c="${c}" style="animation-delay:${Math.min(i, 20) * 15}ms">${chatAvatar(c)}<div class="mid"><div class="nm">${esc(chatName(c))}${ch.kind === 'channel' ? '<span class="tag">Kanal</span>' : ''}${active ? '<span class="tag" style="background:var(--ok);color:#fff">📞 aramada</span>' : ''}</div>${pv}</div><div class="rt"><span>${lm ? fmtList(lm.created_at) : ''}</span><div style="display:flex;gap:4px;align-items:center">${pins.includes(c) ? I('pin', 's') : ''}${muted ? I('belloff', 's') : ''}${un.n ? `<span class="badge ${un.men ? 'mention' : ''}">${un.men ? '@' : ''}${un.n}</span>` : ((S.prefs.markUnread || []).includes(c) ? '<span class="badge dot"></span>' : '')}</div></div></div>`;
  }).join('') || `<div class="empty">Sonuç yok</div>`;
  $$('.row[data-c]', L).forEach(r => { r.onclick = () => openChat(r.dataset.c); r.oncontextmenu = e => { e.preventDefault(); chatMenu(r.dataset.c, e); }; });
  $$('.row[data-u]', L).forEach(r => r.onclick = () => openChat(dmId(S.me.id, r.dataset.u)));
  $$('svg.s', L).forEach(s => { s.style.width = '15px'; s.style.height = '15px'; });
  updateMissed(); appBadge(); emit('list', L);
}
function renderPeople(L) {
  const q = S.filter;
  const ps = [...S.prof.values()].filter(p => !p.banned && (!q || p.name.toLowerCase().includes(q) || p.username.includes(q))).sort((a, b) => (S.online.has(b.id) - S.online.has(a.id)) || a.name.localeCompare(b.name, 'tr'));
  L.innerHTML = ps.map(p => `<div class="row" data-u="${p.id}">${avHTML(p, '', S.online.has(p.id))}<div class="mid"><div class="nm">${esc(p.name)}${p.id === S.me.id ? ' <span class="tag">Sen</span>' : ''}${p.is_admin ? ' <span class="tag">Yönetici</span>' : ''}</div><div class="pv">${esc(p.about || '@' + p.username)}</div></div><div class="rt"><span>${S.online.has(p.id) ? '<span style="color:var(--ok)">çevrimiçi</span>' : ''}</span></div></div>`).join('');
  $$('.row', L).forEach(r => r.onclick = () => profileSheet(r.dataset.u));
}
function callMsgs() { return [...S.byId.values()].filter(m => m.kind === 'call').sort((a, b) => b.created_at.localeCompare(a.created_at)); }
function isMissedForMe(m) { return m.kind === 'call' && m.meta?.missed && m.sender !== S.me.id && (!m.meta?.to || m.meta.to.includes(S.me.id)); }
function updateMissed() {
  const lr = localStorage.getItem('hk-calls-seen') || '1970';
  const n = callMsgs().filter(m => isMissedForMe(m) && m.created_at > lr).length;
  const e = $('#missN'); if (e) { e.textContent = n; e.classList.toggle('hide', !n); }
}
function renderCalls(L) {
  localStorage.setItem('hk-calls-seen', new Date().toISOString()); $('#missN')?.classList.add('hide');
  const cs = callMsgs().slice(0, 150);
  L.innerHTML = cs.map(m => {
    const miss = isMissedForMe(m); const out = m.sender === S.me.id; const vid = m.meta?.video;
    return `<div class="row" data-c="${m.chat}" data-v="${vid ? 1 : 0}">${chatAvatar(m.chat)}<div class="mid"><div class="nm ${miss ? 'missed' : ''}">${esc(chatName(m.chat))}</div><div class="pv ${miss ? 'missed' : ''}">${out ? '↗' : '↙'} ${esc(m.body || 'Arama')} · ${fmtFull(m.created_at)}</div></div><button class="ib" data-call>${I(vid ? 'video' : 'phone')}</button></div>`;
  }).join('') || '<div class="empty">Henüz arama yok</div>';
  $$('.row', L).forEach(r => { r.onclick = e => { if (e.target.closest('[data-call]')) hkCalls.start(r.dataset.c, r.dataset.v === '1'); else openChat(r.dataset.c); }; });
}
function renderStarred(L) {
  const ms = [...S.stars].map(id => S.byId.get(id)).filter(Boolean).sort((a, b) => b.created_at.localeCompare(a.created_at));
  L.innerHTML = ms.map(m => `<div class="row" data-c="${m.chat}" data-m="${m.id}">${avHTML(S.prof.get(m.sender), 's')}<div class="mid"><div class="nm">${esc(pname(m.sender))} <span class="tag">${esc(chatName(m.chat))}</span></div><div class="pv">${esc(previewOf(m))}</div></div><div class="rt">${fmtList(m.created_at)}</div></div>`).join('') || '<div class="empty">⭐ Yıldızlı mesaj yok.<br>Mesaja basılı tut → Yıldızla</div>';
  $$('.row', L).forEach(r => r.onclick = () => openChat(r.dataset.c, r.dataset.m));
}

/* ---------- SOHBET AÇ ---------- */
async function openChat(c, focusId) {
  if (c.startsWith('dm_')) ensureDM(c);
  if (!S.chats.has(c)) return;
  if (S.cur && S.cur !== c) { S.reply = null; S.edit = null; trackMe({ typing: null }); }
  S.prevRead = S.prevRead || {}; if (S.prevRead[c] === undefined || S.cur !== c) S.prevRead[c] = S.reads.get(c)?.last_read || null;
  if (isMobile() && !history.state?.chat) history.pushState({ chat: c }, '');
  if ((S.prefs.markUnread || []).includes(c)) { S.prefs.markUnread = S.prefs.markUnread.filter(x => x !== c); savePrefs(); }
  if (S.cur !== c) hkSocial.stopWatch(); S.view = null;
  S.cur = c; $('#main')?.classList.add('chatting');
  const pane = $('#pane');
  pane.innerHTML = `
    <div class="top" id="chatTop"></div>
    <div id="pinBar"></div><div id="callBar"></div>
    <div class="bar hide" id="msearch"><input placeholder="Sohbette ara…" id="msq"><span class="cnt" id="mscnt"></span><button class="ib" id="msUp">${I('up')}</button><button class="ib" id="msDn">${I('down')}</button><button class="ib" id="msX">${I('x')}</button></div>
    <div id="msgs"></div>
    <div id="smart"></div><div id="replyWrap"></div><div id="compWrap"></div>`;
  renderChatTop(); renderPinned(); renderCallBanner(); renderComposer();
  renderMsgs();
  renderList();
  setupMsgScroll();
  setupDrop(pane);
  if (!S.full.has(c)) loadOlder(c, true).then(() => { if (focusId) jumpTo(focusId); });
  else if (focusId) jumpTo(focusId);
  markRead(c);
  emit('open', c);
}
function closeChat() {
  hkSocial.stopWatch(); const wasCur = S.cur; S.cur = null; S.view = null; if (wasCur) trackMe({ typing: null }); $('#main')?.classList.remove('chatting');
  if (!isMobile()) { renderList(); return openHome(true); }
  const p = $('#pane'); if (p) p.innerHTML = `<div class="empty">${logoSVG()}<div class="wordmark">HK CHAT</div></div>`; renderList();
}
function openHome(noPush) {
  if (S.cur) { hkSocial.stopWatch(); trackMe({ typing: null }); S.cur = null; }
  if (isMobile() && !noPush && !history.state?.chat) history.pushState({ chat: 'home' }, '');
  hkSocial.home(); renderList();
  if (!isMobile()) $('#main')?.classList.remove('chatting');
}
function renderChatTop() {
  const c = S.cur; const t = $('#chatTop'); if (!t || !c) return; const ch = S.chats.get(c);
  let sub = '';
  const ty = [...S.online].filter(([u, s]) => s.typing === c && u !== S.me.id).map(([u]) => u);
  if (ty.length) sub = `<div class="sub typing">${ch.kind === 'dm' ? 'yazıyor…' : esc(ty.map(u => pname(u).split(' ')[0]).join(', ')) + ' yazıyor…'}</div>`;
  else if (ch.kind === 'dm') sub = `<div class="sub">${esc(ch.other === S.me.id ? 'kendine not' : (S.blocks.has(ch.other) ? 'engellendi' : lastSeenTxt(ch.other)))}</div>`;
  else { const ms = members(c); const on = ms.filter(u => S.online.has(u)).length; sub = `<div class="sub">${ms.length} üye${on ? ` · ${on} çevrimiçi` : ''}${chatSet(c).ttl_seconds ? ' · ⏱ kaybolan mesajlar açık' : ''}</div>`; }
  t.innerHTML = `<button class="ib" id="cBack">${I('back')}</button><div class="ttl" id="cInfo">${chatAvatar(c)}<div style="min-width:0"><div class="nm">${esc(chatName(c))}</div>${sub}</div></div>
    ${ch.kind !== 'channel' && !(ch.kind === 'dm' && ch.other === S.me.id) ? `<button class="ib" id="cVoice" title="Sesli arama">${I('phone')}</button><button class="ib" id="cVideo" title="Görüntülü arama">${I('video')}</button>` : ''}
    <button class="ib" id="cSearch" title="Sohbette ara">${I('search')}</button><button class="ib" id="cMenu">${I('dots')}</button>`;
  $('#cBack').onclick = goBack;
  $('#cInfo').onclick = () => ch.kind === 'dm' ? profileSheet(ch.other) : groupInfo(c);
  if ($('#cVoice')) { $('#cVoice').onclick = () => hkCalls.start(c, false); $('#cVideo').onclick = () => hkCalls.start(c, true); }
  $('#cSearch').onclick = toggleSearch;
  $('#cMenu').onclick = e => chatMenu(c, e.currentTarget);
  emit('top', c, t);
}
function renderPinned() {
  const c = S.cur; const box = $('#pinBar'); if (!box) return; const pid = chatSet(c).pinned_message; const m = pid && S.byId.get(pid);
  if (!pid) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="bar" style="cursor:pointer">${I('pin')}<div class="grow"><b style="color:var(--acc2)">Sabitlenmiş mesaj</b><br>${esc(m ? previewOf(m) : 'Mesaj')}</div><button class="ib" data-un title="Sabitlemeyi kaldır">${I('x')}</button></div>`;
  box.firstChild.onclick = e => { if (e.target.closest('[data-un]')) { sb.rpc('chat_setting', { p_chat: c, p_ttl: null, p_pin: null, p_unpin: true }).then(({ error }) => error && errT(error)); return; } jumpTo(pid); };
}
function renderCallBanner() {
  const box = $('#callBar'); if (!box) return; const c = S.cur;
  const inCall = [...S.online].filter(([u, s]) => s.call && s.call.chat === c && u !== S.me.id);
  if (!inCall.length || hkCalls.activeChat() === c || isDM(c)) { box.innerHTML = ''; return; }
  const vid = inCall.some(([, s]) => s.call.video);
  box.innerHTML = `<div class="bar call">${I(vid ? 'video' : 'phone')}<div class="grow"><b>Grup ${vid ? 'görüntülü' : 'sesli'} araması sürüyor</b><br>${esc(inCall.map(([u]) => pname(u).split(' ')[0]).join(', '))} katıldı</div><button class="btn sm" data-j>Katıl</button></div>`;
  box.querySelector('[data-j]').onclick = () => hkCalls.join(c, inCall[0][1].call.id, vid);
}

/* ---------- MESAJ ÇİZİMİ ---------- */
function visibleMsgs(c) { return (S.msgs.get(c) || []).filter(m => !(m.hidden_for || []).includes(S.me.id) && !(S.blocks.has(m.sender) && m.sender !== S.me.id)); }
function renderMsgs(keep) {
  const box = $('#msgs'); if (!box) return;
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  const prevH = box.scrollHeight, prevTop = box.scrollTop;
  const arr = visibleMsgs(S.cur);
  const frag = D().createDocumentFragment();
  let lastDay = '', prev = null;
  if (!S.full.has(S.cur) && arr.length) frag.appendChild(h(`<div class="sys" id="older">⏳ Eski mesajlar yükleniyor…</div>`));
  if (!arr.length) frag.appendChild(h(`<div class="sys">🔒 Bu sohbetin başlangıcı. ${S.chats.get(S.cur).kind === 'channel' ? 'Bu bir duyuru kanalı: sadece yöneticiler yazabilir.' : ''}</div>`));
  const pr = S.prevRead?.[S.cur]; let ul = null, uln = 0;
  if (pr) { const un = arr.filter(m => m.sender !== S.me.id && m.created_at > pr); if (un.length) { ul = un[0].id; uln = un.length; } }
  for (const m of arr) {
    const day = new Date(m.created_at).toDateString();
    if (day !== lastDay) { frag.appendChild(h(`<div class="day">${fmtDay(m.created_at)}</div>`)); lastDay = day; prev = null; }
    if (m.id === ul) { frag.appendChild(h(`<div class="unreadline" id="unreadLine">${uln} okunmamış mesaj</div>`)); prev = null; }
    frag.appendChild(msgEl(m, prev)); prev = m;
  }
  box.innerHTML = ''; box.appendChild(frag);
  box.querySelectorAll('.m').forEach(e => e.style.animation = 'none');
  if (keep === 'older') box.scrollTop = box.scrollHeight - prevH + prevTop;
  else if (!keep) anchorOpen(box);
  else if (atBottom) box.scrollTop = box.scrollHeight;
  renderSmart();
}
/* sohbet açılınca: okunmamış varsa ilk okunmamışa, yoksa en son kaldığın yere, o da yoksa en alta.
   Fotoğraf/video sonradan yüklenip yükseklik değişse de konum korunur (kullanıcı kaydırana kadar). */
S.pos = S.pos || JSON.parse(localStorage.getItem('hk-pos') || '{}');
function scrollTarget(box) {
  const ul = box.querySelector('#unreadLine');
  if (ul) { box.scrollTop = Math.max(0, ul.offsetTop - 60); return; }
  const p = S.pos[S.cur]; const el = p && !p.bottom && box.querySelector(`.m[data-id="${p.id}"]`);
  if (el) { box.scrollTop = Math.max(0, el.offsetTop + el.offsetHeight - box.clientHeight + 8); return; }
  box.scrollTop = box.scrollHeight;
}
function anchorOpen(box) {
  scrollTarget(box);
  box._anch?.(); let user = false, t0 = Date.now();
  const stop = () => { user = true; }; const fix = () => { if (!user && Date.now() - t0 < 6000 && box.isConnected) scrollTarget(box); };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => box.addEventListener(e, stop, { passive: true, once: true }));
  box.addEventListener('load', fix, true); box.addEventListener('loadedmetadata', fix, true);
  const ro = window.ResizeObserver ? new ResizeObserver(fix) : null; ro?.observe(box); [...box.children].slice(-30).forEach(c => ro?.observe(c));
  const end = () => { box.removeEventListener('load', fix, true); box.removeEventListener('loadedmetadata', fix, true); ro?.disconnect(); };
  box._anch = end; setTimeout(end, 6000);
}
function savePos(box) {
  if (!S.cur || !box) return;
  const bottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  let id = null; if (!bottom) { const lim = box.scrollTop + box.clientHeight; for (const m of box.querySelectorAll('.m[data-id]')) { if (m.offsetTop + m.offsetHeight <= lim + 4) id = m.dataset.id; else break; } }
  S.pos[S.cur] = { bottom, id }; clearTimeout(S._posT); S._posT = setTimeout(() => { try { localStorage.setItem('hk-pos', JSON.stringify(S.pos)); } catch (e) { } }, 400);
}
function appendMsg(m) {
  const box = $('#msgs'); if (!box) return;
  if ($(`[data-id="${m.id}"]`, box)) return refreshMsg(m.id);
  const arr = visibleMsgs(S.cur); const i = arr.indexOf(m); const prev = arr[i - 1];
  if (i !== arr.length - 1) return renderMsgs(true);
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 160 || m.sender === S.me.id;
  if (!prev || new Date(prev.created_at).toDateString() !== new Date(m.created_at).toDateString()) box.appendChild(h(`<div class="day">${fmtDay(m.created_at)}</div>`));
  box.querySelector('.sys:only-child')?.remove();
  box.appendChild(msgEl(m, prev));
  if (atBottom) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  else showToBottom(1);
  renderSmart();
}
function refreshMsg(id) {
  const old = $(`.m[data-id="${id}"]`); if (!old) return;
  const m = S.byId.get(id); if (!m) { old.remove(); return; }
  const arr = visibleMsgs(m.chat); const prev = arr[arr.indexOf(m) - 1];
  const n = msgEl(m, prev); n.style.animation = 'none'; if (old.classList.contains('found')) n.classList.add('found');
  if (m.deleted && !old.querySelector('.deleted')) emit('dust', old);
  old.replaceWith(n);
  if (m.chat === S.cur && id === chatSet(m.chat).pinned_message) renderPinned();
}
function tick(m, small) {
  if (m.sender !== S.me.id || m.deleted) return '';
  const others = members(m.chat).filter(u => u !== S.me.id);
  const seen = S.seen.get(m.id); const n = seen ? [...seen.keys()].filter(u => others.includes(u)).length : 0;
  const all = others.length > 0 && n >= others.length;
  return `<span class="tk ${all ? 'read' : ''}" data-tk title="${all ? 'Herkes gördü' : n ? n + ' kişi gördü' : 'Gönderildi'}">${n ? '✓✓' : '✓'}</span>`;
}
function msgEl(m, prev) {
  const me = m.sender === S.me.id; const ch = S.chats.get(m.chat);
  const cont = prev && prev.sender === m.sender && (new Date(m.created_at) - new Date(prev.created_at)) < 5 * 60000 && prev.kind !== 'call' && m.kind !== 'call';
  const p = S.prof.get(m.sender);
  const showWho = !me && ch.kind !== 'dm' && !cont;
  let inner = '', bcls = '';
  const hlq = S.msq && S.msq.length > 1 ? S.msq : null;
  if (m.deleted) inner = `<div class="txt deleted">🚫 ${me ? 'Bu mesajı sildin' : 'Bu mesaj silindi'}</div>`;
  else {
    if (m.forwarded) inner += `<div class="fw">${I('fwd')} İletildi</div>`;
    const rq = m.reply_to && (S.byId.get(m.reply_to));
    if (m.reply_to) inner += `<div class="q" data-jump="${m.reply_to}"><b>${esc(rq ? (rq.sender === S.me.id ? 'Sen' : pname(rq.sender)) : (m.meta?.reply?.name || 'Mesaj'))}</b>${esc(rq ? previewOf(rq) : (m.meta?.reply?.text || '…')).slice(0, 140)}</div>`;
    inner += bodyHTML(m, hlq);
    if (m.kind === 'sticker' || m.kind === 'gif' || m.meta?.round) bcls = 'sticker';
    if (m.kind === 'game') bcls = 'gamebox';
  }
  const tr = m.meta?.tr ? `<div class="vx">🌐 ${esc(m.meta.tr)}</div>` : '';
  const foreign = !m.deleted && m.kind === 'text' && !me && looksForeign(m.body) && !m.meta?.tr;
  const star = S.stars.has(m.id) ? '⭐ ' : '';
  const meta = `<span class="meta">${star}${m.edited_at && !m.deleted ? 'düzenlendi · ' : ''}${m.expires_at ? '⏱ ' : ''}${fmtT(m.created_at)}${tick(m)}</span>`;
  const rs = S.reacts.get(m.id); let reacts = '';
  if (rs && rs.size) { const cnt = {}; for (const [u, e] of rs) cnt[e] = (cnt[e] || 0) + 1; reacts = `<div class="reacts">${Object.entries(cnt).map(([e, n]) => `<span class="${rs.get(S.me.id) === e ? 'mine' : ''}" data-re="${e}">${e}${n > 1 ? ' ' + n : ''}</span>`).join('')}</div>`; }
  const el = h(`<div class="m ${me ? 'me' : ''} ${cont ? 'cont' : ''}" data-id="${m.id}">
    ${!me && ch.kind !== 'dm' ? `<div data-av>${avHTML(p)}</div>` : ''}
    <div class="mcol"><div class="b ${bcls}">${showWho ? `<div class="who" style="color:${colorOf(m.sender)}" data-who>${esc(pname(m.sender))}</div>` : ''}${inner}${tr}${foreign ? `<span class="lnkbtn" data-tr>🌐 Türkçeye çevir</span>` : ''}${meta}<button class="more">${I('down')}</button></div>${reacts}</div></div>`);
  wireMsg(el, m);
  emit('msgEl', el, m);
  return el;
}
function looksForeign(t) {
  if (!t || t.length < 8 || /^https?:\/\//.test(t)) return false;
  if (/[çğışöüÇĞİŞÖÜ]/.test(t)) return false;
  const w = t.toLowerCase().match(/[a-z']+/g) || []; if (w.length < 2) return /[Ѐ-ӿ؀-ۿ一-鿿぀-ヿ가-힯]/.test(t);
  const en = ['the', 'and', 'you', 'is', 'are', 'what', 'how', 'this', 'that', 'with', 'have', 'for', 'not', 'it', 'my', 'your', 'was', 'will', 'can', 'do', 'to', 'of', 'in', 'je', 'est', 'der', 'die', 'und', 'ich', 'que', 'el', 'la', 'por', 'para', 'i', 'am', 'we', 'they', 'hello', 'thanks', 'please', 'good', 'morning'];
  return w.filter(x => en.includes(x)).length >= Math.max(1, Math.ceil(w.length * .25)) || /[Ѐ-ӿ؀-ۿ一-鿿]/.test(t);
}
function bodyHTML(m, hlq) {
  const u = m.file_url ? esc(m.file_url) : '';
  const cap = m.body && !['text', 'poll', 'call'].includes(m.kind) ? `<div class="txt cap">${fmtText(m.body, hlq)}</div>` : '';
  if (m.view_once && ['image', 'video'].includes(m.kind)) {
    const opened = S.opens.get(m.id); const mine = m.sender === S.me.id;
    const openedByMe = opened?.has(S.me.id);
    const txt = mine ? (opened?.size ? `Açıldı (${opened.size})` : (m.kind === 'video' ? 'Tek görüntülük video' : 'Tek görüntülük fotoğraf')) : openedByMe ? 'Açıldı' : (m.kind === 'video' ? 'Video' : 'Fotoğraf') + ' · bir kez açılır';
    return `<div class="once" ${!mine && !openedByMe ? 'data-once' : ''}><div class="oc">1</div>${txt}</div>`;
  }
  switch (m.kind) {
    case 'text': return `${m.meta?.story ? storyRef(m) : ''}<div class="txt ${onlyEmoji(m.body) ? 'big' : ''}">${fmtText(m.body, hlq)}</div>${m.meta?.preview?.title ? linkPrev(m.meta.preview) : ''}`;
    case 'image': if (window.hkMore?.hold(m)) return hkMore.holdHTML(m) + cap; return `<img class="media" src="${u}" loading="lazy" data-lb alt="">${cap}`;
    case 'video': if (!m.meta?.round && window.hkMore?.hold(m)) return hkMore.holdHTML(m) + cap; return m.meta?.round ? hkSocial.roundHTML(m) : `<video class="media" src="${u}#t=0.1" preload="metadata" data-lb playsinline></video>${cap}`;
    case 'game': return hkSocial.gameHTML(m);
    case 'watch': return hkSocial.watchHTML(m);
    case 'audio': return voiceHTML(m);
    case 'file': { const ext = (m.file_name || '').split('.').pop().slice(0, 4).toUpperCase() || 'DOSYA'; return `<a class="file" href="${u}" target="_blank" rel="noopener" download="${esc(m.file_name || '')}"><div class="ext">${esc(ext)}</div><div style="min-width:0"><div class="fn">${esc(m.file_name || 'Belge')}</div><div class="fs">${fmtSize(m.file_size)} · ${esc((m.mime || '').split('/').pop())}</div></div>${I('dl')}</a>${cap}`; }
    case 'sticker': case 'gif': return `<img src="${u || esc(m.body || '')}" loading="lazy" data-lb alt="">`;
    case 'location': return locHTML(m);
    case 'poll': return pollHTML(m);
    case 'call': { const miss = m.meta?.missed; return `<div class="callmsg ${miss ? 'miss' : ''}"><div class="ci">${I(m.meta?.video ? 'video' : 'phone')}</div><div><b>${esc(m.body || 'Arama')}</b><div style="font-size:12px;opacity:.75">${m.meta?.dur ? fmtDur(m.meta.dur) : miss ? 'Tekrar aramak için dokun' : ''}</div></div></div>`; }
    default: return `<div class="txt">${fmtText(m.body || '', hlq)}</div>`;
  }
}
function storyRef(m) {
  const s = m.meta.story, mine = m.sender === S.me.id, live = S.stories?.some(x => x.id === s.id);
  const who = mine ? (s.react ? `${esc(pname(s.owner).split(' ')[0])} kişisinin hikâyesine tepki verdin` : `${esc(pname(s.owner).split(' ')[0])} kişisinin hikâyesine yanıt verdin`) : (s.react ? 'Hikâyene tepki verdi' : 'Hikâyene yanıt verdi');
  const th = !live && s.exp && new Date(s.exp) < new Date() ? `<div class="srth gone">${I('clock')}<small>Hikâye artık yok</small></div>`
    : s.kind === 'text' ? `<div class="srth txt" style="background:${esc(s.bg || '#1e3a8a')}">${esc((s.text || '').slice(0, 60))}</div>`
      : s.kind === 'video' ? `<div class="srth"><video src="${esc(s.url)}#t=0.5" muted playsinline preload="metadata"></video><i>${I('play')}</i></div>` : `<div class="srth"><img src="${esc(s.url)}" loading="lazy" alt=""></div>`;
  return `<div class="sref" data-story="${esc(s.id)}" data-owner="${esc(s.owner)}"><div class="srl">${who}</div>${th}</div>`;
}
function linkPrev(p) { return `<a class="lp" href="${esc(p.url)}" target="_blank" rel="noopener">${p.image ? `<img src="${esc(p.image)}" loading="lazy" alt="">` : ''}<div><b>${esc(p.title)}</b>${esc((p.description || '').slice(0, 120))}<div style="opacity:.6;margin-top:2px">${esc(p.site || '')}</div></div></a>`; }
function voiceHTML(m) {
  const w = m.meta?.wave || Array.from({ length: 36 }, (_, i) => .3 + .5 * Math.abs(Math.sin(i * 1.7 + (m.id || '').charCodeAt(2))));
  const bars = w.slice(0, 40).map(v => `<i style="height:${Math.max(10, Math.round(v * 100))}%"></i>`).join('');
  return `<div class="voice" data-voice>${m.meta?.ptt ? '<span title="Telsiz">📻</span>' : ''}<button class="pl">${I('play')}</button><div class="wave">${bars}</div><span class="tm">${fmtDur(m.meta?.dur)}</span><button class="spd">1x</button></div>${m.meta?.transcript ? `<span class="lnkbtn" data-tx>📝 Yazıya çevir</span><div class="vx hide">${esc(m.meta.transcript)}</div>` : `<span class="lnkbtn" data-tx0>📝 Yazıya çevir</span>`}${m.body ? `<div class="txt cap">${fmtText(m.body)}</div>` : ''}`;
}
function tileXY(lat, lng, z) { const n = 2 ** z; const x = (lng + 180) / 360 * n; const r = lat * Math.PI / 180; const y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n; return { x, y }; }
function locHTML(m) {
  const { lat, lng } = m.meta || {}; if (lat == null) return '<div class="txt">📍 Konum</div>';
  const z = 15; const t = tileXY(lat, lng, z); const tx = Math.floor(t.x), ty = Math.floor(t.y);
  const fx = (t.x - tx) * 256, fy = (t.y - ty) * 256;
  const tiles = [-1, 0, 1].flatMap(dy => [-1, 0, 1].map(dx => `<img src="https://tile.openstreetmap.org/${z}/${tx + dx}/${ty + dy}.png" style="position:absolute;width:256px;height:256px;left:${130 - fx + dx * 256}px;top:${75 - fy + dy * 256}px" alt="">`)).join('');
  return `<a class="loc" href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" rel="noopener">${tiles}<span class="pin">📍</span></a><div class="txt cap" style="font-size:13px">${m.meta?.live ? '🔴 ' : ''}${esc(m.body || 'Konumum')}${m.meta?.acc ? ` <span style="opacity:.6">(±${Math.round(m.meta.acc)} m)</span>` : ''}</div>`;
}
function pollHTML(m) {
  const opts = m.meta?.opts || []; const v = S.votes.get(m.id) || new Map(); const tot = v.size; const mine = v.get(S.me.id);
  const cnt = opts.map((_, i) => [...v.values()].filter(x => x === i).length);
  return `<div class="poll"><div class="pq">📊 ${esc(m.body)}</div>${opts.map((o, i) => `<div class="op ${mine === i ? 'mine' : ''}" data-vote="${i}"><i style="width:${tot ? cnt[i] / tot * 100 : 0}%"></i><span>${mine === i ? '✓ ' : ''}${esc(o)}</span><span>${cnt[i]}</span></div>`).join('')}<div class="pv" data-voters>${tot} oy · kimler oy verdi?</div></div>`;
}

/* ---------- mesaj etkileşimi ---------- */
function wireMsg(el, m) {
  const b = el.querySelector('.b');
  el.querySelector('.sref')?.addEventListener('click', e => {
    e.stopPropagation(); const r = e.currentTarget; const sid = r.dataset.story, ow = r.dataset.owner;
    const list = (S.stories || []).filter(s => s.user_id === ow);
    if (!list.some(s => s.id === sid)) return toast('Bu hikâye artık yok (24 saat doldu ya da silindi)');
    hkExtras.viewStories(ow, { [ow]: list }, null, sid);
  });
  el.querySelector('.more').onclick = e => { e.stopPropagation(); msgMenu(m, e.currentTarget); };
  b.addEventListener('contextmenu', e => { e.preventDefault(); msgMenu(m, e); });
  el.querySelector('[data-av]')?.addEventListener('click', () => profileSheet(m.sender));
  el.querySelector('[data-who]')?.addEventListener('click', () => profileSheet(m.sender));
  // uzun bas + kaydırarak yanıtla
  let lp, sx = 0, sy = 0, dx = 0, drag = false, pid = null;
  b.addEventListener('pointerdown', e => {
    if (e.button !== 0) return; sx = e.clientX; sy = e.clientY; dx = 0; drag = false; pid = e.pointerId;
    lp = setTimeout(() => { lp = null; vib(30); msgMenu(m, e); }, 480);
  });
  b.addEventListener('pointermove', e => {
    if (pid !== e.pointerId) return; const mx = e.clientX - sx, my = e.clientY - sy;
    if (Math.abs(mx) > 8 || Math.abs(my) > 8) { clearTimeout(lp); lp = null; }
    if (!drag && mx > 14 && Math.abs(my) < 18 && e.pointerType !== 'mouse') drag = true;
    if (drag && !m.deleted) { dx = Math.max(0, Math.min(90, mx)); b.style.transform = `translateX(${dx}px)`; }
  });
  const end = () => { clearTimeout(lp); lp = null; if (drag) { b.style.transform = ''; if (dx > 60) { vib(20); setReply(m); } } drag = false; pid = null; };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') end(); });
  b.addEventListener('dblclick', () => { if (!m.deleted) react(m, '❤️'); });
  el.querySelectorAll('[data-re]').forEach(s => s.onclick = () => reactInfo(m));
  el.querySelector('[data-jump]')?.addEventListener('click', e => { e.stopPropagation(); jumpTo(e.currentTarget.dataset.jump); });
  el.querySelector('[data-tk]')?.addEventListener('click', e => { e.stopPropagation(); seenInfo(m); });
  el.querySelectorAll('[data-lb]').forEach(x => x.onclick = () => lightbox(m));
  el.querySelector('[data-once]')?.addEventListener('click', () => openOnce(m));
  el.querySelector('[data-tr]')?.addEventListener('click', e => translateMsg(m, e.currentTarget));
  el.querySelector('[data-tx]')?.addEventListener('click', e => { e.currentTarget.nextElementSibling.classList.toggle('hide'); });
  el.querySelector('[data-tx0]')?.addEventListener('click', e => { e.currentTarget.textContent = '📝 Bu kayıt için yazı yok (tarayıcı ses tanımayı desteklemiyordu)'; });
  el.querySelectorAll('[data-vote]').forEach(o => o.onclick = () => vote(m, +o.dataset.vote));
  el.querySelector('[data-voters]')?.addEventListener('click', () => votersInfo(m));
  if (m.kind === 'call' && !m.deleted) b.addEventListener('click', () => hkCalls.start(m.chat, !!m.meta?.video));
  const v = el.querySelector('[data-voice]'); if (v) wireVoice(v, m);
  if (!m.deleted) {
    if (m.kind === 'game') hkSocial.wireGame(el, m);
    if (m.kind === 'watch') el.querySelector('[data-watch]')?.addEventListener('click', e => { e.stopPropagation(); hkSocial.watch(m); });
    if (m.meta?.round) hkSocial.wireRound(el);
    if (m.kind === 'text') hkSocial.animEmoji(el, m);
  }
}
let curAudio = null;
function vpos(id, t, d) { let o; try { o = JSON.parse(localStorage.getItem('hk-vpos') || '{}'); } catch (e) { o = {}; } if (t === undefined) return o[id] || 0; if (!t || t < 2 || (d && isFinite(d) && d - t < 1.5)) delete o[id]; else o[id] = +t.toFixed(1); const k = Object.keys(o); if (k.length > 60) delete o[k[0]]; localStorage.setItem('hk-vpos', JSON.stringify(o)); }
function wireVoice(v, m) {
  const pl = v.querySelector('.pl'), wave = v.querySelector('.wave'), tm = v.querySelector('.tm'), spd = v.querySelector('.spd');
  const bars = [...wave.children]; let a = null;
  const rates = [1, 1.5, 2]; let ri = 0;
  const r0 = vpos(m.id); if (r0) { tm.textContent = '▶ ' + fmtDur(r0); tm.title = 'Kaldığın yerden devam eder'; }
  const upd = () => { if (!a) return; const pr = a.currentTime / (a.duration && isFinite(a.duration) ? a.duration : (m.meta?.dur || 1)); bars.forEach((b, i) => b.classList.toggle('p', i / bars.length <= pr)); tm.textContent = fmtDur(a.currentTime); };
  const ensure = () => { if (!a) { a = new Audio(m.file_url); a.preload = 'auto'; a.ontimeupdate = upd; a.onended = () => { vpos(m.id, 0); v.classList.remove('playing'); pl.innerHTML = I('play'); bars.forEach(b => b.classList.remove('p')); tm.textContent = fmtDur(m.meta?.dur); playNextVoice(m); }; a.onpause = () => { pl.innerHTML = I('play'); v.classList.remove('playing'); vpos(m.id, a.currentTime, a.duration); }; a.onplay = () => { pl.innerHTML = I('pause'); v.classList.add('playing'); }; const st = vpos(m.id); if (st) { const go = () => { if (a.currentTime < 0.2) a.currentTime = st; }; if (a.readyState >= 1) go(); else a.addEventListener('loadedmetadata', go, { once: true }); } } a.playbackRate = rates[ri]; return a; };
  pl.onclick = e => { e.stopPropagation(); ensure(); if (a.paused) { if (curAudio && curAudio !== a) curAudio.pause(); curAudio = a; a.play().catch(errT); } else a.pause(); };
  spd.onclick = e => { e.stopPropagation(); ri = (ri + 1) % 3; spd.textContent = rates[ri] + 'x'; if (a) a.playbackRate = rates[ri]; };
  wave.onclick = e => { e.stopPropagation(); ensure(); const r = wave.getBoundingClientRect(); const f = (e.clientX - r.left) / r.width; const go = () => { a.currentTime = f * (isFinite(a.duration) ? a.duration : m.meta?.dur || 0); upd(); }; if (a.readyState >= 1) go(); else a.onloadedmetadata = go; };
  v._play = () => pl.click();
}
function playNextVoice(m) {
  const arr = visibleMsgs(m.chat); const i = arr.indexOf(m); const n = arr[i + 1];
  if (n && n.kind === 'audio' && n.sender === m.sender) $(`.m[data-id="${n.id}"] [data-voice]`)?._play?.();
}
function msgMenu(m, ev) {
  closeCtx();
  const me = m.sender === S.me.id; const items = [];
  if (!m.deleted) {
    items.push(['reply', 'Yanıtla', () => setReply(m)]);
    if (m.body && m.kind !== 'call') items.push(['copy', 'Kopyala', () => { navigator.clipboard?.writeText(m.body); toast('Kopyalandı'); }]);
    if (me && m.kind === 'text' && (Date.now() - new Date(m.created_at)) < 48 * 3600e3) items.push(['edit', 'Düzenle', () => startEdit(m)]);
    if (!m.view_once) items.push(['fwd', 'İlet', () => forwardSheet([m])]);
    items.push(['star', S.stars.has(m.id) ? 'Yıldızı kaldır' : 'Yıldızla', () => toggleStar(m)]);
    if (canPost(m.chat)) items.push(['pin', chatSet(m.chat).pinned_message === m.id ? 'Sabitlemeyi kaldır' : 'Sabitle', () => pinMsg(m)]);
    if (m.body && ['text'].includes(m.kind)) items.push(['tr', 'Türkçeye çevir', () => translateMsg(m)]);
    if (m.body && m.kind === 'text') items.push(['vol', 'Sesli oku', () => speak(m.body)]);
    if (me) items.push(['info', 'Bilgi (kimler gördü)', () => seenInfo(m)]);
    if (m.file_url && !m.view_once) items.push(['dl', 'İndir', () => download(m.file_url, m.file_name || 'hkchat-' + m.id.slice(0, 6))]);
    if (m.kind === 'image' && !m.view_once) items.push(['sticker', 'Çıkartma yap', () => makeStickerFromUrl(m.file_url)]);
  }
  items.push(['trash', 'Benden sil', () => deleteMine(m), 'red']);
  if (me && !m.deleted) items.push(['trash', 'Herkesten sil', () => deleteAll(m), 'red']);
  else if (!m.deleted && isChatAdmin(m.chat) && !isDM(m.chat)) items.push(['trash', 'Herkesten sil (yönetici)', () => deleteAll(m, true), 'red']);
  emit('msgMenu', items, m);
  const el = h(`<div id="ctx">${!m.deleted ? `<div class="rx">${['❤️', '😂', '👍', '😮', '😢', '🙏', '🔥'].map(e => `<button>${e}</button>`).join('')}<button data-more>＋</button></div>` : ''}${items.map(([ic, t, , red], i) => `<button class="it ${red || ''}" data-i="${i}">${I(ic)}${t}</button>`).join('')}</div>`);
  $$('.rx button:not([data-more])', el).forEach(b => b.onclick = () => { closeCtx(); react(m, b.textContent); });
  el.querySelector('[data-more]')?.addEventListener('click', () => { closeCtx(); emojiOnly(e => react(m, e)); });
  $$('.it', el).forEach(b => b.onclick = () => { closeCtx(); items[+b.dataset.i][2](); });
  placeCtx(el, ev);
}
function placeCtx(el, ev) {
  const shade = h('<div style="position:absolute;inset:0;z-index:199"></div>'); shade.onmousedown = shade.ontouchstart = e => { e.preventDefault(); closeCtx(); };
  shade.oncontextmenu = e => { e.preventDefault(); closeCtx(); };
  appEl.appendChild(shade); appEl.appendChild(el); el._shade = shade;
  const R = appEl.getBoundingClientRect(); let x, y;
  if (ev && ev.clientX != null) { x = ev.clientX; y = ev.clientY; } else { const r = ev.getBoundingClientRect(); x = r.left; y = r.bottom; }
  const w = el.offsetWidth, hh = el.offsetHeight;
  el.style.left = Math.max(6, Math.min(x - R.left, R.width - w - 6)) + 'px';
  el.style.top = Math.max(6, Math.min(y - R.top, R.height - hh - 6)) + 'px';
}
function closeCtx() { const c = $('#ctx'); if (c) { c._shade?.remove(); c.remove(); } }
function menuAt(anchor, items) {
  closeCtx();
  const el = h(`<div id="ctx">${items.filter(Boolean).map(([ic, t, , red], i) => `<button class="it ${red || ''}" data-i="${i}">${I(ic)}${t}</button>`).join('')}</div>`);
  const list = items.filter(Boolean);
  $$('.it', el).forEach(b => b.onclick = () => { closeCtx(); list[+b.dataset.i][2](); });
  placeCtx(el, anchor);
}
async function react(m, e) {
  const cur = S.reacts.get(m.id)?.get(S.me.id);
  if (cur === e) { setReact({ message_id: m.id, user_id: S.me.id }, true); refreshMsg(m.id); const { error } = await sb.from('reactions').delete().match({ message_id: m.id, user_id: S.me.id }); if (error) errT(error); }
  else { setReact({ message_id: m.id, user_id: S.me.id, emoji: e }); refreshMsg(m.id); vib(15); emit('react', m, e); const { error } = await sb.from('reactions').upsert({ message_id: m.id, user_id: S.me.id, emoji: e }); if (error) errT(error); }
}
function reactInfo(m) {
  const rs = S.reacts.get(m.id) || new Map();
  const ov = sheet('Tepkiler', [...rs].map(([u, e]) => `<div class="row" data-u="${u}">${avHTML(S.prof.get(u), 's')}<div class="mid"><div class="nm">${esc(u === S.me.id ? 'Sen' : pname(u))}</div>${u === S.me.id ? '<div class="pv">Kaldırmak için dokun</div>' : ''}</div><span style="font-size:24px">${e}</span></div>`).join(''));
  $$('.row', ov.body).forEach(r => r.onclick = () => { if (r.dataset.u === S.me.id) { react(m, rs.get(S.me.id)); ov.close(); } });
}
function seenInfo(m) {
  const others = members(m.chat).filter(u => u !== S.me.id); const s = S.seen.get(m.id) || new Map();
  const seen = others.filter(u => s.has(u)).sort((a, b) => s.get(a).localeCompare(s.get(b)));
  const not = others.filter(u => !s.has(u));
  const opened = S.opens.get(m.id);
  sheet('Mesaj bilgisi', `<div class="b" style="background:var(--panel2);align-self:flex-end;max-width:100%">${esc(previewOf(m))}</div>
    <div style="font-size:13px;color:var(--ink2)">Gönderildi: ${fmtFull(m.created_at)}${m.edited_at ? '<br>Düzenlendi: ' + fmtFull(m.edited_at) : ''}</div>
    <div class="sec">Gördü (${seen.length})</div>${seen.map(u => `<div class="row">${avHTML(S.prof.get(u), 's')}<div class="mid"><div class="nm">${esc(pname(u))}</div><div class="pv">${fmtFull(s.get(u))}${opened?.has(u) ? ' · açtı ' + fmtT(opened.get(u)) : ''}</div></div><span style="color:var(--blue)">✓✓</span></div>`).join('') || '<div class="pv" style="color:var(--ink3)">Henüz kimse görmedi</div>'}
    ${not.length ? `<div class="sec">Henüz görmedi (${not.length})</div>${not.map(u => `<div class="row">${avHTML(S.prof.get(u), 's')}<div class="mid"><div class="nm">${esc(pname(u))}</div><div class="pv">${esc(lastSeenTxt(u))}</div></div></div>`).join('')}` : ''}`);
}
function votersInfo(m) {
  const v = S.votes.get(m.id) || new Map(); const opts = m.meta?.opts || [];
  sheet('' + esc(m.body), opts.map((o, i) => { const us = [...v].filter(([, x]) => x === i).map(([u]) => u); return `<div class="sec">${esc(o)} (${us.length})</div>${us.map(u => `<div class="row">${avHTML(S.prof.get(u), 's')}<div class="mid"><div class="nm">${esc(pname(u))}</div></div></div>`).join('')}`; }).join(''));
}
async function vote(m, i) {
  const cur = S.votes.get(m.id)?.get(S.me.id);
  if (cur === i) { setVote({ message_id: m.id, user_id: S.me.id }, true); refreshMsg(m.id); const { error } = await sb.from('poll_votes').delete().match({ message_id: m.id, user_id: S.me.id }); if (error) errT(error); }
  else { setVote({ message_id: m.id, user_id: S.me.id, option: i }); refreshMsg(m.id); vib(15); const { error } = await sb.from('poll_votes').upsert({ message_id: m.id, user_id: S.me.id, option: i }); if (error) errT(error); }
}
async function toggleStar(m) {
  if (S.stars.has(m.id)) { S.stars.delete(m.id); await sb.from('stars').delete().match({ user_id: S.me.id, message_id: m.id }); toast('Yıldız kaldırıldı'); }
  else { S.stars.add(m.id); await sb.from('stars').insert({ user_id: S.me.id, message_id: m.id }); toast('⭐ Yıldızlandı'); }
  refreshMsg(m.id);
}
async function pinMsg(m) {
  const un = chatSet(m.chat).pinned_message === m.id;
  const { error } = await sb.rpc('chat_setting', { p_chat: m.chat, p_ttl: null, p_pin: un ? null : m.id, p_unpin: un });
  if (error) return errT(error);
  const c = S.chats.get(m.chat); c.set = { ...(c.set || {}), chat: m.chat, pinned_message: un ? null : m.id }; renderPinned(); toast(un ? 'Sabitleme kaldırıldı' : '📌 Sabitlendi');
}
async function deleteMine(m) { removeMsg(m.id); renderList(); const { error } = await sb.rpc('hide_message', { p_id: m.id }); if (error) errT(error); }
async function deleteAll(m, asAdmin) {
  if (!await ask('Herkesten silinsin mi?', 'Bu mesaj herkesin ekranından silinecek.', 'Herkesten sil', true)) return;
  if (asAdmin) { const { error } = await sb.rpc('admin_delete_message', { p_id: m.id }); if (error) return errT(error); m.deleted = true; m.body = null; m.file_url = null; refreshMsg(m.id); renderList(); return; }
  const { data, error } = await sb.rpc('delete_for_all', { p_id: m.id }); if (error) return errT(error);
  if (data) rmMedia(data);
  m.deleted = true; m.body = null; m.file_url = null; refreshMsg(m.id); renderList();
}
async function openOnce(m) {
  await sb.from('opens').insert({ message_id: m.id, user_id: S.me.id });
  const mm = S.opens.get(m.id) || new Map(); mm.set(S.me.id, new Date().toISOString()); S.opens.set(m.id, mm);
  const lb = h(`<div class="lb">${m.kind === 'video' ? `<video src="${esc(m.file_url)}" autoplay playsinline controls controlslist="nodownload"></video>` : `<img src="${esc(m.file_url)}" alt="">`}<button class="ib x">${I('x')}</button><div class="inf">🔒 Tek görüntülük · kapatınca bir daha açılmaz</div></div>`);
  lb.oncontextmenu = e => e.preventDefault();
  lb.querySelector('.x').onclick = () => { lb.remove(); refreshMsg(m.id); };
  appEl.appendChild(lb);
}
function lightbox(m) {
  if (m.kind === 'sticker' || m.kind === 'gif') return;
  let media = m.chat ? visibleMsgs(m.chat).filter(x => ['image', 'video'].includes(x.kind) && !x.deleted && !x.view_once && !x.meta?.round) : [m];
  let i = media.indexOf(m); if (i < 0) { media = [m]; i = 0; }
  const lb = h(`<div class="lb"><div class="lbc" style="display:contents"></div><button class="ib x">${I('x')}</button><button class="ib dl">${I('dl')}</button><button class="ib" style="position:absolute;left:10px;top:50%;color:#fff;background:#fff2" data-p>${I('back')}</button><button class="ib" style="position:absolute;right:10px;top:50%;color:#fff;background:#fff2;transform:rotate(180deg)" data-n>${I('back')}</button><div class="inf"></div></div>`);
  const show = () => { const x = media[i]; lb.querySelector('.lbc').innerHTML = x.kind === 'video' ? `<video src="${esc(x.file_url)}" controls autoplay playsinline></video>` : `<img src="${esc(x.file_url)}" alt="">`; lb.querySelector('.inf').textContent = `${pname(x.sender)} · ${fmtFull(x.created_at)}${x.body ? ' · ' + x.body : ''}`; };
  lb.querySelector('.x').onclick = () => lb.remove();
  lb.querySelector('.dl').onclick = () => download(media[i].file_url, media[i].file_name || 'hkchat');
  lb.querySelector('[data-p]').onclick = () => { if (i > 0) { i--; show(); } };
  lb.querySelector('[data-n]').onclick = () => { if (i < media.length - 1) { i++; show(); } };
  lb.addEventListener('click', e => { if (e.target === lb) lb.remove(); });
  appEl.appendChild(lb); show();
}
async function download(url, name) {
  try { const r = await fetch(url); const b = await r.blob(); const a = D().createElement('a'); a.href = URL.createObjectURL(b); a.download = name; appEl.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  catch (e) { W().open(url, '_blank'); }
}
function speak(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(URL_RE, 'bağlantı')); u.lang = 'tr-TR'; const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('tr')); if (v) u.voice = v; speechSynthesis.speak(u); toast('🔊 Okunuyor…'); } catch (e) { toast('Tarayıcın sesli okumayı desteklemiyor'); } }
async function translateMsg(m, btn) {
  if (btn) btn.textContent = '🌐 Çevriliyor…';
  try {
    const { data, error } = await sb.functions.invoke('translate', { body: { q: m.body.slice(0, 2000), tl: 'tr' } });
    const t = !error && data?.text;
    if (!t) throw 0; m.meta = { ...(m.meta || {}), tr: t.replace(/&#39;/g, "'").replace(/&quot;/g, '"') }; refreshMsg(m.id);
  } catch (e) { if (btn) btn.textContent = '🌐 Çevrilemedi, tekrar dene'; else toast('Çeviri yapılamadı'); }
}

/* ---------- arama (sohbet içi) ---------- */
let msHits = [], msIdx = -1, msT;
function toggleSearch() {
  const bar = $('#msearch'); bar.classList.toggle('hide');
  if (!bar.classList.contains('hide')) {
    const q = $('#msq'); q.focus();
    q.oninput = () => { clearTimeout(msT); msT = setTimeout(() => doSearch(q.value.trim()), 250); };
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); stepSearch(e.shiftKey ? 1 : -1); } if (e.key === 'Escape') toggleSearch(); };
    $('#msUp').onclick = () => stepSearch(-1); $('#msDn').onclick = () => stepSearch(1);
    $('#msX').onclick = toggleSearch;
  } else { S.msq = ''; msHits = []; $$('.m.found').forEach(e => e.classList.remove('found')); renderMsgs(true); }
}
async function doSearch(q) {
  S.msq = q; $$('.m.found').forEach(e => e.classList.remove('found'));
  if (q.length < 2) { msHits = []; $('#mscnt').textContent = ''; renderMsgs(true); return; }
  const { data } = await sb.from('messages').select('id,created_at').eq('chat', S.cur).eq('deleted', false).or(`body.ilike.%${q.replace(/[%,()]/g, ' ')}%,file_name.ilike.%${q.replace(/[%,()]/g, ' ')}%`).order('created_at');
  msHits = (data || []).filter(x => { const m = S.byId.get(x.id); return !m || !(m.hidden_for || []).includes(S.me.id); }).map(x => x.id);
  msIdx = msHits.length; renderMsgs(true);
  if (!msHits.length) { $('#mscnt').textContent = '0 sonuç'; return; }
  stepSearch(-1);
}
async function stepSearch(d) {
  if (!msHits.length) return;
  msIdx = Math.max(0, Math.min(msHits.length - 1, msIdx + d));
  $('#mscnt').textContent = `${msIdx + 1} / ${msHits.length}`;
  await jumpTo(msHits[msIdx], true);
}
async function jumpTo(id, found) {
  let el = $(`.m[data-id="${id}"]`);
  if (!el) {
    let m = S.byId.get(id);
    if (!m) { const { data } = await sb.from('messages').select('*').eq('id', id).single(); if (!data) return toast('Mesaj bulunamadı'); m = data; }
    while (!S.full.has(S.cur) && !$(`.m[data-id="${id}"]`)) { const before = (S.msgs.get(S.cur) || []).length; await loadOlder(S.cur); if ((S.msgs.get(S.cur) || []).length === before) break; }
    el = $(`.m[data-id="${id}"]`); if (!el) return toast('Mesaj bulunamadı');
  }
  $$('.m.found').forEach(e => e.classList.remove('found'));
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  el.classList.remove('hl'); void el.offsetWidth; el.classList.add('hl'); if (found) el.classList.add('found');
}
async function loadOlder(c, first) {
  if (S.full.has(c) || S['ld' + c]) return; S['ld' + c] = 1;
  try {
    const arr = S.msgs.get(c) || []; const oldest = arr[0]?.created_at;
    let q = sb.from('messages').select('*').eq('chat', c).order('created_at', { ascending: false }).limit(first ? 150 : 200);
    if (oldest && !first) q = q.lt('created_at', oldest);
    const { data, error } = await q; if (error) throw error;
    const newOnes = (data || []).filter(m => !S.byId.has(m.id));
    newOnes.forEach(m => addMsg(m, true));
    if ((data || []).length < (first ? 150 : 200)) S.full.add(c);
    else if (first && !newOnes.length && arr.length >= 150) { /* zaten yüklü; daha eskisi için devam */ }
    await loadMeta(newOnes.map(m => m.id));
    if (S.cur === c) renderMsgs(first ? false : 'older');
  } catch (e) { console.error(e); } finally { S['ld' + c] = 0; }
}
function setupMsgScroll() {
  const box = $('#msgs'); let busy = false;
  box.addEventListener('scroll', async () => {
    if (box.scrollTop < 200 && !busy && !S.full.has(S.cur)) { busy = true; await loadOlder(S.cur); busy = false; }
    const far = box.scrollHeight - box.scrollTop - box.clientHeight > 300;
    if (!far) $('#toBottom')?.remove(); else if (!$('#toBottom')) showToBottom(0);
    clearTimeout(box._sp); box._sp = setTimeout(() => savePos(box), 150);
  }, { passive: true });
}
function showToBottom(n) {
  let b = $('#toBottom'); if (!b) { b = h(`<button id="toBottom">${I('down')}</button>`); b.onclick = () => { const box = $('#msgs'); box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); b.remove(); }; $('#pane').appendChild(b); }
  if (n) { const c = (+b.dataset.n || 0) + n; b.dataset.n = c; b.querySelector('.n')?.remove(); b.appendChild(h(`<span class="n">${c}</span>`)); }
}

/* ---------- akıllı cevap ---------- */
function renderSmart() {
  const box = $('#smart'); if (!box) return;
  const arr = visibleMsgs(S.cur); const last = arr[arr.length - 1];
  if (!last || last.sender === S.me.id || last.deleted || !canPost(S.cur) || (Date.now() - new Date(last.created_at)) > 6 * 3600e3 || S.prefs.smart === false) { box.innerHTML = ''; return; }
  const t = (last.body || '').toLowerCase(); let s;
  if (last.kind === 'call') s = ['Şimdi müsait değilim', 'Sonra arayayım 📞', 'Mesaj at'];
  else if (last.kind === 'image' || last.kind === 'video') s = ['Harika 😍', 'Çok güzel 👏', '😂😂', '🔥'];
  else if (last.kind === 'audio') s = ['Tamam 👍', 'Anladım', 'Sonra dinleyeceğim'];
  else if (/nerde|nerede|neredesin|nerdesin|geliyor musun|gelecek misin/.test(t)) s = ['Geliyorum 🏃', 'Yoldayım 🚗', '5 dakikaya oradayım', 'Gelemiyorum 😔'];
  else if (/nasılsın|naber|ne haber|nbr|iyi misin/.test(t)) s = ['İyiyim, sen? 😊', 'Süper 🔥', 'Fena değil'];
  else if (/ara(r mısın|yabilir|yın)|arasana|müsait/.test(t)) s = ['Sonra arayayım 📞', 'Şimdi arıyorum', 'Müsait değilim'];
  else if (/teşekkür|sağ ol|eyvallah|saol/.test(t)) s = ['Rica ederim 🙏', 'Ne demek ❤️', '👍'];
  else if (/günaydın/.test(t)) s = ['Günaydın ☀️', 'Günaydın, iyi günler 😊'];
  else if (/iyi geceler/.test(t)) s = ['İyi geceler 🌙', 'Tatlı rüyalar 😴'];
  else if (/\?$/.test(t.trim())) s = ['Evet 👍', 'Hayır', 'Bilmiyorum 🤷', 'Bakarım'];
  else s = ['Tamam 👍', 'Geliyorum', 'Sonra arayayım', '😂', '❤️'];
  box.innerHTML = s.map((x, i) => `<button style="animation-delay:${i * 50}ms">${esc(x)}</button>`).join('');
  $$('button', box).forEach(b => b.onclick = () => { sendText(b.textContent); box.innerHTML = ''; });
}

/* ---------- COMPOSER ---------- */
function renderComposer() {
  const w = $('#compWrap'); if (!w) return; const c = S.cur;
  if (!canPost(c)) {
    const ch = S.chats.get(c);
    w.innerHTML = `<div id="ro">${ch.kind === 'channel' ? '📢 Sadece yöneticiler bu kanala yazabilir' : 'Bu kişiye mesaj gönderemezsin'}</div>`; renderReply(); return;
  }
  const isBlocked = isDM(c) && S.blocks.has(S.chats.get(c).other);
  if (isBlocked) { w.innerHTML = `<div id="ro">Bu kişiyi engelledin. <a href="#" id="unb">Engeli kaldır</a></div>`; $('#unb').onclick = e => { e.preventDefault(); toggleBlock(S.chats.get(c).other); }; return; }
  w.innerHTML = `<div id="composer">
    <div class="field">
      <button class="ib" id="bEmoji" title="Emoji, GIF, çıkartma">${I('smile')}</button>
      <textarea id="ta" rows="1" placeholder="${W().innerWidth < 760 ? 'Mesaj yaz…' : 'Mesaj yaz…  (*kalın* _italik_ ~çizili~ `kod`)'}"></textarea>
      <button class="ib" id="bAttach" title="Ekle">${I('clip')}</button>
      <button class="ib" id="bCam" title="Kamera: fotoğraf / video çek">${I('camera')}</button>
    </div>
    ${!isDM(c) ? `<button class="ib" id="pttBtn" title="Bas-konuş (telsiz): basılı tut">${I('ptt')}</button>` : ''}
    <button id="sendBtn" title="Gönder / basılı tut: sesli mesaj">${I('mic')}</button>
  </div>`;
  const ta = $('#ta');
  const draft = S['draft' + c] ?? (localStorage.getItem('hk-draft-' + c) || ''); if (draft) ta.value = draft;
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; setSendIcon(); };
  ta.oninput = () => { fit(); S['draft' + c] = ta.value; saveDraft(c, ta.value); typing(); mentionPop(ta); };
  ta.onkeydown = e => {
    const mp = $('#mention');
    if (mp && (e.key === 'Enter' || e.key === 'Tab')) { e.preventDefault(); mp.querySelector('.row')?.click(); return; }
    if (e.key === 'Escape') { if (mp) mp.remove(); else if (S.edit) cancelEdit(); else if (S.reply) setReply(null); }
    if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in W() && W().innerWidth < 760)) { e.preventDefault(); submit(); }
    if (e.key === 'ArrowUp' && !ta.value) { const mine = visibleMsgs(c).filter(m => m.sender === S.me.id && m.kind === 'text' && !m.deleted).pop(); if (mine) { e.preventDefault(); startEdit(mine); } }
  };
  ta.addEventListener('paste', e => {
    const files = [...(e.clipboardData?.files || [])]; if (files.length) { e.preventDefault(); handleFiles(files); }
  });
  $('#bEmoji').onclick = e => togglePicker();
  $('#bAttach').onclick = toggleAttach;
  { const bc = $('#bCam'); let lt = null, longP = false;
    bc.addEventListener('pointerdown', () => { longP = false; lt = setTimeout(() => { longP = true; vib(25); hkSocial.roundNote(); }, 450); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bc.addEventListener(ev, () => clearTimeout(lt)));
    bc.onclick = () => { if (!longP) hkExtras.camera(); longP = false; };
    bc.title = 'Kamera (basılı tut: görüntülü not)'; }
  const sendBtn = $('#sendBtn');
  sendBtn.onclick = () => { if (ta.value.trim() || S.edit) submit(); };
  hkExtras.wireRecord(sendBtn, () => !ta.value.trim() && !S.edit);
  const ptt = $('#pttBtn'); if (ptt) hkExtras.wirePTT(ptt);
  fit(); renderReply();
  if (W().innerWidth > 760) setTimeout(() => ta.focus(), 30);
}
function setSendIcon() { const b = $('#sendBtn'), ta = $('#ta'); if (!b || !ta) return; const t = ta.value.trim() || S.edit; const want = t ? 'send' : 'mic'; if (b.dataset.ic !== want) { b.dataset.ic = want; b.innerHTML = I(want); } }
let lastTyping = 0, typingOff;
function typing() {
  const now = Date.now(); if (now - lastTyping > 2500) { lastTyping = now; trackMe({ typing: S.cur }); }
  clearTimeout(typingOff); typingOff = setTimeout(() => trackMe({ typing: null }), 3500);
}
function mentionPop(ta) {
  $('#mention')?.remove(); if (isDM(S.cur)) return;
  const v = ta.value.slice(0, ta.selectionStart); const mm = v.match(/(^|\s)@([a-z0-9._]*)$/i); if (!mm) return;
  const q = mm[2].toLowerCase();
  const list = members(S.cur).filter(u => u !== S.me.id).map(u => S.prof.get(u)).filter(p => p && (p.username.includes(q) || p.name.toLowerCase().includes(q))).slice(0, 8);
  if (!list.length) return;
  const el = h(`<div id="mention">${list.map(p => `<div class="row" data-un="${p.username}">${avHTML(p, 's')}<div class="mid"><div class="nm">${esc(p.name)}</div><div class="pv">@${esc(p.username)}</div></div></div>`).join('')}</div>`);
  $$('.row', el).forEach(r => r.onclick = () => { const pos = ta.selectionStart; const before = ta.value.slice(0, pos).replace(/@([a-z0-9._]*)$/i, '@' + r.dataset.un + ' '); ta.value = before + ta.value.slice(pos); ta.selectionStart = ta.selectionEnd = before.length; el.remove(); ta.focus(); setSendIcon(); });
  $('#composer').appendChild(el);
}
function setReply(m) { S.reply = m; S.edit = null; renderReply(); $('#ta')?.focus(); }
function renderReply() {
  const w = $('#replyWrap'); if (!w) return;
  if (S.edit) { w.innerHTML = `<div id="replyBox">${I('edit')}<div class="q"><b>Mesajı düzenle</b>${esc(S.edit.body).slice(0, 100)}</div><button class="ib" id="rbX">${I('x')}</button></div>`; $('#rbX').onclick = cancelEdit; return; }
  if (!S.reply) { w.innerHTML = ''; return; }
  const m = S.reply;
  w.innerHTML = `<div id="replyBox">${I('reply')}<div class="q"><b>${esc(m.sender === S.me.id ? 'Sen' : pname(m.sender))}</b>${esc(previewOf(m)).slice(0, 120)}</div>${m.kind === 'image' && !m.view_once ? `<img src="${esc(m.file_url)}" style="width:40px;height:40px;border-radius:8px;object-fit:cover">` : ''}<button class="ib" id="rbX">${I('x')}</button></div>`;
  $('#rbX').onclick = () => setReply(null);
}
function startEdit(m) { S.edit = m; S.reply = null; const ta = $('#ta'); if (!ta) return; ta.value = m.body; ta.focus(); ta.dispatchEvent(new Event('input')); renderReply(); setSendIcon(); }
function cancelEdit() { S.edit = null; const ta = $('#ta'); if (ta) { ta.value = ''; ta.dispatchEvent(new Event('input')); } renderReply(); }
async function submit() {
  const ta = $('#ta'); const t = ta.value.trim(); if (!t) return;
  $('#mention')?.remove();
  if (S.edit) {
    const m = S.edit; S.edit = null; ta.value = ''; ta.dispatchEvent(new Event('input')); renderReply();
    if (t === m.body) return;
    m.body = t; m.edited_at = new Date().toISOString(); refreshMsg(m.id);
    const { error } = await sb.rpc('edit_message', { p_id: m.id, p_body: t }); if (error) errT(error); return;
  }
  ta.value = ''; S['draft' + S.cur] = ''; saveDraft(S.cur, ''); ta.dispatchEvent(new Event('input'));
  await sendText(t);
}
function replyMeta() { const r = S.reply; if (!r) return {}; return { reply_to: r.id, metaR: { reply: { name: r.sender === S.me.id ? pname(S.me.id) : pname(r.sender), text: previewOf(r).slice(0, 140) } } }; }
function mentionIds(t) { const out = []; (t || '').replace(/@([a-z0-9._]{2,24})/gi, (_, u) => { const p = [...S.prof.values()].find(x => x.username === u.toLowerCase()); if (p) out.push(p.id); }); return out; }
async function sendMsg(row, chat) {
  chat = chat || S.cur;
  const { reply_to, metaR } = row.noReply ? {} : replyMeta(); delete row.noReply;
  const m = { id: uid(), chat, sender: S.me.id, kind: 'text', created_at: new Date().toISOString(), ...row, reply_to: row.reply_to || reply_to || null };
  const ment = mentionIds(m.body); m.meta = { ...(metaR || {}), ...(row.meta || {}), ...(ment.length ? { mentions: ment } : {}) };
  if (!Object.keys(m.meta).length) m.meta = null;
  if (chat === S.cur) { S.reply = null; renderReply(); }
  const ttl = chatSet(chat).ttl_seconds || S.chats.get(chat)?.ttl_seconds; if (ttl) m.expires_at = new Date(Date.now() + ttl * 1000).toISOString();
  const local = addMsg({ ...m, _pending: true });
  if (chat === S.cur) appendMsg(local); renderList();
  const ins = { ...m }; delete ins.created_at; delete ins.expires_at;
  const { data, error } = await sb.from('messages').insert(ins).select().single();
  if (error) { removeMsg(m.id); renderList(); errT(error); return null; }
  addMsg(data); sndSent(); trackMe({ typing: null }); if (chat === S.cur) hkSocial.textFX(data);
  return data;
}
async function sendText(t) {
  if (!t) return;
  const row = { kind: 'text', body: t };
  const url = (t.match(URL_RE) || [])[0];
  emit('sent', row);
  const m = await sendMsg(row);
  if (m && url) {
    try { const { data } = await sb.functions.invoke('preview', { body: { url } }); if (data?.title) { /* önizleme yalnızca yerelde + düzenleme olmadan meta yazılamaz; yerel göster */ const mm = S.byId.get(m.id); mm.meta = { ...(mm.meta || {}), preview: data }; refreshMsg(m.id); cachePreview(m.id, data); } } catch (e) { }
  }
}
// link önizlemeleri: herkes kendi tarafında çeker ve önbelleğe alır
const prevCache = JSON.parse(localStorage.getItem('hk-prev') || '{}');
function cachePreview(id, d) { prevCache[id] = d; const k = Object.keys(prevCache); if (k.length > 300) delete prevCache[k[0]]; localStorage.setItem('hk-prev', JSON.stringify(prevCache)); }
const prevBusy = new Set();
function ensurePreviews() {
  for (const m of visibleMsgs(S.cur).slice(-60)) {
    if (m.kind !== 'text' || m.deleted || m.meta?.preview) continue; const url = (m.body || '').match(URL_RE)?.[0]; if (!url) continue;
    if (prevCache[m.id]) { m.meta = { ...(m.meta || {}), preview: prevCache[m.id] }; refreshMsg(m.id); continue; }
    if (prevBusy.has(m.id)) continue; prevBusy.add(m.id);
    sb.functions.invoke('preview', { body: { url } }).then(({ data }) => { if (data?.title) { m.meta = { ...(m.meta || {}), preview: data }; cachePreview(m.id, data); refreshMsg(m.id); } else cachePreview(m.id, {}); }).catch(() => { });
  }
}
setInterval(() => { if (S.cur) ensurePreviews(); }, 4000);

/* ---------- dosya yükleme ---------- */
/* Büyük dosyalar 45 MB'lık parçalar hâlinde yüklenir. file_path "yol#parçaSayısı" olur; adres, service worker'ın parçaları
   birleştirip (ileri sarma / Range dahil) tek dosya gibi sunduğu ./big/... adresidir. */
const partsOf = p => { const m = /^(.*)#(\d+)$/.exec(p || ''); return m ? Array.from({ length: +m[2] }, (_, i) => `${m[1]}.${String(i).padStart(3, '0')}`) : [p]; };
function rmMedia(p) { if (!p) return; return sb.storage.from('media').remove(partsOf(p)).then(() => { }, () => { }); }
async function upload(file, name, onP) {
  const ext = (name || file.name || '').split('.').pop().replace(/[^a-z0-9]/gi, '').slice(0, 6) || (file.type.split('/')[1] || 'bin').split(';')[0];
  const path = `${S.me.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const ct = file.type || 'application/octet-stream';
  if (file.size <= PART) {
    const { error } = await sb.storage.from('media').upload(path, file, { contentType: ct, upsert: false });
    if (error) throw error;
    return { path, url: sb.storage.from('media').getPublicUrl(path).data.publicUrl };
  }
  if (!navigator.serviceWorker?.controller) throw new Error('Büyük dosya için sayfayı bir kere yenileyip tekrar dene');
  const n = Math.ceil(file.size / PART), done = [];
  try {
    for (let i = 0; i < n; i++) {
      const pp = `${path}.${String(i).padStart(3, '0')}`;
      let err;
      for (let t = 0; t < 3; t++) { ({ error: err } = await sb.storage.from('media').upload(pp, file.slice(i * PART, Math.min(file.size, (i + 1) * PART)), { contentType: 'application/octet-stream', upsert: true })); if (!err) break; await new Promise(r => setTimeout(r, 1500 * (t + 1))); }
      if (err) throw err;
      done.push(pp); onP?.((i + 1) / n);
    }
  } catch (e) { sb.storage.from('media').remove(done); throw e; }
  const q = new URLSearchParams({ n, s: file.size, ps: PART, t: ct });
  return { path: `${path}#${n}`, url: new URL(`big/${path}?${q}`, location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '')).href };
}
function kindOf(f) { const t = f.type || ''; if (t === 'image/gif') return 'gif'; if (t.startsWith('image/')) return 'image'; if (t.startsWith('video/')) return 'video'; if (t.startsWith('audio/')) return 'audio'; return 'file'; }
async function sendFile(file, opts = {}) {
  const chat = opts.chat || S.cur; const kind = opts.kind || kindOf(file);
  const lbl = `${file.name || kind} yükleniyor… (${fmtSize(file.size)})`;
  const tmp = { id: uid(), chat, sender: S.me.id, kind: 'text', body: `⏫ ${lbl}`, created_at: new Date().toISOString(), _pending: true };
  addMsg(tmp); if (chat === S.cur) appendMsg(tmp);
  try {
    const { path, url } = await upload(file, file.name, p => { tmp.body = `⏫ ${lbl} %${Math.round(p * 100)}`; refreshMsg(tmp.id); });
    removeMsg(tmp.id);
    return await sendMsg({ kind: kind === 'gif' ? 'gif' : kind, file_url: url, file_path: path, file_name: file.name || null, file_size: file.size, mime: file.type, body: opts.caption || null, view_once: !!opts.once, meta: opts.meta || null }, chat);
  } catch (e) { removeMsg(tmp.id); errT(e); }
}
async function handleFiles(files, opts = {}) {
  const chat = opts.chat || S.cur;
  const hasMC = typeof hkMedia !== 'undefined';
  const media = (opts.direct || !hasMC) ? [] : files.filter(f => ['image', 'video'].includes(kindOf(f)) && !/gif/.test(f.type));
  const rest = files.filter(f => !media.includes(f));
  if (media.length) try { hkMedia.compose(media, { once: opts.once, onSend: list => { (async () => { for (const o of list) await sendFile(o.file, { chat, caption: o.caption, once: o.once }); })(); } }); } catch (e) { console.error(e); for (const f of media) await sendFile(f, { ...opts, chat }); }
  for (const f of rest) await sendFile(f, { ...opts, chat });
}
function setupDrop(pane) {
  let dz;
  pane.addEventListener('dragover', e => { if (![...e.dataTransfer.types].includes('Files')) return; e.preventDefault(); if (!dz) { dz = h('<div class="drop">📎 Göndermek için bırak</div>'); pane.appendChild(dz); } });
  pane.addEventListener('dragleave', e => { if (e.target === dz || !pane.contains(e.relatedTarget)) { dz?.remove(); dz = null; } });
  pane.addEventListener('drop', e => { e.preventDefault(); dz?.remove(); dz = null; const f = [...e.dataTransfer.files]; if (f.length && canPost(S.cur)) handleFiles(f); });
}

/* ---------- ekle menüsü ---------- */
function toggleAttach() {
  $('#picker')?.remove(); if ($('.attach')) return $('.attach').remove();
  const it = [
    ['image', 'Galeri', '#2563eb', () => pickFile('image/*,video/*', true).then(f => f.length && handleFiles(f))],
    ['camera', 'Kamera', '#0ea5e9', () => hkExtras.camera()],
    ['file', 'Belge', '#3a86ff', () => pickFile('*/*', true).then(f => f.length && handleFiles(f, { kind: 'file', direct: true }))],
    ['loc', 'Konum', '#06d6a0', () => hkExtras.location()],
    ['poll', 'Anket', '#ff9f43', () => hkExtras.poll()],
    ['video', 'Görüntülü not', '#7c3aed', () => hkSocial.roundNote()],
    ['spark', 'Oyunlar', '#f59e0b', () => hkSocial.gamesSheet()],
    ['play', 'Birlikte izle', '#ef4444', () => hkSocial.watchCreate()],
    ['music', 'Birlikte dinle', '#db2777', () => hkSocial.watchCreate(true)],
    ['once', 'Tek görüntülük', '#e11d48', () => pickFile('image/*,video/*').then(f => f.length && handleFiles(f, { once: true }))],
    ['sticker', 'Çıkartma yap', '#4f46e5', () => pickFile('image/*').then(f => f.length && hkExtras.makeSticker(f[0]))],
    ['vol', 'Sesli oku', '#118ab2', () => { const t = $('#ta')?.value.trim(); if (t) speak(t); else toast('Önce bir şey yaz, sonra sesli okutabilirsin'); }]
  ];
  const el = h(`<div class="attach">${it.map(([ic, t, c], i) => `<button data-i="${i}"><span class="c" style="background:${c}">${I(ic)}</span>${t}</button>`).join('')}</div>`);
  $$('button', el).forEach(b => b.onclick = () => { el.remove(); it[+b.dataset.i][3](); });
  $('#composer').appendChild(el);
  setTimeout(() => D().addEventListener('mousedown', function f(e) { if (!el.contains(e.target)) { el.remove(); D().removeEventListener('mousedown', f); } }), 0);
}

/* ---------- emoji / gif / çıkartma ---------- */
const EMO = {
  '😀': '😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😙🥲😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳🥸😎🤓🧐😕😟🙁☹️😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠️💩🤡👹👺👻👽👾🤖😺😸😹😻😼😽🙀😿😾🙈🙉🙊',
  '👍': '👋🤚🖐️✋🖖👌🤌🤏✌️🤞🤟🤘🤙👈👉👆🖕👇☝️👍👎✊👊🤛🤜👏🙌👐🤲🤝🙏✍️💅🤳💪🦾🦵🦶👂🦻👃🧠🫀🫁🦷🦴👀👁️👅👄💋🩸👶🧒👦👧🧑👱👨🧔👩🧓👴👵🙍🙎🙅🙆💁🙋🧏🙇🤦🤷👮🕵️💂🥷👷🤴👸👳👲🧕🤵👰🤰🤱👼🎅🤶🦸🦹🧙🧚🧛🧜🧝🧞🧟💆💇🚶🧍🧎🏃💃🕺👯🧖🧗🤺🏇⛷️🏂🏌️🏄🚣🏊⛹️🏋️🚴🚵🤸🤼🤽🤾🤹🧘🛀🛌👭👫👬💏💑👪',
  '❤️': '❤️🧡💛💚💙💜🖤🤍🤎💔❣️💕💞💓💗💖💘💝💟☮️✝️☪️🕉️☸️✡️🔯🕎☯️☦️🛐⛎♈♉♊♋♌♍♎♏♐♑♒♓🆔⚛️✅❌❎➕➖➗➰➿〽️✳️✴️❇️‼️⁉️❓❔❕❗💯🔥✨🌟⭐💫💥💢💦💨🕳️💬👁️‍🗨️🗨️🗯️💭💤🎉🎊🎈🎁🏆🥇🥈🥉',
  '🐶': '🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐽🐸🐵🙈🐔🐧🐦🐤🐣🐥🦆🦅🦉🦇🐺🐗🐴🦄🐝🐛🦋🐌🐞🐜🦟🦗🕷️🦂🐢🐍🦎🦖🦕🐙🦑🦐🦞🦀🐡🐠🐟🐬🐳🐋🦈🐊🐅🐆🦓🦍🦧🐘🦛🦏🐪🐫🦒🦘🐃🐂🐄🐎🐖🐏🐑🦙🐐🦌🐕🐩🦮🐈🐓🦃🦚🦜🦢🦩🕊️🐇🦝🦨🦡🦦🦥🐁🐀🐿️🦔🌵🎄🌲🌳🌴🌱🌿☘️🍀🎍🎋🍃🍂🍁🍄🐚🌾💐🌷🌹🥀🌺🌸🌼🌻🌞🌝🌛🌜🌚🌕🌙🌎💫⭐🌟✨⚡☄️💥🔥🌪️🌈☀️🌤️⛅🌥️☁️🌦️🌧️⛈️🌩️🌨️❄️☃️⛄🌬️💨💧💦☔☂️🌊🌫️',
  '🍔': '🍏🍎🍐🍊🍋🍌🍉🍇🍓🫐🍈🍒🍑🥭🍍🥥🥝🍅🍆🥑🥦🥬🥒🌶️🫑🌽🥕🧄🧅🥔🍠🥐🥯🍞🥖🥨🧀🥚🍳🧈🥞🧇🥓🥩🍗🍖🌭🍔🍟🍕🥪🥙🧆🌮🌯🥗🥘🥫🍝🍜🍲🍛🍣🍱🥟🦪🍤🍙🍚🍘🍥🥠🥮🍢🍡🍧🍨🍦🥧🧁🍰🎂🍮🍭🍬🍫🍿🍩🍪🌰🥜🍯🥛🍼☕🍵🧃🥤🧋🍶🍺🍻🥂🍷🥃🍸🍹🧉🍾🧊',
  '⚽': '⚽🏀🏈⚾🥎🎾🏐🏉🥏🎱🪀🏓🏸🏒🏑🥍🏏🥅⛳🪁🏹🎣🤿🥊🥋🎽🛹🛼🛷⛸️🥌🎿⛷️🏂🪂🏋️🤼🤸⛹️🤺🤾🏌️🏇🧘🏄🏊🤽🚣🧗🚵🚴🏆🥇🥈🥉🏅🎖️🏵️🎗️🎫🎟️🎪🤹🎭🩰🎨🎬🎤🎧🎼🎹🥁🎷🎺🎸🪕🎻🎲♟️🎯🎳🎮🎰🧩🚗🚕🚙🚌🏎️🚓🚑🚒🚐🛻🚚🏍️🛵🚲🛴✈️🚀🛸🚁⛵🚤🛳️🏠🏡🏢🏥🏦🏨🏫🕌⛪🗽🗼🏰🎡🎢⛱️🏖️🏝️🏔️⛺',
  '💡': '⌚📱💻⌨️🖥️🖨️🖱️💽💾💿📀📷📸📹🎥📞☎️📺📻🎙️⏰⌛⏳📡🔋🔌💡🔦🕯️🧯💸💵💴💶💷💰💳💎⚖️🧰🔧🔨⚒️🛠️⛏️🔩⚙️🧱⛓️🧲🔫💣🧨🪓🔪🗡️⚔️🛡️🚬⚰️🔮📿🧿💈⚗️🔭🔬💊💉🩸🧬🦠🧫🧪🌡️🧹🧺🧻🚽🚿🛁🧼🪒🧽🧴🛎️🔑🗝️🚪🪑🛋️🛏️🧸🖼️🛍️🛒🎁🎈🎏🎀🎊🎉🎎🏮🎐🧧✉️📩📨📧💌📦🏷️📪📬📭📮📜📃📄📑🧾📊📈📉🗒️🗓️📆📅🗑️📇🗃️🗳️🗄️📋📁📂🗂️🗞️📰📓📔📒📕📗📘📙📚📖🔖🧷🔗📎🖇️📐📏🧮📌📍✂️🖊️🖋️✒️🖌️🖍️📝✏️🔍🔎🔏🔐🔒🔓',
  '🇹🇷': '🇹🇷🏳️🏴🏁🚩🏳️‍🌈🇦🇿🇩🇪🇬🇧🇺🇸🇫🇷🇮🇹🇪🇸🇳🇱🇧🇪🇷🇺🇺🇦🇬🇷🇧🇬🇯🇵🇰🇷🇨🇳🇮🇳🇧🇷🇦🇷🇸🇦🇦🇪🇶🇦🇪🇬🇲🇦🇨🇦🇲🇽🇦🇺🇸🇪🇳🇴🇩🇰🇫🇮🇨🇭🇦🇹🇵🇹🇵🇱🇮🇷🇮🇶🇸🇾🇵🇸🇰🇿🇺🇿🇹🇲🇰🇬'
};
const segE = s => [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(s)].map(x => x.segment);
// Google Noto animasyonlu emojiler (ücretsiz GIF/çıkartma olarak)
const NOTO = { '1f602': 'gülmek kahkaha', '1f923': 'gülmek yerlere', '1f60d': 'aşk kalp göz', '1f970': 'sevgi aşk', '1f618': 'öpücük', '1f60e': 'havalı gözlük', '1f973': 'parti kutlama doğum günü', '1f62d': 'ağlamak üzgün', '1f622': 'üzgün', '1f621': 'kızgın sinir', '1f92f': 'şok beyin', '1f631': 'korku çığlık', '1f914': 'düşünmek', '1f644': 'göz devirmek', '1f634': 'uyku uyumak', '1f971': 'esneme', '1f924': 'salya', '1f92e': 'kusmak', '1f92a': 'deli çılgın', '1f607': 'melek', '1f608': 'şeytan', '1f480': 'öldüm kafatası', '1f47b': 'hayalet', '1f921': 'palyaço', '1f4a9': 'kaka', '1f44d': 'tamam beğen', '1f44f': 'alkış', '1f64f': 'lütfen dua teşekkür', '1f44b': 'merhaba selam el', '1f4aa': 'güç kas', '1f91d': 'anlaşma tokalaşma', '270c_fe0f': 'zafer barış', '1f525': 'ateş yangın', '2764_fe0f': 'kalp aşk', '1f494': 'kırık kalp', '1f4af': 'yüz tam', '2728': 'parıltı', '1f389': 'tebrik parti konfeti', '1f382': 'pasta doğum günü', '1f381': 'hediye', '1f37b': 'bira şerefe', '2615': 'kahve', '26bd': 'futbol maç gol', '1f3c6': 'kupa şampiyon', '1f680': 'roket', '1f4b8': 'para', '1f440': 'gözler bakmak', '1f648': 'maymun utanmak', '1f436': 'köpek', '1f431': 'kedi', '1f308': 'gökkuşağı', '2600_fe0f': 'güneş', '1f31b': 'ay gece', '26a1': 'şimşek', '1f60a': 'mutlu gülümseme', '1f609': 'göz kırpma', '1f643': 'ters', '1f973': 'parti', '1f97a': 'yalvarma', '1f62c': 'gergin', '1f913': 'inek', '1f976': 'soğuk', '1f975': 'sıcak' };
const notoUrl = (c, ext = 'gif') => `https://fonts.gstatic.com/s/e/notoemoji/latest/${c}/512.${ext}`;
function togglePicker(onPick) {
  $('.attach')?.remove(); if ($('#picker')) return $('#picker').remove();
  const ta = $('#ta'); let tab = 'emoji', cat = '😀';
  const el = h(`<div id="picker"><div class="pt"><button data-t="emoji" class="on">Emoji</button><button data-t="gif">GIF</button><button data-t="stk">Çıkartma</button></div><div style="padding:6px 6px 0" class="psq"><input placeholder="Ara…" style="padding:7px 10px"></div><div class="pc"></div><div class="pcat"></div></div>`);
  const pc = el.querySelector('.pc'), pcat = el.querySelector('.pcat'), q = el.querySelector('input');
  const recent = () => JSON.parse(localStorage.getItem('hk-recent-emo') || '["😂","❤️","👍","🔥","😍","🙏","😭","🎉"]');
  const draw = () => {
    $$('.pt button', el).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const s = q.value.trim().toLowerCase();
    if (tab === 'emoji') {
      pcat.classList.remove('hide');
      pcat.innerHTML = ['🕘', ...Object.keys(EMO)].map(k => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${k}</button>`).join('');
      $$('button', pcat).forEach(b => b.onclick = () => { cat = b.dataset.c; draw(); });
      const list = s ? Object.values(EMO).flatMap(segE).filter((e, i, a) => a.indexOf(e) === i).slice(0, 400) : cat === '🕘' ? recent() : segE(EMO[cat]);
      pc.innerHTML = `<div class="eg">${list.map(e => `<button>${e}</button>`).join('')}</div>`;
      $$('.eg button', pc).forEach(b => b.onclick = () => {
        const e = b.textContent; const r = recent().filter(x => x !== e); r.unshift(e); localStorage.setItem('hk-recent-emo', JSON.stringify(r.slice(0, 32)));
        if (onPick) { onPick(e); el.remove(); return; }
        const p = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, p) + e + ta.value.slice(p); ta.selectionStart = ta.selectionEnd = p + e.length; ta.dispatchEvent(new Event('input'));
      });
    } else if (tab === 'gif') {
      pcat.classList.add('hide');
      const mine = S.stickers.filter(x => x.is_gif);
      const noto = Object.entries(NOTO).filter(([c, k]) => !s || k.includes(s)).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
      pc.innerHTML = `<div class="sg">${mine.map(x => `<button data-u="${esc(x.url)}" data-k="gif"><img src="${esc(x.url)}" loading="lazy"></button>`).join('')}${noto.map(([c]) => `<button data-u="${notoUrl(c)}" data-k="gif"><img src="${notoUrl(c)}" loading="lazy"></button>`).join('')}<button data-up="gif" style="border:2px dashed var(--line);font-size:13px;color:var(--ink2)">＋<br>GIF yükle</button></div>`;
      wire();
    } else {
      pcat.classList.add('hide');
      const mine = S.stickers.filter(x => !x.is_gif && (!s));
      const noto = Object.entries(NOTO).filter(([c, k]) => !s || k.includes(s)).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
      pc.innerHTML = `<div class="sg"><button data-mk style="border:2px dashed var(--line);font-size:12px;color:var(--ink2)">✂️<br>Fotoğraftan<br>çıkartma yap</button>${mine.map(x => `<button data-u="${esc(x.url)}" data-k="sticker"><img src="${esc(x.url)}" loading="lazy"></button>`).join('')}${noto.map(([c]) => `<button data-u="${notoUrl(c, 'webp')}" data-k="sticker"><img src="${notoUrl(c, 'webp')}" loading="lazy"></button>`).join('')}</div>`;
      wire();
    }
  };
  const wire = () => {
    $$('[data-u]', pc).forEach(b => b.onclick = () => { el.remove(); sendMsg({ kind: b.dataset.k, file_url: b.dataset.u }); });
    pc.querySelector('[data-mk]')?.addEventListener('click', () => { el.remove(); pickFile('image/*').then(f => f.length && hkExtras.makeSticker(f[0])); });
    pc.querySelector('[data-up]')?.addEventListener('click', async () => { el.remove(); const f = await pickFile('image/gif,image/webp,video/mp4'); if (!f.length) return; try { const { url } = await upload(f[0]); await sb.from('stickers').insert({ url, is_gif: true, created_by: S.me.id }); sendMsg({ kind: 'gif', file_url: url }); } catch (e) { errT(e); } });
  };
  $$('.pt button', el).forEach(b => b.onclick = () => { tab = b.dataset.t; q.value = ''; draw(); });
  q.oninput = draw;
  if (onPick) { el.querySelector('.pt').remove(); }
  draw();
  ($('#composer') || appEl).appendChild(el);
  setTimeout(() => D().addEventListener('mousedown', function f(e) { if (!el.contains(e.target) && !e.target.closest('#bEmoji')) { el.remove(); D().removeEventListener('mousedown', f); } }), 0);
}
function emojiOnly(cb) {
  const body = h(`<div><div class="eg">${Object.values(EMO).flatMap(segE).slice(0, 300).map(e => `<button>${e}</button>`).join('')}</div></div>`);
  const ov = sheet('Tepki seç', body); $$('button', body).forEach(b => b.onclick = () => { ov.close(); cb(b.textContent); });
}
async function makeStickerFromUrl(url) { try { const b = await (await fetch(url)).blob(); hkExtras.makeSticker(new File([b], 'x.png', { type: b.type })); } catch (e) { errT(e); } }

/* ---------- PTT alma ---------- */
function onPTT(p) {
  if (!p || p.from === S.me.id || !S.chats.has(p.chat) || isMuted(p.chat) || S.blocks.has(p.from)) return;
  try { const a = new Audio(p.url); a.play().then(() => toast(`📻 ${pname(p.from)} (telsiz) · ${chatName(p.chat)}`)).catch(() => { }); } catch (e) { }
}

/* ---------- ana menü ---------- */
function mainMenu(anchor) {
  const items = [
    ['home', 'Ana sayfa', () => openHome()],
    ['reels', 'Reels', () => hkReels.open()],
    ['user', 'Profilim', () => myProfile()],
    ['key', 'Güvenlik (şifre, kurtarma kodu)', () => hkSocial.security()],
    ['users', 'Yeni grup', () => groupCreate()],
    S.me.is_admin && ['mega', 'Yeni duyuru kanalı', () => groupCreate('channel')],
    ['image', 'Tüm medya ve belgeler', () => gallery(null)],
    ['star', 'Yıldızlı mesajlar', () => { S.tab = 'stars'; $$('.stabs button').forEach(x => x.classList.toggle('on', x.dataset.t === 'stars')); renderList(); }],
    ['palette', 'Tema ve arka plan', () => themeSheet()],
    ['bell', 'Bildirimler', () => notifSheet()],
    ['float', 'Yüzen pencere', () => goFloat()],
    ['dl', 'Yedekle (tüm sohbetler)', () => backup(null)],
    ['phone', 'Telefona kur (ana ekrana ekle)', () => installSheet()],
    S.me.is_admin && ['shield', 'Yönetici paneli', () => adminPanel()],
    ['logout', 'Çıkış yap', async () => { if (await ask('Çıkış yap', 'Bu cihazdan çıkış yapılsın mı?', 'Çıkış', true)) { await sb.auth.signOut(); location.reload(); } }, 'red']
  ];
  emit('mainMenu', items); menuAt(anchor, items);
}
function chatMenu(c, anchor) {
  const ch = S.chats.get(c); const muted = isMuted(c);
  const items = [
    ['info', ch.kind === 'dm' ? 'Kişi bilgisi' : 'Grup bilgisi', () => ch.kind === 'dm' ? profileSheet(ch.other) : groupInfo(c)],
    ['image', 'Medya, belgeler, linkler', () => gallery(c)],
    ['search', 'Sohbette ara', () => { if (S.cur !== c) openChat(c); setTimeout(toggleSearch, 50); }],
    ['spark', 'Ben yokken ne konuşuldu?', () => hkExtras.summary(c)],
    ['pin', (S.prefs.pinChats || []).includes(c) ? 'Sohbeti üstten kaldır' : 'Sohbeti en üste sabitle', () => togglePrefList('pinChats', c)],
    S.cur !== c && !unreadOf(c).n && ['eye', (S.prefs.markUnread || []).includes(c) ? 'Okundu olarak işaretle' : 'Okunmadı olarak işaretle', () => togglePrefList('markUnread', c)],
    [muted ? 'bell' : 'belloff', muted ? 'Sesi aç' : 'Sessize al', () => muted ? setMute(c, null) : muteSheet(c)],
    ['clock', 'Kaybolan mesajlar', () => ttlSheet(c)],
    ch.kind !== 'dm' && ['chart', 'Grup istatistikleri', () => hkExtras.groupStats(c)],
    ['dl', 'Sohbeti yedekle', () => backup(c)],
    ch.kind === 'dm' && ch.other !== S.me.id && ['block', S.blocks.has(ch.other) ? 'Engeli kaldır' : 'Engelle', () => toggleBlock(ch.other), 'red']
  ];
  emit('chatMenu', items, c); menuAt(anchor, items);
}
function muteSheet(c) {
  const ov = sheet('Sessize al', `<button class="opt" data-h="8">${I('belloff')}<span class="grow">8 saat</span></button><button class="opt" data-h="168">${I('belloff')}<span class="grow">1 hafta</span></button><button class="opt" data-h="87600">${I('belloff')}<span class="grow">Her zaman</span></button><div style="font-size:12px;color:var(--ink3)">Sessizdeyken sadece @etiketlendiğinde bildirim gelir.</div>`);
  $$('[data-h]', ov.body).forEach(b => b.onclick = () => { ov.close(); setMute(c, new Date(Date.now() + b.dataset.h * 3600e3).toISOString()); });
}
async function setMute(c, until) {
  const r = S.reads.get(c) || { user_id: S.me.id, chat: c, last_read: new Date().toISOString() };
  r.muted_until = until; S.reads.set(c, r);
  const { error } = await sb.from('reads').upsert({ user_id: S.me.id, chat: c, last_read: r.last_read, muted_until: until }); if (error) return errT(error);
  toast(until ? '🔕 Sessize alındı' : '🔔 Ses açıldı'); renderList(); updateBadge();
}
function ttlSheet(c) {
  const cur = chatSet(c).ttl_seconds || 0;
  const ov = sheet('⏱ Kaybolan mesajlar', `<div style="color:var(--ink2);font-size:13px">Açıkken bu sohbete gönderilen yeni mesajlar seçilen süre sonra herkesten kendiliğinden silinir.</div>${[[0, 'Kapalı'], [86400, '24 saat'], [604800, '7 gün'], [7776000, '90 gün']].map(([s, t]) => `<button class="opt" data-s="${s}">${I('clock')}<span class="grow">${t}</span>${cur === s ? I('check') : ''}</button>`).join('')}`);
  $$('[data-s]', ov.body).forEach(b => b.onclick = async () => {
    ov.close(); const s = +b.dataset.s; const { error } = await sb.rpc('chat_setting', { p_chat: c, p_ttl: s, p_pin: null, p_unpin: false });
    if (error) return errT(error); const ch = S.chats.get(c); ch.set = { ...(ch.set || {}), chat: c, ttl_seconds: s || null };
    sendMsg({ kind: 'text', body: s ? `⏱ Kaybolan mesajlar açıldı: ${b.textContent.trim()}` : '⏱ Kaybolan mesajlar kapatıldı', noReply: true }, c); renderChatTop();
  });
}
async function toggleBlock(u) {
  if (S.blocks.has(u)) { await sb.from('blocks').delete().match({ user_id: S.me.id, blocked_id: u }); S.blocks.delete(u); toast('Engel kaldırıldı'); }
  else { if (!await ask('Engelle', `${esc(pname(u))} engellensin mi? Sana özelden yazamaz, arayamaz ve mesajlarını görmezsin.`, 'Engelle', true)) return; await sb.from('blocks').insert({ user_id: S.me.id, blocked_id: u }); S.blocks.add(u); toast('🚫 Engellendi'); }
  renderList(); if (S.cur) { renderComposer(); renderMsgs(true); renderChatTop(); }
}

/* ---------- profil ---------- */
function profileSheet(u) { return hkSocial.profile(u); }
function profileSheetOld(u) {
  const p = S.prof.get(u); if (!p) return;
  if (u === S.me.id) return myProfile();
  const common = [...S.chats.values()].filter(c => c.kind !== 'dm' && (c.id === 'genel' || c.members.has(u)) && (c.id === 'genel' || c.members.has(S.me.id)));
  const dm = dmId(S.me.id, u); const media = (S.msgs.get(dm) || []).filter(m => ['image', 'video'].includes(m.kind) && !m.deleted && !m.view_once).slice(-9).reverse();
  const ov = sheet('Kişi bilgisi', `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">${avHTML(p, 'xl')}<div style="font-size:22px;font-weight:800">${esc(p.name)}</div><div style="color:var(--ink2)">@${esc(p.username)}${p.is_admin ? ' · Yönetici' : ''}</div><div style="color:var(--ink3);font-size:13px">${esc(lastSeenTxt(u))}</div>${p.about ? `<div style="background:var(--panel2);padding:8px 14px;border-radius:14px">${esc(p.about)}</div>` : ''}
    <div style="display:flex;gap:10px;margin-top:6px"><button class="btn sm" data-a="m">${I('chat')} Mesaj</button><button class="btn sm ghost" data-a="v">${I('phone')}</button><button class="btn sm ghost" data-a="vv">${I('video')}</button></div></div>
    ${media.length ? `<div class="sec">Paylaşılan medya</div><div class="grid">${media.map(m => `<div class="gi" style="background-image:url('${m.kind === 'image' ? esc(m.file_url) : ''}')" data-m="${m.id}">${m.kind === 'video' ? `<video src="${esc(m.file_url)}#t=0.1" muted preload="metadata"></video><span class="vb">▶</span>` : ''}</div>`).join('')}</div><button class="btn sm ghost" data-a="g">Tümünü gör</button>` : ''}
    <div class="sec">Ortak gruplar (${common.length})</div>${common.map(c => `<div class="row" data-c="${c.id}">${chatAvatar(c.id, 's')}<div class="mid"><div class="nm">${esc(chatName(c.id))}</div></div></div>`).join('')}
    <button class="opt red" data-a="b">${I('block')}<span class="grow">${S.blocks.has(u) ? 'Engeli kaldır' : 'Engelle'}</span></button>
    ${S.me.is_admin ? `<button class="opt" data-a="adm">${I('shield')}<span class="grow">Yönetici işlemleri</span></button>` : ''}`);
  const b = ov.body;
  b.querySelector('[data-a=m]').onclick = () => { ov.close(); openChat(dm); };
  b.querySelector('[data-a=v]').onclick = () => { ov.close(); hkCalls.start(dm, false); };
  b.querySelector('[data-a=vv]').onclick = () => { ov.close(); hkCalls.start(dm, true); };
  b.querySelector('[data-a=g]')?.addEventListener('click', () => { ov.close(); gallery(dm); });
  b.querySelector('[data-a=b]').onclick = () => { ov.close(); toggleBlock(u); };
  b.querySelector('[data-a=adm]')?.addEventListener('click', () => { ov.close(); adminUser(u); });
  $$('.row[data-c]', b).forEach(r => r.onclick = () => { ov.close(); openChat(r.dataset.c); });
  $$('.gi', b).forEach(g => g.onclick = () => { const m = S.byId.get(g.dataset.m); ov.close(); lightbox(m); });
}
function myProfile() { return hkSocial.profile(S.me.id); }
function myProfileOld() {
  const p = S.me;
  const ov = sheet('Profilim', `<div style="display:flex;flex-direction:column;align-items:center;gap:10px"><div style="position:relative;cursor:pointer" id="pAv">${avHTML(p, 'xl')}<span style="position:absolute;right:4px;bottom:4px;background:var(--acc);border-radius:50%;padding:7px;color:#fff;display:flex">${I('camera')}</span></div><div style="color:var(--ink3)">@${esc(p.username)}</div></div>
    <label>Adın<input id="pName" value="${esc(p.name)}" maxlength="40"></label>
    <label>Hakkında<input id="pAbout" value="${esc(p.about || '')}" maxlength="140" placeholder="Müsait, meşgul, okulda…"></label>
    <button class="btn" id="pSave">Kaydet</button>
    <div class="sec">Güvenlik</div>
    <button class="opt" id="pPw">${I('key')}<span class="grow">Şifremi değiştir</span></button>
    ${p.avatar_url ? `<button class="opt red" id="pRm">${I('trash')}<span class="grow">Profil fotoğrafını kaldır</span></button>` : ''}`);
  ov.body.querySelector('#pAv').onclick = async () => {
    const f = await pickFile('image/*'); if (!f.length) return; ov.close();
    hkExtras.editor(f[0], async blob => { try { const sq = await hkExtras.squareCrop(blob, 512); const { url } = await upload(new File([sq], 'avatar.jpg', { type: 'image/jpeg' })); await sb.from('profiles').update({ avatar_url: url }).eq('id', S.me.id); S.me.avatar_url = url; S.prof.set(S.me.id, S.me); toast('Profil fotoğrafı güncellendi ✓'); renderList(); } catch (e) { errT(e); } }, { noCaption: true, square: true, okText: 'Kaydet' });
  };
  ov.body.querySelector('#pSave').onclick = async () => { const name = $('#pName', ov.body).value.trim(); const about = $('#pAbout', ov.body).value.trim(); if (!name) return; const { error } = await sb.from('profiles').update({ name, about }).eq('id', S.me.id); if (error) return errT(error); Object.assign(S.me, { name, about }); toast('Kaydedildi ✓'); ov.close(); renderList(); };
  ov.body.querySelector('#pPw').onclick = async () => { ov.close(); changePw(); };
  ov.body.querySelector('#pRm')?.addEventListener('click', async () => { await sb.from('profiles').update({ avatar_url: null }).eq('id', S.me.id); S.me.avatar_url = null; ov.close(); renderList(); });
}
async function changePw() { return hkSocial.security(); }
async function changePwOld() {
  const r = await prompt2('Şifre değiştir', [{ name: 'a', label: 'Yeni şifre (en az 6)', type: 'password' }, { name: 'b', label: 'Yeni şifre (tekrar)', type: 'password' }], 'Değiştir'); if (!r) return;
  if (r.a.length < 6) return toast('Şifre en az 6 karakter olmalı'); if (r.a !== r.b) return toast('Şifreler aynı değil');
  const { error } = await sb.auth.updateUser({ password: r.a }); if (error) return errT(error); toast('🔑 Şifren değişti');
}

/* ---------- yeni sohbet / grup ---------- */
function newChatSheet() {
  const ps = [...S.prof.values()].filter(p => !p.banned).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  const ov = sheet('Yeni sohbet', `<input placeholder="Kişi ara…" id="ncq"><button class="opt" data-g>${I('users')}<span class="grow">Yeni grup kur</span></button>${S.me.is_admin ? `<button class="opt" data-ch>${I('mega')}<span class="grow">Yeni duyuru kanalı</span></button>` : ''}<div class="sec">Kişiler</div><div id="ncl"></div>`);
  const draw = () => { const q = $('#ncq', ov.body).value.toLowerCase(); $('#ncl', ov.body).innerHTML = ps.filter(p => !q || p.name.toLowerCase().includes(q) || p.username.includes(q)).map(p => `<div class="row" data-u="${p.id}">${avHTML(p, '', S.online.has(p.id))}<div class="mid"><div class="nm">${esc(p.name)}${p.id === S.me.id ? ' (Sen)' : ''}</div><div class="pv">${esc(p.about || '@' + p.username)}</div></div></div>`).join(''); $$('#ncl .row', ov.body).forEach(r => r.onclick = () => { ov.close(); openChat(dmId(S.me.id, r.dataset.u)); }); };
  $('#ncq', ov.body).oninput = draw; draw();
  ov.body.querySelector('[data-g]').onclick = () => { ov.close(); groupCreate(); };
  ov.body.querySelector('[data-ch]')?.addEventListener('click', () => { ov.close(); groupCreate('channel'); });
}
function memberPicker(selected, exclude = []) {
  const ps = [...S.prof.values()].filter(p => !p.banned && p.id !== S.me.id && !exclude.includes(p.id)).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  const el = h(`<div style="display:flex;flex-direction:column;gap:4px"><input placeholder="Kişi ara…"><div class="pl"></div></div>`);
  const draw = () => { const q = el.querySelector('input').value.toLowerCase(); el.querySelector('.pl').innerHTML = ps.filter(p => !q || p.name.toLowerCase().includes(q)).map(p => `<label class="chk"><input type="checkbox" value="${p.id}" ${selected.has(p.id) ? 'checked' : ''}>${avHTML(p, 's')}<span>${esc(p.name)} <span style="color:var(--ink3)">@${esc(p.username)}</span></span></label>`).join(''); $$('input[type=checkbox]', el).forEach(c => c.onchange = () => c.checked ? selected.add(c.value) : selected.delete(c.value)); };
  el.querySelector('input').oninput = draw; draw(); return el;
}
function groupCreate(kind = 'group') {
  const sel = new Set(); let avatar = null;
  const body = h(`<div style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div class="av l" id="gAv" style="cursor:pointer;background:var(--panel2);color:var(--ink2)">${I('camera')}</div><div style="flex:1;display:flex;flex-direction:column;gap:8px"><input id="gN" placeholder="${kind === 'channel' ? 'Kanal adı (ör. Duyurular)' : 'Grup adı (ör. Aile, İş, Maç)'}" maxlength="60"><input id="gD" placeholder="Açıklama (isteğe bağlı)" maxlength="300"></div></div><div class="sec">Üyeler</div></div>`);
  body.appendChild(memberPicker(sel));
  const ov = sheet(kind === 'channel' ? '📢 Yeni duyuru kanalı' : '👥 Yeni grup', body, { foot: `<button class="btn" data-ok>Oluştur</button>` });
  body.querySelector('#gAv').onclick = async () => { const f = await pickFile('image/*'); if (!f.length) return; avatar = await hkExtras.squareCrop(f[0], 512); body.querySelector('#gAv').style.backgroundImage = `url(${URL.createObjectURL(avatar)})`; body.querySelector('#gAv').style.backgroundSize = 'cover'; body.querySelector('#gAv').innerHTML = ''; };
  ov.el.querySelector('[data-ok]').onclick = async () => {
    const name = body.querySelector('#gN').value.trim(); if (!name) return toast('Bir ad yaz');
    const { data: cid, error } = await sb.rpc('create_chat', { p_name: name, p_kind: kind, p_desc: body.querySelector('#gD').value.trim(), p_members: [...sel] });
    if (error) return errT(error);
    if (avatar) { try { const { url } = await upload(new File([avatar], 'g.jpg', { type: 'image/jpeg' })); await sb.rpc('update_chat', { p_chat: cid, p_name: name, p_desc: body.querySelector('#gD').value.trim(), p_avatar: url }); } catch (e) { } }
    ov.close(); await reloadChats(); openChat(cid);
    sendMsg({ kind: 'text', body: `${kind === 'channel' ? '📢 Kanal' : '👥 Grup'} kuruldu: ${name}`, noReply: true }, cid);
  };
}
function groupInfo(c) {
  const ch = S.chats.get(c); const adm = isChatAdmin(c); const ms = members(c);
  const media = (S.msgs.get(c) || []).filter(m => ['image', 'video'].includes(m.kind) && !m.deleted && !m.view_once).slice(-6).reverse();
  const ov = sheet(ch.kind === 'channel' ? 'Kanal bilgisi' : 'Grup bilgisi', `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><div id="giAv" style="cursor:${adm && c !== 'genel' ? 'pointer' : 'default'}">${chatAvatar(c, 'xl')}</div><div style="font-size:22px;font-weight:800">${esc(chatName(c))}</div><div style="color:var(--ink2)">${esc(ch.description || '')}</div><div style="color:var(--ink3);font-size:13px">${ms.length} üye</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${ch.kind !== 'channel' ? `<button class="btn sm ghost" data-a="v">${I('phone')} Sesli</button><button class="btn sm ghost" data-a="vv">${I('video')} Görüntülü</button>` : ''}<button class="btn sm ghost" data-a="st">${I('chart')} İstatistik</button><button class="btn sm ghost" data-a="g">${I('image')} Medya</button></div></div>
    ${adm && c !== 'genel' ? `<button class="opt" data-a="e">${I('edit')}<span class="grow">Ad, açıklama ve fotoğrafı düzenle</span></button><button class="opt" data-a="add">${I('plus')}<span class="grow">Üye ekle</span></button>` : ''}
    ${media.length ? `<div class="grid">${media.map(m => `<div class="gi" style="background-image:url('${m.kind === 'image' ? esc(m.file_url) : ''}')" data-m="${m.id}">${m.kind === 'video' ? `<video src="${esc(m.file_url)}#t=0.1" muted preload="metadata"></video><span class="vb">▶</span>` : ''}</div>`).join('')}</div>` : ''}
    <div class="sec">Üyeler</div>${ms.map(u => S.prof.get(u)).filter(Boolean).sort((a, b) => (ch.admins.has(b.id) - ch.admins.has(a.id)) || a.name.localeCompare(b.name, 'tr')).map(p => `<div class="row" data-u="${p.id}">${avHTML(p, '', S.online.has(p.id))}<div class="mid"><div class="nm">${esc(p.name)}${p.id === S.me.id ? ' (Sen)' : ''}</div><div class="pv">${esc(p.about || lastSeenTxt(p.id))}</div></div>${ch.admins.has(p.id) ? '<span class="tag">Grup yöneticisi</span>' : ''}</div>`).join('')}
    ${c !== 'genel' ? `<button class="opt red" data-a="leave">${I('logout')}<span class="grow">Gruptan çık</span></button>${adm ? `<button class="opt red" data-a="del">${I('trash')}<span class="grow">Grubu sil</span></button>` : ''}` : ''}`, { wide: false });
  const b = ov.body;
  emit('groupInfo', b, c, ov);
  b.querySelector('[data-a=v]')?.addEventListener('click', () => { ov.close(); hkCalls.start(c, false); });
  b.querySelector('[data-a=vv]')?.addEventListener('click', () => { ov.close(); hkCalls.start(c, true); });
  b.querySelector('[data-a=st]').onclick = () => { ov.close(); hkExtras.groupStats(c); };
  b.querySelector('[data-a=g]').onclick = () => { ov.close(); gallery(c); };
  $$('.gi', b).forEach(g => g.onclick = () => { ov.close(); lightbox(S.byId.get(g.dataset.m)); });
  b.querySelector('[data-a=e]')?.addEventListener('click', async () => { ov.close(); const r = await prompt2('Grubu düzenle', [{ name: 'n', label: 'Ad', value: ch.name, max: 60 }, { name: 'd', label: 'Açıklama', value: ch.description || '', area: true }]); if (!r) return; const { error } = await sb.rpc('update_chat', { p_chat: c, p_name: r.n, p_desc: r.d, p_avatar: null }); if (error) errT(error); else reloadChats(); });
  b.querySelector('#giAv').onclick = async () => { if (!adm || c === 'genel') return; const f = await pickFile('image/*'); if (!f.length) return; try { const sq = await hkExtras.squareCrop(f[0], 512); const { url } = await upload(new File([sq], 'g.jpg', { type: 'image/jpeg' })); const { error } = await sb.rpc('update_chat', { p_chat: c, p_name: ch.name, p_desc: ch.description, p_avatar: url }); if (error) throw error; ov.close(); reloadChats(); toast('Grup fotoğrafı güncellendi'); } catch (e) { errT(e); } };
  b.querySelector('[data-a=add]')?.addEventListener('click', () => { ov.close(); const sel = new Set(); const ov2 = sheet('Üye ekle', memberPicker(sel, ms), { foot: '<button class="btn" data-ok>Ekle</button>' }); ov2.el.querySelector('[data-ok]').onclick = async () => { for (const u of sel) { const { error } = await sb.rpc('set_member', { p_chat: c, p_user: u, p_action: 'add' }); if (error) errT(error); } ov2.close(); if (sel.size) sendMsg({ kind: 'text', body: `➕ ${[...sel].map(pname).join(', ')} gruba eklendi`, noReply: true }, c); reloadChats(); }; });
  b.querySelector('[data-a=leave]')?.addEventListener('click', async () => { if (!await ask('Gruptan çık', 'Bu gruptan çıkmak istiyor musun?', 'Çık', true)) return; await sendMsg({ kind: 'text', body: `👋 ${pname(S.me.id)} gruptan ayrıldı`, noReply: true }, c); const { error } = await sb.rpc('set_member', { p_chat: c, p_user: S.me.id, p_action: 'leave' }); if (error) return errT(error); ov.close(); await reloadChats(); closeChat(); });
  b.querySelector('[data-a=del]')?.addEventListener('click', async () => { if (!await ask('Grubu sil', 'Grup ve tüm mesajları herkes için silinecek.', 'Sil', true)) return; const { error } = await sb.rpc('delete_chat', { p_chat: c }); if (error) return errT(error); ov.close(); await reloadChats(); closeChat(); });
  $$('.row[data-u]', b).forEach(r => r.onclick = () => {
    const u = r.dataset.u; if (u === S.me.id) return;
    menuAt(r, [['user', 'Profili gör', () => { ov.close(); profileSheet(u); }], ['chat', 'Mesaj gönder', () => { ov.close(); openChat(dmId(S.me.id, u)); }],
      adm && c !== 'genel' && [ch.admins.has(u) ? 'user' : 'shield', ch.admins.has(u) ? 'Yöneticilikten al' : 'Grup yöneticisi yap', async () => { const { error } = await sb.rpc('set_member', { p_chat: c, p_user: u, p_action: ch.admins.has(u) ? 'member' : 'admin' }); if (error) errT(error); else { ov.close(); await reloadChats(); groupInfo(c); } }],
      adm && c !== 'genel' && ['trash', 'Gruptan çıkar', async () => { const { error } = await sb.rpc('set_member', { p_chat: c, p_user: u, p_action: 'remove' }); if (error) errT(error); else { sendMsg({ kind: 'text', body: `➖ ${pname(u)} gruptan çıkarıldı`, noReply: true }, c); ov.close(); await reloadChats(); groupInfo(c); } }, 'red']]);
  });
}

/* ---------- galeri ---------- */
async function gallery(c) {
  let tab = 'media', who = '', from = '', to = '', q = '';
  let all = c ? (S.full.has(c) ? null : (await sb.from('messages').select('*').eq('chat', c).eq('deleted', false).in('kind', ['image', 'video', 'file', 'audio', 'gif', 'text']).order('created_at', { ascending: false }).limit(2000)).data) : (await sb.from('messages').select('*').eq('deleted', false).in('kind', ['image', 'video', 'file', 'audio', 'text']).order('created_at', { ascending: false }).limit(3000)).data;
  if (all) all.forEach(m => { ensureDM(m.chat); addMsg(m, true); });
  const src = () => [...S.byId.values()].filter(m => (!c || m.chat === c) && !m.deleted && !m.view_once && !(m.hidden_for || []).includes(S.me.id)).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const people = c ? members(c) : [...S.prof.keys()];
  const body = h(`<div style="display:flex;flex-direction:column;gap:10px">
    <div class="seg"><button data-t="media" class="on">📷 Medya</button><button data-t="docs">📄 Belgeler</button><button data-t="links">🔗 Linkler</button><button data-t="voice">🎤 Sesler</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><input placeholder="Ara (dosya adı, metin)" data-f="q" style="grid-column:1/-1"><select data-f="who"><option value="">Herkes</option>${people.map(u => `<option value="${u}">${esc(pname(u))}</option>`).join('')}</select><div style="display:flex;gap:4px"><input type="date" data-f="from" title="Başlangıç"><input type="date" data-f="to" title="Bitiş"></div></div>
    <div class="gbody"></div></div>`);
  const ov = sheet(c ? 'Medya · ' + esc(chatName(c)) : 'Tüm medya ve belgeler', body, { wide: true });
  const draw = () => {
    $$('.seg button', body).forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    let ms = src().filter(m => (!who || m.sender === who) && (!from || m.created_at >= from) && (!to || m.created_at <= to + 'T23:59:59'));
    if (q) ms = ms.filter(m => ((m.body || '') + ' ' + (m.file_name || '')).toLowerCase().includes(q));
    const gb = body.querySelector('.gbody');
    if (tab === 'media') { ms = ms.filter(m => ['image', 'video', 'gif'].includes(m.kind) && m.file_url); gb.innerHTML = ms.length ? `<div class="grid">${ms.map((m, i) => `<div class="gi" style="animation-delay:${Math.min(i, 30) * 15}ms;background-image:url('${m.kind !== 'video' ? esc(m.file_url) : ''}')" data-m="${m.id}">${m.kind === 'video' ? `<video src="${esc(m.file_url)}#t=0.1" muted preload="metadata"></video><span class="vb">▶ video</span>` : ''}</div>`).join('')}</div>` : '<div class="empty">Medya yok</div>'; $$('.gi', gb).forEach(g => g.onclick = () => lightbox(S.byId.get(g.dataset.m))); }
    else if (tab === 'docs') { ms = ms.filter(m => m.kind === 'file'); gb.innerHTML = ms.map(m => `<div class="b" style="background:var(--panel2);margin-bottom:6px">${bodyHTML(m)}<div style="font-size:12px;color:var(--ink3);margin-top:4px">${esc(pname(m.sender))} · ${fmtFull(m.created_at)}${!c ? ' · ' + esc(chatName(m.chat)) : ''}</div></div>`).join('') || '<div class="empty">Belge yok</div>'; }
    else if (tab === 'links') { ms = ms.filter(m => m.kind === 'text' && URL_RE.test(m.body || '')); URL_RE.lastIndex = 0; gb.innerHTML = ms.map(m => `<div class="row" data-m="${m.id}" data-c="${m.chat}">${I('link')}<div class="mid"><div class="nm">${esc((m.body.match(URL_RE) || [''])[0])}</div><div class="pv">${esc(pname(m.sender))} · ${fmtFull(m.created_at)}${!c ? ' · ' + esc(chatName(m.chat)) : ''}</div></div></div>`).join('') || '<div class="empty">Link yok</div>'; $$('.row', gb).forEach(r => r.onclick = () => { ov.close(); openChat(r.dataset.c, r.dataset.m); }); }
    else { ms = ms.filter(m => m.kind === 'audio'); gb.innerHTML = ms.map(m => `<div class="b" style="background:var(--panel2);margin-bottom:6px" data-id="${m.id}">${voiceHTML(m)}<div style="font-size:12px;color:var(--ink3)">${esc(pname(m.sender))} · ${fmtFull(m.created_at)}</div></div>`).join('') || '<div class="empty">Ses kaydı yok</div>'; $$('[data-voice]', gb).forEach(v => wireVoice(v, S.byId.get(v.closest('[data-id]').dataset.id))); $$('[data-tx]', gb).forEach(x => x.onclick = () => x.nextElementSibling.classList.toggle('hide')); }
  };
  $$('.seg button', body).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  body.querySelector('[data-f=q]').oninput = e => { q = e.target.value.toLowerCase(); draw(); };
  body.querySelector('[data-f=who]').onchange = e => { who = e.target.value; draw(); };
  body.querySelector('[data-f=from]').onchange = e => { from = e.target.value; draw(); };
  body.querySelector('[data-f=to]').onchange = e => { to = e.target.value; draw(); };
  draw();
}

/* ---------- ileri ---------- */
function forwardSheet(msgs) {
  const sel = new Set();
  const ids = [...S.chats.keys()].filter(c => canPost(c)).sort((a, b) => (lastMsg(b)?.created_at || '').localeCompare(lastMsg(a)?.created_at || ''));
  const people = [...S.prof.values()].filter(p => !p.banned && p.id !== S.me.id && !S.chats.has(dmId(S.me.id, p.id)));
  const body = h(`<div>${ids.map(c => `<label class="chk"><input type="checkbox" value="${c}">${chatAvatar(c, 's')}<span>${esc(chatName(c))}</span></label>`).join('')}${people.map(p => `<label class="chk"><input type="checkbox" value="${dmId(S.me.id, p.id)}">${avHTML(p, 's')}<span>${esc(p.name)}</span></label>`).join('')}</div>`);
  $$('input', body).forEach(i => i.onchange = () => i.checked ? sel.add(i.value) : sel.delete(i.value));
  const ov = sheet('İlet…', body, { foot: '<button class="btn" data-ok>Gönder</button>' });
  ov.el.querySelector('[data-ok]').onclick = async () => {
    if (!sel.size) return; ov.close();
    for (const c of sel) { ensureDM(c); for (const m of msgs) await sendMsg({ kind: m.kind, body: m.body, file_url: m.file_url, file_name: m.file_name, file_size: m.file_size, mime: m.mime, forwarded: true, meta: m.meta ? { ...m.meta, reply: undefined, mentions: undefined } : null, noReply: true }, c); }
    toast(`↪️ ${sel.size} sohbete iletildi`); renderList();
  };
}

/* ---------- tema ---------- */
function themeSheet() {
  const acc = [['', 'Lacivert', 'linear-gradient(135deg,#1e3a8a,#3b9dff)'], ['emerald', 'Zümrüt', 'linear-gradient(135deg,#064e3b,#10b981)'], ['graphite', 'Füme', 'linear-gradient(135deg,#1f2937,#6b7280)'], ['neon', 'Neon', 'linear-gradient(135deg,#ff2bd6,#00e5ff)'], ...(S.me?.is_admin || S.prefs.accent === 'gold' ? [['gold', 'Altın (yönetici)', 'linear-gradient(135deg,#7a5a17,#f5d27a,#c0c0c0)']] : [])];
  const ov = sheet('Tema ve arka plan', `<div class="sec">Görünüm</div><div class="seg"><button data-th="dark" class="${S.prefs.theme !== 'light' ? 'on' : ''}">🌙 Koyu</button><button data-th="light" class="${S.prefs.theme === 'light' ? 'on' : ''}">☀️ Açık</button></div>
    <div class="sec">Renk</div><div class="seg">${acc.map(([v, n, g]) => `<button data-ac="${v}" class="${(S.prefs.accent || '') === v ? 'on' : ''}"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${g};vertical-align:middle"></span> ${n}</button>`).join('')}</div>
    <div class="sec">Sohbet arka planı</div><div class="grid">${Object.keys(WALLS).map(k => `<div class="gi" data-w="${k}" style="background:${k === 'none' ? 'var(--bg)' : WALLS[k]},var(--bg);display:flex;align-items:flex-end;padding:6px;font-size:12px;outline:${(S.prefs.wall || 'aurora') === k && !S.prefs.wallImg ? '2px solid var(--acc)' : 'none'}">${{ none: 'Düz', aurora: 'Aurora', dots: 'Noktalar', sunset: 'Gün batımı', ocean: 'Okyanus', forest: 'Orman', grid: 'Kareli' }[k]}</div>`).join('')}<div class="gi" data-wi style="display:flex;align-items:center;justify-content:center;border:2px dashed var(--line);font-size:12px;text-align:center">📷<br>Kendi fotoğrafım</div></div>
    <div class="sec">Diğer</div>
    <label class="chk"><input type="checkbox" data-p="sound" ${S.prefs.sound !== false ? 'checked' : ''}>Mesaj sesleri</label>
    <label class="chk"><input type="checkbox" data-p="vibrate" ${S.prefs.vibrate !== false ? 'checked' : ''}>Titreşim</label>
    <label class="chk"><input type="checkbox" data-p="smart" ${S.prefs.smart !== false ? 'checked' : ''}>Akıllı cevap önerileri</label>`);
  const b = ov.body;
  $$('[data-th]', b).forEach(x => x.onclick = () => { S.prefs.theme = x.dataset.th; savePrefs(); $$('[data-th]', b).forEach(y => y.classList.toggle('on', y === x)); });
  $$('[data-ac]', b).forEach(x => x.onclick = () => { S.prefs.accent = x.dataset.ac || undefined; savePrefs(); $$('[data-ac]', b).forEach(y => y.classList.toggle('on', y === x)); });
  $$('[data-w]', b).forEach(x => x.onclick = () => { S.prefs.wall = x.dataset.w; delete S.prefs.wallImg; savePrefs(); $$('[data-w]', b).forEach(y => y.style.outline = y === x ? '2px solid var(--acc)' : 'none'); });
  b.querySelector('[data-wi]').onclick = async () => { const f = await pickFile('image/*'); if (!f.length) return; try { const { url } = await upload(f[0]); S.prefs.wallImg = url; savePrefs(); toast('Arka plan ayarlandı'); } catch (e) { errT(e); } };
  $$('[data-p]', b).forEach(x => x.onchange = () => { S.prefs[x.dataset.p] = x.checked; savePrefs(); });
  emit('themeSheet', b, ov);
}

/* ---------- bildirim / SW / kurulum ---------- */
async function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('sw.js');
    navigator.serviceWorker.addEventListener('message', e => { if (e.data?.chat && S.chats.has(e.data.chat)) openChat(e.data.chat); if (e.data?.answer) hkCalls.answerFromPush?.(e.data); });
    if ('Notification' in window && Notification.permission === 'granted') subscribePush(reg);
    else if ('Notification' in window && Notification.permission === 'default') setTimeout(() => { if (!localStorage.getItem('hk-asked-notif')) { localStorage.setItem('hk-asked-notif', 1); notifSheet(true); } }, 4000);
  } catch (e) { console.warn('sw', e); }
}
function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); }
async function subscribePush(reg) {
  try {
    reg = reg || await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
    const j = sub.toJSON(); await sb.from('push_subs').upsert({ endpoint: j.endpoint, user_id: S.me.id, sub: j });
    return true;
  } catch (e) { console.warn('push', e); return false; }
}
function notifSheet(first) {
  const st = 'Notification' in window ? Notification.permission : 'yok';
  const ios = /iphone|ipad/i.test(navigator.userAgent); const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ov = sheet('Bildirimler', `<div style="color:var(--ink2)">${first ? 'Uygulama kapalıyken bile mesaj ve arama bildirimi almak için bildirimleri aç.' : ''}</div>
    <div>Durum: <b>${st === 'granted' ? '✅ Açık' : st === 'denied' ? '⛔ Tarayıcıda engellendi (site ayarlarından izin ver)' : st === 'yok' ? 'Bu tarayıcı desteklemiyor' : 'Kapalı'}</b></div>
    ${ios && !standalone ? '<div style="background:var(--panel2);padding:10px;border-radius:12px;font-size:13px">📱 iPhone\'da bildirim için önce Safari\'de <b>Paylaş → Ana Ekrana Ekle</b> yap, sonra uygulamayı ana ekrandaki HK CHAT simgesinden açıp buraya gel.</div>' : ''}
    ${st !== 'granted' && st !== 'yok' ? '<button class="btn" data-on>Bildirimleri aç</button>' : st === 'granted' ? '<button class="btn ghost" data-test>Deneme bildirimi gönder</button>' : ''}`);
  ov.body.querySelector('[data-on]')?.addEventListener('click', async () => { const p = await Notification.requestPermission(); if (p === 'granted') { const ok = await subscribePush(); toast(ok ? '🔔 Bildirimler açıldı' : 'Bildirim izni verildi'); } ov.close(); });
  ov.body.querySelector('[data-test]')?.addEventListener('click', () => { navigator.serviceWorker.ready.then(r => r.showNotification('HK CHAT', { body: 'Bildirimler çalışıyor 🎉', icon: 'icon-192.png', badge: 'badge-72.png' })); subscribePush(); });
}
let installEvt = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function installSheet() {
  const ov = sheet('Telefona / bilgisayara kur', `${installEvt ? '<button class="btn" data-i>Uygulamayı yükle</button>' : ''}
    <div><b>Android (Chrome):</b> sağ üstte ⋮ → <b>Ana ekrana ekle / Uygulamayı yükle</b>.</div>
    <div><b>iPhone (Safari):</b> alttaki <b>Paylaş</b> düğmesi → <b>Ana Ekrana Ekle</b>.</div>
    <div><b>Bilgisayar (Chrome/Edge):</b> adres çubuğunun sağındaki <b>yükle</b> simgesi. Sonra ▣ düğmesiyle yüzen pencereyi aç.</div>
    <div style="color:var(--ink3);font-size:13px">Bir kere giriş yaptıktan sonra tekrar şifre sorulmaz.</div>`);
  ov.body.querySelector('[data-i]')?.addEventListener('click', async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; ov.close(); });
}

/* ---------- yedek ---------- */
async function backup(c) {
  toast('Yedek hazırlanıyor…');
  let all = [], from = 0;
  while (true) { let q = sb.from('messages').select('*').order('created_at').range(from, from + 999); if (c) q = q.eq('chat', c); const { data } = await q; all.push(...(data || [])); if (!data || data.length < 1000) break; from += 1000; }
  all = all.filter(m => !(m.hidden_for || []).includes(S.me.id));
  const byChat = {}; all.forEach(m => (byChat[m.chat] = byChat[m.chat] || []).push(m));
  const html = `<!doctype html><meta charset="utf-8"><title>HK CHAT yedek</title><style>body{font-family:system-ui;background:#f4f2fb;max-width:800px;margin:auto;padding:20px}h2{background:#1e3a8a;color:#fff;padding:10px;border-radius:10px}.m{background:#fff;border-radius:10px;padding:8px 12px;margin:6px 0}.me{background:#e9e2ff;margin-left:60px}.t{color:#888;font-size:12px}img,video{max-width:300px;border-radius:8px;display:block}</style><h1>HK CHAT yedeği · ${new Date().toLocaleString('tr-TR')}</h1>` +
    Object.entries(byChat).map(([ch, ms]) => `<h2>${esc(chatName(ch) || ch)}</h2>` + ms.map(m => `<div class="m ${m.sender === S.me.id ? 'me' : ''}"><b>${esc(pname(m.sender))}</b> <span class="t">${new Date(m.created_at).toLocaleString('tr-TR')}</span><div>${m.deleted ? '<i>silindi</i>' : esc(m.kind === 'text' ? m.body : previewOf(m))}</div>${m.file_url && !m.deleted ? (m.kind === 'image' ? `<img src="${esc(m.file_url)}">` : `<a href="${esc(m.file_url)}">${esc(m.file_name || 'dosya')}</a>`) : ''}</div>`).join('')).join('');
  const blob = new Blob([html], { type: 'text/html' }); const a = D().createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hkchat-yedek-${c ? chatName(c).replace(/\W+/g, '_') : 'tumu'}-${new Date().toISOString().slice(0, 10)}.html`; appEl.appendChild(a); a.click(); a.remove();
  const blob2 = new Blob([JSON.stringify({ exported: new Date().toISOString(), profiles: [...S.prof.values()].map(p => ({ id: p.id, name: p.name, username: p.username })), messages: all }, null, 1)], { type: 'application/json' });
  const a2 = D().createElement('a'); a2.href = URL.createObjectURL(blob2); a2.download = a.download.replace('.html', '.json'); appEl.appendChild(a2); a2.click(); a2.remove();
  toast(`💾 ${all.length} mesaj yedeklendi (HTML + JSON)`);
}

/* ---------- YÖNETİCİ ---------- */
async function keysPanel() {
  const { data: st, error } = await sb.rpc('admin_secret_status'); if (error) return errT(error);
  const s = st || {};
  const f = (k, label, ph, help) => `<label class="keyf"><span>${label} ${s[k] ? '<em class="okline">kayıtlı</em>' : '<em class="kno">yok</em>'}</span><input data-k="${k}" placeholder="${s[k] ? '•••••••• (değiştirmek için yaz)' : ph}" autocomplete="off" spellcheck="false"><small>${help}</small></label>`;
  const body = h(`<div class="keys">
    <div class="sec">${I('reels')} YouTube (Reels → Keşfet)</div>
    ${f('yt_key', 'YouTube API anahtarı', 'AIza…', 'Google Cloud → YouTube Data API v3 → Kimlik bilgileri → API anahtarı. Ücretsiz, günde ~100 arama.')}
    <div class="sec">${I('phone')} Arama sunucusu (TURN)</div>
    <small style="color:var(--ink2)">Mobil veri ile ev interneti arasında görüntülü/sesli aramaların bağlanması için. Cloudflare ücretsiz (ayda 1000 GB).</small>
    ${f('cf_turn_id', 'Cloudflare TURN Token ID', 'ör. 1a2b3c…', 'Cloudflare → Realtime → TURN Server → Create → "Turn Token ID"')}
    ${f('cf_turn_token', 'Cloudflare API Token', 'ör. 9f8e7d…', 'Aynı ekrandaki "API Token"')}
    ${f('metered_url', 'veya Metered adresi (isteğe bağlı)', 'https://…metered.live/api/v1/turn/credentials?apiKey=…', 'Metered.ca kullanırsan tam adresi yapıştır.')}
    <div data-res style="font-size:13px"></div>
  </div>`);
  const ov = sheet('Bağlantı anahtarları', body, { foot: '<button class="btn ghost" data-t>Test et</button><button class="btn" data-s>Kaydet</button>' });
  ov.el.querySelector('[data-s]').onclick = async () => {
    const ins = $$('[data-k]', body).filter(i => i.value.trim());
    for (const i of ins) { const { error } = await sb.rpc('admin_set_secret', { p_k: i.dataset.k, p_v: i.value.trim() }); if (error) return errT(error); }
    toast(ins.length ? 'Kaydedildi' : 'Değişiklik yok'); ov.close();
  };
  ov.el.querySelector('[data-t]').onclick = async () => {
    const r = body.querySelector('[data-res]'); r.innerHTML = '<span class="spin"></span> Deneniyor…';
    const [y, t] = await Promise.all([sb.functions.invoke('yt', { body: { topic: 0 } }), sb.functions.invoke('turn', { body: {} })]);
    const yd = y.data || {}, td = t.data || {};
    const yt = yd.items ? `<span class="okline">YouTube çalışıyor (${yd.items.length} video)</span>` : yd.error === 'no_key' ? '<span class="kno">YouTube anahtarı yok</span>' : `<span class="warnline">YouTube hatası: ${esc(yd.reason || yd.error || y.error?.message || '?')} ${esc(yd.message || '')}</span>`;
    const tn = td.iceServers?.length ? `<span class="okline">Arama sunucusu çalışıyor</span>` : td.configured ? `<span class="warnline">Arama sunucusu hatası: ${esc((td.errors || []).join(', '))}</span>` : '<span class="kno">Arama sunucusu ayarlanmadı (yalnızca ücretsiz yedek kullanılıyor)</span>';
    r.innerHTML = yt + '<br>' + tn;
  };
}
async function adminPanel() {
  const [{ data: st }, { data: rs }] = await Promise.all([sb.rpc('admin_stats'), sb.rpc('list_resets')]);
  const s = st || {}; const top = (s.top || []).slice(0, 5);
  const body = h(`<div style="display:flex;flex-direction:column;gap:10px">
    <div class="stat"><div><b>${s.users ?? '-'}</b><span>kullanıcı</span></div><div><b>${s.messages ?? '-'}</b><span>toplam mesaj</span></div><div><b>${s.today ?? '-'}</b><span>bugün</span></div><div><b>${s.media ?? '-'}</b><span>medya</span></div><div><b>${s.groups ?? '-'}</b><span>grup / kanal</span></div><div><b>${fmtSize(s.storage || 0)}</b><span>depolama (1 GB'tan)</span></div></div>
    <div style="height:8px;background:var(--panel2);border-radius:6px;overflow:hidden"><div style="height:100%;width:${Math.min(100, (s.storage || 0) / 1073741824 * 100)}%;background:var(--accg)"></div></div>
    <div class="sec">En aktifler</div>${top.map((t, i) => `<div class="row">${['🥇', '🥈', '🥉', '4.', '5.'][i]} ${avHTML(S.prof.get(t.sender), 's')}<div class="mid"><div class="nm">${esc(pname(t.sender))}</div></div><b>${t.n}</b></div>`).join('')}
    <div id="admAppr"></div>
    <button class="btn ghost" id="admKeys">${I('key')} Bağlantı anahtarları (YouTube, arama sunucusu)</button>
    <label class="chk"><input type="checkbox" id="admReq"> 🛡️ Yeni kayıtlar benim onayımı beklesin</label>
    <div class="sec">Şifre sıfırlama istekleri (${(rs || []).length})</div>
    ${(rs || []).map(r => `<div class="row" data-r="${r.id}"><div class="mid"><div class="nm">@${esc(r.username)}</div><div class="pv">${esc(r.note || '')} · ${fmtFull(r.created_at)}</div></div><button class="btn sm" data-ok>Onayla</button><button class="btn sm ghost" data-no>Reddet</button></div>`).join('') || '<div style="color:var(--ink3);font-size:13px">Bekleyen istek yok</div>'}
    <div style="font-size:12px;color:var(--ink3)">Onaylayınca kullanıcı, istekte yazdığı yeni şifreyle girebilir.</div>
    <div class="sec">Kullanıcılar</div><div class="ul"></div>
    <div class="sec">Ben</div><button class="opt" data-pw>${I('key')}<span class="grow">Kendi şifremi değiştir</span></button>
  </div>`);
  const ov = sheet('Yönetici paneli', body, { wide: true });
  $$('[data-r]', body).forEach(r => {
    r.querySelector('[data-ok]').onclick = async () => { const { error } = await sb.rpc('approve_reset', { p_id: r.dataset.r }); if (error) return errT(error); toast('✅ Şifre yenilendi'); r.remove(); };
    r.querySelector('[data-no]').onclick = async () => { const { error } = await sb.rpc('reject_reset', { p_id: r.dataset.r }); if (error) return errT(error); r.remove(); };
  });
  body.querySelector('[data-pw]').onclick = () => { ov.close(); changePw(); };
  hkSocial.approvals(body.querySelector('#admAppr'));
  body.querySelector('#admKeys').onclick = () => keysPanel();
  emit('admin', body, ov);
  sb.from('app_config').select('value').eq('key', 'require_approval').maybeSingle().then(({ data }) => { const c = body.querySelector('#admReq'); c.checked = data ? data.value !== false : true; c.onchange = async () => { const { error } = await sb.rpc('set_config_value', { p_key: 'require_approval', p_value: c.checked }); if (error) return errT(error); toast(c.checked ? 'Yeni kayıtlar onay bekleyecek' : 'Yeni kayıtlar doğrudan girebilecek'); }; });
  const { data: all } = await sb.from('profiles').select('*').order('name');
  (all || []).forEach(p => S.prof.set(p.id, p));
  body.querySelector('.ul').innerHTML = (all || []).map(p => `<div class="row" data-u="${p.id}">${avHTML(p, 's')}<div class="mid"><div class="nm">${esc(p.name)} ${p.is_admin ? '<span class="tag">Yönetici</span>' : ''}${p.banned ? '<span class="tag" style="background:var(--bad);color:#fff">Çıkarıldı</span>' : ''}</div><div class="pv">@${esc(p.username)} · ${esc(lastSeenTxt(p.id))}</div></div>${I('dots')}</div>`).join('');
  $$('.ul .row', body).forEach(r => r.onclick = () => { adminUser(r.dataset.u, () => { ov.close(); adminPanel(); }); });
}
function adminUser(u, after) {
  const p = S.prof.get(u); const me = u === S.me.id;
  menuAt(appEl.querySelector(`.ul .row[data-u="${u}"]`) || appEl, [
    ['user', 'Kullanıcı adını değiştir', async () => { const r = await prompt2(`${p.name} için yeni kullanıcı adı`, [{ name: 'u', label: 'Kullanıcı adı', type: 'text' }], 'Değiştir'); if (!r) return; const { data, error } = await sb.rpc('change_username', { p_new: r.u, p_user: u }); if (error) return errT(error); if (data !== 'ok') return toast(data); toast('Kullanıcı adı değişti: @' + r.u.toLowerCase()); after && after(); }],
    ['key', 'Şifresini belirle', async () => { const r = await prompt2(`${p.name} için yeni şifre`, [{ name: 'p', label: 'Yeni şifre (en az 6)', type: 'text' }], 'Ayarla'); if (!r) return; const { error } = await sb.rpc('admin_set_password', { p_user: u, p_password: r.p }); if (error) return errT(error); toast('🔑 Şifre ayarlandı: ' + r.p, 5000); }],
    !me && [p.is_admin ? 'user' : 'shield', p.is_admin ? 'Yöneticiliği al' : 'Yönetici yap', async () => { const { error } = await sb.rpc('set_admin', { p_user: u, p_value: !p.is_admin }); if (error) return errT(error); toast(p.is_admin ? 'Yöneticilik alındı' : '🛡️ Yönetici yapıldı'); after && after(); }],
    !me && !p.banned && ['block', 'Uygulamadan çıkar', async () => { if (!await ask('Uygulamadan çıkar', `${esc(p.name)} uygulamaya bir daha giremeyecek. (Sonra geri alabilirsin.)`, 'Çıkar', true)) return; const { error } = await sb.rpc('admin_remove_user', { p_user: u }); if (error) return errT(error); toast('Kullanıcı çıkarıldı'); after && after(); }, 'red'],
    !me && p.banned && ['check', 'Geri al (tekrar girebilsin)', async () => { const { error } = await sb.rpc('admin_restore_user', { p_user: u }); if (error) return errT(error); toast('Geri alındı'); after && after(); }]
  ]);
}

/* ---------- hikâyeler ---------- */
function renderStories() {
  const box = $('#stories'); if (!box) return;
  const live = S.stories.filter(s => new Date(s.expires_at) > new Date() && !S.blocks.has(s.user_id));
  const by = {}; live.forEach(s => (by[s.user_id] = by[s.user_id] || []).push(s));
  const seenSet = JSON.parse(localStorage.getItem('hk-st-seen') || '[]');
  const users = Object.keys(by).filter(u => u !== S.me.id).sort((a, b) => { const sa = by[a].every(s => seenSet.includes(s.id)), sbb = by[b].every(s => seenSet.includes(s.id)); return sa - sbb; });
  box.innerHTML = `<div class="story" data-me><div style="position:relative"><div class="ring ${by[S.me.id] ? '' : 'seen'}">${avHTML(S.me)}</div><span class="add">+</span></div><span>Durumum</span></div>` +
    users.map(u => `<div class="story" data-u="${u}"><div class="ring ${by[u].every(s => seenSet.includes(s.id)) ? 'seen' : ''}">${avHTML(S.prof.get(u))}</div><span>${esc(pname(u).split(' ')[0])}</span></div>`).join('');
  box.querySelector('[data-me]').onclick = e => { if (by[S.me.id] && !e.target.closest('.add')) hkExtras.viewStories(S.me.id, by); else hkExtras.addStory(); };
  box.querySelector('[data-me] .add').onclick = e => { e.stopPropagation(); hkExtras.addStory(); };
  $$('[data-u]', box).forEach(x => x.onclick = () => hkExtras.viewStories(x.dataset.u, by, users));
  box.classList.toggle('hide', false);
}

/* ---------- YÜZEN PENCERE / BALON ---------- */
const pip = { win: null };
const floatState = { bubble: false, inpage: false };
async function goFloat() {
  closeCtx();
  if ('documentPictureInPicture' in window && !pip.win) {
    try {
      const w = await documentPictureInPicture.requestWindow({ width: 400, height: 640 });
      pip.win = w;
      [...document.styleSheets].forEach(ss => { try { const st = w.document.createElement('style'); st.textContent = [...ss.cssRules].map(r => r.cssText).join('\n'); w.document.head.appendChild(st); } catch (e) { const l = w.document.createElement('link'); l.rel = 'stylesheet'; l.href = ss.href; w.document.head.appendChild(l); } });
      w.document.title = document.title;
      const base = w.document.createElement('base'); base.href = location.href; w.document.head.prepend(base);
      w.document.body.className = document.body.className;
      w.document.body.appendChild(appEl);
      document.getElementById('hostNote').classList.remove('hide');
      addWinBar();
      applyTheme();
      w.addEventListener('pagehide', () => unFloat(true));
      w.document.addEventListener('visibilitychange', onVis);
      toast('Pencereyi istediğin yere sürükle · ⊖ ile simgeye küçült');
      return;
    } catch (e) { console.warn('pip', e); }
  }
  // yedek: sayfa içi yüzen pencere
  if (!pip.win) { floatState.inpage = !floatState.inpage; document.body.classList.toggle('inpage-win', floatState.inpage); addWinBar(); if (floatState.inpage) toast('Bu tarayıcı ekran üstü pencereyi desteklemiyor; uygulama içinde küçük pencere açıldı. (Chrome/Edge bilgisayar sürümünde gerçek yüzen pencere çalışır.)', 5000); }
}
function unFloat(closed) {
  if (!pip.win) return;
  const w = pip.win; pip.win = null; floatState.bubble = false;
  document.body.appendChild(appEl);
  $('#bubble', w.document.body)?.remove(); document.getElementById('bubble')?.remove();
  document.getElementById('hostNote').classList.add('hide');
  $$('.winbar').forEach(x => x.remove());
  if (!closed) try { w.close(); } catch (e) { }
  applyTheme();
}
document.getElementById('bUnfloat').onclick = () => unFloat();
function addWinBar() {
  $$('.winbar').forEach(x => x.remove());
  if (!pip.win && !floatState.inpage) return;
  const top = $('#side .top'); if (!top) return;
  const bar = h(`<div class="winbar"><button class="ib" title="Simgeye küçült" data-min>${I('min')}</button>${!pip.win ? `<button class="ib" title="Tam ekran" data-full>${I('x')}</button>` : ''}</div>`);
  top.insertBefore(bar, top.querySelector('#bNew'));
  bar.querySelector('[data-min]').onclick = toBubble;
  bar.querySelector('[data-full]')?.addEventListener('click', () => { floatState.inpage = false; document.body.classList.remove('inpage-win'); addWinBar(); });
  // sohbet üst çubuğuna da küçült koy
  const ct = $('#chatTop'); if (ct && !ct.querySelector('[data-min2]')) { const b = h(`<button class="ib" data-min2 title="Simgeye küçült">${I('min')}</button>`); b.onclick = toBubble; ct.appendChild(b); }
}
const _rct = renderChatTop; renderChatTop = function () { _rct(); if (pip.win || floatState.inpage) { const ct = $('#chatTop'); if (ct && !ct.querySelector('[data-min2]')) { const b = h(`<button class="ib" data-min2 title="Simgeye küçült">${I('min')}</button>`); b.onclick = toBubble; ct.appendChild(b); } } };
function toBubble() {
  floatState.bubble = true;
  const doc = D(); const w = W();
  appEl.style.transition = 'transform .35s cubic-bezier(.6,0,.4,1), opacity .3s, border-radius .35s';
  appEl.style.transformOrigin = 'center'; appEl.style.transform = 'scale(.15)'; appEl.style.opacity = '0'; appEl.style.borderRadius = '50%';
  setTimeout(() => {
    appEl.style.transition = ''; appEl.style.transform = ''; appEl.style.opacity = ''; appEl.style.borderRadius = '';
    if (pip.win) { doc.body.classList.add('pipbubble'); try { w.resizeTo(150, 150); } catch (e) { } }
    else appEl.style.display = 'none';
    showBubble();
  }, 330);
}
function showBubble() {
  const doc = D(); doc.getElementById('bubble')?.remove();
  const b = doc.createElement('div'); b.id = 'bubble'; b.innerHTML = logoSVG();
  doc.body.appendChild(b);
  if (!pip.win) {
    const pos = JSON.parse(localStorage.getItem('hk-bub') || 'null') || { x: W().innerWidth - 100, y: W().innerHeight - 140 };
    b.style.left = Math.min(pos.x, W().innerWidth - 70) + 'px'; b.style.top = Math.min(pos.y, W().innerHeight - 70) + 'px';
    let sx, sy, ox, oy, moved = false;
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = b.offsetLeft; oy = b.offsetTop; moved = false; b.style.cursor = 'grabbing'; };
    b.onpointermove = e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; b.style.left = Math.max(0, Math.min(W().innerWidth - 68, ox + dx)) + 'px'; b.style.top = Math.max(0, Math.min(W().innerHeight - 68, oy + dy)) + 'px'; };
    b.onpointerup = () => { sx = null; b.style.cursor = ''; localStorage.setItem('hk-bub', JSON.stringify({ x: b.offsetLeft, y: b.offsetTop })); if (!moved) fromBubble(); };
  } else b.onclick = fromBubble;
  updateBubble();
}
function fromBubble() {
  const doc = D(); const w = W();
  floatState.bubble = false; doc.getElementById('bubble')?.remove();
  if (pip.win) { doc.body.classList.remove('pipbubble'); try { w.resizeTo(400, 640); } catch (e) { } }
  appEl.style.display = '';
  appEl.animate([{ transform: 'scale(.15)', opacity: 0, borderRadius: '50%' }, { transform: 'scale(1.02)', opacity: 1, offset: .8 }, { transform: 'scale(1)', opacity: 1, borderRadius: pip.win ? '0' : '24px' }], { duration: 420, easing: 'cubic-bezier(.2,1.2,.4,1)' });
  if (S.cur) { markRead(S.cur); const box = $('#msgs'); if (box) box.scrollTop = box.scrollHeight; }
  addWinBar();
}
function updateBubble() {
  const b = D().getElementById('bubble'); if (!b) return;
  b.querySelector('.bn')?.remove();
  const n = S.unreadTotal;
  if (n) { b.insertAdjacentHTML('beforeend', `<span class="bn">${n > 99 ? '99+' : n}</span>`); b.classList.add('flash'); }
  else b.classList.remove('flash');
}

/* ---------- global olaylar ---------- */
function globalKeys(e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (isMobile() && S.cur) goBack(); const s = $('#side input'); if (s) { s.focus(); s.select(); } return; }
  if (e.key === 'Escape') { if ($('#ctx')) return closeCtx(); const ov = [...$$('.ov')].pop(); if (ov) return ov.close(); if ($('#picker')) return $('#picker').remove(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && S.cur) { e.preventDefault(); if ($('#msearch')?.classList.contains('hide')) toggleSearch(); else $('#msq')?.focus(); }
}
document.addEventListener('keydown', globalKeys);
const _pipHook = goFloat; goFloat = async function () { await _pipHook(); if (pip.win) pip.win.document.addEventListener('keydown', globalKeys); };
D().addEventListener('paste', e => { if (!S.cur || e.target.id === 'ta' || !canPost(S.cur)) return; const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); handleFiles(f); } });
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT' && booted) location.reload(); });
setInterval(() => { // kaybolan mesajları ekrandan da kaldır
  const now = new Date().toISOString(); for (const m of [...S.byId.values()]) if (m.expires_at && m.expires_at < now) removeMsg(m.id);
}, 30000);
window.HK = { on, emit, resync, openHome, themeSheet, msgMenu, chatMenu, groupInfo, adminPanel, profileSheet, savePrefs, applyTheme, closeCtx, placeCtx, react, setReply, markRead, renderChatTop, renderComposer, deleteMine, togglePrefList, setMute, muteSheet, cancelEdit, removeMsg, keysPanel, rmMedia, S, sb, $, $$, h, esc, I, D, W, appEl, sheet, overlay, ask, prompt2, toast, errT, avHTML, pname, chatName, chatAvatar, members, sendMsg, sendFile, upload, handleFiles, fmtDur, fmtT, fmtFull, fmtSize, vib, beep, trackMe, isDM, dmId, openChat, renderList, renderCallBanner, menuAt, canPost, previewOf, pickFile, notify, visibleMsgs, mentionsMe, isMuted, togglePicker, renderStories, renderMsgs, refreshMsg, loadOlder, pip, floatState, colorOf, initials, lastSeenTxt, actx, speak, chatSet, isChatAdmin, pttSend, unreadOf, lastMsg, logoSVG, goBack, isMobile, groupCreate, lightbox, gallery, toggleBlock, adminUser, fmtText, upload: (f, n, p) => upload(f, n, p), closeChat };
window.addEventListener('DOMContentLoaded', start);
(function earlyTheme() { // açılış ekranı temaya uygun gelsin
  try { const p = JSON.parse(localStorage.getItem('hk-prefs') || '{}'); if (['emerald', 'graphite', 'neon', 'gold'].includes(p.accent)) document.body.classList.add('th-' + p.accent); if (p.anim) document.body.classList.add('anim-' + p.anim); if (p.theme === 'light') document.body.classList.add('light'); } catch (e) { }
  const sp = document.getElementById('splash'); if (sp) sp.innerHTML = logoSVG() + '<div class="wordmark">HK CHAT</div>';
  const hn = document.querySelector('#hostNote img'); if (hn) hn.outerHTML = logoSVG('width:84px;height:84px');
})();
