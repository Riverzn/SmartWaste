import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Recycle, Plus, Minus, RotateCcw, Box, Map as MapIcon } from 'lucide-react';
import { STATUS, statusOf } from '../lib/status';

// Kawasan Tower 2 ITS, disusun mengikuti foto udara: x = timur, z = selatan.
const PILLAR_H = 4.2;
const BASE_Y = 0.5;
const ELEV_3D = 0.62;          // ~35°
const ELEV_PLAN = 1.553;       // hampir tegak lurus: denah
const AZ_3D = Math.PI / 2 - 0.42; // dari selatan-tenggara, seperti foto udara
const AZ_PLAN = Math.PI / 2;      // utara di atas
const ORANGE = '#D2733F';
const ORANGE_DARK = '#B45E31';

const LANDMARKS = [
  { id: 'lm-t2', name: 'Gedung Tower 2 ITS', pos: [-1.5, 15.6, -6.5] },
  { id: 'lm-el', name: 'Lab Teknik Elektro', pos: [10.5, 3.4, -7.5] },
  { id: 'lm-st', name: 'Statistika', pos: [-9, 3.4, -8] },
  { id: 'lm-pk', name: 'Parkir', pos: [6.2, 1.2, 3.6] },
];

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// Fasad Tower 2: abu gelap, kaca bergrid, sirip vertikal lebih terang.
const facadeTex = (cols) => canvasTex(256, 512, (g) => {
  g.fillStyle = '#3A4047'; g.fillRect(0, 0, 256, 512);
  const floors = 13; const fh = 512 / floors;
  for (let f = 0; f < floors; f++) {
    const y = f * fh;
    g.fillStyle = '#4C5661'; g.fillRect(0, y + 6, 256, fh - 12);
    g.fillStyle = 'rgba(156,199,236,0.18)'; g.fillRect(0, y + 6, 256, 5);
    g.fillStyle = '#2B3036'; g.fillRect(0, y, 256, 6);
  }
  const step = 256 / cols;
  for (let i = 0; i <= cols; i++) { g.fillStyle = i % 3 === 0 ? '#8A939C' : '#5D6670'; g.fillRect(i * step - 2, 0, i % 3 === 0 ? 6 : 3, 512); }
});
const coreTex = () => canvasTex(64, 512, (g) => {
  g.fillStyle = '#A7AEB5'; g.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 512 / 14) { g.fillStyle = '#7E868E'; g.fillRect(0, y, 64, 7); g.fillStyle = '#C3C9CE'; g.fillRect(0, y + 7, 64, 3); }
  g.fillStyle = '#5D6670'; g.fillRect(28, 0, 8, 512);
});
const signTex = () => canvasTex(512, 96, (g) => {
  g.fillStyle = '#F5F7FA'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#1F2933'; g.font = '800 54px "Plus Jakarta Sans Variable", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('TOWER 2 ITS', 256, 52);
});
const wallTex = () => canvasTex(256, 64, (g) => {
  g.fillStyle = '#F2F2EE'; g.fillRect(0, 0, 256, 64);
  for (let x = 10; x < 256; x += 32) { g.fillStyle = '#5D6670'; g.fillRect(x, 22, 18, 30); }
}, [2, 1]);

function mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o }); }
function box(w, h, d, m, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
function flat(w, d, color, x, z, y = BASE_Y + 0.02) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, { roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
  return m;
}
function disc(r, color, x, z, y = BASE_Y + 0.03, seg = 48) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, seg), mat(color, { roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
  return m;
}
// Atap perisai (hip roof) dari kerucut 4 sisi.
function hipRoof(w, d, h, color, x, y, z) {
  const geo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); geo.rotateY(Math.PI / 4);
  const m = new THREE.Mesh(geo, mat(color, { flatShading: true, roughness: 0.8 }));
  m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function tree(x, z, s = 1, tone = 0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.12 * s, 0.6 * s, 6), mat('#6E5236'));
  trunk.position.y = 0.3 * s; trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62 * s, 0), mat(['#2E7D4A', '#26844B', '#3B9A5E', '#1F6A3D'][tone % 4], { flatShading: true, roughness: 0.85 }));
  crown.position.y = 1.0 * s; crown.castShadow = true;
  g.add(trunk, crown); g.position.set(x, BASE_Y, z);
  return g;
}
function car(x, z, color, rot = 0) {
  const g = new THREE.Group();
  g.add(box(0.95, 0.32, 0.48, color, 0, BASE_Y + 0.2, 0));
  g.add(box(0.55, 0.22, 0.42, '#2B3036', -0.05, BASE_Y + 0.46, 0));
  g.position.set(x, 0, z); g.rotation.y = rot;
  return g;
}

