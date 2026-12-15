// Ritar pusslen som lysande trådar (Three.js) och kopplar ihop dem med motorn.
{
const P = window.PUSSEL, M = window.Motor, TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const FARG = { del: 0x5a12d6, ljus: 0xd9a8ff, ram: 0x2a1a40, vev: 0xff7a10, rem: 0x7a3cff };
const VAL = {
  rotation: [['medurs', '↻ Clockwise'], ['moturs', '↺ Counterclockwise']],
  hojd: [['upp', '↑ Up'], ['ner', '↓ Down']],
  sida: [['vanster', '← Left'], ['hoger', 'Right →']],
};
const ORD = { medurs: 'clockwise', moturs: 'counterclockwise', upp: 'up', ner: 'down', vanster: 'left', hoger: 'right' };
const varvText = v => (v === '0.5' ? '½ turn' : v === '1' ? '1 turn' : v + ' turns');
const DELNAMN = { kugg: 'gears', trissa: 'belt', trumma: 'winch', kam: 'cam', vipparm: 'rocker', vevstake: 'connecting rod', kuggstang: 'rack', vikt: 'weight', foljare: 'follower' };

// ---------- Lista ----------
$('kort').innerHTML = P.map(p => {
  const typer = [...new Set(p.delar.map(d => DELNAMN[d.typ]).filter(Boolean))].join(' · ');
  return `<a href="#p${p.nr}"><span class="nr">Puzzle #${p.nr}</span><h2>${p.titel}</h2><span class="niva ${p.niva}">${p.niva}</span><span class="delar">${typer}</span></a>`;
}).join('');

// ---------- Three.js ----------
const scen = $('scen');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
scen.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0);
const kam = new THREE.PerspectiveCamera(30, 1, 0.1, 300);
const ctrl = new THREE.OrbitControls(kam, renderer.domElement);
ctrl.enableDamping = true; ctrl.enablePan = false;
ctrl.minAzimuthAngle = -1.0; ctrl.maxAzimuthAngle = 1.0;
ctrl.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
ctrl.touches = { ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE };
const composer = new THREE.EffectComposer(renderer);
composer.addPass(new THREE.RenderPass(scene, kam));
composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(512, 512), 1.2, 0.55, 0.06));
const material = [];
const linMat = (farg, bredd) => { const m = new THREE.LineMaterial({ color: farg, linewidth: bredd }); material.push(m); return m; };

