// Toàn bộ cảnh 3D của trang: hộp quà, bánh kem, đèn trời, trái tim ảnh, pháo hoa.
// trang.js gọi start(...) rồi điều khiển bằng các hàm trả về ở cuối file.
import * as T from './three.module.min.js';

const { sin, cos, PI, min, max, floor, abs, sqrt, random } = Math;
const raw = h => new T.Color().setStyle(h, T.LinearSRGBColorSpace);
const rnd = (a, b) => a + random() * (b - a);
const clamp = (v, a, b) => min(b, max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const out = t => 1 - (1 - t) ** 3;
const back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const V = (x, y, z) => new T.Vector3(x, y, z);

// Màu nền từng cảnh: [giữa, mép, tâm sáng theo chiều dọc]
const LOOK = {
  's-date':   { size: [3.5, 3.7], cy: .35, pitch: .3, yaw: -.55, bg: ['#7a1846', '#1d0613', .62] },
  's-cake':   { size: [6.1, 6], cy: 1.72, pitch: .27, yaw: 0, bg: ['#4b1030', '#0d0208', .5] },
  's-dark':   { size: [7, 4.6], cy: 0, pitch: 0, yaw: 0, bg: ['#2b0719', '#050103', .5] },
  's-tags':   { size: [9, 9], cy: 1.6, pitch: .04, yaw: 0, bg: ['#61204f', '#0e0716', .34] },
  's-heart':  { size: [8.3, 8], cy: -.6, pitch: .05, yaw: 0, bg: ['#8a1c4d', '#1f0614', .55] },
  's-reel':   { size: [9, 7], cy: 0, pitch: 0, yaw: 0, bg: ['#5d1746', '#16050f', .5] },
  's-letter': { size: [9, 9], cy: 0, pitch: 0, yaw: 0, bg: ['#7d1b3c', '#1f0510', .5] },
  's-star':   { size: [8.6, 4.6], cy: 0, pitch: 0, yaw: 0, bg: ['#4b1450', '#07020f', .85] },
  'choi':     { size: [8.3, 8], cy: -.55, pitch: .05, yaw: 0, bg: ['#8a1c4d', '#1f0614', .5], at: 's-heart' }
};
const ORDER = ['s-date', 's-cake', 's-dark', 's-tags', 's-heart', 's-reel', 's-letter', 's-star'];
const GAP = 90;

export async function start({ canvas, calm, atlas, names, rectOf, beat, onGift, onCandle, onPhoto, onLost }) {
  const small = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  let dpr = min(devicePixelRatio || 1, small ? 1.8 : 2);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 260);
  scene.add(cam);

  // ---------- ánh sáng và phản chiếu ----------
  {
    const e = new T.Scene(), pm = new T.PMREMGenerator(r); e.background = new T.Color('#3a0f26');
    for (const [x, y, z, w, h, c] of [[0, 9, 0, 9, 9, [9, 8, 7]], [-9, 2, 3, 5, 7, [6, 2, 3.4]], [9, 1, 2, 5, 7, [6, 4.4, 2.2]], [0, 0, 10, 7, 4, [2.6, 2, 2.2]]]) {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: 2 }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
    }
    scene.environment = pm.fromScene(e, .04).texture; pm.dispose();
  }
  scene.environmentIntensity = .55;
  const hemi = new T.HemisphereLight('#ffe3ea', '#50122f', .9), rig = new T.Group();
  const key = new T.DirectionalLight('#fff0e0', 2.1); key.position.set(-3.5, 7, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 5, bottom: -4, near: 1, far: 18 });
  const rim = new T.DirectionalLight('#ff7fae', 1.6); rim.position.set(4, 3, -5);
  rig.add(key, key.target, rim, rim.target); scene.add(hemi, rig);

  // ---------- nền chuyển màu ----------
  const bgU = { a: { value: raw('#7a1846') }, b: { value: raw('#1d0613') }, c: { value: .62 }, k: { value: 1 }, asp: { value: 1 } };
  const bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: bgU, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `varying vec2 v;uniform vec3 a,b;uniform float c,k,asp;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 p=(v-vec2(.5,1.-c))*vec2(min(asp,1.25),1.);float d=smoothstep(0.,.78,length(p));
      gl_FragColor=vec4(mix(a,b,d)*k+(h(gl_FragCoord.xy)-.5)/170.,1.);}`
  }));
  bg.frustumCulled = false; bg.renderOrder = -99; scene.add(bg);

  // ---------- texture vẽ bằng canvas ----------
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
  const glowT = tex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w) });
  const flameT = tex(96, 192, g => {
    const f = (x, k, top, bot, stops) => { const q = g.createLinearGradient(0, top, 0, bot); stops.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.filter = `blur(${k}px)`; g.beginPath(); g.moveTo(48, top); g.bezierCurveTo(48 + x * 1.1, top + (bot - top) * .45, 48 + x * 1.25, bot, 48, bot); g.bezierCurveTo(48 - x * 1.25, bot, 48 - x * 1.1, top + (bot - top) * .45, 48, top); g.fill() };
    f(30, 5, 14, 182, [[0, 'rgba(255,120,20,.1)'], [.45, '#ff8a1e'], [1, '#ff5a1a']]);
    f(20, 3, 56, 176, [[0, '#ffb52e'], [.6, '#fff0b0'], [1, '#ffd36a']]);
    f(11, 2, 104, 172, [[0, '#fffbe6'], [1, '#ffffff']]);
  });
  const sprite = (map, color, x, y) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.scale.set(x, y, 1); return s };

  // ---------- hình khối dùng chung ----------
  const std = (color, o) => new T.MeshStandardMaterial({ color, roughness: .5, ...o });
  const gold = std('#ffcf5c', { metalness: 1, roughness: .22, envMapIntensity: 1.9 });
  const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; return o };
  const rbox = (w, h, d, q = .08) => { const s = new T.Shape(), a = w / 2 - q, b = d / 2 - q; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); const g = new T.ExtrudeGeometry(s, { depth: h - 2 * q, bevelSize: q, bevelThickness: q, bevelSegments: 4 }); g.rotateX(-PI / 2); g.translate(0, q, 0); return g };
  const lathe = (p, n = 72) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), n);
  const tier = (R, h, q) => { const p = [[0, 0], [R, 0]]; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; p.push([R - q + q * cos(a), h - q + q * sin(a)]) } p.push([0, h]); return lathe(p) };
  const inst = (g, m, list, sh = true) => { const o = new T.InstancedMesh(g, m, list.length), d = new T.Object3D(); list.forEach((q, i) => { d.position.set(...q.p); d.rotation.set(...(q.r || [0, 0, 0])); const s = q.s ?? 1; typeof s == 'number' ? d.scale.setScalar(s) : d.scale.set(...s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (q.c) o.setColorAt(i, new T.Color(q.c)) }); o.castShadow = o.receiveShadow = sh; o.frustumCulled = false; return o };
  const heartShape = s => { const h = new T.Shape(); h.moveTo(0, -.9 * s); h.bezierCurveTo(-.5 * s, -.45 * s, -1.05 * s, -.05 * s, -1 * s, .42 * s); h.bezierCurveTo(-.95 * s, .95 * s, -.25 * s, 1 * s, 0, .5 * s); h.bezierCurveTo(.25 * s, 1 * s, .95 * s, .95 * s, 1 * s, .42 * s); h.bezierCurveTo(1.05 * s, -.05 * s, .5 * s, -.45 * s, 0, -.9 * s); return h };
  const heartGeo = new T.ExtrudeGeometry(heartShape(.5), { depth: .14, bevelSize: .1, bevelThickness: .12, bevelSegments: 5, curveSegments: 18 }); heartGeo.center();

  const G = {}; ORDER.forEach((id, i) => { const g = new T.Group(); g.position.set(0, 0, -GAP * i); g.visible = false; scene.add(g); G[id] = g });
  const stageOf = id => LOOK[id].at || id;

  // ---------- hoạt cảnh nhỏ ----------
  let tw = []; const anim = (d, f, o = {}) => new Promise(ok => tw.push({ t: -(o.delay || 0), d: calm ? .01 : d, f, e: o.ease || ease, ok, tag: o.tag }));
  const kill = tag => { tw = tw.filter(t => t.tag != tag) };

  // ---------- sao và cánh hoa bay quanh máy quay ----------
  const N = small ? 900 : 1600, sp = new Float32Array(N * 3), ss = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = rnd(0, 7), q = rnd(5, 46); sp.set([cos(a) * q, sin(a) * q * .8, rnd(0, 130)], i * 3); ss[i] = random() }
  const starU = { z: { value: 0 }, t: { value: 0 }, w: { value: 0 }, h: { value: 700 }, k: { value: 1 } };
  const stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sp, 3)).setAttribute('s', new T.BufferAttribute(ss, 1)), new T.ShaderMaterial({
    uniforms: starU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float s;uniform float z,t,w,h;varying float o;varying float q;void main(){vec3 p=position;p.z=z+6.-mod(p.z+z,130.);
      vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;q=s;o=(.35+.65*sin(t*(.6+s*2.)+s*90.)*.5+.3)*smoothstep(-125.,-85.,m.z)*smoothstep(-1.,-9.,m.z);
      gl_PointSize=clamp((.05+s*s*.16)*(1.+w*2.2)*h/-m.z,1.,26.);}`,
    fragmentShader: `uniform float k;varying float o,q;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(mix(vec3(1.,.72,.82),vec3(1.,.93,.8),q),a*a*o*k);}`
  })); stars.frustumCulled = false; scene.add(stars);

  const PET = calm ? 0 : small ? 26 : 44, petS = new T.Shape(); petS.moveTo(0, -.5); petS.bezierCurveTo(.55, -.25, .5, .35, .12, .5); petS.lineTo(0, .4); petS.lineTo(-.12, .5); petS.bezierCurveTo(-.5, .35, -.55, -.25, 0, -.5);
  const petG = new T.ShapeGeometry(petS, 8); { const p = petG.attributes.position; for (let i = 0; i < p.count; i++)p.setZ(i, (p.getX(i) ** 2) * .9 + p.getY(i) ** 2 * .25); petG.computeVertexNormals() }
  const petals = new T.InstancedMesh(petG, new T.MeshStandardMaterial({ color: '#ff9dba', side: 2, roughness: .7, emissive: '#7a1f43', emissiveIntensity: .5 }), max(PET, 1)); petals.frustumCulled = false; petals.count = PET; cam.add(petals);
  const pet = [...Array(PET)].map(() => ({ x: rnd(-5, 5), y: rnd(-5, 5), z: rnd(-15, -6), v: rnd(.35, .9), a: rnd(0, 6), b: rnd(.5, 1.6), s: rnd(.12, .27) }));

  // ---------- cảnh 1: hộp quà ----------
  const gift = new T.Group(), lid = new T.Group(); G['s-date'].add(gift);
  const wrapT = tex(256, 256, (g, w) => { g.fillStyle = '#d81f4b'; g.fillRect(0, 0, w, w); g.fillStyle = '#e8486d'; for (let y = 0; y < 4; y++)for (let x = 0; x < 4; x++) { const X = x * 64 + 32, Y = y * 64 + 32; g.beginPath(); g.moveTo(X, Y + 13); g.bezierCurveTo(X - 20, Y - 2, X - 10, Y - 17, X, Y - 6); g.bezierCurveTo(X + 10, Y - 17, X + 20, Y - 2, X, Y + 13); g.fill() } });
  wrapT.wrapS = wrapT.wrapT = T.RepeatWrapping; wrapT.repeat.set(.55, .55);
  const wrap = std('#ffffff', { map: wrapT, roughness: .32, envMapIntensity: 1.2 }), satin = std('#ffdf8a', { roughness: .28, metalness: .35, envMapIntensity: 1.5 });
  gift.add(mesh(rbox(2.1, 1.65, 2.1), wrap, 0, -1.1));
  gift.add(mesh(rbox(.36, 1.66, 2.14, .03), satin, 0, -1.1), mesh(rbox(2.14, 1.66, .36, .03), satin, 0, -1.1));
  lid.add(mesh(rbox(2.34, .5, 2.34), wrap), mesh(rbox(.38, .52, 2.38, .03), satin), mesh(rbox(2.38, .52, .38, .03), satin));
  { // nơ
    const loop = new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, 0), V(.35, .42, .06), V(.88, .5, 0), V(.98, .14, -.05), V(.5, -.02, 0)], true), 48, .1, 10, true); loop.scale(1, 1, 2.1);
    for (const [a, s] of [[.25, 1], [PI + .25, 1], [PI / 2 + .25, .82], [-PI / 2 + .25, .82]]) { const m = mesh(loop, satin, 0, .55); m.rotation.y = a; m.scale.setScalar(s); lid.add(m) }
    const k = mesh(new T.SphereGeometry(.2, 24, 16), satin, 0, .66); k.scale.y = .8; lid.add(k);
  }
  lid.position.y = .52; gift.add(lid);
  const beam = mesh(new T.CylinderGeometry(1.9, .85, 5, 40, 1, true), new T.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(1.,.86,.55,(1.-v.y)*(1.-v.y)*k*.55);}' }), 0, 2.9, 0, false); gift.add(beam);
  const giftGlow = sprite(glowT, '#ffd47a', 5, 5); giftGlow.position.y = .6; giftGlow.material.opacity = 0; gift.add(giftGlow);
  const floorT = tex(256, 256, (g, w) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#aaa'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, w) }); floorT.colorSpace = T.NoColorSpace;
  const ground = (y, R, c) => { const m = mesh(new T.CircleGeometry(R, 64), std(c, { alphaMap: floorT, transparent: true, roughness: .95, envMapIntensity: .25 }), 0, y, 0); m.rotation.x = -PI / 2; m.castShadow = false; return m };
  G['s-date'].add(ground(-1.12, 5, '#7a1840'));
  const resetGift = () => { kill('gift'); lid.position.set(0, .52, 0); lid.rotation.set(0, 0, 0); lid.visible = true; beam.material.uniforms.k.value = 0; giftGlow.material.opacity = 0; gift.scale.setScalar(1); r.shadowMap.needsUpdate = true };

  // ---------- cảnh 2: bánh kem ----------
  const cake = new T.Group(); G['s-cake'].add(cake);
  const cream = std('#fff3e8', { roughness: .6, emissive: '#8a4450', emissiveIntensity: .22 }), pink = std('#ff86a9', { roughness: .26, envMapIntensity: 1.1 }), icing = std('#ff86a9', { roughness: .24, envMapIntensity: 1.1, side: 2 });
  cake.add(ground(-.27, 6.5, '#8f2049'));
  cake.add(mesh(lathe([[0, 0], [1.1, 0], [1.2, .05], [.5, .12], [.5, .2], [2.6, .22], [2.72, .3], [2.6, .28], [0, .26]]), std('#fff', { roughness: .16, envMapIntensity: 1.4 }), 0, -.27), mesh(new T.TorusGeometry(2.7, .035, 10, 90).rotateX(PI / 2), gold, 0, .02));
  const cakeTier = (R, h, y, n) => {
    cake.add(mesh(tier(R, h, .12), cream, 0, y), mesh(tier(R + .05, .2, .1), pink, 0, y + h - .11));
    // kem chảy: một vành mỏng, mép dưới lượn thành từng giọt dài ngắn khác nhau
    const L = [.5, .24, .68, .34, .56, .2, .42, .74, .3], S = small ? 480 : 720, K = 12, top = y + h - .02, p = [], ix = [];
    for (let i = 0; i <= S; i++) {
      const u = i / S * n, j = floor(u) % n, q = (u - floor(u) - .5) / .44, a = i / S * PI * 2, big = L[j % 9] * h * .8, len = .15 + (abs(q) < 1 ? big * (1 - abs(q) ** 3.2) ** .5 : 0);
      for (let k = 0; k <= K; k++) { const v = k / K, z = R + .004 + .085 * sqrt(max(0, 1 - v ** 5)) + .03 * Math.exp(-(((v - .78) / .16) ** 2)) * min(1, len * 2); p.push(cos(a) * z, top - v * len, sin(a) * z) }
      if (i < S) for (let k = 0; k < K; k++) { const b = i * (K + 1) + k, c = b + K + 1; ix.push(b, c, b + 1, c, c + 1, b + 1) }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); cake.add(mesh(g, icing));
  };
  cakeTier(2.15, 1.15, 0, 27); cakeTier(1.38, 1.05, 1.15, 18);
  { // kem bóp hình sao
    const g = new T.ConeGeometry(.2, .3, 40, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), q = sqrt(x * x + z * z) * (1 + .2 * cos(6 * (a + y * 5))) * (y < -.1 ? .92 : 1.08); p.setXYZ(i, cos(a) * q, y, sin(a) * q) } g.computeVertexNormals();
    const ring = (n, R, y, s, c) => [...Array(n)].map((_, i) => { const a = (i + .5) / n * PI * 2; return { p: [cos(a) * R, y, sin(a) * R], s, r: [0, i, 0], c: c[i % c.length] } });
    cake.add(inst(g, std('#fff', { roughness: .45 }), [...ring(34, 2.28, .1, 1, ['#fff3e8', '#ffc4d3']), ...ring(22, 1.5, 1.32, .85, ['#fff3e8']), ...ring(20, 1.2, 2.36, .8, ['#fff3e8', '#ffb0c6'])]));
    const nn = 70; cake.add(inst(new T.SphereGeometry(.036, 10, 8), gold, [...Array(nn)].map((_, i) => { const a = rnd(0, 6.28), y = rnd(.25, .72); return { p: [cos(a) * 2.16, y, sin(a) * 2.16], s: rnd(.6, 1.2) } }), false));
  }
  { // dâu tây
    const g = new T.SphereGeometry(.25, 28, 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .25, k = y > 0 ? 1.06 - .12 * y * y : 1 - .42 * y * y; p.setXYZ(i, p.getX(i) * k, y * (y < 0 ? .33 : .22), p.getZ(i) * k) } g.computeVertexNormals();
    const t = tex(256, 256, (c, w) => { const q = c.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#ff5a66'); q.addColorStop(.3, '#e3122f'); q.addColorStop(1, '#b80a2b'); c.fillStyle = q; c.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++)for (let x = 0; x < 12; x++) { c.fillStyle = '#ffd36b'; c.beginPath(); c.ellipse(x * 21.3 + (y % 2) * 10, 46 + y * 25, 2.6, 5, 0, 0, 7); c.fill() } });
    const leaf = new T.ConeGeometry(.07, .24, 5); leaf.scale(1, 1, .35); leaf.translate(0, .12, 0);
    const at = [], lv = []; const put = (a, R, y, tilt, s) => { at.push({ p: [cos(a) * R, y, sin(a) * R], r: [sin(a) * tilt, a * 2, -cos(a) * tilt], s }) };
    for (let i = 0; i < 9; i++)put(i / 9 * PI * 2 + .2, 1.83, 1.45, .25, 1);
    const b = inst(g, new T.MeshStandardMaterial({ map: t, roughness: .22, envMapIntensity: 1.3 }), at); cake.add(b);
    const M = new T.Matrix4(), o = new T.Object3D(), q = []; at.forEach((_, i) => { b.getMatrixAt(i, M); for (let k = 0; k < 6; k++) { o.position.set(0, .2, 0); o.rotation.set(0, 0, 0); o.rotateY(k / 6 * PI * 2); o.rotateZ(1.25); o.updateMatrix(); q.push(M.clone().multiply(o.matrix)) } });
    const l = new T.InstancedMesh(leaf, std('#4fa53d', { roughness: .5 }), q.length); q.forEach((m, i) => l.setMatrixAt(i, m)); l.castShadow = true; cake.add(l);
  }
  { // số 18 bằng vàng
    const n = new T.Group(), cap = (l, x, y, z) => { const m = mesh(new T.CapsuleGeometry(.085, l, 8, 18), gold, x, y); m.rotation.z = z; return m };
    n.add(cap(.86, -.34, .55, 0), cap(.2, -.44, .9, -.85), mesh(new T.TorusGeometry(.2, .085, 16, 40), gold, .24, .8), mesh(new T.TorusGeometry(.26, .085, 16, 44), gold, .24, .34));
    for (const x of [-.34, .24]) { const s = mesh(new T.CylinderGeometry(.02, .02, .5), gold, x, -.1); n.add(s) } n.position.y = 2.72; n.scale.setScalar(.95); cake.add(n); cake.topper = n;
  }
  const candleT = tex(64, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8436c'; g.lineWidth = 13; for (let y = -64; y < 200; y += 32) { g.beginPath(); g.moveTo(-8, y + 34); g.lineTo(72, y - 6); g.stroke() } }); candleT.wrapS = candleT.wrapT = T.RepeatWrapping; candleT.repeat.set(1, 1.5);
  const cMat = std('#fff', { map: candleT, roughness: .4 }), wick = std('#3a1420', { roughness: 1 });
  const candles = [-1.02, -.6, 0, .6, 1.02].map((x, i) => {
    const z = [.05, .72, .98, .72, .05][i], g = new T.Group(); g.position.set(x, 2.2, z);
    g.add(mesh(new T.CylinderGeometry(.062, .062, .86, 20), cMat, 0, .43), mesh(new T.CylinderGeometry(.01, .012, .1, 6), wick, 0, .9));
    const f = sprite(flameT, '#ffffff', .2, .4), h = sprite(glowT, '#ff9a3c', 1.5, 1.5); f.center.set(.5, .06); f.position.y = h.position.y = .93; h.position.y = 1.08; h.material.opacity = .55; g.add(f, h); cake.add(g);
    return { g, f, h, on: true, k: 1, s: rnd(0, 9) };
  });
  const fire = new T.PointLight('#ffae5e', 14, 14, 1.7); fire.position.set(0, 3.6, 1.1); cake.add(fire);
  const smoke = [...Array(calm ? 0 : 40)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: '#d9c3cc', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; cake.add(s); return { s, t: 9 } }); let smk = 0;
  const balloons = [];
  { const g = lathe([[0, -.62], [.05, -.6], [.2, -.5], [.4, -.22], [.5, .1], [.46, .36], [.3, .54], [.12, .61], [0, .62]].reduce((c, p, i, a) => i ? c : new T.SplineCurve(a.map(q => new T.Vector2(...q))).getPoints(40).map(q => [max(0, q.x), q.y]), 0), 40), kn = new T.ConeGeometry(.06, .09, 12);
    [['#ff6f96', -2.75, 2.9, -1.6], ['#ffd66e', -2.15, 3.95, -2.5], ['#e02650', -3.4, 4.2, -2.2], ['#fff0e4', 2.8, 3.1, -1.7], ['#ff8fae', 2.1, 4.15, -2.6], ['#c9184a', 3.35, 4.35, -2]].forEach(([c, x, y, z], i) => {
      const b = new T.Group(), m = std(c, { roughness: .14, envMapIntensity: 1.5 }), line = new T.Line(new T.BufferGeometry().setFromPoints([...Array(14)].map((_, j) => V(sin(j * .55 + i) * .05 * j / 6, -.68 - j * .24, 0))), new T.LineBasicMaterial({ color: '#ffd9c8', transparent: true, opacity: .5 }));
      b.add(mesh(g, m, 0, 0, 0, false), mesh(kn, m, 0, -.65, 0, false), line); b.position.set(x, y, z); b.scale.setScalar(1.12); G['s-cake'].add(b); balloons.push({ b, y, x, s: i * 1.7 }) }) }

  // ---------- cảnh 4: đèn trời trên mặt nước ----------
  const LN = small ? 26 : 42, lamps = [...Array(LN)].map((_, i) => ({ x: (random() < .5 ? -1 : 1) * rnd(small ? 1.7 : 3.4, 10), z: rnd(-20, -1), y: rnd(-1.4, 10), v: rnd(.1, .26), s: rnd(.55, 1.05), a: rnd(0, 6) }));
  const lampT = tex(64, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#c2372e'); q.addColorStop(.45, '#ff8638'); q.addColorStop(.85, '#ffe08a'); q.addColorStop(1, '#fff6cf'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,30,20,.28)'; for (let x = 0; x < 64; x += 16)g.fillRect(x, 0, 1.5, h) });
  const lampG = lathe([[.26, -.42], [.3, -.36], [.4, .05], [.39, .3], [.26, .44], [0, .47]], 20), lampM = new T.MeshBasicMaterial({ map: lampT, side: 2 });
  const lampI = new T.InstancedMesh(lampG, lampM, LN), lampR = new T.InstancedMesh(lampG, new T.MeshBasicMaterial({ map: lampT, transparent: true, opacity: .2, side: 2, depthWrite: false }), LN);
  const lampGlow = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(LN * 6), 3)), new T.PointsMaterial({ map: glowT, color: '#ff9240', size: 2.8, transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false }));
  const water = mesh(new T.PlaneGeometry(90, 60), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 p;uniform float t;void main(){float w=sin(p.x*2.6+sin(p.z*3.+t)*1.3+t*.7)*sin(p.z*7.-t*1.4);gl_FragColor=vec4(mix(vec3(.06,.02,.08),vec3(.95,.5,.3),smoothstep(.72,1.,w)*.5),.55);}' }), 0, -2, -18, false); water.rotation.x = -PI / 2;
  lampI.frustumCulled = lampR.frustumCulled = lampGlow.frustumCulled = false; G['s-tags'].add(lampI, lampR, lampGlow, water);
  const wishLamps = [];

  // ---------- cảnh 5: ảnh xếp trái tim / quả cầu / xoắn ốc ----------
  const at = await new Promise(ok => new T.TextureLoader().load(atlas, ok, 0, () => ok(null))); if (at) { at.colorSpace = T.SRGBColorSpace; at.anisotropy = 8 }
  const cells = []; '011011011111111111111011111000111000001000'.split('').forEach((c, i) => c == '1' && cells.push([i % 7 - 3, 2.4 - floor(i / 7)])); const PN = cells.length * 2;
  const pic = [...Array(PN)].map((_, i) => (i % cells.length * 7 + (i >= cells.length ? 3 : 0)) % 20), picG = new T.PlaneGeometry(1, 1, 1, 1);
  picG.setAttribute('ofs', new T.InstancedBufferAttribute(new Float32Array(pic.flatMap(n => [n % 5 / 5, 1 - (floor(n / 5) + 1) / 4])), 2));
  const picM = new T.MeshBasicMaterial({ map: at, side: 2, toneMapped: false, transparent: false });
  picM.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 ofs;varying vec2 q0;').replace('#include <uv_vertex>', '#include <uv_vertex>\nq0=uv;vMapUv=(uv*.96+.02)*vec2(.2,.25)+ofs;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 q0;').replace('#include <map_fragment>', `vec2 e=abs(q0-.5);vec2 cq=max(e-.42,0.);if(length(cq)>.08)discard;
      #include <map_fragment>
      if(max(e.x,e.y)>.462)diffuseColor.rgb=vec3(1.,.95,.92);if(!gl_FrontFacing)diffuseColor.rgb*=.3;`);
  };
  const photos = new T.InstancedMesh(picG, picM, PN); photos.frustumCulled = false; const album = new T.Group(); album.add(photos); G['s-heart'].add(album);
  const lay = { heart: [], sphere: [], helix: [], far: [] }, ob = new T.Object3D();
  const pose = (p, n, s) => { ob.position.copy(p); ob.up.set(0, 1, 0); ob.lookAt(p.clone().add(n)); return { p: p.clone(), q: ob.quaternion.clone(), s } };
  for (let i = 0; i < PN; i++) {
    const [cx, cy] = cells[i % cells.length], f = i < cells.length ? 1 : -1, z = .25 + 1.05 * sqrt(max(0, 1 - cx * cx / 13 - cy * cy / 11));
    lay.heart.push(pose(V(cx * .97 * f, cy * .97, z * f), V(cx * .13 * f, cy * .09, f), .92));
    const y = 1 - (i + .5) / PN * 2, a = i * 2.39996, q = sqrt(1 - y * y), d = V(cos(a) * q, y, sin(a) * q); lay.sphere.push(pose(d.clone().multiplyScalar(2.9), d.clone().setY(d.y * .7), .84));
    const h = i / PN, b = h * PI * 2 * 3.1; lay.helix.push(pose(V(cos(b) * 2.7, 3 - h * 6, sin(b) * 2.7), V(cos(b), 0, sin(b)), .92));
    const w = V(rnd(-1, 1), rnd(-1, 1), rnd(-.6, 1)).normalize().multiplyScalar(rnd(9, 17)); lay.far.push(pose(w, V(rnd(-1, 1), rnd(-1, 1), 1), .1));
  }
  const cur = lay.far.map(o => ({ p: o.p.clone(), q: o.q.clone(), s: o.s }));
  const arrange = (name, d = 1.5) => { kill('pic'); const from = cur.map(o => ({ p: o.p.clone(), q: o.q.clone(), s: o.s })), to = lay[name]; anim(d, t => { for (let i = 0; i < PN; i++) { const k = ease(clamp(t * 1.7 - (i * 7 % PN) / PN * .7, 0, 1)); cur[i].p.lerpVectors(from[i].p, to[i].p, k); cur[i].p.multiplyScalar(1 + .22 * sin(k * PI)); cur[i].q.slerpQuaternions(from[i].q, to[i].q, k); cur[i].s = from[i].s + (to[i].s - from[i].s) * k } }, { tag: 'pic', ease: t => t }) };
  const heartGlow = sprite(glowT, '#ff5a8c', 13, 13); heartGlow.material.opacity = .3; heartGlow.position.z = -2; G['s-heart'].add(heartGlow);

  // ---------- cảnh 6, 7: tim bay lơ lửng ----------
  const floats = [];
  for (const [id, n] of [['s-reel', 10], ['s-letter', 16], ['s-heart', 12]]) for (let i = 0; i < n; i++) {
    const m = mesh(heartGeo, std(['#ff4d7d', '#d41c46', '#ff9dba', '#ffd57a'][i % 4], { roughness: .2, envMapIntensity: 1.6 }), 0, 0, 0, false), side = i % 2 ? 1 : -1;
    m.position.set(side * rnd(2.6, 7), rnd(-4.5, 4.5), rnd(-5, 0)); m.scale.setScalar(rnd(.35, .95)); G[id].add(m); floats.push({ m, id, y: m.position.y, s: rnd(0, 9), v: rnd(.2, .6) });
  }

  // ---------- hạt sáng biết xếp chữ ----------
  const MN = small ? 4200 : 7500, mA = new Float32Array(MN * 3), mB = new Float32Array(MN * 3), mS = new Float32Array(MN), mC = new Float32Array(MN * 3);
  const pal = ['#ffd75e', '#ff7fa6', '#fff3ec', '#ff4d7d', '#ffb27a'].map(raw); for (let i = 0; i < MN; i++) { mS[i] = random(); pal[floor(random() * 5)].toArray(mC, i * 3) }
  const mG = new T.BufferGeometry(); mG.setAttribute('position', new T.BufferAttribute(mA, 3)); mG.setAttribute('b', new T.BufferAttribute(mB, 3)); mG.setAttribute('s', new T.BufferAttribute(mS, 1)); mG.setAttribute('c', new T.BufferAttribute(mC, 3));
  const mU = { m: { value: 1 }, t: { value: 0 }, h: { value: 700 }, k: { value: 0 }, z: { value: .07 }, w: { value: 0 } };
  const magic = new T.Points(mG, new T.ShaderMaterial({
    uniforms: mU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 b,c;attribute float s;uniform float m,t,h,z,w;varying vec3 vc;varying float o;void main(){float k=clamp(m*1.6-s*.6,0.,1.);k=k*k*(3.-2.*k);
      vec3 p=mix(position,b,k)+sin(k*3.1416)*vec3(sin(s*40.),cos(s*57.),sin(s*91.))*1.5;p+=(.022+w)*vec3(sin(t*1.3+s*60.),cos(t*1.1+s*80.),sin(t+s*50.));
      vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;vc=c;o=.6+.4*sin(t*(1.5+s*3.)+s*70.);gl_PointSize=clamp(z*(.55+fract(s*13.)*.9)*h/-q.z,1.4,22.);}`,
    fragmentShader: 'uniform float k;varying vec3 vc;varying float o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d);gl_FragColor=vec4(vc+.35*smoothstep(.2,0.,d),a*o*k);}'
  })); magic.frustumCulled = false; scene.add(magic);
  const shapes = {
    galaxy() { const o = new Float32Array(MN * 3); for (let i = 0; i < MN; i++) { const q = random() ** .7 * 6.5, a = q * 1.1 + (i % 3) * 2.094 + rnd(-.3, .3), h = rnd(-.25, .25) * (1.5 - q / 6.5); o.set([cos(a) * q, sin(a) * q * .5 + h * 2, sin(a) * q * .85], i * 3) } return o },
    heart() { const o = new Float32Array(MN * 3); for (let i = 0; i < MN; i++) { const t = rnd(0, 6.283), k = 1.02 + abs(rnd(-1, 1) * rnd(0, 1)) * .16, z = rnd(-.35, .35); o.set([16 * sin(t) ** 3 * .245 * k, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * .25 * k + .1, z], i * 3) } return o },
    ring() { const o = new Float32Array(MN * 3); for (let i = 0; i < MN; i++) { const a = rnd(0, 6.283), q = 3.55 + random() ** 2 * 1.05; o.set([cos(a) * q, sin(a) * q * .3 + rnd(-.05, .05), sin(a) * q], i * 3) } return o },
    coil() { const o = new Float32Array(MN * 3); for (let i = 0; i < MN; i++) { const h = random(), a = h * PI * 6.2 + (i % 2) * PI, q = 3.25 + rnd(-.08, .08); o.set([cos(a) * q, 3.4 - h * 6.8 + rnd(-.08, .08), sin(a) * q], i * 3) } return o },
    dust() { const o = new Float32Array(MN * 3); for (let i = 0; i < MN; i++)o.set([rnd(-11, 11), rnd(-8, 8), rnd(-12, 2)], i * 3); return o }
  };
  const text = async (str, font, W) => {
    const key = str + W; if (shapes[key]) return shapes[key]; try { await Promise.race([document.fonts.load(font, str), new Promise(z => setTimeout(z, 2500))]) } catch { }
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); g.font = font; const w = g.measureText(str).width, S = parseFloat(font.match(/(\d+)px/)[1]); c.width = w + 60; c.height = S * 2; g.font = font; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(str, 30, S);
    const d = g.getImageData(0, 0, c.width, c.height).data, p = []; for (let y = 0; y < c.height; y += 2)for (let x = 0; x < c.width; x += 2)if (d[(y * c.width + x) * 4 + 3] > 120) p.push(x, y);
    const o = new Float32Array(MN * 3), k = W / w; for (let i = 0; i < MN; i++) { const j = floor(random() * p.length / 2) * 2; o.set([(p[j] - c.width / 2 + rnd(0, 2)) * k, -(p[j + 1] - S + rnd(0, 2)) * k, rnd(-.14, .14)], i * 3) } return shapes[key] = o;
  };
  let spin = 0, mShape = '';
  const morph = async (id, name, d = 1.6, alpha = 1, src) => {
    const o = src || shapes[name](); if (stage != id) return; kill('mag'); const k = mU.m.value, mv = magic.position.z != G[stageOf(id)].position.z;
    for (let i = 0; i < MN; i++) { let q = clamp(k * 1.6 - mS[i] * .6, 0, 1); q = q * q * (3 - 2 * q); for (let j = 0; j < 3; j++)mA[i * 3 + j] = mv ? rnd(-9, 9) : mA[i * 3 + j] + (mB[i * 3 + j] - mA[i * 3 + j]) * q } mB.set(o);
    mG.attributes.position.needsUpdate = mG.attributes.b.needsUpdate = true; mU.m.value = 0; magic.position.copy(G[stageOf(id)].position); mShape = name; const a0 = mU.k.value;
    return anim(d, t => { mU.m.value = t; mU.k.value = a0 + (alpha - a0) * min(1, t * 2) }, { tag: 'mag', ease: t => t });
  };

  // ---------- pháo hoa, sao băng, giấy màu ----------
  const FB = 12, FN = small ? 150 : 240, FT = FB * FN, fO = new Float32Array(FT * 3), fV = new Float32Array(FT * 3), fC = new Float32Array(FT * 3), fT = new Float32Array(FT).fill(-99);
  const fG = new T.BufferGeometry(); fG.setAttribute('position', new T.BufferAttribute(fO, 3)); fG.setAttribute('v', new T.BufferAttribute(fV, 3)); fG.setAttribute('c', new T.BufferAttribute(fC, 3)); fG.setAttribute('t0', new T.BufferAttribute(fT, 1));
  const fU = { t: { value: 0 }, h: { value: 700 } }, fireM = new T.Points(fG, new T.ShaderMaterial({
    uniforms: fU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec3 v,c;attribute float t0;uniform float t,h;varying vec3 vc;varying float o;void main(){float a=t-t0;float L=2.2;vec3 p=position+v*(1.-exp(-2.1*a))/2.1;p.y-=.42*a*a;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
      float f=clamp(1.-a/L,0.,1.);o=(a<0.||a>L)?0.:f*(.6+.4*sin(a*34.+position.x*9.+v.x*50.)*step(.9,a)+.4*step(a,.9));vc=mix(vec3(1.),c,min(a*3.,1.));gl_PointSize=o<=0.?0.:clamp(.17*(.5+f)*h/-q.z,1.5,24.);}`,
    fragmentShader: 'varying vec3 vc;varying float o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vc+.5*smoothstep(.16,0.,d),a*o);}'
  })); fireM.frustumCulled = false; scene.add(fireM); let fi = 0;
  const FC = ['#ffd75e', '#ff5a8c', '#fff1dc', '#ff8f4a', '#c78bff', '#ff2f62'].map(raw);
  const burst = (x, y, z, pw = 5) => {
    const b = fi++ % FB, c = FC[floor(random() * 6)], c2 = FC[floor(random() * 6)], heart = random() < .3, g = G[stageOf(stage)].position;
    for (let i = 0; i < FN; i++) { const k = (b * FN + i) * 3; let v; if (heart) { const t = i / FN * 6.283, q = random() < .75 ? 1 : random(); v = V(16 * sin(t) ** 3, 13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t), rnd(-1, 1)).multiplyScalar(pw * q / 15) } else v = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(pw * (random() < .7 ? rnd(.9, 1.05) : rnd(.2, .8))); fO.set([x, y, z + g.z], k); fV.set([v.x, v.y, v.z], k); (i % 3 ? c : c2).toArray(fC, k); fT[b * FN + i] = clock }
    for (const n of ['position', 'v', 'c', 't0']) fG.attributes[n].needsUpdate = true;
  };
  const TR = 90, trP = new Float32Array(TR * 3), trS = new Float32Array(TR).map((_, i) => 1 - i / TR), trG = new T.BufferGeometry(); trG.setAttribute('position', new T.BufferAttribute(trP, 3)); trG.setAttribute('s', new T.BufferAttribute(trS, 1));
  const trU = { h: { value: 700 }, k: { value: 0 } }, trail = new T.Points(trG, new T.ShaderMaterial({ uniforms: trU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float s;uniform float h;varying float o;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;o=s;gl_PointSize=clamp(.55*s*s*h/-q.z,1.,60.);}', fragmentShader: 'uniform float k;varying float o;void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5));gl_FragColor=vec4(mix(vec3(1.,.45,.6),vec3(1.,.96,.82),o),a*a*o*k);}' })); trail.frustumCulled = false; const comet = sprite(glowT, '#fff2cf', 1.8, 1.8); comet.visible = false; G['s-star'].add(trail, comet);

  const CN = calm ? 0 : small ? 170 : 300, conf = new T.InstancedMesh(new T.PlaneGeometry(.13, .2), new T.MeshStandardMaterial({ side: 2, roughness: .4, metalness: .25, envMapIntensity: 1.6 }), max(CN, 1)); conf.frustumCulled = false; conf.count = 0; scene.add(conf);
  const cf = [...Array(CN)].map((_, i) => { conf.setColorAt(i, new T.Color(['#ff4d7d', '#ffd75e', '#fff3ec', '#d41c46', '#ffa3bd'][i % 5])); return { p: V(0, -99, 0), v: V(0, 0, 0), r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], w: [rnd(-9, 9), rnd(-9, 9), rnd(-4, 4)] } }); let cfOn = 0;
  const confetti = (y = 2, pw = 1) => { if (!CN) return; const g = G[stageOf(stage)].position; cfOn = 7; conf.count = CN; for (const c of cf) { const a = rnd(0, 6.28), q = rnd(.6, 3.6) * pw; c.p.set(g.x + rnd(-.3, .3), g.y + y, g.z + rnd(-.3, .3)); c.v.set(cos(a) * q, rnd(3.5, 8.5) * pw, sin(a) * q) } };

  // ---------- máy quay ----------
  let stage = 's-date', prev = null, W = 1, H = 1, clock = 0, travel = 1, last = 0, raf = 0, on = false, tick = 0, slow = 0, frames = 0, goalR = null;
  const st = { z: 0, y: 0, d: 14, ox: 0, oy: 0, pitch: .3, yaw: 0 }, from = { ...st }, user = { yaw: 0, v: 0, p: 0, tp: 0 }, par = { x: 0, y: 0, tx: 0, ty: 0 };
  let dolly = 1, shake = 0, seg = 1.5;
  const bgA = raw(LOOK[stage].bg[0]), bgB = raw(LOOK[stage].bg[1]);
  const goal = () => {
    const L = LOOK[stage]; if (!goalR || tick % 8 == 0) goalR = rectOf(stage) || { x: 0, y: 0, w: W, h: H }; const q = goalR, tn = Math.tan(cam.fov * PI / 360), a = max(q.h, 40) / H, b = max(q.w, 40) / W;
    return { z: G[stageOf(stage)].position.z, y: L.cy, d: max(L.size[1] / (2 * tn * a), L.size[0] / (2 * tn * cam.aspect * b)), ox: q.x + q.w / 2 - W / 2, oy: q.y + q.h / 2 - H / 2, pitch: L.pitch, yaw: L.yaw };
  };
  const size = () => { const p = canvas.parentElement; if (!p) return; W = p.clientWidth || 1; H = p.clientHeight || 1; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; const h = H * dpr / (2 * Math.tan(cam.fov * PI / 360)); for (const u of [starU, mU, fU, trU]) u.h.value = h; bgU.asp.value = W / H; goalR = null };
  const spinQ = new T.Object3D(), m4 = new T.Matrix4(), one = V(1, 1, 1), tmp = V(0, 0, 0);

  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame);
    const gap = (now - last) / 1000; last = now; const dt = min(.1, gap || .016); clock += dt; tick++;
    if (gap < .5) { slow = slow * .95 + gap * .05; if (++frames > 90 && slow > .03 && dpr > 1) { dpr = max(1, dpr * .8); frames = 0; size() } }
    const B = calm ? 0 : beat(), mt = calm ? 0 : clock;
    const run = tw; tw = []; for (const a of run) { a.t += dt; if (a.t >= 0) a.f(a.e(clamp(a.t / a.d, 0, 1))); a.t >= a.d ? a.ok() : tw.push(a) }

    const g = goal(); if (travel < 1) { travel = min(1, travel + dt / (calm ? .01 : seg)); const k = ease(travel); for (const i in st) st[i] = from[i] + (g[i] - from[i]) * k; starU.w.value = sin(k * PI) } else { const k = 1 - Math.exp(-dt * 6); for (const i in st) st[i] += (g[i] - st[i]) * k; starU.w.value = 0; if (prev) { for (const id in G) G[id].visible = id == stageOf(stage); prev = null } }
    user.yaw += user.v * dt; user.v *= Math.exp(-dt * 1.7); user.p += (user.tp - user.p) * .12; par.x += (par.tx - par.x) * .06; par.y += (par.ty - par.y) * .06;
    const sw = stage == 's-heart' || stage == 'choi' ? sin(mt * .5) * .5 : stage == 's-cake' ? sin(mt * .35) * .22 : stage == 's-date' ? sin(mt * .5) * .18 : 0;
    const yaw = st.yaw + user.yaw + sw + par.x * .12, pit = st.pitch + user.p + par.y * .06, D = st.d * dolly; shake *= .92;
    cam.position.set(sin(yaw) * cos(pit) * D + rnd(-1, 1) * shake, st.y + sin(pit) * D + rnd(-1, 1) * shake, st.z + cos(yaw) * cos(pit) * D); cam.lookAt(0, st.y, st.z); cam.setViewOffset(W, H, -st.ox, -st.oy, W, H);
    starU.z.value = cam.position.z; starU.t.value = mU.t.value = mt; fU.t.value = clock;
    const L = LOOK[stage].bg, k3 = min(1, dt * 2.4); bgU.a.value.lerp(bgA, k3); bgU.b.value.lerp(bgB, k3); bgU.c.value += (L[2] - bgU.c.value) * k3; let lit = 1;

    for (let i = 0; i < PET; i++) { const p = pet[i]; p.y -= p.v * dt; p.a += p.b * dt; if (p.y < -5.4) { p.y = 5.4; p.x = rnd(-5, 5) } spinQ.position.set(p.x + sin(p.a * .8) * .5, p.y, p.z); spinQ.rotation.set(p.a, p.a * .7, p.a * .4); spinQ.scale.setScalar(p.s); spinQ.updateMatrix(); petals.setMatrixAt(i, spinQ.matrix) } petals.instanceMatrix.needsUpdate = true;

    if (G['s-date'].visible) { gift.position.y = sin(mt * 1.4) * .05; gift.scale.y = 1 + B * .025 }
    if (G['s-cake'].visible) {
      let n = 0; for (const c of candles) { c.k += ((c.on ? 1 : 0) - c.k) * min(1, dt * 9); n += c.k; const f = 1 + .1 * sin(mt * 11 + c.s) + .07 * sin(mt * 23 + c.s * 3) + B * .22; c.f.scale.set(.2 * c.k * (2 - f * .9), .4 * c.k * f, 1); c.f.material.rotation = sin(mt * 3 + c.s) * .07; c.h.material.opacity = .5 * c.k * f; c.h.scale.setScalar(1.5 * (.9 + .12 * f)) } n /= 5;
      lit = .16 + .84 * n; if (relit > 0) { relit -= dt * .4; lit = max(lit, .75) } fire.intensity = 15 * n * (1 + .08 * sin(mt * 13) + B * .25);
      for (const b of balloons) { b.b.position.y = b.y + sin(mt * .8 + b.s) * .12 + B * .05; b.b.rotation.z = sin(mt * .6 + b.s) * .06 }
      for (const q of smoke) if (q.t < 2) { q.t += dt; q.s.position.y += dt * .75; q.s.position.x += sin(q.t * 5 + q.o) * dt * .16; q.s.scale.setScalar(.1 + q.t * .3); q.s.material.opacity = .42 * max(0, 1 - q.t / 2) * min(1, q.t * 6) } else q.s.visible = false;
      cake.topper.rotation.y = sin(mt * .7) * .16;
    }
    glow += (lit - glow) * min(1, dt * 5); hemi.intensity = .9 * glow; key.intensity = 2.1 * glow; rim.intensity = 1.6 * glow; scene.environmentIntensity = .55 * glow; bgU.k.value = .35 + .65 * glow + B * .035;
    if (G['s-tags'].visible) {
      const P = lampGlow.geometry.attributes.position; lamps.forEach((l, i) => { l.y += l.v * dt * (1 + B); if (l.y > 11) l.y = -1.6; const x = l.x + sin(mt * .3 + l.a) * .4; for (const [o, f] of [[lampI, 1], [lampR, -1]]) { spinQ.position.set(x, f > 0 ? l.y : -4 - l.y, l.z); spinQ.rotation.set(0, l.a, f * sin(mt * .5 + l.a) * .08); spinQ.scale.set(l.s, l.s * f, l.s); spinQ.updateMatrix(); o.setMatrixAt(i, spinQ.matrix) } P.setXYZ(i, x, l.y - .15, l.z); P.setXYZ(LN + i, x, -99, 0) }); lampI.instanceMatrix.needsUpdate = lampR.instanceMatrix.needsUpdate = P.needsUpdate = true; water.material.uniforms.t.value = mt;
      for (const l of wishLamps) { l.t += dt; l.g.position.y = -2.2 + l.t * 1.25; l.g.position.x = l.x + sin(l.t * .9) * .5; l.g.visible = l.t < 12 }
    }
    if (G['s-heart'].visible) { const s = 1 + B * .045; album.scale.setScalar(s); for (let i = 0; i < PN; i++) { const c = cur[i]; m4.compose(c.p, c.q, one.setScalar(c.s)); photos.setMatrixAt(i, m4) } photos.instanceMatrix.needsUpdate = true; heartGlow.material.opacity = .22 + B * .22 }
    for (const f of floats) if (G[f.id].visible) { f.m.position.y = f.y + sin(mt * f.v + f.s) * .5; f.m.rotation.set(sin(mt * .4 + f.s) * .3, mt * f.v + f.s, .1); }
    if (/galaxy|dust|ring|coil/.test(mShape)) spin += dt * (mShape == 'dust' ? .02 : mShape == 'coil' ? .35 : .16); else { spin = Math.atan2(sin(spin), cos(spin)); spin *= .94 } magic.rotation.y = mShape == 'heart' ? 0 : spin + (mShape[0] == '#' ? sin(mt * .6) * .16 : 0); mU.z.value = .07 * (1 + B * .35);
    if (cfOn > 0) { cfOn -= dt; cf.forEach((c, i) => { c.v.y -= 6.5 * dt; c.v.multiplyScalar(1 - 1.15 * dt); if (c.v.y < -1.5) c.v.y = -1.5; c.p.addScaledVector(c.v, dt); c.r = c.r.map((v, j) => v + c.w[j] * dt); spinQ.position.copy(c.p); spinQ.rotation.set(...c.r); spinQ.scale.setScalar(min(1, cfOn)); spinQ.updateMatrix(); conf.setMatrixAt(i, spinQ.matrix) }); conf.instanceMatrix.needsUpdate = true; if (cfOn <= 0) conf.count = 0 }
    if (show > 0 && (show -= dt) <= 0) { show = B > .55 || !calm ? rnd(.55, 1.15) : 9; if (!calm) burst(rnd(-4.6, 4.6), rnd(1.2, 5.6), rnd(-6, -2), rnd(3.4, 5.4)) }
    if (stage == 's-date' || relit > 0) r.shadowMap.needsUpdate = tick % 2 == 0 || relit > 0;
    r.render(scene, cam);
  }
  let relit = 0, glow = 1, show = 0;

  // ---------- chạm, kéo ----------
  const ray = new T.Raycaster(), nd = new T.Vector2(); let down = null;
  const xy = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] };
  const busy = e => e.target.closest('button,a,input,#reel,#paper,dialog');
  const turn = () => ['s-date', 's-cake', 's-heart', 'choi'].includes(stage);
  const onDown = e => { if (!on || busy(e)) return; down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp, m: 0 }; user.v = 0 };
  const onMove = e => {
    if (!on) return; if (e.pointerType == 'mouse') { par.tx = e.clientX / innerWidth * 2 - 1; par.ty = e.clientY / innerHeight * 2 - 1 }
    if (!down) return; const dx = e.clientX - down.lx, dy = e.clientY - down.ly, s = max((e.timeStamp - down.t) / 1000, .008); down.m += abs(dx) + abs(dy); down.lx = e.clientX; down.ly = e.clientY; down.t = e.timeStamp;
    if (turn()) { user.yaw -= dx * .008; user.v = clamp(-dx * .008 / s, -7, 7) * .6 + user.v * .4; user.tp = clamp(user.tp + dy * .002, -.18, .35) }
  };
  const onUp = e => {
    if (!down) return; const d = down; down = null; if (d.m > 9 || e.type == 'pointercancel') return; const [x, y] = xy(e);
    if (stage == 's-cake') { let best = -1, bd = 62; candles.forEach((c, i) => { if (!c.on) return; c.g.getWorldPosition(tmp); tmp.y += .85; tmp.project(cam); const q = Math.hypot((tmp.x + 1) / 2 * W - x, (1 - tmp.y) / 2 * H - y); if (q < bd) { bd = q; best = i } }); if (best >= 0) return onCandle(best) }
    if (stage == 's-heart' || stage == 'choi') { ray.setFromCamera(nd.set(x / W * 2 - 1, 1 - y / H * 2), cam); photos.computeBoundingSphere(); const h = ray.intersectObject(photos)[0]; if (h) return onPhoto(names[pic[h.instanceId]]) }
    ray.setFromCamera(nd.set(x / W * 2 - 1, 1 - y / H * 2), cam); if (stage == 's-date' && lid.position.x == 0 && ray.intersectObject(gift, true).some(h => h.object != beam && !h.object.isSprite)) return onGift();
    // chạm vào khoảng trống thì nổ một chùm tia nhỏ ngay chỗ chạm
    if (!calm) { const o = ray.ray.origin, v = ray.ray.direction, s = st.d * .82; burst(o.x + v.x * s, o.y + v.y * s, o.z + v.z * s - G[stageOf(stage)].position.z, st.d * .13) }
  };
  addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  const listen = el => el.addEventListener('pointerdown', onDown);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); api.pause(); onLost() });
  new ResizeObserver(size).observe(document.documentElement); addEventListener('resize', size); size();

  // ---------- các lệnh cho trang.js ----------
  const api = {
    listen, size,
    play() { if (on) return; on = true; last = performance.now(); frames = 0; raf = requestAnimationFrame(frame) },
    pause() { on = false; cancelAnimationFrame(raf) },
    go(id, fast) {
      const a = stageOf(stage), b = stageOf(id); Object.assign(from, st); stage = id; goalR = null; travel = fast ? .999 : 0; seg = a == b ? .8 : 1.6; prev = a; user.yaw = Math.atan2(sin(user.yaw), cos(user.yaw)); from.yaw += user.yaw; user.yaw = user.v = user.tp = 0; dolly = 1; show = 0;
      for (const i in G) G[i].visible = i == b || (i == a && !fast); rig.position.copy(G[b].position); bgA.copy(raw(LOOK[id].bg[0])); bgB.copy(raw(LOOK[id].bg[1])); r.shadowMap.needsUpdate = true;
      if (id == 's-date') { resetGift(); morph(id, 'dust', 1, .35) }
      if (id == 's-cake') { candles.forEach(c => { c.on = true; c.k = calm ? 1 : 0 }); morph(id, 'dust', 1, .3) }
      if (id == 's-dark') { morph(id, 'galaxy', 1.4, .9); text('18', '700 400px "Be Vietnam Pro"', 4.6).then(o => anim(calm ? .01 : 1.7, () => { }, { tag: 'mag2' }).then(() => stage == id && morph(id, '#18', 1.9, 1, o))) }
      if (id == 's-tags') { wishLamps.splice(0).forEach(l => G['s-tags'].remove(l.g)); morph(id, 'dust', 1, .3) }
      if (id == 's-heart' || id == 'choi') { if (id == 's-heart') lay.far.forEach((o, i) => { cur[i].p.copy(o.p); cur[i].q.copy(o.q); cur[i].s = o.s }); arrange('heart', 2.6); morph(id, 'heart', 2.4, .85) }
      if (id == 's-reel') morph(id, 'galaxy', 1.6, .5);
      if (id == 's-letter') morph(id, 'dust', 1.6, .55);
      if (id == 's-star') { trU.k.value = 0; comet.visible = false; morph(id, 'galaxy', 1.6, .85); text('Quỳnh Anh', '400 200px Pacifico', 7.8) }
    },
    async openGift() {
      kill('gift'); const y0 = lid.position.y; anim(.5, t => { gift.rotation.z = sin(t * PI * 6) * .05 * (1 - t); gift.scale.setScalar(1 + .06 * sin(t * PI)) }, { tag: 'gift' });
      anim(.35, t => { beam.material.uniforms.k.value = t; giftGlow.material.opacity = t * .8 }, { tag: 'gift', delay: .42 });
      anim(1.1, t => { lid.position.set(t * 1.5, y0 + 3.6 * out(t) - t * .4, -t * 1.2); lid.rotation.set(-t * 1.8, t * 1.4, -t * 1.6) }, { tag: 'gift', delay: .42, ease: out });
      anim(.01, () => { }, { delay: calm ? 0 : .5 }).then(() => { confetti(.7, .9); burst(0, 1.6, 0, 3.6) });
      await anim(.55, t => { dolly = 1 - .5 * t * t; giftGlow.scale.setScalar(5 + 14 * t * t) }, { tag: 'gift', delay: calm ? 0 : 1.05, ease: t => t }); },
    blow(i) { const c = candles[i]; if (!c.on) return; c.on = false; for (let k = 0; k < 7 && smoke.length; k++) { const q = smoke[smk++ % smoke.length]; q.t = -k * .09; q.o = k; q.s.visible = true; q.s.material.opacity = 0; q.s.position.copy(c.g.position); q.s.position.y += .95 } },
    party() { relit = 1; confetti(3, 1.05); shake = calm ? 0 : .12; for (let i = 0; i < 4; i++)anim(.01, () => { }, { delay: i * .22 }).then(() => stage == 's-cake' && burst(rnd(-2.6, 2.6), rnd(4, 6), rnd(-4, -2), 4)) },
    wish(i) { const g = new T.Group(); g.add(new T.Mesh(lampG, lampM)); const s = sprite(glowT, '#ff9240', 3.4, 3.4); s.material.opacity = .6; g.add(s); const x = [-1.8, 1.8, -.7, .8][i % 4]; g.position.set(x, -2.2, 2); g.scale.setScalar(1.25); G['s-tags'].add(g); wishLamps.push({ g, x, t: 0 }); burst(x, .4, 1, 2.2) },
    arrange(k) { arrange(k); morph(stage, { heart: 'heart', sphere: 'ring', helix: 'coil' }[k], 1.8, k == 'heart' ? .85 : .55) }, stage: () => stage,
    // Sao băng bay lên đúng `sec` giây rồi nổ thành tên em
    async launch(sec) {
      const o = await text('Quỳnh Anh', '400 200px Pacifico', 7.8); if (stage != 's-star') return; if (calm) { await morph('s-star', '#ten', .1, 1, o); return }
      for (let i = 0; i < TR; i++)trP.set([-5, -7, 3], i * 3); trU.k.value = 1; comet.visible = true; mU.w.value = 0;
      await anim(sec, t => { const a = t * PI * 1.5, x = -5 * (1 - t) + sin(a * 2) * 1.5 * (1 - t), y = -7 + 7.4 * t ** .8, z = 3 - 4 * t + cos(a) * 1.2 * (1 - t); trP.copyWithin(3, 0, (TR - 1) * 3); trP.set([x, y, z], 0); trG.attributes.position.needsUpdate = true; comet.position.set(x, y, z); comet.scale.setScalar(1.5 + sin(clock * 40) * .25 + t * 1.4); dolly = 1 + .12 * sin(t * PI) }, { ease: t => t * t * (1.6 - .6 * t), tag: 'comet' });
      if (stage != 's-star') return; comet.visible = false; shake = .25; anim(.5, t => trU.k.value = 1 - t); burst(0, .4, -1, 8); burst(-3.4, 3, -4, 5.4); burst(3.4, 3.2, -4, 5.4); confetti(.2, 1.1); show = .7; morph('s-star', '#ten', 1.5, 1, o);
    }
  };
  return api;
}
