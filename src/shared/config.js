/*
 * YTddM – ortak ayarlar.
 * Hem content script'lerde (YouTube sayfası, MAIN world) hem de background
 * service worker'da yüklenir. Değiştirmek istediğin metin / sınır / aç-kapa
 * ayarları burada; özellik kodlarına dokunman gerekmez.
 */
(function (root) {
  'use strict';
  const NS = (root.__YTDDM__ = root.__YTDDM__ || {});

  NS.config = Object.freeze({
    // Konsola ayrıntılı log basar. Geliştirirken true yap.
    debug: false,

    // Menüde gösterilen linkin en fazla kaç karakter olacağı. Fazlası "..." olur.
    urlMaxLength: 34,
    ellipsis: '...',

    // Özellik aç/kapa. Bir özelliği kapatmak için false yap; diğerleri etkilenmez.
    features: {
      'open-in-ytm': true,      // YouTube sağ tık menüsü → YouTube Music
      'ytm-to-youtube': true,   // YouTube Music (Chrome'un menüsü) → YouTube
    },

    // Geçişte kaldığın saniyeyi taşı (t= parametresi).
    keepTime: true,

    labels: {
      openInYtm: "YouTube Music'te aç",
      openInYoutube: "YouTube'da aç",
      openLinkInYoutube: "Bağlantıyı YouTube'da aç",
    },
  });
})(globalThis);
