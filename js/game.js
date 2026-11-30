/* Gameplay scene (v1.3: bigger board layout, touch assist, jelly paw taps, ice cats, rising combo pitch) */
(function () {
  'use strict';
  var G = window.Game;
  var UI = G.UI;
  var BOOST = {
    seat: { icon: 'cushion', name: 'boosterSeat', desc: 'boosterSeatD', unlock: 4, price: 120 },
    undo: { icon: 'undo', name: 'boosterUndo', desc: 'boosterUndoD', unlock: 6, price: 80 },
    lift: { icon: 'balloon', name: 'boosterLift', desc: 'boosterLiftD', unlock: 9, price: 150 }
  };
  G.BOOST = BOOST;
  var FEVER_AT = 5, FEVER_TIME = 6, HINT_IDLE = 7, TW = 240;   // TW: head tram width (compact top area)

  G.starsFor = function (lv, benchUsed, revives) {
    if (revives > 0) return 1;
    var ref = MX.refBench(lv);
    if (benchUsed <= ref) return 3;
    if (benchUsed <= ref + 3 + Math.floor(ref * 0.25)) return 2;
    return 1;
  };

  function GameScene(n) {
    var lv = G.level(n);
    var ch = G.chapterOf(n), TH = Art.THEMES[G.themeOf(ch)];
    var s = { n: n, lv: lv, amb: [] };
    var st, hist = [], vis = [], trams = [], benchVis = [], movers = [], parkedVis = [], bubbles = [];
    var tapCache = null, combo = 0, lastBoard = -9, maxCombo = 0, benchUsed = 0, seatUsed = false, revives = 0;
    var pendingWin = false, pendingLose = null, ended = false, inputLock = 0.9, liftMode = false, expressX = -320;
    var tut = null, shakeBench = 0, fever = 0, feverFish = 0, idleT = 0, hintCell = -1, hintShown = false, helper = false;
    var L = {};
    Sound.music(TH.night ? 'bgm_night' : lv.type === 'normal' ? 'bgm_play' : 'bgm_hard');

    var ip = Save.d.inprog;
    if (ip && ip.n === n && ip.st && !ip.st.over) {
      st = MX.fixState(lv, ip.st);
      maxCombo = ip.maxCombo || 0; benchUsed = ip.benchUsed || 0; seatUsed = !!ip.seatUsed; revives = ip.revives || 0; helper = !!ip.helper;
    } else {
      ip = null; st = MX.newState(lv);
      Save.d.stats.plays++;
      if ((Save.d.fails[n] || 0) >= 2) { MX.addBenchSlot(st); helper = true; setTimeout(function () { if (G.scene === s) { G.toast(T('helper'), 2.4); Sound.play('seat'); } }, 1300); }
    }
    for (var i = 0; i < lv.cols * lv.rows; i++) vis.push({ pop: 0, shake: 0, blink: Math.random() * 4, reveal: -9, wake: -9, tick: -9, melt: -9, ph: Math.random() * 6 });

    function persist() {
      Save.d.inprog = ended ? null : { n: n, st: st, maxCombo: maxCombo, benchUsed: benchUsed, seatUsed: seatUsed, revives: revives, helper: helper };
      Save.save();
    }
    function tappableSet() {
      if (!tapCache) { tapCache = {}; MX.tappable(lv, st).forEach(function (i) { tapCache[i] = 1; }); }
      return tapCache;
    }

    // ------------------------------------------------------------- layout: compact top/bottom, board gets all remaining space
    s.layout = function () {
      var stp = G.safeTop, cx = G.cx, VH = G.VH;
      L.hudY = stp + 10;
      L.tramY = stp + 236; L.railY = L.tramY + 68;
      L.queueX = [cx, cx + 280, cx + 470, cx + 640];
      L.queueS = [1, 0.7, 0.58, 0.5];
      L.benchY = L.railY + 74;
      L.boostY = VH - G.safeBottom - 112;
      var top = L.benchY + 62, bottom = L.boostY - 14;
      var cell = Math.min((G.VW - 20) / lv.cols, (bottom - top) / lv.rows, 128);
      L.cell = cell;
      L.bx = cx - lv.cols * cell / 2;
      L.by = top + Math.max(0, (bottom - top - lv.rows * cell) * 0.35);
      layoutBench();
      if (trams.length) syncTrams(true);
    };
    function layoutBench() {
      var nS = st.benchArr.length, sp = Math.min(118, 620 / nS);
      L.slotX = []; for (var k = 0; k < nS; k++) L.slotX.push(G.cx + (k - (nS - 1) / 2) * sp);
      L.slotS = Math.min(88, sp * 0.84);
    }
    function cellXY(i) { var c = i % lv.cols, r = (i / lv.cols) | 0; return { x: L.bx + (c + 0.5) * L.cell, y: L.by + (r + 0.5) * L.cell }; }
    function seatXY(tr, seat) {
      var w = TW * tr.sc, u = w / 300;
      return { x: tr.x + (-w / 2 + 30 * u + seat * (88 * u) + 35 * u), y: L.tramY + (1 - tr.sc) * 56 + (-w * 0.26 + 13 * u + 62 * u * 0.8) };
    }
    function panOf(x) { return (x - G.cx) / (G.VW * 0.6); }

    function tramFor(b) { for (var k = 0; k < trams.length; k++) if (trams[k].bus === b) return trams[k]; return null; }
    function syncTrams(instant) {
      var head = null;
      for (var k = 0; k < trams.length; k++) if (!trams[k].dep && (head === null || trams[k].bus < head)) head = trams[k].bus;
      if (head === null) head = Math.min(st.bi, lv.bus.length);
      for (var b = head; b < Math.min(lv.bus.length, head + 4); b++) {
        if (!tramFor(b)) trams.push({ bus: b, x: instant ? L.queueX[b - head] : G.VW + 420 + (b - head) * 200, sc: L.queueS[Math.min(3, b - head)], riders: [-1, -1, -1], dep: false, want: false, vx: 0, squash: 0, spin: 0, wasHead: false });
      }
      trams.forEach(function (t) {
        if (t.dep) return;
        var q = t.bus - head; t.q = q;
        t.tx = L.queueX[Math.min(3, q)]; t.ts = L.queueS[Math.min(3, q)];
        if (instant) { t.x = t.tx; t.sc = t.ts; }
      });
    }
    function rebuild() {
      trams = []; movers = []; bubbles = [];
      syncTrams(true);
      var t0 = tramFor(st.bi);
      if (t0) for (var k = 0; k < st.fill; k++) t0.riders[k] = lv.bus[st.bi];
      benchVis = st.benchArr.map(function (c) { return c >= 0 ? { c: c, m: null, sq: 0 } : null; });
      parkedVis = (st.parked || []).slice();
      pendingWin = st.won; pendingLose = null; tapCache = null;
      layoutBench();
    }
    s.layout();
    rebuild();
    (function prewarm() {
      var used = {}; lv.bus.forEach(function (c) { used[c] = 1; });
      Object.keys(used).forEach(function (c) {
        c = +c;
        ['open', 'blink', 'sleep', 'wide', 'happy'].forEach(function (e) { G.catSprite(c, e, L.cell * 1.12); });
        ['open', 'blink', 'sad'].forEach(function (e) { G.catSprite(c, e, L.slotS * 0.92); });
      });
      G.catSprite('box', 'x', L.cell * 1.07);
    })();
    vis.forEach(function (v, i) { G.tw.add(v, { pop: 1 }, 0.4, { delay: 0.15 + ((i / lv.cols) | 0) * 0.04 + (i % lv.cols) * 0.02, ease: U.ease.outBack }); });
    trams.forEach(function (t) { t.x = G.VW + 420 + (t.q || 0) * 200; });
    Sound.play('levelstart', { delay: 0.1, vol: 0.6 }); Sound.play('arrive', { delay: 0.45 });
    s.banner = { a: 0, y: -40 };
    if (lv.type === 'normal' || ip) { G.tw.add(s.banner, { a: 1, y: 0 }, 0.35, { ease: U.ease.outBack, delay: 0.2 }); G.tw.add(s.banner, { a: 0 }, 0.3, { delay: 1.6 }); }

    var tutKey = null;
    var hasMyst = Array.prototype.some.call(lv.mystery, function (v) { return v; });
    var hasSleep = Array.prototype.some.call(lv.sleep, function (v) { return v; });
    var hasIce = lv.ice && Array.prototype.some.call(lv.ice, function (v) { return v; });
    if (n === 1) tutKey = 'tut1'; else if (n === 3) tutKey = 'tut3'; else if (n === 5) tutKey = 'tutNext';
    else if (hasIce && !Save.d.tut.ice) tutKey = 'tutIce';
    else if (hasMyst && !Save.d.tut.mystery) tutKey = 'tutMystery';
    else if (hasSleep && !Save.d.tut.sleep) tutKey = 'tutSleep';
    if (tutKey && !(Save.d.tut[tutKey] && n > 1)) { tut = { key: tutKey, a: 0 }; G.tw.add(tut, { a: 1 }, 0.4, { delay: 1.0 }); }
    function dismissTut() {
      if (!tut || tut.dying) return;
      tut.dying = true;
      Save.d.tut[tut.key] = 1; if (tut.key === 'tutMystery') Save.d.tut.mystery = 1; if (tut.key === 'tutSleep') Save.d.tut.sleep = 1; if (tut.key === 'tutIce') Save.d.tut.ice = 1; Save.save();
      var t0 = tut; G.tw.add(t0, { a: 0 }, 0.25, { done: function () { if (tut === t0) tut = null; } });
    }
    setTimeout(function () {
      if (G.scene !== s) return;
      for (var k in BOOST) if (n >= BOOST[k].unlock && !Save.d.unlocked[k]) { boosterUnlockPopup(k); break; }
    }, 1100);
    if (lv.type !== 'normal' && !ip) {
      s.splash = { a: 0, s: 0.4 };
      G.tw.add(s.splash, { a: 1, s: 1 }, 0.4, { ease: U.ease.outBack, delay: 0.3 }); G.tw.add(s.splash, { a: 0 }, 0.3, { delay: 1.9 });
      inputLock = 2.1; Sound.play('whistle', { delay: 0.3 });
    }

    function process(evs) {
      tapCache = null;
      evs.forEach(function (e) {
        switch (e.t) {
          case 'move': {
            var p0 = cellXY(e.cell), pts = [];
            if (!e.lift) e.path.forEach(function (ci) { pts.push(cellXY(ci)); }); else pts.push(p0);
            var lastP = pts[pts.length - 1];
            pts.push({ x: lastP.x, y: L.by - L.cell * 0.35 });
            var m = { c: e.color, pts: pts, seg: 0, t: 0, x: p0.x, y: p0.y, lift: e.lift, hop: 0, phase: 'walk' };
            if (e.to === 'bus') m.target = { type: 'bus', bus: e.bus, seat: e.seat };
            else { m.target = { type: 'bench', slot: e.slot }; benchVis[e.slot] = { c: e.color, m: m, sq: 0 }; benchUsed++; }
            movers.push(m);
            break;
          }
          case 'benchboard': {
            var bv = benchVis[e.slot];
            if (bv && bv.m && !bv.m.done) {
              bv.m.target = { type: 'bus', bus: e.bus, seat: e.seat };
              if (bv.m.phase === 'jump') { bv.m.phase = 'hold'; bv.m.hop = 0; }
            } else {
              var sp = { x: L.slotX[e.slot], y: L.benchY };
              movers.push({ c: e.color, pts: [sp], seg: 0, t: 0, x: sp.x, y: sp.y, hop: 0, phase: 'hold', target: { type: 'bus', bus: e.bus, seat: e.seat }, fromBench: true });
            }
            benchVis[e.slot] = null;
            break;
          }
          case 'parkboard': {
            var k = parkedVis.indexOf(e.color); if (k >= 0) parkedVis.splice(k, 1);
            movers.push({ c: e.color, pts: [{ x: expressX, y: L.tramY }], seg: 0, t: 0, x: expressX, y: L.tramY, hop: 0, phase: 'hold', target: { type: 'bus', bus: e.bus, seat: e.seat }, fromBench: true, fromExpress: true });
            break;
          }
          case 'park': {
            var from = { x: L.slotX[e.slot], y: L.benchY };
            benchVis[e.slot] = null;
            movers.push({ c: e.color, pts: [from], seg: 0, t: 0, x: from.x, y: from.y, hop: 0, phase: 'hold', target: { type: 'express' }, fromBench: true, delay: 0.5 + e.slot * 0.08 });
            break;
          }
          case 'arrive': syncTrams(false); break;
          case 'reveal': {
            vis[e.cell].reveal = G.t; Sound.play('reveal', { vol: 0.5, minGap: 0.15 });
            var rp = cellXY(e.cell); Art.burst(G.fx, rp.x, rp.y, 8, 'star', ['#FFD24A', '#FFFFFF'], { min: 60, max: 180, g: 0, size: 6, life: 0.5 });
            Art.ring(G.fx, rp.x, rp.y, '#FFFFFF', L.cell * 0.3, 0.45);
            Sound.meow('meow_chirp', 0.35, panOf(rp.x));
            break;
          }
          case 'melt': {
            vis[e.cell].melt = G.t; Sound.play('melt', { vol: 0.6, minGap: 0.08, rate: U.rand(0.95, 1.1) });
            var mp = cellXY(e.cell);
            Art.burst(G.fx, mp.x, mp.y, 10, 'shard', ['#DDF3FF', '#FFFFFF', '#A9D8F5'], { min: 120, max: 320, g: 600, size: 7, life: 0.55 });
            Art.ring(G.fx, mp.x, mp.y, '#BDE6FF', L.cell * 0.35, 0.4);
            break;
          }
          case 'wake': vis[e.cell].wake = G.t; Sound.play('meow_yawn', { vol: 0.45, minGap: 0.3 }); break;
          case 'sleeptick': vis[e.cell].tick = G.t; break;
          case 'win': pendingWin = true; break;
          case 'lose': pendingLose = e.reason; break;
        }
      });
      syncTrams(false);
      persist();
    }

    function cellAt(x, y) {
      var c = Math.floor((x - L.bx) / L.cell), r = Math.floor((y - L.by) / L.cell);
      if (c < 0 || r < 0 || c >= lv.cols || r >= lv.rows) return -1;
      return r * lv.cols + c;
    }
    /** touch assist: if the finger lands near (but not on) a tappable cat, snap to the closest one */
    function assist(x, y, i) {
      var tset = tappableSet();
      if (i >= 0 && tset[i]) return i;
      var best = -1, bd = L.cell * 0.62;
      for (var k in tset) { var p = cellXY(+k), d = U.dist(x, y, p.x, p.y); if (d < bd) { bd = d; best = +k; } }
      return best >= 0 ? best : i;
    }
    s.onUp = function (x, y) {
      var onBoard = x > L.bx - 20 && x < L.bx + lv.cols * L.cell + 20 && y > L.by - 20 && y < L.by + lv.rows * L.cell + 20;
      if (onBoard) { Art.jellyFx(G.fx, x, y, Math.max(70, L.cell * 0.95)); Sound.jelly(U.rand(0.94, 1.08), 0.75); }
      if (ended || inputLock > 0 || G.wipe.on) return;
      idleT = 0; hintCell = -1;
      if (tut && tut.key !== 'tut1' && tut.a > 0.5) dismissTut();
      var i = cellAt(x, y);
      if (!liftMode) i = assist(x, y, i);
      if (i < 0 || st.cats[i] < 0) return;
      var p = cellXY(i);
      if (liftMode) { doLift(i); return; }
      if (st.over) return;
      if (!MX.canTap(lv, st, i)) {
        vis[i].shake = 1; G.tw.add(vis[i], { shake: 0 }, 0.4);
        if (st.sleep[i]) { Sound.play('meow_q', { vol: 0.45 }); bubbles.push({ x: p.x, y: p.y - L.cell * 0.45, txt: 'Zzz…', t: 0 }); }
        else if (st.ice[i]) { Sound.play('blocked', { vol: 0.45, rate: 1.3 }); bubbles.push({ x: p.x, y: p.y - L.cell * 0.45, txt: '❄', t: 0 }); }
        else { Sound.play('blocked', { vol: 0.55 }); bubbles.push({ x: p.x, y: p.y - L.cell * 0.45, txt: '?', t: 0 }); }
        Native.vibrate(15);
        return;
      }
      var snap = MX.cloneState(st);
      var res = MX.tap(lv, st, i);
      if (!res.ok) {
        if (res.reason === 'benchfull') { shakeBench = 1; Sound.play('blocked'); Native.vibrate(30); vis[i].shake = 1; G.tw.add(vis[i], { shake: 0 }, 0.4); }
        return;
      }
      hist.push(snap); if (hist.length > 30) hist.shift();
      Sound.play('tap', { rate: U.rand(0.95, 1.12), vol: 0.45 });
      Art.burst(G.fx, p.x, p.y - L.cell * 0.3, 4, 'heart', ['#FF8FB1', '#FFB3CC', '#FFD1DE'], { min: 40, max: 120, g: -120, size: 7, life: 0.65 });
      if (res.events[0].to === 'bus') {
        combo = (G.t - lastBoard < 2.6) ? combo + 1 : 1; lastBoard = G.t;
        if (combo > maxCombo) maxCombo = combo;
        if (combo >= 2) comboFx(combo);
        Native.vibrate(Math.min(40, 10 + combo * 3));
      } else {
        combo = 0; Native.vibrate(10);
        if (n === 2 && !Save.d.tut.tut2) { tut = { key: 'tut2', a: 0 }; G.tw.add(tut, { a: 1 }, 0.3); }
      }
      if (tut && tut.key === 'tut1') dismissTut();
      process(res.events);
    };
    function comboFx(c) {
      var words = T('comboWords');
      s.comboShow = { txt: words[Math.min(words.length - 1, Math.floor((c - 2) / 2))] + ' ×' + c, t: 0, c: c };
      Sound.play('combo_' + Math.min(5, c - 1), { vol: 0.65 });
      if (c % 3 === 0) Sound.meow('meow_happy2', 0.5);
      Missions.add('combo', c, true);
      if (c === FEVER_AT && fever <= 0) startFever();
      else if (c > FEVER_AT && fever > 0) fever = FEVER_TIME;
    }
    function startFever() {
      fever = FEVER_TIME; s.feverIn = 0; G.tw.add(s, { feverIn: 1 }, 0.4, { ease: U.ease.outBack });
      Sound.play('fever'); Sound.meow('meow_happy', 0.6); Sound.rate(1.06); G.shake(6); Native.vibrate(30);
      Art.burst(G.fx, G.cx, L.tramY, 30, 'star', ['#FFE36A', '#FF9EC0', '#FFFFFF'], { min: 150, max: 450, size: 9, life: 0.9, drag: 1.5 });
    }

    function useBooster(kind) {
      if (ended || inputLock > 0 || st.over) return;
      var b = BOOST[kind];
      if (n < b.unlock) { G.toast('Lv.' + b.unlock); return; }
      if (kind === 'seat' && seatUsed) { G.toast(T('seatUsed')); return; }
      if (kind === 'undo' && !hist.length) { G.toast(T('nothingUndo')); return; }
      if (Save.d.boosters[kind] <= 0) { boosterBuyPopup(kind); return; }
      if (kind === 'lift') { liftMode = !liftMode; if (liftMode) Sound.play('booster'); return; }
      Save.d.boosters[kind]--; Save.save(); Missions.add('booster', 1);
      if (kind === 'seat') {
        MX.addBenchSlot(st); benchVis.push(null); seatUsed = true; layoutBench(); tapCache = null;
        Sound.play('seat'); Native.vibrate(20);
        Art.burst(G.fx, L.slotX[L.slotX.length - 1], L.benchY, 12, 'star', ['#FFD24A', '#FF9EC0'], { size: 8, life: 0.6 });
      } else {
        st = hist.pop(); rebuild(); Sound.play('undo'); Native.vibrate(20); combo = 0;
      }
      persist();
    }
    function doLift(i) {
      if (Save.d.boosters.lift <= 0) { liftMode = false; return; }
      var snap = MX.cloneState(st);
      var res = MX.tap(lv, st, i, true);
      if (!res.ok) { Sound.play('blocked'); if (res.reason === 'benchfull') G.toast(T('failed')); return; }
      Save.d.boosters.lift--; Save.save(); Missions.add('booster', 1);
      hist.push(snap); liftMode = false;
      Sound.play('lift'); Sound.meow('meow_chirp', 0.5); Native.vibrate(20);
      if (res.events[0].to === 'bus') { combo = (G.t - lastBoard < 2.6) ? combo + 1 : 1; lastBoard = G.t; maxCombo = Math.max(maxCombo, combo); }
      process(res.events);
    }

    s.update = function (dt) {
      inputLock = Math.max(0, inputLock - dt);
      if (fever > 0) { fever -= dt; if (fever <= 0) { fever = 0; Sound.rate(1); } }
      if (!ended && !st.over && !G.popups.length && inputLock <= 0 && !movers.length && !liftMode) {
        idleT += dt;
        if (idleT > HINT_IDLE && hintCell < 0 && !(tut && tut.key === 'tut1')) {
          hintCell = MX.hint(lv, st);
          if (hintCell >= 0 && !hintShown) { Sound.play('hint', { vol: 0.5 }); hintShown = true; }
        }
      }
      trams.forEach(function (t) {
        if (t.dep) {
          t.vx = Math.min(1400, t.vx + 1800 * dt); t.x -= t.vx * dt; t.spin -= t.vx * dt * 0.05;
          if (Math.random() < 0.18 && t.x > -150) G.fx.push({ x: t.x + 120 * t.sc, y: L.tramY + 50, vx: U.rand(20, 80), vy: U.rand(-50, -20), g: 0, rot: 0, size: U.rand(6, 10), col: 'rgba(255,255,255,0.85)', kind: 'puff', life: 0.45, max: 0.45, fade: 0.4, grow: 0.8 });
          return;
        }
        var px = t.x;
        t.x += (t.tx - t.x) * Math.min(1, dt * 9);
        t.spin -= (t.x - px) * 0.05;
        t.sc += (t.ts - t.sc) * Math.min(1, dt * 9);
        var arrivedNow = t.q === 0 && Math.abs(t.x - t.tx) < 40;
        if (arrivedNow && !t.wasHead) { t.wasHead = true; t.squash = 1; G.tw.add(t, { squash: 0 }, 0.45, { ease: U.ease.outElastic }); }
        t.arrived = arrivedNow;
        if (t.bus < st.bi) t.want = true;
        if (t.want && t.riders[0] >= 0 && t.riders[1] >= 0 && t.riders[2] >= 0 &&
            !movers.some(function (m) { return m.target.type === 'bus' && m.target.bus === t.bus; })) {
          t.happyT = (t.happyT || 0) + dt;
          if (t.happyT > 0.18) {
            t.dep = true; t.vx = 60; Sound.play('whistle', { vol: 0.6 }); Sound.play('chug', { vol: 0.35 }); Native.vibrate(20);
            Art.burst(G.fx, t.x + 90, L.tramY - 80, 4, 'puff', ['rgba(255,255,255,0.9)'], { min: 20, max: 60, g: -40, size: 10, life: 0.7, grow: 0.8 });
            Art.burst(G.fx, t.x, L.tramY - 50, 5, 'heart', ['#FF8FB1', '#FFB3CC'], { min: 50, max: 140, g: -120, size: 8, life: 0.9 });
            bubbles.push({ x: t.x, y: L.tramY - 100, txt: U.pick(['♪', '♡', 'Nya~', '♪♪']), t: 0 });
            syncTrams(false);
          }
        }
      });
      trams = trams.filter(function (t) { return !(t.dep && t.x < -400); });
      var expNeeded = parkedVis.length || movers.some(function (m) { return m.target.type === 'express' || m.fromExpress; });
      expressX += ((expNeeded ? G.cx - 280 : -320) - expressX) * Math.min(1, dt * 5);
      for (var k = movers.length - 1; k >= 0; k--) {
        var m = movers[k];
        if (m.delay) { m.delay -= dt; if (m.delay > 0) continue; m.delay = 0; }
        if (m.phase === 'walk') {
          var a = m.pts[m.seg], b = m.pts[m.seg + 1];
          if (!b) { m.phase = 'hold'; continue; }
          var segDur = m.lift ? 0.35 : 0.055 + (m.seg === m.pts.length - 2 ? 0.05 : 0);
          m.t += dt / segDur;
          if (m.t >= 1) { m.seg++; m.t = 0; m.x = b.x; m.y = b.y; continue; }
          m.x = U.lerp(a.x, b.x, m.t); m.y = U.lerp(a.y, b.y, m.t); m.hop = Math.sin(m.t * Math.PI) * (m.lift ? 0 : 6);
          continue;
        }
        if (m.phase === 'hold') {
          var ready = true;
          if (m.target.type === 'bus') { var tr = tramFor(m.target.bus); ready = tr && tr.arrived; }
          if (!ready) { m.hop = Math.abs(Math.sin(G.t * 8 + k)) * 6; continue; }
          m.phase = 'jump'; m.t = 0; m.sx = m.x; m.sy = m.y;
          continue;
        }
        var tgt;
        if (m.target.type === 'bus') { var tr2 = tramFor(m.target.bus); tgt = tr2 ? seatXY(tr2, m.target.seat) : { x: G.cx, y: L.tramY }; }
        else if (m.target.type === 'bench') tgt = { x: L.slotX[m.target.slot], y: L.benchY };
        else tgt = { x: expressX, y: L.tramY };
        m.t += dt / (m.lift ? 0.5 : 0.3);
        var tt = Math.min(1, m.t), e = U.ease.inOutQuad(tt);
        m.x = U.lerp(m.sx, tgt.x, e); m.y = U.lerp(m.sy, tgt.y, e) - Math.sin(tt * Math.PI) * (m.lift ? 60 : 70);
        m.hop = 0;
        if (Math.random() < 0.5) G.fx.push({ x: m.x + U.rand(-8, 8), y: m.y + U.rand(-8, 8), vx: 0, vy: 20, g: 0, rot: 0, vr: 0, size: U.rand(3, 5), col: fever > 0 ? '#FFE36A' : 'rgba(255,255,255,0.9)', kind: 'star', life: 0.35, max: 0.35, fade: 0.3 });
        if (tt >= 1) {
          if (m.target.type === 'bus' && !tramFor(m.target.bus)) { m.phase = 'hold'; continue; }
          m.done = true; movers.splice(k, 1);
          if (m.target.type === 'bus') {
            var tr3 = tramFor(m.target.bus);
            tr3.riders[m.target.seat] = m.c; tr3.pop = 1;
            // rising pitch while a combo is running = musical "hand feel"
            var cr = 1 + 0.06 * Math.min(Math.max(0, combo - 1), 10);
            Sound.play('board', { rate: cr * U.rand(0.99, 1.01), vol: 0.55 }); Sound.meow(null, 0.6, panOf(tgt.x));
            Art.burst(G.fx, tgt.x, tgt.y - 20, 4, 'heart', ['#FF8FB1', '#FFB3CC'], { min: 40, max: 120, g: -100, size: 7, life: 0.7 });
            if (fever > 0 && feverFish < 20) { feverFish += 1; Art.floatText(G.fx, tgt.x, tgt.y - 40, '+1', '#FFE36A', 26); }
          } else if (m.target.type === 'bench') {
            var bv = benchVis[m.target.slot]; if (bv) { bv.m = null; bv.sq = 1; }
            Sound.play('bench', { vol: 0.65 });
          } else { parkedVis.push(m.c); Sound.play('pop', { vol: 0.5 }); }
        }
      }
      benchVis.forEach(function (b) { if (b && b.sq > 0) b.sq = Math.max(0, b.sq - dt * 4); });
      trams.forEach(function (t) { if (t.pop) t.pop = Math.max(0, t.pop - dt * 4); });
      bubbles.forEach(function (b) { b.t += dt; }); bubbles = bubbles.filter(function (b) { return b.t < 1.1; });
      if (s.comboShow) { s.comboShow.t += dt; if (s.comboShow.t > 1.2) s.comboShow = null; }
      if (shakeBench > 0) shakeBench = Math.max(0, shakeBench - dt * 2.5);
      if (!ended && pendingWin && !movers.length && !trams.length) { ended = true; if (fever > 0) { fever = 0; Sound.rate(1); } G.tw.wait(0.25, win); }
      if (!ended && pendingLose && !movers.length && !G.popups.length) {
        if (!s.loseT) { s.loseT = G.t; Sound.play('meow_sad', { vol: 0.65 }); Sound.play('shake', { vol: 0.6 }); Native.vibrate(60); G.shake(14); shakeBench = 1; }
        if (G.t - s.loseT > 0.8) { s.loseT = 0; var why = pendingLose; pendingLose = null; losePopup(why); }
      }
    };

    s.draw = function (c) {
      var VW = G.VW, VH = G.VH, cx = G.cx;
      Art.scenery(c, VW, L.railY + 30, TH, G.t, L.railY + 30);
      c.fillStyle = TH.ground; c.fillRect(0, L.railY + 28, VW, VH);
      c.fillStyle = '#D2B49A'; c.fillRect(0, L.railY - 6, VW, 12); c.fillStyle = '#A6836B'; for (var rx = 0; rx < VW; rx += 46) c.fillRect(rx, L.railY + 2, 26, 10);
      c.fillStyle = '#EEDCCB'; c.fillRect(0, L.railY + 12, VW, 22); c.strokeStyle = Art.OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(0, L.railY + 12); c.lineTo(VW, L.railY + 12); c.stroke();
      c.fillStyle = '#FFD24A'; for (var px = 0; px < VW; px += 40) c.fillRect(px, L.railY + 14, 20, 5);
      if (expressX > -300) {
        Art.tram(c, expressX, L.tramY + 26, 150, Art.EXPRESS, [-1, -1, -1], {});
        if (parkedVis.length) { Art.ell(c, expressX + 62, L.tramY - 24, 24, 24); c.fillStyle = '#FF5A6E'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#FFF'; c.stroke(); U.text(c, String(parkedVis.length), expressX + 62, L.tramY - 23, 26, '#FFFFFF'); }
      }
      trams.slice().sort(function (a, b) { return b.bus - a.bus; }).forEach(function (t) {
        var full = t.riders[0] >= 0 && t.riders[1] >= 0 && t.riders[2] >= 0;
        var bounce = t.pop ? Math.sin(t.pop * Math.PI) * 0.04 : 0;
        Art.tram(c, t.x, L.tramY + (1 - t.sc) * 56, TW * t.sc * (1 + bounce), lv.bus[t.bus], t.riders, { t: G.t, happy: full, squash: t.squash, spin: t.spin, glow: fever > 0 && t.q === 0 ? 0.5 + 0.5 * Math.sin(G.t * 10) : 0 });
      });
      drawHud(c);
      drawBench(c);
      drawBoard(c);
      movers.forEach(function (m) {
        var sz = L.cell * 0.95;
        if (m.fromBench) sz = L.slotS;
        else if (m.phase === 'jump' && m.target.type === 'bus') sz = U.lerp(L.cell * 0.95, 52, Math.min(1, m.t));
        else if (m.phase === 'jump' && m.target.type === 'bench') sz = U.lerp(L.cell * 0.95, L.slotS, Math.min(1, m.t));
        if (m.lift) { c.strokeStyle = Art.OUT; c.lineWidth = 2.5; c.beginPath(); c.moveTo(m.x, m.y - sz * 0.4); c.lineTo(m.x + 6, m.y - sz * 0.95); c.stroke(); Art.icon(c, 'balloon', m.x + 6, m.y - sz * 1.15, sz * 0.6); }
        var sq = 1 + Math.sin(G.t * 30) * 0.04;
        G.drawCatSprite(m.c, 'happy', m.x, m.y - m.hop, sz, 1 / sq, sq);
      });
      bubbles.forEach(function (b) { Art.bubble(c, b.x, b.y - b.t * 30, b.txt, 26, { scale: Math.min(1, b.t * 6) }); });
      if (s.comboShow) {
        var cs = s.comboShow, kk = U.ease.outBack(Math.min(1, cs.t * 4)), a = Math.min(1, (1.2 - cs.t) * 4);
        c.save(); c.globalAlpha = a; c.translate(cx, L.tramY - 10 - cs.t * 40); c.scale(kk, kk); c.rotate(-0.05);
        U.text(c, cs.txt, 0, 0, 40 + Math.min(20, cs.c * 2), '#FFFFFF', { stroke: ['#FF8FB1', '#FFB347', '#8EC9F5', '#B48CF0', '#FF5A6E'][Math.min(4, Math.floor((cs.c - 2) / 2))], sw: 11 });
        Art.symbol(c, 'sparkle', -150, -20, 12, '#FFE07A'); Art.symbol(c, 'sparkle', 150, 14, 9, '#FFFFFF');
        c.restore();
      }
      if (fever > 0) drawFever(c);
      drawBoosters(c);
      if (liftMode) {
        c.save(); c.fillStyle = 'rgba(58,40,64,0.32)'; c.fillRect(0, 0, VW, L.by - 10); c.restore();
        U.text(c, T('selectCat'), cx, L.by - 34, 30, '#FFFFFF', { stroke: Art.OUT, sw: 8 });
      }
      if (tut) drawTut(c);
      if (s.banner && s.banner.a > 0.01) {
        c.save(); c.globalAlpha = s.banner.a; c.translate(cx, L.benchY + 56 + s.banner.y);
        U.rr(c, -150, -30, 300, 60, 30); c.fillStyle = 'rgba(255,255,255,0.95)'; c.fill(); c.lineWidth = 3; c.strokeStyle = Art.OUT; c.stroke();
        U.text(c, T('level') + ' ' + n, -20, 1, 30, Art.OUT);
        var best = Save.d.stars[n] || 0; for (var si = 0; si < 3; si++) Art.bigStar(c, 70 + si * 26, 0, 11, si < best ? 1 : 0);
        c.restore();
      }
      if (s.splash && s.splash.a > 0.01) drawSplash(c);
      Art.ambient(c, s.amb, VW, L.railY, TH, G.dt, G.t, TH.fx === 'snow' ? 18 : 10);
    };

    function drawFever(c) {
      var VW = G.VW, VH = G.VH, k = s.feverIn || 1, a = Math.min(1, fever / 0.6);
      c.save();
      var g = c.createRadialGradient(G.cx, VH / 2, VH * 0.35, G.cx, VH / 2, VH * 0.75);
      g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(1, 'rgba(255,200,90,' + (0.28 * a) + ')');
      c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      c.globalAlpha = a; c.translate(G.cx, L.tramY - 112); c.scale(k, k); c.rotate(Math.sin(G.t * 6) * 0.03);
      U.rr(c, -140, -24, 280, 48, 24); var gg = c.createLinearGradient(-140, 0, 140, 0);
      ['#FF8FB1', '#FFB347', '#FFE36A', '#7FD6B8', '#8EC9F5', '#C2ACF3'].forEach(function (col, i) { gg.addColorStop(i / 5, col); });
      c.fillStyle = gg; c.fill(); c.lineWidth = 3; c.strokeStyle = Art.OUT; c.stroke();
      U.text(c, T('fever') + ' ' + Math.ceil(fever), 0, 1, 24, '#FFFFFF', { stroke: Art.OUT, sw: 6 });
      c.restore();
    }

    function drawHud(c) {
      var y = L.hudY, cx = G.cx, type = lv.type, label = T('level') + ' ' + n;
      UI.btn('pause', cx - 340, y, 80, 74, '#B7A6E0', null, pauseGame, { icon: 'pause', depth: 6 });
      U.font(c, 32); var w = Math.max(200, c.measureText(label).width + 56);
      U.rr(c, cx - w / 2, y + 6, w, 60, 30); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = Art.OUT; c.stroke();
      U.text(c, label, cx, y + 37, 32, Art.OUT);
      if (type !== 'normal') {
        var bl = T(type); U.font(c, 20); var bw = c.measureText(bl).width + 26;
        U.rr(c, cx - bw / 2, y + 56, bw, 30, 15); c.fillStyle = type === 'super' ? '#B48CF0' : '#FF5A6E'; c.fill(); c.lineWidth = 3; c.stroke();
        U.text(c, bl, cx, y + 72, 20, '#FFFFFF');
      }
      if (Save.d.streak >= 2) { Art.icon(c, 'fire', cx - 232, y + 38, 32); U.text(c, '' + Save.d.streak, cx - 208, y + 40, 22, '#E8603F', { stroke: '#FFFFFF', sw: 5 }); }
      var rx = cx + 252;
      U.rr(c, rx - 84, y + 6, 172, 60, 30); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = Art.OUT; c.stroke();
      Art.tram(c, rx - 44, y + 40, 58, 0, null);
      U.text(c, String(Math.max(0, lv.bus.length - st.bi)), rx + 34, y + 37, 32, Art.OUT);
      var nx = [];
      for (var b = st.bi + 1; b < Math.min(lv.bus.length, st.bi + 4); b++) nx.push(lv.bus[b]);
      if (nx.length) {
        var chipY = y + 96, cw = 44, x0 = cx + 252 - (nx.length - 1) * cw / 2;
        U.text(c, '▶', x0 - 34, chipY, 20, U.rgba(Art.OUT, 0.6));
        nx.forEach(function (col, k) {
          var px = x0 + k * cw, pal = Art.CATS[col];
          Art.ell(c, px, chipY, 18 - k * 2, 18 - k * 2); c.fillStyle = pal.car; c.fill(); c.lineWidth = 3; c.strokeStyle = Art.OUT; c.stroke();
          Art.symbol(c, pal.sym, px, chipY, 10 - k, U.shade(pal.dark, -0.2));
        });
      }
    }

    function drawBench(c) {
      var nS = st.benchArr.length, y = L.benchY, x0 = L.slotX[0] - L.slotS * 0.62, x1 = L.slotX[nS - 1] + L.slotS * 0.62;
      c.save(); c.translate(Math.sin(G.t * 60) * 8 * shakeBench, 0);
      U.rr(c, x0, y - 20, x1 - x0, 20, 10); c.fillStyle = '#D4A77E'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = Art.OUT; c.stroke();
      U.rr(c, x0 - 8, y + 30, x1 - x0 + 16, 18, 9); c.fillStyle = '#C0916A'; c.fill(); c.stroke();
      var cnt = MX.benchCount(st), warn = cnt >= nS - 1 && !st.won;
      for (var k = 0; k < nS; k++) {
        Art.cushion(c, L.slotX[k], y, L.slotS, warn && benchVis[k] === null, G.t, helper && k === nS - 1 - (seatUsed ? 1 : 0));
        var b = benchVis[k];
        if (b && !b.m) {
          var sq = 1 + b.sq * 0.15, br = Math.sin(G.t * 2.4 + k) * 0.015;
          G.drawCatSprite(b.c, warn ? 'sad' : ((G.t + k) % 4 < 0.15 ? 'blink' : 'open'), L.slotX[k], y - 4, L.slotS * 0.92, sq * (1 - br), (1 / sq) * (1 + br));
        }
      }
      if (warn && cnt === nS) { c.globalAlpha = 0.5 + 0.5 * Math.sin(G.t * 10); U.text(c, '!', x1 + 22, y, 44, '#FF5A6E', { stroke: '#FFFFFF', sw: 8 }); c.globalAlpha = 1; }
      c.restore();
    }

    function drawBoard(c) {
      var cols = lv.cols, rows = lv.rows, cs = L.cell, bx = L.bx, by = L.by, tset = tappableSet();
      U.rr(c, bx - 10, by - 10, cols * cs + 20, rows * cs + 20, 28); c.fillStyle = 'rgba(106,74,85,0.16)'; c.fill();
      U.rr(c, bx - 10, by - 16, cols * cs + 20, rows * cs + 22, 28); c.fillStyle = TH.board; c.fill(); c.lineWidth = 3.6; c.strokeStyle = fever > 0 ? '#FFB347' : Art.OUT; c.stroke();
      for (var ec = 0; ec < cols; ec++) { c.fillStyle = 'rgba(255,255,255,0.8)'; var ax = bx + (ec + 0.5) * cs; c.beginPath(); c.moveTo(ax - 8, by - 4); c.lineTo(ax, by - 13); c.lineTo(ax + 8, by - 4); c.fill(); }
      var r, cc, i;
      for (r = 0; r < rows; r++) for (cc = 0; cc < cols; cc++) {
        i = r * cols + cc; if (lv.walls[i]) continue;
        U.rr(c, bx + cc * cs + 2, by + r * cs + 2, cs - 4, cs - 4, cs * 0.24); c.fillStyle = (r + cc) % 2 ? TH.tile[1] : TH.tile[0]; c.fill();
        if (st.cats[i] < 0 && (r + cc) % 3 === 0) Art.symbol(c, 'paw', bx + (cc + 0.5) * cs, by + (r + 0.5) * cs, cs * 0.12, U.rgba(Art.OUT, 0.07));
      }
      for (r = 0; r < rows; r++) for (cc = 0; cc < cols; cc++) {
        i = r * cols + cc;
        var p = { x: bx + (cc + 0.5) * cs, y: by + (r + 0.5) * cs };
        if (lv.walls[i]) { Art.obstacle(c, p.x, p.y, cs * 0.9, (i * 7 + n) % 3, TH); continue; }
        var col = st.cats[i]; if (col < 0) continue;
        var v = vis[i], pop = v.pop, sh = v.shake ? Math.sin(G.t * 50) * 7 * v.shake : 0;
        var tap = tset[i], sleep = st.sleep[i], ice = st.ice[i], size = cs * 1.14;
        if (i === hintCell) {
          var hp = 0.5 + 0.5 * Math.sin(G.t * 6);
          c.save(); c.globalAlpha = 0.35 + hp * 0.4; c.fillStyle = '#FFF2A8'; U.rr(c, p.x - cs / 2 + 2, p.y - cs / 2 + 2, cs - 4, cs - 4, cs * 0.24); c.fill(); c.restore();
        }
        if (st.hidden[i]) { G.drawCatSprite('box', 'x', p.x + sh, p.y, cs * 1.07, pop, pop); continue; }
        var rv = G.t - v.reveal, rs = rv < 0.35 ? U.ease.outBack(rv / 0.35) : 1;
        var mv = G.t - v.melt; if (mv < 0.4) rs *= U.ease.outElastic(Math.min(1, mv / 0.4)) * 0.15 + 0.85 + 0.15 * (1 - Math.min(1, mv / 0.4));
        var eyes = sleep ? 'sleep' : ((G.t + v.blink) % 4.2 < 0.13 ? 'blink' : 'open');
        if (G.t - v.wake < 0.8 || mv < 0.8) eyes = 'wide';
        if (pendingLose || st.lost) eyes = 'sad';
        var breath = ice ? 0 : Math.sin(G.t * (sleep ? 1.6 : 2.6) + v.ph) * (sleep ? 0.03 : 0.018);
        var bob = tap && !sleep ? Math.sin(G.t * 3 + v.ph) * 0.02 : 0;
        if (i === hintCell) bob += Math.abs(Math.sin(G.t * 7)) * 0.06;
        if (tap && !sleep) { Art.ell(c, p.x, p.y + cs * 0.38, cs * 0.36, cs * 0.1); c.fillStyle = 'rgba(255,214,120,0.55)'; c.fill(); }
        G.drawCatSprite(col, eyes, p.x + sh, p.y + (tap && !sleep ? -2 : 0), size, pop * rs * (1 + bob - breath * 0.5), pop * rs * (1 - bob + breath), 0, tap || ice ? 1 : 0.82);
        if (ice) Art.ice(c, p.x + sh, p.y, cs * pop, G.t);
        if (i === hintCell) {
          c.save(); c.translate(p.x + cs * 0.28, p.y + cs * 0.3 + Math.sin(G.t * 6) * 6); c.rotate(-0.35);
          Art.ell(c, 0, 0, cs * 0.2, cs * 0.17); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3; c.strokeStyle = Art.OUT; c.stroke();
          Art.symbol(c, 'paw', 0, 2, cs * 0.11, '#FFB3C6'); c.restore();
        }
        if (sleep) {
          var tk = G.t - v.tick, bs = tk < 0.3 ? 1 + 0.4 * Math.sin(tk / 0.3 * Math.PI) : 1, zx = p.x + cs * 0.3, zy = p.y - cs * 0.36;
          Art.ell(c, zx, zy, cs * 0.17 * bs, cs * 0.17 * bs); c.fillStyle = '#9AA6F0'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#FFFFFF'; c.stroke();
          U.text(c, String(sleep), zx, zy + 1, cs * 0.22 * bs, '#FFFFFF');
          c.save(); c.globalAlpha = 0.5 + 0.5 * Math.sin(G.t * 2 + i); U.text(c, 'z', p.x - cs * 0.28, p.y - cs * 0.38 - (G.t * 10 % 8), cs * 0.18, '#9AA6F0', { stroke: '#FFF', sw: 4 }); c.restore();
        }
        if (liftMode) { c.save(); c.globalAlpha = 0.5 + 0.5 * Math.sin(G.t * 6); c.strokeStyle = '#FFD24A'; c.lineWidth = 5; U.rr(c, p.x - cs / 2 + 4, p.y - cs / 2 + 4, cs - 8, cs - 8, cs * 0.24); c.stroke(); c.restore(); }
      }
    }

    function drawBoosters(c) {
      var y = L.boostY, cx = G.cx, w = 136, gap = 34;
      ['seat', 'undo', 'lift'].forEach(function (k, idx) {
        var b = BOOST[k], x = cx + (idx - 1) * (w + gap) - w / 2, locked = n < b.unlock;
        var cnt = Save.d.boosters[k], active = k === 'lift' && liftMode, dis = locked || (k === 'seat' && seatUsed);
        var nearFull = !locked && k !== 'undo' && cnt > 0 && MX.benchCount(st) >= st.benchArr.length - 1 && !st.over && !dis;
        UI.btn('b_' + k, x, y, w, 92, locked ? '#D6CCD3' : active ? '#FFD24A' : '#FFFFFF', null, function () { useBooster(k); }, { icon: locked ? 'lock' : b.icon, iconSize: 64, depth: 6, disabled: dis, disabledFn: function () { useBooster(k); }, pop: active ? Math.sin(G.t * 8) * 0.04 : nearFull ? Math.max(0, Math.sin(G.t * 6)) * 0.05 : 0 });
        if (!locked) {
          var bx = x + w - 12, byy = y + 6;
          Art.ell(c, bx, byy, 22, 22); c.fillStyle = cnt > 0 ? '#FF5A6E' : '#7FD6B8'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#FFFFFF'; c.stroke();
          U.text(c, cnt > 0 ? String(cnt) : '+', bx, byy + 1, 24, '#FFFFFF');
        } else U.text(c, 'Lv.' + b.unlock, x + w / 2, y + 78, 18, U.rgba(Art.OUT, 0.7));
      });
    }

    function drawTut(c) {
      var a = tut.a; if (a <= 0.01) return;
      c.save(); c.globalAlpha = a;
      U.font(c, 30, 700);
      var lines = U.wrap(c, T(tut.key), 520), h = lines.length * 42 + 40, w = 600;
      var below = L.by + lv.rows * L.cell + 16;
      var py = tut.key === 'tutNext' ? L.benchY + 60 : (below + h < L.boostY - 8 ? below : L.by - h - 8);
      if (py < L.benchY + 40) py = L.benchY + 40;
      U.rr(c, G.cx - w / 2, py, w, h, 28); c.fillStyle = 'rgba(255,255,255,0.96)'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#FF9EC0'; c.stroke();
      Art.cat(c, G.cx - w / 2 + 10, py + 6, 84, Art.MOCHI, { headOnly: true, eyes: 'happy', acc: 'conductor' });
      U.font(c, 30, 700); c.fillStyle = Art.OUT; c.textAlign = 'center'; c.textBaseline = 'middle';
      lines.forEach(function (l, i) { c.fillText(l, G.cx + 20, py + 40 + i * 42); });
      if (tut.key === 'tut1') {
        var cc = MX.curColor(lv, st), tset = tappableSet(), best = -1;
        for (var k in tset) if (st.cats[k] === cc) { best = +k; break; }
        if (best >= 0) {
          var p = cellXY(best), bob = Math.sin(G.t * 6) * 10, rr = L.cell * 0.55 + Math.sin(G.t * 6) * 4;
          c.strokeStyle = '#FFD24A'; c.lineWidth = 6; Art.ell(c, p.x, p.y, rr, rr); c.stroke();
          c.save(); c.translate(p.x + 26, p.y + 34 + bob); c.rotate(-0.35);
          Art.ell(c, 0, 0, 26, 22); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = Art.OUT; c.stroke();
          Art.symbol(c, 'paw', 0, 2, 14, '#FFB3C6'); c.restore();
        }
      }
      c.restore();
    }
    function drawSplash(c) {
      var sp = s.splash, type = lv.type;
      c.save(); c.globalAlpha = sp.a;
      c.fillStyle = 'rgba(58,40,64,0.42)'; c.fillRect(0, 0, G.VW, G.VH);
      c.translate(G.cx, G.VH * 0.42); c.scale(sp.s, sp.s);
      U.rr(c, -320, -110, 640, 220, 44); c.fillStyle = type === 'super' ? '#B48CF0' : '#FF7E8A'; c.fill(); c.lineWidth = 5; c.strokeStyle = Art.OUT; c.stroke();
      Art.cat(c, -250, -96, 110, type === 'super' ? 7 : 5, { headOnly: true, eyes: 'wide' });
      U.text(c, T(type === 'super' ? 'superLevel' : 'hardLevel'), 20, -30, 56, '#FFFFFF', { stroke: Art.OUT, sw: 12, maxW: 520 });
      U.text(c, T(type === 'super' ? 'superSub' : 'hardSub') + (lv.bench === 4 ? ' · ' + T('bench4') : ''), 20, 50, 30, '#FFF1A8', { stroke: Art.OUT, sw: 8, maxW: 520 });
      c.restore();
    }

    function pauseGame() {
      if (ended) return;
      G.settingsPopup({ retry: restart, home: function () { G.go(G.HomeScene); } });
    }
    function restart() { Save.d.inprog = null; Save.save(); G.go(GameScene, n); }
    s.onBack = function () { if (liftMode) { liftMode = false; return; } pauseGame(); };
    s.onPause = function () { persist(); if (!ended && !G.popups.length && !Native.busy) pauseGame(); };

    function boosterUnlockPopup(k) {
      Save.d.unlocked[k] = 1; Save.d.boosters[k] = Math.max(Save.d.boosters[k], 1) + 1; Save.save();
      var b = BOOST[k], p = {};
      p.draw = function (c) {
        var f = G.frame(p, 580, 520, T('boosterNew'), '#7FD6B8'), bob = Math.sin(G.t * 3) * 8;
        Art.ell(c, G.cx, f.y + 170 + bob, 80, 80); c.fillStyle = '#FFF1C9'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = Art.OUT; c.stroke();
        Art.icon(c, b.icon, G.cx, f.y + 170 + bob, 110);
        U.text(c, T(b.name), G.cx, f.y + 290, 40, Art.OUT);
        U.font(c, 26, 700); c.fillStyle = Art.OUT; c.textAlign = 'center';
        U.wrap(c, T(b.desc), f.w - 80).forEach(function (l, i) { c.fillText(l, G.cx, f.y + 345 + i * 36); });
        UI.btn('unok', G.cx - 140, f.y + f.h - 110, 280, 84, '#7FD6B8', T('ok') + ' ×2', function () { G.closePopup(p); });
        f.end();
      };
      G.pushPopup(p); Sound.play('star');
    }
    function boosterBuyPopup(k) {
      var b = BOOST[k], p = {};
      if (!s.adBoost) s.adBoost = {};
      p.draw = function (c) {
        var f = G.frame(p, 580, 560, T(b.name), '#8EC9F5');
        Art.icon(c, b.icon, G.cx, f.y + 150, 110);
        U.font(c, 26, 700); c.fillStyle = Art.OUT; c.textAlign = 'center';
        U.wrap(c, T(b.desc), f.w - 80).forEach(function (l, i) { c.fillText(l, G.cx, f.y + 250 + i * 36); });
        var can = Save.d.fish >= b.price;
        UI.btn('bbf', G.cx - 230, f.y + 320, 460, 90, can ? '#FFB347' : '#CFC4CC', T('buyFor', { n: b.price }) + '  (' + U.fmt(Save.d.fish) + ')', function () {
          if (!G.spend(b.price)) { G.toast(T('notEnough')); return; }
          Save.d.boosters[k]++; Save.save(); Sound.play('coin'); G.closePopup(p);
        }, { icon: 'fish', size: 28 });
        UI.btn('bba', G.cx - 230, f.y + 425, 460, 90, '#7FD6B8', T('watchAd') + ' · ' + T('free'), function () {
          Native.rewarded('booster_' + k, function (ok) { if (ok) { Save.d.boosters[k]++; Save.save(); s.adBoost[k] = 1; Sound.play('star'); G.closePopup(p); } });
        }, { icon: 'ad', size: 28, disabled: !!s.adBoost[k] });
        G.closeX('bbx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
        f.end();
      };
      G.pushPopup(p);
    }

    function failRecord() {
      Save.d.stats.losses++; Save.d.fails[n] = (Save.d.fails[n] || 0) + 1;
      if (Save.d.streak > 0) Save.d.streak = 0;
      Save.save();
    }
    function losePopup(reason) {
      var p = { closable: false }, cost = revives === 0 ? 120 : 200;
      p.draw = function (c) {
        var f = G.frame(p, 620, 720, T('reviveTitle'), '#FF8F8F'), y = f.y;
        U.text(c, reason === 'benchfull' ? T('failed') : T('failedNoMove'), G.cx, y + 90, 32, '#E8513B', { maxW: f.w - 60 });
        Art.tram(c, G.cx, y + 210, 230, Art.EXPRESS, [st.benchArr[0], st.benchArr[1], st.benchArr[2]], { t: G.t, happy: true });
        U.font(c, 26, 700); c.fillStyle = Art.OUT; c.textAlign = 'center';
        U.wrap(c, T('reviveDesc'), f.w - 80).forEach(function (l, i) { c.fillText(l, G.cx, y + 330 + i * 36); });
        if (Save.d.streak >= 2) { Art.icon(c, 'fire', f.x + 60, y + 90, 40); }
        var canRevive = revives < 2;
        UI.btn('rvad', G.cx - 240, y + 410, 480, 92, '#7FD6B8', T('reviveAd'), function () {
          Native.rewarded('revive', function (ok) { if (ok) { G.closePopup(p); revive(); } });
        }, { icon: 'ad', size: 30, disabled: !canRevive, shine: canRevive ? (G.t * 0.5) % 2.2 : 0 });
        UI.btn('rvf', G.cx - 240, y + 518, 480, 92, Save.d.fish >= cost ? '#FFB347' : '#CFC4CC', T('reviveFish', { n: cost }), function () {
          if (!G.spend(cost)) { G.toast(T('notEnough')); G.fishPopup(); return; }
          G.closePopup(p); revive();
        }, { icon: 'fish', size: 28, disabled: !canRevive });
        UI.btn('rvr', G.cx - 240, y + 626, 230, 70, '#B7A6E0', T('retry'), function () { failRecord(); G.closePopup(p); restart(); }, { icon: 'retry', size: 26, depth: 5 });
        UI.btn('rvh', G.cx + 10, y + 626, 230, 70, '#8EC9F5', T('home'), function () { failRecord(); Save.d.inprog = null; Save.save(); G.closePopup(p); G.go(G.HomeScene); }, { icon: 'home', size: 26, depth: 5 });
        f.end();
      };
      p.onBack = function () { };
      G.pushPopup(p);
      Sound.play('jingle_lose');
    }
    function revive() {
      revives++; ended = false; pendingLose = null;
      Sound.play('express'); Sound.meow('meow_happy');
      process(MX.reviveExpress(lv, st, 3));
      inputLock = 0.8;
    }

    function win() {
      var mult = lv.type === 'super' ? 3 : lv.type === 'hard' ? 2 : 1;
      var stars = G.starsFor(lv, benchUsed, revives), prevStars = Save.d.stars[n] || 0;
      Save.d.stats.wins++; Save.d.streak = (Save.d.streak || 0) + 1; Save.d.stats.bestStreak = Math.max(Save.d.stats.bestStreak || 0, Save.d.streak);
      var streak = Save.d.streak;
      var base = (10 + 2 * Math.min(ch, 10)) * mult, cb = maxCombo >= 8 ? 15 : maxCombo >= 5 ? 10 : maxCombo >= 3 ? 5 : 0;
      var starB = stars === 3 ? 10 : stars === 2 ? 4 : 0, strB = streak >= 2 ? Math.min(streak - 1, 5) * 3 : 0;
      var total = base + cb + starB + strB + feverFish;
      Save.d.level = Math.max(Save.d.level, n + 1);
      Save.d.stars[n] = Math.max(prevStars, stars);
      Save.d.stats.bestCombo = Math.max(Save.d.stats.bestCombo, maxCombo);
      Save.d.fails[n] = 0;
      Save.d.ads.winsSince++;
      Save.d.inprog = null; Save.save(true);
      Missions.add('win', 1); if (stars === 3) Missions.add('star3', 1);
      Sound.play('jingle_win'); Sound.meow('meow_happy', 0.7); Native.vibrate(40);
      Art.burst(G.fx, G.cx, G.VH * 0.3, 70, 'confetti', ['#FF9EC0', '#FFD24A', '#8EC9F5', '#7FD6B8', '#C2ACF3'], { min: 200, max: 750, size: 13, life: 1.8, up: 350, drag: 1.1 });
      Art.burst(G.fx, G.cx, G.VH * 0.3, 12, 'paw', ['#FFB3C6', '#FFFFFF'], { min: 150, max: 500, size: 10, life: 1.4, up: 250 });
      var p = { closable: false, claimed: false, dy: 70, st: [0, 0, 0], cnt: 0 };
      for (var si = 0; si < stars; si++) (function (si) {
        G.tw.add(p.st, (function () { var o = {}; o[si] = 1; return o; })(), 0.45, { delay: 0.5 + si * 0.35, ease: U.ease.outBack, done: function () {
          Sound.play('star_' + (si + 1)); Native.vibrate(15 + si * 10);
          if (p.fy) { var sx = G.cx + (si - 1) * 110, sy = p.fy + 40 - (si === 1 ? 20 : 0); Art.burst(G.fx, sx, sy, 14, 'star', ['#FFE36A', '#FFFFFF'], { min: 80, max: 260, size: 8, life: 0.7, drag: 2 }); Art.ring(G.fx, sx, sy, '#FFE36A', 30, 0.5); }
          if (si === 2) G.shake(6);
        } });
      })(si);
      G.tw.add(p, { cnt: total }, 0.9, { delay: 0.6 + stars * 0.35 });
      if (streak >= 2) G.tw.wait(0.6 + stars * 0.35 + 0.4, function () { Sound.play('streak', { vol: 0.8 }); });
      G.fishShown = Save.d.fish;
      function claim(k, then) {
        if (p.claimed) return; p.claimed = true;
        G.addFish(total * k, G.cx, p.fy + 420, p.fishAt.x, p.fishAt.y);
        G.tw.wait(1.1, then);
      }
      function next() {
        var chEnd = n % 20 === 0 && n <= 100;
        maybeInter(function () {
          if (chEnd) { G.closePopup(p); G.startStory('c' + (n / 20 - 1) + 'out', function () { G.go(G.HomeScene); }); }
          else G.go(GameScene, n + 1);
        });
      }
      function home() { maybeInter(function () { G.go(G.HomeScene); }); }
      p.draw = function (c) {
        var f = G.frame(p, 620, 880, T('clear'), '#7FD6B8'), y = f.y; p.fy = y;
        p.fishAt = G.fishPill(f.x + 30, y - 150);
        for (var k = 0; k < 3; k++) {
          var sx = G.cx + (k - 1) * 110, sy = y + 40 - (k === 1 ? 20 : 0), sz = k === 1 ? 46 : 38;
          Art.bigStar(c, sx, sy, sz, 0);
          var a = p.st[k]; if (a > 0) { c.save(); c.translate(sx, sy); c.scale(a, a); c.rotate((1 - a) * 0.6); Art.bigStar(c, 0, 0, sz, 1, true); c.restore(); }
        }
        Art.cat(c, G.cx, y + 200 + Math.abs(Math.sin(G.t * 4)) * -8, 170, Art.MOCHI, { acc: stars === 3 ? 'crown' : 'conductor', eyes: stars === 3 ? 'star' : 'happy', mouth: 'open', wave: Math.max(0, Math.sin(G.t * 6)) });
        var rows = [[T('reward') + (mult > 1 ? ' ×' + mult : ''), base], [T('combo') + ' ' + maxCombo, cb], [T('stars') + ' ★' + stars, starB]];
        if (strB) rows.push([T('streak', { n: streak }), strB]);
        if (feverFish) rows.push([T('fever'), feverFish]);
        rows.forEach(function (r, i) {
          var ry = y + 320 + i * 44, col = r[1] ? Art.OUT : U.rgba(Art.OUT, 0.4);
          U.text(c, r[0], f.x + 70, ry, 26, col, { align: 'left', maxW: 330 });
          U.text(c, '+' + r[1], f.x + f.w - 70, ry, 28, col, { align: 'right' });
        });
        var ly = y + 320 + rows.length * 44;
        c.strokeStyle = U.rgba(Art.OUT, 0.3); c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(f.x + 60, ly); c.lineTo(f.x + f.w - 60, ly); c.stroke(); c.setLineDash([]);
        Art.icon(c, 'fish', G.cx - 70, ly + 48, 70); U.text(c, '+' + Math.round(p.cnt), G.cx + 40, ly + 50, 52, Art.OUT);
        if (stars < 3) U.text(c, T('starHint'), G.cx, ly + 98, 20, U.rgba(Art.OUT, 0.6), { maxW: f.w - 80 });
        UI.btn('w2x', G.cx - 250, y + 640, 500, 96, '#FFB347', T('double') + '  (+' + total * 2 + ')', function () {
          Native.rewarded('double', function (ok) { if (ok) claim(2, next); });
        }, { icon: 'ad', size: 30, disabled: p.claimed, shine: (G.t * 0.5) % 2.2 });
        UI.btn('wnext', G.cx - 250, y + 755, 370, 96, '#7FD6B8', T('next'), function () { claim(1, next); }, { icon: 'play', size: 32, disabled: p.claimed });
        UI.btn('whome', G.cx + 140, y + 755, 110, 96, '#8EC9F5', null, function () { claim(1, home); }, { icon: 'home', disabled: p.claimed });
        f.end();
      };
      p.onDown = function (x, y) { Art.jellyFx(G.fx, x, y, 80); Sound.jelly(undefined, 0.5); };
      G.pushPopup(p);
    }
    function maybeInter(cb) {
      if (AdPolicy.shouldShowAfterWin(n)) { Save.d.ads.winsSince = 0; Save.save(); Native.interstitial('level_end', function () { cb(); }); }
      else cb();
    }

    s.debug = { lv: lv, st: function () { return st; }, cellXY: cellXY, tap: function (i) { var p = cellXY(i); s.onUp(p.x, p.y); }, tapAt: function (x, y) { s.onUp(x, y); }, movers: function () { return movers.length; }, trams: function () { return trams.length; }, ended: function () { return ended; }, L: L,
      fever: function () { return fever; }, hint: function () { return hintCell; }, helper: function () { return helper; }, setIdle: function (v) { idleT = v; } };
    return s;
  }
  G.GameScene = GameScene;
})();