// slingor: [{pts:[[x,y,z],...], sluten}] -> fet linje
function linjer(slingor, mat) {
  const pos = [];
  for (const s of slingor) {
    const n = s.pts.length, sista = s.sluten ? n : n - 1;
    for (let i = 0; i < sista; i++) { const a = s.pts[i], b = s.pts[(i + 1) % n]; pos.push(...a, ...b); }
  }
  const g = new THREE.LineSegmentsGeometry(); g.setPositions(pos);
  return new THREE.LineSegments2(g, mat);
}
const cirkel = (r, z, n = 40, cx = 0, cy = 0) => ({ pts: Array.from({ length: n }, (_, i) => [cx + r * Math.cos(TAU * i / n), cy + r * Math.sin(TAU * i / n), z]), sluten: true });
const linje = (a, b) => ({ pts: [a, b], sluten: false });
function stadion(fran, till, b, z, n = 10) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const v = -Math.PI / 2 + Math.PI * i / n; pts.push([till + b * Math.cos(v), b * Math.sin(v), z]); }
  for (let i = 0; i <= n; i++) { const v = Math.PI / 2 + Math.PI * i / n; pts.push([fran + b * Math.cos(v), b * Math.sin(v), z]); }
  return [{ pts, sluten: true }, cirkel(0.045, z, 12, fran), cirkel(0.045, z, 12, till)];
}
function kugghjul(d, m, z0) {
  const r = d.r, ra = r + m, rf = r - 1.25 * m, p = TAU / d.z, s = [];
  for (const z of [z0 - 0.12, z0 + 0.12]) {
    const pts = [];
    for (let k = 0; k < d.z; k++) {
      const t = k * p;
      for (const [v, rr] of [[t - 0.30 * p, rf], [t - 0.14 * p, ra], [t + 0.14 * p, ra], [t + 0.30 * p, rf], [t + 0.5 * p, rf]]) pts.push([rr * Math.cos(v), rr * Math.sin(v), z]);
    }
    s.push({ pts, sluten: true });
  }
  for (let k = 0; k < d.z; k++) { const t = k * p; s.push(linje([ra * Math.cos(t), ra * Math.sin(t), z0 - 0.12], [ra * Math.cos(t), ra * Math.sin(t), z0 + 0.12])); }
  const inre = rf - 0.16, ekrar = d.z >= 16 ? 4 : 3;
  s.push(cirkel(inre, z0 + 0.12), cirkel(0.15, z0 + 0.12, 20));
  for (let e = 0; e < ekrar; e++) { const v = TAU * e / ekrar + 0.3; s.push(linje([0.15 * Math.cos(v), 0.15 * Math.sin(v), z0 + 0.12], [inre * Math.cos(v), inre * Math.sin(v), z0 + 0.12])); }
  return s;
}
function hjul(r, z0, ekrar) {   // trissa/trumma utan kuggar
  const s = [cirkel(r, z0 - 0.12, 48), cirkel(r, z0 + 0.12, 48), cirkel(r - 0.12, z0 + 0.12, 48), cirkel(0.15, z0 + 0.12, 20)];
  for (let e = 0; e < 8; e++) { const v = TAU * e / 8; s.push(linje([r * Math.cos(v), r * Math.sin(v), z0 - 0.12], [r * Math.cos(v), r * Math.sin(v), z0 + 0.12])); }
  for (let e = 0; e < ekrar; e++) { const v = TAU * e / ekrar + 0.2; s.push(linje([0.15 * Math.cos(v), 0.15 * Math.sin(v), z0 + 0.12], [(r - 0.12) * Math.cos(v), (r - 0.12) * Math.sin(v), z0 + 0.12])); }
  return s;
}
function remTangenter(a, b, korsad, z) {
  const dx = b.c[0] - a.c[0], dy = b.c[1] - a.c[1], d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
  const s = [];
  for (const sgn of [1, -1]) {
    if (!korsad) {
      const be = Math.acos((a.r - b.r) / d), v = th + sgn * be;
      s.push(linje([a.c[0] + a.r * Math.cos(v), a.c[1] + a.r * Math.sin(v), z], [b.c[0] + b.r * Math.cos(v), b.c[1] + b.r * Math.sin(v), z]));
    } else {
      const be = Math.acos((a.r + b.r) / d), v = th + sgn * be;
      s.push(linje([a.c[0] + a.r * Math.cos(v), a.c[1] + a.r * Math.sin(v), z], [b.c[0] - b.r * Math.cos(v), b.c[1] - b.r * Math.sin(v), z]));
    }
  }
  return s;
}

