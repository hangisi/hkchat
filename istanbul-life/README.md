# ISTANBUL LIFE

Tarayıcıda çalışan, Türkçe, üç boyutlu açık dünya İstanbul yaşam ve sürüş oyunu. Merkezi Sultanbeyli. Yollar, bina tabanları, yükseklikler, arazi ve dükkân adları gerçek harita verisinden gelir.

**Çalıştırma:** klasörü herhangi bir web sunucusuyla aç (`python3 -m http.server` yeterli), `istanbul-life/` adresine gir. Derleme adımı ve sunucu tarafı yoktur.

## Motor seçimi

İlk öneri Unreal Engine 5'ti. UE5 bu geliştirme ortamında kurulamıyor (Epic hesabı, ekran kartı ve 100 GB üstü disk ister) ve çıktısı telefonda bağlantıya basınca açılmıyor. Bu yüzden **Three.js r188 + WebGL 2** kullanıldı. Nanite, Lumen ve ışın izleme yoktur; yerlerine karo akışı, ayrıntı düzeyleri, ekran alanı ortam gölgesi, ortam yansıması ve gece ışık havuzları vardır.

## Mimari

| Katman | Dosyalar | Görev |
| --- | --- | --- |
| Veri üretimi | `araclar/1_indir.py` … `6_doku.py` | Overture/OSM ve yükseklik verisini sıkıştırılmış `.ilb` paketlerine çevirir, insan ve doku üretir |
| Dünya | `js/veri.js`, `kur.js` (işçi), `dunya.js`, `malzeme.js`, `bitki.js`, `esya.js` | 512 m karolar halinde yükleme, bina/yol/dükkân geometrisi, cephe gölgelendiricisi |
| Görüntü | `gokyuzu.js`, `post.js` | Gün döngüsü, hava, gölge, SSAO, parlama, 85 mm alan derinliği, renk |
| Oynanış | `oyuncu.js`, `fizik.js`, `filo.js`, `ucak.js`, `trafik.js`, `yaya.js`, `polis.js` | Karakter, araç ve lastik fiziği, trafik kuralları, yayalar, takip |
| Mekân | `ic.js`, `odalar.js`, `mekan.js` | İç mekânlar; stadyum, şantiye, havalimanı, askerî bölge, tren |
| Yaşam | `ekonomi.js`, `ses.js`, `arayuz.js`, `harita.js`, `girdi.js` | Para, iş, ev, araç, kayıt; ses sentezi; menüler, harita, dokunmatik |
| Giriş | `ana.js` | Döngü, bölgeler, kalite düzeyleri |

Bölgeler (`data/`): `anadolu` (Sultanbeyli, Pendik, Kartal, Maltepe, Sabiha Gökçen), `tarihi` (Sultanahmet, Galata, Taksim, Beşiktaş), `kadikoy`, `rams`, `istair`, `ataturk`, `istpark`.

## Aşamalar

1. Sultanbeyli merkezinin gerçek veriyle 3D kurulumu: **oynanabilir**
2. Karakter ve kamera: **oynanabilir**
3. Araç sürüşü, binme ve inme: **oynanabilir** (kapı açılma animasyonu yok)
4. Trafik ve yayalar: **oynanabilir**
5. Dükkânlara girme ve etkileşim: **oynanabilir**
6. Ekonomi ve yaşam: **oynanabilir** (kurye, taksi, otobüs, şantiye işleri)
7. Hava, ışık ve grafik: **oynanabilir**, gerçek ekran kartlarında ince ayar gerekiyor
8. Haritayı genişletme: yedi bölge var; bölgeler arası kesintisiz sürüş yok
9. Optimizasyon ve yayın: başladı, cihaz testleri bekliyor

## Gerçek olan, tasarlanmış olan, eksik olan

- **Gerçek veri:** yol ağı, bina tabanı ve yüksekliği, arazi, dükkân ve kurum adları, duraklar, istasyonlar, havalimanı pistleri.
- **Fotoğraftan kurulmuş:** Atlaspark AVM, Plato AVM ve Sultanbeyli Belediyesi (`js/atlaspark.js`, `js/merkez.js`; ortak araçlar `js/cephe.js`). Cepheler kullanıcının fotoğraflarına ve haritadaki taban izine göre ölçülmüştür; fotoğrafta görünmeyen yüzler, çatılar ve iç mekânlar tasarımdır.
- **Tasarlanmış:** diğer bina cepheleri, iç mekân planları, insanlar, araç modelleri. Hiçbiri fotoğraftan birebir kopya değildir. Resmî arma, kulüp ve marka logosu kullanılmaz; yalnız yazılı tabela vardır. Futbolcular gerçek kişilere benzetilmemiştir.
- **Eksik:** metrobüs, bölgeler arası kesintisiz yol, ateşli silah, araç kapısı açılması, çok oyunculu mod.

## Testler

```
node --test test/fizik.test.mjs      # araç fiziği
node test/tarayici.cjs               # oyun kuralları, gerçek tarayıcıda (playwright gerekir)
```

Bölüm seçilebilir: `node test/tarayici.cjs harita|yasam|arac|hava`.

## Paketleme

Bazı barındırıcılar `.ilb` ve `.glb` dosyalarını ziyaretçiye vermez. `python3 araclar/paket.py <boş klasör>` bu dosyaları `.json` içine alır ve doğrudan yüklenebilecek bir kopya çıkarır. Paket `KOK=<klasör> node test/tarayici.cjs` ile sınanır.

## Veriyi yeniden üretme

`araclar/hepsi.sh <bölge> <ham klasör>`; Python 3, `numpy`, `scipy`, `Pillow`, `pyarrow`, `requests` ister.

## Kaynak ve lisanslar

- Harita: © OpenStreetMap katkıcıları (ODbL 1.0); Overture Maps Foundation (binalar ODbL, yerler CDLA-Permissive 2.0)
- Yükseklik: AWS Terrain Tiles (kaynaklar: SRTM, EU-DEM ve diğerleri)
- İnsan modelleri: MakeHuman/MPFB ve topluluk paketleri (CC0 1.0)
- Mobilya ve bazı dokular: `fitout-assets` (CC0 1.0); arazi dokularının bir kısmı `aframe-enviropacks` içindeki Poly Haven dokuları (CC0)
- Three.js (MIT), `vendor/three/LICENSE`; Barlow yazı tipi (OFL 1.1), `assets/yazi/`
