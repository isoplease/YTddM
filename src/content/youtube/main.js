/*
 * YTddM – YouTube sayfası giriş noktası. manifest'te EN SON yüklenir.
 * Yeni özellik eklemek için: features/ altına dosya ekle, manifest.json'daki
 * content_scripts listesine main.js'ten ÖNCE yaz, config.features'a adını ekle.
 */
(function (root) {
  'use strict';
  const NS = root.__YTDDM__;
  if (!NS || NS.youtubeBooted) return;
  NS.youtubeBooted = true;
  NS.startFeatures({ surface: 'youtube' });
})(globalThis);
