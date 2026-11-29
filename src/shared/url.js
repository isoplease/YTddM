/*
 * YTddM – URL yardımcıları (saf fonksiyonlar, DOM'a / Chrome API'ye dokunmaz).
 * Hem content script'lerde hem background'da kullanılır.
 */
(function (root) {
  'use strict';
  const NS = (root.__YTDDM__ = root.__YTDDM__ || {});

  const VIDEO_ID_RE = /^[\w-]{11}$/;
  const YT_HOSTS = new Set([
    'youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be',
  ]);

  function isValidVideoId(id) {
    return typeof id === 'string' && VIDEO_ID_RE.test(id);
  }

  /** youtube.com / music.youtube.com / youtu.be linkinden video ID'sini çıkarır. */
  function extractVideoId(input) {
    let u;
    try { u = new URL(input); } catch { return null; }
    if (!YT_HOSTS.has(u.hostname)) return null;

    if (u.hostname === 'youtu.be') {
      const id = u.pathname.split('/')[1];
      return isValidVideoId(id) ? id : null;
    }
    const v = u.searchParams.get('v');
    if (isValidVideoId(v)) return v;

    // /shorts/ID, /live/ID, /embed/ID
    const m = u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/);
    return m ? m[1] : null;
  }

  function withTime(base, time) {
    const t = Math.floor(Number(time) || 0);
    return t >= 1 ? `${base}&t=${t}` : base;
  }

  function toYouTubeMusic(videoId, opts = {}) {
    return withTime(`https://music.youtube.com/watch?v=${videoId}`, opts.time);
  }

  function toYouTube(videoId, opts = {}) {
    return withTime(`https://www.youtube.com/watch?v=${videoId}`, opts.time);
  }

  /** Linki göstermek için kısaltır: https:// ve www. atılır, sınırı aşarsa "..." eklenir. */
  function shorten(url, max, ellipsis = '...') {
    const s = String(url).replace(/^https?:\/\//, '').replace(/^www\./, '');
    if (!max || s.length <= max) return s;
    return s.slice(0, Math.max(0, max - ellipsis.length)) + ellipsis;
  }

  NS.url = Object.freeze({
    isValidVideoId, extractVideoId, toYouTubeMusic, toYouTube, shorten,
  });
})(globalThis);
