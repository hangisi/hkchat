/* İstanbul namaz vakitleri: güneşin konumundan hesaplanır, Diyanet'in kullandığı açı ve temkin payları eklenir.
   İnternet gerektirmez. Sonuç yaklaşık olduğu için ekranda Diyanet'in resmî sayfasına bağlantı verilir. */
window.VAKIT = (() => {
  const EN = 41.0082, BOY = 28.9784, SAAT = 3;
  const r = Math.PI / 180, mod = (a, b) => ((a % b) + b) % b;
  function gunes(jd) {
    const d = jd - 2451545, g = mod(357.529 + 0.98560028 * d, 360), q = mod(280.459 + 0.98564736 * d, 360);
    const L = mod(q + 1.915 * Math.sin(g * r) + 0.02 * Math.sin(2 * g * r), 360), e = 23.439 - 0.00000036 * d;
    const ra = mod(Math.atan2(Math.cos(e * r) * Math.sin(L * r), Math.cos(L * r)) / r / 15, 24);
    let ezd = q / 15 - ra; if (ezd > 12) ezd -= 24; if (ezd < -12) ezd += 24;
    return { egim: Math.asin(Math.sin(e * r) * Math.sin(L * r)) / r, ezd };
  }
  /* yıl, ay (1-12), gün → [imsak, güneş, öğle, ikindi, akşam, yatsı], gece yarısından dakika */
  function gun(y, a, g) {
    const jd0 = Date.UTC(y, a - 1, g) / 86400000 + 2440587.5;
    const ogle = t => { const s = gunes(jd0 + t / 24); return 12 + SAAT - BOY / 15 - s.ezd; };
    const aci = (derece, t, once) => {
      const e = gunes(jd0 + (t - SAAT) / 24).egim;
      const c = (-Math.sin(derece * r) - Math.sin(e * r) * Math.sin(EN * r)) / (Math.cos(e * r) * Math.cos(EN * r));
      const h = Math.acos(Math.max(-1, Math.min(1, c))) / r / 15;
      return ogle(t - SAAT) + (once ? -h : h);
    };
    const ikindi = t => { const e = gunes(jd0 + (t - SAAT) / 24).egim; return aci(-Math.atan(1 / (1 + Math.tan(Math.abs(EN - e) * r))) / r, t, false); };
    let v = [5, 6, 13, 16, 18, 20];
    for (let i = 0; i < 3; i++) v = [aci(18, v[0], true), aci(0.833, v[1], true), ogle(v[2] - SAAT), ikindi(v[3]), aci(0.833, v[4], false), aci(17, v[5], false)];
    const temkin = [0, -7, 5, 4, 7, 0];
    return v.map((x, i) => Math.round(x * 60 + temkin[i]));
  }
  return { gun, adlar: ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'], yaz: m => String(Math.floor(mod(m, 1440) / 60)).padStart(2, '0') + ':' + String(mod(m, 60)).padStart(2, '0') };
})();
