// Girdi: klavye + fare, dokunmatik kumanda. Oyun tek bir durum nesnesinden okur.
const S = (x, a, b) => (x < a ? a : x > b ? b : x);
export class Girdi {
  constructor(tuval) {
    this.t = new Set();
    this.f = {};
    this.dx = this.dy = this.tek = 0;
    this.tv = tuval;
    this.dok = matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && innerWidth < 1100);
    this.v = { x: 0, y: 0, gaz: 0, fren: 0, dir: 0, el: 0, kos: 0, zip: 0, yuk: 0, alc: 0, yaw: 0, vur: 0 };
    this.acik = false;
    this.hass = 1;
    this.kilit = false;
    this.dirY = 0;
    addEventListener('keydown', e => {
      if (e.target.closest?.('input,select,textarea')) return;
      const k = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(k) && this.acik) e.preventDefault();
      if (e.repeat) return;
      this.t.add(k);
      this.f[k]?.(e);
      this.hepsi?.(k, e);
    });
    addEventListener('keyup', e => this.t.delete(e.code));
    addEventListener('blur', () => this.t.clear());
    document.addEventListener('pointerlockchange', () => {
      const o = this.kilit;
      this.kilit = document.pointerLockElement === tuval;
      if (o && !this.kilit) this.birakti?.();
    });
    let s = null;
    tuval.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      if (!this.acik) return;
      if (!this.kilit) {
        try {
          const p = tuval.requestPointerLock?.();
          p?.catch?.(() => {});
        } catch {}
        s = [e.clientX, e.clientY];
        if (!this.ilk) {
          this.ilk = 1;
          return;
        }
      }
      if (e.button === 0) this.f.fare0?.();
      if (e.button === 2) this.nis = true;
    });
    addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch') {
        s = null;
        if (e.button === 2) this.nis = false;
      }
    });
    tuval.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !this.acik) return;
      if (this.kilit) {
        this.dx += e.movementX;
        this.dy += e.movementY;
      } else if (s) {
        this.dx += e.clientX - s[0];
        this.dy += e.clientY - s[1];
        s = [e.clientX, e.clientY];
      }
    });
    tuval.addEventListener(
      'wheel',
      e => {
        if (this.acik) {
          this.tek += Math.sign(e.deltaY);
          e.preventDefault();
        }
      },
      { passive: false }
    );
    const P = new Map();
    tuval.addEventListener(
      'touchstart',
      e => {
        for (const q of e.changedTouches) P.set(q.identifier, [q.clientX, q.clientY]);
        if (this.acik) e.preventDefault();
      },
      { passive: false }
    );
    tuval.addEventListener(
      'touchmove',
      e => {
        for (const q of e.changedTouches) {
          const p = P.get(q.identifier);
          if (!p) continue;
          this.dx += (q.clientX - p[0]) * 2.2;
          this.dy += (q.clientY - p[1]) * 2.2;
          p[0] = q.clientX;
          p[1] = q.clientY;
        }
        e.preventDefault();
      },
      { passive: false }
    );
    const b = e => {
      for (const q of e.changedTouches) P.delete(q.identifier);
    };
    tuval.addEventListener('touchend', b);
    tuval.addEventListener('touchcancel', b);
    this.d = {}; // dokunmatik değerler
  }
  on(k, f) {
    for (const q of [].concat(k)) this.f[q] = f;
  }
  bas(k) {
    this.f[k]?.({});
  }
  oku(dt, hiz = 0) {
    const t = this.t,
      v = this.v,
      d = this.d,
      a = (...k) => (k.some(q => t.has(q)) ? 1 : 0);
    const sl = a('KeyA', 'ArrowLeft') - a('KeyD', 'ArrowRight');
    v.x = S(sl + (d.x || 0), -1, 1);
    v.y = S(a('KeyW', 'ArrowUp') - a('KeyS', 'ArrowDown') + (d.y || 0), -1, 1);
    v.gaz = Math.max(a('KeyW', 'ArrowUp'), d.gaz || 0);
    v.fren = Math.max(a('KeyS', 'ArrowDown'), d.fren || 0);
    v.el = a('Space') || d.el || 0;
    v.kos = a('ShiftLeft', 'ShiftRight') || d.kos || 0;
    v.zip = a('Space') || d.zip || 0;
    v.yuk = a('ShiftLeft', 'Space') || d.yuk || 0;
    v.alc = a('ControlLeft', 'KeyC') || d.alc || 0;
    v.yaw = a('KeyQ') - a('KeyE') + (d.yaw || 0);
    const hd = S(sl + (d.dir || 0), -1, 1);
    const h = hd === 0 ? 4.5 : 2.2 + 2 / (1 + Math.abs(hiz) * 0.08);
    this.dirY += S(hd - this.dirY, -dt * h * (Math.sign(hd) !== Math.sign(this.dirY) ? 2 : 1), dt * h * (Math.sign(hd) !== Math.sign(this.dirY) ? 2 : 1));
    v.dir = this.dirY;
    return v;
  }
  fare() {
    const r = [this.dx * this.hass, this.dy * this.hass, this.tek];
    this.dx = this.dy = this.tek = 0;
    return r;
  }
}