// ---------- Bygg ett pussel ----------
let akt = null;   // { p, motor, grupper, mat, tand, phi, ... }
function byggScen(p) {
  for (const m of material) m.dispose();
  material.length = 0;
  while (scene.children.length) { const o = scene.children.pop(); o.traverse(x => x.geometry && x.geometry.dispose()); }
  const motor = M.bygg(p), m = motor.m, ang0 = motor.ang0;
  const g = {}, mat = {}, ram = linMat(FARG.ram, 2), vevMat = linMat(FARG.vev, 4), remMat = linMat(FARG.rem, 2.5);
  const grupp = (id, slingor, z) => { const gr = new THREE.Group(); mat[id] = mat[id] || linMat(FARG.del, 3); gr.add(linjer(slingor, mat[id])); scene.add(gr); return gr; };
  const fast = (slingor, matr = ram) => scene.add(linjer(slingor, matr));
  // spann för fasta ramar (glidbanor)
  const L0 = M.las(motor, 0), prov = Array.from({ length: 61 }, (_, i) => M.las(motor, -p.spelVarv * TAU * i / 60));
  for (const d of motor.delar) {
    const z = d.lager || 0;
    switch (d.typ) {
      case 'kugg': g[d.id] = grupp(d.id, kugghjul(d, m, z)); break;
      case 'trissa': g[d.id] = grupp(d.id, hjul(d.r, z, 4)); break;
      case 'trumma': g[d.id] = grupp(d.id, hjul(d.r, z, 5).concat([cirkel(d.r * 0.92, z - 0.05, 48), cirkel(d.r * 0.92, z + 0.05, 48)])); break;
      case 'kam': {
        const v = M.rad(d.excVinkel) - ang0[d.id];
        g[d.id] = grupp(d.id, [cirkel(d.rk, z - 0.12, 48, d.e * Math.cos(v), d.e * Math.sin(v)), cirkel(d.rk, z + 0.12, 48, d.e * Math.cos(v), d.e * Math.sin(v)),
          cirkel(0.15, z + 0.12, 20), linje([0, 0, z + 0.12], [d.e * Math.cos(v), d.e * Math.sin(v), z + 0.12])]);
        break;
      }
    }
    if (g[d.id]) g[d.id].position.set(d.c[0], d.c[1], 0);
    if (d.vev) {   // orange vev på drivhjulet
      const vg = new THREE.Group(); vg.add(linjer([linje([0, 0, z + 0.12], [0, 0, z + 0.5]), linje([0, 0, z + 0.5], [0.95, 0, z + 0.5]), cirkel(0.13, z + 0.5, 16, 0.95, 0), linje([0.95, 0, z + 0.5], [0.95, 0, z + 0.95])], vevMat));
      g[d.id].add(vg);
      // böjd pil som visar medurs
      const pts = []; const R = d.r + 0.65;
      for (let i = 0; i <= 30; i++) { const v = M.rad(330 - 125 * i / 30); pts.push([d.c[0] + R * Math.cos(v), d.c[1] + R * Math.sin(v), 1.0]); }
      const v = M.rad(205), sx = d.c[0] + R * Math.cos(v), sy = d.c[1] + R * Math.sin(v), tx = Math.sin(v), ty = -Math.cos(v);
      fast([{ pts, sluten: false }, { pts: [[sx - 0.35 * tx + 0.2 * Math.cos(v), sy - 0.35 * ty + 0.2 * Math.sin(v), 1], [sx, sy, 1], [sx - 0.35 * tx - 0.2 * Math.cos(v), sy - 0.35 * ty - 0.2 * Math.sin(v), 1]], sluten: false }], vevMat);
    }
    const k = d.driv;
    if (k && (k.satt === 'rem' || k.satt === 'korsrem')) fast(remTangenter(motor.id[k.fran], d, k.satt === 'korsrem', z + 0.12), remMat);
    // tappar för leder
    if ((d.typ === 'vevstake' || d.typ === 'vipparm') && g[k.fran]) {
      const v = M.rad(d.tappVinkel) - ang0[k.fran], x = d.tappR * Math.cos(v), y = d.tappR * Math.sin(v);
      const pz = (motor.id[k.fran].lager || 0);
      g[k.fran].add(linjer([cirkel(0.09, z, 16, x, y), linje([x, y, pz + 0.12], [x, y, z])], mat[k.fran]));
    }
    if (d.typ === 'vevstake') {
      mat[d.id] = linMat(FARG.del, 3);
      g[d.id + ':stake'] = new THREE.Group(); g[d.id + ':stake'].add(linjer(stadion(0, d.stake, 0.11, z), mat[d.id])); scene.add(g[d.id + ':stake']);
      const kb = d.axel === 'x' ? 0.3 : 0.36, kh = d.axel === 'x' ? 0.36 : 0.24;
      g[d.id] = new THREE.Group(); g[d.id].add(linjer([{ pts: [[-kb, -kh, z], [kb, -kh, z], [kb, kh, z], [-kb, kh, z]], sluten: true }, { pts: [[-kb, -kh, z + 0.2], [kb, -kh, z + 0.2], [kb, kh, z + 0.2], [-kb, kh, z + 0.2]], sluten: true }, cirkel(0.06, z, 12)], mat[d.id])); scene.add(g[d.id]);
      const v = prov.map(L => d.axel === 'x' ? L[d.id].S[0] : L[d.id].S[1]), lo = Math.min(...v) - 0.55, hi = Math.max(...v) + 0.55;
      if (d.axel === 'x') fast([linje([lo, d.linje - kh - 0.08, z + 0.1], [hi, d.linje - kh - 0.08, z + 0.1]), linje([lo, d.linje + kh + 0.08, z + 0.1], [hi, d.linje + kh + 0.08, z + 0.1])]);
      else fast([linje([d.linje - kb - 0.08, lo, z + 0.1], [d.linje - kb - 0.08, hi, z + 0.1]), linje([d.linje + kb + 0.08, lo, z + 0.1], [d.linje + kb + 0.08, hi, z + 0.1])]);
    }
    if (d.typ === 'vipparm') {
      mat[d.id] = linMat(FARG.del, 3);
      const mk = (namn, sl) => { const gr = new THREE.Group(); gr.add(linjer(sl, mat[d.id])); scene.add(gr); g[d.id + ':' + namn] = gr; };
      mk('stake1', stadion(0, d.stake1, 0.11, z));
      mk('vipp', stadion(-d.armUt, d.armIn, 0.13, z + 0.15).concat([cirkel(0.09, z + 0.15, 16)]));
      mk('stake2', stadion(0, d.stake2, 0.11, z + 0.3));
      g[d.id + ':vipp'].position.set(d.led[0], d.led[1], 0);
      const kb = 0.36, kh = 0.24;
      g[d.id] = new THREE.Group(); g[d.id].add(linjer([{ pts: [[-kb, -kh, z + 0.3], [kb, -kh, z + 0.3], [kb, kh, z + 0.3], [-kb, kh, z + 0.3]], sluten: true }, { pts: [[-kb, -kh, z + 0.5], [kb, -kh, z + 0.5], [kb, kh, z + 0.5], [-kb, kh, z + 0.5]], sluten: true }, cirkel(0.06, z + 0.3, 12)], mat[d.id])); scene.add(g[d.id]);
      const ys = prov.map(L => L[d.id].S[1]), lo = Math.min(...ys) - kh - 0.15, hi = Math.max(...ys) + kh + 0.25, x = d.kolvX;
      fast([{ pts: [[x - kb - 0.08, lo, z + 0.2], [x - kb - 0.08, hi, z + 0.2], [x + kb + 0.08, hi, z + 0.2], [x + kb + 0.08, lo, z + 0.2]], sluten: false }]);
      const [ox, oy] = d.led;
      fast([{ pts: [[ox - 0.45, oy - 0.9, z], [ox, oy, z], [ox + 0.45, oy - 0.9, z]], sluten: false }, linje([ox - 0.65, oy - 0.9, z], [ox + 0.65, oy - 0.9, z])]);
    }
    if (d.typ === 'kuggstang') {
      const G = motor.id[k.fran], pm = Math.PI * m, pang = TAU / G.z;
      let eps = ((ang0[G.id] - Math.PI / 2) % pang + pang) % pang; if (eps > pang / 2) eps -= pang;
      const off = -G.r * eps + pm / 2, n = Math.ceil(d.langd / pm / 2), pts = [];
      for (let j = -n; j <= n; j++) {
        const x0 = off + j * pm;
        pts.push([x0 - 0.5 * pm, 1.25 * m, z + 0.12], [x0 - 0.18 * pm, -m, z + 0.12], [x0 + 0.18 * pm, -m, z + 0.12], [x0 + 0.5 * pm, 1.25 * m, z + 0.12]);
      }
      const xs = pts.map(q => q[0]), x1 = Math.min(...xs), x2 = Math.max(...xs), top = 1.25 * m + 0.45;
      const sl = [{ pts, sluten: false }, { pts: [[x1, 1.25 * m, z + 0.12], [x1, top, z + 0.12], [x2, top, z + 0.12], [x2, 1.25 * m, z + 0.12]], sluten: false },
        { pts: [[x1, top, z - 0.12], [x2, top, z - 0.12]], sluten: false }, linje([x1, top, z - 0.12], [x1, top, z + 0.12]), linje([x2, top, z - 0.12], [x2, top, z + 0.12])];
      g[d.id] = grupp(d.id, sl);
      const xr = prov.map(L => L[d.id].x), y = L0[d.id].y + top + 0.08;
      fast([cirkel(0.12, z, 16, Math.min(...xr) + x1 + 0.3, y + 0.12), cirkel(0.12, z, 16, Math.max(...xr) + x2 - 0.3, y + 0.12)]);
    }
    if (d.typ === 'vikt') {
      const w = 0.5, h = 0.75;
      g[d.id] = grupp(d.id, [{ pts: [[-w, -h - 0.1, z], [w, -h - 0.1, z], [w * 0.7, -0.1, z], [-w * 0.7, -0.1, z]], sluten: true },
        { pts: [[-w, -h - 0.1, z + 0.25], [w, -h - 0.1, z + 0.25], [w * 0.7, -0.1, z + 0.25], [-w * 0.7, -0.1, z + 0.25]], sluten: true }, cirkel(0.1, z + 0.12, 12, 0, 0)]);
      const rep = new THREE.LineSegmentsGeometry(); rep.setPositions([0, 0, z + 0.12, 0, 1, z + 0.12]);
      g[d.id + ':rep'] = new THREE.LineSegments2(rep, mat[d.id]); scene.add(g[d.id + ':rep']);
    }
    if (d.typ === 'foljare') {
      const K = motor.id[k.fran];
      g[d.id] = grupp(d.id, [linje([-0.55, 0, z], [0.55, 0, z]), linje([-0.55, 0.12, z], [0.55, 0.12, z]), linje([-0.55, 0, z], [-0.55, 0.12, z]), linje([0.55, 0, z], [0.55, 0.12, z]),
        linje([-0.1, 0.12, z], [-0.1, 2.2, z]), linje([0.1, 0.12, z], [0.1, 2.2, z]), linje([-0.1, 2.2, z], [0.1, 2.2, z])]);
      const ys = prov.map(L => L[d.id].y), y = Math.max(...ys) + 1.2;
      fast([linje([K.c[0] - 0.7, y, z], [K.c[0] - 0.22, y, z]), linje([K.c[0] + 0.22, y, z], [K.c[0] + 0.7, y, z]), linje([K.c[0] - 0.22, y - 0.25, z], [K.c[0] - 0.22, y + 0.25, z]), linje([K.c[0] + 0.22, y - 0.25, z], [K.c[0] + 0.22, y + 0.25, z])]);
    }
    if (['kugg', 'trissa', 'trumma', 'kam'].includes(d.typ)) fast([cirkel(0.06, z - 0.2, 12, d.c[0], d.c[1])]);
  }
  akt = { p, motor, g, mat, tand: {}, phi: 0, ordning: motor.delar.map(d => d.id) };
  stall(0);
  passa(prov);
  storlek();
}

