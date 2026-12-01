# YTddM – YouTube ⇄ YouTube Music


A Chrome extension (Manifest V3) that switches between YouTube and YouTube Music in one click.


| Where | What it does |
|---|---|
| **youtube.com**: right-click the player | An **"Open in YouTube Music"** item at the top of the menu, with a shortened link below it. Click to open in the same tab; Ctrl/Shift+click or middle-click opens a new tab. Playback resumes from the second you left off. |
| **music.youtube.com**: right-click the page (Chrome menu) | An **"Open in YouTube — youtube.com/watch?v=..."** item. Opens the currently playing song on YouTube, in the same tab, from the second you left off. |
| **music.youtube.com**: right-click a song link | An **"Open link in YouTube"** item that opens it in a new tab. |


## Installation (developer mode)
1. Open `chrome://extensions` and turn on **Developer mode** in the top right.
2. Click **Load unpacked** and select this folder.
3. After changing the code, click the ↻ (reload) button on the extension card and refresh the YouTube tab.


## Project structure
```
manifest.json                     → permissions, which file loads where
src/shared/config.js              → SETTINGS: labels, link length, feature on/off
src/shared/url.js                 → URL conversion/shortening (pure functions)
src/shared/features.js            → feature registry (each feature isolated in its own try/catch)
src/content/youtube/player-menu.js→ infrastructure for adding items to YouTube's right-click menu (the ONLY place with YouTube DOM knowledge)
src/content/youtube/features/     → features on the YouTube page (one file each)
src/content/youtube/main.js       → YouTube-side entry point (loaded last)
src/content/youtube/youtube.css   → only .ytddm-* classes
src/background/service-worker.js  → core for Chrome's own menu (YTM side)
src/background/features/          → background features
tests/run-tests.js                → node tests/run-tests.js
```


## Common changes
- **Link length / "..."**: `urlMaxLength`, `ellipsis` in `config.js`
- **Item labels**: `labels` in `config.js`
- **Don't carry over the timestamp**: `keepTime: false` in `config.js`
- **Disable a feature**: `features['name'] = false` in `config.js` (others are unaffected)


## Adding a new feature
**New item in YouTube's right-click menu:**
1. Create `src/content/youtube/features/new-feature.js` (use `open-in-ytm.js` as a template) and call `playerMenu.addItem({ id, order, icon, render, onActivate })` inside `registerFeature('new-feature', ...)`. Items with a lower `order` appear higher.
2. Add it to the content_scripts `js` list in `manifest.json`, **before** `main.js`.
3. Add `'new-feature': true` under `features` in `config.js`.


**New feature in the Chrome menu / background:**
1. Create `src/background/features/new.js` (use `ytm-to-youtube.js` as a template) and call `context.use(name, { setupMenus, onMenuClick, onTabChange })`.
2. Add it to the `importScripts` list in `service-worker.js`.


## Notes
- The YouTube side runs in the **MAIN world** so it can use the player's own API (`getVideoData`, `getCurrentTime`). Because YouTube uses Trusted Types, the code never uses `innerHTML`.
- While an ad is playing, the timestamp isn't carried over (playback starts from 0), but the video ID is still picked up correctly.
- If YouTube's UI changes and the item stops appearing, the first place to look is `SELECTORS` in `player-menu.js`.
- Chrome menu titles update based on the active tab. Since Chrome menus are global rather than per-tab, an old link may occasionally show for a moment. Clicking always opens the song that's playing at that moment.
