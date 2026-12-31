// Harita çizimi: gerçek yol verisinden büyük harita ve mini harita
import { YERLER, BOLGELER, enboy } from './yerler.js';
const RENK = {
  zemin: '#2a3a3a',
  0: '#33413f',
  2: '#3f5f3c',
  3: '#27492f',
  4: '#4b7350',
  5: '#3a5240',
  6: '#5a4a3a',
  7: '#40464a',
  8: '#3c4346',
  9: '#5a5a50',
  10: '#4a4a55',
  11: '#5c5b3c',
  12: '#5b4d3a',
  13: '#8d8058',
  14: '#17414f',
  15: '#3b5136'
};
const YR = [
  '#f5b81c',
  '#f0a63c',
  '#f3d98a',
  '#f3efe4',
  '#e4e0d6',
  '#aeb8b4',
  '#8f9a97',
  '#aeb8b4',
  '#74807d',
  '#c9b88f',
  '#8a7a5a',
  '#7f8a7a',
  '#7f8a7a',
  '#c86f5e',
  '#e8efe9'
];
const YK = [7, 6, 5, 4.4, 3.8, 2.6, 2, 2.4, 1.5, 2.2, 1.2, 0.9, 0.9, 1.6, 6];
export function zeminResmi(B) {
  // arazi türü + kabartma
  const c = document.createElement('canvas');
  c.width = B.rw;
  c.height = B.rh;
  const x = c.getContext('2d'),
    I = x.createImageData(B.rw, B.rh),
    d = I.data,
    R = {};
  for (const k in RENK)
    if (k !== 'zemin') {
      const n = parseInt(RENK[k].slice(1), 16);
      R[k] = [n >> 16, (n >> 8) & 255, n & 255];
    }
  for (let j = 0, i = 0; j < B.rh; j++)
    for (let q = 0; q < B.rw; q++, i += 4) {
      const X = B.x0 + q * B.rc,
        Z = B.z0 + j * B.rc;
      let r = R[B.t[j * B.rw + q]] || R[0];
      const h = B.h(X, Z),
        s = 1 + Math.max(-0.28, Math.min(0.28, (B.h(X + 24, Z + 24) - h) * 0.05));
      if (h < -0.4) r = R[14];
      d[i] = r[0] * s;
      d[i + 1] = r[1] * s;
      d[i + 2] = r[2] * s;
      d[i + 3] = 255;
    }
  x.putImageData(I, 0, 0);
  return c;
}
// görünür alandaki yolları çiz. gor: {x,z (merkez), o (px/m), a (dönüş)}
export function ciz(B, zem, x, w, h, g, sade) {
  x.save();
  x.fillStyle = '#17414f';
  x.fillRect(0, 0, w, h);
  x.translate(w / 2, h / 2);
  if (g.a) x.rotate(g.a);
  x.scale(g.o, g.o);
  x.translate(-g.x, -g.z);
  x.imageSmoothingEnabled = g.o * B.rc > 3;
  x.drawImage(zem, B.x0, B.z0, B.rw * B.rc, B.rh * B.rc);
  const r = Math.hypot(w, h) / 2 / g.o,
    G = B.G,
    i0 = Math.max(0, Math.floor((g.x - (g.a ? r : w / 2 / g.o) - B.x0) / G)),
    i1 = Math.min(B.gx - 1, Math.floor((g.x + (g.a ? r : w / 2 / g.o) - B.x0) / G)),
    j0 = Math.max(0, Math.floor((g.z - (g.a ? r : h / 2 / g.o) - B.z0) / G)),
    j1 = Math.min(B.gz - 1, Math.floor((g.z + (g.a ? r : h / 2 / g.o) - B.z0) / G));
  const son = g.o < 0.035 ? 2 : g.o < 0.07 ? 4 : g.o < 0.17 ? 5.5 : g.o < 0.4 ? 9 : 14,
    L = Array.from({ length: 15 }, () => []),
    S = (B._cz ||= new Uint32Array(B.E));
  const im = (B._ci = (B._ci || 0) + 1),
    y = B.y;
  if (g.o < 0.07) {
    const U = (B._buy ||= (() => {
      const q = [];
      for (let e = 0; e < B.E; e++) if (y.s[e] <= 4) q.push(e);
      return q;
    })());
    for (const e of U) if (y.s[e] <= son) L[y.s[e]].push(e);
  } else
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++)
        for (const e of B.ig.get(j * B.gx + i) || [])
          if (S[e] !== im) {
            S[e] = im;
            const s = y.s[e];
            if (s <= son || s === 14 || (s === 13 && g.o > 0.05)) L[s].push(e);
          }
  x.lineCap = x.lineJoin = 'round';
  for (const s of [11, 12, 10, 8, 9, 6, 7, 5, 13, 4, 3, 2, 1, 0, 14]) {
    if (!L[s].length) continue;
    x.beginPath();
    for (const e of L[s]) {
      let a = y.bx[e],
        b = y.bz[e];
      const o = B.bo[e],
        n = y.n[e];
      x.moveTo(a / 10, b / 10);
      for (let i = 0; i < n - 1; i++) {
        a += y.dx[o + i];
        b += y.dz[o + i];
        x.lineTo(a / 10, b / 10);
      }
    }
    const kl = Math.max(YK[s] * (sade ? 1.7 : 1.2), ((YK[s] * 0.42) / g.o) * (g.o < 0.07 ? 0.55 : 0.8));
    if (s <= 4 && g.o > 0.12) {
      x.strokeStyle = 'rgba(12,24,26,.65)';
      x.lineWidth = kl + 2 / g.o;
      x.stroke();
    }
    x.strokeStyle = YR[s];
    x.lineWidth = kl;
    if (s === 13) x.setLineDash([9, 6]);
    x.stroke();
    x.setLineDash([]);
  }
  x.restore();
}
export const ekran = (g, w, h, X, Z) => {
  const a = (X - g.x) * g.o,
    b = (Z - g.z) * g.o,
    c = Math.cos(g.a || 0),
    s = Math.sin(g.a || 0);
  return [w / 2 + a * c - b * s, h / 2 + a * s + b * c];
};
export class BuyukHarita {
  constructor(o, kok) {
    this.o = o;
    this.k = kok;
    this.g = { x: 0, z: 0, o: 0.25 };
  }
  ac(bas) {
    // bas: menüden başlangıç seçimi
    const o = this.o;
    this.bas = bas;
    this.sec = null;
    this.bolge = o.bolge;
    const e = (this.e = document.createElement('div'));
    e.className = 'harita';
    e.innerHTML = `<aside><header><h2>${bas ? 'Nereden başlamak istersin?' : 'Harita'}</h2><select aria-label="Bölge">${BOLGELER.map(([a, b]) => `<option value="${a}">${b}</option>`).join('')}</select><input type="search" placeholder="Yer veya sokak ara" aria-label="Yer veya sokak ara"></header><div class="yerler"></div></aside><div class="alan"><canvas></canvas><button class="kapat" aria-label="Haritayı kapat">×</button><div class="yakinlik"><button aria-label="Yakınlaş">+</button><button aria-label="Uzaklaş">−</button></div><div class="kaynak">© OpenStreetMap katkıcıları · Overture Maps</div></div>`;
    this.k.append(e);
    const c = (this.c = e.querySelector('canvas')),
      sel = e.querySelector('select'),
      ara = e.querySelector('input');
    sel.value = o.bolge;
    this.liste('');
    e.querySelector('.kapat').onclick = () => o.ui.haritaKapat();
    const [a, b] = e.querySelectorAll('.yakinlik button');
    a.onclick = () => this.yak(1.5);
    b.onclick = () => this.yak(1 / 1.5);
    sel.onchange = () => {
      this.liste('');
      ara.value = '';
      const yer = YERLER.find(y => y.bolge === sel.value);
      if (sel.value !== o.bolge) this.uzakSec(yer, sel.value);
      else this.ciz();
    };
    let zt;
    ara.oninput = () => {
      clearTimeout(zt);
      zt = setTimeout(() => this.liste(ara.value), 140);
    };
    this.g.x = o.oy.x;
    this.g.z = o.oy.z;
    if (this.g.o < 0.06) this.g.o = 0.2;
    const P = new Map();
    let hr = 0,
      u0 = 0;
    c.onpointerdown = q => {
      c.setPointerCapture(q.pointerId);
      P.set(q.pointerId, [q.offsetX, q.offsetY]);
      hr = 0;
      u0 = 0;
    };
    c.onpointermove = q => {
      const p = P.get(q.pointerId);
      if (!p) return;
      const dx = q.offsetX - p[0],
        dy = q.offsetY - p[1];
      p[0] = q.offsetX;
      p[1] = q.offsetY;
      if (P.size === 1) {
        hr += Math.abs(dx) + Math.abs(dy);
        this.g.x -= dx / this.g.o;
        this.g.z -= dy / this.g.o;
        if (hr > 5) this.kapatSec();
      } else {
        const [m, n] = [...P.values()],
          u = Math.hypot(m[0] - n[0], m[1] - n[1]);
        if (u0) this.yak(u / u0, (m[0] + n[0]) / 2, (m[1] + n[1]) / 2);
        u0 = u;
        hr = 99;
      }
      this.ciz();
    };
    c.onpointerup = q => {
      P.delete(q.pointerId);
      if (hr < 7) this.tikla(q.offsetX, q.offsetY);
    };
    c.onpointercancel = q => P.delete(q.pointerId);
    c.onwheel = q => {
      q.preventDefault();
      this.yak(q.deltaY < 0 ? 1.22 : 1 / 1.22, q.offsetX, q.offsetY);
    };
    this.ro = new ResizeObserver(() => this.ciz());
    this.ro.observe(c);
    this.ciz();
  }
  kapat() {
    this.ro?.disconnect();
    this.e?.remove();
    this.e = null;
  }
  yak(k, x, y) {
    const c = this.c,
      g = this.g,
      w = c.clientWidth,
      h = c.clientHeight;
    x ??= w / 2;
    y ??= h / 2;
    const X = g.x + (x - w / 2) / g.o,
      Z = g.z + (y - h / 2) / g.o;
    g.o = Math.min(3.2, Math.max(0.018, g.o * k));
    g.x = X - (x - w / 2) / g.o;
    g.z = Z - (y - h / 2) / g.o;
    this.kapatSec();
    this.ciz();
  }
  liste(q) {
    const o = this.o,
      d = this.e.querySelector('.yerler'),
      b = this.e.querySelector('select').value,
      k = s => s.toLocaleLowerCase('tr');
    d.textContent = '';
    const ek = (ad, f, alt) => {
      const t = document.createElement('button');
      t.textContent = ad;
      if (alt) {
        const s = document.createElement('small');
        s.style.cssText = 'opacity:.65;margin-left:6px';
        s.textContent = alt;
        t.append(s);
      }
      t.onclick = f;
      d.append(t);
    };
    const bas = s => {
      const h = document.createElement('h3');
      h.textContent = s;
      d.append(h);
    };
    q = k(q.trim());
    if (q) {
      const Y = YERLER.filter(y => k(y.ad).includes(q));
      if (Y.length) {
        bas('Yerler');
        Y.slice(0, 12).forEach(y => ek(y.ad, () => this.git(y)));
      }
      const B = o.d.B,
        O = B.yer.ozel.filter(e => e[1] && k(e[1]).includes(q)).slice(0, 14);
      if (O.length) {
        bas('Bölgedeki yapılar');
        O.forEach(e => ek(e[1], () => this.odak(e[2], e[3], e[1])));
      }
      const S = [];
      B.y.m.adlar.forEach((a, i) => {
        if (S.length < 16 && a && k(a).includes(q)) S.push([a, i]);
      });
      if (S.length) {
        bas('Cadde ve sokaklar');
        S.forEach(([a, i]) =>
          ek(a, () => {
            const e = B.y.ad.indexOf(i);
            if (e >= 0) {
              const p = B.konum(e, B.uz[e] / 2, {});
              this.odak(p.x, p.z, a);
            }
          })
        );
      }
      if (!d.childElementCount) {
        const p = document.createElement('p');
        p.style.padding = '8px';
        p.textContent = 'Bu bölgede eşleşen yer yok. Başka bir bölge seçip tekrar ara.';
        d.append(p);
      }
      return;
    }
    const L = b === o.bolge ? YERLER : YERLER.filter(y => y.bolge === b);
    let g = '';
    for (const y of [...L].sort((m, n) => (n.bolge === b) - (m.bolge === b))) {
      if (y.grup !== g) bas((g = y.grup));
      ek(y.ad, () => this.git(y));
    }
  }
  git(y) {
    if (y.bolge !== this.o.bolge) return this.uzakSec(y, y.bolge);
    const [x, z] = this.o.yerXZ(y);
    this.odak(x, z, y.ad, y);
  }
  odak(x, z, ad, y) {
    this.g.x = x;
    this.g.z = z;
    this.g.o = Math.max(this.g.o, 0.32);
    this.ciz();
    this.secKutu(x, z, ad, y);
  }
  uzakSec(y, b) {
    this.kapatSec();
    const s = (this.sk = document.createElement('div'));
    s.className = 'secim';
    s.style.cssText = 'left:50%;top:40%;transform:translate(-50%,-50%)';
    const ad = y ? y.ad : BOLGELER.find(q => q[0] === b)[1];
    s.innerHTML = '<b></b><small>Bu yer haritanın başka bir bölgesinde.</small>';
    s.firstChild.textContent = ad;
    const t = document.createElement('button');
    t.className = 'dg';
    t.textContent = this.bas ? 'Burada başla' : 'Buraya git';
    t.onclick = () => this.o.isinla(b, y);
    s.append(t);
    this.c.parentNode.append(s);
    t.focus();
  }
  kapatSec() {
    this.sk?.remove();
    this.sk = null;
    this.sec = null;
  }
  tikla(px, py) {
    const g = this.g,
      c = this.c,
      X = g.x + (px - c.clientWidth / 2) / g.o,
      Z = g.z + (py - c.clientHeight / 2) / g.o;
    for (const y of YERLER)
      if (y.bolge === this.o.bolge) {
        const [a, b] = this.o.yerXZ(y);
        if (Math.hypot(a - X, b - Z) * g.o < 13) return this.secKutu(a, b, y.ad, y);
      }
    if (!this.o.d.B.icinde(X, Z, 40)) return this.kapatSec();
    const e = this.o.d.B.yakin(X, Z, 90, q => this.o.d.B.y.s[q] < 13);
    this.secKutu(X, Z, (e && this.o.d.B.yolAdi(e.e)) || 'Seçilen nokta');
    this.ciz();
  }
  secKutu(X, Z, ad, y) {
    this.kapatSec();
    this.sec = [X, Z];
    const c = this.c,
      [px, py] = ekran(this.g, c.clientWidth, c.clientHeight, X, Z),
      s = (this.sk = document.createElement('div'));
    s.className = 'secim';
    s.innerHTML = '<b></b>';
    s.firstChild.textContent = ad;
    const ek = (a, f, i) => {
      const t = document.createElement('button');
      t.className = 'dg' + (i ? ' ikincil' : '');
      t.textContent = a;
      t.onclick = f;
      s.append(t);
      return t;
    };
    const t = ek(this.bas ? 'Burada başla' : 'Buraya ışınlan', () => this.o.isinla(this.o.bolge, y || { m: [X, Z], ad }));
    if (!this.bas)
      ek(
        'Rota çiz',
        () => {
          this.o.rotaKur(X, Z, ad);
          this.o.ui.haritaKapat();
        },
        1
      );
    c.parentNode.append(s);
    s.style.left = Math.max(8, Math.min(c.clientWidth - s.offsetWidth - 8, px + 14)) + 'px';
    s.style.top = Math.max(8, Math.min(c.clientHeight - s.offsetHeight - 8, py - 20)) + 'px';
    this.ciz();
    if (!this.o.girdi.dok) t.focus();
  }
  ciz() {
    if (this._r) return;
    this._r = requestAnimationFrame(() => {
      this._r = 0;
      if (!this.e) return;
      const c = this.c,
        w = c.clientWidth,
        h = c.clientHeight,
        D = Math.min(2, devicePixelRatio || 1),
        o = this.o,
        g = this.g;
      if (!w) return;
      if (c.width !== ((w * D) | 0) || c.height !== ((h * D) | 0)) {
        c.width = (w * D) | 0;
        c.height = (h * D) | 0;
      }
      const x = c.getContext('2d');
      x.setTransform(D, 0, 0, D, 0, 0);
      ciz(o.d.B, o.zeminR, x, w, h, g);
      this.yazilar(x, w, h);
      if (o.rota) {
        x.strokeStyle = '#2bb3a8';
        x.lineWidth = 5;
        x.lineJoin = 'round';
        x.beginPath();
        o.rota.p.forEach(([a, b], i) => {
          const [u, v] = ekran(g, w, h, a, b);
          i ? x.lineTo(u, v) : x.moveTo(u, v);
        });
        x.stroke();
      }
      if (!this.bas) ok(x, ...ekran(g, w, h, o.oy.x, o.oy.z), Math.PI - o.oy.yonu, 11);
      if (this.sec) {
        const [u, v] = ekran(g, w, h, ...this.sec);
        x.fillStyle = '#d8372a';
        x.strokeStyle = '#fff';
        x.lineWidth = 2.5;
        x.beginPath();
        x.arc(u, v, 8, 0, 7);
        x.fill();
        x.stroke();
      }
    });
  }
  yazilar(x, w, h) {
    const o = this.o,
      g = this.g,
      B = o.d.B,
      K = [];
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const yaz = (s, u, v, f, r, d) => {
      x.font = f;
      const q = x.measureText(s).width / 2 + 4;
      for (const k of K) if (Math.abs(k[0] - u) < k[2] + q && Math.abs(k[1] - v) < 15) return false;
      K.push([u, v, q]);
      x.lineWidth = 3.5;
      x.strokeStyle = 'rgba(9,22,26,.88)';
      x.strokeText(s, u, v);
      x.fillStyle = r;
      x.fillText(s, u, v);
      if (d) {
        x.fillStyle = d;
        x.strokeStyle = '#0b1a1e';
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(u, v + 14, 4.5, 0, 7);
        x.fill();
        x.stroke();
      }
      return true;
    };
    for (const y of YERLER)
      if (y.bolge === o.bolge && y.grup !== 'Mahalleler') {
        const [u, v] = ekran(g, w, h, ...o.yerXZ(y));
        if (u > -50 && v > -20 && u < w + 50 && v < h + 20) yaz(y.ad, u, v - 14, '700 17px "Barlow Condensed"', '#fff', '#f5b81c');
      }
    if (g.o > 0.1)
      for (const y of YERLER)
        if (y.bolge === o.bolge && y.grup === 'Mahalleler') {
          const [u, v] = ekran(g, w, h, ...o.yerXZ(y));
          yaz(y.ad.replace(' Mahallesi', '').toLocaleUpperCase('tr'), u, v, '500 16px "Barlow Condensed"', '#cfe5e0');
        }
    if (g.o > 0.22)
      for (const e of B.yer.ozel) {
        if (!e[1]) continue;
        const [u, v] = ekran(g, w, h, e[2], e[3]);
        if (u > 0 && v > 0 && u < w && v < h) yaz(e[1], u, v, '500 14px "Barlow Condensed"', e[0] === 5 ? '#a9d8c9' : '#e6d3a8');
      }
    if (g.o > 0.5) {
      const r = w / 2 / g.o,
        r2 = h / 2 / g.o,
        S = new Set();
      for (let j = Math.floor((g.z - r2 - B.z0) / 64); j <= (g.z + r2 - B.z0) / 64; j++)
        for (let i = Math.floor((g.x - r - B.x0) / 64); i <= (g.x + r - B.x0) / 64; i++)
          for (const e of B.ig.get(j * B.gx + i) || []) {
            const a = B.yolAdi(e);
            if (!a || S.has(a) || B.uz[e] < 34) continue;
            const p = B.konum(e, B.uz[e] / 2, {}),
              [u, v] = ekran(g, w, h, p.x, p.z);
            if (u < 20 || v < 10 || u > w - 20 || v > h - 10) continue;
            if (yaz(a, u, v, '500 13px "Barlow Condensed"', '#f3efe4')) S.add(a);
          }
    }
  }
}
export function ok(x, u, v, a, r, renk = '#2bb3a8') {
  x.save();
  x.translate(u, v);
  x.rotate(a);
  x.fillStyle = renk;
  x.strokeStyle = '#fff';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(0, -r);
  x.lineTo(r * 0.72, r * 0.8);
  x.lineTo(0, r * 0.4);
  x.lineTo(-r * 0.72, r * 0.8);
  x.closePath();
  x.fill();
  x.stroke();
  x.restore();
}
export function mini(o, c) {
  const D = Math.min(2, devicePixelRatio || 1),
    w = 216,
    h = 150;
  if (c.width !== w * D) {
    c.width = w * D;
    c.height = h * D;
  }
  const x = c.getContext('2d'),
    P = o.oy,
    v = P.hizi;
  x.setTransform(D, 0, 0, D, 0, 0);
  const a = Math.PI + P.ky,
    g = { x: P.x + Math.sin(P.ky) * 22, z: P.z + Math.cos(P.ky) * 22, o: Math.max(0.42, 0.95 - v * 0.018), a };
  ciz(o.d.B, o.zeminR, x, w, h, g, true);
  if (o.rota) {
    x.strokeStyle = '#2bb3a8';
    x.lineWidth = 4.5;
    x.lineJoin = 'round';
    x.beginPath();
    o.rota.p.forEach(([X, Z], i) => {
      const [u, q] = ekran(g, w, h, X, Z);
      i ? x.lineTo(u, q) : x.moveTo(u, q);
    });
    x.stroke();
  }
  const nk = (X, Z, r, b, kn) => {
    let [u, q] = ekran(g, w, h, X, Z);
    const d = u < 6 || q < 6 || u > w - 6 || q > h - 6;
    if (d && !kn) return;
    u = Math.max(7, Math.min(w - 7, u));
    q = Math.max(7, Math.min(h - 7, q));
    x.fillStyle = r;
    x.strokeStyle = '#0b1a1e';
    x.lineWidth = 1.5;
    x.beginPath();
    x.arc(u, q, b, 0, 7);
    x.fill();
    x.stroke();
  };
  for (const y of YERLER) if (y.bolge === o.bolge && y.grup !== 'Mahalleler') nk(...o.yerXZ(y), '#f5b81c', 3.5);
  for (const e of o.polis.l) nk(e.t.x, e.t.z, Date.now() % 600 < 300 ? '#ff3b2f' : '#3b7bff', 4.5, 1);
  for (const q of o.isaret || []) nk(q[0], q[1], q[2] || '#fff', 5, 1);
  ok(x, ...ekran(g, w, h, P.x, P.z), a + Math.PI - P.yonu, 8);
  x.fillStyle = '#fff';
  x.font = '700 13px "Barlow Condensed"';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const kx = Math.sin(a),
    ky = -Math.cos(a),
    t = Math.min((w / 2 - 9) / Math.max(0.01, Math.abs(kx)), (h / 2 - 9) / Math.max(0.01, Math.abs(ky)));
  x.strokeStyle = 'rgba(9,22,26,.9)';
  x.lineWidth = 3;
  x.strokeText('K', w / 2 + kx * t, h / 2 + ky * t);
  x.fillText('K', w / 2 + kx * t, h / 2 + ky * t);
}
export { enboy };
