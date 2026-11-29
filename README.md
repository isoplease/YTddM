# YTddM – YouTube ⇄ YouTube Music

YouTube ile YouTube Music arasında tek tıkla geçiş yapan Chrome eklentisi (Manifest V3).

| Nerede | Ne yapar |
|---|---|
| **youtube.com**: oynatıcıya sağ tık | Menünün en üstünde **"YouTube Music'te aç"** satırı ve altında kısaltılmış link. Tıklayınca aynı sekmede açılır. Ctrl/Shift+tık veya orta tık yeni sekmede açar. Kaldığın saniyeden devam eder. |
| **music.youtube.com**: sayfaya sağ tık (Chrome menüsü) | **"YouTube'da aç — youtube.com/watch?v=..."** satırı. Çalan şarkıyı, kaldığın saniyeden, aynı sekmede YouTube'da açar. |
| **music.youtube.com**: bir şarkı bağlantısına sağ tık | **"Bağlantıyı YouTube'da aç"** satırı, yeni sekmede açar. |

## Kurulum (geliştirici modu)
1. `chrome://extensions` sayfasını aç ve sağ üstten **Geliştirici modu**nu aç.
2. **Paketlenmemiş öğe yükle** butonuna bas ve bu klasörü seç.
3. Kodda değişiklik yaptıktan sonra eklenti kartındaki ↻ (yenile) butonuna bas ve YouTube sekmesini yenile.

## Proje yapısı
```
manifest.json                     → izinler, hangi dosyanın nerede yükleneceği
src/shared/config.js              → AYARLAR: metinler, link uzunluğu, özellik aç/kapa
src/shared/url.js                 → URL çevirme/kısaltma (saf fonksiyonlar)
src/shared/features.js            → özellik kayıt sistemi (her özellik izole try/catch)
src/content/youtube/player-menu.js→ YouTube sağ tık menüsüne satır ekleme altyapısı (YouTube DOM bilgisi SADECE burada)
src/content/youtube/features/     → YouTube sayfasındaki özellikler (her biri ayrı dosya)
src/content/youtube/main.js       → YouTube tarafı giriş noktası (en son yüklenir)
src/content/youtube/youtube.css   → sadece .ytddm-* sınıfları
src/background/service-worker.js  → Chrome'un kendi menüsü (YTM tarafı) için çekirdek
src/background/features/          → background özellikleri
tests/run-tests.js                → node tests/run-tests.js
```

## Sık yapılan değişiklikler
- **Link uzunluğu / "..."**: `config.js` içinde `urlMaxLength`, `ellipsis`
- **Satır metinleri**: `config.js` içinde `labels`
- **Saniyeyi taşımasın**: `config.js` içinde `keepTime: false`
- **Bir özelliği kapat**: `config.js` içinde `features['isim'] = false` (diğerleri etkilenmez)

## Yeni özellik eklemek
**YouTube sağ tık menüsüne yeni satır:**
1. `src/content/youtube/features/yeni-ozellik.js` dosyasını oluştur (`open-in-ytm.js`'yi şablon al), `registerFeature('yeni-ozellik', ...)` içinde `playerMenu.addItem({ id, order, icon, render, onActivate })` çağır. `order` küçük olan yukarıda durur.
2. `manifest.json` içinde content_scripts `js` listesine, `main.js`'ten **önce** ekle.
3. `config.js` içinde `features` altına `'yeni-ozellik': true` ekle.

**Chrome menüsüne / background'a yeni özellik:**
1. `src/background/features/yeni.js` dosyasını oluştur (`ytm-to-youtube.js`'yi şablon al), `context.use(isim, { setupMenus, onMenuClick, onTabChange })`.
2. `service-worker.js` içindeki `importScripts` listesine ekle.

## Notlar
- YouTube tarafı oynatıcının kendi API'sini (`getVideoData`, `getCurrentTime`) kullanmak için **MAIN world**'de çalışır. YouTube Trusted Types kullandığından kodda `innerHTML` kullanılmaz.
- Reklam oynarken saniye taşınmaz (0'dan başlar), video ID'si yine doğru alınır.
- YouTube arayüzü değişip satır görünmezse ilk bakılacak yer `player-menu.js` içindeki `SELECTORS`.
- Chrome menü başlıkları aktif sekmeye göre güncellenir. Chrome menüleri sekme başına değil global olduğundan, nadiren bir an eski link görünebilir. Tıklama her zaman o an çalan şarkıyı açar.
