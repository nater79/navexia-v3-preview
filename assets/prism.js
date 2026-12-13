/* Navexia — Purpose Prism. Nine-service orbital helix, procedural three.js r170 (vendored).
   Contract: window.renderAt(t) draws the scripted 10 s showcase frame t; ?t= freezes; ?mode=glass|orbital|dither|ascii. */
import * as THREE from './vendor/three.module.min.js';

var d = document;
function $(s, r) { return (r || d).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
var section = $('#services'), stage = $('#px-stage');

function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function c01(x) { return clamp(x, 0, 1); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(a, b, x) { var t = c01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
function spring(t, zeta, f) { if (t <= 0) return 0; var w = 2 * Math.PI * f; if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); var wd = w * Math.sqrt(1 - zeta * zeta); return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t)); }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var TAU = Math.PI * 2;
var MODES = ['glass', 'orbital', 'dither', 'ascii'];
var LABEL = { glass: '3D GLASS', orbital: 'ORBITAL MAP', dither: 'DITHER CLOUD', ascii: 'ASCII X-RAY' };

function boot() {
  var canvas = $('#px-canvas'), lines = $('#px-lines'), tagsEl = $('#px-tags'), card = $('#px-card');
  var cardN = $('#px-card-n'), cardT = $('#px-card-t'), cardD = $('#px-card-d'), lockEl = $('#px-lock'), hud = $('#px-hud-mode');
  var scrub = $('#px-scrub'), scrubV = $('#px-scrub-v');
  var modeBtns = $$('.px-modes [data-mode]');
  var SV = $$('#px-svc .px-li').map(function (li, i) {
    return { n: String(i + 1).padStart(2, '0'), t: $('.px-chip-t', li).textContent, d: $('p', li).textContent, btn: $('.px-chip', li), li: li };
  });
  var N = SV.length;
  var params = new URLSearchParams(location.search);
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var RM = mq.matches;

  /* ---------- shared UI (works without WebGL) ---------- */
  var activeShown = -1;
  function setActive(i, user) {
    if (i === activeShown) return;
    activeShown = i;
    var s = SV[i];
    cardN.textContent = s.n; cardT.textContent = s.t; cardD.textContent = s.d;
    SV.forEach(function (o, j) { o.btn.setAttribute('aria-pressed', String(j === i)); o.li.classList.toggle('is-on', j === i); });
    if (user && !RM) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
    measureCard();
  }
  var cardBox = { x: 0, y: 0, w: 0, h: 0 }, stageBox = { w: 1, h: 1 }, mobile = false;
  function measureCard() {
    var sr = stage.getBoundingClientRect(), cr = card.getBoundingClientRect();
    stageBox.w = sr.width; stageBox.h = sr.height;
    cardBox.x = cr.left - sr.left; cardBox.y = cr.top - sr.top; cardBox.w = cr.width; cardBox.h = cr.height;
  }

  var probe = d.createElement('canvas');
  var gl2 = null;
  try { gl2 = probe.getContext('webgl2'); } catch (e) { gl2 = null; }
  if (!gl2) {
    section.classList.add('px-nogl');
    SV.forEach(function (s, i) { s.btn.addEventListener('click', function () { setActive(i, true); }); });
    setActive(0, false);
    window.renderAt = function () {};
    window.__pxReady = true;
    return;
  }
  var ext = gl2.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext();
  section.classList.add('px-gl');

  /* ---------- renderer ---------- */
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setClearColor(0x04111d, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.75);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  /* environment: procedural studio (softbox, teal strip, titanium bounce) */
  (function () {
    var pm = new THREE.PMREMGenerator(renderer);
    var env = new THREE.Scene();
    var room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x0a1620, side: THREE.BackSide }));
    env.add(room);
    function panel(col, k, w, h, x, y, z, ry, rx) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); env.add(m);
    }
    panel(0xffffff, 3.2, 9, 2.2, 0, 5.8, 0, 0, Math.PI / 2);
    panel(0xf3f5f6, 1.8, 2.4, 7, -9.5, 0.5, 2, Math.PI / 2);
    panel(0x20b7b4, 2.0, 0.6, 8, 9.5, 0, -3, -Math.PI / 2);
    panel(0xbfc6ca, 0.9, 12, 1.2, 0, -1.5, -9.5, 0);
    panel(0xffffff, 1.2, 3, 3, 4, 2, 9.5, Math.PI);
    scene.environment = pm.fromScene(env, 0.035).texture;
    pm.dispose();
  })();

  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  var key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 5); scene.add(key);
  var rim = new THREE.DirectionalLight(0x20b7b4, 1.4); rim.position.set(-6, -1, -4); scene.add(rim);

  /* brushed titanium: seeded horizontal grain */
  var brush = (function () {
    var c = d.createElement('canvas'); c.width = 512; c.height = 64; var x = c.getContext('2d'); var r = rng(7);
    x.fillStyle = '#b4b4b4'; x.fillRect(0, 0, 512, 64);
    for (var i = 0; i < 520; i++) { var g = 120 + Math.floor(r() * 120); x.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; x.globalAlpha = 0.35 + r() * 0.5; x.fillRect(0, r() * 64, 512, 0.6 + r() * 1.2); }
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t;
  })();
  var tiMat = new THREE.MeshStandardMaterial({ color: 0xc6ced3, metalness: 1, roughness: 0.42, roughnessMap: brush, bumpMap: brush, bumpScale: 0.35, envMapIntensity: 1.15 });

  /* ---------- Purpose Prism ---------- */
  function sculpt(geo, twist, waist) {
    geo.computeBoundingBox(); var h = geo.boundingBox.max.y - geo.boundingBox.min.y;
    var p = geo.attributes.position, v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); var a = (v.y / h) * twist, c = Math.cos(a), s = Math.sin(a);
      var k = waist ? (1 - waist + waist * Math.abs(v.y / (h / 2))) : 1;
      p.setXYZ(i, (v.x * c - v.z * s) * k, v.y, (v.x * s + v.z * c) * k);
    }
    geo = geo.toNonIndexed(); geo.computeVertexNormals(); return geo;
  }
  var TW = 1.05, PH = 2.55;
  var prism = new THREE.Group(); scene.add(prism);
  var glassMat = new THREE.MeshPhysicalMaterial({ color: 0xa9c3cb, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.9, ior: 1.5, attenuationColor: new THREE.Color(0x3a9ea0), attenuationDistance: 2.2, emissive: new THREE.Color(0x1d6f73), emissiveIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.5, specularIntensity: 1 });
  var body = new THREE.Mesh(sculpt(new THREE.CylinderGeometry(0.76, 0.76, PH, 3, 12, false), TW, 0.18), glassMat); prism.add(body);
  [1, -1].forEach(function (sg) {
    var col = new THREE.Mesh(sculpt(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 3, 1), 0, 0), tiMat);
    col.position.y = sg * (PH / 2 + 0.04); col.rotation.y = -sg * TW / 2; prism.add(col);
    var sp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 3, 1), tiMat);
    sp.position.y = sg * (PH / 2 + 0.42); sp.rotation.y = -sg * TW / 2; if (sg < 0) sp.rotation.x = Math.PI; prism.add(sp);
  });
  var core = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.34, 1)), new THREE.LineBasicMaterial({ color: 0x7fe6e2 }));
  scene.add(core);
  var fil = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, PH - 0.2, 6), new THREE.MeshBasicMaterial({ color: 0xbff0ee })); scene.add(fil);
  var ringG = new THREE.TorusGeometry(1.22, 0.011, 8, 180);
  var gyroA = new THREE.Mesh(ringG, tiMat), gyroB = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.008, 8, 180), tiMat);
  scene.add(gyroA, gyroB);
  var floor = new THREE.PolarGridHelper(4.8, 9, 6, 90, 0x2c5266, 0x15303f);
  floor.position.y = -2.45; floor.material.transparent = true; floor.material.opacity = 0.4; scene.add(floor);

  /* ---------- nine satellites ---------- */
  var pukG = new THREE.CylinderGeometry(0.25, 0.25, 0.12, 6, 1);
  var lensG = new THREE.SphereGeometry(0.15, 28, 12, 0, TAU, 0, Math.PI / 2);
  var bandG = new THREE.TorusGeometry(0.205, 0.016, 8, 48);
  var stemG = new THREE.CylinderGeometry(0.05, 0.09, 0.16, 6);
  var lensMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1821, metalness: 0.15, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.4 });
  var nodes = [], pick = [];
  var UP = new THREE.Vector3(0, 1, 0);
  for (var i = 0; i < N; i++) {
    var g = new THREE.Group();
    var puk = new THREE.Mesh(pukG, tiMat); puk.userData.i = i; g.add(puk); pick.push(puk);
    var lens = new THREE.Mesh(lensG, lensMat); lens.position.y = 0.06; lens.userData.i = i; g.add(lens); pick.push(lens);
    var bm = new THREE.MeshBasicMaterial({ color: 0x4f6170 });
    var band = new THREE.Mesh(bandG, bm); band.rotation.x = Math.PI / 2; band.position.y = 0.065; g.add(band);
    var stem = new THREE.Mesh(stemG, tiMat); stem.position.y = -0.13; g.add(stem);
    scene.add(g);
    var cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(33 * 3), 3));
    var cm = new THREE.LineBasicMaterial({ color: 0x20b7b4, transparent: true, opacity: 0.4 });
    var conduit = new THREE.Line(cg, cm); conduit.frustumCulled = false; scene.add(conduit);
    var pulse = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), new THREE.MeshBasicMaterial({ color: 0xeaf0f4 })); scene.add(pulse);
    nodes.push({ g: g, band: bm, conduit: conduit, cm: cm, pulse: pulse, w: new THREE.Vector3(), sc: 1 });
  }
  var railG = new THREE.BufferGeometry(); var RAILN = 220;
  railG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAILN * 3), 3));
  var railM = new THREE.LineDashedMaterial({ color: 0x8d979d, dashSize: 0.07, gapSize: 0.09, transparent: true, opacity: 0 });
  var rail = new THREE.Line(railG, railM); rail.frustumCulled = false; scene.add(rail);

  /* ---------- dither cloud: seeded vortex point field ---------- */
  var PC = 1700, pr = rng(42), seeds = new Float32Array(PC * 4), ppos = new Float32Array(PC * 3);
  for (var q = 0; q < PC; q++) { seeds[q * 4] = Math.pow(pr(), 0.7); seeds[q * 4 + 1] = pr() * TAU; seeds[q * 4 + 2] = (pr() - 0.5) * 4.2; seeds[q * 4 + 3] = pr(); }
  var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(ppos, 3)); pg.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  var pmat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uBurst: { value: 0 }, uDpr: { value: DPR }, uSpread: { value: 1 } },
    vertexShader: [
      'attribute vec4 aSeed; uniform float uTime, uBurst, uDpr, uSpread; varying float vA; varying float vT;',
      'void main(){',
      '  float r = (0.95 + 0.3*aSeed.x + 2.5*uBurst*aSeed.x*aSeed.x) * uSpread;',
      '  float ang = aSeed.y + uTime*(0.22/(0.45+aSeed.x)) + uBurst*(1.0-aSeed.x)*2.2;',
      '  float y = aSeed.z * (0.3 + 0.45*uBurst) * (1.0 - 0.55*aSeed.x);',
      '  vec3 p = vec3(cos(ang)*r, y, sin(ang)*r);',
      '  vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;',
      '  gl_PointSize = uDpr*(1.2 + 2.0*aSeed.w)*(8.0 / -mv.z);',
      '  vA = uBurst*(0.35 + 0.65*aSeed.w); vT = aSeed.x;',
      '}'].join('\n'),
    fragmentShader: [
      'varying float vA; varying float vT;',
      'void main(){ vec2 c = gl_PointCoord-0.5; if(dot(c,c)>0.25) discard;',
      '  vec3 teal = vec3(0.014,0.47,0.45); vec3 porc = vec3(0.82,0.87,0.9);',
      '  gl_FragColor = vec4(mix(porc, teal, smoothstep(0.2,0.8,vT)), vA); }'].join('\n'),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  var cloud = new THREE.Points(pg, pmat); cloud.frustumCulled = false; cloud.visible = false; scene.add(cloud);

  /* ---------- post: 1-bit Bayer dither + luminance ASCII ---------- */
  var rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true });
  var RAMP = ' .:-=+*o#%@';
  var glyphTex = makeGlyphs();
  function makeGlyphs() {
    var c = d.createElement('canvas'), n = RAMP.length; c.width = n * 32; c.height = 48;
    var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff'; x.font = '500 40px "IBM Plex Mono", ui-monospace, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var k = 0; k < n; k++) x.fillText(RAMP[k], k * 32 + 16, 25);
    var t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
  }
  var postMat = new THREE.ShaderMaterial({
    uniforms: { tScene: { value: rt.texture }, tGlyph: { value: glyphTex }, uRes: { value: new THREE.Vector2(1, 1) }, uDither: { value: 0 }, uAscii: { value: 0 }, uDpr: { value: DPR }, uNG: { value: RAMP.length }, uCell: { value: new THREE.Vector2(8, 12) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: [
      'uniform sampler2D tScene; uniform sampler2D tGlyph; uniform vec2 uRes; uniform float uDither, uAscii, uDpr, uNG; uniform vec2 uCell; varying vec2 vUv;',
      'vec3 toS(vec3 c){ return pow(max(c, vec3(0.0)), vec3(1.0/2.2)); }',
      'float lum(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }',
      'float b2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y*0.75))); }',
      'float b4(vec2 a){ return b2(0.5*a)*0.25 + b2(a); }',
      'float b8(vec2 a){ return b4(0.5*a)*0.25 + b2(a); }',
      'void main(){',
      '  vec2 fc = gl_FragCoord.xy;',
      '  vec3 col = toS(texture2D(tScene, vUv).rgb);',
      '  vec3 bg = vec3(0.016,0.067,0.114); vec3 teal = vec3(0.125,0.718,0.706); vec3 porc = vec3(0.918,0.941,0.957);',
      '  if(uDither > 0.001){',
      '    float cs = 2.0*uDpr; vec2 cell = floor(fc/cs); vec2 cuv = (cell+0.5)*cs/uRes;',
      '    float l = lum(toS(texture2D(tScene, cuv).rgb));',
      '    float lv = smoothstep(0.075, 0.62, l);',
      '    float bit = step(b8(cell) + 0.002, lv);',
      '    vec3 ink = mix(teal, porc, step(0.66, l));',
      '    col = mix(col, mix(bg, ink, bit), uDither);',
      '  }',
      '  if(uAscii > 0.001){',
      '    vec2 cell = floor(fc/uCell); vec2 cuv = (cell+0.5)*uCell/uRes;',
      '    float l = smoothstep(0.072, 0.42, lum(toS(texture2D(tScene, cuv).rgb)));',
      '    float g = floor(min(l, 0.999)*uNG);',
      '    vec2 lc = fract(fc/uCell);',
      '    float a = texture2D(tGlyph, vec2((g + lc.x)/uNG, lc.y)).r;',
      '    vec3 ink = mix(teal*0.9, porc, smoothstep(0.6, 0.95, l));',
      '    col = mix(col, mix(bg, ink, a), uAscii);',
      '  }',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'].join('\n'),
    depthTest: false, depthWrite: false
  });
  var postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); quad.frustumCulled = false; postScene.add(quad);

  /* ---------- overlay: projected tags + leader line ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); lines.appendChild(e); return e; }
  var ticks = [], tags = [];
  for (var t2 = 0; t2 < N; t2++) {
    ticks.push(el('path', { class: 'px-tick', d: 'M0 0' }));
    var tg = d.createElement('span'); tg.className = 'px-tag'; tg.textContent = SV[t2].n; tagsEl.appendChild(tg); tags.push(tg);
  }
  var leader = el('path', { class: 'px-leader', d: 'M0 0' });
  var halo = el('circle', { class: 'px-halo', r: 17, cx: -99, cy: -99 });
  var cross = el('path', { class: 'px-cross', d: 'M0 0' });
  var anchor = el('rect', { class: 'px-anchor', width: 7, height: 7, x: -99, y: -99 });

  /* ---------- geometry of the helix ---------- */
  var spread = 1, baseDist = 10;
  function helix(k, aC, e, rot, out) {
    var ei = clamp((e - 0.2 * k) / 0.8, -0.08, 1.12);
    var a = lerp(aC, -0.35 + k * TAU * 1.22, ei) + rot;
    var r = lerp(1.62, (2.25 + 1.35 * k) * spread, ei);
    var y = lerp((k - 0.5) * 0.5, (k - 0.5) * 3.7, ei);
    return out.set(Math.cos(a) * r, y, Math.sin(a) * r);
  }
  var P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), P3 = new THREE.Vector3(), dir = new THREE.Vector3(), tmp = new THREE.Vector3(), look = new THREE.Vector3();
  function bez(u, out) { var m = 1 - u; return out.set(0, 0, 0).addScaledVector(P0, m * m * m).addScaledVector(P1, 3 * m * m * u).addScaledVector(P2, 3 * m * u * u).addScaledVector(P3, u * u * u); }
  var sphF = new THREE.Spherical();

  function apply(st) {
    var tm = st.time, e = st.expand;
    prism.rotation.y = 0.3 + st.rot * 0.55;
    core.rotation.set(tm * 0.35, tm * 0.5, 0);
    gyroA.rotation.set(1.25 + Math.sin(tm * 0.4) * 0.12, tm * 0.3, 0.32);
    gyroB.rotation.set(1.9 + Math.cos(tm * 0.33) * 0.1, -tm * 0.22, -0.4);
    var eo = c01(e);
    for (var i = 0; i < N; i++) {
      var n = nodes[i], k = i / (N - 1);
      helix(k, i * TAU / N, e, st.rot, n.w);
      n.w.y += Math.sin(tm * 1.25 + i * 0.7) * 0.035 * st.bob;
      n.g.position.copy(n.w);
      dir.set(n.w.x, n.w.y * 0.25, n.w.z).normalize();
      n.g.quaternion.setFromUnitVectors(UP, dir);
      var on = i === st.active;
      var s = on ? 1.3 : 1; n.g.scale.setScalar(s);
      n.band.color.setHex(on ? 0x20b7b4 : 0x4f6170);
      dir.set(n.w.x, 0, n.w.z).normalize();
      P0.set(dir.x * 0.55, clamp(n.w.y, -1.1, 1.1), dir.z * 0.55);
      P3.copy(n.w).addScaledVector(dir, -0.24);
      P1.copy(P0).addScaledVector(dir, 0.75); P1.y += 0.25;
      P2.copy(P3).addScaledVector(dir, -0.55); P2.y += 0.35;
      var arr = n.conduit.geometry.attributes.position;
      for (var j = 0; j <= 32; j++) { bez(j / 32, tmp); arr.setXYZ(j, tmp.x, tmp.y, tmp.z); }
      arr.needsUpdate = true;
      n.cm.opacity = on ? 0.95 : 0.16 + 0.42 * eo;
      n.cm.color.setHex(on ? 0x5fd6d2 : 0x20b7b4);
      bez((tm * 0.42 + i * 0.113) % 1, tmp); n.pulse.position.copy(tmp); n.pulse.visible = e > 0.12;
    }
    var ra = railG.attributes.position;
    for (var r2 = 0; r2 < RAILN; r2++) { var kk = -0.04 + 1.08 * r2 / (RAILN - 1); helix(kk, kk * (N - 1) * TAU / N, e, st.rot, tmp); ra.setXYZ(r2, tmp.x, tmp.y, tmp.z); }
    ra.needsUpdate = true; rail.computeLineDistances(); railM.opacity = 0.55 * smooth(0.25, 0.9, e);
    floor.material.opacity = 0.28 + 0.32 * eo;
    cloud.visible = st.burst > 0.01;
    glassMat.emissiveIntensity = 0.85 * c01(st.wAscii) + 0.9 * c01(st.wDither);
    pmat.uniforms.uTime.value = tm; pmat.uniforms.uBurst.value = clamp(st.burst, 0, 1.2); pmat.uniforms.uSpread.value = spread;
    /* camera: spherical swing between the wide orbit and the focused node */
    var r = baseDist, th = st.parX * 0.3, ph = Math.PI / 2 - 0.2 - st.parY * 0.12;
    look.set(0, 0, 0);
    if (st.focus >= 0 && st.fw > 0.001) {
      var p = nodes[st.focus].w, f = st.fw * st.fw * (3 - 2 * st.fw);
      dir.set(p.x, 0, p.z).normalize();
      tmp.copy(p).addScaledVector(dir, mobile ? 8.5 : 5.2); tmp.y += mobile ? 1.6 : 1.1;
      sphF.setFromVector3(tmp);
      var dth = sphF.theta - th; while (dth > Math.PI) dth -= TAU; while (dth < -Math.PI) dth += TAU;
      r = lerp(r, Math.max(sphF.radius, mobile ? 10.5 : 7), f); th += dth * f; ph = lerp(ph, sphF.phi, f);
      look.lerpVectors(look, tmp.copy(p).multiplyScalar(0.55), f);
    }
    camera.position.setFromSphericalCoords(r, ph, th); camera.lookAt(look);
    camera.updateMatrixWorld();
  }

  function overlay(st) {
    var w = stageBox.w, h = stageBox.h, e = st.expand;
    var tagA = smooth(0.3, 0.7, e) * (1 - st.wAscii * 0.4);
    for (var i = 0; i < N; i++) {
      tmp.copy(nodes[i].w).project(camera);
      var sx = (tmp.x * 0.5 + 0.5) * w, sy = (-tmp.y * 0.5 + 0.5) * h, vis = tmp.z < 1 ? 1 : 0;
      nodes[i].sx = sx; nodes[i].sy = sy;
      var ox = sx >= w * (mobile ? 0.5 : 0.36) ? 16 : -44;
      tags[i].style.transform = 'translate(' + (sx + ox).toFixed(1) + 'px,' + (sy - 22).toFixed(1) + 'px)';
      tags[i].style.opacity = (tagA * vis).toFixed(3);
      tags[i].classList.toggle('on', i === st.active);
      ticks[i].setAttribute('d', 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'L' + (sx + (ox > 0 ? 14 : -14)).toFixed(1) + ' ' + (sy - 12).toFixed(1));
      ticks[i].style.opacity = (tagA * vis * 0.8).toFixed(3);
    }
    var a = nodes[st.active], la = smooth(0.42, 0.8, e);
    var ax, ay, path;
    if (!mobile) { ax = cardBox.x; ay = cardBox.y + 30; path = 'M' + a.sx.toFixed(1) + ' ' + a.sy.toFixed(1) + 'L' + (ax - 40).toFixed(1) + ' ' + ay.toFixed(1) + 'L' + ax.toFixed(1) + ' ' + ay.toFixed(1); }
    else { ax = cardBox.x + 30; ay = cardBox.y; path = 'M' + a.sx.toFixed(1) + ' ' + a.sy.toFixed(1) + 'L' + ax.toFixed(1) + ' ' + (ay - 26).toFixed(1) + 'L' + ax.toFixed(1) + ' ' + ay.toFixed(1); }
    leader.setAttribute('d', path); leader.style.opacity = la.toFixed(3);
    halo.setAttribute('cx', a.sx.toFixed(1)); halo.setAttribute('cy', a.sy.toFixed(1)); halo.style.opacity = la.toFixed(3);
    var cx = a.sx, cy = a.sy;
    cross.setAttribute('d', 'M' + (cx - 26) + ' ' + cy + 'h6M' + (cx + 20) + ' ' + cy + 'h6M' + cx + ' ' + (cy - 26) + 'v6M' + cx + ' ' + (cy + 20) + 'v6');
    cross.style.opacity = la.toFixed(3);
    anchor.setAttribute('x', (ax - 3.5).toFixed(1)); anchor.setAttribute('y', (ay - 3.5).toFixed(1)); anchor.style.opacity = la.toFixed(3);
    lockEl.style.opacity = st.lock.toFixed(3);
    setActive(st.active, false);
    var dom = st.wAscii > 0.5 ? 'ascii' : st.wDither > 0.5 ? 'dither' : (st.uiMode || (e > 0.5 ? 'orbital' : 'glass'));
    if (hud.textContent !== LABEL[dom]) hud.textContent = LABEL[dom];
    modeBtns.forEach(function (b) { var on = b.getAttribute('data-mode') === dom; if ((b.getAttribute('aria-pressed') === 'true') !== on) b.setAttribute('aria-pressed', String(on)); });
  }

  function draw(st) {
    apply(st);
    var fx = st.wDither > 0.002 || st.wAscii > 0.002;
    if (fx) {
      renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null);
      postMat.uniforms.uDither.value = c01(st.wDither); postMat.uniforms.uAscii.value = c01(st.wAscii);
      renderer.render(postScene, postCam);
    } else renderer.render(scene, camera);
    overlay(st);
  }

  function layout() {
    var w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    mobile = w < 880;
    renderer.setPixelRatio(DPR); renderer.setSize(w, h, false);
    var bw = Math.floor(w * DPR), bh = Math.floor(h * DPR);
    rt.setSize(bw, bh); postMat.uniforms.uRes.value.set(bw, bh);
    var cw = (mobile ? 6 : 8) * DPR; postMat.uniforms.uCell.value.set(cw, cw * 1.5);
    camera.aspect = w / h; camera.fov = mobile ? 40 : 34;
    spread = mobile ? 0.8 : 1;
    var tanH = Math.tan(camera.fov * Math.PI / 360);
    if (mobile) { camera.setViewOffset(w, h, 0, h * 0.2, w, h); baseDist = Math.max(3.1 / tanH, 3.25 / (tanH * camera.aspect)); }
    else { camera.setViewOffset(w, h, w * 0.15, 0, w, h); baseDist = Math.max(2.95 / tanH, 4.0 / (tanH * camera.aspect * 0.7)); }
    camera.updateProjectionMatrix();
    lines.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    measureCard();
  }

  /* ---------- scripted 10 s showcase (pure function of t) ---------- */
  var forced = MODES.indexOf(params.get('mode')) >= 0 ? params.get('mode') : null;
  function stateAt(t) {
    t = clamp(t, 0, 10);
    var e1 = t < 1.5 ? 0 : spring(t - 1.5, 0.6, 0.9), e2 = t < 8.2 ? 0 : spring(t - 8.2, 0.85, 1.1);
    var st = {
      time: t, rot: 0.45 + t * 0.1, bob: 1,
      expand: Math.max(-0.05, e1 * (1 - e2)),
      wDither: smooth(4.4, 4.9, t) * (1 - smooth(6.2, 6.6, t)),
      wAscii: smooth(6.2, 6.6, t) * (1 - smooth(8.1, 8.5, t)),
      burst: (t < 4.35 ? 0 : spring(t - 4.35, 0.55, 0.8)) * (1 - smooth(6.1, 6.8, t)),
      focus: 4, fw: smooth(3.0, 3.9, t) * (1 - smooth(5.5, 6.5, t)),
      active: t < 2.9 ? 0 : (t < 6.7 ? 4 : 8),
      parX: Math.sin(t * 0.7) * 0.32, parY: Math.sin(t * 0.5) * 0.2,
      lock: smooth(9.05, 9.45, t), uiMode: null
    };
    if (forced) applyForced(st, forced);
    return st;
  }
  function applyForced(st, m) {
    st.wDither = m === 'dither' ? 1 : 0; st.wAscii = m === 'ascii' ? 1 : 0; st.burst = m === 'dither' ? 1 : 0;
    if (m === 'glass') { st.expand = 0; st.fw = 0; st.lock = 1; }
    else { st.expand = 1; st.lock = 0; }
    if (m === 'orbital') { st.active = st.active || 4; }
    st.uiMode = m;
  }

  /* ---------- interactive state ---------- */
  var I = { t: 0, expand: 0, ev: 0, target: 0, rot: 0.45, rs: 0.12, wD: 0, wA: 0, burst: 0, bv: 0, focus: -1, fw: 0, active: 0, px: 0, py: 0, tx: 0, ty: 0, lock: 1 };
  var mode = forced || 'glass', userScrub = false, scripted = false, visible = true, raf = 0, last = 0, scrollP = 0;
  function istate() {
    return { time: I.t, rot: I.rot, bob: RM ? 0 : 1, expand: I.expand, wDither: I.wD, wAscii: I.wA, burst: I.burst, focus: I.focus, fw: I.fw, active: I.active, parX: I.px, parY: I.py, lock: I.lock, uiMode: mode };
  }
  function targets() {
    return { wD: mode === 'dither' ? 1 : 0, wA: mode === 'ascii' ? 1 : 0, burst: mode === 'dither' ? 1 : 0, fw: I.focus >= 0 ? 1 : 0, rs: I.focus >= 0 ? 0 : (mode === 'orbital' ? 0.05 : 0.12), lock: (mode === 'glass' && I.target < 0.05) ? 1 : 0 };
  }
  function step(dt) {
    var T = targets();
    if (RM) { I.expand = I.target; I.ev = 0; I.wD = T.wD; I.wA = T.wA; I.burst = T.burst; I.fw = T.fw; I.px = 0; I.py = 0; I.lock = T.lock; return; }
    I.t += dt;
    var w = 2 * Math.PI * 1.05, z = 0.6;
    I.ev += (w * w * (I.target - I.expand) - 2 * z * w * I.ev) * dt; I.expand += I.ev * dt;
    var wb = 2 * Math.PI * 0.8, zb = 0.55;
    I.bv += (wb * wb * (T.burst - I.burst) - 2 * zb * wb * I.bv) * dt; I.burst += I.bv * dt;
    var k = 1 - Math.exp(-dt * 6), k2 = 1 - Math.exp(-dt * 2.6), k3 = 1 - Math.exp(-dt * 4);
    I.wD += (T.wD - I.wD) * k; I.wA += (T.wA - I.wA) * k; I.fw += (T.fw - I.fw) * k2; I.lock += (T.lock - I.lock) * k3;
    I.rs += (T.rs - I.rs) * k2; I.rot += I.rs * dt;
    I.px += (I.tx * (1 - I.fw) - I.px) * k3; I.py += (I.ty * (1 - I.fw) - I.py) * k3;
  }
  function settled() {
    var T = targets();
    return Math.abs(I.target - I.expand) < 0.002 && Math.abs(I.ev) < 0.002 && Math.abs(T.burst - I.burst) < 0.002 && Math.abs(I.bv) < 0.002 && Math.abs(T.wD - I.wD) < 0.002 && Math.abs(T.wA - I.wA) < 0.002 && Math.abs(T.fw - I.fw) < 0.002;
  }
  function loop(now) {
    raf = 0; if (scripted) return;
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now;
    step(dt); draw(istate());
    if (visible && !RM) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (scripted) return;
    if (RM) { step(0); draw(istate()); return; }
    if (!raf && visible) { last = 0; raf = requestAnimationFrame(loop); }
  }
  function setScrub(v) { scrub.value = String(Math.round(v * 100)); scrubV.textContent = String(Math.round(v * 100)).padStart(3, '0'); scrub.style.setProperty('--v', Math.round(v * 100) + '%'); }
  function setMode(m) {
    mode = m;
    if (m === 'orbital') { I.target = 1; setScrub(1); }
    if (m === 'glass') { I.focus = -1; I.target = userScrub ? scrub.value / 100 : scrollP; setScrub(I.target); }
    if ((m === 'dither' || m === 'ascii') && I.target < 0.5) { I.target = 1; setScrub(1); }
    modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === m)); });
    hud.textContent = LABEL[m];
    kick();
  }
  function focusNode(i) {
    scripted = false;
    I.focus = i; I.active = i; I.target = 1; setScrub(1); userScrub = true;
    if (mode === 'glass') setMode('orbital'); else kick();
    setActive(i, true);
  }

  modeBtns.forEach(function (b) { b.addEventListener('click', function () { scripted = false; setMode(b.getAttribute('data-mode')); }); });
  scrub.addEventListener('input', function () {
    scripted = false; userScrub = true; var v = scrub.value / 100; I.target = v; scrubV.textContent = String(scrub.value).padStart(3, '0'); scrub.style.setProperty('--v', scrub.value + '%');
    if (v < 0.35) I.focus = -1;
    if (v < 0.5 && mode === 'orbital') { mode = 'glass'; modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === 'glass')); }); hud.textContent = LABEL.glass; }
    kick();
  });
  SV.forEach(function (s, i) { s.btn.addEventListener('click', function () { focusNode(i); }); });

  var ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function hit(ev) {
    var r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    var h = ray.intersectObjects(pick, false);
    return h.length ? h[0].object.userData.i : -1;
  }
  var down = null;
  canvas.addEventListener('pointerdown', function (ev) { down = { x: ev.clientX, y: ev.clientY }; });
  canvas.addEventListener('pointerup', function (ev) {
    if (!down || Math.abs(ev.clientX - down.x) + Math.abs(ev.clientY - down.y) > 8) { down = null; return; }
    down = null; var i = hit(ev);
    if (i >= 0) focusNode(i); else if (I.focus >= 0) { I.focus = -1; kick(); }
  });
  stage.addEventListener('pointermove', function (ev) {
    if (ev.pointerType !== 'mouse') return;
    var r = stage.getBoundingClientRect();
    I.tx = ((ev.clientX - r.left) / r.width - 0.5) * 2; I.ty = ((ev.clientY - r.top) / r.height - 0.5) * 2;
    if (!scripted) canvas.style.cursor = hit(ev) >= 0 ? 'pointer' : '';
    kick();
  });
  stage.addEventListener('pointerleave', function () { I.tx = 0; I.ty = 0; kick(); });

  function onScroll() {
    var r = stage.getBoundingClientRect(), vh = window.innerHeight || 800;
    scrollP = c01((vh * 0.78 - r.top) / (vh * 0.72));
    if (!userScrub && mode === 'glass' && !scripted) { var v = Math.round(scrollP * 20) / 20; if (Math.abs(v - I.target) > 0.001) { I.target = v; setScrub(v); kick(); } }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: '120px' }).observe(stage);
  if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); if (scripted) draw(lastScripted); else { step(0); draw(istate()); } }).observe(stage);
  mq.addEventListener && mq.addEventListener('change', function (e) { RM = e.matches; kick(); });

  var lastScripted = null;
  if (typeof window.renderAt === 'function' && !window.renderAt.__px) window.renderReelAt = window.renderAt;
  window.renderAt = function (t) { scripted = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } lastScripted = stateAt(Number(t) || 0); draw(lastScripted); setScrub(c01(lastScripted.expand)); };
  window.renderAt.__px = true;

  layout();
  var fontP = (d.fonts && d.fonts.load) ? d.fonts.load('500 40px "IBM Plex Mono"').catch(function () {}) : Promise.resolve();
  Promise.race([fontP, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
    glyphTex.dispose(); glyphTex = makeGlyphs(); postMat.uniforms.tGlyph.value = glyphTex;
    start();
  });
  function start() {
    if (params.has('t')) { window.renderAt(parseFloat(params.get('t'))); }
    else {
      if (forced) { setMode(forced); if (RM) { step(0); } else { I.expand = I.target; I.wD = targets().wD; I.wA = targets().wA; I.burst = targets().burst; } }
      onScroll(); step(0); draw(istate()); kick();
    }
    window.__pxReady = true;
    stage.classList.add('is-ready');
  }
}

if (stage) boot();
