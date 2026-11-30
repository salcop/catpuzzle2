/* Framework: canvas, loop, input, immediate-mode UI, popups, scenes (boot/title/home/story) */
(function () {
  'use strict';
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var G = window.Game = {
    canvas: canvas, ctx: ctx, VW: 720, VH: 1280, scale: 1, dpr: 1, cx: 360, t: 0, dt: 0,
    scene: null, popups: [], toasts: [], fx: [], safeTop: 0, safeBottom: 0, frameNo: 0,
    shakeAmp: 0
  };

  var levelCache = {};
  G.level = function (n) {
    if (levelCache[n]) return levelCache[n];
    var tuned = window.MX_TUNED || [];
    var lv;
    if (n <= tuned.length) lv = MX.generate(n, tuned[n - 1]);
    else {
      var span = Math.max(1, tuned.length - 100);
      var base = 101 + ((n - tuned.length - 1) % span);
      lv = transformLevel(MX.generate(base, tuned[base - 1] || 0), n);
      lv.n = n;
    }
    levelCache[n] = lv;
    return lv;
  };
  function transformLevel(lv, seed) {
    var rnd = MX.mulberry32(seed * 9973), cols = lv.cols, rows = lv.rows, N = cols * rows;
    var perm = [0, 1, 2, 3, 4, 5, 6, 7];
    for (var i = 7; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    var mirror = rnd() < 0.5;
    var map = function (k) { var r = (k / cols) | 0, c = k % cols; return r * cols + (mirror ? cols - 1 - c : c); };
    var o = { n: lv.n, cols: cols, rows: rows, bench: lv.bench, type: MX.levelType(seed), peak: lv.peak, par: lv.par,
      walls: new Uint8Array(N), cats: new Int8Array(N).fill(-1), sleep: new Uint8Array(N), mystery: new Uint8Array(N), ice: new Uint8Array(N) };
    for (var k = 0; k < N; k++) {
      var m = map(k);
      o.walls[m] = lv.walls[k]; o.sleep[m] = lv.sleep[k]; o.mystery[m] = lv.mystery[k]; o.ice[m] = lv.ice ? lv.ice[k] : 0;
      o.cats[m] = lv.cats[k] >= 0 ? perm[lv.cats[k]] : -1;
    }
    o.bus = lv.bus.map(function (c) { return perm[c]; });
    o.order = lv.order.map(map);
    return o;
  }
  G.chapterOf = function (n) { return Math.floor((n - 1) / 20); };
  G.themeOf = function (ch) { return ch % 5; };
  G.shake = function (amp) { G.shakeAmp = Math.max(G.shakeAmp, amp); };

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    G.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * G.dpr); canvas.height = Math.round(h * G.dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    var s = w / 720;
    if (h / s < 1180) s = h / 1180;
    G.scale = s; G.VW = w / s; G.VH = h / s; G.cx = G.VW / 2;
    G.safeTop = Native.safeTop() / s; G.safeBottom = Native.safeBottom() / s;
    Art.spriteCache = {};
    if (G.scene && G.scene.layout) G.scene.layout();
  }
  window.addEventListener('resize', resize);

  Art.spriteCache = {};
  G.catSprite = function (col, eyes, size, head) {
    var px = Math.max(24, Math.ceil(size * G.scale * G.dpr / 24) * 24);
    var key = col + '|' + eyes + '|' + px + (head ? '|h' : '');
    var c = Art.spriteCache[key];
    if (!c) {
      c = document.createElement('canvas');
      c.width = Math.ceil(px * 1.3); c.height = Math.ceil(px * 1.3);
      var x = c.getContext('2d');
      x.translate(c.width / 2, c.height * 0.55);
      if (col === 'box') Art.box(x, 0, 0, px);
      else Art.cat(x, 0, 0, px, col, { eyes: eyes, tag: true, headOnly: !!head });
      c._px = px;
      Art.spriteCache[key] = c;
    }
    return c;
  };
  G.drawCatSprite = function (col, eyes, x, y, size, sx, sy, rot, alpha, head) {
    var c = G.catSprite(col, eyes, size, head), k = size / c._px;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale((sx || 1) * k, (sy || 1) * k);
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(c, -c.width / 2, -c.height * 0.55);
    ctx.restore();
  };
  Art.riderHead = function (c, x, y, s, col, eyes) {
    if (typeof col !== 'number') { Art.cat(c, x, y, s, col, { headOnly: true, eyes: eyes }); return; }
    var tr = c.getTransform(), devPerUnit = Math.sqrt(tr.a * tr.a + tr.b * tr.b);
    var spr = G.catSprite(col, eyes, s * devPerUnit / (G.scale * G.dpr), true), k = s / spr._px;
    c.save(); c.translate(x, y); c.scale(k, k); c.drawImage(spr, -spr.width / 2, -spr.height * 0.55); c.restore();
  };

  var UI = G.UI = { hits: [], prev: [], down: null, layer: 0, px: -1, py: -1 };
  UI.hit = function (id, x, y, w, h, fn, o) { UI.hits.push({ id: id, x: x, y: y, w: w, h: h, fn: fn, layer: UI.layer, o: o || {} }); };
  UI.isDown = function (id) { return UI.down && UI.down.id === id && UI.down.layer === UI.layer && inside(UI.down, UI.px, UI.py); };
  function inside(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  UI.btn = function (id, x, y, w, h, col, label, fn, o) {
    o = o || {};
    o.pressed = UI.isDown(id);
    var s = (o.pop ? 1 + o.pop : 1) * (o.pressed ? 0.96 : 1);
    if (s !== 1) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-x - w / 2, -y - h / 2); }
    Art.button(ctx, x, y, w, h, col, label, o);
    if (s !== 1) ctx.restore();
    if (!o.disabled || o.disabledFn) UI.hit(id, x, y - 4, w, h + 12, o.disabled ? o.disabledFn : fn, o);
  };
  UI.topLayer = function () { return G.popups.length; };

  function toV(e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / G.scale, (e.clientY - r.top) / G.scale]; }
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    Sound.unlock();
    var p = toV(e); UI.px = p[0]; UI.py = p[1];
    var top = UI.topLayer(), hit = null;
    for (var i = UI.prev.length - 1; i >= 0; i--) { var h = UI.prev[i]; if (h.layer === top && inside(h, p[0], p[1])) { hit = h; break; } }
    UI.down = hit;
    if (hit) { Sound.play('click', { vol: 0.6 }); Native.vibrate(8); return; }
    if (top > 0) { var pp = G.popups[top - 1]; if (pp.onDown) pp.onDown(p[0], p[1]); return; }
    if (G.scene && G.scene.onDown) G.scene.onDown(p[0], p[1]);
  }, { passive: false });
  canvas.addEventListener('pointermove', function (e) { var p = toV(e); UI.px = p[0]; UI.py = p[1]; });
  window.addEventListener('pointerup', function (e) {
    var p = toV(e); UI.px = p[0]; UI.py = p[1];
    var d = UI.down; UI.down = null;
    if (d && inside(d, p[0], p[1]) && d.layer === UI.topLayer()) { if (d.fn) d.fn(); return; }
    if (!d && !UI.topLayer() && G.scene && G.scene.onUp) G.scene.onUp(p[0], p[1]);
  });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  G.tw = new U.Tweens();
  G.pushPopup = function (p) {
    p.anim = { s: 0.6, a: 0 }; p.closing = false; p.t0 = G.t;
    G.tw.add(p.anim, { s: 1, a: 1 }, 0.34, { ease: U.ease.outBack });
    G.popups.push(p); Sound.play('swoosh', { vol: 0.45 });
    return p;
  };
  G.closePopup = function (p, cb) {
    p = p || G.popups[G.popups.length - 1]; if (!p || p.closing) return;
    p.closing = true;
    G.tw.add(p.anim, { s: 0.7, a: 0 }, 0.16, { ease: U.ease.inQuad, done: function () { var i = G.popups.indexOf(p); if (i >= 0) G.popups.splice(i, 1); if (p.onClose) p.onClose(); if (cb) cb(); } });
  };
  G.closeAll = function () { G.popups.length = 0; };
  G.toast = function (msg, dur) { G.toasts.push({ msg: msg, t: 0, dur: dur || 2.0 }); };

  G.frame = function (p, w, h, title, color) {
    var a = p.anim;
    ctx.save(); ctx.globalAlpha = 0.5 * a.a; ctx.fillStyle = '#3A2840'; ctx.fillRect(0, 0, G.VW, G.VH); ctx.restore();
    var x = G.cx - w / 2, y = G.VH / 2 - h / 2 + (p.dy || 0);
    ctx.save(); ctx.globalAlpha = a.a;
    ctx.translate(G.cx, y + h / 2); ctx.scale(a.s, a.s); ctx.translate(-G.cx, -(y + h / 2));
    Art.panel(ctx, x, y, w, h, { title: title, color: color });
    return { x: x, y: y, w: w, h: h, end: function () { ctx.restore(); } };
  };
  G.closeX = function (id, x, y, fn) {
    UI.btn(id, x - 34, y - 34, 68, 68, '#FF8F8F', null, fn, { icon: 'close', depth: 5, iconSize: 40 });
  };
  G.progressBar = function (x, y, w, h, p, col, label) {
    U.rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = '#F3E9EE'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = Art.OUT; ctx.stroke();
    if (p > 0) { U.rr(ctx, x + 3, y + 3, Math.max(h - 6, (w - 6) * Math.min(1, p)), h - 6, (h - 6) / 2); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; U.rr(ctx, x + 8, y + 6, Math.max(10, (w - 6) * Math.min(1, p) - 10), (h - 6) * 0.28, 4); ctx.fill(); }
    if (label) U.text(ctx, label, x + w / 2, y + h / 2 + 1, h * 0.6, Art.OUT);
  };

  G.fishShown = 0; G.flyers = [];
  G.fishPill = function (x, y, o) {
    o = o || {};
    var w = 200, h = 64;
    U.rr(ctx, x, y + 5, w, h, 32); ctx.fillStyle = 'rgba(106,74,85,0.22)'; ctx.fill();
    U.rr(ctx, x, y, w, h, 32); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = Art.OUT; ctx.stroke();
    Art.icon(ctx, 'fish', x + 34, y + h / 2, 56 * (1 + (G.fishPop || 0) * 0.3));
    U.text(ctx, U.fmt(G.fishShown), x + 120, y + h / 2 + 1, 32, Art.OUT, { maxW: 120 });
    if (o.plus) UI.btn('fishplus', x + w - 30, y + 6, 52, 52, '#7FD6B8', '+', o.plus, { depth: 4, size: 34 });
    return { x: x + 34, y: y + h / 2 };
  };
  G.addFish = function (n, fromX, fromY, toX, toY) {
    Save.d.fish += n; Save.save();
    if (fromX === undefined) { G.fishShown = Save.d.fish; return; }
    var count = Math.min(12, Math.max(4, Math.round(n / 10))), per = n / count, shown = G.fishShown;
    for (var i = 0; i < count; i++) (function (i) {
      var o = { x: fromX + U.rand(-40, 40), y: fromY + U.rand(-30, 30), s: 0 };
      G.flyers.push(o);
      G.tw.add(o, { s: 1 }, 0.2, { delay: i * 0.05, ease: U.ease.outBack });
      G.tw.add(o, { x: toX, y: toY }, 0.55, { delay: 0.25 + i * 0.06, ease: U.ease.inQuad, done: function () {
        var k = G.flyers.indexOf(o); if (k >= 0) G.flyers.splice(k, 1);
        G.fishShown = Math.min(Save.d.fish, Math.round(shown + per * (i + 1))); if (i === count - 1) G.fishShown = Save.d.fish;
        G.fishPop = 1; G.tw.add(G, { fishPop: 0 }, 0.25);
        Sound.play('coin', { vol: 0.45, rate: 1 + i * 0.03, minGap: 0.04 });
      } });
    })(i);
  };
  G.spend = function (n) { if (Save.d.fish < n) return false; Save.d.fish -= n; G.fishShown = Save.d.fish; Save.save(); return true; };
  G.grant = function (r, x, y) {
    if (r.f) G.addFish(r.f, x, y, G.cx - 300, G.safeTop + 56);
    if (r.b) { Save.d.boosters[r.b]++; Save.save(); G.toast('+1 ' + T({ seat: 'boosterSeat', undo: 'boosterUndo', lift: 'boosterLift' }[r.b])); }
  };

  G.wipe = { r: 0, on: false };
  G.go = function (sceneFactory, arg) {
    if (G.wipe.on) return;
    G.wipe.on = true; G.wipe.r = 1;
    G.tw.add(G.wipe, { r: 0 }, 0.35, { ease: U.ease.inQuad, done: function () {
      G.popups.length = 0;
      if (G.scene && G.scene.leave) G.scene.leave();
      G.scene = sceneFactory(arg); if (G.scene.layout) G.scene.layout();
      G.tw.add(G.wipe, { r: 1 }, 0.4, { ease: U.ease.outQuad, delay: 0.05, done: function () { G.wipe.on = false; } });
    } });
  };
  function drawWipe() {
    if (!G.wipe.on) return;
    var R = Math.sqrt(G.VW * G.VW + G.VH * G.VH) * 0.55 * G.wipe.r;
    ctx.save(); ctx.fillStyle = '#FFB8CC'; ctx.beginPath(); ctx.rect(0, 0, G.VW, G.VH);
    if (R > 1) { ctx.moveTo(G.cx + R, G.VH / 2); ctx.arc(G.cx, G.VH / 2, R, 0, Math.PI * 2, true); }
    ctx.fill('evenodd');
    if (G.wipe.r < 0.3) {
      for (var i = 0; i < 12; i++) Art.symbol(ctx, 'paw', (i * 173) % G.VW, (i * 311) % G.VH, 22, 'rgba(255,255,255,0.35)');
      Art.cat(ctx, G.cx, G.VH / 2, 170 * (1 - G.wipe.r * 2.5), Art.MOCHI, { acc: 'conductor', eyes: 'happy' });
    }
    ctx.restore();
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    G.t += dt; G.dt = dt; G.frameNo++;
    G.tw.update(dt);
    UI.prev = UI.hits; UI.hits = [];
    ctx.setTransform(G.dpr * G.scale, 0, 0, G.dpr * G.scale, 0, 0);
    UI.layer = 0;
    try {
      ctx.save();
      if (G.shakeAmp > 0.2) { ctx.translate((Math.random() - 0.5) * G.shakeAmp, (Math.random() - 0.5) * G.shakeAmp); G.shakeAmp *= Math.pow(0.0015, dt); } else G.shakeAmp = 0;
      if (G.scene) { if (G.scene.update) G.scene.update(dt); G.scene.draw(ctx); }
      ctx.restore();
      for (var i = 0; i < G.popups.length; i++) { UI.layer = i + 1; G.popups[i].draw(ctx, dt); }
      UI.layer = G.popups.length;
      Art.particles(ctx, G.fx, dt);
      G.flyers.forEach(function (f) { Art.icon(ctx, 'fish', f.x, f.y, 54 * f.s); });
      drawToasts(dt);
      drawWipe();
    } catch (err) { var k = String(err && err.message); G._errs = G._errs || {}; if (!G._errs[k]) { G._errs[k] = 1; console.error(err); } }
    requestAnimationFrame(loop);
  }
  function drawToasts(dt) {
    for (var i = G.toasts.length - 1; i >= 0; i--) {
      var t = G.toasts[i]; t.t += dt;
      if (t.t > t.dur) { G.toasts.splice(i, 1); continue; }
      var a = Math.min(1, t.t * 6, (t.dur - t.t) * 4), y = G.VH * 0.42 - (G.toasts.length - 1 - i) * 80 - (1 - Math.min(1, t.t * 6)) * 20;
      ctx.save(); ctx.globalAlpha = a;
      U.font(ctx, 30); var w = Math.min(G.VW - 60, ctx.measureText(t.msg).width + 70);
      U.rr(ctx, G.cx - w / 2, y - 34, w, 68, 34); ctx.fillStyle = 'rgba(90,62,76,0.92)'; ctx.fill();
      U.text(ctx, t.msg, G.cx, y, 30, '#FFFFFF', { maxW: w - 40 });
      ctx.restore();
    }
  }

  G.onPause = function () { if (G.scene && G.scene.onPause) G.scene.onPause(); Save.save(true); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { Sound.suspend(); G.onPause(); } else if (!Native.busy) Sound.resume();
  });
  G.onBack = function () {
    var ov = document.getElementById('docov'); if (ov) { ov.remove(); return; }
    if (G.wipe.on) return;
    var top = G.popups[G.popups.length - 1];
    if (top) { if (top.onBack) top.onBack(); else if (top.closable !== false) G.closePopup(top); return; }
    if (G.scene && G.scene.onBack) G.scene.onBack();
  };
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Backspace') G.onBack(); });

  function BootScene() {
    var s = { p: 0 };
    s.draw = function (c) {
      Art.scenery(c, G.VW, G.VH, Art.THEMES[0], G.t, G.VH);
      Art.cat(c, G.cx, G.VH * 0.42, 230, Art.MOCHI, { acc: 'conductor', eyes: Math.sin(G.t * 3) > 0.95 ? 'blink' : 'open' });
      U.text(c, T('title'), G.cx, G.VH * 0.62, 64, '#FFFFFF', { stroke: Art.OUT, sw: 14, maxW: G.VW - 60 });
      var w = 420, x = G.cx - w / 2, y = G.VH * 0.72;
      U.rr(c, x, y, w, 30, 15); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = Art.OUT; c.stroke();
      U.rr(c, x + 4, y + 4, Math.max(22, (w - 8) * s.p), 22, 11); c.fillStyle = '#FF9EC0'; c.fill();
      Art.symbol(c, 'paw', x + 4 + Math.max(22, (w - 8) * s.p), y + 15, 13, '#FF8FB1');
      U.text(c, T('loading'), G.cx, y + 70, 28, Art.OUT);
    };
    return s;
  }

  function TitleScene() {
    var s = { tramX: -400, amb: [], hop: 0 };
    var th = Art.THEMES[G.themeOf(G.chapterOf(Save.d.level))];
    Sound.music(th.night ? 'bgm_night' : 'bgm_home');
    s.draw = function (c) {
      var VW = G.VW, VH = G.VH;
      Art.scenery(c, VW, VH * 0.7, th, G.t, VH * 0.7);
      c.fillStyle = th.ground; c.fillRect(0, VH * 0.7 - 2, VW, VH * 0.3 + 2);
      var ry = VH * 0.66;
      c.fillStyle = '#D2B49A'; c.fillRect(0, ry + 52, VW, 14); c.fillStyle = '#A6836B'; for (var x = (G.t * 40) % 50 - 50; x < VW; x += 50) c.fillRect(x, ry + 60, 26, 14);
      s.tramX += G.dt * 180; if (s.tramX > VW + 900) s.tramX = -400;
      for (var k = 0; k < 3; k++) Art.tram(c, s.tramX - k * 320, ry, 300, [0, 5, 6][k], [[0, 0, 0], [5, 5, 5], [6, 6, 6]][k], { t: G.t, happy: true, spin: -G.t * 6 });
      Art.ambient(c, s.amb, VW, VH, th, G.dt, G.t, 18);
      c.save(); c.translate(G.cx, VH * 0.2 + Math.sin(G.t * 2) * 8);
      U.text(c, T('title'), 0, 0, 84, '#FFFFFF', { stroke: Art.OUT, sw: 18, maxW: VW - 60 });
      U.text(c, T('subtitle'), 0, 76, 36, Art.OUT, { stroke: '#FFFFFF', sw: 10 });
      c.restore();
      var hop = Math.abs(Math.sin(G.t * 2.4)) * 8 + s.hop;
      Art.cat(c, G.cx, VH * 0.43 - hop, 230, Art.MOCHI, { acc: 'conductor', eyes: (G.t % 3.2) < 0.15 ? 'blink' : 'open', wave: Math.max(0, Math.sin(G.t * 5)) * 0.7 });
      c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(G.t * 4);
      U.text(c, T('tapStart'), G.cx, VH * 0.86, 40, '#FFFFFF', { stroke: Art.OUT, sw: 10 });
      c.restore();
      U.text(c, 'v' + Native.version(), VW - 20, VH - 24, 18, U.rgba(Art.OUT, 0.5), { align: 'right' });
    };
    s.onUp = function (x, y) {
      Art.jellyFx(G.fx, x, y, 110); Sound.jelly();
      if (s.going) return; s.going = true;
      Sound.meow('meow_happy2', 0.7); Sound.play('whistle', { delay: 0.15 });
      s.hop = 30; G.tw.add(s, { hop: 0 }, 0.5, { ease: U.ease.outBounce });
      setTimeout(function () {
        if (!Save.d.story.c0in) G.startStory('c0in', function () { G.go(G.GameScene, Save.d.level); });
        else G.go(HomeScene);
      }, 350);
    };
    s.onBack = function () { Native.exit(); };
    return s;
  }

  G.startStory = function (key, done) {
    var lines = I18N.storyLines(key);
    if (!lines.length) { if (done) done(); return; }
    Save.d.story[key] = 1; Save.save();
    var p = { i: 0, chars: 0, closable: false };
    var PAL = { mochi: [Art.MOCHI, 'conductor'], gomi: [Art.GOMI, 'grandpa'], mari: [Art.MARI, 'sailor'], bam: [Art.BAM, 'leaf'], yuzu: [Art.YUZU, 'towel'], luna: [Art.LUNA, 'starclip'] };
    var finish = function () { G.closePopup(p, done); };
    var blip = 0;
    p.draw = function (c, dt) {
      var a = p.anim;
      c.save(); c.globalAlpha = 0.45 * a.a; c.fillStyle = '#3A2840'; c.fillRect(0, 0, G.VW, G.VH); c.restore();
      var ln = lines[p.i], sp = ln[0], txt = ln[1];
      var prev = Math.floor(p.chars);
      p.chars = Math.min(txt.length, p.chars + dt * 32);
      if (Math.floor(p.chars) > prev && (blip += 1) % 4 === 0) Sound.play('pop', { vol: 0.12, rate: sp === 'gomi' ? 0.7 : 1.3, minGap: 0.05 });
      var h = 300, y = G.VH - h - 40 - G.safeBottom, x = G.cx - 330, w = 660;
      c.save(); c.globalAlpha = a.a;
      var left = sp === 'mochi', pal = PAL[sp] || PAL.mochi;
      var px = left ? x + 130 : x + w - 130, py = y - 70 + Math.abs(Math.sin(G.t * 3)) * -5;
      Art.cat(c, px, py, 240, pal[0], { acc: pal[1], eyes: (G.t % 2.6) < 0.12 ? 'blink' : (/[!！]/.test(txt) ? 'happy' : 'open'), mouth: p.chars < txt.length && Math.sin(G.t * 20) > 0 ? 'open' : null });
      Art.panel(c, x, y, w, h, {});
      var nm = I18N.name(sp);
      U.font(c, 30); var nw = c.measureText(nm).width + 50;
      var nx = left ? x + 40 : x + w - 40 - nw;
      U.rr(c, nx, y - 26, nw, 52, 26); c.fillStyle = left ? '#FF9EC0' : '#8EC9F5'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = Art.OUT; c.stroke();
      U.text(c, nm, nx + nw / 2, y, 30, '#FFFFFF', { stroke: Art.OUT, sw: 6 });
      U.font(c, 32, 700);
      var wl = U.wrap(c, txt.slice(0, Math.floor(p.chars)), w - 80);
      c.fillStyle = Art.OUT; c.textAlign = 'left'; c.textBaseline = 'top';
      wl.slice(0, 5).forEach(function (l, i) { c.fillText(l, x + 40, y + 50 + i * 46); });
      if (p.chars >= txt.length) { c.globalAlpha = a.a * (0.5 + 0.5 * Math.sin(G.t * 6)); Art.symbol(c, 'paw', x + w - 50, y + h - 46, 16, '#FF9EC0'); }
      c.restore();
      UI.btn('skip', G.VW - 170, G.safeTop + 24, 140, 64, '#B7A6E0', 'SKIP', finish, { depth: 5, size: 26 });
    };
    p.onDown = function () {
      var txt = lines[p.i][1];
      if (p.chars < txt.length) { p.chars = txt.length; return; }
      Sound.play('pop', { vol: 0.4 });
      if (p.i + 1 >= lines.length) { finish(); return; }
      p.i++; p.chars = 0;
      if (Math.random() < 0.5) Sound.meow(null, 0.45);
    };
    p.onBack = finish;
    G.pushPopup(p);
    Sound.meow('meow_happy', 0.6);
  };

  function decorCost(ch, k) { return Math.round([40, 60, 90, 120, 150][k] * (1 + 0.15 * Math.min(ch, 10)) / 5) * 5; }
  G.decorCost = decorCost;
  function decorOf(ch) { var d = Save.d.decor[ch]; if (!d) d = Save.d.decor[ch] = [0, 0, 0, 0, 0]; return d; }
  G.decorOf = decorOf;
  G.CHESTS = [{ need: 20, r: { f: 80 } }, { need: 40, r: { f: 120, b: 'seat' } }, { need: 60, r: { f: 200, b: 'lift' } }];
  function chestsOf(ch) { var c = Save.d.chests[ch]; if (!c) c = Save.d.chests[ch] = [0, 0, 0]; return c; }
  G.chestsOf = chestsOf;
  G.chestReady = function (ch) { var st = Save.chapterStars(ch), c = chestsOf(ch), n = 0; G.CHESTS.forEach(function (k, i) { if (st >= k.need && !c[i]) n++; }); return n; };

  // ---------------------------------------------------------------- cat tower (fish sink + collection)
  G.TOWER_MAX = 12;
  G.towerCost = function (k) { return 80 + k * 35; };
  G.TOWER_GIFTS = { 3: { b: 'seat' }, 6: { b: 'undo' }, 9: { b: 'lift' }, 12: { f: 300 } };
  G.towerReady = function () { return Save.d.tower < G.TOWER_MAX && Save.d.fish >= G.towerCost(Save.d.tower); };

  function HomeScene() {
    var s = { amb: [], viewCh: G.chapterOf(Save.d.level), mochi: { hop: 0 }, slotPop: [0, 0, 0, 0, 0] };
    G.fishShown = Save.d.fish;
    function th() { return Art.THEMES[G.themeOf(s.viewCh)]; }
    Sound.music(th().night ? 'bgm_night' : 'bgm_home');
    s.layout = function () {
      var st = G.safeTop, VH = G.VH, cx = G.cx;
      s.platY = st + 470;
      s.playY = VH - 190 - G.safeBottom;
      var gy = s.platY + 70, span = Math.max(120, s.playY - 210 - gy);
      s.slots = [
        { x: cx - 250, y: s.platY + 40 }, { x: cx + 205, y: gy + span * 0.58 }, { x: cx - 230, y: gy + span * 0.72 },
        { x: cx - 20, y: gy + span * 0.95 }, { x: cx + 255, y: s.platY + 30 }
      ];
      s.mochiPos = { x: cx - 70, y: gy + span * 0.35 };
    };
    s.update = function () {
      if (!s.checkedDaily && !G.popups.length && !G.wipe.on) {
        s.checkedDaily = true;
        if (Save.d.daily.last !== U.today() && Save.d.level > 2) setTimeout(function () { if (G.scene === s && !G.popups.length) G.dailyPopup(); }, 500);
      }
    };
    s.draw = function (c) {
      var VW = G.VW, VH = G.VH, cx = G.cx, T_ = th(), ch = s.viewCh, ti = G.themeOf(ch), dec = decorOf(ch);
      Art.scenery(c, VW, s.platY + 40, T_, G.t, s.platY + 40);
      c.fillStyle = T_.ground; c.fillRect(0, s.platY + 38, VW, VH);
      for (var i = 0; i < 26; i++) Art.symbol(c, 'paw', (i * 97 + 20) % VW, s.platY + 110 + (i * 53) % Math.max(1, VH - s.platY - 110), 9, U.rgba(Art.OUT, 0.05));
      drawStationBuilding(c, cx, s.platY, T_);
      if (dec[4]) Art.decor(c, ti, 4, s.slots[4].x, s.slots[4].y, 145 * (1 + s.slotPop[4]), G.t);
      c.fillStyle = '#E8D4C0'; c.fillRect(0, s.platY + 10, VW, 34); c.strokeStyle = Art.OUT; c.lineWidth = 3; c.strokeRect(-5, s.platY + 10, VW + 10, 34);
      c.fillStyle = '#FFFFFF'; for (var x = 0; x < VW; x += 60) c.fillRect(x + 10, s.platY + 14, 30, 6);
      Art.tram(c, cx + 40, s.platY - 70, 280, [5, 3, 0, 1, 7][ti], [-1, -1, -1], { t: G.t });
      if (dec[0]) Art.decor(c, ti, 0, s.slots[0].x, s.slots[0].y, 145 * (1 + s.slotPop[0]), G.t);
      [1, 2, 3].forEach(function (k) { if (dec[k]) Art.decor(c, ti, k, s.slots[k].x, s.slots[k].y, 145 * (1 + s.slotPop[k]), G.t); });
      var m = s.mochiPos, hop = Math.abs(Math.sin(G.t * 2.2)) * 6 + s.mochi.hop;
      Art.cat(c, m.x, m.y - hop, 135, Art.MOCHI, { acc: 'conductor', eyes: (G.t % 3.7) < 0.14 ? 'blink' : (s.mochi.hop > 2 ? 'happy' : 'open'), wave: s.mochi.hop > 2 ? 1 : 0 });
      if (s.mochiSay && s.mochiSay.t > G.t) Art.bubble(c, m.x, m.y - 105, s.mochiSay.txt, 28);
      for (var k2 = 0; k2 < 5; k2++) if (!dec[k2]) drawSlot(c, k2, ch);
      Art.ambient(c, s.amb, VW, VH, T_, G.dt, G.t, 16);
      drawHud(c, ch);
    };
    function drawStationBuilding(c, cx, py, T_) {
      var bx = cx - 40, by = py - 150;
      c.save(); c.lineWidth = 3.6; c.strokeStyle = Art.OUT; c.lineJoin = 'round';
      U.rr(c, bx - 230, by - 150, 420, 160, 20); c.fillStyle = T_.wall; c.fill(); c.stroke();
      for (var i = 0; i < 4; i++) {
        U.rr(c, bx - 200 + i * 95, by - 110, 60, 70, 26); c.fillStyle = T_.night ? '#FFE9A8' : '#DDF3FF'; c.fill(); c.lineWidth = 3; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(bx - 190 + i * 95, by - 100, 8, 40);
      }
      Art.cat(c, bx - 200 + 2 * 95 + 30, by - 58, 46, 1, { headOnly: true, eyes: 'sleep' });
      c.lineWidth = 3.6;
      c.beginPath(); c.moveTo(bx - 260, by - 140); c.lineTo(bx - 200, by - 220); c.lineTo(bx + 160, by - 220); c.lineTo(bx + 220, by - 140); c.closePath(); c.fillStyle = T_.roof; c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.25)'; for (var r = 0; r < 6; r++) c.fillRect(bx - 190 + r * 60, by - 214, 30, 70);
      [-1, 1].forEach(function (sx) { c.beginPath(); c.moveTo(bx - 20 + sx * 60, by - 218); c.quadraticCurveTo(bx - 20 + sx * 80, by - 275, bx - 20 + sx * 95, by - 266); c.quadraticCurveTo(bx - 20 + sx * 106, by - 250, bx - 20 + sx * 110, by - 218); c.closePath(); c.fillStyle = T_.roof; c.fill(); c.stroke(); });
      Art.ell(c, bx - 20, by - 190, 26, 26); c.fillStyle = '#FFF6E9'; c.fill(); c.lineWidth = 3.2; c.stroke();
      c.beginPath(); c.moveTo(bx - 20, by - 190); c.lineTo(bx - 20, by - 206); c.moveTo(bx - 20, by - 190); c.lineTo(bx - 8, by - 186); c.stroke();
      c.fillStyle = U.shade(T_.roof, 0.2); U.rr(c, bx - 250, by, 460, 26, 12); c.fill(); c.stroke();
      c.fillStyle = '#FFFFFF'; for (var sc = 0; sc < 11; sc++) { c.beginPath(); c.arc(bx - 230 + sc * 42, by + 26, 14, 0, Math.PI); c.fill(); }
      [-210, 170].forEach(function (px) { c.fillStyle = '#A6836B'; c.fillRect(bx + px, by + 26, 12, 120); c.strokeRect(bx + px, by + 26, 12, 120); });
      c.restore();
    }
    function drawSlot(c, k, ch) {
      var p = s.slots[k], cost = decorCost(ch, k), can = Save.d.fish >= cost;
      var bob = can ? Math.sin(G.t * 4 + k) * 5 : 0;
      c.save(); c.translate(p.x, p.y - 40 + bob);
      c.setLineDash([10, 8]); c.lineWidth = 3.5; c.strokeStyle = U.rgba(Art.OUT, 0.4); Art.ell(c, 0, 30, 60, 22); c.stroke(); c.setLineDash([]);
      Art.ell(c, 0, 0, 40, 40); c.fillStyle = can ? '#FFE07A' : '#EDE4EA'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = Art.OUT; c.stroke();
      if (can) { c.globalAlpha = 0.5 + 0.5 * Math.sin(G.t * 5 + k); Art.symbol(c, 'sparkle', 30, -30, 8, '#FFFFFF'); c.globalAlpha = 1; }
      Art.icon(c, 'hammer', 0, 0, 46);
      U.rr(c, -54, 46, 108, 40, 20); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3; c.stroke();
      Art.icon(c, 'fish', -30, 66, 32); U.text(c, String(cost), 14, 67, 24, can ? Art.OUT : '#C0A0A8');
      c.restore();
      UI.hit('slot' + k, p.x - 70, p.y - 100, 140, 160, function () { tryBuild(k); });
    }
    function tryBuild(k) {
      var ch = s.viewCh, cost = decorCost(ch, k), dec = decorOf(ch);
      if (dec[k] || s.building) return;
      if (!G.spend(cost)) { Sound.play('blocked'); G.toast(T('notEnough')); G.fishPopup(); return; }
      s.building = true;
      var p = s.slots[k];
      Sound.play('build');
      Art.burst(G.fx, p.x, p.y - 40, 16, 'puff', ['#FFFFFF', '#F6EBE0'], { min: 60, max: 200, g: -40, size: 16, life: 0.6, grow: 1 });
      G.tw.wait(0.45, function () {
        dec[k] = 1; Save.save();
        s.slotPop[k] = 0.4; var o = {}; o[k] = 0; G.tw.add(s.slotPop, o, 0.5, { ease: U.ease.outElastic });
        Art.burst(G.fx, p.x, p.y - 60, 22, 'star', ['#FFD24A', '#FF9EC0', '#8EC9F5'], { size: 9, life: 0.8 });
        Art.ring(G.fx, p.x, p.y - 50, '#FFE36A', 30, 0.6);
        Sound.play('star'); Sound.meow('meow_happy', 0.6); Native.vibrate(25);
        s.mochi.hop = 18; G.tw.add(s.mochi, { hop: 0 }, 0.6, { ease: U.ease.outBounce });
        s.mochiSay = { txt: T('built'), t: G.t + 1.6 };
        s.building = false;
        if (dec.every(function (v) { return v; })) G.tw.wait(0.9, function () { stationDone(ch); });
      });
    }
    function stationDone(ch) {
      Sound.play('jingle_chapter');
      var p = {};
      p.draw = function (c) {
        var f = G.frame(p, 600, 560, T('stationDone'), '#FFB347'), y = f.y;
        c.save(); c.translate(G.cx, y + 210); c.rotate(-0.12 + Math.sin(G.t * 2) * 0.03);
        Art.ell(c, 0, 0, 120, 120); c.fillStyle = '#FFF1D6'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#E8513B'; c.stroke();
        c.setLineDash([12, 10]); Art.ell(c, 0, 0, 100, 100); c.lineWidth = 4; c.stroke(); c.setLineDash([]);
        Art.cat(c, 0, -10, 105, Art.MOCHI, { acc: 'conductor', eyes: 'happy' });
        U.text(c, T('stationNames')[G.themeOf(ch)], 0, 78, 22, '#E8513B', { maxW: 180 });
        c.restore();
        U.text(c, '+200', G.cx + 20, y + 380, 44, Art.OUT); Art.icon(c, 'fish', G.cx - 70, y + 380, 60);
        UI.btn('sdok', G.cx - 150, y + 440, 300, 86, '#7FD6B8', T('ok'), function () { G.closePopup(p); G.addFish(200, G.cx, G.VH / 2, s.fishAt.x, s.fishAt.y); });
        f.end();
      };
      G.pushPopup(p);
      Art.burst(G.fx, G.cx, G.VH * 0.35, 60, 'confetti', ['#FF9EC0', '#FFD24A', '#8EC9F5', '#7FD6B8', '#C2ACF3'], { min: 200, max: 700, size: 12, life: 1.6, up: 300, drag: 1.2 });
    }
    function drawHud(c, ch) {
      var st = G.safeTop, cx = G.cx, left = cx - 340, right = cx + 340;
      s.fishAt = G.fishPill(left, st + 24, { plus: function () { G.fishPopup(); } });
      UI.btn('settings', right - 84, st + 18, 84, 80, '#B7A6E0', null, function () { G.settingsPopup(); }, { icon: 'gear', depth: 6 });
      if (!Save.d.adFree) UI.btn('noads', right - 184, st + 18, 84, 80, '#FF8FA3', null, function () { G.shopPopup(); }, { icon: 'noads', depth: 6, iconSize: 50 });
      var gy = st + 130, dailyOn = Save.d.daily.last !== U.today();
      UI.btn('daily', left, gy, 84, 80, '#FFB347', null, function () { G.dailyPopup(); }, { icon: 'gift', depth: 6, iconSize: 50, pop: dailyOn ? Math.max(0, Math.sin(G.t * 5)) * 0.06 : 0, badge: dailyOn ? '!' : 0 });
      UI.btn('map', left, gy + 100, 84, 80, '#8EC9F5', null, function () { G.mapPopup(s); }, { icon: 'map', depth: 6, iconSize: 50 });
      var mc = Missions.claimable();
      UI.btn('missions', left, gy + 200, 84, 80, '#9ADBA5', null, function () { G.missionsPopup(); }, { icon: 'mission', depth: 6, iconSize: 54, badge: mc || 0, pop: mc ? Math.max(0, Math.sin(G.t * 5)) * 0.05 : 0 });
      var cr = G.chestReady(ch);
      UI.btn('chest', right - 84, gy, 84, 80, '#FFC98A', null, function () { G.chestPopup(ch); }, { icon: 'chest', depth: 6, iconSize: 54, badge: cr || 0, pop: cr ? Math.max(0, Math.sin(G.t * 5)) * 0.06 : 0 });
      U.rr(c, right - 92, gy + 92, 100, 36, 18); c.fillStyle = 'rgba(255,255,255,0.92)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = Art.OUT; c.stroke();
      Art.bigStar(c, right - 72, gy + 110, 12, 1); U.text(c, Save.chapterStars(ch) + '/60', right - 30, gy + 111, 18, Art.OUT, { maxW: 60 });
      var tr = G.towerReady();
      UI.btn('tower', right - 84, gy + 142, 84, 80, '#FFB3C8', null, function () { G.towerPopup(); }, { icon: 'tower', depth: 6, iconSize: 60, badge: tr ? '!' : 0, pop: tr ? Math.max(0, Math.sin(G.t * 5)) * 0.05 : 0 });
      if (Save.d.streak >= 2) {
        U.rr(c, right - 92, gy + 234, 100, 40, 20); c.fillStyle = '#FFF1C9'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = Art.OUT; c.stroke();
        Art.icon(c, 'fire', right - 70, gy + 252, 30); U.text(c, '×' + Save.d.streak, right - 28, gy + 255, 22, '#E8603F');
      }
      var cardY = s.playY - 150, ti = G.themeOf(ch);
      var done = U.clamp(Save.d.level - (ch * 20 + 1), 0, 20), dn = decorOf(ch).filter(function (v) { return v; }).length;
      U.rr(c, cx - 300, cardY, 600, 120, 30); c.fillStyle = 'rgba(255,255,255,0.94)'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = Art.OUT; c.stroke();
      U.text(c, T('stationNames')[ti] + (ch >= 5 ? ' ★' + (Math.floor(ch / 5) + 1) : ''), cx, cardY + 32, 34, Art.OUT, { maxW: 520 });
      G.progressBar(cx - 270, cardY + 66, 255, 36, done / 20, '#FF9EC0', T('chapterProg', { a: done, b: 20 }));
      G.progressBar(cx + 15, cardY + 66, 255, 36, dn / 5, '#FFD24A', T('decorProg', { a: dn, b: 5 }));
      var n = Save.d.level, type = MX.levelType(n);
      var bc = type === 'super' ? '#B48CF0' : type === 'hard' ? '#FF7E8A' : '#7FD6B8';
      var resume = Save.d.inprog && Save.d.inprog.n === n;
      UI.btn('play', cx - 260, s.playY, 520, 120, bc, resume ? T('resume') + ' · ' + T('level') + ' ' + n : T('play', { n: n }), function () {
        var chNow = G.chapterOf(n), key = 'c' + Math.min(4, chNow) + 'in';
        if (chNow < 5 && !Save.d.story[key]) G.startStory(key, function () { G.go(G.GameScene, n); });
        else G.go(G.GameScene, n);
      }, { icon: 'play', size: 44, pop: Math.sin(G.t * 3) * 0.02, shine: (G.t * 0.5) % 2.2 });
      if (type !== 'normal') {
        var lbl = T(type); U.font(c, 26); var w = c.measureText(lbl).width + 40;
        c.save(); c.translate(cx + 220, s.playY - 6); c.rotate(0.12);
        U.rr(c, -w / 2, -22, w, 44, 22); c.fillStyle = '#FF5A6E'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = Art.OUT; c.stroke();
        U.text(c, lbl, 0, 1, 26, '#FFFFFF'); c.restore();
      }
    }
    s.onUp = function (x, y) {
      var m = s.mochiPos;
      Art.jellyFx(G.fx, x, y, 90); Sound.jelly(undefined, 0.6);
      if (U.dist(x, y, m.x, m.y) < 85) {
        s.mochi.hop = 22; G.tw.add(s.mochi, { hop: 0 }, 0.7, { ease: U.ease.outBounce });
        var r = Math.random();
        Sound.meow(r < 0.3 ? 'purr' : r < 0.55 ? 'meow_chirp' : r < 0.75 ? 'meow_happy' : null, 0.7);
        Native.vibrate(10);
        s.mochiSay = { txt: r < 0.3 ? '♡ ~' : T('tapCat'), t: G.t + 1.1 };
        Art.burst(G.fx, m.x, m.y - 60, 6, 'heart', ['#FF8FB1', '#FFB3CC'], { min: 60, max: 160, g: -80, size: 9, life: 0.9 });
      }
    };
    s.onBack = function () { G.confirmExit(); };
    s.setView = function (ch) { s.viewCh = ch; s.amb.length = 0; Sound.music(th().night ? 'bgm_night' : 'bgm_home'); };
    return s;
  }
  G.HomeScene = HomeScene;
  G.TitleScene = TitleScene;

  // ---------------------------------------------------------------- cat tower popup
  G.towerPopup = function () {
    var p = { pop: 0 };
    p.draw = function (c) {
      var f = G.frame(p, 640, Math.min(G.VH - 120, 1000), T('tower'), '#FF9EC0');
      var fl = Save.d.tower, max = G.TOWER_MAX;
      U.font(c, 22, 700); c.fillStyle = U.rgba(Art.OUT, 0.8); c.textAlign = 'center';
      U.wrap(c, T('towerDesc'), f.w - 80).forEach(function (l, i) { c.fillText(l, G.cx, f.y + 66 + i * 30); });
      var fishAt = G.fishPill(f.x + 40, f.y + 120);
      U.text(c, T('residents', { n: fl }), f.x + f.w - 130, f.y + 152, 24, Art.OUT, { maxW: 200 });
      var btnY = f.y + f.h - 130, baseY = btnY - 44, fh = Math.min(64, (baseY - (f.y + 260)) / max);
      c.save(); U.rr(c, f.x + 24, f.y + 200, f.w - 48, baseY - f.y - 176, 24); c.fillStyle = '#FFEFF4'; c.fill(); c.clip();
      for (var i = 0; i < 18; i++) Art.symbol(c, 'paw', f.x + 40 + (i * 113) % (f.w - 80), f.y + 220 + (i * 71) % (baseY - f.y - 220), 10, 'rgba(255,150,180,0.15)');
      Art.tower(c, G.cx, baseY + 14, fl, max, fh, G.t, { ghost: true, pop: p.pop });
      c.restore();
      // gift markers
      [3, 6, 9, 12].forEach(function (k) {
        var gy = baseY + 14 - 18 - k * fh + fh * 0.5, got = fl >= k;
        c.save(); c.globalAlpha = got ? 0.45 : 1; Art.icon(c, 'gift', f.x + 64, gy, 40); c.restore();
        U.text(c, T('floor', { n: k }), f.x + 108, gy + 2, 18, Art.OUT, { align: 'left' });
        if (got) Art.icon(c, 'check', f.x + 64, gy, 30);
      });
      if (fl >= max) U.text(c, T('towerDone'), G.cx, btnY + 44, 36, '#E8513B');
      else {
        var cost = G.towerCost(fl), can = Save.d.fish >= cost;
        UI.btn('tbuild', G.cx - 210, btnY, 420, 92, can ? '#FF9EC0' : '#CFC4CC', T('buildFloor', { n: fl + 1 }) + '  ·  ' + cost, function () {
          if (!G.spend(cost)) { Sound.play('blocked'); G.toast(T('notEnough')); return; }
          Save.d.tower = fl + 1; Save.save();
          p.pop = 1; G.tw.add(p, { pop: 0 }, 0.6, { ease: U.ease.outElastic });
          var ny = baseY + 14 - 18 - (fl + 1) * fh + fh * 0.5;
          Sound.play('build'); Sound.meow('meow_happy', 0.65, 0); Native.vibrate(30); G.shake(5);
          Art.burst(G.fx, G.cx, ny, 26, 'star', ['#FFD24A', '#FF9EC0', '#FFFFFF'], { min: 100, max: 360, size: 9, life: 0.9, drag: 1.6 });
          Art.burst(G.fx, G.cx, ny, 8, 'heart', ['#FF8FB1', '#FFB3CC'], { min: 60, max: 180, g: -120, size: 9, life: 1 });
          Art.jellyFx(G.fx, G.cx, ny, 120);
          var gift = G.TOWER_GIFTS[fl + 1];
          if (gift) G.tw.wait(0.5, function () { Sound.play('chest'); G.grant(gift, G.cx, ny); });
          if (fl + 1 >= max) G.tw.wait(0.8, function () { Sound.play('jingle_chapter'); Art.burst(G.fx, G.cx, G.VH * 0.35, 60, 'confetti', ['#FF9EC0', '#FFD24A', '#8EC9F5', '#7FD6B8'], { min: 200, max: 700, size: 12, life: 1.6, up: 300, drag: 1.2 }); });
        }, { icon: 'hammer', size: 30, shine: can ? (G.t * 0.5) % 2.2 : 0 });
        U.text(c, T('towerGift'), G.cx, btnY - 14, 20, U.rgba(Art.OUT, 0.7));
      }
      G.closeX('twx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    p.onDown = function (x, y) { Art.jellyFx(G.fx, x, y, 80); Sound.jelly(undefined, 0.5); };
    G.pushPopup(p);
  };

  G.chestPopup = function (ch) {
    var p = {}, opened = {};
    p.draw = function (c) {
      var f = G.frame(p, 640, 640, T('chest'), '#FFB347'), stars = Save.chapterStars(ch), cs = chestsOf(ch);
      U.text(c, T('stationNames')[G.themeOf(ch)], G.cx, f.y + 80, 30, Art.OUT);
      U.font(c, 22, 700); c.fillStyle = U.rgba(Art.OUT, 0.75); c.textAlign = 'center'; c.fillText(T('chestDesc'), G.cx, f.y + 120);
      var bx = f.x + 60, bw = f.w - 120, by = f.y + 160;
      G.progressBar(bx, by, bw, 40, stars / 60, '#FFD24A', '');
      Art.bigStar(c, bx + 8, by + 20, 24, 1, true); U.text(c, stars + ' / 60', G.cx + 10, by + 21, 24, Art.OUT);
      G.CHESTS.forEach(function (k, i) {
        var mx = bx + bw * k.need / 60; c.strokeStyle = Art.OUT; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, by - 6); c.lineTo(mx, by + 46); c.stroke();
        var x = f.x + 60 + i * ((f.w - 120) / 3) + (f.w - 120) / 6, y = f.y + 330;
        var ready = stars >= k.need && !cs[i], done = cs[i];
        var bob = ready ? Math.sin(G.t * 5 + i) * 6 : 0, rot = ready ? Math.sin(G.t * 12) * 0.05 : 0;
        c.save(); c.translate(x, y + bob); c.rotate(rot); c.globalAlpha = done ? 0.45 : 1;
        if (ready) { c.fillStyle = 'rgba(255,230,120,' + (0.35 + 0.2 * Math.sin(G.t * 4)) + ')'; Art.ell(c, 0, 0, 70, 70); c.fill(); }
        Art.icon(c, 'chest', 0, 0, 100 + (opened[i] || 0) * 20); c.restore();
        U.text(c, '★' + k.need, x, y + 75, 24, Art.OUT);
        Art.icon(c, 'fish', x - (k.r.b ? 58 : 22), y + 108, 26); U.text(c, '' + k.r.f, x - (k.r.b ? 30 : 8), y + 109, 20, Art.OUT, { align: 'left' });
        if (k.r.b) Art.icon(c, k.r.b === 'seat' ? 'cushion' : 'balloon', x + 40, y + 106, 34);
        UI.btn('chest' + i, x - 75, y + 130, 150, 64, ready ? '#FF9E3D' : '#CFC4CC', done ? T('opened') : T('open'), function () {
          if (!ready) return;
          cs[i] = 1; Save.save(); opened[i] = 1; G.tw.add(opened, (function () { var o = {}; o[i] = 0; return o; })(), 0.5, { ease: U.ease.outElastic });
          Sound.play('chest'); Sound.meow('meow_happy', 0.6); Native.vibrate(40); G.shake(8);
          Art.burst(G.fx, x, y, 30, 'star', ['#FFD24A', '#FFFFFF', '#FF9EC0'], { min: 120, max: 420, size: 10, life: 1, drag: 1.5 });
          Art.ring(G.fx, x, y, '#FFE36A', 40, 0.6);
          G.grant(k.r, x, y);
        }, { size: 26, depth: 5, disabled: !ready });
      });
      G.closeX('chx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };

  G.missionsPopup = function () {
    var p = {};
    p.draw = function (c) {
      var m = Missions.get(), f = G.frame(p, 640, 760, T('missions'), '#7FD6B8');
      Missions.DEFS.forEach(function (d, i) {
        var y = f.y + 70 + i * 130, x = f.x + 40, w = f.w - 80, prog = Math.min(d.goal, m.p[d.key] || 0), done = prog >= d.goal, claimed = m.c[i];
        U.rr(c, x, y, w, 112, 22); c.fillStyle = claimed ? '#EFE7EC' : done ? '#FFF6D8' : '#FFFFFF'; c.fill(); c.lineWidth = 3; c.strokeStyle = Art.OUT; c.stroke();
        U.text(c, T(d.text, { n: d.goal }), x + 24, y + 32, 26, Art.OUT, { align: 'left', maxW: w - 220 });
        G.progressBar(x + 24, y + 58, w - 230, 34, prog / d.goal, '#9ADBA5', prog + ' / ' + d.goal);
        if (d.reward.f) { Art.icon(c, 'fish', x + w - 170, y + 32, 34); U.text(c, '×' + d.reward.f, x + w - 125, y + 33, 22, Art.OUT); }
        else { Art.icon(c, 'cushion', x + w - 160, y + 34, 40); }
        if (claimed) Art.icon(c, 'check', x + w - 70, y + 70, 46);
        else UI.btn('mcl' + i, x + w - 132, y + 52, 116, 52, done ? '#FF9E3D' : '#CFC4CC', T('claim'), function () {
          if (!done || m.c[i]) return;
          m.c[i] = 1; Save.save(); Sound.play('mission'); Sound.meow('meow_chirp', 0.5);
          Art.burst(G.fx, x + w - 74, y + 78, 14, 'star', ['#FFD24A', '#9ADBA5'], { size: 8, life: 0.7 });
          G.grant(d.reward, x + w - 74, y + 78);
        }, { size: 22, depth: 4, disabled: !done });
      });
      var allDone = m.c.every(function (v) { return v; }), y2 = f.y + 600;
      U.rr(c, f.x + 40, y2, f.w - 80, 110, 22); c.fillStyle = allDone && !m.all ? '#FFF1C9' : '#F7F0F3'; c.fill(); c.lineWidth = 3; c.strokeStyle = Art.OUT; c.stroke();
      Art.icon(c, 'gift', f.x + 100, y2 + 55, 64);
      U.text(c, T('mAll'), f.x + 150, y2 + 34, 24, Art.OUT, { align: 'left', maxW: 250 });
      Art.icon(c, 'fish', f.x + 165, y2 + 74, 30); U.text(c, '×' + Missions.ALL.f, f.x + 186, y2 + 75, 22, Art.OUT, { align: 'left' }); Art.icon(c, 'balloon', f.x + 270, y2 + 72, 38);
      if (m.all) Art.icon(c, 'check', f.x + f.w - 110, y2 + 55, 46);
      else UI.btn('mall', f.x + f.w - 200, y2 + 26, 150, 60, allDone ? '#FF9E3D' : '#CFC4CC', T('claim'), function () {
        if (!allDone || m.all) return;
        m.all = 1; Save.save(); Sound.play('chest'); G.shake(6);
        Art.burst(G.fx, G.cx, y2 + 55, 40, 'confetti', ['#FF9EC0', '#FFD24A', '#8EC9F5', '#7FD6B8'], { min: 150, max: 500, size: 10, life: 1.2, up: 200, drag: 1.2 });
        G.grant(Missions.ALL, G.cx, y2 + 55);
      }, { size: 24, depth: 4, disabled: !allDone });
      G.closeX('mx2', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };

  G.confirmExit = function () {
    var p = {};
    p.draw = function (c) {
      var f = G.frame(p, 560, 330, T('exitTitle'), '#B7A6E0');
      Art.cat(c, G.cx, f.y + 140, 120, 3, { eyes: 'sad', tag: true });
      UI.btn('exy', f.x + 40, f.y + 220, 220, 80, '#FF8F8F', T('yes'), function () { Save.save(true); Native.exit(); });
      UI.btn('exn', f.x + f.w - 260, f.y + 220, 220, 80, '#7FD6B8', T('no'), function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
    Sound.meow('meow_sad', 0.4);
  };

  G.settingsPopup = function (extra) {
    var p = {};
    p.draw = function (c) {
      var h = extra ? 160 + 3 * 92 + 120 : 160 + 7 * 92 + 40;
      var f = G.frame(p, 600, h, extra ? T('paused') : T('settings'), '#B7A6E0');
      var y = f.y + 70, x = f.x + 50, w = f.w - 100, d = Save.d.settings;
      function toggle(id, icon, label, key) {
        Art.icon(c, icon, x + 34, y + 40, 50, '#FFFFFF');
        U.text(c, label, x + 80, y + 40, 30, Art.OUT, { align: 'left' });
        UI.btn(id, x + w - 170, y + 6, 170, 68, d[key] ? '#7FD6B8' : '#C9B6C3', d[key] ? T('on') : T('off'), function () {
          d[key] = d[key] ? 0 : 1; Save.save(); Sound.apply(); if (key === 'music' && d.music) Sound.music(Sound.curName, true);
        }, { depth: 5, size: 28 });
        y += 92;
      }
      toggle('sm', 'music', T('music'), 'music');
      toggle('ss', 'sound', T('sound'), 'sfx');
      toggle('sv', 'vib', T('vibration'), 'vib');
      if (!extra) {
        Art.icon(c, 'globe', x + 34, y + 40, 50);
        U.text(c, T('language'), x + 80, y + 40, 30, Art.OUT, { align: 'left' });
        var names = { ko: '한국어', en: 'English', ja: '日本語' };
        UI.btn('sl', x + w - 170, y + 6, 170, 68, '#8EC9F5', names[I18N.lang], function () {
          var order = ['ko', 'en', 'ja']; I18N.lang = order[(order.indexOf(I18N.lang) + 1) % 3]; d.lang = I18N.lang; Save.save();
        }, { depth: 5, size: 26 });
        y += 100;
        UI.btn('spriv', x, y, w / 2 - 8, 70, '#9ADBA5', T('privacy'), function () { Native.openUrl(window.PRIVACY_URL || 'privacy.html'); }, { depth: 5, size: 22 });
        UI.btn('srest', x + w / 2 + 8, y, w / 2 - 8, 70, '#FFB347', T('restore'), function () {
          Native.restore(function (ok) { if (ok) G.grantAdFree(); else G.toast(T('restore') + ' ✕'); });
        }, { depth: 5, size: 22 });
        y += 92;
        UI.btn('sump', x, y, w / 2 - 8, 70, '#C2ACF3', T('privacyOptions'), function () { Native.privacyOptions(); }, { depth: 5, size: 20, disabled: !Native.privacyOptionsRequired() });
        UI.btn('scred', x + w / 2 + 8, y, w / 2 - 8, 70, '#FF9EC0', T('credits'), function () { G.creditsPopup(); }, { depth: 5, size: 22 });
        y += 92;
        U.text(c, T('version') + ' ' + Native.version(), G.cx, y + 30, 20, U.rgba(Art.OUT, 0.6));
        G.closeX('sx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      } else {
        y += 10;
        var bw = (w - 32) / 3;
        UI.btn('pres', x, y, bw, 90, '#7FD6B8', null, function () { G.closePopup(p); }, { icon: 'play' });
        UI.btn('pret', x + bw + 16, y, bw, 90, '#FFB347', null, function () { G.closePopup(p); extra.retry(); }, { icon: 'retry' });
        UI.btn('phom', x + 2 * (bw + 16), y, bw, 90, '#8EC9F5', null, function () { G.closePopup(p); extra.home(); }, { icon: 'home' });
      }
      f.end();
    };
    G.pushPopup(p);
  };

  G.creditsPopup = function () {
    var p = {};
    p.draw = function (c) {
      var f = G.frame(p, 600, 520, T('credits'), '#FF9EC0');
      Art.cat(c, G.cx, f.y + 150, 135, Art.MOCHI, { acc: 'conductor', eyes: 'happy' });
      U.font(c, 26, 700); c.fillStyle = Art.OUT; c.textAlign = 'center'; c.textBaseline = 'middle';
      T('credits_text').split('\n').forEach(function (l, i) { c.fillText(l, G.cx, f.y + 260 + i * 38); });
      UI.btn('crok', G.cx - 120, f.y + f.h - 110, 240, 80, '#7FD6B8', T('ok'), function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };

  G.shopPopup = function () {
    var p = {};
    p.draw = function (c) {
      var f = G.frame(p, 620, 640, T('removeAds'), '#FF8FA3'), y = f.y;
      Art.icon(c, 'noads', G.cx - 80, y + 150, 120);
      Art.cat(c, G.cx + 90, y + 150, 135, Art.MOCHI, { acc: 'conductor', eyes: 'happy' });
      U.font(c, 26, 700); c.fillStyle = Art.OUT; c.textAlign = 'center'; c.textBaseline = 'middle';
      U.wrap(c, T('removeAdsDesc'), f.w - 90).forEach(function (l, i) { c.fillText(l, G.cx, y + 280 + i * 40); });
      if (Save.d.adFree) U.text(c, T('purchased'), G.cx, y + f.h - 150, 32, '#3FAE7F');
      else {
        var price = Native.getPrice();
        UI.btn('buy', G.cx - 200, y + f.h - 190, 400, 100, '#FF8FA3', T('buy') + (price ? ' · ' + price : ''), function () {
          Native.buyRemoveAds(function (ok) { if (ok) { G.grantAdFree(); G.closePopup(p); } });
        }, { size: 36, shine: (G.t * 0.5) % 2.2 });
        UI.btn('rest', G.cx - 120, y + f.h - 70, 240, 50, '#C9B6C3', T('restore'), function () { Native.restore(function (ok) { if (ok) { G.grantAdFree(); G.closePopup(p); } else G.toast(T('restore') + ' ✕'); }); }, { size: 22, depth: 4 });
      }
      G.closeX('shx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };
  G.grantAdFree = function () {
    var first = !Save.d.unlocked.adFreeBonus;
    Save.d.adFree = true;
    if (first) {
      Save.d.unlocked.adFreeBonus = 1;
      Save.d.boosters.seat++; Save.d.boosters.lift++; Save.d.boosters.undo++;
      G.addFish(1000, G.cx, G.VH / 2, G.cx - 300, G.safeTop + 56);
      Sound.play('jingle_chapter'); Sound.meow('meow_happy', 0.7); G.toast(T('purchased'), 2.5);
      Art.burst(G.fx, G.cx, G.VH * 0.4, 50, 'confetti', ['#FF9EC0', '#FFD24A', '#8EC9F5', '#7FD6B8'], { min: 200, max: 700, size: 12, life: 1.5, up: 300, drag: 1.2 });
    }
    Save.save(true);
  };
  Native.onAdFree = function () { if (!Save.d.unlocked.adFreeBonus) G.grantAdFree(); };

  G.fishPopup = function () {
    var p = {}, REW = 50, MAXN = 5;
    p.draw = function (c) {
      var a = Save.d.ads; if (a.fishDay !== U.today()) { a.fishDay = U.today(); a.fishN = 0; }
      var left = MAXN - a.fishN;
      var f = G.frame(p, 560, 460, T('getFish'), '#8EC9F5');
      Art.icon(c, 'fish', G.cx - 60, f.y + 160, 110); U.text(c, '+' + REW, G.cx + 70, f.y + 160, 56, Art.OUT);
      U.text(c, T('fishAdLeft', { n: left }), G.cx, f.y + 250, 26, U.rgba(Art.OUT, 0.7));
      UI.btn('fad', G.cx - 200, f.y + 300, 400, 96, '#7FD6B8', T('fishAd', { n: REW }), function () {
        Native.rewarded('fish', function (ok) {
          if (ok) { a.fishN++; Save.save(); G.addFish(REW, G.cx, G.VH / 2, G.cx - 300, G.safeTop + 56); Sound.meow('meow_happy'); }
        });
      }, { icon: 'ad', disabled: left <= 0, size: 30 });
      G.closeX('fx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };

  var DAILY = [{ f: 50 }, { b: 'seat' }, { f: 80 }, { b: 'undo' }, { f: 120 }, { b: 'lift' }, { f: 200, all: 1 }];
  G.dailyPopup = function () {
    var p = {};
    p.draw = function (c) {
      var f = G.frame(p, 660, 700, T('daily'), '#FFB347');
      var avail = Save.d.daily.last !== U.today(), idx = Save.d.daily.idx % 7;
      for (var i = 0; i < 7; i++) {
        var big = i === 6, w = big ? 560 : 176, h = 150, x = big ? f.x + 50 : f.x + 50 + (i % 3) * 192, y = f.y + 70 + Math.floor(i / 3) * 166;
        var claimed = i < idx || (i === idx && !avail), cur = i === idx && avail;
        U.rr(c, x, y, w, h, 24); c.fillStyle = cur ? '#FFF1C9' : claimed ? '#EFE7EC' : '#FFFFFF'; c.fill(); c.lineWidth = cur ? 5 : 3; c.strokeStyle = cur ? '#FF9E3D' : Art.OUT; c.stroke();
        U.text(c, T('day', { n: i + 1 }), x + w / 2, y + 26, 24, Art.OUT);
        var d = DAILY[i];
        if (d.f) { Art.icon(c, 'fish', x + w / 2 - (big ? 120 : 30), y + 88, 56); U.text(c, '×' + d.f, x + w / 2 + (big ? -40 : 30), y + 90, 30, Art.OUT); }
        if (d.b) Art.icon(c, { seat: 'cushion', undo: 'undo', lift: 'balloon' }[d.b], x + w / 2, y + 90, 64);
        if (d.all) { Art.icon(c, 'cushion', x + w / 2 + 60, y + 90, 50); Art.icon(c, 'undo', x + w / 2 + 130, y + 90, 50); Art.icon(c, 'balloon', x + w / 2 + 200, y + 90, 50); }
        if (claimed) Art.icon(c, 'check', x + w - 30, y + 30, 40);
      }
      UI.btn('dclaim', G.cx - 200, f.y + f.h - 130, 400, 96, avail ? '#FF9E3D' : '#C9B6C3', avail ? T('claim') : T('comeBack'), function () {
        if (Save.d.daily.last === U.today()) return;
        var d = DAILY[idx];
        Save.d.daily.last = U.today(); Save.d.daily.idx = (idx + 1) % 7;
        if (d.b) { Save.d.boosters[d.b]++; G.toast('+1 ' + T({ seat: 'boosterSeat', undo: 'boosterUndo', lift: 'boosterLift' }[d.b])); }
        if (d.all) { Save.d.boosters.seat++; Save.d.boosters.undo++; Save.d.boosters.lift++; }
        Save.save();
        if (d.f) G.addFish(d.f, G.cx, G.VH / 2, G.cx - 300, G.safeTop + 56);
        Sound.play('star'); Sound.meow('meow_happy');
        Art.burst(G.fx, G.cx, G.VH * 0.5, 30, 'star', ['#FFD24A', '#FF9EC0'], { size: 9, life: 0.9 });
        G.tw.wait(0.5, function () { G.closePopup(p); });
      }, { disabled: !avail, size: 34, shine: avail ? (G.t * 0.5) % 2.2 : 0 });
      G.closeX('dx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };

  G.mapPopup = function (home) {
    var p = {};
    p.draw = function (c) {
      var f = G.frame(p, 620, 820, T('stations'), '#8EC9F5');
      var cur = G.chapterOf(Save.d.level), first = Math.max(0, cur - 2);
      for (var i = 0; i < 5; i++) {
        var ch = first + i, ti = G.themeOf(ch), th = Art.THEMES[ti];
        var x = f.x + 40, y = f.y + 70 + i * 140, w = f.w - 80, h = 124;
        var locked = ch > cur, dn = G.decorOf(ch).filter(function (v) { return v; }).length;
        c.save(); U.rr(c, x, y, w, h, 26); c.clip();
        var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]); c.fillStyle = g; c.fillRect(x, y, w, h);
        c.fillStyle = th.hill[0]; c.fillRect(x, y + h * 0.7, w, h);
        if (locked) { c.fillStyle = 'rgba(60,40,60,0.45)'; c.fillRect(x, y, w, h); }
        c.restore();
        U.rr(c, x, y, w, h, 26); c.lineWidth = ch === home.viewCh ? 6 : 3.2; c.strokeStyle = ch === home.viewCh ? '#FF9E3D' : Art.OUT; c.stroke();
        U.text(c, T('stationNames')[ti] + (ch >= 5 ? ' ★' + (Math.floor(ch / 5) + 1) : ''), x + 30, y + 40, 32, '#FFFFFF', { align: 'left', stroke: Art.OUT, sw: 7, maxW: w - 200 });
        U.text(c, 'Lv ' + (ch * 20 + 1) + '–' + (ch * 20 + 20) + '   ★' + Save.chapterStars(ch) + '/60', x + 30, y + 88, 24, '#FFFFFF', { align: 'left', stroke: Art.OUT, sw: 5 });
        if (locked) Art.icon(c, 'lock', x + w - 70, y + h / 2, 64);
        else if (dn === 5) { c.save(); c.translate(x + w - 70, y + h / 2); c.rotate(-0.2); Art.ell(c, 0, 0, 46, 46); c.fillStyle = '#FFF1D6'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#E8513B'; c.stroke(); Art.cat(c, 0, 6, 58, Art.MOCHI, { headOnly: true, eyes: 'happy' }); c.restore(); }
        else U.text(c, dn + '/5', x + w - 70, y + h / 2, 34, '#FFFFFF', { stroke: Art.OUT, sw: 7 });
        if (!locked) (function (ch) { UI.hit('map' + ch, x, y, w, h, function () { home.setView(ch); G.closePopup(p); }); })(ch);
      }
      G.closeX('mx', f.x + f.w - 20, f.y + 20, function () { G.closePopup(p); });
      f.end();
    };
    G.pushPopup(p);
  };

  G.start = function () {
    Save.load();
    I18N.lang = Save.d.settings.lang || I18N.detect();
    if (Native.isAndroid && window.AndroidBridge.isAdFree && window.AndroidBridge.isAdFree()) Save.d.adFree = true;
    G.fishShown = Save.d.fish;
    resize();
    G.scene = BootScene();
    requestAnimationFrame(function (t) { last = t; loop(t); });
    var boot = G.scene, finished = false;
    var go = function () { if (finished) return; finished = true; boot.p = 1; setTimeout(function () { G.go(TitleScene); }, 200); };
    Sound.init().then(function () { return Sound.loadAll(function (p) { boot.p = p * 0.95; }); }).then(go, go);
    setTimeout(go, 6000);
  };
})();
