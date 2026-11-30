/* Procedural vector art v4 – every visual in the game is drawn here (no bitmap assets).
 * Style: "baby schema" chibi – big head, low wide-set sparkly eyes, tiny body, soft outlines, pastel shading.
 * v4: jelly paw-pad tap stamp, ice cats, cat tower. */
(function () {
  'use strict';
  var A = {};
  var OUT = A.OUT = '#6A4A55';

  A.CATS = [
    { body: '#FFBE76', dark: '#F29A4A', belly: '#FFF0DC', ear: '#FFB5AA', sym: 'fish', car: '#FFAE5E', pat: 'tabby', iris: '#7A4B2A', bow: '#7FC8F2' },
    { body: '#FFFFFF', dark: '#E9E0EC', belly: '#FFFFFF', ear: '#FFB8CB', sym: 'heart', car: '#FFFFFF', pat: 'calico', iris: '#5A6FB8', bow: '#FF8FB1' },
    { body: '#5C5470', dark: '#443D57', belly: '#7A7190', ear: '#F2A0B4', sym: 'moon', car: '#665E82', pat: 'none', iris: '#E0A92A', bow: '#FFD24A' },
    { body: '#AFC2E4', dark: '#8AA0CC', belly: '#E8EEF9', ear: '#F7B8C8', sym: 'star', car: '#9DB3DE', pat: 'muzzle', iris: '#3F6FA8', bow: '#FFD24A' },
    { body: '#CFA07A', dark: '#A27552', belly: '#F4E3D2', ear: '#F5B4AE', sym: 'cookie', car: '#C49270', pat: 'mask', iris: '#5A3A22', bow: '#FF9E7A' },
    { body: '#FFBDD5', dark: '#F590B5', belly: '#FFEAF2', ear: '#FF94B6', sym: 'flower', car: '#FFA8C8', pat: 'spark', iris: '#B84A7A', bow: '#FFFFFF' },
    { body: '#9FE3CB', dark: '#62C4A3', belly: '#E4F8F0', ear: '#FFB8C8', sym: 'leaf', car: '#86D8BB', pat: 'spark', iris: '#2E8A6A', bow: '#FFB3CC' },
    { body: '#CDB9F6', dark: '#A891E6', belly: '#F2ECFF', ear: '#FFBCD3', sym: 'gem', car: '#BCA6F3', pat: 'spark', iris: '#6A4FC0', bow: '#FFE07A' }
  ];
  A.MOCHI = { body: '#FFF2D8', dark: '#F2D4A4', belly: '#FFFFFF', ear: '#FFB7B0', sym: 'star', pat: 'none', iris: '#6A4030' };
  A.GOMI = { body: '#BFC4D0', dark: '#959BAD', belly: '#EDEFF4', ear: '#F2B0B8', pat: 'muzzle', iris: '#4A4A5A' };
  A.MARI = { body: '#FFFFFF', dark: '#E9E0EC', belly: '#FFFFFF', ear: '#FFB8CB', pat: 'calico', iris: '#3F7FC0' };
  A.BAM = { body: '#BB8660', dark: '#8E6142', belly: '#EFDAC4', ear: '#F2ACA4', pat: 'mask', iris: '#4A2E1A' };
  A.YUZU = { body: '#FFCF7A', dark: '#F2A847', belly: '#FFF3D6', ear: '#FFB7A8', pat: 'tabby', iris: '#7A5020' };
  A.LUNA = { body: '#524A66', dark: '#3A334C', belly: '#706888', ear: '#F2A0B4', pat: 'none', iris: '#5FD0F0' };
  A.EXPRESS = { car: '#FFD45A', body: '#FFD45A', dark: '#E8A800', ear: '#FFB3C6', sym: 'star' };

  function ell(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2); }
  function fs(ctx, fill, lw) { ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); } }
  function radial(ctx, x, y, r, c0, c1) { var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  A.ell = ell;

  A.symbol = function (ctx, kind, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color || OUT; ctx.strokeStyle = color || OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var u = r, i;
    ctx.beginPath();
    switch (kind) {
      case 'fish':
        ctx.ellipse(-0.1 * u, 0, 0.62 * u, 0.4 * u, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0.4 * u, 0); ctx.lineTo(0.9 * u, -0.42 * u); ctx.lineTo(0.9 * u, 0.42 * u); ctx.closePath(); ctx.fill(); break;
      case 'heart':
        ctx.moveTo(0, 0.75 * u); ctx.bezierCurveTo(-1.1 * u, 0, -0.55 * u, -0.95 * u, 0, -0.35 * u); ctx.bezierCurveTo(0.55 * u, -0.95 * u, 1.1 * u, 0, 0, 0.75 * u); ctx.fill(); break;
      case 'moon':
        ctx.arc(0, 0, 0.75 * u, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0.38 * u, -0.25 * u, 0.6 * u, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; break;
      case 'star':
        for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.42 * u : 0.88 * u; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); break;
      case 'sparkle':
        ctx.moveTo(0, -u); ctx.quadraticCurveTo(0.12 * u, -0.12 * u, u, 0); ctx.quadraticCurveTo(0.12 * u, 0.12 * u, 0, u); ctx.quadraticCurveTo(-0.12 * u, 0.12 * u, -u, 0); ctx.quadraticCurveTo(-0.12 * u, -0.12 * u, 0, -u); ctx.fill(); break;
      case 'cookie':
        ctx.arc(0, 0, 0.75 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF6E9'; [[-0.3, -0.25], [0.25, -0.1], [-0.05, 0.35], [0.35, 0.38]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * u, p[1] * u, 0.13 * u, 0, 7); ctx.fill(); }); break;
      case 'flower':
        for (i = 0; i < 5; i++) { var an = i * Math.PI * 2 / 5 - Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(an) * 0.45 * u, Math.sin(an) * 0.45 * u, 0.36 * u, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#FFF6E9'; ctx.beginPath(); ctx.arc(0, 0, 0.25 * u, 0, 7); ctx.fill(); break;
      case 'leaf':
        ctx.moveTo(-0.75 * u, 0.6 * u); ctx.quadraticCurveTo(-0.7 * u, -0.7 * u, 0.75 * u, -0.7 * u); ctx.quadraticCurveTo(0.7 * u, 0.6 * u, -0.75 * u, 0.6 * u); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.12 * u; ctx.beginPath(); ctx.moveTo(-0.55 * u, 0.4 * u); ctx.lineTo(0.45 * u, -0.45 * u); ctx.stroke(); break;
      case 'gem':
        ctx.moveTo(-0.75 * u, -0.2 * u); ctx.lineTo(-0.4 * u, -0.65 * u); ctx.lineTo(0.4 * u, -0.65 * u); ctx.lineTo(0.75 * u, -0.2 * u); ctx.lineTo(0, 0.8 * u); ctx.closePath(); ctx.fill(); break;
      case 'paw':
        ctx.ellipse(0, 0.25 * u, 0.48 * u, 0.4 * u, 0, 0, 7); ctx.fill();
        [[-0.55, -0.3], [-0.2, -0.62], [0.2, -0.62], [0.55, -0.3]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0] * u, p[1] * u, 0.17 * u, 0.21 * u, 0, 0, 7); ctx.fill(); }); break;
      case 'snow':
        ctx.lineWidth = 0.16 * u;
        for (i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, -u); ctx.lineTo(0, u); ctx.moveTo(-0.3 * u, -0.7 * u); ctx.lineTo(0, -0.5 * u); ctx.lineTo(0.3 * u, -0.7 * u); ctx.moveTo(-0.3 * u, 0.7 * u); ctx.lineTo(0, 0.5 * u); ctx.lineTo(0.3 * u, 0.7 * u); ctx.stroke(); ctx.restore(); } break;
    }
    ctx.restore();
  };

  /** squishy jelly paw-pad stamp. a = animation progress 0..1 */
  A.jelly = function (ctx, x, y, s, a, col, rot) {
    col = col || '#FFA9C4';
    var k = a < 0.2 ? U.ease.outBack(a / 0.2) * 1.15 : 1.15 - 0.15 * Math.min(1, (a - 0.2) / 0.2);
    var wob = Math.sin(a * 28) * 0.16 * Math.max(0, 1 - a * 1.4);
    var alpha = a > 0.55 ? Math.max(0, 1 - (a - 0.55) / 0.45) : 1;
    if (alpha <= 0) return;
    var dark = U.shade(col, -0.22);
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.globalAlpha *= alpha;
    var sc = s / 100 * k; ctx.scale(sc * (1 + wob), sc * (1 - wob));
    // soft glow
    var gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 70); gl.addColorStop(0, U.rgba(col, 0.35)); gl.addColorStop(1, U.rgba(col, 0)); ctx.fillStyle = gl; ell(ctx, 0, 0, 70, 70); ctx.fill();
    function bean(bx, by, rx, ry, kk) {
      if (kk <= 0) return;
      ctx.save(); ctx.translate(bx, by); ctx.scale(kk, kk);
      ell(ctx, 0, 2, rx, ry); ctx.fillStyle = dark; ctx.fill();
      var g = ctx.createRadialGradient(-rx * 0.3, -ry * 0.4, 1, 0, 0, Math.max(rx, ry) * 1.1); g.addColorStop(0, U.shade(col, 0.45)); g.addColorStop(1, col);
      ell(ctx, 0, 0, rx, ry); ctx.fillStyle = g; ctx.fill();
      ell(ctx, -rx * 0.32, -ry * 0.38, rx * 0.32, ry * 0.22, -0.4); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
      ctx.restore();
    }
    // main pad (rounded heart-ish trefoil)
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(-30, -8, -42, 22, -28, 34); ctx.bezierCurveTo(-14, 46, 14, 46, 28, 34); ctx.bezierCurveTo(42, 22, 30, -8, 0, 2); ctx.closePath();
    ctx.save(); ctx.translate(0, 3); ctx.fillStyle = dark; ctx.fill(); ctx.restore();
    var gm = ctx.createRadialGradient(-10, 10, 2, 0, 22, 44); gm.addColorStop(0, U.shade(col, 0.5)); gm.addColorStop(1, col);
    ctx.fillStyle = gm; ctx.fill();
    ell(ctx, -12, 14, 10, 6, -0.3); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
    var beans = [[-34, -16, 11, 13], [-13, -34, 11, 14], [13, -34, 11, 14], [34, -16, 11, 13]];
    beans.forEach(function (b, i) { var t = (a - 0.03 - i * 0.035) / 0.16; bean(b[0], b[1], b[2], b[3], t <= 0 ? 0 : t >= 1 ? 1 : U.ease.outBack(t)); });
    ctx.restore();
  };

  /** translucent ice block over a frozen cat */
  A.ice = function (ctx, x, y, s, t) {
    var u = s / 100;
    ctx.save(); ctx.translate(x, y);
    U.rr(ctx, -44 * u, -44 * u, 88 * u, 88 * u, 18 * u);
    var g = ctx.createLinearGradient(-44 * u, -44 * u, 44 * u, 44 * u); g.addColorStop(0, 'rgba(225,245,255,0.72)'); g.addColorStop(1, 'rgba(160,210,245,0.55)');
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3 * u; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
    ctx.lineWidth = 2 * u; ctx.strokeStyle = 'rgba(110,170,220,0.7)'; U.rr(ctx, -40 * u, -40 * u, 80 * u, 80 * u, 15 * u); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.moveTo(-34 * u, -10 * u); ctx.lineTo(-10 * u, -34 * u); ctx.lineTo(-2 * u, -34 * u); ctx.lineTo(-34 * u, -2 * u); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10 * u, 34 * u); ctx.lineTo(34 * u, 10 * u); ctx.lineTo(34 * u, 16 * u); ctx.lineTo(16 * u, 34 * u); ctx.fill();
    A.symbol(ctx, 'snow', 28 * u, -28 * u, 9 * u, '#FFFFFF');
    var tw = 0.5 + 0.5 * Math.sin((t || 0) * 3 + x * 0.1);
    A.symbol(ctx, 'sparkle', -26 * u, 24 * u, (3 + tw * 3) * u, 'rgba(255,255,255,' + (0.5 + tw * 0.5) + ')');
    ctx.restore();
  };

  A.bigStar = function (ctx, x, y, s, filled, face) {
    ctx.save(); ctx.translate(x, y);
    function path(k) { ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? 0.46 : 1) * s * k; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
    ctx.lineJoin = 'round';
    path(1); ctx.lineWidth = s * 0.16; ctx.strokeStyle = OUT; ctx.stroke();
    if (filled > 0) {
      var g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#FFF3A0'); g.addColorStop(0.5, '#FFD23F'); g.addColorStop(1, '#FFA92E');
      path(1); ctx.fillStyle = g; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ell(ctx, -s * 0.22, -s * 0.3, s * 0.18, s * 0.1, -0.6); ctx.fill();
      if (face) {
        ctx.fillStyle = OUT; ell(ctx, -s * 0.2, s * 0.02, s * 0.07, s * 0.09); ctx.fill(); ell(ctx, s * 0.2, s * 0.02, s * 0.07, s * 0.09); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.fillStyle = 'rgba(255,120,150,0.5)'; ell(ctx, -s * 0.36, s * 0.16, s * 0.08, s * 0.05); ctx.fill(); ell(ctx, s * 0.36, s * 0.16, s * 0.08, s * 0.05); ctx.fill();
      }
    } else { path(1); ctx.fillStyle = '#E9DDE4'; ctx.fill(); path(0.6); ctx.fillStyle = 'rgba(106,74,85,0.12)'; ctx.fill(); }
    ctx.restore();
  };

  A.cat = function (ctx, x, y, s, pal, o) {
    o = o || {};
    if (typeof pal === 'number') pal = A.CATS[pal];
    var u = s / 100, lw = 3 * u;
    ctx.save(); ctx.translate(x, y);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var hx = 0, hy = -8 * u;
    var HR = 37 * u, HRy = 30 * u;
    if (!o.headOnly) {
      if (!o.noShadow) { ell(ctx, 0, 41 * u, 27 * u, 6 * u); ctx.fillStyle = 'rgba(106,74,85,0.16)'; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(16 * u, 33 * u); ctx.bezierCurveTo(40 * u, 36 * u, 44 * u, 14 * u, 34 * u, 8 * u); ctx.quadraticCurveTo(28 * u, 4 * u, 30 * u, 12 * u);
      ctx.strokeStyle = OUT; ctx.lineWidth = 10 * u + lw * 2; ctx.stroke();
      ctx.strokeStyle = pal.body; ctx.lineWidth = 10 * u; ctx.stroke();
      if (pal.pat === 'tabby' || pal.pat === 'mask' || pal.pat === 'calico') { ctx.strokeStyle = pal.pat === 'calico' ? '#FFC48A' : pal.dark; ctx.setLineDash([4 * u, 6 * u]); ctx.stroke(); ctx.setLineDash([]); }
      ell(ctx, 0, 25 * u, 25 * u, 18 * u); fs(ctx, radial(ctx, 0, 25 * u, 25 * u, U.shade(pal.body, 0.25), pal.body), lw);
      ell(ctx, 0, 29 * u, 13 * u, 10 * u); ctx.fillStyle = pal.belly; ctx.fill();
      var wave = o.wave || 0;
      [[-11, wave], [11, 0]].forEach(function (pw) {
        var px = pw[0] * u, py = 39 * u - pw[1] * 16 * u;
        ell(ctx, px, py, 8.5 * u, 6 * u); fs(ctx, pal.body, lw);
        ctx.fillStyle = U.rgba('#FF9EB5', 0.85);
        ell(ctx, px, py + 1.2 * u, 2.6 * u, 2 * u); ctx.fill();
        [-3.4, 0, 3.4].forEach(function (dx) { ell(ctx, px + dx * u, py - 2.4 * u, 1.2 * u, 1.2 * u); ctx.fill(); });
      });
    }
    function earPath(sx) {
      ctx.beginPath(); ctx.moveTo(sx * 33 * u, -14 * u);
      ctx.quadraticCurveTo(sx * 36 * u, -42 * u, sx * 27 * u, -45 * u);
      ctx.quadraticCurveTo(sx * 20 * u, -46 * u, sx * 8 * u, -33 * u); ctx.closePath();
    }
    [-1, 1].forEach(function (sx) {
      ctx.save();
      if (o.earFlick && sx === 1) { ctx.translate(sx * 22 * u, -30 * u); ctx.rotate(0.25 * o.earFlick); ctx.translate(-sx * 22 * u, 30 * u); }
      earPath(sx); fs(ctx, pal.body, lw);
      if (pal.pat === 'calico' && sx === 1) { ctx.save(); earPath(sx); ctx.clip(); ctx.fillStyle = '#FFC48A'; ctx.fillRect(0, -50 * u, 45 * u, 40 * u); ctx.restore(); earPath(sx); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); }
      if (pal.pat === 'mask') { ctx.save(); earPath(sx); ctx.clip(); ctx.fillStyle = pal.dark; ell(ctx, sx * 28 * u, -46 * u, 9 * u, 9 * u); ctx.fill(); ctx.restore(); earPath(sx); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(sx * 28 * u, -20 * u); ctx.quadraticCurveTo(sx * 30 * u, -36 * u, sx * 25 * u, -39 * u); ctx.quadraticCurveTo(sx * 20 * u, -39 * u, sx * 13 * u, -29 * u); ctx.closePath();
      ctx.fillStyle = pal.ear; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6 * u;
      [[16, -28, 21, -33], [18, -24, 24, -30]].forEach(function (l) { ctx.beginPath(); ctx.moveTo(sx * l[0] * u, l[1] * u); ctx.lineTo(sx * l[2] * u, l[3] * u); ctx.stroke(); });
      ctx.restore();
    });
    ctx.beginPath();
    ctx.ellipse(hx, hy, HR, HRy, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(HR + 4 * u, hy + 10 * u, HR - 1 * u, hy + 12 * u);
    ctx.quadraticCurveTo(HR + 2 * u, hy + 16 * u, HR - 6 * u, hy + 20 * u);
    ctx.quadraticCurveTo(0, hy + HRy + 5 * u, -HR + 6 * u, hy + 20 * u);
    ctx.quadraticCurveTo(-HR - 2 * u, hy + 16 * u, -HR + 1 * u, hy + 12 * u);
    ctx.quadraticCurveTo(-HR - 4 * u, hy + 10 * u, -HR * Math.cos(Math.PI * 0.05) - 0.5 * u, hy - HRy * Math.sin(Math.PI * 0.05));
    ctx.closePath();
    fs(ctx, radial(ctx, hx, hy, HR, U.shade(pal.body, 0.3), pal.body), lw);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(hx, hy, HR - 1, HRy + 4 * u, 0, 0, Math.PI * 2); ctx.clip();
    if (pal.pat === 'calico') { ctx.fillStyle = '#FFC48A'; ell(ctx, 24 * u, hy - 15 * u, 17 * u, 14 * u); ctx.fill(); ctx.fillStyle = '#7A6470'; ell(ctx, -26 * u, hy - 18 * u, 11 * u, 9 * u); ctx.fill(); }
    if (pal.pat === 'tabby') {
      ctx.strokeStyle = pal.dark; ctx.lineWidth = 3.4 * u;
      [[-7, -36, -5, -29], [0, -38, 0, -30], [7, -36, 5, -29], [-36, -10, -29, -9], [-36, -4, -30, -4], [36, -10, 29, -9], [36, -4, 30, -4]].forEach(function (l) { ctx.beginPath(); ctx.moveTo(l[0] * u, l[1] * u); ctx.lineTo(l[2] * u, l[3] * u); ctx.stroke(); });
    }
    if (pal.pat === 'mask') { ctx.fillStyle = U.rgba(pal.dark, 0.55); ell(ctx, 0, hy - 18 * u, 30 * u, 14 * u); ctx.fill(); }
    if (pal.pat === 'muzzle' || pal.pat === 'mask') { ctx.fillStyle = pal.belly; ell(ctx, 0, hy + 16 * u, 17 * u, 11 * u); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ell(ctx, -12 * u, hy - 20 * u, 12 * u, 5 * u, -0.3); ctx.fill();
    ctx.restore();
    if (pal.pat === 'spark') A.symbol(ctx, 'sparkle', 0, hy - 22 * u, 4 * u, '#FFFFFF');
    var ey = hy + 6 * u, ex = 15 * u, mode = o.eyes || 'open', lx = (o.look || 0) * 2 * u;
    var eyeDark = '#2E2230', iris = pal.iris || '#5A3A30';
    ctx.lineWidth = 3.2 * u; ctx.strokeStyle = eyeDark;
    if (mode === 'open' || mode === 'wide' || mode === 'sad') {
      var rx = 7.2 * u, ry = (mode === 'wide' ? 9.6 : 8.6) * u;
      [-1, 1].forEach(function (sx) {
        var cx = sx * ex + lx;
        ell(ctx, cx, ey, rx, ry); ctx.fillStyle = eyeDark; ctx.fill();
        var g = ctx.createLinearGradient(0, ey - ry, 0, ey + ry); g.addColorStop(0, eyeDark); g.addColorStop(0.55, iris); g.addColorStop(1, U.shade(iris, 0.45));
        ell(ctx, cx, ey + 0.8 * u, rx - 1.4 * u, ry - 1.6 * u); ctx.fillStyle = g; ctx.fill();
        ell(ctx, cx, ey + 0.5 * u, 2.6 * u, ry - 3.4 * u); ctx.fillStyle = eyeDark; ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ell(ctx, cx - 2.6 * u, ey - 3.4 * u, 3.1 * u, 3.4 * u); ctx.fill();
        ell(ctx, cx + 2.6 * u, ey + 3.4 * u, 1.4 * u, 1.4 * u); ctx.fill();
        if (mode === 'wide') A.symbol(ctx, 'sparkle', cx + 2.4 * u, ey - 4.5 * u, 2.2 * u, '#FFFFFF');
        if (mode === 'sad') { ctx.strokeStyle = eyeDark; ctx.lineWidth = 2.4 * u; ctx.beginPath(); ctx.moveTo(cx - sx * 6 * u, ey - 13 * u); ctx.lineTo(cx + sx * 5 * u, ey - 10.5 * u); ctx.stroke(); }
      });
      if (mode === 'sad') { ell(ctx, ex + 6 * u, ey + 11 * u, 2.6 * u, 3.6 * u); ctx.fillStyle = '#9ADAFF'; ctx.fill(); ctx.fillStyle = '#fff'; ell(ctx, ex + 5.4 * u, ey + 10 * u, 0.8 * u, 1.1 * u); ctx.fill(); }
    } else if (mode === 'blink' || mode === 'sleep') {
      [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.arc(sx * ex, ey - 1 * u, 6 * u, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); });
    } else if (mode === 'happy') {
      [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.arc(sx * ex, ey + 3 * u, 6 * u, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); });
    } else if (mode === 'star') {
      [-1, 1].forEach(function (sx) { A.symbol(ctx, 'star', sx * ex, ey, 7.5 * u, '#FFC93A'); A.symbol(ctx, 'sparkle', sx * ex - 2 * u, ey - 3 * u, 2 * u, '#FFFFFF'); });
    }
    [-1, 1].forEach(function (sx) {
      var bx = sx * 25 * u, by = ey + 9 * u;
      var g = ctx.createRadialGradient(bx, by, 0, bx, by, 8 * u); g.addColorStop(0, 'rgba(255,120,150,0.55)'); g.addColorStop(1, 'rgba(255,120,150,0)');
      ctx.fillStyle = g; ell(ctx, bx, by, 9 * u, 6 * u); ctx.fill();
      ctx.strokeStyle = 'rgba(240,100,130,0.6)'; ctx.lineWidth = 1.3 * u;
      [-3, 0, 3].forEach(function (d) { ctx.beginPath(); ctx.moveTo(bx + d * u - 1 * u, by + 1.5 * u); ctx.lineTo(bx + d * u + 1 * u, by - 1.5 * u); ctx.stroke(); });
    });
    var ny = ey + 7 * u;
    ctx.beginPath(); ctx.moveTo(-2.4 * u, ny - 1 * u); ctx.quadraticCurveTo(0, ny - 2 * u, 2.4 * u, ny - 1 * u); ctx.quadraticCurveTo(0, ny + 2.2 * u, -2.4 * u, ny - 1 * u); ctx.fillStyle = '#FF8DA6'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.1 * u;
    if (o.mouth === 'open') {
      ctx.beginPath(); ctx.moveTo(-4 * u, ny + 2.5 * u); ctx.quadraticCurveTo(0, ny + 10 * u, 4 * u, ny + 2.5 * u); ctx.closePath(); ctx.fillStyle = '#E8637F'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FF9DB0'; ell(ctx, 0, ny + 6 * u, 2 * u, 1.4 * u); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-2.4 * u, ny + 1.6 * u, 2.4 * u, 0.15 * Math.PI, 0.95 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(2.4 * u, ny + 1.6 * u, 2.4 * u, 0.05 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.strokeStyle = U.rgba(OUT, 0.35); ctx.lineWidth = 1.4 * u;
    [[-1, -2], [-1, 3], [1, -2], [1, 3]].forEach(function (w) { ctx.beginPath(); ctx.moveTo(w[0] * 31 * u, ny + w[1] * u); ctx.lineTo(w[0] * 41 * u, ny + w[1] * 1.6 * u - 1 * u); ctx.stroke(); });
    if (o.tag && pal.sym && !o.headOnly) {
      ctx.strokeStyle = pal.bow || '#FF8FB1'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.arc(0, hy - 6 * u, 30 * u, 0.32 * Math.PI, 0.68 * Math.PI); ctx.stroke();
      ell(ctx, 0, 17 * u, 7.5 * u, 7.5 * u); fs(ctx, radial(ctx, 0, 17 * u, 7.5 * u, '#FFF3B0', '#FFC93A'), 2 * u);
      A.symbol(ctx, pal.sym, 0, 17.3 * u, 4.8 * u, '#8A5A2E');
    }
    if (o.acc) A.accessory(ctx, o.acc, u, hy);
    ctx.restore();
  };

  A.accessory = function (ctx, acc, u, hy) {
    var lw = 3 * u;
    ctx.save();
    if (acc === 'conductor') {
      ctx.translate(0, -36 * u); ctx.rotate(-0.06);
      ctx.beginPath(); ctx.moveTo(-22 * u, 4 * u); ctx.quadraticCurveTo(-24 * u, -17 * u, 0, -18 * u); ctx.quadraticCurveTo(24 * u, -17 * u, 22 * u, 4 * u); ctx.closePath(); fs(ctx, '#4A68B4', lw);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ell(ctx, -8 * u, -10 * u, 8 * u, 3 * u, -0.2); ctx.fill();
      U.rr(ctx, -26 * u, 0, 52 * u, 8 * u, 4 * u); fs(ctx, '#33498A', lw);
      ell(ctx, 0, -7 * u, 5.5 * u, 5.5 * u); fs(ctx, '#FFD24A', 2 * u);
      A.symbol(ctx, 'paw', 0, -7 * u, 3.4 * u, '#C98B16');
    } else if (acc === 'grandpa') {
      ctx.strokeStyle = OUT; ctx.lineWidth = 2.4 * u;
      ell(ctx, -15 * u, hy + 6 * u, 10 * u, 10 * u); ctx.stroke(); ell(ctx, 15 * u, hy + 6 * u, 10 * u, 10 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5 * u, hy + 6 * u); ctx.lineTo(5 * u, hy + 6 * u); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      var my = hy + 17 * u;
      ctx.beginPath(); ctx.moveTo(0, my); ctx.quadraticCurveTo(-10 * u, my - 2 * u, -19 * u, my + 6 * u); ctx.quadraticCurveTo(-8 * u, my + 8 * u, 0, my + 3 * u);
      ctx.quadraticCurveTo(8 * u, my + 8 * u, 19 * u, my + 6 * u); ctx.quadraticCurveTo(10 * u, my - 2 * u, 0, my); ctx.fill(); ctx.lineWidth = 1.6 * u; ctx.stroke();
      ctx.translate(0, -36 * u);
      ctx.beginPath(); ctx.moveTo(-20 * u, 4 * u); ctx.quadraticCurveTo(-20 * u, -12 * u, 0, -13 * u); ctx.quadraticCurveTo(20 * u, -12 * u, 20 * u, 4 * u); ctx.closePath(); fs(ctx, '#8A5A44', lw);
      U.rr(ctx, -25 * u, 0, 50 * u, 7 * u, 3 * u); fs(ctx, '#64402F', lw);
    } else if (acc === 'sailor') {
      ctx.translate(0, -35 * u);
      ctx.beginPath(); ctx.moveTo(-20 * u, 4 * u); ctx.quadraticCurveTo(0, -18 * u, 20 * u, 4 * u); ctx.closePath(); fs(ctx, '#FFFFFF', lw);
      U.rr(ctx, -22 * u, 0, 44 * u, 7 * u, 3 * u); fs(ctx, '#4D8FD6', lw);
    } else if (acc === 'leaf') {
      ctx.translate(6 * u, -40 * u); ctx.rotate(-0.4); A.symbol(ctx, 'leaf', 0, 0, 11 * u, '#E8743B');
    } else if (acc === 'towel') {
      ctx.translate(0, -32 * u);
      U.rr(ctx, -18 * u, -10 * u, 36 * u, 14 * u, 6 * u); fs(ctx, '#FFFFFF', lw);
      ctx.strokeStyle = '#8EC9F5'; ctx.lineWidth = 2.4 * u; ctx.beginPath(); ctx.moveTo(-14 * u, -3 * u); ctx.lineTo(14 * u, -3 * u); ctx.stroke();
    } else if (acc === 'starclip') {
      A.symbol(ctx, 'star', -22 * u, -30 * u, 9 * u, '#FFD24A');
    } else if (acc === 'crown') {
      ctx.translate(0, -44 * u);
      ctx.beginPath(); ctx.moveTo(-16 * u, 6 * u); ctx.lineTo(-18 * u, -10 * u); ctx.lineTo(-8 * u, -2 * u); ctx.lineTo(0, -14 * u); ctx.lineTo(8 * u, -2 * u); ctx.lineTo(18 * u, -10 * u); ctx.lineTo(16 * u, 6 * u); ctx.closePath(); fs(ctx, '#FFD24A', lw);
      ell(ctx, 0, 1 * u, 3 * u, 3 * u); ctx.fillStyle = '#FF7EA8'; ctx.fill();
    }
    ctx.restore();
  };

  A.box = function (ctx, x, y, s) {
    var u = s / 100, lw = 3 * u;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    ell(ctx, 0, 40 * u, 30 * u, 6 * u); ctx.fillStyle = 'rgba(106,74,85,0.16)'; ctx.fill();
    [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 24 * u, -26 * u); ctx.quadraticCurveTo(sx * 25 * u, -50 * u, sx * 18 * u, -50 * u); ctx.quadraticCurveTo(sx * 12 * u, -48 * u, sx * 6 * u, -30 * u); ctx.closePath(); fs(ctx, '#DCD4E3', lw);
      ctx.beginPath(); ctx.moveTo(sx * 20 * u, -30 * u); ctx.quadraticCurveTo(sx * 20 * u, -44 * u, sx * 17 * u, -44 * u); ctx.lineTo(sx * 11 * u, -32 * u); ctx.fillStyle = '#FFC0CF'; ctx.fill(); });
    ell(ctx, 0, -24 * u, 26 * u, 14 * u); fs(ctx, '#DCD4E3', lw);
    ctx.fillStyle = '#2E2230'; ell(ctx, -9 * u, -27 * u, 3.4 * u, 4.2 * u); ctx.fill(); ell(ctx, 9 * u, -27 * u, 3.4 * u, 4.2 * u); ctx.fill();
    ctx.fillStyle = '#fff'; ell(ctx, -10.2 * u, -28.8 * u, 1.4 * u, 1.4 * u); ctx.fill(); ell(ctx, 7.8 * u, -28.8 * u, 1.4 * u, 1.4 * u); ctx.fill();
    U.rr(ctx, -32 * u, -12 * u, 64 * u, 50 * u, 9 * u); fs(ctx, radial(ctx, 0, 12 * u, 34 * u, '#F7CF98', '#E3AE6E'), lw);
    [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 32 * u, -12 * u); ctx.lineTo(sx * 40 * u, -22 * u); ctx.lineTo(sx * 8 * u, -22 * u); ctx.lineTo(0, -12 * u); ctx.closePath(); fs(ctx, '#F5C890', lw); });
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-5 * u, -11 * u, 10 * u, 48 * u);
    A.symbol(ctx, 'paw', 0, 15 * u, 9 * u, 'rgba(106,74,85,0.18)');
    U.text(ctx, '?', 15 * u, 22 * u, 22 * u, '#FFFFFF', { stroke: OUT, sw: 5 * u });
    ctx.restore();
  };

  A.tram = function (ctx, x, y, w, ci, riders, o) {
    o = o || {};
    var pal = typeof ci === 'number' ? A.CATS[ci] : ci;
    var h = w * 0.52, u = w / 300, lw = 3.4 * u;
    var col = pal.car || pal.body;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (o.squash) ctx.scale(1 + o.squash * 0.06, 1 - o.squash * 0.06);
    ell(ctx, 0, h * 0.5 + 6 * u, w * 0.46, 8 * u); ctx.fillStyle = 'rgba(106,74,85,0.18)'; ctx.fill();
    [-1, 1].forEach(function (sx) {
      ctx.beginPath(); ctx.moveTo(sx * 68 * u, -h * 0.5 + 4 * u); ctx.quadraticCurveTo(sx * 86 * u, -h * 0.5 - 38 * u, sx * 98 * u, -h * 0.5 - 30 * u); ctx.quadraticCurveTo(sx * 108 * u, -h * 0.5 - 20 * u, sx * 112 * u, -h * 0.5 + 4 * u); ctx.closePath(); fs(ctx, col, lw);
      ctx.beginPath(); ctx.moveTo(sx * 80 * u, -h * 0.5 + 2 * u); ctx.quadraticCurveTo(sx * 90 * u, -h * 0.5 - 22 * u, sx * 98 * u, -h * 0.5 - 18 * u); ctx.lineTo(sx * 103 * u, -h * 0.5 + 2 * u); ctx.closePath(); ctx.fillStyle = pal.ear; ctx.fill();
    });
    ctx.strokeStyle = OUT; ctx.lineWidth = 3 * u;
    ctx.beginPath(); ctx.moveTo(-18 * u, -h * 0.5 - 2 * u); ctx.lineTo(0, -h * 0.5 - 22 * u); ctx.lineTo(18 * u, -h * 0.5 - 2 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24 * u, -h * 0.5 - 22 * u); ctx.lineTo(24 * u, -h * 0.5 - 22 * u); ctx.stroke();
    U.rr(ctx, -w / 2, -h / 2, w, h, 30 * u);
    var gb = ctx.createLinearGradient(0, -h / 2, 0, h / 2); gb.addColorStop(0, U.shade(col === '#FFFFFF' ? '#F6F1F8' : col, 0.25)); gb.addColorStop(1, col === '#FFFFFF' ? '#F1EAF4' : col);
    fs(ctx, gb, lw);
    ctx.save(); U.rr(ctx, -w / 2, -h / 2, w, h, 30 * u); ctx.clip();
    ctx.fillStyle = U.shade(col === '#FFFFFF' ? '#E9E2EE' : col, -0.1); ctx.fillRect(-w / 2, h * 0.2, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-w / 2, h * 0.12, w, 7 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (var dx = -w / 2 + 20 * u; dx < w / 2; dx += 34 * u) { ell(ctx, dx, h * 0.36, 4 * u, 4 * u); ctx.fill(); }
    ctx.restore();
    U.rr(ctx, -w / 2, -h / 2, w, h, 30 * u); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
    var ww = 70 * u, wh = 62 * u, wy = -h / 2 + 13 * u;
    for (var i = 0; i < 3; i++) {
      var wx = -w / 2 + 30 * u + i * (ww + 18 * u);
      U.rr(ctx, wx, wy, ww, wh, 18 * u);
      var gw = ctx.createLinearGradient(0, wy, 0, wy + wh); gw.addColorStop(0, '#E9F7FF'); gw.addColorStop(1, '#CDEBFF');
      fs(ctx, gw, lw * 0.85);
      ctx.save(); U.rr(ctx, wx, wy, ww, wh, 18 * u); ctx.clip();
      var r = riders && riders[i];
      if (r !== undefined && r !== null && r >= 0) {
        var bob = o.t ? Math.sin(o.t * 6 + i * 1.3) * 1.5 * u : 0, eyes = o.happy ? 'happy' : 'open';
        if (A.riderHead) A.riderHead(ctx, wx + ww / 2, wy + wh * 0.8 + bob, 64 * u, r, eyes);
        else A.cat(ctx, wx + ww / 2, wy + wh * 0.8 + bob, 64 * u, r, { headOnly: true, eyes: eyes });
      }
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(wx + 8 * u, wy + wh); ctx.lineTo(wx + 28 * u, wy); ctx.lineTo(wx + 38 * u, wy); ctx.lineTo(wx + 18 * u, wy + wh); ctx.fill();
      ctx.restore();
    }
    var fy = h * 0.33;
    [-1, 1].forEach(function (sx) {
      ell(ctx, sx * (w / 2 - 22 * u), fy - 2 * u, 7 * u, 7 * u); fs(ctx, sx < 0 ? '#FFF6C0' : '#FFE0E6', 2 * u);
      var g = ctx.createRadialGradient(sx * 40 * u, fy + 4 * u, 0, sx * 40 * u, fy + 4 * u, 10 * u); g.addColorStop(0, 'rgba(255,120,150,0.45)'); g.addColorStop(1, 'rgba(255,120,150,0)'); ctx.fillStyle = g; ell(ctx, sx * 40 * u, fy + 4 * u, 12 * u, 7 * u); ctx.fill();
    });
    ell(ctx, 0, fy, 15 * u, 15 * u); fs(ctx, '#FFFDF6', lw * 0.8);
    A.symbol(ctx, pal.sym, 0, fy, 9.5 * u, U.shade(pal.dark || col, -0.2));
    [-1, 1].forEach(function (sx) {
      ell(ctx, sx * w * 0.3, h * 0.5 + 2 * u, 16 * u, 16 * u); fs(ctx, '#7A6672', lw * 0.8);
      ell(ctx, sx * w * 0.3, h * 0.5 + 2 * u, 7 * u, 7 * u); ctx.fillStyle = '#E3D2DC'; ctx.fill();
      ctx.save(); ctx.translate(sx * w * 0.3, h * 0.5 + 2 * u); ctx.rotate(o.spin || 0);
      A.symbol(ctx, 'paw', 0, 0, 4.5 * u, '#7A6672'); ctx.restore();
    });
    if (o.glow) { ctx.globalAlpha = o.glow; U.rr(ctx, -w / 2 - 6 * u, -h / 2 - 6 * u, w + 12 * u, h + 12 * u, 34 * u); ctx.lineWidth = 6 * u; ctx.strokeStyle = '#FFE36A'; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
  };

  A.cushion = function (ctx, x, y, s, warn, t, helper) {
    var u = s / 100;
    ctx.save(); ctx.translate(x, y);
    var col = warn ? U.mix('#FFD9A8', '#FF9CA8', 0.5 + 0.5 * Math.sin((t || 0) * 8)) : helper ? '#BDEBD7' : '#FFDDB0';
    ell(ctx, 0, 30 * u, 41 * u, 15 * u); fs(ctx, radial(ctx, 0, 30 * u, 41 * u, U.shade(col, 0.4), col), 3 * u);
    ctx.setLineDash([3 * u, 3.5 * u]); ctx.strokeStyle = U.rgba(OUT, 0.3); ctx.lineWidth = 1.5 * u; ell(ctx, 0, 29 * u, 33 * u, 10 * u); ctx.stroke(); ctx.setLineDash([]);
    A.symbol(ctx, helper ? 'heart' : 'paw', 0, 29 * u, 5 * u, U.rgba(OUT, 0.15));
    ctx.restore();
  };

  A.obstacle = function (ctx, x, y, s, kind, theme) {
    var u = s / 100, lw = 3 * u;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    ell(ctx, 0, 38 * u, 30 * u, 6 * u); ctx.fillStyle = 'rgba(106,74,85,0.15)'; ctx.fill();
    if (kind === 0) {
      ctx.beginPath(); ctx.moveTo(-21 * u, 6 * u); ctx.lineTo(21 * u, 6 * u); ctx.lineTo(16 * u, 38 * u); ctx.lineTo(-16 * u, 38 * u); ctx.closePath(); fs(ctx, '#F0A07E', lw);
      U.rr(ctx, -25 * u, 0, 50 * u, 10 * u, 5 * u); fs(ctx, '#F7B898', lw);
      ctx.fillStyle = OUT; ell(ctx, -6 * u, 22 * u, 1.8 * u, 2.2 * u); ctx.fill(); ell(ctx, 6 * u, 22 * u, 1.8 * u, 2.2 * u); ctx.fill();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.arc(0, 25 * u, 2.4 * u, 0.2, Math.PI - 0.2); ctx.stroke();
      [[-14, -14, -0.6], [14, -14, 0.6], [0, -24, 0], [-6, -6, -0.3], [8, -6, 0.3]].forEach(function (l) { ctx.save(); ctx.translate(l[0] * u, l[1] * u); ctx.rotate(l[2]); ell(ctx, 0, 0, 9 * u, 16 * u); fs(ctx, theme.leaf, lw * 0.8); ctx.restore(); });
      ell(ctx, 0, -27 * u, 6 * u, 6 * u); fs(ctx, theme.bloom, 2 * u);
    } else if (kind === 1) {
      U.rr(ctx, -30 * u, -2 * u, 60 * u, 40 * u, 8 * u); fs(ctx, '#E2B27A', lw);
      ctx.strokeStyle = U.rgba(OUT, 0.4); ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(-30 * u, 18 * u); ctx.lineTo(30 * u, 18 * u); ctx.stroke();
      U.rr(ctx, -20 * u, -32 * u, 40 * u, 32 * u, 8 * u); fs(ctx, '#EEC594', lw);
      A.symbol(ctx, 'fish', 0, -16 * u, 9 * u, U.rgba(OUT, 0.4));
      A.symbol(ctx, 'paw', 0, 9 * u, 6 * u, U.rgba(OUT, 0.2));
    } else {
      var c = theme.bush;
      ell(ctx, -13 * u, 15 * u, 20 * u, 19 * u); fs(ctx, c, lw); ell(ctx, 13 * u, 15 * u, 20 * u, 19 * u); fs(ctx, c, lw); ell(ctx, 0, -2 * u, 22 * u, 21 * u); fs(ctx, radial(ctx, 0, -2 * u, 22 * u, U.shade(c, 0.35), c), lw);
      ctx.fillStyle = theme.berry; [[-14, 10], [11, 4], [3, 20]].forEach(function (p) { ell(ctx, p[0] * u, p[1] * u, 3.6 * u, 3.6 * u); ctx.fill(); });
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; [[-14, 10], [11, 4], [3, 20]].forEach(function (p) { ell(ctx, p[0] * u - 1 * u, p[1] * u - 1 * u, 1 * u, 1 * u); ctx.fill(); });
    }
    ctx.restore();
  };

  /** cat tower: floors stacked from baseY upwards. f = built floors, max = total, fh = floor height */
  A.TOWER_COLS = ['#FFB3C8', '#BDE3F7', '#FFE08A', '#BFE8C8', '#D9C8F7', '#FFC9A3'];
  A.tower = function (ctx, cx, baseY, f, max, fh, t, opt) {
    opt = opt || {};
    var lw = 3.2;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // base
    U.rr(ctx, cx - 110, baseY - 18, 220, 30, 14); fs(ctx, '#C9A07E', lw);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; U.rr(ctx, cx - 100, baseY - 14, 200, 8, 4); ctx.fill();
    var topY = baseY - 18 - f * fh;
    // sisal post
    if (f > 0) {
      U.rr(ctx, cx - 14, topY + 10, 28, baseY - 18 - topY - 10, 8); fs(ctx, '#E8D2A8', lw);
      ctx.strokeStyle = 'rgba(160,120,80,0.45)'; ctx.lineWidth = 2;
      for (var yy = topY + 18; yy < baseY - 22; yy += 8) { ctx.beginPath(); ctx.moveTo(cx - 12, yy); ctx.lineTo(cx + 12, yy + 3); ctx.stroke(); }
    }
    for (var k = 0; k < f; k++) {
      var y = baseY - 18 - (k + 1) * fh, side = k % 2 ? 1 : -1, w = 150 + (k % 3) * 18, col = A.TOWER_COLS[k % A.TOWER_COLS.length];
      var px = cx + side * 30;
      var pop = opt.pop && k === f - 1 ? opt.pop : 0;
      ctx.save(); ctx.translate(px, y + fh * 0.62); ctx.scale(1 + pop * 0.25, 1 + pop * 0.25);
      U.rr(ctx, -w / 2, -10, w, 20, 10); fs(ctx, col, lw);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; U.rr(ctx, -w / 2 + 8, -7, w - 16, 6, 3); ctx.fill();
      var deco = k % 3, cc = k % 8, blink = (t + k * 0.7) % 3.4 < 0.14;
      if (deco === 0) {           // round cushion bed + sleeping cat
        ell(ctx, side * 20, -16, 40, 13); fs(ctx, U.shade(col, -0.08), lw);
        A.cat(ctx, side * 20, -30, Math.min(70, fh * 1.05), cc, { headOnly: true, eyes: 'sleep' });
        U.text(ctx, 'z', side * 20 + 30, -58 - (t * 8 % 10), 14, '#9AA6F0');
      } else if (deco === 1) {    // hammock
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-w / 2 + 14, -10); ctx.lineTo(-w / 2 + 14, -34); ctx.moveTo(w / 2 - 14, -10); ctx.lineTo(w / 2 - 14, -34); ctx.stroke();
        var sw = Math.sin(t * 2 + k) * 3;
        ctx.beginPath(); ctx.moveTo(-w / 2 + 14, -34); ctx.quadraticCurveTo(sw, 4, w / 2 - 14, -34); ctx.quadraticCurveTo(sw, -6, -w / 2 + 14, -34); ctx.fillStyle = '#FFF1D6'; ctx.fill(); ctx.stroke();
        A.cat(ctx, sw, -26, Math.min(64, fh), cc, { headOnly: true, eyes: blink ? 'blink' : 'happy' });
      } else {                    // box house with round door, cat peeking
        U.rr(ctx, side * 18 - 32, -56, 64, 48, 10); fs(ctx, U.shade(col, 0.2), lw);
        ctx.beginPath(); ctx.moveTo(side * 18 - 38, -54); ctx.lineTo(side * 18, -76); ctx.lineTo(side * 18 + 38, -54); ctx.closePath(); fs(ctx, U.shade(col, -0.15), lw);
        ell(ctx, side * 18, -26, 17, 17); ctx.fillStyle = '#5C4652'; ctx.fill();
        ctx.save(); ell(ctx, side * 18, -26, 17, 17); ctx.clip(); A.cat(ctx, side * 18, -18, 46, cc, { headOnly: true, eyes: blink ? 'blink' : 'open' }); ctx.restore();
        ell(ctx, side * 18, -26, 17, 17); ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke();
      }
      ctx.restore();
    }
    if (opt.ghost && f < max) {
      var gy = baseY - 18 - (f + 1) * fh + fh * 0.62;
      ctx.save(); ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 4); ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = OUT;
      U.rr(ctx, cx + (f % 2 ? 1 : -1) * 30 - 80, gy - 10, 160, 20, 10); ctx.stroke(); ctx.setLineDash([]);
      U.text(ctx, '+', cx + (f % 2 ? 1 : -1) * 30, gy - 30, 34, OUT); ctx.restore();
    }
    if (f >= max) { A.symbol(ctx, 'star', cx, topY - 10 + Math.sin(t * 3) * 4, 22, '#FFD24A'); A.symbol(ctx, 'sparkle', cx + 28, topY - 22, 8, '#FFFFFF'); }
    ctx.restore();
  };

  A.THEMES = [
    { key: 'spring', sky: ['#FFD6E6', '#FFF3E6'], hill: ['#BDE8B4'], far: '#F8C9DB', ground: '#FBEBD2', tile: ['#FFF9F0', '#FDEEDB'], board: '#F4D3AC', leaf: '#86D19A', bloom: '#FF9EC0', bush: '#A6E0B0', berry: '#FF8FB4', fx: 'petal', roof: '#F59BBB', wall: '#FFF4E6', accent: '#FF8FB1' },
    { key: 'sea', sky: ['#AEE2FF', '#EEF9FF'], hill: ['#FFE8BA'], far: '#86CCF4', ground: '#FCEFCF', tile: ['#F7FCFF', '#E7F5FC'], board: '#BFE0F2', leaf: '#74CDAE', bloom: '#FFD24A', bush: '#97DDC8', berry: '#FF9E7A', fx: 'bubble', roof: '#66B2EA', wall: '#FFFFFF', accent: '#4D9BE0' },
    { key: 'maple', sky: ['#FFDAB0', '#FFF4E2'], hill: ['#F4BC7A'], far: '#F7B386', ground: '#F8E4C8', tile: ['#FFF8EC', '#FAEBD4'], board: '#E9C196', leaf: '#F29447', bloom: '#E8513B', bush: '#F4AE66', berry: '#D2553D', fx: 'leaf', roof: '#D06E48', wall: '#FFF3E2', accent: '#E8743B' },
    { key: 'snow', sky: ['#CFDBFF', '#F5F6FF'], hill: ['#FFFFFF'], far: '#BCC9F0', ground: '#F3F6FF', tile: ['#FFFFFF', '#F0F3FD'], board: '#CFD8F0', leaf: '#78B8A2', bloom: '#FF8FA3', bush: '#FFFFFF', berry: '#FF6F7F', fx: 'snow', roof: '#8899D8', wall: '#FFF9F2', accent: '#7E8FD1' },
    { key: 'star', sky: ['#33366A', '#7262A8'], hill: ['#45407A'], far: '#554D90', ground: '#ECE5FF', tile: ['#F8F4FF', '#ECE4FC'], board: '#BEAEEC', leaf: '#86D6BE', bloom: '#FFD24A', bush: '#A594E6', berry: '#FFD24A', fx: 'star', roof: '#7468C8', wall: '#F6F1FF', accent: '#9C8BE0', night: true }
  ];

  A.scenery = function (ctx, W, H, th, t, band) {
    band = band || H;
    var g = ctx.createLinearGradient(0, 0, 0, band); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, band);
    var i;
    if (th.night) {
      for (i = 0; i < 40; i++) {
        var sx = (i * 137.5) % W, sy = (i * 71.3) % (band * 0.6), tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
        if (i % 5 === 0) A.symbol(ctx, 'sparkle', sx, sy, 3 + tw * 3, 'rgba(255,245,200,' + (0.4 + tw * 0.6) + ')');
        else { ctx.fillStyle = 'rgba(255,250,220,' + (0.3 + tw * 0.6) + ')'; ctx.beginPath(); ctx.arc(sx, sy, 1.2 + (i % 3), 0, 7); ctx.fill(); }
      }
      var shoot = (t * 0.15) % 1;
      if (shoot < 0.12) { var p = shoot / 0.12, x0 = W * (0.2 + p * 0.5), y0 = band * (0.08 + p * 0.2); ctx.strokeStyle = 'rgba(255,245,200,' + (1 - p) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - 60, y0 - 24); ctx.stroke(); }
      ctx.fillStyle = '#FFF5C8'; ell(ctx, W * 0.82, band * 0.18, 28, 28); ctx.fill();
      ctx.fillStyle = th.sky[0]; ell(ctx, W * 0.82 + 12, band * 0.18 - 8, 24, 24); ctx.fill();
    } else {
      var sg = ctx.createRadialGradient(W * 0.84, band * 0.16, 10, W * 0.84, band * 0.16, 70); sg.addColorStop(0, 'rgba(255,255,255,0.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ell(ctx, W * 0.84, band * 0.16, 70, 70); ctx.fill();
      for (var c = 0; c < 4; c++) {
        var cx = ((c * 260 + t * (8 + c * 3)) % (W + 300)) - 150, cy = band * (0.12 + c * 0.09);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ell(ctx, cx, cy, 46, 18); ctx.fill(); ell(ctx, cx - 30, cy + 4, 28, 13); ctx.fill(); ell(ctx, cx + 28, cy + 2, 30, 14); ctx.fill(); ell(ctx, cx + 4, cy - 12, 26, 16); ctx.fill();
        if (c === 1) { ell(ctx, cx - 16, cy - 20, 8, 10, -0.3); ctx.fill(); ell(ctx, cx + 22, cy - 20, 8, 10, 0.3); ctx.fill(); }
      }
      for (var bd = 0; bd < 2; bd++) {
        var bx = ((t * (30 + bd * 12) + bd * 300) % (W + 200)) - 100, by = band * (0.25 + bd * 0.08) + Math.sin(t * 2 + bd) * 6, fl = Math.sin(t * 10 + bd) * 4;
        ctx.strokeStyle = 'rgba(106,74,85,0.5)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(bx - 8, by - fl); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by); ctx.quadraticCurveTo(bx + 4, by - 4, bx + 8, by - fl); ctx.stroke();
      }
    }
    ctx.fillStyle = th.far;
    ctx.beginPath(); ctx.moveTo(0, band);
    for (var x = 0; x <= W + 20; x += 20) ctx.lineTo(x, band * 0.62 + Math.sin(x * 0.012 + 1) * 22 + Math.sin(x * 0.031) * 8);
    ctx.lineTo(W, band); ctx.fill();
    if (th.key === 'sea') { ctx.fillStyle = '#78C6F0'; ctx.fillRect(0, band * 0.66, W, band * 0.1); ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (var wv = 0; wv < W; wv += 60) ctx.fillRect((wv + t * 20) % W, band * 0.69 + (wv % 3) * 6, 26, 3); }
    ctx.fillStyle = th.hill[0];
    ctx.beginPath(); ctx.moveTo(0, band);
    for (var x2 = 0; x2 <= W + 20; x2 += 20) ctx.lineTo(x2, band * 0.76 + Math.sin(x2 * 0.009 + 2.2) * 18);
    ctx.lineTo(W, band); ctx.fill();
    for (i = 0; i < 14; i++) { var fx = (i * 97 + 30) % W, fy = band * 0.82 + (i * 13) % (band * 0.15); ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.7)' : U.rgba(th.bloom, 0.7); ell(ctx, fx, fy, 2.5, 2.5); ctx.fill(); }
  };

  A.ambient = function (ctx, list, W, H, th, dt, t, limit) {
    while (list.length < limit) list.push({ x: Math.random() * W, y: Math.random() * H - H, s: U.rand(0.6, 1.3), r: Math.random() * 6, v: U.rand(20, 50), w: U.rand(0.5, 2) });
    for (var i = 0; i < list.length; i++) {
      var p = list[i], up = th.fx === 'bubble';
      p.y += p.v * dt * (up ? -0.6 : 1); p.x += Math.sin(t * p.w + p.r) * 18 * dt; p.r += dt * p.w;
      if (!up && p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
      if (up && p.y < -40) { p.y = H + 20; p.x = Math.random() * W; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.s, p.s);
      if (th.fx === 'petal') { ctx.fillStyle = 'rgba(255,170,200,0.85)'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(7, -2, 0, 6); ctx.quadraticCurveTo(-7, -2, 0, -6); ctx.fill(); }
      else if (th.fx === 'leaf') A.symbol(ctx, 'leaf', 0, 0, 7, i % 2 ? 'rgba(232,116,59,0.85)' : 'rgba(240,170,60,0.85)');
      else if (th.fx === 'snow') { ctx.fillStyle = 'rgba(255,255,255,0.95)'; ell(ctx, 0, 0, 4, 4); ctx.fill(); }
      else if (up) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ell(ctx, 0, 0, 6, 6); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ell(ctx, -2, -2, 1.5, 1.5); ctx.fill(); }
      else A.symbol(ctx, 'sparkle', 0, 0, 5, 'rgba(255,230,140,' + (0.5 + 0.5 * Math.sin(t * 3 + i)) + ')');
      ctx.restore();
    }
  };

  A.button = function (ctx, x, y, w, h, col, label, o) {
    o = o || {};
    var press = o.pressed ? 4 : 0, r = o.r || h * 0.45, depth = o.depth === undefined ? 7 : o.depth;
    ctx.save();
    if (o.disabled) ctx.globalAlpha = 0.55;
    U.rr(ctx, x, y + depth, w, h, r); ctx.fillStyle = U.shade(col, -0.25); ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = OUT; ctx.stroke();
    U.rr(ctx, x, y + press, w, h, r);
    var g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, U.shade(col, 0.22)); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; U.rr(ctx, x + r * 0.5, y + press + 5, w - r, h * 0.26, h * 0.13); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ell(ctx, x + r * 0.55, y + press + h * 0.22, 3, 3); ctx.fill();
    if (o.shine) {
      ctx.save(); U.rr(ctx, x, y + press, w, h, r); ctx.clip();
      var sxp = x - 80 + ((o.shine * 260) % (w + 260));
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(sxp, y + press); ctx.lineTo(sxp + 40, y + press); ctx.lineTo(sxp + 10, y + press + h); ctx.lineTo(sxp - 30, y + press + h); ctx.fill();
      ctx.restore();
    }
    if (label) {
      var size = o.size || h * 0.42;
      var lx = x + w / 2 + (o.icon ? size * 0.55 : 0);
      if (o.icon) { U.font(ctx, size); var tw = Math.min(ctx.measureText(label).width, w - size * 2.4); A.icon(ctx, o.icon, lx - tw / 2 - size * 0.75, y + h / 2 + press, size * 1.05); }
      U.text(ctx, label, lx, y + h / 2 + press + 1, size, '#FFFFFF', { stroke: U.shade(col, -0.42), sw: size * 0.2, maxW: w - (o.icon ? size * 2.4 : size) });
    } else if (o.icon) A.icon(ctx, o.icon, x + w / 2, y + h / 2 + press, o.iconSize || h * 0.55);
    if (o.badge) { ell(ctx, x + w - 8, y + 8, 14, 14); ctx.fillStyle = '#FF5A6E'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); U.text(ctx, String(o.badge), x + w - 8, y + 9, 16, '#FFFFFF'); }
    ctx.restore();
  };

  A.panel = function (ctx, x, y, w, h, o) {
    o = o || {};
    ctx.save();
    U.rr(ctx, x, y + 8, w, h, 36); ctx.fillStyle = 'rgba(106,74,85,0.22)'; ctx.fill();
    U.rr(ctx, x, y, w, h, 36); ctx.fillStyle = o.fill || '#FFF9F1'; ctx.fill(); ctx.lineWidth = 3.6; ctx.strokeStyle = OUT; ctx.stroke();
    U.rr(ctx, x + 10, y + 10, w - 20, h - 20, 28); ctx.lineWidth = 2.5; ctx.setLineDash([10, 9]); ctx.strokeStyle = U.rgba('#F2B98A', 0.7); ctx.stroke(); ctx.setLineDash([]);
    A.symbol(ctx, 'paw', x + 30, y + h - 30, 8, 'rgba(242,185,138,0.45)'); A.symbol(ctx, 'paw', x + w - 30, y + h - 30, 8, 'rgba(242,185,138,0.45)');
    if (o.title) {
      var tw = Math.min(w - 60, 420), th = 74, col = o.color || '#FF9E7A';
      ctx.translate(x + w / 2, y);
      [-1, 1].forEach(function (sx) {
        ctx.beginPath(); ctx.moveTo(sx * (tw / 2 + 30), -6); ctx.lineTo(sx * tw / 2, -6); ctx.lineTo(sx * tw / 2, 34); ctx.lineTo(sx * (tw / 2 + 30), 34); ctx.lineTo(sx * (tw / 2 + 16), 14); ctx.closePath(); fs(ctx, U.shade(col, -0.18), 3.2);
      });
      [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 60, -36); ctx.quadraticCurveTo(sx * 74, -66, sx * 86, -60); ctx.quadraticCurveTo(sx * 94, -50, sx * 100, -36); ctx.closePath(); fs(ctx, col, 3.2); });
      U.rr(ctx, -tw / 2, -th / 2 - 4, tw, th, 26); fs(ctx, col, 3.6);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; U.rr(ctx, -tw / 2 + 14, -th / 2 + 2, tw - 28, 16, 8); ctx.fill();
      U.text(ctx, o.title, 0, -3, 40, '#FFFFFF', { stroke: U.shade(col, -0.42), sw: 8, maxW: tw - 40 });
    }
    ctx.restore();
  };

  A.bubble = function (ctx, x, y, text, size, o) {
    o = o || {};
    U.font(ctx, size);
    var w = ctx.measureText(text).width + size * 1.1, h = size * 1.6;
    ctx.save(); ctx.translate(x, y);
    if (o.scale !== undefined) ctx.scale(o.scale, o.scale);
    U.rr(ctx, -w / 2, -h - size * 0.5, w, h, h / 2); fs(ctx, '#FFFFFF', 3);
    ctx.beginPath(); ctx.moveTo(-size * 0.3, -size * 0.5 - 1.5); ctx.lineTo(0, 0); ctx.lineTo(size * 0.35, -size * 0.5 - 1.5); ctx.closePath(); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-size * 0.3, -size * 0.5); ctx.lineTo(0, 0); ctx.lineTo(size * 0.35, -size * 0.5); ctx.stroke();
    U.text(ctx, text, 0, -h / 2 - size * 0.5, size, OUT);
    ctx.restore();
  };

  A.icon = function (ctx, kind, x, y, s, col) {
    var u = s / 100, lw = 7 * u, i;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    switch (kind) {
      case 'fish':
        ctx.beginPath(); ctx.ellipse(-8 * u, 0, 34 * u, 24 * u, 0, 0, 7); fs(ctx, radial(ctx, -8 * u, 0, 34 * u, '#BDE6FF', '#7EC8F2'), lw);
        ctx.beginPath(); ctx.moveTo(20 * u, 0); ctx.quadraticCurveTo(40 * u, -24 * u, 48 * u, -20 * u); ctx.quadraticCurveTo(38 * u, 0, 48 * u, 20 * u); ctx.quadraticCurveTo(40 * u, 24 * u, 20 * u, 0); fs(ctx, '#5FB2E6', lw);
        ctx.fillStyle = OUT; ell(ctx, -22 * u, -4 * u, 4 * u, 4.6 * u); ctx.fill(); ctx.fillStyle = '#fff'; ell(ctx, -23.5 * u, -6 * u, 1.6 * u, 1.6 * u); ctx.fill();
        ctx.fillStyle = 'rgba(255,140,170,0.6)'; ell(ctx, -16 * u, 6 * u, 5 * u, 3 * u); ctx.fill(); break;
      case 'gear':
        ctx.beginPath();
        for (i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? 30 * u : 42 * u; ctx.lineTo(Math.cos(a - 0.12) * r, Math.sin(a - 0.12) * r); ctx.lineTo(Math.cos(a + 0.12) * r, Math.sin(a + 0.12) * r); }
        ctx.closePath(); fs(ctx, col || '#FFFFFF', lw * 0.8); A.symbol(ctx, 'paw', 0, 0, 12 * u, '#C9B6C3'); break;
      case 'pause':
        U.rr(ctx, -24 * u, -30 * u, 16 * u, 60 * u, 8 * u); fs(ctx, col || '#FFFFFF', lw * 0.7); U.rr(ctx, 8 * u, -30 * u, 16 * u, 60 * u, 8 * u); fs(ctx, col || '#FFFFFF', lw * 0.7); break;
      case 'play':
        ctx.beginPath(); ctx.moveTo(-20 * u, -32 * u); ctx.lineTo(32 * u, 0); ctx.lineTo(-20 * u, 32 * u); ctx.closePath(); fs(ctx, col || '#FFFFFF', lw * 0.8); break;
      case 'home':
        ctx.beginPath(); ctx.moveTo(-36 * u, 0); ctx.lineTo(-24 * u, -12 * u); ctx.lineTo(-26 * u, -34 * u); ctx.lineTo(-10 * u, -24 * u); ctx.lineTo(0, -34 * u); ctx.lineTo(10 * u, -24 * u); ctx.lineTo(26 * u, -34 * u); ctx.lineTo(24 * u, -12 * u); ctx.lineTo(36 * u, 0); ctx.lineTo(26 * u, 0); ctx.lineTo(26 * u, 32 * u); ctx.lineTo(-26 * u, 32 * u); ctx.lineTo(-26 * u, 0); ctx.closePath(); fs(ctx, col || '#FFFFFF', lw * 0.8);
        U.rr(ctx, -9 * u, 10 * u, 18 * u, 22 * u, 6 * u); ctx.fillStyle = '#C9B6C3'; ctx.fill(); break;
      case 'retry':
        ctx.strokeStyle = OUT; ctx.lineWidth = 20 * u; ctx.beginPath(); ctx.arc(0, 0, 26 * u, -0.6, Math.PI * 1.45); ctx.stroke();
        ctx.strokeStyle = col || '#FFFFFF'; ctx.lineWidth = 12 * u; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(14 * u, -44 * u); ctx.lineTo(38 * u, -22 * u); ctx.lineTo(8 * u, -12 * u); ctx.closePath(); fs(ctx, col || '#FFFFFF', lw * 0.8); break;
      case 'undo':
        ctx.strokeStyle = OUT; ctx.lineWidth = 20 * u; ctx.beginPath(); ctx.moveTo(-18 * u, -10 * u); ctx.quadraticCurveTo(34 * u, -18 * u, 26 * u, 14 * u); ctx.quadraticCurveTo(20 * u, 32 * u, -6 * u, 30 * u); ctx.stroke();
        ctx.strokeStyle = '#B9E3FF'; ctx.lineWidth = 11 * u; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-38 * u, -10 * u); ctx.lineTo(-12 * u, -32 * u); ctx.lineTo(-10 * u, 10 * u); ctx.closePath(); fs(ctx, '#B9E3FF', lw * 0.8); break;
      case 'balloon':
        ctx.strokeStyle = OUT; ctx.lineWidth = 3.5 * u; ctx.beginPath(); ctx.moveTo(0, 22 * u); ctx.quadraticCurveTo(-8 * u, 34 * u, 4 * u, 46 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-20 * u, -30 * u); ctx.lineTo(-24 * u, -48 * u); ctx.lineTo(-8 * u, -40 * u); ctx.moveTo(20 * u, -30 * u); ctx.lineTo(24 * u, -48 * u); ctx.lineTo(8 * u, -40 * u); ctx.fillStyle = '#FF8FB1'; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.stroke();
        ell(ctx, 0, -10 * u, 29 * u, 32 * u); fs(ctx, radial(ctx, 0, -10 * u, 30 * u, '#FFC4D6', '#FF8FB1'), lw * 0.8);
        ctx.fillStyle = OUT; ell(ctx, -9 * u, -8 * u, 3 * u, 3.6 * u); ctx.fill(); ell(ctx, 9 * u, -8 * u, 3 * u, 3.6 * u); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.4 * u; ctx.beginPath(); ctx.arc(-2 * u, -1 * u, 2 * u, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(2 * u, -1 * u, 2 * u, 0.2, Math.PI - 0.2); ctx.stroke(); break;
      case 'cushion':
        ell(ctx, 0, 8 * u, 40 * u, 22 * u); fs(ctx, radial(ctx, 0, 8 * u, 40 * u, '#FFF0DA', '#FFD39C'), lw * 0.8);
        A.symbol(ctx, 'paw', 0, 6 * u, 10 * u, 'rgba(106,74,85,0.25)');
        U.text(ctx, '+1', 0, -26 * u, 34 * u, '#FFFFFF', { stroke: OUT, sw: 7 * u }); break;
      case 'ad':
        U.rr(ctx, -36 * u, -26 * u, 72 * u, 52 * u, 14 * u); fs(ctx, '#FFFFFF', lw * 0.8);
        ctx.beginPath(); ctx.moveTo(-10 * u, -14 * u); ctx.lineTo(16 * u, 0); ctx.lineTo(-10 * u, 14 * u); ctx.closePath(); ctx.fillStyle = '#FF8FA3'; ctx.fill(); break;
      case 'noads':
        U.rr(ctx, -34 * u, -24 * u, 68 * u, 48 * u, 14 * u); fs(ctx, '#FFFFFF', lw * 0.8);
        U.text(ctx, 'AD', 0, 1 * u, 30 * u, '#FF8FA3');
        ctx.strokeStyle = '#E8513B'; ctx.lineWidth = 9 * u; ell(ctx, 0, 0, 44 * u, 44 * u); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-30 * u, -30 * u); ctx.lineTo(30 * u, 30 * u); ctx.stroke(); break;
      case 'gift':
        U.rr(ctx, -34 * u, -10 * u, 68 * u, 46 * u, 8 * u); fs(ctx, '#FF9EC0', lw * 0.8);
        U.rr(ctx, -40 * u, -24 * u, 80 * u, 18 * u, 7 * u); fs(ctx, '#FFB3CC', lw * 0.8);
        ctx.fillStyle = '#FFD24A'; ctx.fillRect(-7 * u, -24 * u, 14 * u, 60 * u); ctx.strokeStyle = OUT; ctx.lineWidth = lw * 0.5; ctx.strokeRect(-7 * u, -24 * u, 14 * u, 60 * u);
        ell(ctx, -14 * u, -32 * u, 13 * u, 9 * u, 0.4); fs(ctx, '#FFD24A', lw * 0.6); ell(ctx, 14 * u, -32 * u, 13 * u, 9 * u, -0.4); fs(ctx, '#FFD24A', lw * 0.6); break;
      case 'map':
        ctx.beginPath(); ctx.moveTo(-38 * u, -26 * u); ctx.lineTo(-12 * u, -34 * u); ctx.lineTo(12 * u, -26 * u); ctx.lineTo(38 * u, -34 * u); ctx.lineTo(38 * u, 26 * u); ctx.lineTo(12 * u, 34 * u); ctx.lineTo(-12 * u, 26 * u); ctx.lineTo(-38 * u, 34 * u); ctx.closePath(); fs(ctx, '#FFF1C9', lw * 0.8);
        ctx.strokeStyle = '#FF8FA3'; ctx.lineWidth = 5 * u; ctx.setLineDash([6 * u, 6 * u]); ctx.beginPath(); ctx.moveTo(-26 * u, 16 * u); ctx.quadraticCurveTo(0, -20 * u, 24 * u, 6 * u); ctx.stroke(); ctx.setLineDash([]);
        A.symbol(ctx, 'paw', 24 * u, 4 * u, 10 * u, '#E8513B'); break;
      case 'music':
        ell(ctx, -16 * u, 24 * u, 13 * u, 10 * u, -0.3); fs(ctx, col || '#FFFFFF', lw * 0.6); ell(ctx, 22 * u, 16 * u, 13 * u, 10 * u, -0.3); fs(ctx, col || '#FFFFFF', lw * 0.6);
        ctx.strokeStyle = OUT; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.moveTo(-4 * u, 22 * u); ctx.lineTo(-4 * u, -30 * u); ctx.lineTo(34 * u, -38 * u); ctx.lineTo(34 * u, 14 * u); ctx.stroke(); break;
      case 'sound':
        ctx.beginPath(); ctx.moveTo(-34 * u, -12 * u); ctx.lineTo(-16 * u, -12 * u); ctx.lineTo(4 * u, -30 * u); ctx.lineTo(4 * u, 30 * u); ctx.lineTo(-16 * u, 12 * u); ctx.lineTo(-34 * u, 12 * u); ctx.closePath(); fs(ctx, col || '#FFFFFF', lw * 0.7);
        ctx.strokeStyle = OUT; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.arc(8 * u, 0, 18 * u, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(8 * u, 0, 32 * u, -0.8, 0.8); ctx.stroke(); break;
      case 'vib':
        U.rr(ctx, -16 * u, -30 * u, 32 * u, 60 * u, 9 * u); fs(ctx, col || '#FFFFFF', lw * 0.7);
        ctx.strokeStyle = OUT; ctx.lineWidth = 5 * u; [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 26 * u, -16 * u); ctx.lineTo(sx * 32 * u, -8 * u); ctx.lineTo(sx * 26 * u, 0); ctx.lineTo(sx * 32 * u, 8 * u); ctx.lineTo(sx * 26 * u, 16 * u); ctx.stroke(); }); break;
      case 'globe':
        ell(ctx, 0, 0, 32 * u, 32 * u); fs(ctx, '#8EC9F5', lw * 0.7);
        ctx.strokeStyle = OUT; ctx.lineWidth = 4 * u; ell(ctx, 0, 0, 14 * u, 32 * u); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-32 * u, 0); ctx.lineTo(32 * u, 0); ctx.stroke(); break;
      case 'close':
        ctx.strokeStyle = OUT; ctx.lineWidth = 20 * u; ctx.beginPath(); ctx.moveTo(-20 * u, -20 * u); ctx.lineTo(20 * u, 20 * u); ctx.moveTo(20 * u, -20 * u); ctx.lineTo(-20 * u, 20 * u); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10 * u; ctx.stroke(); break;
      case 'check':
        ctx.strokeStyle = OUT; ctx.lineWidth = 20 * u; ctx.beginPath(); ctx.moveTo(-24 * u, 0); ctx.lineTo(-6 * u, 18 * u); ctx.lineTo(26 * u, -20 * u); ctx.stroke();
        ctx.strokeStyle = col || '#7FD6B8'; ctx.lineWidth = 10 * u; ctx.stroke(); break;
      case 'lock':
        U.rr(ctx, -26 * u, -6 * u, 52 * u, 40 * u, 10 * u); fs(ctx, '#FFD24A', lw * 0.7);
        ctx.strokeStyle = OUT; ctx.lineWidth = 8 * u; ctx.beginPath(); ctx.arc(0, -8 * u, 16 * u, Math.PI, 0); ctx.stroke();
        A.symbol(ctx, 'paw', 0, 14 * u, 9 * u, '#C98B16'); break;
      case 'hammer':
        ctx.rotate(-0.6); U.rr(ctx, -5 * u, -10 * u, 10 * u, 52 * u, 4 * u); fs(ctx, '#C98B5A', lw * 0.6); U.rr(ctx, -24 * u, -30 * u, 48 * u, 22 * u, 8 * u); fs(ctx, '#FF9EC0', lw * 0.6);
        A.symbol(ctx, 'heart', 0, -19 * u, 6 * u, '#FFFFFF'); break;
      case 'star':
        A.bigStar(ctx, 0, 0, 40 * u, 1, true); break;
      case 'chest':
        U.rr(ctx, -40 * u, -6 * u, 80 * u, 44 * u, 10 * u); fs(ctx, radial(ctx, 0, 16 * u, 40 * u, '#FFC98A', '#E39A55'), lw * 0.8);
        ctx.beginPath(); ctx.moveTo(-40 * u, -6 * u); ctx.quadraticCurveTo(-40 * u, -36 * u, 0, -36 * u); ctx.quadraticCurveTo(40 * u, -36 * u, 40 * u, -6 * u); ctx.closePath(); fs(ctx, '#F2B26C', lw * 0.8);
        ctx.fillStyle = '#FFD24A'; ctx.fillRect(-6 * u, -36 * u, 12 * u, 74 * u); ctx.strokeStyle = OUT; ctx.lineWidth = lw * 0.5; ctx.strokeRect(-6 * u, -36 * u, 12 * u, 74 * u);
        ell(ctx, 0, 0, 9 * u, 9 * u); fs(ctx, '#FFE57A', lw * 0.5); A.symbol(ctx, 'paw', 0, 0, 5 * u, '#C98B16');
        [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 18 * u, -36 * u); ctx.quadraticCurveTo(sx * 22 * u, -50 * u, sx * 30 * u, -44 * u); ctx.lineTo(sx * 30 * u, -30 * u); ctx.fillStyle = '#F2B26C'; ctx.fill(); }); break;
      case 'mission':
        U.rr(ctx, -30 * u, -36 * u, 60 * u, 74 * u, 10 * u); fs(ctx, '#FFFFFF', lw * 0.8);
        U.rr(ctx, -14 * u, -44 * u, 28 * u, 14 * u, 6 * u); fs(ctx, '#FF9EC0', lw * 0.6);
        for (i = 0; i < 3; i++) { A.icon(ctx, 'check', -14 * u, (-16 + i * 20) * u, 22 * u, '#7FD6B8'); ctx.fillStyle = '#E8DDE3'; U.rr(ctx, -4 * u, (-19 + i * 20) * u, 26 * u, 6 * u, 3 * u); ctx.fill(); } break;
      case 'fire':
        ctx.beginPath(); ctx.moveTo(0, 36 * u); ctx.bezierCurveTo(-34 * u, 30 * u, -30 * u, -6 * u, -10 * u, -20 * u); ctx.bezierCurveTo(-8 * u, -6 * u, 0, -2 * u, 4 * u, -8 * u); ctx.bezierCurveTo(6 * u, -24 * u, 0, -34 * u, 4 * u, -42 * u); ctx.bezierCurveTo(28 * u, -26 * u, 36 * u, 4 * u, 26 * u, 22 * u); ctx.quadraticCurveTo(18 * u, 36 * u, 0, 36 * u); ctx.closePath();
        fs(ctx, radial(ctx, 0, 10 * u, 34 * u, '#FFE27A', '#FF7A45'), lw * 0.7);
        ctx.beginPath(); ctx.moveTo(0, 30 * u); ctx.bezierCurveTo(-16 * u, 26 * u, -14 * u, 8 * u, -2 * u, 0); ctx.bezierCurveTo(6 * u, 8 * u, 16 * u, 18 * u, 0, 30 * u); ctx.fillStyle = '#FFF3B0'; ctx.fill(); break;
      case 'hint':
        ell(ctx, 0, -6 * u, 26 * u, 28 * u); fs(ctx, radial(ctx, 0, -6 * u, 26 * u, '#FFF8C4', '#FFD24A'), lw * 0.7);
        U.rr(ctx, -12 * u, 18 * u, 24 * u, 16 * u, 5 * u); fs(ctx, '#C9B6C3', lw * 0.6);
        A.symbol(ctx, 'paw', 0, -6 * u, 11 * u, '#E0A92A'); break;
      case 'tower':
        U.rr(ctx, -6 * u, -36 * u, 12 * u, 72 * u, 4 * u); fs(ctx, '#E8D2A8', lw * 0.6);
        U.rr(ctx, -38 * u, 28 * u, 76 * u, 12 * u, 6 * u); fs(ctx, '#C9A07E', lw * 0.6);
        U.rr(ctx, -34 * u, 2 * u, 46 * u, 10 * u, 5 * u); fs(ctx, '#FFB3C8', lw * 0.6);
        U.rr(ctx, -10 * u, -24 * u, 44 * u, 10 * u, 5 * u); fs(ctx, '#BDE3F7', lw * 0.6);
        A.cat(ctx, 14 * u, -34 * u, 30 * u, 0, { headOnly: true, eyes: 'happy' });
        A.cat(ctx, -14 * u, -8 * u, 26 * u, 1, { headOnly: true, eyes: 'sleep' }); break;
    }
    ctx.restore();
  };

  A.decor = function (ctx, ti, k, x, y, s, t) {
    var th = A.THEMES[ti], u = s / 100, lw = 3.2 * u, name = th.key, i;
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ell(ctx, 0, 0, 38 * u, 9 * u); ctx.fillStyle = 'rgba(106,74,85,0.16)'; ctx.fill();
    if (k === 0) {
      U.rr(ctx, -5 * u, -70 * u, 10 * u, 70 * u, 3 * u); fs(ctx, '#A6836B', lw);
      U.rr(ctx, -62 * u, -110 * u, 124 * u, 52 * u, 16 * u); fs(ctx, '#FFFFFF', lw);
      U.rr(ctx, -62 * u, -110 * u, 124 * u, 14 * u, 7 * u); ctx.fillStyle = th.accent; ctx.fill();
      [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 30 * u, -110 * u); ctx.quadraticCurveTo(sx * 38 * u, -130 * u, sx * 44 * u, -126 * u); ctx.lineTo(sx * 50 * u, -110 * u); ctx.closePath(); fs(ctx, th.accent, lw); });
      U.text(ctx, T('stationNames')[ti], 0, -78 * u, 20 * u, OUT, { maxW: 110 * u });
    } else if (k === 1) {
      if (name === 'spring') {
        U.rr(ctx, -50 * u, -40 * u, 100 * u, 14 * u, 7 * u); fs(ctx, '#F7B3C9', lw); U.rr(ctx, -54 * u, -24 * u, 108 * u, 12 * u, 6 * u); fs(ctx, '#F59AB8', lw);
        [-40, 40].forEach(function (lx) { U.rr(ctx, (lx - 4) * u, -12 * u, 8 * u, 14 * u, 2 * u); fs(ctx, '#A6836B', lw * 0.8); });
        A.cat(ctx, 22 * u, -40 * u, 34 * u, 5, { headOnly: true, eyes: 'happy' });
      } else if (name === 'sea') {
        U.rr(ctx, -3 * u, -90 * u, 6 * u, 90 * u, 3 * u); fs(ctx, '#FFFFFF', lw * 0.8);
        ctx.beginPath(); ctx.moveTo(-60 * u, -70 * u); ctx.quadraticCurveTo(0, -130 * u, 60 * u, -70 * u); ctx.closePath(); fs(ctx, '#FF9A9A', lw);
        ctx.save(); ctx.clip(); ctx.fillStyle = '#FFFFFF'; for (i = -3; i <= 3; i += 2) { ctx.beginPath(); ctx.moveTo(0, -110 * u); ctx.lineTo(i * 20 * u, -60 * u); ctx.lineTo((i + 1) * 20 * u, -60 * u); ctx.fill(); } ctx.restore();
      } else if (name === 'maple') lamp(ctx, u, lw, '#E8743B', 'pumpkin', t);
      else if (name === 'snow') {
        ell(ctx, 0, -26 * u, 34 * u, 28 * u); fs(ctx, '#FFFFFF', lw); ell(ctx, 0, -66 * u, 26 * u, 22 * u); fs(ctx, '#FFFFFF', lw);
        [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 22 * u, -78 * u); ctx.lineTo(sx * 18 * u, -98 * u); ctx.lineTo(sx * 6 * u, -84 * u); ctx.closePath(); fs(ctx, '#FFFFFF', lw); });
        ctx.fillStyle = OUT; ell(ctx, -9 * u, -66 * u, 3 * u, 4 * u); ctx.fill(); ell(ctx, 9 * u, -66 * u, 3 * u, 4 * u); ctx.fill();
        ctx.fillStyle = 'rgba(255,130,160,0.5)'; ell(ctx, -16 * u, -60 * u, 4 * u, 2.5 * u); ctx.fill(); ell(ctx, 16 * u, -60 * u, 4 * u, 2.5 * u); ctx.fill();
        ctx.strokeStyle = '#E8513B'; ctx.lineWidth = 7 * u; ctx.beginPath(); ctx.moveTo(-20 * u, -46 * u); ctx.lineTo(20 * u, -46 * u); ctx.stroke();
      } else {
        ctx.strokeStyle = OUT; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(0, -40 * u); ctx.lineTo(-24 * u, 0); ctx.moveTo(0, -40 * u); ctx.lineTo(24 * u, 0); ctx.moveTo(0, -40 * u); ctx.lineTo(0, 0); ctx.stroke();
        ctx.save(); ctx.translate(0, -50 * u); ctx.rotate(-0.6); U.rr(ctx, -44 * u, -12 * u, 88 * u, 24 * u, 12 * u); fs(ctx, '#8A7CDA', lw); U.rr(ctx, 30 * u, -16 * u, 18 * u, 32 * u, 7 * u); fs(ctx, '#FFD24A', lw); ctx.restore();
      }
    } else if (k === 2) {
      if (name === 'spring') lamp(ctx, u, lw, '#FF9EC0', 'flower', t);
      else if (name === 'sea') {
        ctx.beginPath(); ctx.moveTo(-22 * u, 0); ctx.lineTo(-14 * u, -110 * u); ctx.lineTo(14 * u, -110 * u); ctx.lineTo(22 * u, 0); ctx.closePath(); fs(ctx, '#FFFFFF', lw);
        ctx.save(); ctx.clip(); ctx.fillStyle = '#FF8A8A'; ctx.fillRect(-30 * u, -40 * u, 60 * u, 18 * u); ctx.fillRect(-30 * u, -84 * u, 60 * u, 18 * u); ctx.restore();
        U.rr(ctx, -18 * u, -134 * u, 36 * u, 26 * u, 8 * u); fs(ctx, '#FFF1A8', lw);
        ctx.beginPath(); ctx.moveTo(-22 * u, -134 * u); ctx.lineTo(0, -152 * u); ctx.lineTo(22 * u, -134 * u); ctx.closePath(); fs(ctx, '#FF8A8A', lw);
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 2); ctx.fillStyle = '#FFF6B0'; ctx.beginPath(); ctx.moveTo(0, -121 * u); ctx.lineTo(-90 * u, -150 * u); ctx.lineTo(-90 * u, -100 * u); ctx.fill(); ctx.globalAlpha = 1;
      } else if (name === 'maple') lamp(ctx, u, lw, '#FFB347', 'pumpkin', t);
      else if (name === 'snow') {
        ell(ctx, 0, -14 * u, 66 * u, 22 * u); fs(ctx, '#C6CCDA', lw); ell(ctx, 0, -16 * u, 54 * u, 15 * u); fs(ctx, '#9ADFEC', lw * 0.6);
        A.cat(ctx, 18 * u, -22 * u, 34 * u, 3, { headOnly: true, eyes: 'happy', acc: 'towel' });
        for (var st = 0; st < 3; st++) { var ph = (t * 0.6 + st / 3) % 1; ctx.globalAlpha = 0.6 * (1 - ph); ell(ctx, (st - 1) * 24 * u + Math.sin(t + st) * 4 * u, -30 * u - ph * 50 * u, 10 * u + ph * 8 * u, 10 * u + ph * 8 * u); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
        ctx.globalAlpha = 1;
      } else {
        ctx.strokeStyle = OUT; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(-70 * u, -90 * u); ctx.quadraticCurveTo(0, -50 * u, 70 * u, -90 * u); ctx.stroke();
        U.rr(ctx, -74 * u, -92 * u, 8 * u, 92 * u, 3 * u); fs(ctx, '#A6836B', lw * 0.7); U.rr(ctx, 66 * u, -92 * u, 8 * u, 92 * u, 3 * u); fs(ctx, '#A6836B', lw * 0.7);
        for (var b = 0; b < 7; b++) { var bx = -60 + b * 20, by = -90 + 40 * (1 - Math.pow(bx / 70, 2)) * 0.95; ell(ctx, bx * u, by * u + 8 * u, 6 * u, 8 * u); fs(ctx, ['#FFD24A', '#FF8FB1', '#8EC9F5', '#9ADBA5'][b % 4], 2 * u); if (Math.sin(t * 4 + b) > 0.3) { ctx.globalAlpha = 0.4; ell(ctx, bx * u, by * u + 8 * u, 13 * u, 13 * u); ctx.fillStyle = '#FFF6B0'; ctx.fill(); ctx.globalAlpha = 1; } }
      }
    } else if (k === 3) {
      if (name === 'spring') bed(ctx, u, lw, '#C0906A', ['#FF8FB1', '#FFD24A', '#FF8A8A', '#B39CF0'], 'tulip');
      else if (name === 'sea') bed(ctx, u, lw, '#F3D9A4', ['#FFB3C6', '#FFD9A8', '#FFFFFF', '#B3E5FC'], 'shell');
      else if (name === 'maple') bed(ctx, u, lw, '#A6836B', ['#FFA552', '#F08A3C', '#FFB347'], 'pumpkin');
      else if (name === 'snow') lamp(ctx, u, lw, '#FFE6A8', 'lantern', t);
      else {
        ctx.strokeStyle = OUT; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(-20 * u, -130 * u); ctx.lineTo(-20 * u + Math.sin(t) * 6 * u, -50 * u); ctx.moveTo(20 * u, -130 * u); ctx.lineTo(20 * u + Math.sin(t) * 6 * u, -50 * u); ctx.stroke();
        ctx.save(); ctx.translate(Math.sin(t) * 6 * u, -44 * u); ctx.beginPath(); ctx.arc(0, 0, 30 * u, 0.1 * Math.PI, 0.9 * Math.PI); ctx.arc(0, -12 * u, 26 * u, 0.85 * Math.PI, 0.15 * Math.PI, true); ctx.closePath(); fs(ctx, '#FFE07A', lw);
        A.cat(ctx, 0, -14 * u, 30 * u, 2, { headOnly: true, eyes: 'sleep' }); ctx.restore();
        U.rr(ctx, -50 * u, -140 * u, 100 * u, 10 * u, 5 * u); fs(ctx, '#A6836B', lw * 0.7);
      }
    } else if (k === 4) {
      if (name === 'spring') tree(ctx, u, lw, '#FFC1D6', '#FFA3C4', t);
      else if (name === 'sea') {
        U.rr(ctx, -50 * u, -60 * u, 100 * u, 60 * u, 12 * u); fs(ctx, '#FFFFFF', lw);
        ctx.beginPath(); ctx.moveTo(-60 * u, -60 * u); ctx.lineTo(60 * u, -60 * u); ctx.lineTo(50 * u, -90 * u); ctx.lineTo(-50 * u, -90 * u); ctx.closePath(); fs(ctx, '#8EC9F5', lw);
        ctx.save(); ctx.translate(0, -118 * u); ctx.beginPath(); ctx.moveTo(-14 * u, 0); ctx.lineTo(0, 30 * u); ctx.lineTo(14 * u, 0); ctx.closePath(); fs(ctx, '#E9B877', lw * 0.7); ell(ctx, 0, -6 * u, 16 * u, 14 * u); fs(ctx, '#FFB3CC', lw * 0.7);
        [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.moveTo(sx * 6 * u, -16 * u); ctx.lineTo(sx * 12 * u, -26 * u); ctx.lineTo(sx * 14 * u, -12 * u); ctx.fillStyle = '#FFB3CC'; ctx.fill(); });
        ctx.restore();
        U.text(ctx, 'ICE', 0, -30 * u, 22 * u, '#FF8FB1');
      } else if (name === 'maple') tree(ctx, u, lw, '#F29447', '#E8603F', t);
      else if (name === 'snow') {
        ctx.beginPath(); ctx.moveTo(-64 * u, -60 * u); ctx.lineTo(0, -110 * u); ctx.lineTo(64 * u, -60 * u); ctx.closePath(); fs(ctx, '#D06E48', lw);
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-64 * u, -60 * u); ctx.quadraticCurveTo(0, -126 * u, 64 * u, -60 * u); ctx.quadraticCurveTo(0, -100 * u, -64 * u, -60 * u); ctx.fill();
        [-50, 50].forEach(function (px) { U.rr(ctx, (px - 4) * u, -60 * u, 8 * u, 60 * u, 3 * u); fs(ctx, '#A6836B', lw * 0.7); });
        U.rr(ctx, -40 * u, -32 * u, 80 * u, 28 * u, 10 * u); fs(ctx, '#FF9E7A', lw); U.rr(ctx, -46 * u, -38 * u, 92 * u, 10 * u, 5 * u); fs(ctx, '#C49270', lw * 0.8);
        A.cat(ctx, -12 * u, -46 * u, 38 * u, 0, { headOnly: true, eyes: 'happy' }); A.cat(ctx, 16 * u, -46 * u, 34 * u, 1, { headOnly: true, eyes: 'sleep' });
      } else {
        U.rr(ctx, -26 * u, -150 * u, 52 * u, 150 * u, 10 * u); fs(ctx, '#BEAEEC', lw);
        ctx.beginPath(); ctx.moveTo(-34 * u, -150 * u); ctx.lineTo(0, -190 * u); ctx.lineTo(34 * u, -150 * u); ctx.closePath(); fs(ctx, '#7468C8', lw);
        ell(ctx, 0, -118 * u, 20 * u, 20 * u); fs(ctx, '#FFF6E9', lw);
        ctx.strokeStyle = OUT; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(0, -118 * u); ctx.lineTo(Math.cos(t) * 12 * u, -118 * u + Math.sin(t) * 12 * u); ctx.moveTo(0, -118 * u); ctx.lineTo(0, -130 * u); ctx.stroke();
        A.symbol(ctx, 'star', 0, -196 * u, 12 * u, '#FFD24A');
      }
    }
    ctx.restore();
  };
  function lamp(ctx, u, lw, glow, kind, t) {
    U.rr(ctx, -4 * u, -100 * u, 8 * u, 100 * u, 3 * u); fs(ctx, '#7A6672', lw * 0.8);
    ctx.globalAlpha = 0.28 + 0.12 * Math.sin((t || 0) * 3); ell(ctx, 0, -112 * u, 34 * u, 34 * u); ctx.fillStyle = glow; ctx.fill(); ctx.globalAlpha = 1;
    if (kind === 'pumpkin') { ell(ctx, 0, -108 * u, 22 * u, 18 * u); fs(ctx, '#FFA552', lw); ctx.fillStyle = '#FFF1A8'; [-8, 8].forEach(function (px) { ctx.beginPath(); ctx.moveTo(px * u - 4 * u, -109 * u); ctx.lineTo(px * u, -116 * u); ctx.lineTo(px * u + 4 * u, -109 * u); ctx.fill(); }); ctx.beginPath(); ctx.arc(0, -103 * u, 5 * u, 0.1, Math.PI - 0.1); ctx.fill(); U.rr(ctx, -3 * u, -130 * u, 6 * u, 8 * u, 2 * u); fs(ctx, '#6CC7A8', lw * 0.6); }
    else if (kind === 'lantern') { U.rr(ctx, -16 * u, -128 * u, 32 * u, 36 * u, 12 * u); fs(ctx, '#FFF1D6', lw); ctx.fillStyle = '#E8513B'; ctx.fillRect(-16 * u, -128 * u, 32 * u, 5 * u); ctx.fillRect(-16 * u, -97 * u, 32 * u, 5 * u); A.symbol(ctx, 'paw', 0, -110 * u, 6 * u, 'rgba(232,81,59,0.6)'); }
    else { ell(ctx, 0, -110 * u, 18 * u, 18 * u); fs(ctx, '#FFF6C8', lw); A.symbol(ctx, 'flower', 0, -132 * u, 10 * u, glow); }
  }
  function bed(ctx, u, lw, soil, cols, kind) {
    ell(ctx, 0, -10 * u, 64 * u, 18 * u); fs(ctx, soil, lw);
    for (var i = 0; i < 5; i++) {
      var x = (-44 + i * 22) * u, y = (-18 - (i % 2) * 8) * u, c = cols[i % cols.length];
      if (kind === 'tulip') { ctx.strokeStyle = '#6CC7A8'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(x, y + 8 * u); ctx.lineTo(x, y - 22 * u); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 9 * u, y - 34 * u); ctx.lineTo(x - 9 * u, y - 20 * u); ctx.quadraticCurveTo(x, y - 14 * u, x + 9 * u, y - 20 * u); ctx.lineTo(x + 9 * u, y - 34 * u); ctx.lineTo(x + 4 * u, y - 28 * u); ctx.lineTo(x, y - 36 * u); ctx.lineTo(x - 4 * u, y - 28 * u); ctx.closePath(); fs(ctx, c, lw * 0.7); }
      else if (kind === 'shell') { ctx.beginPath(); ctx.moveTo(x, y + 6 * u); ctx.lineTo(x - 12 * u, y - 6 * u); ctx.quadraticCurveTo(x, y - 20 * u, x + 12 * u, y - 6 * u); ctx.closePath(); fs(ctx, c, lw * 0.6); }
      else { ell(ctx, x, y - 4 * u, 13 * u, 11 * u); fs(ctx, c, lw * 0.7); U.rr(ctx, x - 2 * u, y - 19 * u, 4 * u, 7 * u, 2 * u); fs(ctx, '#6CC7A8', lw * 0.4); }
    }
  }
  function tree(ctx, u, lw, c1, c2, t) {
    U.rr(ctx, -12 * u, -90 * u, 24 * u, 90 * u, 8 * u); fs(ctx, '#A6836B', lw);
    var sway = Math.sin((t || 0) * 1.2) * 2 * u;
    [[-40, -110, 40], [40, -110, 40], [0, -150, 46], [-18, -128, 36], [22, -132, 36]].forEach(function (b, i) { ell(ctx, b[0] * u + sway, b[1] * u, b[2] * u, b[2] * u * 0.85); fs(ctx, i % 2 ? c2 : c1, lw); });
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ell(ctx, -20 * u + sway, -150 * u, 14 * u, 8 * u); ctx.fill();
    A.cat(ctx, 30 * u + sway, -104 * u, 30 * u, 0, { headOnly: true, eyes: 'happy' });
  }

  A.particles = function (ctx, list, dt) {
    for (var i = list.length - 1; i >= 0; i--) {
      var p = list[i];
      p.life -= dt;
      if (p.life <= 0) { list.splice(i, 1); continue; }
      if (p.kind === 'jelly') { A.jelly(ctx, p.x, p.y, p.size, 1 - p.life / p.max, p.col, p.rot); continue; }
      p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.vr || 0) * dt;
      if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
      ctx.save(); ctx.globalAlpha = Math.min(1, p.life / (p.fade || 0.4)); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      var s = p.size * (p.grow ? 1 + (1 - p.life / p.max) * p.grow : 1);
      if (p.kind === 'confetti') { ctx.scale(1, Math.abs(Math.sin(p.rot * 2)) * 0.8 + 0.2); ctx.fillStyle = p.col; U.rr(ctx, -s / 2, -s / 4, s, s / 2, s / 5); ctx.fill(); }
      else if (p.kind === 'star') A.symbol(ctx, 'sparkle', 0, 0, s, p.col);
      else if (p.kind === 'heart') A.symbol(ctx, 'heart', 0, 0, s, p.col);
      else if (p.kind === 'paw') A.symbol(ctx, 'paw', 0, 0, s, p.col);
      else if (p.kind === 'shard') { ctx.fillStyle = p.col; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.6, 0); ctx.lineTo(0, s * 0.8); ctx.lineTo(-s * 0.5, 0); ctx.closePath(); ctx.fill(); }
      else if (p.kind === 'ring') { ctx.strokeStyle = p.col; ctx.lineWidth = Math.max(1, s * 0.15 * (p.life / p.max)); ell(ctx, 0, 0, s, s); ctx.stroke(); }
      else if (p.kind === 'text') { U.text(ctx, p.txt, 0, 0, s, p.col, { stroke: OUT, sw: s * 0.22 }); }
      else { ctx.fillStyle = p.col; ell(ctx, 0, 0, s, s); ctx.fill(); }
      ctx.restore();
    }
  };
  A.burst = function (list, x, y, n, kind, cols, o) {
    o = o || {};
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = U.rand(o.min || 120, o.max || 420);
      var life = U.rand(o.life || 0.6, (o.life || 0.6) * 1.6);
      list.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), g: o.g === undefined ? 700 : o.g, rot: kind === 'heart' || kind === 'paw' ? U.rand(-0.4, 0.4) : Math.random() * 6, vr: kind === 'heart' || kind === 'paw' ? 0 : U.rand(-8, 8),
        size: U.rand(o.size || 8, (o.size || 8) * 1.6), col: cols[i % cols.length], kind: kind, life: life, max: life, fade: o.fade || 0.35, grow: o.grow, drag: o.drag });
    }
  };
  A.ring = function (list, x, y, col, size, life) { list.push({ x: x, y: y, vx: 0, vy: 0, g: 0, rot: 0, size: size || 20, col: col || '#FFFFFF', kind: 'ring', life: life || 0.5, max: life || 0.5, fade: life || 0.5, grow: 2.2 }); };
  A.floatText = function (list, x, y, txt, col, size) { list.push({ x: x, y: y, vx: 0, vy: -70, g: 0, rot: 0, size: size || 30, col: col || '#FFFFFF', kind: 'text', txt: txt, life: 1.0, max: 1.0, fade: 0.4 }); };
  A.jellyFx = function (list, x, y, size, col) { list.push({ x: x, y: y, vx: 0, vy: 0, g: 0, rot: U.rand(-0.25, 0.25), size: size, col: col || '#FFA9C4', kind: 'jelly', life: 0.62, max: 0.62 }); };

  window.Art = A;
})();
