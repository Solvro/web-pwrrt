/**
 * Loading screen markup, styles and script (see page-loader.tsx).
 *
 * GENERATED from the loading-screen prototype (a demo page with sliders and a generator script,
 * kept with the redesign files outside this repository). Prefer regenerating over hand edits.
 * The timing settings are the two JSON objects passed to start(): the first visit in a session
 * ("fastFinish": finish drawing within 250 ms once the page is ready) and a tab change
 * ("minDuration": the drawing still takes at least 700 ms).
 */
export const PAGE_LOADER_HTML = String.raw`<style>.pl-loader { --logo-w: min(370px, 70vw); position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; background: var(--background, #141111); contain: strict; } .pl-stage { position: relative; width: var(--logo-w); aspect-ratio: 1292 / 239; } .pl-stage svg { display: block; overflow: visible; } .pl-defs { position: absolute; width: 0; height: 0; } .pl-ghost { position: absolute; inset: 0; opacity: .08; } .pl-ghost svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: #fff; } .pl-u { position: absolute; overflow: hidden; will-change: transform; } .pl-ui { position: absolute; inset: 0; will-change: transform; } .pl-ui svg { position: absolute; fill: #af1d29; } .pl-fill { position: absolute; inset: 0; background: #af1d29; } .pl-ghost-line { position: absolute; background: #fff; } .pl-sheen { position: absolute; inset: 0; overflow: hidden; opacity: 0; } .pl-sheen-bar { position: absolute; left: 0; top: 0; height: 100%; background: #fff; will-change: transform; } @media (prefers-reduced-motion: reduce) { .pl-u, .pl-ui { transform: none !important; } }</style><div class="pl-stage"><svg class="pl-defs" viewBox="0 0 1292 239"><defs><path id="pl-nose" transform="matrix(4.166667 0 0 4.166667 143.0054 240.8409)" d="M-0.303,-12.065L0.599,-12.065C-0.863,-9.61 -1.736,-6.571 -3.013,-3.939C-6.743,-3.667 -10.987,-1.218 -15.348,-0.629C-20.625,-0.572 -34.438,0 -34.311,-1.227C-34.487,-3.188 -32.362,-3.149 -30.996,-3.637C-21.655,-6.482 -9.858,-9.068 -0.303,-12.065Z"/><path id="pl-front" transform="matrix(4.166667 0 0 4.166667 441.4167 111.8958)" d="M0,30.018C-1.914,30.258 -4.699,30.21 -6.93,30.318C-9.035,25.308 -10.897,19.952 -14.752,16.177C-19.021,11.992 -26.334,8.501 -33.103,7.751C-39.029,7.087 -43.79,8.652 -48.454,10.756C-57.15,14.669 -61.691,20.552 -64.701,30.318C-67.077,30.187 -69.974,30.018 -71.922,30.018C-69.143,14.732 -56.98,2.322 -40.026,0.828C-27.179,-0.3 -17.939,3.874 -10.84,10.159C-5.316,15.049 -0.668,21.935 0,30.018"/><path id="pl-body" transform="matrix(4.166667 0 0 4.166667 905.3246 127.8558)" d="M0,22.274C1.37,22.845 4.13,23.854 4.808,25.589C4.857,26.812 -6.754,26.791 -9.331,26.487C-11.196,26.261 -13.542,25.493 -15.651,24.98C-29.042,21.749 -46.073,19.93 -61.985,18.661C-71.075,17.938 -81.489,18.105 -89.073,15.349C-92.199,14.207 -95.517,11.805 -98.402,9.636C-101.555,7.275 -104.86,4.458 -108.031,4.219C-111.449,3.963 -114.05,5.528 -116.759,6.026C-119.447,3.997 -121.638,2.261 -124.581,0.909C-118.476,-0.791 -108.513,-4.538 -101.11,-0.899C-97.348,0.955 -94.893,3.796 -91.479,6.026C-88.339,8.066 -84.493,9.85 -79.44,10.536C-69.811,11.862 -59.354,12.029 -48.747,12.947C-31.724,14.421 -13.566,16.647 0,22.274"/><path id="pl-rear" transform="matrix(4.166667 0 0 4.166667 1291.4859 1.2500)" d="M0,56.573C-1.894,56.765 -4.697,56.708 -6.921,56.873C-9.176,51.577 -10.82,46.581 -14.743,42.732C-19.093,38.474 -26.557,35.038 -33.106,34.306C-38.966,33.642 -43.696,35.163 -48.447,37.311C-57.11,41.214 -61.704,47.124 -64.695,56.873C-67.069,56.742 -69.905,56.717 -71.924,56.573C-71.127,49.038 -67.451,44.382 -64.098,39.421C-72.22,23.564 -85.073,10.835 -103.817,6.622C-105.665,11.316 -107.34,18.583 -107.73,24.981C-107.947,28.573 -107.218,34.277 -111.644,32.801C-114.874,31.719 -112.511,18.767 -111.941,15.647C-110.711,8.818 -109.276,4.455 -107.133,0.603C-106.957,0.169 -106.659,-0.134 -106.221,-0.3C-93.554,0.002 -83.656,6.786 -76.132,12.944C-68.676,19.034 -62.841,26.705 -58.375,34.609C-51.773,29.668 -43.072,26.555 -32.198,27.383C-15.496,28.648 -2.441,40.76 0,56.573"/><clipPath id="pl-clip-nose" clipPathUnits="userSpaceOnUse"><rect x="74" y="-20" width="300" height="280"/></clipPath><clipPath id="pl-clip-cover" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd" d="M850,-20H1310V320H850Z M1142.2,267.2L1024.5,164.9L1033.8,155.0L1044.0,146.0L1055.0,137.9L1066.6,130.8L1078.7,124.7L1091.4,119.7L1104.5,115.8L1117.8,113.1L1131.3,111.6L1144.9,111.2L1158.5,112.1L1172.0,114.1L1185.2,117.2L1198.1,121.6L1210.6,127.0L1222.5,133.5L1233.9,141.0L1244.5,149.5L1254.4,158.8L1263.4,169.0L1271.5,180.0L1278.6,191.6L1284.7,203.7L1289.7,216.4L1293.6,229.5L1296.3,242.8L1297.8,256.3L1298.2,269.9L1297.6,280.8Z"/></clipPath><clipPath id="pl-clip-arch" clipPathUnits="userSpaceOnUse"><path d="M1142.2,267.2L1021.5,166.0L1030.8,155.8L1041.0,146.5L1051.9,138.2L1063.5,130.8L1075.6,124.5L1088.3,119.2L1101.4,115.1L1114.9,112.1L1128.5,110.3L1142.2,109.7L1155.9,110.3L1169.5,112.1L1183.0,115.1L1196.1,119.2L1208.8,124.5L1221.0,130.8L1232.5,138.2L1243.4,146.5L1253.6,155.8L1262.9,166.0L1271.2,176.9L1278.6,188.4L1284.9,200.6L1290.2,213.3L1294.3,226.4L1297.3,239.9L1299.1,253.5L1299.7,267.2L1299.1,280.9L1298.8,283.7Z"/></clipPath></defs></svg><div class="pl-ghost"><svg viewBox="0 0 1292 239"><use href="#pl-nose"/><use href="#pl-front"/><use href="#pl-body"/><use href="#pl-rear"/></svg><i class="pl-ghost-line"></i><i class="pl-ghost-line"></i></div><div class="pl-u"><div class="pl-ui"><i class="pl-fill"></i></div></div><div class="pl-u"><div class="pl-ui"><svg viewBox="0 0 1292 239"><g clip-path="url(#pl-clip-nose)"><use href="#pl-nose"/></g></svg></div></div><div class="pl-u"><div class="pl-ui"><svg viewBox="0 0 1292 239"><use href="#pl-front"/></svg></div></div><div class="pl-u"><div class="pl-ui"><svg viewBox="0 0 1292 239"><use href="#pl-body"/></svg></div></div><div class="pl-u"><div class="pl-ui"><svg viewBox="0 0 1292 239"><use href="#pl-rear"/></svg></div></div><div class="pl-u"><div class="pl-ui"><svg viewBox="0 0 1292 239"><g clip-path="url(#pl-clip-cover)"><use href="#pl-rear"/></g></svg></div></div><div class="pl-u"><div class="pl-ui"><svg viewBox="0 0 1292 239"><g clip-path="url(#pl-clip-arch)"><use href="#pl-rear"/></g></svg></div></div><div class="pl-u"><div class="pl-ui"><i class="pl-fill"></i></div></div><div class="pl-sheen"><div class="pl-sheen-bar"></div></div></div><script>(function () {
  if (window.__plLoader || !document.getElementById('pl-loader')) return;
  var KEY = 'pl-loader-section', cur = null;
  var PL = (function () {
  var VW = 1292, R2 = Math.SQRT1_2;
  var PARTS = [
    { k: 'H', box: [72, 186, 78, 57], from: 0, to: 78 },
    { k: 'S', c: [292.1, 267.2], R: 165, a: [188.4, 351.6], from: 78, to: 457 },
    { k: 'H', box: [382, 113, 548, 130], from: 348, to: 908 },
    { k: 'V', box: [815, -4, 37, 146], from: 802, to: 942 },
    { k: 'D', a: [596, 897], b: [-657, -528], from: 942, to: 1243 },
    { k: 'S', c: [1142.2, 267.2], R: 170, a: [214, 351.6], from: 1188, to: 1495 }
  ];
  var LINE = { top: 209.69, bottom: 238.22, xl: 77.75, xr: 1263.75 }, LOGO_END = 1458;
  var CURVES = { linear: [0, 0, 1, 1], smooth: [.5, 0, .3, 1], brake: [.1, .55, .25, 1] };
  function f(n) { return Math.round(n * 100) / 100; }
  function invBezier(c, u) {
    if (u <= 0) return 0; if (u >= 1) return 1;
    var lo = 0, hi = 1, s, y, i;
    for (i = 0; i < 30; i++) {
      s = (lo + hi) / 2;
      y = 3 * (1 - s) * (1 - s) * s * c[1] + 3 * (1 - s) * s * s * c[3] + s * s * s;
      if (y < u) lo = s; else hi = s;
    }
    s = (lo + hi) / 2;
    return 3 * (1 - s) * (1 - s) * s * c[0] + 3 * (1 - s) * s * s * c[2] + s * s * s;
  }
  function tf(m) { return 'translate(' + f(m[0]) + 'px,' + f(m[1]) + 'px) rotate(' + f(m[2]) + 'deg)'; }
  function tfInv(m) { return 'rotate(' + f(-m[2]) + 'deg) translate(' + f(-m[0]) + 'px,' + f(-m[1]) + 'px)'; }
  function run(el, o) {
    var stage = el.querySelector('.pl-stage'), units = el.querySelectorAll('.pl-u');
    var sheen = el.querySelector('.pl-sheen'), bar = el.querySelector('.pl-sheen-bar');
    var st = { ready: false, drawn: false, gone: false, removed: false };
    var anims = [], loop = null, draw = null, fade = null, safety = 0, i, j;
    el.style.pointerEvents = '';
    var api = { ready: ready, destroy: destroy, info: {} };
    var r = stage.getBoundingClientRect(), W = r.width, H = r.height, s = W / VW;
    if (!(W > 0 && H > 0)) { st.drawn = true; setTimeout(leave); return api; }
    var R = el.getBoundingClientRect(), extL = (r.left - R.left) / s, extR = (R.right - r.right) / s;
    var k = Math.max(1, o.lineSpeed || 2), ly = LINE.top, th = LINE.bottom - LINE.top;
    var pl = (extL + LINE.xl) / k, pr = (VW + extR - LINE.xr) / k, TOTAL = pl + LOGO_END + pr;
    var parts = [{ k: 'H', box: [-extL, ly, extL + LINE.xl, th], from: 0, to: pl }];
    PARTS.forEach(function (q) {
      var c = {}, key;
      for (key in q) c[key] = q[key];
      c.from = q.from + pl; c.to = q.to + pl;
      parts.push(c);
    });
    parts.push({ k: 'H', box: [LINE.xr, ly, VW + extR - LINE.xr, th], from: pl + LOGO_END, to: TOTAL });
    api.info = { logoW: Math.round(W), logoH: Math.round(H), linePx: Math.round((extL + extR) * s), lineH: f(th * s) };
    var gl = el.querySelectorAll('.pl-ghost-line');
    el.querySelector('.pl-ghost').style.opacity = o.ghost == null ? .08 : o.ghost;
    [[-extL, LINE.xl], [LINE.xr, VW + extR]].forEach(function (x, n) {
      gl[n].style.cssText = 'left:' + f(x[0] * s) + 'px;top:' + f(ly * s) + 'px;width:' + f((x[1] - x[0]) * s) + 'px;height:' + f(th * s) + 'px';
    });
    var geo = parts.map(function (q) {
      var g = {};
      if (q.k === 'H' || q.k === 'V') {
        g.box = q.box; g.org = [0, 0];
        g.at = q.k === 'H'
          ? function (p) { return [(p - 1) * q.box[2] * s, 0, 0]; }
          : function (p) { return [0, (1 - p) * q.box[3] * s, 0]; };
      } else if (q.k === 'S') {
        g.box = [q.c[0] - q.R, q.c[1] - q.R, 2 * q.R, q.R]; g.org = [q.R, q.R];
        g.at = function (p) { return [0, 0, q.a[0] + p * (q.a[1] - q.a[0])]; };
      } else {
        var la = q.a[1] - q.a[0], lb = q.b[1] - q.b[0], am = (q.a[0] + q.a[1]) / 2, bm = (q.b[0] + q.b[1]) / 2;
        var cx = (am - bm) * R2, cy = (am + bm) * R2;
        g.box = [cx - la / 2, cy - lb / 2, la, lb]; g.org = [la / 2, lb / 2];
        g.at = function (p) { var d = (p - 1) * la * R2 * s; return [d, d, 45]; };
      }
      return g;
    });
    for (i = 0; i < units.length; i++) {
      var u = units[i], ui = u.firstElementChild, svg = ui.firstElementChild, g = geo[i], b = g.box;
      var org = f(g.org[0] * s) + 'px ' + f(g.org[1] * s) + 'px';
      u.style.cssText = 'left:' + f(b[0] * s) + 'px;top:' + f(b[1] * s) + 'px;width:' + f(b[2] * s) + 'px;height:' + f(b[3] * s) + 'px;transform-origin:' + org;
      ui.style.transformOrigin = org;
      if (svg.tagName.toLowerCase() === 'svg')
        svg.style.cssText = 'left:' + f(-b[0] * s) + 'px;top:' + f(-b[1] * s) + 'px;width:' + f(W) + 'px;height:' + f(H) + 'px';
      var m0 = g.at(0);
      u.style.transform = tf(m0); ui.style.transform = tfInv(m0);
    }
    safety = setTimeout(function () { st.ready = st.drawn = true; leave(); }, o.maxWait || 6000);
    if (!el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      units.forEach(function (x) { x.style.transform = x.firstElementChild.style.transform = 'none'; });
      st.drawn = true;
      return api;
    }
    var curve = CURVES[o.curve] || CURVES.linear, M = 20;
    var timing = { duration: o.duration, easing: 'linear', fill: 'forwards' };
    parts.forEach(function (q, n) {
      var a = q.from / TOTAL, b = q.to / TOTAL, uf = [], uif = [];
      function key(t, p) { var m = geo[n].at(p); uf.push({ offset: t, transform: tf(m) }); uif.push({ offset: t, transform: tfInv(m) }); }
      var t0 = invBezier(curve, a), t1 = invBezier(curve, b);
      if (t0 > 0) key(0, 0);
      for (j = 0; j <= M; j++) key(invBezier(curve, a + (b - a) * j / M), j / M);
      if (t1 < 1) key(1, 1);
      var u = units[n];
      anims.push(u.animate(uf, timing), u.firstElementChild.animate(uif, timing));
    });
    draw = anims[0];
    var g2 = o.sheen == null ? .35 : +o.sheen, bw = Math.max(12, .1 * W), SW = (extL + VW + extR) * s;
    if (g2 > 0) {
      var vbw = extL + VW + extR, rect = function (x0, x1) { return '<rect x="' + f(x0) + '" y="' + ly + '" width="' + f(x1 - x0) + '" height="' + f(th) + '"/>'; };
      var ms = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + f(-extL) + ' 0 ' + f(vbw) + ' 239" preserveAspectRatio="none">' +
        ['nose', 'front', 'body', 'rear'].map(function (id) { return el.querySelector('#pl-' + id).outerHTML; }).join('') +
        rect(-extL, LINE.xl) + rect(LINE.xr, VW + extR) + '</svg>';
      var url = 'url("data:image/svg+xml,' + encodeURIComponent(ms) + '")';
      sheen.style.cssText = 'left:' + f(-extL * s) + 'px;width:' + f(SW) + 'px;' +
        '-webkit-mask:' + url + ' center/100% 100% no-repeat;mask:' + url + ' center/100% 100% no-repeat';
      bar.style.width = f(bw) + 'px';
      bar.style.transform = 'translateX(' + f(-bw - H) + 'px) skewX(-45deg)';
    }
    draw.finished.then(function () {
      st.drawn = true;
      if (st.ready) return leave();
      if (g2 > 0) {
        sheen.style.opacity = g2;
        loop = bar.animate([
          { offset: 0, transform: 'translateX(' + f(-bw - H) + 'px) skewX(-45deg)' },
          { offset: .6, transform: 'translateX(' + f(SW + H) + 'px) skewX(-45deg)' },
          { offset: 1, transform: 'translateX(' + f(SW + H) + 'px) skewX(-45deg)' }
        ], { duration: o.sheenPeriod || 1600, easing: 'linear', iterations: Infinity, delay: 150 });
      }
    }, function () {});
    function ready() {
      if (st.ready) return;
      st.ready = true;
      if (st.drawn) return leave();
      if (o.fastFinish > 0 && draw) {
        var t = draw.currentTime || 0, left = o.duration - t, want = Math.max(o.fastFinish, (o.minDuration || 0) - t);
        if (left > want) anims.forEach(function (x) { x.updatePlaybackRate(left / want); });
      }
    }
    function leave() {
      if (st.gone) return;
      st.gone = true;
      el.style.pointerEvents = 'none';
      if (!el.animate) return destroy();
      fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: o.fade || 250, easing: 'ease-out', fill: 'forwards' });
      fade.finished.then(destroy, function () {});
    }
    function destroy() {
      if (st.removed) return;
      st.removed = st.gone = true;
      clearTimeout(safety);
      anims.concat(loop || [], fade || []).forEach(function (x) { x.cancel(); });
      if (o.keepElement) el.style.display = 'none'; else el.remove();
      if (o.onDone) o.onDone();
    }
    return api;
  }
  return { run: run };
})();
  function section(path) {
    var p = String(path || '').split(/[?#]/)[0].split('/').filter(Boolean);
    if (p[0] === 'pl' || p[0] === 'en') p.shift();
    return p[0] || '';
  }
  function start(path, settings) {
    var el = document.getElementById('pl-loader');
    if (!el) return;
    try { sessionStorage.setItem(KEY, section(path)); } catch (e) {}
    if (cur) cur.destroy();
    el.style.display = '';
    try { cur = PL.run(el, settings); } catch (e) { el.style.display = 'none'; cur = null; }
  }
  function show(path) { start(path, {"duration": 1600, "curve": "linear", "lineSpeed": 2.3, "ghost": 0.08, "sheen": 0.5, "keepElement": true, "fastFinish": 250, "minDuration": 700}); }
  function ready() { if (cur) cur.ready(); }
  window.__plLoader = { section: section, show: show, ready: ready };
  var last = null;
  try { last = sessionStorage.getItem(KEY); } catch (e) {}
  if (last === section(location.pathname)) return;
  start(location.pathname, last === null ? {"duration": 1600, "curve": "linear", "lineSpeed": 2.3, "ghost": 0.08, "sheen": 0.5, "keepElement": true, "fastFinish": 250, "minDuration": 0} : {"duration": 1600, "curve": "linear", "lineSpeed": 2.3, "ghost": 0.08, "sheen": 0.5, "keepElement": true, "fastFinish": 250, "minDuration": 700});
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready, { once: true });
})();
</script>`;
