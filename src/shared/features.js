/*
 * YTddM – özellik kayıt sistemi.
 * Her özellik kendi dosyasında `registerFeature(isim, initFn)` ile kaydolur.
 * Bootstrap her özelliği ayrı try/catch içinde başlatır: biri hata verirse
 * diğerleri çalışmaya devam eder. config.features[isim] === false ise atlanır.
 */
(function (root) {
  'use strict';
  const NS = (root.__YTDDM__ = root.__YTDDM__ || {});
  const registry = [];

  function log(...args) {
    if (NS.config && NS.config.debug) console.log('[YTddM]', ...args);
  }

  function registerFeature(name, init) {
    registry.push({ name, init });
  }

  function startFeatures(context) {
    const enabled = (NS.config && NS.config.features) || {};
    for (const { name, init } of registry) {
      if (enabled[name] === false) { log('kapalı:', name); continue; }
      try {
        init(context);
        log('başladı:', name);
      } catch (err) {
        console.error(`[YTddM] "${name}" özelliği başlatılamadı:`, err);
      }
    }
  }

  NS.log = log;
  NS.registerFeature = registerFeature;
  NS.startFeatures = startFeatures;
})(globalThis);
