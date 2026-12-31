// Ses: tamamı WebAudio ile üretilir (motor, lastik, korna, siren, yağmur, şehir uğultusu, adım, pervane). Türkçe konuşma tarayıcının tr-TR sesiyle.
import { U } from './malzeme.js';
const S = (x, a, b) => (x < a ? a : x > b ? b : x);
export class Ses {
  constructor(ayar) {
    this.a = ayar;
    this.c = null;
    this.konus_ = 0;
  }
  baslat() {
    if (this.c) {
      this.c.resume?.();
      return;
    }
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    const c = (this.c = new A());
    const cmp = c.createDynamicsCompressor();
    cmp.connect(c.destination);
    this.ana = c.createGain();
    this.ana.connect(cmp);
    this.sesDuzey();
    const n = c.sampleRate * 2,
      b = (this.gur = c.createBuffer(1, n, c.sampleRate)),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const kb = (this.kahve = c.createBuffer(1, n * 2, c.sampleRate)),
      e = kb.getChannelData(0);
    let y = 0;
    for (let i = 0; i < n * 2; i++) {
      y = (y + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      e[i] = y * 3.5;
    }
    const dongu = (buf, tur, fr, q = 0.7) => {
      const s = c.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      const f = c.createBiquadFilter();
      f.type = tur;
      f.frequency.value = fr;
      f.Q.value = q;
      const g = c.createGain();
      g.gain.value = 0;
      s.connect(f).connect(g).connect(this.ana);
      s.start();
      return { s, f, g };
    };
    this.sehir = dongu(kb, 'lowpass', 520);
    this.yag = dongu(b, 'highpass', 1400);
    this.yagA = dongu(b, 'lowpass', 700);
    this.ruz = dongu(kb, 'bandpass', 420, 0.8);
    this.lastik = dongu(b, 'bandpass', 950, 2.4);
    this.yolS = dongu(kb, 'lowpass', 340);
    this.kala = dongu(kb, 'bandpass', 620, 0.9);
    this.jet = dongu(b, 'bandpass', 900, 0.6);
    // oyuncu motoru
    const m = (this.mo = { g: c.createGain(), f: c.createBiquadFilter(), o: [] });
    m.g.gain.value = 0;
    m.f.type = 'lowpass';
    m.f.Q.value = 1.1;
    const dl = c.createWaveShaper(),
      eg = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = i / 128 - 1;
      eg[i] = Math.tanh(x * 2.6);
    }
    dl.curve = eg;
    for (const [t, k, v] of [
      ['sawtooth', 1, 0.5],
      ['square', 0.5, 0.35],
      ['sawtooth', 2.01, 0.16],
      ['triangle', 0.25, 0.4]
    ]) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = t;
      g.gain.value = v;
      o.connect(g).connect(m.f);
      o.start();
      m.o.push([o, k]);
    }
    m.f.connect(dl).connect(m.g).connect(this.ana);
    this.pv = { g: c.createGain(), l: c.createOscillator(), lg: c.createGain(), t: c.createGain() };
    {
      const s = c.createBufferSource();
      s.buffer = kb;
      s.loop = true;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      this.pv.l.type = 'sine';
      this.pv.l.frequency.value = 13;
      this.pv.lg.gain.value = 0.5;
      this.pv.t.gain.value = 0.5;
      this.pv.l.connect(this.pv.lg).connect(this.pv.t.gain);
      s.connect(f).connect(this.pv.t).connect(this.pv.g).connect(this.ana);
      this.pv.g.gain.value = 0;
      s.start();
      this.pv.l.start();
    }
    // yakın araçlar ve siren için konumlu kaynaklar
    this.kay = Array.from({ length: 5 }, () => {
      const p = this.pan(3),
        o = c.createOscillator(),
        f = c.createBiquadFilter(),
        g = c.createGain(),
        s = c.createBufferSource(),
        sg = c.createGain();
      o.type = 'sawtooth';
      f.type = 'lowpass';
      f.frequency.value = 420;
      s.buffer = kb;
      s.loop = true;
      g.gain.value = 0;
      sg.gain.value = 0.8;
      o.connect(f);
      s.connect(sg).connect(f);
      f.connect(g).connect(p).connect(this.ana);
      o.start();
      s.start();
      return { p, o, g, f };
    });
    this.sir = (() => {
      const p = this.pan(9),
        o = c.createOscillator(),
        g = c.createGain(),
        l = c.createOscillator(),
        lg = c.createGain();
      o.type = 'square';
      o.frequency.value = 900;
      l.type = 'triangle';
      l.frequency.value = 0.33;
      lg.gain.value = 380;
      l.connect(lg).connect(o.frequency);
      g.gain.value = 0;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1900;
      o.connect(f).connect(g).connect(p).connect(this.ana);
      o.start();
      l.start();
      return { p, g, l };
    })();
  }
  sesDuzey() {
    if (this.ana) this.ana.gain.value = (this.a.ses ?? 0.8) * 0.9;
  }
  pan(ref) {
    const p = this.c.createPanner();
    p.panningModel = 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = ref;
    p.rolloffFactor = 1.5;
    return p;
  }
  yer(p, x, y, z) {
    if (p.positionX) {
      const t = this.c.currentTime;
      p.positionX.setTargetAtTime(x, t, 0.03);
      p.positionY.setTargetAtTime(y, t, 0.03);
      p.positionZ.setTargetAtTime(z, t, 0.03);
    } else p.setPosition(x, y, z);
  }
  h(g, v, t = 0.08) {
    g.setTargetAtTime(v, this.c.currentTime, t);
  }
  guncelle(dt, o) {
    const c = this.c;
    if (!c || c.state !== 'running') return;
    const K = o.kam,
      l = c.listener,
      m = K.matrixWorld.elements;
    if (l.positionX) {
      const t = c.currentTime;
      l.positionX.setTargetAtTime(K.position.x, t, 0.02);
      l.positionY.setTargetAtTime(K.position.y, t, 0.02);
      l.positionZ.setTargetAtTime(K.position.z, t, 0.02);
      l.forwardX.setTargetAtTime(-m[8], t, 0.02);
      l.forwardY.setTargetAtTime(-m[9], t, 0.02);
      l.forwardZ.setTargetAtTime(-m[10], t, 0.02);
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    } else {
      l.setPosition(K.position.x, K.position.y, K.position.z);
      l.setOrientation(-m[8], -m[9], -m[10], 0, 1, 0);
    }
    const P = o.oy,
      a = P.arac,
      ic = o.icte,
      kap = ic ? 0.18 : a && P.kam === 2 ? 0.4 : 1,
      saat = U.uSaat.value,
      gn = 0.35 + 0.65 * S(Math.min((saat - 5.5) / 2, (24 - saat) / 3), 0, 1);
    const yuk = o.d.B && !ic ? S(1 - (P.y - o.d.B.h(P.x, P.z)) / 250, 0.1, 1) : 1;
    this.h(this.sehir.g.gain, 0.42 * gn * kap * yuk * (o.kalabalik ?? 1), 0.5);
    this.h(this.yag.g.gain, U.uYagmur.value * 0.11 * kap, 0.4);
    this.h(this.yagA.g.gain, U.uYagmur.value * (ic || (a && P.kam === 2) ? 0.3 : 0.12), 0.4);
    this.h(this.kala.g.gain, ic ? (o.ic?.ugultu ?? 0.25) : 0, 0.4);
    const hz = a ? Math.abs(a.hiz) : 0;
    this.h(this.ruz.g.gain, S(U.uRuz.value * 0.13 * kap + hz * hz * 0.00022 + (a?.hava ? 0.12 : 0), 0, 0.5), 0.3);
    this.ruz.f.frequency.value = 300 + hz * 12;
    if (a && !a.hava && P.F) {
      const F = P.F,
        d = F.devir,
        gaz = o.girdi.v.gaz,
        kg = a.m.kutle > 5000,
        f0 = (d / 60) * (kg ? 1.5 : a.m.moto ? 1 : 2);
      for (const [q, k] of this.mo.o) q.frequency.setTargetAtTime(f0 * k, c.currentTime, 0.03);
      this.mo.f.frequency.setTargetAtTime((260 + d * 0.16 + gaz * 900) * (P.kam === 2 ? 0.6 : 1), c.currentTime, 0.05);
      this.h(this.mo.g.gain, F.motor && a.yakit > 0 ? 0.05 + gaz * 0.1 + (d / 6500) * 0.05 : 0, 0.05);
      this.h(this.lastik.g.gain, F.kay * 0.22, 0.05);
      this.lastik.f.frequency.value = 800 + F.kay * 500;
      this.h(this.yolS.g.gain, S(hz / 30, 0, 1) * 0.4 * (F.yer ? 1 : 0), 0.1);
    } else {
      this.h(this.mo.g.gain, 0);
      this.h(this.lastik.g.gain, 0);
      this.h(this.yolS.g.gain, 0);
    }
    if (a?.hava) {
      this.h(this.pv.g.gain, a.tip === 'yolcu' ? 0 : a.rot * 0.9, 0.2);
      this.pv.l.frequency.value = a.heli ? 6 + a.rot * 9 : 30 + a.rot * 25 + a.gaz * 30;
      this.h(this.jet.g.gain, a.tip === 'yolcu' ? 0.05 + a.gaz * 0.22 : 0, 0.3);
      this.jet.f.frequency.value = 500 + a.gaz * 1300;
    } else {
      this.h(this.pv.g.gain, o.polis?.heli && !ic ? 0.25 : 0, 0.3);
      this.h(this.jet.g.gain, 0);
    }
    // yakın trafik
    if ((this._t = (this._t || 0) - dt) < 0) {
      this._t = 0.2;
      const L = (this._l ||= []);
      L.length = 0;
      if (!ic) for (const t of o.filo.l) if (t !== a && (t.mod === 'trafik' || t.mod === 'takip') && t.d < 70) L.push(t);
      L.sort((x, y) => x.d - y.d);
      this._ys = null;
      if (!ic) for (const t of o.filo.l) if (t.durum[3] > 0.5 && (!this._ys || t.d < this._ys.d)) this._ys = t;
    }
    this.kay.forEach((k, i) => {
      const t = this._l?.[i];
      if (t && !t.silindi) {
        this.yer(k.p, t.x, t.y + 0.5, t.z);
        const v = Math.abs(t.hiz),
          kg = t.m.kutle > 5000;
        k.o.frequency.setTargetAtTime((kg ? 34 : 48) + ((v * (kg ? 7 : 9)) % 70) + v * 1.6, c.currentTime, 0.1);
        k.f.frequency.value = 260 + v * 28;
        this.h(k.g.gain, (0.22 + v * 0.02) * (kg ? 1.5 : 1) * kap, 0.1);
      } else this.h(k.g.gain, 0, 0.1);
    });
    if (this._ys && !this._ys.silindi && this._ys.d < 260) {
      this.yer(this.sir.p, this._ys.x, this._ys.y + 1, this._ys.z);
      this.sir.l.frequency.value = this._ys.tip === 'ambulans' ? 1.4 : 0.33;
      this.h(this.sir.g.gain, 0.3 * kap, 0.1);
    } else this.h(this.sir.g.gain, 0, 0.2);
    if (Math.random() < dt * 0.05 * gn && !ic && o.trafik?.l.length) {
      const t = o.trafik.l[(Math.random() * o.trafik.l.length) | 0];
      if (t.u < 180) this.korna(t);
    }
  }
  darbe(sure, fr, g, tur = 'lowpass', p) {
    const c = this.c;
    if (!c || c.state !== 'running') return;
    const s = c.createBufferSource();
    s.buffer = this.gur;
    const f = c.createBiquadFilter();
    f.type = tur;
    f.frequency.value = fr;
    const k = c.createGain(),
      t = c.currentTime;
    k.gain.setValueAtTime(g, t);
    k.gain.exponentialRampToValueAtTime(0.0008, t + sure);
    s.connect(f)
      .connect(k)
      .connect(p || this.ana);
    s.start(t, Math.random());
    s.stop(t + sure + 0.02);
  }
  ton(fr, sure, g, tur = 'sine', son, ge = 0) {
    const c = this.c;
    if (!c || c.state !== 'running') return;
    const o = c.createOscillator(),
      k = c.createGain(),
      t = c.currentTime + ge;
    o.type = tur;
    o.frequency.setValueAtTime(fr, t);
    if (son) o.frequency.exponentialRampToValueAtTime(son, t + sure);
    k.gain.setValueAtTime(0, t);
    k.gain.linearRampToValueAtTime(g, t + 0.008);
    k.gain.exponentialRampToValueAtTime(0.0008, t + sure);
    o.connect(k).connect(this.ana);
    o.start(t);
    o.stop(t + sure + 0.02);
  }
  carpma(g) {
    this.darbe(0.35 + g * 0.3, 900 + g * 1600, 0.25 + g * 0.6);
    this.ton(95, 0.3, 0.3 * g + 0.1, 'sine', 38);
    if (g > 0.45) this.darbe(0.7, 4200, 0.22 * g, 'highpass');
  }
  vurus(g) {
    this.darbe(0.12, 700, 0.5 * g);
    this.ton(130, 0.1, 0.3 * g, 'sine', 60);
  }
  savur() {
    this.darbe(0.14, 1500, 0.08, 'bandpass');
  }
  kapi() {
    this.darbe(0.1, 420, 0.5);
    this.ton(90, 0.12, 0.25, 'sine', 55);
  }
  adim(v, tur) {
    this.darbe(0.07, tur === 2 || tur === 3 ? 500 : 1100, S(0.035 + v * 0.014, 0, 0.14));
  }
  tik() {
    this.ton(900, 0.05, 0.06);
  }
  para() {
    this.ton(880, 0.09, 0.1, 'triangle');
    this.ton(1320, 0.16, 0.1, 'triangle', 0, 0.07);
  }
  olumsuz() {
    this.ton(220, 0.2, 0.1, 'square', 150);
  }
  telsiz() {
    this.darbe(0.35, 1800, 0.1, 'bandpass');
    this.ton(1400, 0.07, 0.05, 'square');
  }
  bip() {
    this.ton(1250, 0.08, 0.1, 'square');
  }
  korna(t) {
    const c = this.c;
    if (!c || c.state !== 'running') return;
    const p = this.pan(5);
    this.yer(p, t.x, t.y + 1, t.z);
    p.connect(this.ana);
    const g = c.createGain(),
      n = c.currentTime,
      s = t === this.kendi ? 0.35 : 0.15 + Math.random() * 0.5,
      kg = t.m.kutle > 5000;
    g.gain.setValueAtTime(0, n);
    g.gain.linearRampToValueAtTime(0.16, n + 0.02);
    g.gain.setValueAtTime(0.16, n + s);
    g.gain.linearRampToValueAtTime(0, n + s + 0.05);
    g.connect(p);
    for (const f of kg ? [190, 235] : [410, 515]) {
      const o = c.createOscillator();
      o.type = 'square';
      o.frequency.value = f * (0.94 + (t.no % 7) * 0.02);
      o.connect(g);
      o.start(n);
      o.stop(n + s + 0.1);
    }
    setTimeout(() => p.disconnect(), 1500);
  }
  konus(k, s, d) {
    const g = window.speechSynthesis;
    if (!g || this.a.konusma === false || d > 11 || !this.c) return;
    const n = performance.now();
    if (n - this.konus_ < 3500 || g.speaking) return;
    this.konus_ = n;
    if (!this.tr) this.tr = g.getVoices().find(v => /^tr/i.test(v.lang));
    const u = new SpeechSynthesisUtterance(s);
    u.lang = 'tr-TR';
    if (this.tr) u.voice = this.tr;
    const kd = /kadin|teyze/.test(k.tip);
    u.pitch = (kd ? 1.35 : 0.8) + (k.ses || 0.5) * 0.3 - (k.tip === 'dede' ? 0.2 : 0);
    u.rate = 1.05;
    u.volume = S((this.a.ses ?? 0.8) * (1.1 - d / 12), 0.05, 1);
    try {
      g.speak(u);
    } catch {}
  }
  sus(v) {
    if (this.c) v ? this.c.suspend() : this.c.resume();
    if (v) window.speechSynthesis?.cancel();
  }
}
