/*
 * Özellik: YouTube Music → YouTube
 * YTM'nin kendi özel sağ tık menüsü yok, Chrome'un standart menüsü açılıyor.
 * Bu yüzden Chrome'un menüsüne (chrome.contextMenus) satır ekliyoruz; satır
 * SADECE music.youtube.com sayfalarında görünür.
 *   Sayfa / oynatıcı üzerinde sağ tık → "YouTube'da aç — youtube.com/watch?v=..."
 *     (çalan şarkıyı, kaldığın saniyeden, aynı sekmede açar)
 *   Bir şarkı bağlantısına sağ tık    → "Bağlantıyı YouTube'da aç" (yeni sekme)
 */
(function (root) {
  'use strict';
  const NS = root.__YTDDM__;

  const PAGE_MENU = 'ytddm-ytm-to-youtube';
  const LINK_MENU = 'ytddm-ytm-link-to-youtube';
  const YTM_PAGES = ['https://music.youtube.com/*'];
  const VIDEO_LINKS = [
    'https://music.youtube.com/watch*',
    'https://www.youtube.com/watch*',
    'https://youtu.be/*',
  ];

  NS.registerFeature('ytm-to-youtube', (context) => {
    const { config, url } = NS;

    function pageTitle(tabUrl) {
      const id = url.extractVideoId(tabUrl || '');
      if (!id) return config.labels.openInYoutube;
      const shown = url.shorten(url.toYouTube(id), config.urlMaxLength, config.ellipsis);
      return `${config.labels.openInYoutube}  —  ${shown}`;
    }

    // YTM'de o an çalan şarkının ID'si ve saniyesi (oynatıcının kendi API'sinden).
    async function readPlayer(tabId) {
      try {
        const [res] = await chrome.scripting.executeScript({
          target: { tabId },
          world: 'MAIN',
          func: () => {
            const p = document.querySelector('#movie_player');
            if (!p || typeof p.getVideoData !== 'function') return null;
            const d = p.getVideoData() || {};
            const t = typeof p.getCurrentTime === 'function' ? p.getCurrentTime() : 0;
            return { id: d.video_id, time: t };
          },
        });
        return res && res.result;
      } catch (err) {
        NS.log('oynatıcı okunamadı:', err);
        return null;
      }
    }

    context.use('ytm-to-youtube', {
      setupMenus() {
        chrome.contextMenus.create({
          id: PAGE_MENU,
          title: config.labels.openInYoutube,
          contexts: ['page', 'video', 'audio', 'image', 'selection', 'frame'],
          documentUrlPatterns: YTM_PAGES,
        });
        chrome.contextMenus.create({
          id: LINK_MENU,
          title: config.labels.openLinkInYoutube,
          contexts: ['link'],
          documentUrlPatterns: YTM_PAGES,
          targetUrlPatterns: VIDEO_LINKS,
        });
      },

      onTabChange(tab) {
        if (!tab.url || !tab.url.startsWith('https://music.youtube.com/')) return;
        chrome.contextMenus.update(PAGE_MENU, { title: pageTitle(tab.url) }, () => void chrome.runtime.lastError);
      },

      async onMenuClick(info, tab) {
        if (info.menuItemId === LINK_MENU) {
          const id = url.extractVideoId(info.linkUrl);
          if (!id) return;
          chrome.tabs.create({
            url: url.toYouTube(id),
            index: tab ? tab.index + 1 : undefined,
            openerTabId: tab ? tab.id : undefined,
          });
          return;
        }

        if (info.menuItemId !== PAGE_MENU || !tab) return;
        const player = await readPlayer(tab.id);
        const id = player && url.isValidVideoId(player.id)
          ? player.id
          : url.extractVideoId(info.pageUrl || tab.url);
        if (!id) return;
        const time = config.keepTime && player ? player.time : 0;
        chrome.tabs.update(tab.id, { url: url.toYouTube(id, { time }) });
      },
    });
  });
})(globalThis);
