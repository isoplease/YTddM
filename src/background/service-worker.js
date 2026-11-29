/*
 * YTddM – background service worker (Chrome'un kendi sağ tık menüsü burada yönetilir).
 *
 * Her özellik şu kancaları verebilir (hepsi isteğe bağlı):
 *   setupMenus()                 → eklenti kurulunca/güncellenince menüleri oluştur
 *   onMenuClick(info, tab)       → true dönerse tıklamayı o özellik işledi demektir
 *   onTabChange(tab)             → aktif sekme / URL değişince (menü başlığını güncellemek için)
 * Her kanca ayrı try/catch içinde çağrılır; bir özellik hata verse de diğerleri çalışır.
 */
importScripts(
  '../shared/config.js',
  '../shared/url.js',
  '../shared/features.js',
  'features/ytm-to-youtube.js'
);

(function (root) {
  'use strict';
  const NS = root.__YTDDM__;
  const hooks = [];

  // Özellikler registerFeature(init) ile kaydoldu; init bize kancalarını döndürür.
  NS.startFeatures({
    surface: 'background',
    use(name, h) { hooks.push({ name, ...h }); },
  });

  function each(hookName, ...args) {
    for (const h of hooks) {
      if (typeof h[hookName] !== 'function') continue;
      try {
        const res = h[hookName](...args);
        if (res && typeof res.catch === 'function') {
          res.catch((err) => console.error(`[YTddM] ${h.name}.${hookName}:`, err));
        }
      } catch (err) {
        console.error(`[YTddM] ${h.name}.${hookName}:`, err);
      }
    }
  }

  chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.removeAll(() => each('setupMenus'));
  });

  chrome.contextMenus.onClicked.addListener((info, tab) => each('onMenuClick', info, tab));

  chrome.tabs.onActivated.addListener(({ tabId }) => {
    chrome.tabs.get(tabId, (tab) => { if (!chrome.runtime.lastError && tab) each('onTabChange', tab); });
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.url && tab.active) each('onTabChange', tab);
  });
})(globalThis);
