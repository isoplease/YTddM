const path=require('path'), fs=require('fs'), vm=require('vm');
// Çalıştır: node tests/run-tests.js  (Node 18+)
const root=process.argv[2]||path.join(__dirname,'..');
// --- url.js
const g={URL}; g.globalThis=g;
for (const f of ['src/shared/config.js','src/shared/url.js']) vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),g);
const u=g.__YTDDM__.url, a=require('assert');
a.equal(u.extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=x'),'dQw4w9WgXcQ');
a.equal(u.extractVideoId('https://music.youtube.com/watch?v=dQw4w9WgXcQ'),'dQw4w9WgXcQ');
a.equal(u.extractVideoId('https://youtu.be/dQw4w9WgXcQ?t=3'),'dQw4w9WgXcQ');
a.equal(u.extractVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'),'dQw4w9WgXcQ');
a.equal(u.extractVideoId('https://www.youtube.com/'),null);
a.equal(u.extractVideoId('https://evil.com/watch?v=dQw4w9WgXcQ'),null);
a.equal(u.toYouTubeMusic('dQw4w9WgXcQ',{time:65.9}),'https://music.youtube.com/watch?v=dQw4w9WgXcQ&t=65');
a.equal(u.toYouTube('dQw4w9WgXcQ',{time:0.4}),'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
const s=u.shorten('https://music.youtube.com/watch?v=dQw4w9WgXcQ',34,'...');
a.equal(s.length,34); a.ok(s.endsWith('...'));
console.log('url ok:', s);
// --- background with fake chrome
const created=[], updated=[], tabsUpd=[], L={};
const ev=n=>({addListener:f=>L[n]=f});
const chrome={runtime:{onInstalled:ev('inst'),lastError:null},
 contextMenus:{removeAll:cb=>cb(),create:o=>created.push(o),update:(id,o,cb)=>{updated.push([id,o]);cb&&cb()},onClicked:ev('click')},
 tabs:{onActivated:ev('act'),onUpdated:ev('upd'),get:(id,cb)=>cb({id,url:'https://music.youtube.com/watch?v=dQw4w9WgXcQ'}),update:(id,o)=>tabsUpd.push(o),create:o=>tabsUpd.push(o)},
 scripting:{executeScript:async()=>[{result:{id:'abcdefghijk',time:42.7}}]}};
const b={chrome,console,URL,setTimeout}; b.globalThis=b; b.self=b;
const swDir=path.join(root,'src/background');
b.importScripts=(...fs_)=>fs_.forEach(f=>vm.runInContext(fs.readFileSync(path.resolve(swDir,f),'utf8'),b));
vm.createContext(b);
vm.runInContext(fs.readFileSync(path.join(swDir,'service-worker.js'),'utf8'),b);
L.inst(); L.act({tabId:1});
L.click({menuItemId:'ytddm-ytm-to-youtube',pageUrl:'https://music.youtube.com/watch?v=dQw4w9WgXcQ'},{id:1,index:0});
L.click({menuItemId:'ytddm-ytm-link-to-youtube',linkUrl:'https://music.youtube.com/watch?v=dQw4w9WgXcQ&list=RD'},{id:1,index:0});
setTimeout(()=>{console.log('menus:',created.map(c=>c.id)); console.log('title:',updated[0][1].title); console.log('nav:',tabsUpd.map(t=>t.url));},50);