function stall(phi) {
  const { motor, g } = akt;
  akt.phi = phi;
  const L = M.las(motor, phi);
  for (const d of motor.delar) {
    const l = L[d.id];
    if (['kugg', 'trissa', 'trumma', 'kam'].includes(d.typ)) g[d.id].rotation.z = l.ang;
    else if (d.typ === 'vevstake' && l.ok) {
      const s = g[d.id + ':stake']; s.position.set(l.P[0], l.P[1], 0); s.rotation.z = Math.atan2(l.S[1] - l.P[1], l.S[0] - l.P[0]);
      g[d.id].position.set(l.S[0], l.S[1], 0);
    } else if (d.typ === 'vipparm' && l.ok) {
      g[d.id + ':stake1'].position.set(l.P[0], l.P[1], 0); g[d.id + ':stake1'].rotation.z = Math.atan2(l.R[1] - l.P[1], l.R[0] - l.P[0]);
      g[d.id + ':vipp'].rotation.z = l.vipp;
      g[d.id + ':stake2'].position.set(l.Q[0], l.Q[1], 0); g[d.id + ':stake2'].rotation.z = Math.atan2(l.S[1] - l.Q[1], l.S[0] - l.Q[0]);
      g[d.id].position.set(l.S[0], l.S[1], 0);
    } else if (d.typ === 'kuggstang') g[d.id].position.set(l.x, l.y, 0);
    else if (d.typ === 'vikt') {
      g[d.id].position.set(l.x, l.y, 0);
      const z = (d.lager || 0) + 0.12; g[d.id + ':rep'].geometry.setPositions([l.x, l.topp, z, l.x, l.y, z]);
    } else if (d.typ === 'foljare') g[d.id].position.set(l.x, l.y, 0);
  }
  const f = akt.p.fraga;
  const varvVev = Math.abs(phi) / TAU;
  let txt = `Crank: ${varvVev.toFixed(2)} turns`;
  if (f.typ === 'varv') txt += ` · ${motor.id[f.del].namn}: ${(Math.abs(L[f.del].ang - motor.ang0[f.del]) / TAU).toFixed(2)} turns`;
  $('raknare').textContent = txt;
}

