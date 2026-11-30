/* Meow Meow Express — core puzzle logic (pure, deterministic, shared by game + test tools)
 * Grid: row 0 is the top row adjacent to the platform. A cat can leave if there is a path of
 * empty cells (4-neighbour) from it to row 0 (cats already in row 0 can leave directly).
 * v1.3: taller boards (up to 7x10), ice cats (melt when a neighbour leaves), 4-seat bench on late super levels.
 */
(function (root) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(n, salt) {
    var h = 2166136261 ^ (n * 374761393) ^ ((salt | 0) * 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  var CAP = 3;
  var NCOL_PALETTE = 8;
  var ICE_FROM = 41;

  function levelType(n) {
    if (n >= 20 && n % 10 === 0) return 'super';
    if (n >= 10 && n % 5 === 0) return 'hard';
    return 'normal';
  }

  function params(n) {
    var type = levelType(n);
    var p;
    if (n === 1) p = { cols: 4, rows: 3, colors: 2, buses: 3, disp: 0, peak: 1, walls: 0, mystery: 0, sleepy: 0, ice: 0 };
    else if (n === 2) p = { cols: 5, rows: 4, colors: 3, buses: 5, disp: 2, peak: 2, walls: 0, mystery: 0, sleepy: 0, ice: 0 };
    else if (n === 3) p = { cols: 5, rows: 5, colors: 3, buses: 6, disp: 3, peak: 3, walls: 0.04, mystery: 0, sleepy: 0, ice: 0 };
    else {
      var t = Math.min(1, (n - 4) / 116);
      var inCh = ((n - 1) % 20) / 19;
      var ramp = Math.min(1, t * 0.8 + inCh * 0.2);
      var cols = n < 8 ? 5 : n < 16 ? 6 : 7;
      var rows = n < 8 ? 6 : n < 16 ? 7 : n < 40 ? 8 : 9;          // boards grow taller, never narrower
      var colors = Math.round(3.4 + ramp * 3.8);
      var walls = 0.06 + ramp * 0.08;
      var fill = 0.86 + ramp * 0.14;
      var disp = 4 + ramp * 8;
      var peak = 4;
      var mystery = n >= 6 ? 0.12 + ramp * 0.25 : 0;
      var sleepy = n >= 11 ? Math.round(1 + ramp * 4) : 0;
      var ice = n >= ICE_FROM ? (n < ICE_FROM + 5 ? 0.06 : 0.08 + ramp * 0.12) : 0;
      p = { cols: cols, rows: rows, colors: colors, fill: fill, disp: disp, peak: peak, walls: walls, mystery: mystery, sleepy: sleepy, ice: ice };
      if (type === 'hard') { p.colors = Math.min(8, p.colors + 1); p.fill = Math.min(1, p.fill + 0.06); p.disp += 3; p.peak = 5; p.mystery += 0.08; }
      if (type === 'super') { p.colors = Math.min(8, p.colors + 1); p.fill = 1; p.disp += 6; p.peak = 5; p.mystery += 0.12; p.sleepy += 1; p.cols = 7; p.rows = n >= 60 ? 10 : 9; }
      var free = p.cols * p.rows - Math.round(p.cols * p.rows * p.walls);
      p.buses = Math.max(4, Math.floor(free * p.fill / CAP));
    }
    p.type = type; p.bench = (type === 'super' && n >= 60) ? 4 : 5; p.n = n;
    if (p.peak > p.bench) p.peak = p.bench;
    var cells = p.cols * p.rows;
    var maxB = Math.floor((cells * (1 - p.walls) - 1) / CAP);
    if (p.buses > maxB) p.buses = maxB;
    return p;
  }

  function idx(c, r, cols) { return r * cols + c; }
  function neighbours(i, cols, rows) {
    var c = i % cols, r = (i / cols) | 0, out = [];
    if (c > 0) out.push(i - 1); if (c < cols - 1) out.push(i + 1); if (r > 0) out.push(i - cols); if (r < rows - 1) out.push(i + cols);
    return out;
  }

  function exitField(lv, occ) {
    var cols = lv.cols, rows = lv.rows, N = cols * rows;
    var dist = new Int16Array(N).fill(-1);
    var q = [];
    for (var c = 0; c < cols; c++) {
      if (!occ[c] && lv.walls[c] === 0) { dist[c] = 0; q.push(c); }
    }
    for (var h = 0; h < q.length; h++) {
      var cur = q[h], cc = cur % cols, rr = (cur / cols) | 0;
      var nb = [cc > 0 ? cur - 1 : -1, cc < cols - 1 ? cur + 1 : -1, rr > 0 ? cur - cols : -1, rr < rows - 1 ? cur + cols : -1];
      for (var k = 0; k < 4; k++) {
        var j = nb[k];
        if (j < 0 || dist[j] >= 0 || occ[j] || lv.walls[j]) continue;
        dist[j] = dist[cur] + 1; q.push(j);
      }
    }
    return dist;
  }

  function canExit(lv, occ, dist, i) {
    var cols = lv.cols, c = i % cols, r = (i / cols) | 0;
    if (r === 0) return true;
    if (c > 0 && dist[i - 1] >= 0) return true;
    if (c < cols - 1 && dist[i + 1] >= 0) return true;
    if (dist[i - cols] >= 0) return true;
    if (r < lv.rows - 1 && dist[i + cols] >= 0) return true;
    return false;
  }

  function exitPath(lv, occ, i) {
    var cols = lv.cols, rows = lv.rows;
    var r0 = (i / cols) | 0;
    if (r0 === 0) return [i];
    var dist = exitField(lv, occ);
    var c = i % cols;
    var best = -1, bd = 1e9;
    var nb = [c > 0 ? i - 1 : -1, c < cols - 1 ? i + 1 : -1, i - cols, r0 < rows - 1 ? i + cols : -1];
    for (var k = 0; k < 4; k++) { var j = nb[k]; if (j >= 0 && dist[j] >= 0 && dist[j] < bd) { bd = dist[j]; best = j; } }
    if (best < 0) return null;
    var path = [i, best], cur = best;
    while (dist[cur] > 0) {
      var cc = cur % cols, rr = (cur / cols) | 0, nx = -1;
      var nb2 = [rr > 0 ? cur - cols : -1, cc > 0 ? cur - 1 : -1, cc < cols - 1 ? cur + 1 : -1, rr < rows - 1 ? cur + cols : -1];
      for (var m = 0; m < 4; m++) { var jj = nb2[m]; if (jj >= 0 && dist[jj] === dist[cur] - 1) { nx = jj; break; } }
      if (nx < 0) break;
      path.push(nx); cur = nx;
    }
    return path;
  }

  function simulateOrder(colorsInOrder, busColors, bench) {
    var bi = 0, fill = 0, benchArr = [], peak = 0;
    function arrive() {
      for (var s = 0; s < benchArr.length && fill < CAP;) {
        if (benchArr[s] === busColors[bi]) { benchArr.splice(s, 1); fill++; } else s++;
      }
      if (fill === CAP) { bi++; fill = 0; if (bi < busColors.length) arrive(); }
    }
    for (var k = 0; k < colorsInOrder.length; k++) {
      var col = colorsInOrder[k];
      if (bi < busColors.length && col === busColors[bi]) {
        fill++;
        if (fill === CAP) { bi++; fill = 0; if (bi < busColors.length) arrive(); }
      } else {
        if (benchArr.length >= bench) return Infinity;
        benchArr.push(col);
        if (benchArr.length > peak) peak = benchArr.length;
      }
    }
    return bi === busColors.length ? peak : Infinity;
  }

  function boardingsBefore(colorsInOrder, busColors) {
    var bi = 0, fill = 0, bench = [], boarded = 0, out = [];
    function arrive() {
      for (var s = 0; s < bench.length && fill < CAP;) {
        if (bench[s] === busColors[bi]) { bench.splice(s, 1); fill++; boarded++; } else s++;
      }
      if (fill === CAP) { bi++; fill = 0; if (bi < busColors.length) arrive(); }
    }
    for (var k = 0; k < colorsInOrder.length; k++) {
      out.push(boarded);
      var col = colorsInOrder[k];
      if (col === busColors[bi]) { fill++; boarded++; if (fill === CAP) { bi++; fill = 0; if (bi < busColors.length) arrive(); } }
      else bench.push(col);
    }
    return out;
  }

  function makeShape(p, rnd) {
    var cols = p.cols, rows = p.rows, N = cols * rows;
    var walls = new Uint8Array(N);
    var nWalls = Math.round(N * p.walls);
    var tries = 0;
    while (nWalls > 0 && tries < 400) {
      tries++;
      var r = 1 + Math.floor(rnd() * (rows - 1));
      var c = Math.floor(rnd() * Math.ceil(cols / 2));
      var i1 = idx(c, r, cols), i2 = idx(cols - 1 - c, r, cols);
      if (walls[i1]) continue;
      walls[i1] = 1; nWalls--;
      if (i2 !== i1 && nWalls > 0) { walls[i2] = 1; nWalls--; }
    }
    return walls;
  }

  function generate(n, salt) {
    var p = params(n);
    for (var attempt = 0; attempt < 400; attempt++) {
      var rnd = mulberry32(hashSeed(n, (salt | 0) * 1000 + attempt));
      var lv = { n: n, cols: p.cols, rows: p.rows, bench: p.bench, type: p.type };
      lv.walls = makeShape(p, rnd);
      var N = p.cols * p.rows;
      var free = [];
      for (var i = 0; i < N; i++) if (!lv.walls[i]) free.push(i);
      var nCats = p.buses * CAP;
      if (nCats > free.length) continue;
      var catCells = free.slice();
      var guard = 0;
      while (catCells.length > nCats && guard++ < 1000) {
        var pickIdx = Math.floor(Math.pow(rnd(), 0.5) * catCells.length);
        catCells.splice(Math.min(pickIdx, catCells.length - 1), 1);
      }
      var occ = new Uint8Array(N);
      for (var a = 0; a < catCells.length; a++) occ[catCells[a]] = 1;
      var order = [], occ2 = occ.slice(), ok = true;
      for (var step = 0; step < nCats; step++) {
        var dist = exitField(lv, occ2), cand = [];
        for (var b = 0; b < catCells.length; b++) { var ci = catCells[b]; if (occ2[ci] && canExit(lv, occ2, dist, ci)) cand.push(ci); }
        if (!cand.length) { ok = false; break; }
        var pick = cand[Math.floor(rnd() * cand.length)];
        order.push(pick); occ2[pick] = 0;
      }
      if (!ok) continue;
      var palette = [];
      for (var q = 0; q < NCOL_PALETTE; q++) palette.push(q);
      for (var s1 = palette.length - 1; s1 > 0; s1--) { var j1 = Math.floor(rnd() * (s1 + 1)); var tmp = palette[s1]; palette[s1] = palette[j1]; palette[j1] = tmp; }
      var used = palette.slice(0, p.colors);
      var bus = [];
      var bag = [];
      while (bus.length < p.buses) {
        if (!bag.length) { bag = used.slice(); for (var s2 = bag.length - 1; s2 > 0; s2--) { var j2 = Math.floor(rnd() * (s2 + 1)); var t2 = bag[s2]; bag[s2] = bag[j2]; bag[j2] = t2; } }
        var cIdx = 0;
        if (bus.length && bag[0] === bus[bus.length - 1] && bag.length > 1) cIdx = 1;
        bus.push(bag.splice(cIdx, 1)[0]);
      }
      var ideal = [];
      for (var u = 0; u < bus.length; u++) for (var v = 0; v < CAP; v++) ideal.push(bus[u]);
      var best = null, bestPeak = -1;
      for (var tryD = 0; tryD < 60; tryD++) {
        var d = p.disp * (1 - tryD / 80);
        var keyed = ideal.map(function (col, k) { return { col: col, key: k + rnd() * d }; });
        keyed.sort(function (x, y) { return x.key - y.key; });
        var seq = keyed.map(function (x) { return x.col; });
        var pk = simulateOrder(seq, bus, p.bench);
        if (pk <= p.peak) {
          if (pk > bestPeak) { best = seq; bestPeak = pk; }
          if (pk === p.peak) break;
        }
      }
      if (!best) continue;
      lv.cats = new Int8Array(N).fill(-1);
      for (var w = 0; w < order.length; w++) lv.cats[order[w]] = best[w];
      lv.bus = bus;
      lv.order = order;
      lv.peak = bestPeak;
      (function () {
        var bi2 = 0, f2 = 0, bArr = [], uses = 0;
        for (var z = 0; z < best.length; z++) {
          if (best[z] === bus[bi2]) { f2++; } else { bArr.push(best[z]); uses++; }
          while (f2 === CAP && bi2 < bus.length) { bi2++; f2 = 0; for (var y2 = 0; y2 < bArr.length && f2 < CAP;) { if (bArr[y2] === bus[bi2]) { bArr.splice(y2, 1); f2++; } else y2++; } }
        }
        lv.par = uses;
      })();
      lv.sleep = new Uint8Array(N);
      if (p.sleepy) {
        var bb = boardingsBefore(best, bus);
        var cands = [];
        for (var z = 0; z < order.length; z++) if (bb[z] >= 3 && ((order[z] / p.cols) | 0) <= 3) cands.push(z);
        for (var y = 0; y < p.sleepy && cands.length; y++) {
          var ci2 = Math.floor(rnd() * cands.length), zz = cands.splice(ci2, 1)[0];
          var maxS = Math.min(9, bb[zz]);
          lv.sleep[order[zz]] = Math.max(2, Math.min(maxS, 2 + Math.floor(rnd() * 5)));
        }
      }
      lv.mystery = new Uint8Array(N);
      if (p.mystery) {
        for (var m = 0; m < N; m++) if (lv.cats[m] >= 0 && m >= p.cols && rnd() < p.mystery) lv.mystery[m] = 1;
      }
      // ice: only on cats that (in the intended solution) have a neighbour leaving before them -> always solvable
      lv.ice = new Uint8Array(N);
      if (p.ice) {
        var pos = new Int16Array(N).fill(-1);
        for (var z2 = 0; z2 < order.length; z2++) pos[order[z2]] = z2;
        for (var z3 = 1; z3 < order.length; z3++) {
          var cell = order[z3];
          if (lv.sleep[cell] || lv.mystery[cell]) continue;
          var nb3 = neighbours(cell, p.cols, p.rows), early = false;
          for (var q3 = 0; q3 < nb3.length; q3++) if (pos[nb3[q3]] >= 0 && pos[nb3[q3]] < z3) { early = true; break; }
          if (early && rnd() < p.ice) lv.ice[cell] = 1;
        }
      }
      lv.attempt = attempt;
      return lv;
    }
    throw new Error('level generation failed for ' + n);
  }

  function newState(lv) {
    var N = lv.cols * lv.rows;
    var st = {
      cats: Array.prototype.slice.call(lv.cats),
      sleep: Array.prototype.slice.call(lv.sleep),
      hidden: Array.prototype.slice.call(lv.mystery),
      ice: lv.ice ? Array.prototype.slice.call(lv.ice) : new Array(N).fill(0),
      bench: [], benchSize: lv.bench, parked: [],
      bi: 0, fill: 0, moves: 0, boarded: 0,
      over: false, won: false, lost: false
    };
    st.benchArr = new Array(lv.bench).fill(-1);
    revealCheck(lv, st, []);
    return st;
  }
  function fixState(lv, st) { if (!st.ice) st.ice = new Array(lv.cols * lv.rows).fill(0); if (!st.parked) st.parked = []; return st; }

  function cloneState(st) {
    return {
      cats: st.cats.slice(), sleep: st.sleep.slice(), hidden: st.hidden.slice(), ice: st.ice.slice(), bench: [], benchSize: st.benchSize,
      parked: st.parked ? st.parked.slice() : [],
      benchArr: st.benchArr.slice(), bi: st.bi, fill: st.fill, moves: st.moves, boarded: st.boarded,
      over: st.over, won: st.won, lost: st.lost
    };
  }

  function occOf(lv, st) {
    var N = lv.cols * lv.rows, occ = new Uint8Array(N);
    for (var i = 0; i < N; i++) if (st.cats[i] >= 0) occ[i] = 1;
    return occ;
  }

  function revealCheck(lv, st, events) {
    var occ = occOf(lv, st), dist = exitField(lv, occ);
    for (var i = 0; i < st.cats.length; i++) {
      if (st.cats[i] >= 0 && st.hidden[i] && canExit(lv, occ, dist, i)) { st.hidden[i] = 0; events.push({ t: 'reveal', cell: i }); }
    }
  }

  function tappable(lv, st) {
    var occ = occOf(lv, st), dist = exitField(lv, occ), out = [];
    for (var i = 0; i < st.cats.length; i++) if (st.cats[i] >= 0 && !st.sleep[i] && !st.ice[i] && canExit(lv, occ, dist, i)) out.push(i);
    return out;
  }
  function canTap(lv, st, i) {
    if (st.over || st.cats[i] < 0 || st.sleep[i] || st.ice[i]) return false;
    var occ = occOf(lv, st), dist = exitField(lv, occ);
    return canExit(lv, occ, dist, i);
  }
  function benchCount(st) { var n = 0; for (var i = 0; i < st.benchArr.length; i++) if (st.benchArr[i] >= 0) n++; return n; }
  function curColor(lv, st) { return st.bi < lv.bus.length ? lv.bus[st.bi] : -1; }

  function tick(lv, st, events) {
    st.fill++; st.boarded++;
    for (var i = 0; i < st.sleep.length; i++) if (st.sleep[i] > 0 && st.cats[i] >= 0) {
      st.sleep[i]--;
      if (st.sleep[i] === 0) events.push({ t: 'wake', cell: i });
      else events.push({ t: 'sleeptick', cell: i, v: st.sleep[i] });
    }
  }
  function settle(lv, st, events) {
    for (var guard = 0; guard < 10000; guard++) {
      if (st.bi >= lv.bus.length) return;
      if (st.fill >= CAP) {
        events.push({ t: 'depart', bus: st.bi });
        st.bi++; st.fill = 0;
        if (st.bi >= lv.bus.length) return;
        events.push({ t: 'arrive', bus: st.bi });
        continue;
      }
      var cc = lv.bus[st.bi];
      var s = st.benchArr.indexOf(cc);
      if (s >= 0) {
        st.benchArr[s] = -1;
        events.push({ t: 'benchboard', slot: s, bus: st.bi, seat: st.fill, color: cc });
        tick(lv, st, events); continue;
      }
      if (st.parked && st.parked.length) {
        var k = st.parked.indexOf(cc);
        if (k >= 0) {
          st.parked.splice(k, 1);
          events.push({ t: 'parkboard', bus: st.bi, seat: st.fill, color: cc });
          tick(lv, st, events); continue;
        }
      }
      return;
    }
  }
  function meltAround(lv, st, i, events) {
    var nb = neighbours(i, lv.cols, lv.rows);
    for (var k = 0; k < nb.length; k++) { var j = nb[k]; if (st.ice[j] && st.cats[j] >= 0) { st.ice[j] = 0; events.push({ t: 'melt', cell: j }); } }
  }

  function tap(lv, st, i, force) {
    var events = [];
    if (st.over) return { ok: false, reason: 'over', events: events };
    if (st.cats[i] < 0) return { ok: false, reason: 'empty', events: events };
    if (st.sleep[i] && !force) return { ok: false, reason: 'sleep', events: events };
    if (st.ice[i] && !force) return { ok: false, reason: 'ice', events: events };
    var occ = occOf(lv, st);
    var path = force ? [i] : exitPath(lv, occ, i);
    if (!path) return { ok: false, reason: 'blocked', events: events };
    var col = st.cats[i];
    var cc = curColor(lv, st);
    if (col === cc && st.fill < CAP) {
      st.cats[i] = -1; st.sleep[i] = 0; st.hidden[i] = 0; st.ice[i] = 0; st.moves++;
      events.push({ t: 'move', cell: i, color: col, path: path, to: 'bus', bus: st.bi, seat: st.fill, lift: !!force });
      meltAround(lv, st, i, events);
      tick(lv, st, events);
      settle(lv, st, events);
    } else {
      var slot = st.benchArr.indexOf(-1);
      if (slot < 0) return { ok: false, reason: 'benchfull', events: events };
      st.cats[i] = -1; st.sleep[i] = 0; st.hidden[i] = 0; st.ice[i] = 0; st.moves++;
      st.benchArr[slot] = col;
      events.push({ t: 'move', cell: i, color: col, path: path, to: 'bench', slot: slot, lift: !!force });
      meltAround(lv, st, i, events);
    }
    revealCheck(lv, st, events);
    evaluate(lv, st, events);
    return { ok: true, events: events };
  }

  function evaluate(lv, st, events) {
    if (st.bi >= lv.bus.length) { st.over = true; st.won = true; events.push({ t: 'win' }); return; }
    var free = st.benchArr.indexOf(-1) >= 0;
    var cc = curColor(lv, st);
    var taps = tappable(lv, st);
    var any = false;
    for (var k = 0; k < taps.length; k++) { if (free || st.cats[taps[k]] === cc) { any = true; break; } }
    if (!any) { st.over = true; st.lost = true; events.push({ t: 'lose', reason: free ? 'nomove' : 'benchfull' }); }
  }

  function addBenchSlot(st) { st.benchArr.push(-1); st.benchSize++; }

  function reviveExpress(lv, st, n) {
    var events = [];
    if (!st.parked) st.parked = [];
    var moved = 0;
    for (var s = 0; s < st.benchArr.length && moved < n; s++) {
      if (st.benchArr[s] >= 0) { st.parked.push(st.benchArr[s]); events.push({ t: 'park', slot: s, color: st.benchArr[s] }); st.benchArr[s] = -1; moved++; }
    }
    st.over = false; st.lost = false;
    settle(lv, st, events);
    evaluate(lv, st, events);
    return events;
  }

  function hint(lv, st) {
    var taps = tappable(lv, st), cc = curColor(lv, st);
    if (!taps.length) return -1;
    var best = -1, bs = -1e9;
    for (var k = 0; k < taps.length; k++) {
      var i = taps[k], c = st.cats[i], s = 0;
      if (c === cc) s += 100;
      else {
        if (st.benchArr.indexOf(-1) < 0) continue;
        var pos = lv.bus.indexOf(c, st.bi);
        s += pos < 0 ? -50 : 40 - (pos - st.bi) * 6;
        s += st.benchArr.filter(function (x) { return x === c; }).length * 8;
      }
      var s2 = cloneState(st); tap(lv, s2, i);
      if (s2.lost) s -= 500;
      s += tappable(lv, s2).length * 0.5;
      if (s > bs) { bs = s; best = i; }
    }
    return best;
  }
  function refBench(lv) {
    if (lv.ref !== undefined) return lv.ref;
    var st = newState(lv), bu = 0;
    for (var k = 0; k < 999 && !st.over; k++) { var i = hint(lv, st); if (i < 0) break; var r = tap(lv, st, i); if (!r.ok) break; if (r.events[0].to === 'bench') bu++; }
    lv.ref = st.won ? bu : Math.min(bu, lv.par || bu);
    return lv.ref;
  }

  var api = {
    CAP: CAP, NCOL: NCOL_PALETTE, ICE_FROM: ICE_FROM,
    mulberry32: mulberry32, hashSeed: hashSeed,
    params: params, levelType: levelType, generate: generate,
    newState: newState, fixState: fixState, cloneState: cloneState, tap: tap, tappable: tappable, canTap: canTap,
    curColor: curColor, benchCount: benchCount, exitPath: exitPath, occOf: occOf,
    addBenchSlot: addBenchSlot, reviveExpress: reviveExpress, simulateOrder: simulateOrder, evaluate: evaluate, hint: hint, refBench: refBench
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MX = api;
})(typeof window !== 'undefined' ? window : this);