function buildCampus(world) {
  const disposables = [];
  // Lempeng tanah
  const sideM = mat('#4C8A64'); const topM = mat('#8CC79E', { roughness: 1 });
  world.add(box(36, 1, 28, [sideM, sideM, topM, sideM, sideM, sideM], 0, 0, 0));

  // Jalan raya selatan (diagonal di foto) + trotoar
  world.add(flat(36, 2.6, '#8E969D', 0, 11.6));
  world.add(flat(36, 0.5, '#D4D9DE', 0, 10.05));
  for (let x = -17; x < 18; x += 2.4) world.add(flat(1, 0.12, '#F5F7FA', x, 11.6, BASE_Y + 0.03));
  // Jalan masuk dan lingkar bundaran
  world.add(flat(3, 7, '#B9C0C7', -1, 7));
  world.add(disc(5.2, '#B9C0C7', -1, 3.4));
  world.add(disc(2.4, '#9FD0AE', -1, 3.4, BASE_Y + 0.04));
  const mon = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.3, 32), mat('#F2F2EE')); mon.position.set(-1, BASE_Y + 0.2, 3.4); mon.castShadow = true; world.add(mon);
  const mon2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 8, 32), mat('#CBD2D9')); mon2.rotation.x = Math.PI / 2; mon2.position.set(-1, BASE_Y + 0.4, 3.4); world.add(mon2);
  world.add(flat(14, 3, '#B9C0C7', 2, -1.2)); // pelataran depan gedung

  // Parkiran timur bundaran (deret mobil seperti foto)
  world.add(flat(7, 4.6, '#A8B0B7', 6.2, 3.6));
  const cc = ['#F5F7FA', '#F5F7FA', '#3E4C59', '#B03A2E', '#F5F7FA', '#9AA5B1', '#1F2933', '#F5F7FA'];
  for (let i = 0; i < 7; i++) world.add(car(3.4 + i * 0.95, 2.4, cc[i % cc.length], Math.PI / 2));
  for (let i = 0; i < 6; i++) world.add(car(3.9 + i * 0.95, 4.9, cc[(i + 3) % cc.length], Math.PI / 2));
  // Parkiran jauh di timur
  world.add(flat(5, 6, '#A8B0B7', 14.5, 4));
  for (let i = 0; i < 5; i++) world.add(car(13.2 + (i % 2) * 2.4, 2 + Math.floor(i / 2) * 1.6, cc[i], 0));

  // Kolam di barat
  const pond = new THREE.Mesh(new THREE.BoxGeometry(7, 0.2, 9), mat('#5F8F62', { roughness: 0.3, metalness: 0.1 }));
  pond.position.set(-14, BASE_Y - 0.05, 2.5); world.add(pond);
  world.add(flat(7.6, 0.3, '#D4D9DE', -14, -2.15)); world.add(flat(0.3, 9.6, '#D4D9DE', -10.35, 2.5));

  // Lapangan olahraga di barat laut
  world.add(flat(5, 3.6, '#8FC9C4', -12.5, -10.5));
  world.add(flat(4.4, 0.08, '#F5F7FA', -12.5, -10.5, BASE_Y + 0.03));

  // TOWER 2
  const T = { x: -1.5, z: -6.5, w: 8, d: 6, h: 13.5 };
  const fS = facadeTex(16); const fE = facadeTex(12); const ct = coreTex(); const st = signTex(); const wt = wallTex();
  disposables.push(fS, fE, ct, st, wt);
  const fsM = mat('#FFFFFF', { map: fS, roughness: 0.5 }); const feM = mat('#FFFFFF', { map: fE, roughness: 0.5 }); const roofM = mat('#9AA1A8');
  world.add(box(T.w, T.h, T.d, [feM, feM, roofM, roofM, fsM, fsM], T.x, BASE_Y + T.h / 2, T.z));
  // kolom servis abu muda di sisi timur
  const coreM = mat('#FFFFFF', { map: ct });
  world.add(box(2, T.h + 0.8, 3.4, [coreM, coreM, mat('#C3C9CE'), roofM, coreM, coreM], T.x + T.w / 2 + 1, BASE_Y + (T.h + 0.8) / 2, T.z + 0.6));
  // mahkota rangka putih
  const white = mat('#F5F7FA');
  const top = BASE_Y + T.h;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => world.add(box(0.25, 1.6, 0.25, white, T.x + sx * (T.w / 2 - 0.15), top + 0.8, T.z + sz * (T.d / 2 - 0.15))));
  world.add(box(T.w, 0.25, 0.25, white, T.x, top + 1.6, T.z + T.d / 2 - 0.15));
  world.add(box(T.w, 0.25, 0.25, white, T.x, top + 1.6, T.z - T.d / 2 + 0.15));
  world.add(box(0.25, 0.25, T.d, white, T.x - T.w / 2 + 0.15, top + 1.6, T.z));
  world.add(box(0.25, 0.25, T.d, white, T.x + T.w / 2 - 0.15, top + 1.6, T.z));
  world.add(box(2.6, 0.5, 2.2, '#C3C9CE', T.x + 1.4, top + 0.25, T.z - 0.6)); // mesin atap
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshBasicMaterial({ map: st }));
  sign.position.set(T.x, top + 0.9, T.z + T.d / 2 + 0.02); world.add(sign);
  // podium / lobi kaca dan kanopi masuk
  world.add(box(T.w + 1, 2.2, 1.2, mat('#5D6670', { roughness: 0.4 }), T.x, BASE_Y + 1.1, T.z + T.d / 2 + 0.6));
  world.add(box(4.4, 0.25, 3, '#3E4C59', T.x + 2.2, BASE_Y + 2.3, T.z + T.d / 2 + 2.3));
  [[0.2, 3.6], [4.2, 3.6]].forEach(([dx, dz]) => world.add(box(0.18, 2.2, 0.18, '#3E4C59', T.x + dx, BASE_Y + 1.1, T.z + dz)));

  // Pendopo atap oranye dua tingkat di depan sisi barat
  const P = { x: -8.2, z: -1.8 };
  const wallM = mat('#FFFFFF', { map: wt });
  world.add(box(7, 1.7, 4.6, [wallM, wallM, white, white, wallM, wallM], P.x, BASE_Y + 0.85, P.z));
  world.add(hipRoof(8.4, 6, 1.3, ORANGE, P.x, BASE_Y + 1.7, P.z));
  world.add(box(4.2, 0.6, 2.4, '#F2F2EE', P.x, BASE_Y + 2.75, P.z));
  world.add(hipRoof(5.2, 3.4, 1.2, ORANGE_DARK, P.x, BASE_Y + 3.0, P.z));
  // sayap barat atap oranye menempel tower (seperti foto udara kiri atas)
  world.add(box(5, 1.8, 5, wallM, -9, BASE_Y + 0.9, -8));
  world.add(hipRoof(6, 6, 1.4, ORANGE, -9, BASE_Y + 1.8, -8));

  // Deretan gedung Lab Elektro di timur (atap oranye panjang)
  [[10.5, -7.5, 11, 4.2], [12.5, -2.2, 7, 3.4], [7.5, -2.4, 3, 3]].forEach(([x, z, w, d]) => {
    world.add(box(w, 1.9, d, wallM, x, BASE_Y + 0.95, z));
    world.add(hipRoof(w + 1, d + 1.2, 1.3, ORANGE, x, BASE_Y + 1.9, z));
  });
  // gedung putih tinggi di latar barat (seperti foto depan)
  world.add(box(4.5, 8, 4, mat('#E4E7EB'), -15, BASE_Y + 4, -11));

  // Pohon: deret tepi jalan, taman selatan, sekitar kolam
  for (let x = -16.5; x <= 16.5; x += 2.2) world.add(tree(x, 9.3, 1.05, Math.abs(Math.round(x)) % 4));
  [[-6, 6.5, 1.3], [-8, 8, 1.1], [-4.5, 8.2, 1], [3.5, 7.8, 1.3], [6, 8, 1.2], [9.5, 7.6, 1.4], [11.5, 8.2, 1.1], [16, -0.5, 1.2], [16.5, 8, 1], [-16.5, -3.5, 1.1], [-16.5, 7, 1.2], [-11, 7.6, 1], [4.6, -10.8, 1], [-4.5, -11, 1.1], [16.2, -10.5, 1.2], [-6.5, 1.6, 0.8]]
    .forEach(([x, z, s], i) => world.add(tree(x, z, s, i)));

  return disposables;
}