let box = new THREE.Box3();
function passa(prov) {
  box = new THREE.Box3();
  for (const i of [0, 15, 30, 45, 60]) { stall(-akt.p.spelVarv * TAU * i / 60); scene.updateMatrixWorld(true); box.expandByObject(scene); }
  stall(0);
}
function storlek() {
  const w = scen.clientWidth, h = scen.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  for (const m of material) m.resolution.set(w, h);
  kam.aspect = w / h; kam.fov = 30; kam.updateProjectionMatrix();
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const vfov = kam.fov * Math.PI / 180, hfov = 2 * Math.atan(Math.tan(vfov / 2) * kam.aspect);
  const dist = Math.max((s.y / 2 + 0.6) / Math.tan(vfov / 2), (s.x / 2 + 0.6) / Math.tan(hfov / 2)) + s.z;
  kam.position.set(c.x + dist * 0.16, c.y + dist * 0.05, dist); ctrl.target.set(c.x, c.y, 0);
  ctrl.minDistance = dist * 0.5; ctrl.maxDistance = dist * 1.6; ctrl.update();
}
new ResizeObserver(storlek).observe(scen);

// ---------- Spel ----------
let spelar = false, tid0 = 0, start = 0;
const knapp = $('spela');
const satSpelar = v => { spelar = v; knapp.textContent = v ? '❚❚ Pause' : '▶ Play'; };
const tandDel = id => {
  if (akt.tand[id]) return; akt.tand[id] = performance.now();
  document.querySelectorAll(`#steg li[data-del="${id}"]`).forEach(l => l.classList.add('tand'));
};
const nollstallTand = () => { akt.tand = {}; document.querySelectorAll('#steg li').forEach(l => l.classList.remove('tand')); };
knapp.addEventListener('click', () => {
  if (!spelar) {
    if (Math.abs(akt.phi) >= akt.p.spelVarv * TAU - 0.01) stall(0);
    tid0 = performance.now(); start = akt.phi; nollstallTand(); $('steg').hidden = false;
  }
  satSpelar(!spelar);
});
$('aterstall').addEventListener('click', () => { satSpelar(false); stall(0); nollstallTand(); });

