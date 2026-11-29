/*
 * Özellik: "YouTube Music'te aç"
 * YouTube oynatıcısının sağ tık menüsünün en üstüne satır ekler.
 *   Tık            → aynı sekmede YouTube Music
 *   Ctrl/Shift+tık → yeni sekmede
 *   Orta tık       → yeni sekmede
 */
(function (root) {
  'use strict';
  const NS = root.__YTDDM__;

  // Genel "müzik notası" ikonu (Material Icons, Apache 2.0)
  const ICON = {
    viewBox: '0 0 24 24',
    path: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
  };

  NS.registerFeature('open-in-ytm', () => {
    const { config, url, playerMenu } = NS;

    playerMenu.addItem({
      id: 'open-in-ytm',
      order: 0, // 0 = en üst
      icon: ICON,

      render(ctx) {
        if (!ctx.videoId) return null;
        const link = url.toYouTubeMusic(ctx.videoId);
        return {
          label: config.labels.openInYtm,
          sublabel: url.shorten(link, config.urlMaxLength, config.ellipsis),
          title: link,
        };
      },

      onActivate(ctx, { newTab }) {
        if (!ctx.videoId) return;
        const link = url.toYouTubeMusic(ctx.videoId, { time: config.keepTime ? ctx.currentTime : 0 });
        if (newTab) {
          window.open(link, '_blank', 'noopener');
        } else {
          if (ctx.player && typeof ctx.player.pauseVideo === 'function') ctx.player.pauseVideo();
          location.assign(link);
        }
      },
    });
  });
})(globalThis);