export default function IsoMap({ sensors, facilities = [], selectedId, onSelect, onReady, className = '', controls = true, ariaLabel = 'Peta 3D kawasan Tower 2 ITS' }) {
  const wrap = useRef(null);
  const labelRefs = useRef({});
  const api = useRef(null);
  const [failed, setFailed] = useState(false);
  const [wide, setWide] = useState(false);
  const [plan, setPlan] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); }
    catch (e) { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.prepend(renderer.domElement);
    Object.assign(renderer.domElement.style, { display: 'block', touchAction: 'pan-y' });

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 300);
    scene.add(new THREE.HemisphereLight('#F4F9FD', '#8CC79E', 1.5));
    const sun = new THREE.DirectionalLight('#FFF8EC', 2.3);
    sun.position.set(-16, 30, 14); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
    scene.add(sun);

    const world = new THREE.Group(); scene.add(world);
    const texs = buildCampus(world);

    const facObjs = facilities.map((f) => {
      const g = new THREE.Group();
      g.add(box(2, 1.4, 1.8, '#F5F7FA', 0, BASE_Y + 0.7, 0));
      g.add(box(2.4, 0.22, 2.2, '#2C6E9E', 0, BASE_Y + 1.5, 0));
      g.position.set(f.pos[0], 0, f.pos[1]); world.add(g);
      return { f, g };
    });

    const glassM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false });
    const bins = {};
    sensors.forEach((s) => {
      const g = new THREE.Group(); g.position.set(s.pos[0], 0, s.pos[1]);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.95, 20), mat('#323F4B', { roughness: 0.7 }));
      body.position.y = BASE_Y + 0.48; body.castShadow = true;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.1, 20), mat('#1F2933', { roughness: 0.6 }));
      lid.position.y = BASE_Y + 1.0; lid.castShadow = true;
      const puck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.3), mat('#F5F7FA'));
      puck.position.y = BASE_Y + 1.12;
      const tubeY = BASE_Y + 1.2;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, PILLAR_H, 24, 1, true), glassM);
      glass.position.y = tubeY + PILLAR_H / 2;
      const fillMat = new THREE.MeshStandardMaterial({ color: STATUS.ok.hex, roughness: 0.45, emissive: STATUS.ok.hex, emissiveIntensity: 0.15 });
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 24), fillMat); fill.castShadow = true;
      const mark = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 6, 28), mat('#1F2933'));
      mark.rotation.x = Math.PI / 2; mark.position.y = tubeY + PILLAR_H * 0.8;
      const ping = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 40), new THREE.MeshBasicMaterial({ color: STATUS.full.hex, transparent: true, opacity: 0, depthWrite: false }));
      ping.rotation.x = -Math.PI / 2; ping.position.y = BASE_Y + 0.07;
      const sel = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.05, 40), new THREE.MeshBasicMaterial({ color: '#1F2933' }));
      sel.rotation.x = -Math.PI / 2; sel.position.y = BASE_Y + 0.06; sel.visible = false;
      const hit = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, PILLAR_H + 1.4, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = BASE_Y + (PILLAR_H + 1.4) / 2; hit.userData.id = s.id;
      g.add(body, lid, puck, glass, fill, mark, ping, sel, hit); world.add(g);
      bins[s.id] = { g, fill, fillMat, ping, sel, hit, cur: s.fill, target: s.fill, status: statusOf(s.fill, s.online), tubeY };
    });

    const reduced = prefersReduced();
    const home = new THREE.Vector3(0, 4, -1);
    const cam = { az: AZ_3D, el: ELEV_3D, zoom: 1, target: home.clone() };
    const goal = { az: AZ_3D, el: ELEV_3D, zoom: 1, target: home.clone(), plan: false };
    let dragging = false; let lastInteract = 0; let dragX = 0; let moved = 0; let halfH = 10; let aspect = 1;

    function layout() {
      const w = el.clientWidth; const h = el.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`; renderer.domElement.style.height = `${h}px`;
      aspect = w / h;
      const halfW = aspect < 0.9 ? 12.5 : aspect < 1.4 ? 18.5 : 21;
      halfH = Math.max(9, halfW / aspect);
    }
    function applyCamera(t) {
      const sway = reduced || dragging || goal.plan || t - lastInteract < 5000 || goal.zoom > 1.05 ? 0 : Math.sin(t / 6000) * 0.16;
      const a = cam.az + sway; const r = 60;
      const hh = halfH / cam.zoom;
      camera.left = -hh * aspect; camera.right = hh * aspect; camera.top = hh; camera.bottom = -hh; camera.updateProjectionMatrix();
      camera.position.set(cam.target.x + r * Math.cos(cam.el) * Math.cos(a), cam.target.y + r * Math.sin(cam.el), cam.target.z + r * Math.cos(cam.el) * Math.sin(a));
      camera.lookAt(cam.target);
    }

    const v = new THREE.Vector3();
    const place = (node, x, y, z, w, h) => {
      v.set(x, y, z).project(camera);
      const off = v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1;
      node.style.visibility = off ? 'hidden' : 'visible';
      const half = (node.offsetWidth || 0) / 2 + 6;
      const px = Math.max(half, Math.min(w - half, ((v.x + 1) / 2) * w));
      node.style.transform = `translate(-50%, -100%) translate(${px}px, ${((1 - v.y) / 2) * h}px)`;
    };
    function positionLabels() {
      const w = el.clientWidth; const h = el.clientHeight;
      Object.entries(bins).forEach(([id, b]) => { const n = labelRefs.current[id]; if (n) place(n, b.g.position.x, b.tubeY + PILLAR_H + 0.35, b.g.position.z, w, h); });
      facObjs.forEach(({ f, g }) => { const n = labelRefs.current[f.id]; if (n) place(n, g.position.x, BASE_Y + 1.8, g.position.z, w, h); });
      LANDMARKS.forEach((l) => { const n = labelRefs.current[l.id]; if (n) place(n, l.pos[0], goal.plan ? BASE_Y + 0.5 : l.pos[1], l.pos[2], w, h); });
    }

    let raf = 0; let running = false;
    const ease = reduced ? 1 : 0.1;
    function frame(t) {
      let moving = false;
      Object.values(bins).forEach((b) => {
        const d = b.target - b.cur;
        if (Math.abs(d) > 0.05) { b.cur += reduced ? d : d * 0.08; moving = true; } else b.cur = b.target;
        const hgt = Math.max(0.04, (b.cur / 100) * PILLAR_H);
        b.fill.scale.y = hgt; b.fill.position.y = b.tubeY + hgt / 2;
        const col = STATUS[b.status].hex; b.fillMat.color.set(col); b.fillMat.emissive.set(col);
        if (b.status === 'full' && !reduced) { const p = (t % 1800) / 1800; b.ping.scale.setScalar(1 + p * 1.6); b.ping.material.opacity = 0.6 * (1 - p); }
        else { b.ping.material.opacity = b.status === 'full' ? 0.5 : 0; b.ping.scale.setScalar(1.2); }
      });
      // kamera menuju tujuan
      const stepTo = (k) => { const d = goal[k] - cam[k]; if (Math.abs(d) > 0.0008) { cam[k] += d * ease; moving = true; } else cam[k] = goal[k]; };
      if (!dragging) stepTo('az'); stepTo('el'); stepTo('zoom');
      if (cam.target.distanceTo(goal.target) > 0.01) { cam.target.lerp(goal.target, ease); moving = true; } else cam.target.copy(goal.target);
      applyCamera(t);
      renderer.render(scene, camera);
      positionLabels();
      const keep = !document.hidden && (!reduced || moving || dragging);
      if (keep) raf = requestAnimationFrame(frame); else running = false;
    }
    function kick() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }

    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
    const onDown = (e) => { dragging = true; dragX = e.clientX; moved = 0; kick(); };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx);
      if (!goal.plan) { cam.az = Math.max(AZ_3D - 0.9, Math.min(AZ_3D + 0.9, cam.az - dx * 0.006)); goal.az = cam.az; }
      lastInteract = performance.now();
    };
    const onUp = (e) => {
      if (!dragging) return; dragging = false; lastInteract = performance.now();
      if (moved < 6) {
        const r = renderer.domElement.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hits = ray.intersectObjects(Object.values(bins).map((b) => b.hit));
        if (hits[0]) api.current?.onSelect?.(hits[0].object.userData.id);
      }
      kick();
    };
    const onWheel = (e) => {
      if (!e.ctrlKey && window.innerWidth < 1024) return;
      e.preventDefault(); goal.zoom = Math.max(0.8, Math.min(3, goal.zoom * (e.deltaY > 0 ? 0.9 : 1.1))); lastInteract = performance.now(); kick();
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    const ro = new ResizeObserver(() => { layout(); setWide(el.clientWidth >= 900); kick(); });
    ro.observe(el);
    const onVis = () => { if (!document.hidden) kick(); };
    document.addEventListener('visibilitychange', onVis);

    layout(); kick();
    let lastSel = null;
    api.current = {
      onSelect,
      update(list, selected) {
        list.forEach((s) => { const b = bins[s.id]; if (!b) return; b.target = s.online ? s.fill : 0; b.status = statusOf(s.fill, s.online); b.sel.visible = s.id === selected; });
        if (selected !== lastSel) {
          lastSel = selected;
          const b = selected && bins[selected];
          if (b) { goal.target.set(b.g.position.x, 2.5, b.g.position.z); goal.zoom = Math.max(goal.zoom, 1.6); }
          else { goal.target.copy(home); goal.zoom = 1; }
        }
        kick();
      },
      zoom(f) { goal.zoom = Math.max(0.8, Math.min(3, goal.zoom * f)); lastInteract = performance.now(); kick(); },
      reset() { goal.target.copy(home); goal.zoom = 1; goal.az = goal.plan ? AZ_PLAN : AZ_3D; kick(); },
      setPlan(p) { goal.plan = p; goal.el = p ? ELEV_PLAN : ELEV_3D; goal.az = p ? AZ_PLAN : AZ_3D; kick(); },
    };
    onReady?.();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp);
      document.removeEventListener('visibilitychange', onVis);
      scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; (Array.isArray(m) ? m : [m]).forEach((x) => { x?.map?.dispose(); x?.dispose?.(); }); });
      texs.forEach((t) => t.dispose()); renderer.dispose(); renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (api.current) { api.current.onSelect = onSelect; api.current.update(sensors, selectedId); } }, [sensors, selectedId, onSelect]);
  useEffect(() => { api.current?.setPlan(plan); }, [plan]);

  if (failed) return <IsoFallback sensors={sensors} selectedId={selectedId} onSelect={onSelect} className={className} />;

  const ctrlBtn = 'inline-flex h-10 w-10 md:h-11 md:w-11 items-center justify-center text-asphalt-900 transition-colors hover:bg-asphalt-50';
  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`} role="region" aria-label={ariaLabel}>
      {LANDMARKS.map((l) => (
        <span key={l.id} ref={(n) => (labelRefs.current[l.id] = n)} aria-hidden
          className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-sm bg-white/85 px-2 py-0.5 text-xs font-semibold text-asphalt-700 ${wide || plan ? '' : 'hidden'}`}>
          {l.name}
        </span>
      ))}
      {facilities.map((f) => (
        <span key={f.id} ref={(n) => (labelRefs.current[f.id] = n)} className="pointer-events-none absolute left-0 top-0 flex items-center gap-1 whitespace-nowrap rounded-full bg-sky-700 p-1.5 text-xs font-bold text-white md:px-2.5 md:py-1">
          <Recycle className="h-3.5 w-3.5" aria-hidden /><span className="sr-only md:not-sr-only">{f.name}</span>
        </span>
      ))}
      {sensors.map((s) => {
        const st = statusOf(s.fill, s.online); const on = s.id === selectedId;
        return (
          <button key={s.id} ref={(n) => (labelRefs.current[s.id] = n)} onClick={() => onSelect?.(s.id)}
            aria-label={`${s.name}, ${s.online ? `${Math.round(s.fill)} persen` : 'offline'}, ${STATUS[st].label}`}
            className={`absolute left-0 top-0 flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-2 pr-3 text-xs font-bold shadow-float transition-colors ${on ? 'z-10 bg-asphalt-900 text-white' : 'bg-white text-asphalt-900 hover:bg-asphalt-50'}`}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS[st].hex }} aria-hidden />
            <span className="num text-sm">{s.online ? `${Math.round(s.fill)}%` : '—'}</span>
            {(wide || on) && <span className={`font-semibold ${on ? 'text-white/80' : 'text-asphalt-600'}`}>{s.name}</span>}
          </button>
        );
      })}
      {controls && (
        <div className="absolute bottom-10 right-3 z-10 flex items-end gap-2 md:right-4 md:flex-col lg:bottom-6 lg:right-6">
          <div className="flex overflow-hidden rounded-full bg-white shadow-float" role="group" aria-label="Tampilan peta">
            <button onClick={() => setPlan(false)} aria-pressed={!plan} className={`inline-flex h-10 items-center gap-1.5 px-3 text-sm font-semibold transition-colors md:h-11 ${!plan ? 'bg-asphalt-900 text-white' : 'text-asphalt-900 hover:bg-asphalt-50'}`}><Box className="h-4 w-4" aria-hidden />3D</button>
            <button onClick={() => setPlan(true)} aria-pressed={plan} className={`inline-flex h-10 items-center gap-1.5 px-3 text-sm font-semibold transition-colors md:h-11 ${plan ? 'bg-asphalt-900 text-white' : 'text-asphalt-900 hover:bg-asphalt-50'}`}><MapIcon className="h-4 w-4" aria-hidden />Denah</button>
          </div>
          <div className="flex overflow-hidden rounded-full bg-white shadow-float md:flex-col">
            <button onClick={() => api.current?.zoom(1.25)} aria-label="Perbesar" className={`${ctrlBtn} hidden md:inline-flex`}><Plus className="h-5 w-5" aria-hidden /></button>
            <button onClick={() => api.current?.zoom(0.8)} aria-label="Perkecil" className={`${ctrlBtn} hidden border-y border-asphalt-200 md:inline-flex`}><Minus className="h-5 w-5" aria-hidden /></button>
            <button onClick={() => { api.current?.reset(); onSelect?.(null); }} aria-label="Kembali ke tampilan awal" className={ctrlBtn}><RotateCcw className="h-5 w-5" aria-hidden /></button>
          </div>
        </div>
      )}
    </div>
  );
}

function IsoFallback({ sensors, selectedId, onSelect, className }) {
  return (
    <div className={`flex items-end justify-center gap-8 bg-sky-200 p-8 ${className}`}>
      {sensors.map((s) => {
        const st = statusOf(s.fill, s.online);
        return (
          <button key={s.id} onClick={() => onSelect?.(s.id)} className={`flex flex-col items-center gap-2 rounded-md p-2 ${s.id === selectedId ? 'bg-white' : ''}`}>
            <div className="relative h-32 w-6 overflow-hidden rounded-full bg-white/70 ring-1 ring-asphalt-400">
              <div className="absolute inset-x-0 bottom-0" style={{ height: `${s.fill}%`, background: STATUS[st].hex }} />
            </div>
            <span className="num text-sm font-bold">{Math.round(s.fill)}%</span>
            <span className="text-xs font-semibold text-asphalt-600">{s.name}</span>
          </button>
        );
      })}
    </div>
  );
}
