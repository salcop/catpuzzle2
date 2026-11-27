/* utilities: math, easing, tweens, colour + text helpers */
(function () {
  'use strict';
  var U = {};
  U.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  U.lerp = function (a, b, t) { return a + (b - a) * t; };
  U.rand = function (a, b) { return a + Math.random() * (b - a); };
  U.randi = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  U.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  U.dist = function (x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); };
  U.today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  U.ease = {
    linear: function (t) { return t; },
    inQuad: function (t) { return t * t; },
    outQuad: function (t) { return 1 - (1 - t) * (1 - t); },
    inOutQuad: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    outBack: function (t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: function (t) { if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1; },
    outBounce: function (t) {
      var n1 = 7.5625, d1 = 2.75;
      if (t < 1 / d1) return n1 * t * t;
      if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
      if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  };

  function Tweens() { this.list = []; }
  Tweens.prototype.add = function (obj, props, dur, opts) {
    opts = opts || {};
    var tw = { obj: obj, from: {}, to: props, dur: Math.max(0.0001, dur), t: -(opts.delay || 0), ease: opts.ease || U.ease.outQuad, done: opts.done, started: false };
    this.list.push(tw); return tw;
  };
  Tweens.prototype.wait = function (dur, fn) { return this.add({}, {}, dur, { done: fn }); };
  Tweens.prototype.update = function (dt) {
    var l = this.list;
    for (var i = 0; i < l.length; i++) {
      var tw = l[i];
      if (tw.killed) continue;
      tw.t += dt;
      if (tw.t < 0) continue;
      if (!tw.started) { tw.started = true; for (var k in tw.to) tw.from[k] = tw.obj[k]; }
      var p = Math.min(1, tw.t / tw.dur), e = tw.ease(p);
      for (var k2 in tw.to) tw.obj[k2] = tw.from[k2] + (tw.to[k2] - tw.from[k2]) * e;
      if (p >= 1) { tw.killed = true; if (tw.done) tw.done(); }
    }
    this.list = this.list.filter(function (x) { return !x.killed; });
  };
  U.Tweens = Tweens;

  U.hex2rgb = function (h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  U.rgb2hex = function (r, g, b) { return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1); };
  U.shade = function (hex, amt) {
    var c = U.hex2rgb(hex), t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return U.rgb2hex(c[0] + (t - c[0]) * p, c[1] + (t - c[1]) * p, c[2] + (t - c[2]) * p);
  };
  U.mix = function (h1, h2, t) { var a = U.hex2rgb(h1), b = U.hex2rgb(h2); return U.rgb2hex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); };
  U.rgba = function (hex, a) { var c = U.hex2rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };

  U.rr = function (ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  U.FONT = "'Jua','Pretendard','Apple SD Gothic Neo','Noto Sans KR','Noto Sans JP','Noto Sans CJK KR','Malgun Gothic',system-ui,sans-serif";
  U.font = function (ctx, size, weight) { ctx.font = (weight || 800) + ' ' + Math.round(size) + 'px ' + U.FONT; };
  U.text = function (ctx, str, x, y, size, fill, opts) {
    opts = opts || {};
    U.font(ctx, size, opts.weight);
    ctx.textAlign = opts.align || 'center'; ctx.textBaseline = opts.baseline || 'middle';
    if (opts.maxW) { var w = ctx.measureText(str).width; if (w > opts.maxW) U.font(ctx, size * opts.maxW / w, opts.weight); }
    if (opts.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = opts.stroke; ctx.lineWidth = opts.sw || size * 0.22; ctx.strokeText(str, x, y); }
    ctx.fillStyle = fill; ctx.fillText(str, x, y);
  };
  U.wrap = function (ctx, str, maxW) {
    var out = [];
    str.split('\n').forEach(function (para) {
      var line = '', tokens = [];
      para.split(/(\s+)/).forEach(function (w) {
        if (/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(w) && ctx.measureText(w).width > maxW * 0.5) { for (var i = 0; i < w.length; i++) tokens.push(w[i]); }
        else tokens.push(w);
      });
      tokens.forEach(function (tk) {
        var test = line + tk;
        if (ctx.measureText(test).width > maxW && line.trim()) { out.push(line.trim()); line = tk.trim() ? tk : ''; }
        else line = test;
      });
      if (line.trim() || !out.length) out.push(line.trim());
    });
    return out;
  };
  U.fmt = function (n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  window.U = U;
})();
