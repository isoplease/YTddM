/*
 * YTddM – YouTube oynatıcı sağ tık menüsüne satır ekleme altyapısı.
 *
 * Özellikler buraya `playerMenu.addItem({...})` ile satır ekler; YouTube'un
 * DOM yapısıyla ilgili tüm bilgi SADECE bu dosyada. YouTube arayüzü değişirse
 * düzeltilecek yer burası (SELECTORS).
 *
 * Bu dosya MAIN world'de çalışır: oynatıcının kendi API'sine
 * (getVideoData / getCurrentTime) erişebilmek için.
 * Not: YouTube Trusted Types kullandığı için innerHTML YOK; her şey createElement ile.
 */
(function (root) {
  'use strict';
  const NS = root.__YTDDM__;
  if (!NS || NS.playerMenu) return;

  const SELECTORS = {
    player: '.html5-video-player',
    menu: '.ytp-contextmenu',
    panel: '.ytp-panel',
    panelMenu: '.ytp-panel-menu',
  };
  const ITEM_ATTR = 'data-ytddm-item';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const items = [];
  let lastPlayer = null;
  let listening = false;

  /**
   * def: {
   *   id: string, order?: number,
   *   icon?: { viewBox: string, path: string },
   *   render(ctx) -> null (gizle) | { label, sublabel?, title? },
   *   onActivate(ctx, { newTab: boolean })
   * }
   */
  function addItem(def) {
    items.push(def);
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    listen();
  }

  function listen() {
    if (listening) return;
    listening = true;
    document.addEventListener('contextmenu', onContextMenu, true);
  }

  function onContextMenu(e) {
    const player = e.target && e.target.closest && e.target.closest(SELECTORS.player);
    if (!player) return;
    lastPlayer = player;
    // YouTube menüyü kendi handler'ında açıp boyutluyor; biz ondan sonra çalışırız.
    setTimeout(() => safeRefresh(player), 0);
    requestAnimationFrame(() => safeRefresh(player));
  }

  function safeRefresh(player) {
    try { refresh(player); } catch (err) { console.error('[YTddM] menü güncellenemedi:', err); }
  }

  function findOpenMenu() {
    const menus = [...document.querySelectorAll(SELECTORS.menu)]
      .filter((m) => getComputedStyle(m).display !== 'none');
    return menus[menus.length - 1] || null;
  }

  function buildContext(player) {
    const data = player && typeof player.getVideoData === 'function' ? player.getVideoData() : null;
    const videoId = data && NS.url.isValidVideoId(data.video_id)
      ? data.video_id
      : NS.url.extractVideoId(location.href);
    const adShowing = !!player && player.classList.contains('ad-showing');
    let currentTime = 0;
    if (!adShowing && player && typeof player.getCurrentTime === 'function') {
      currentTime = Number(player.getCurrentTime()) || 0;
    }
    return { player, videoId, currentTime, title: data ? data.title : '' };
  }

  function refresh(player) {
    const menu = findOpenMenu();
    if (!menu) return;
    const panelMenu = menu.querySelector(SELECTORS.panelMenu);
    if (!panelMenu) return;

    const ctx = buildContext(player);
    items.forEach((def, index) => {
      let el = panelMenu.querySelector(`:scope > [${ITEM_ATTR}="${def.id}"]`);
      if (!el) el = createItemElement(def);
      const ref = panelMenu.children[index];
      if (ref !== el) panelMenu.insertBefore(el, ref || null);

      let view = null;
      try { view = def.render(ctx); } catch (err) { console.error(`[YTddM] "${def.id}" render hatası:`, err); }
      updateItemElement(el, view);
    });
    fitMenu(menu, panelMenu);
  }

  function createItemElement(def) {
    const el = document.createElement('div');
    el.className = 'ytp-menuitem ytddm-menuitem';
    el.setAttribute('role', 'menuitem');
    el.setAttribute('tabindex', '0');
    el.setAttribute(ITEM_ATTR, def.id);

    const icon = document.createElement('div');
    icon.className = 'ytp-menuitem-icon';
    if (def.icon) icon.appendChild(createSvg(def.icon));

    const label = document.createElement('div');
    label.className = 'ytp-menuitem-label';
    const main = document.createElement('div');
    main.className = 'ytddm-label';
    const sub = document.createElement('div');
    sub.className = 'ytddm-sublabel';
    label.append(main, sub);

    const content = document.createElement('div');
    content.className = 'ytp-menuitem-content';

    el.append(icon, label, content);

    const activate = (e, newTab) => {
      e.preventDefault();
      e.stopPropagation();
      const ctx = buildContext(lastPlayer);
      closeMenu(el.closest(SELECTORS.menu));
      try { def.onActivate(ctx, { newTab }); } catch (err) { console.error(`[YTddM] "${def.id}" tıklama hatası:`, err); }
    };
    el.addEventListener('click', (e) => activate(e, e.ctrlKey || e.metaKey || e.shiftKey));
    el.addEventListener('auxclick', (e) => { if (e.button === 1) activate(e, true); });
    el.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); }); // orta tık auto-scroll'u engelle
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') activate(e, e.ctrlKey || e.metaKey); });
    return el;
  }

  function createSvg({ viewBox, path }) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', path);
    p.setAttribute('fill', 'white');
    svg.appendChild(p);
    return svg;
  }

  function updateItemElement(el, view) {
    if (!view) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.querySelector('.ytddm-label').textContent = view.label || '';
    const sub = el.querySelector('.ytddm-sublabel');
    sub.textContent = view.sublabel || '';
    sub.style.display = view.sublabel ? '' : 'none';
    el.title = view.title || '';
  }

  /**
   * YouTube menü yüksekliğini sadece kendi satırlarına göre inline yazıyor.
   * Bizim satırların yüksekliğini ekliyoruz. Tekrar tekrar çağrılsa da
   * yüksekliği iki kez eklemesin diye YouTube'un yazdığı "taban" değeri saklıyoruz.
   */
  function fitMenu(menu, panelMenu) {
    let extra = 0;
    panelMenu.querySelectorAll(`:scope > [${ITEM_ATTR}]`).forEach((el) => {
      if (el.style.display !== 'none') extra += el.offsetHeight;
    });
    [menu, menu.querySelector(SELECTORS.panel), panelMenu].forEach((el) => addHeight(el, extra));

    // Ekranın altından taşarsa yukarı kaydır.
    const rect = menu.getBoundingClientRect();
    const overflow = rect.bottom - window.innerHeight + 4;
    const top = parseFloat(menu.style.top);
    if (overflow > 0 && Number.isFinite(top)) menu.style.top = `${Math.max(0, top - overflow)}px`;
  }

  function addHeight(el, extra) {
    if (!el) return;
    const h = parseFloat(el.style.height);
    if (!Number.isFinite(h)) return;
    const base = el.dataset.ytddmSet === String(h) ? Number(el.dataset.ytddmBase) : h;
    const next = base + extra;
    el.style.height = `${next}px`;
    el.dataset.ytddmBase = String(base);
    el.dataset.ytddmSet = String(next);
  }

  function closeMenu(menu) {
    if (!menu) return;
    // YouTube menüsü Escape ile kapanıyor; kendi kapatma mantığını tetikliyoruz.
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
  }

  NS.playerMenu = Object.freeze({ addItem });
})(globalThis);
