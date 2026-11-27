/* Save data, missions, audio manager, native bridge (ads / billing / haptics), ad policy */
(function () {
  'use strict';
  var KEY = 'meowexpress.save.v1';
  var DEF = function () {
    return {
      v: 2, level: 1, fish: 100, boosters: { seat: 1, lift: 1, undo: 1 },
      decor: {}, settings: { music: 1, sfx: 1, vib: 1, lang: null },
      adFree: false, stats: { wins: 0, losses: 0, plays: 0, bestCombo: 0, bestStreak: 0 },
      daily: { last: '', idx: 0 }, story: {}, tut: {}, unlocked: {},
      ads: { lastInter: 0, winsSince: 0, fishDay: '', fishN: 0 },
      stars: {}, streak: 0, fails: {}, chests: {},
      missions: { day: '', p: { win: 0, combo: 0, star3: 0, booster: 0 }, c: [0, 0, 0, 0], all: 0 },
      inprog: null, created: Date.now()
    };
  };
  var Save = { d: DEF() };
  Save.load = function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw), base = DEF();
        for (var k in base) {
          if (o[k] === undefined || (o[k] === null && base[k] !== null)) o[k] = base[k];
          else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
            for (var k2 in base[k]) if (o[k][k2] === undefined) o[k][k2] = base[k][k2];
          }
        }
        if (!(o.level >= 1)) o.level = 1;
        if (!(o.fish >= 0)) o.fish = 0;
        Save.d = o;
      }
    } catch (e) { console.warn('save corrupt, reset', e); Save.d = DEF(); }
    return Save.d;
  };
  var pend = null;
  Save.save = function (now) {
    if (pend) { clearTimeout(pend); pend = null; }
    var w = function () { try { localStorage.setItem(KEY, JSON.stringify(Save.d)); } catch (e) { console.warn('save failed', e); } };
    if (now) w(); else pend = setTimeout(function () { pend = null; w(); }, 250);
  };
  /** total stars in a chapter (20 levels) */
  Save.chapterStars = function (ch) { var s = 0; for (var n = ch * 20 + 1; n <= ch * 20 + 20; n++) s += Save.d.stars[n] || 0; return s; };
  window.Save = Save;

  // ===================================================== DAILY MISSIONS
  var Missions = {
    DEFS: [
      { key: 'win', goal: 5, text: 'mWin', reward: { f: 40 } },
      { key: 'combo', goal: 6, text: 'mCombo', reward: { f: 40 } },
      { key: 'star3', goal: 3, text: 'mStar', reward: { f: 60 } },
      { key: 'booster', goal: 2, text: 'mBooster', reward: { b: 'seat' } }
    ],
    ALL: { f: 100, b: 'lift' },
    get: function () {
      var m = Save.d.missions;
      if (m.day !== U.today()) { m.day = U.today(); m.p = { win: 0, combo: 0, star3: 0, booster: 0 }; m.c = [0, 0, 0, 0]; m.all = 0; Save.save(); }
      return m;
    },
    add: function (key, v, isMax) {
      var m = Missions.get();
      var before = Missions.claimable();
      if (isMax) m.p[key] = Math.max(m.p[key] || 0, v); else m.p[key] = (m.p[key] || 0) + v;
      Save.save();
      if (Missions.claimable() > before && window.Game && Game.toast) { Game.toast(T('missions') + ' ✓'); Sound.play('mission', { vol: 0.7 }); }
    },
    done: function (i) { var m = Missions.get(), d = Missions.DEFS[i]; return (m.p[d.key] || 0) >= d.goal; },
    claimable: function () { var m = Missions.get(), n = 0; for (var i = 0; i < 4; i++) if (Missions.done(i) && !m.c[i]) n++; if (m.c.every(function (x) { return x; }) && !m.all) n++; return n; }
  };
  window.Missions = Missions;

  // ===================================================== AUDIO
  var SFX_LIST = ['tap', 'board', 'bench', 'blocked', 'whistle', 'chug', 'arrive', 'combo_1', 'combo_2', 'combo_3', 'combo_4', 'combo_5',
    'reveal', 'coin', 'click', 'build', 'booster', 'swoosh', 'lift', 'undo', 'seat', 'express', 'star', 'pop', 'heart',
    'star_1', 'star_2', 'star_3', 'fever', 'streak', 'chest', 'hint', 'mission', 'shake', 'levelstart',
    'meow_1', 'meow_2', 'meow_3', 'meow_4', 'meow_5', 'meow_6', 'meow_7', 'meow_8', 'meow_happy', 'meow_happy2', 'meow_chirp',
    'meow_q', 'meow_sad', 'meow_yawn', 'purr', 'jingle_win', 'jingle_lose', 'jingle_chapter'];
  var BGM_LIST = ['bgm_home', 'bgm_play', 'bgm_night', 'bgm_hard'];
  var Audio = { ctx: null, buf: {}, musicGain: null, sfxGain: null, cur: null, curName: null, ready: false, unlocked: false, last: {}, lastMeow: 0 };
  Audio.init = function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.resolve();
    try { Audio.ctx = new AC(); } catch (e) { return Promise.resolve(); }
    var c = Audio.ctx;
    var comp = c.createDynamicsCompressor();   // master glue: keeps overlapping SFX from clipping
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.2;
    comp.connect(c.destination);
    Audio.musicGain = c.createGain(); Audio.musicGain.connect(comp);
    Audio.sfxGain = c.createGain(); Audio.sfxGain.connect(comp);
    Audio.apply();
    return Promise.resolve();
  };
  function loadOne(name) {
    return fetch('audio/' + name + '.ogg').then(function (r) { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
      .then(function (ab) {
        return new Promise(function (res) {
          var done = false;
          var p = Audio.ctx.decodeAudioData(ab, function (b) { if (!done) { done = true; Audio.buf[name] = b; res(); } }, function () { if (!done) { done = true; res(); } });
          if (p && p.catch) p.catch(function () { if (!done) { done = true; res(); } });
        });
      }).catch(function (e) { console.warn('audio load fail', name, e && e.message); });
  }
  Audio.loadAll = function (onProgress) {
    if (!Audio.ctx) return Promise.resolve();
    var all = SFX_LIST.length + BGM_LIST.length, n = 0;
    return Promise.all(SFX_LIST.map(function (nm) { return loadOne(nm).then(function () { n++; if (onProgress) onProgress(n / all); }); })).then(function () {
      Audio.ready = true;
      BGM_LIST.reduce(function (p, nm) { return p.then(function () { return loadOne(nm).then(function () { if (Audio.wantMusic === nm) Audio.music(nm, true); }); }); }, Promise.resolve());
    });
  };
  Audio.unlock = function () {
    if (!Audio.ctx) return;
    if (Audio.ctx.state === 'suspended' && !Audio.paused) Audio.ctx.resume();
    if (!Audio.unlocked) {
      Audio.unlocked = true;
      var b = Audio.ctx.createBuffer(1, 1, 22050), s = Audio.ctx.createBufferSource(); s.buffer = b; s.connect(Audio.ctx.destination); s.start(0);
    }
  };
  Audio.apply = function () {
    if (!Audio.ctx) return;
    var st = Save.d.settings, t = Audio.ctx.currentTime;
    Audio.musicGain.gain.setTargetAtTime(st.music ? 0.4 : 0, t, 0.1);
    Audio.sfxGain.gain.setTargetAtTime(st.sfx ? 0.95 : 0, t, 0.02);
  };
  Audio.play = function (name, opts) {
    opts = opts || {};
    if (!Audio.ctx || !Save.d.settings.sfx) return;
    var b = Audio.buf[name]; if (!b) return;
    var now = Audio.ctx.currentTime;
    if (Audio.last[name] && now - Audio.last[name] < (opts.minGap || 0.03)) return;
    Audio.last[name] = now;
    var s = Audio.ctx.createBufferSource(); s.buffer = b;
    s.playbackRate.value = opts.rate || 1;
    var g = Audio.ctx.createGain(); g.gain.value = opts.vol === undefined ? 1 : opts.vol;
    var node = g;
    if (opts.pan && Audio.ctx.createStereoPanner) { var pn = Audio.ctx.createStereoPanner(); pn.pan.value = U.clamp(opts.pan, -0.8, 0.8); g.connect(pn); node = pn; }
    s.connect(g); node.connect(Audio.sfxGain);
    s.start(now + (opts.delay || 0));
  };
  Audio.meow = function (kind, vol, pan) {
    var name = kind;
    if (!name) { var k; do { k = U.randi(1, 8); } while (k === Audio.lastMeow); Audio.lastMeow = k; name = 'meow_' + k; }
    Audio.play(name, { rate: U.rand(0.95, 1.08), vol: vol === undefined ? 0.7 : vol, minGap: 0.11, pan: pan });
  };
  Audio.music = function (name, force) {
    Audio.wantMusic = name;
    if (!Audio.ctx) return;
    if (Audio.curName === name && !force) return;
    var c = Audio.ctx, t = c.currentTime;
    if (Audio.cur) { var old = Audio.cur; old.g.gain.setTargetAtTime(0, t, 0.25); setTimeout(function () { try { old.s.stop(); } catch (e) { } }, 1500); Audio.cur = null; }
    Audio.curName = name;
    var b = Audio.buf[name]; if (!b) return;
    var s = c.createBufferSource(); s.buffer = b; s.loop = true;
    var g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, t, 0.4);
    s.connect(g); g.connect(Audio.musicGain); s.start(t);
    Audio.cur = { s: s, g: g };
  };
  Audio.duck = function (on) { if (Audio.cur && Audio.ctx) Audio.cur.g.gain.setTargetAtTime(on ? 0.25 : 1, Audio.ctx.currentTime, 0.15); };
  Audio.rate = function (r) { if (Audio.cur && Audio.ctx) Audio.cur.s.playbackRate.setTargetAtTime(r, Audio.ctx.currentTime, 0.3); };
  Audio.suspend = function () { Audio.paused = true; if (Audio.ctx && Audio.ctx.state === 'running') Audio.ctx.suspend(); };
  Audio.resume = function () { Audio.paused = false; if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume(); };
  window.Sound = Audio;

  // ===================================================== NATIVE BRIDGE
  var cbId = 0, cbs = {};
  window.__nativeCallback = function (id, ok, data) {
    var f = cbs[id]; delete cbs[id];
    if (f) setTimeout(function () { f(!!ok, data); }, 0);
  };
  window.__nativeEvent = function (name, data) {
    if (name === 'adFree') { Save.d.adFree = !!data || Save.d.adFree; Save.save(true); if (data && Native.onAdFree) Native.onAdFree(true); }
    if (name === 'pause') { Sound.suspend(); if (window.Game && Game.onPause) Game.onPause(); }
    if (name === 'resume') { if (!Native.busy) Sound.resume(); }
    if (name === 'back') { if (window.Game && Game.onBack) Game.onBack(); }
    if (name === 'price') { Native.price = data; }
  };
  var B = window.AndroidBridge;
  var Native = {
    isAndroid: !!B, price: null, busy: false,
    rewarded: function (placement, cb) {
      if (Native.busy) return;
      Native.busy = true; Sound.duck(true); Sound.suspend();
      var done = function (ok, data) {
        Native.busy = false; Sound.resume(); Sound.duck(false);
        if (ok) { Save.d.ads.lastInter = Date.now(); Save.save(); }
        else if (window.Game && Game.toast) Game.toast(T(data === 'notready' ? 'adNotReady' : 'adFailed'));
        cb(ok);
      };
      if (B) { var id = ++cbId; cbs[id] = done; B.showRewarded(String(placement), id); }
      else Native.mockAd(true, done);
    },
    interstitial: function (placement, cb) {
      if (Save.d.adFree) { if (cb) cb(false); return; }
      Native.busy = true; Sound.suspend();
      var done = function (ok) { Native.busy = false; Sound.resume(); if (ok) Save.d.ads.lastInter = Date.now(); Save.save(); if (cb) cb(ok); };
      if (B) { var id = ++cbId; cbs[id] = done; B.showInterstitial(String(placement), id); }
      else Native.mockAd(false, done);
    },
    buyRemoveAds: function (cb) {
      if (B) { var id = ++cbId; cbs[id] = cb; B.buyRemoveAds(id); }
      else setTimeout(function () { cb(confirm('[TEST] Buy "remove_ads"?')); }, 50);
    },
    restore: function (cb) {
      if (B) { var id = ++cbId; cbs[id] = cb; B.restorePurchases(id); }
      else cb(Save.d.adFree);
    },
    vibrate: function (ms) {
      if (!Save.d.settings.vib) return;
      if (B && B.vibrate) B.vibrate(ms | 0); else if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { }
    },
    openUrl: function (u) {
      if (!/^https?:/.test(u)) { Native.overlay(u); return; }
      if (B && B.openUrl) B.openUrl(u); else window.open(u, '_blank');
    },
    overlay: function (u) {
      if (document.getElementById('docov')) return;
      var d = document.createElement('div'); d.id = 'docov';
      d.style.cssText = 'position:fixed;inset:0;z-index:50;background:#FFF8EE;display:flex;flex-direction:column';
      d.innerHTML = '<button id="docx" style="font:800 20px sans-serif;padding:14px;border:0;background:#6A4A55;color:#fff">✕ ' + T('close') + '</button><iframe src="' + u + '" style="flex:1;border:0;width:100%"></iframe>';
      document.body.appendChild(d);
      document.getElementById('docx').onclick = function () { d.remove(); };
    },
    privacyOptions: function () { if (B && B.showPrivacyOptions) B.showPrivacyOptions(); else alert('Privacy options (UMP) appear on Android builds for EEA/UK users.'); },
    privacyOptionsRequired: function () { return B && B.isPrivacyOptionsRequired ? !!B.isPrivacyOptionsRequired() : !B; },
    exit: function () { if (B && B.exitApp) B.exitApp(); },
    getPrice: function () { if (B && B.getRemoveAdsPrice) { var p = B.getRemoveAdsPrice(); if (p) Native.price = p; } return Native.price; },
    safeTop: function () { return B && B.getSafeTop ? (+B.getSafeTop() || 0) : 0; },
    safeBottom: function () { return B && B.getSafeBottom ? (+B.getSafeBottom() || 0) : 0; },
    version: function () { return B && B.getVersion ? B.getVersion() : 'web-1.2.0'; },
    mockAd: function (rewarded, done) {
      var el = document.createElement('div'); el.id = 'mockad';
      el.style.cssText = 'position:fixed;inset:0;background:rgba(30,20,40,.92);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 20px sans-serif;z-index:99;gap:16px';
      var n = Native.mockSeconds === undefined ? 3 : Native.mockSeconds;
      el.innerHTML = '<div>[TEST AD] ' + (rewarded ? 'Rewarded' : 'Interstitial') + '</div><div id="mockadt">' + n + '</div><button id="mockadx" style="font:700 18px sans-serif;padding:10px 18px;border-radius:12px;border:0">X</button>';
      document.body.appendChild(el);
      var finished = n <= 0;
      var iv = setInterval(function () { n--; var t = document.getElementById('mockadt'); if (t) t.textContent = Math.max(0, n); if (n <= 0) { finished = true; clearInterval(iv); } }, 1000);
      document.getElementById('mockadx').onclick = function (e) { e.stopPropagation(); clearInterval(iv); el.remove(); done(rewarded ? finished : true, rewarded && !finished ? 'skipped' : ''); };
      if (Native.autoCloseAds) setTimeout(function () { var x = document.getElementById('mockadx'); if (x) x.onclick({ stopPropagation: function () { } }); }, 30);
    }
  };
  window.Native = Native;

  var AdPolicy = {
    FIRST_LEVEL: 12, EVERY_WINS: 3, MIN_GAP_MS: 180000, SESSION_GRACE_MS: 120000, sessionStart: Date.now(),
    shouldShowAfterWin: function (levelJustWon) {
      var a = Save.d.ads;
      if (Save.d.adFree) return false;
      if (levelJustWon < AdPolicy.FIRST_LEVEL) return false;
      if (a.winsSince < AdPolicy.EVERY_WINS) return false;
      if (Date.now() - a.lastInter < AdPolicy.MIN_GAP_MS) return false;
      if (Date.now() - AdPolicy.sessionStart < AdPolicy.SESSION_GRACE_MS) return false;
      return true;
    }
  };
  window.AdPolicy = AdPolicy;
})();