function visaPussel(nr) {
  const p = P.find(x => x.nr === nr); if (!p) return visaLista();
  $('lista').hidden = true; $('vy').hidden = false;
  document.title = `Kluringar – Puzzle #${p.nr}: ${p.titel}`;
  $('titel').textContent = `#${p.nr} ${p.titel}`;
  $('niva').textContent = p.niva; $('niva').className = 'niva ' + p.niva;
  $('fragetext').textContent = p.fraga.text;
  $('resultat').textContent = '';
  byggScen(p);
  const svar = M.svar(akt.motor);
  const val = p.fraga.typ === 'varv' ? p.fraga.val.map(v => [v, varvText(v)]) : VAL[p.fraga.typ];
  $('val').innerHTML = val.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('');
  $('val').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const ratt = b.dataset.v === svar;
    $('val').querySelectorAll('button').forEach(x => x.classList.remove('ratt', 'fel'));
    b.classList.add(ratt ? 'ratt' : 'fel');
    $('val').querySelector(`[data-v="${svar}"]`).classList.add('ratt');
    const facit = p.fraga.typ === 'varv' ? varvText(svar) : ORD[svar];
    $('resultat').textContent = ratt ? 'Correct! See why below.' : `Not quite – the answer is ${facit}. See why below.`;
    $('resultat').style.color = ratt ? 'var(--gron)' : 'var(--rod)';
    if (!spelar) knapp.click();
  }));
  $('steg').innerHTML = M.forklaring(akt.motor).map(s => `<li data-del="${s[0]}">${s[1]} → <span>${s[2]}</span></li>`).join('');
  $('steg').hidden = true;
  satSpelar(false);
  const i = P.indexOf(p);
  const fo = P[i - 1], na = P[i + 1];
  $('forra').href = fo ? `#p${fo.nr}` : '#'; $('forra').setAttribute('aria-disabled', !fo);
  $('nasta').href = na ? `#p${na.nr}` : '#'; $('nasta').setAttribute('aria-disabled', !na);
}
function visaLista() { satSpelar(false); $('vy').hidden = true; $('lista').hidden = false; document.title = 'Kluringar – Mechanical puzzles'; }
const route = () => { const m = location.hash.match(/^#p(\d+)$/); if (m) visaPussel(+m[1]); else visaLista(); };
addEventListener('hashchange', route);
route();

// ---------- Dra i veven ----------
const ray = new THREE.Raycaster(), plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), pt = new THREE.Vector3();
let drar = false, senaste = 0;
const drivhjul = () => akt.motor.delar.find(d => d.vev);
const vinkelVid = e => {
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -(e.clientY - r.top) / r.height * 2 + 1 }, kam);
  if (!ray.ray.intersectPlane(plan, pt)) return null;
  const d = drivhjul(); return { v: Math.atan2(pt.y - d.c[1], pt.x - d.c[0]), avst: Math.hypot(pt.x - d.c[0], pt.y - d.c[1]), r: d.r };
};
renderer.domElement.addEventListener('pointerdown', e => {
  if (e.button !== 0 || !akt) return;
  const h = vinkelVid(e); if (!h || h.avst > h.r + 1.0) return;
  drar = true; senaste = h.v; satSpelar(false); $('steg').hidden = false;
  renderer.domElement.setPointerCapture(e.pointerId); renderer.domElement.classList.add('drar');
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!drar) return;
  const h = vinkelVid(e); if (!h) return;
  let d = h.v - senaste; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  senaste = h.v;
  const max = akt.p.spelVarv * TAU;
  stall(Math.max(-max, Math.min(max, akt.phi + d)));
  akt.ordning.forEach((id, i) => { if (Math.abs(akt.phi) > 0.05 * (i + 1)) tandDel(id); });
});
const slapp = () => { drar = false; renderer.domElement.classList.remove('drar'); };
renderer.domElement.addEventListener('pointerup', slapp);
renderer.domElement.addEventListener('pointercancel', slapp);

// ---------- Loop ----------
const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cLila = new THREE.Color(FARG.del), cLjus = new THREE.Color(FARG.ljus);
function loop(t) {
  requestAnimationFrame(loop);
  if (!akt || $('vy').hidden) return;
  if (spelar) {
    const s = (t - tid0) / 1000, max = akt.p.spelVarv * TAU;
    let phi = start - s * (lugn ? 0.8 : 1.6);
    if (phi <= -max) { phi = -max; satSpelar(false); }
    stall(phi);
    akt.ordning.forEach((id, i) => { if (s > 0.15 + i * 0.22) tandDel(id); });
  }
  for (const id in akt.mat) {
    const sedan = akt.tand[id] ? (t - akt.tand[id]) / 1000 : null;
    const f = sedan === null ? 0 : sedan < 0.25 ? 1 : Math.max(0.35, 1 - (sedan - 0.25) * 1.3);
    akt.mat[id].color.copy(cLila).lerp(cLjus, f);
  }
  ctrl.update();
  composer.render();
}
requestAnimationFrame(loop);
}
