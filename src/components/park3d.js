// Model 3D InfinITS Park (Danau 8 ITS) tanpa React, dipakai aplikasi dan video Remotion.
import * as THREE from 'three';

export const PILLAR_H = 4.2;
export const BASE_Y = 0.5;
export const WATER = '#3F6B57';
export const BRICK = '#C47E66';
export const CONCRETE = '#D9C8BE';
export const RAIL = '#2563A8';

// Danau 8 berbentuk angka 8 / infinity: lobus utara (Bendungan 8) dan lobus selatan (Danau 8).
export const LAKE = [
  { cx: -1.5, cz: -6.6, rx: 5.2, rz: 5.6 },
  { cx: -0.5, cz: 4.4, rx: 7.2, rz: 6.0 },
];
const inLake = (x, z, pad = 0) => LAKE.some((l) => ((x - l.cx) / (l.rx + pad)) ** 2 + ((z - l.cz) / (l.rz + pad)) ** 2 <= 1);

export const LANDMARKS = [
  { id: 'lm-d8', name: 'Danau 8', pos: [-1, 1.2, 5] },
  { id: 'lm-b8', name: 'Bendungan 8', pos: [-1.5, 1.6, -12.6] },
  { id: 'lm-amf', name: 'Amfiteater', pos: [-3, 2.2, 11.6] },
  { id: 'lm-drm', name: 'Dermaga sains', pos: [5.6, 1.4, 2.6] },
  { id: 'lm-dorm', name: 'International Dormitory', pos: [16.2, 8.6, -3] },
  { id: 'lm-t2', name: 'Tower 2 ITS', pos: [16.2, 12.8, -12.2] },
  { id: 'lm-gw', name: 'Gateway LoRaWAN (rencana)', pos: [16.2, 16.6, -12.2] },
];

export const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const facadeTex = () => canvasTex(128, 512, (g) => {
  g.fillStyle = '#3A4047'; g.fillRect(0, 0, 128, 512);
  for (let y = 0; y < 512; y += 40) { g.fillStyle = '#4C5661'; g.fillRect(0, y + 5, 128, 30); g.fillStyle = '#2B3036'; g.fillRect(0, y, 128, 5); }
  for (let x = 0; x <= 128; x += 16) { g.fillStyle = x % 48 === 0 ? '#8A939C' : '#5D6670'; g.fillRect(x - 1, 0, 3, 512); }
});
const dormTex = () => canvasTex(128, 256, (g) => {
  g.fillStyle = '#EDEDEA'; g.fillRect(0, 0, 128, 256);
  for (let y = 12; y < 256; y += 36) for (let x = 10; x < 128; x += 28) { g.fillStyle = '#6B7A88'; g.fillRect(x, y, 16, 18); }
});
// Papan "infinITS Park": huruf biru dan kuning seperti di foto.
const signTex = () => canvasTex(640, 200, (g) => {
  g.clearRect(0, 0, 640, 200);
  g.font = '900 104px "Plus Jakarta Sans Variable", sans-serif'; g.textBaseline = 'alphabetic';
  g.lineWidth = 10; g.strokeStyle = '#FFFFFF'; g.lineJoin = 'round';
  const w1 = g.measureText('infinITS').width; const w2 = g.measureText('Park').width;
  const x0 = (640 - w1 - w2 - 16) / 2;
  g.strokeText('infinITS', x0, 150); g.fillStyle = '#2563A8'; g.fillText('infinITS', x0, 150);
  g.strokeText('Park', x0 + w1 + 16, 158); g.fillStyle = '#F2B705'; g.fillText('Park', x0 + w1 + 16, 158);
});

export function mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o }); }
export function box(w, h, d, m, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
export function flat(w, d, color, x, z, y = BASE_Y + 0.02) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, { roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
  return m;
}
function ellipse(l, pad, color, y, o = {}) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 72), mat(color, { roughness: 1, ...o }));
  m.rotation.x = -Math.PI / 2; m.scale.set(l.rx + pad, l.rz + pad, 1); m.position.set(l.cx, y, l.cz); m.receiveShadow = true;
  return m;
}
// Pagar biru di tepi danau, hanya bagian yang tidak masuk lobus lain.
function railing(world, l, other, from, to) {
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const a = from + (to - from) * (i / 80);
    const x = l.cx + Math.cos(a) * (l.rx + 0.15); const z = l.cz + Math.sin(a) * (l.rz + 0.15);
    if (((x - other.cx) / other.rx) ** 2 + ((z - other.cz) / other.rz) ** 2 < 1.15) continue;
    pts.push(new THREE.Vector3(x, BASE_Y + 0.55, z));
  }
  if (pts.length < 2) return;
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.05, 6), mat(RAIL, { roughness: 0.5 }));
  world.add(rail);
  const postGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.55, 5); const postM = mat(RAIL);
  pts.forEach((p, i) => { if (i % 3) return; const post = new THREE.Mesh(postGeo, postM); post.position.set(p.x, BASE_Y + 0.28, p.z); world.add(post); });
}
function frame(world, x, z, w, h, color, rotY = 0) {
  const g = new THREE.Group(); const m = mat(color, { roughness: 0.5 });
  g.add(box(0.12, h, 0.12, m, -w / 2, BASE_Y + h / 2, 0)); g.add(box(0.12, h, 0.12, m, w / 2, BASE_Y + h / 2, 0));
  g.add(box(w + 0.12, 0.12, 0.12, m, 0, BASE_Y + h, 0));
  g.position.set(x, 0, z); g.rotation.y = rotY; world.add(g);
}
// angka acak deterministik supaya pohon selalu di tempat yang sama
export function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

export function buildPark(world, avoid = []) {
  const disposables = [];
  const sideM = mat('#4C8A64'); const topM = mat('#86C49A', { roughness: 1 });
  world.add(box(36, 1, 32, [sideM, sideM, topM, sideM, sideM, sideM], 0, 0, 0));

  // Jalan: barat, timur, selatan (seperti foto udara)
  world.add(flat(2.2, 32, '#8E969D', -15.6, 0));
  world.add(flat(2.4, 32, '#8E969D', 13.2, 0));
  world.add(flat(36, 2.6, '#8E969D', 0, 14));
  for (let x = -17; x < 18; x += 2.4) world.add(flat(1, 0.12, '#F5F7FA', x, 14, BASE_Y + 0.03));
  for (let z = -15; z < 13; z += 2.4) { world.add(flat(0.12, 1, '#F5F7FA', -15.6, z, BASE_Y + 0.03)); world.add(flat(0.12, 1, '#F5F7FA', 13.2, z, BASE_Y + 0.03)); }

  // Jogging track bata mengelilingi danau, lalu air
  LAKE.forEach((l) => world.add(ellipse(l, 1.3, BRICK, BASE_Y + 0.015)));
  LAKE.forEach((l) => world.add(ellipse(l, 0.25, '#D4D9DE', BASE_Y + 0.02)));
  const waterM = { roughness: 0.25, metalness: 0.05 };
  LAKE.forEach((l) => world.add(ellipse(l, 0, WATER, BASE_Y + 0.03, waterM)));
  railing(world, LAKE[1], LAKE[0], -Math.PI * 0.35, Math.PI * 1.0);
  railing(world, LAKE[0], LAKE[1], Math.PI * 0.9, Math.PI * 2.1);

  // Bendungan 8 di ujung utara
  world.add(box(4, 0.5, 1, CONCRETE, LAKE[0].cx, BASE_Y + 0.25, LAKE[0].cz - LAKE[0].rz - 0.6));
  // Jembatan kecil di pinggang angka 8
  world.add(box(1.4, 0.2, 2.6, '#9A6B47', 3.2, BASE_Y + 0.25, -1.2));

  // Amfiteater (tribun) di tepi selatan
  for (let i = 0; i < 4; i++) world.add(box(9 - i * 0.4, 0.22 * (i + 1), 0.7, CONCRETE, -3, BASE_Y + 0.11 * (i + 1), 10.9 + i * 0.7));

  // Plaza dan papan infinITS Park di tenggara
  world.add(flat(6, 4, BRICK, 7.6, 9.6, BASE_Y + 0.025));
  const base = box(4.6, 0.7, 0.9, '#F2F2EE', 7.4, BASE_Y + 0.35, 9.4); world.add(base);
  world.add(box(4.6, 0.12, 0.92, RAIL, 7.4, BASE_Y + 0.55, 9.4));
  const st = signTex(); disposables.push(st);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.45), new THREE.MeshStandardMaterial({ map: st, transparent: true, side: THREE.DoubleSide, roughness: 0.6 }));
  sign.position.set(7.4, BASE_Y + 1.45, 9.4); sign.castShadow = true; world.add(sign);

  // Dermaga sains + kapal uji coba
  world.add(box(3, 0.15, 0.9, '#9A6B47', 5.4, BASE_Y + 0.1, 3));
  const boat = new THREE.Group();
  boat.add(box(1.4, 0.3, 0.55, '#F5F7FA', 0, BASE_Y + 0.15, 0)); boat.add(box(0.5, 0.25, 0.4, RAIL, -0.2, BASE_Y + 0.42, 0));
  boat.position.set(3.4, 0, 4.1); boat.rotation.y = 0.4; world.add(boat);

  // Fitness outdoor (paving abu, alat biru-abu)
  world.add(flat(4, 3, '#C9CED3', 7.4, -2.6, BASE_Y + 0.025));
  [[6.2, -3.4], [7.4, -3.4], [8.6, -3.4], [6.8, -1.8], [8.2, -1.8]].forEach(([x, z]) => {
    world.add(box(0.1, 1, 0.1, '#8FA3B5', x, BASE_Y + 0.5, z)); world.add(box(0.6, 0.08, 0.08, '#8FA3B5', x, BASE_Y + 0.95, z));
  });
  // Playground: rangka ayunan kuning dan biru di atas dek kayu
  world.add(flat(3.4, 2.6, '#9A6B47', 6.4, -8.2, BASE_Y + 0.03));
  frame(world, 6.2, -8.6, 2.2, 1.6, RAIL); frame(world, 6.6, -7.8, 1.8, 1.4, '#F2B705', 0.3);
  // Koleksi batu alam di sisi barat
  world.add(flat(3, 3, '#C9CED3', -10.2, 2.4, BASE_Y + 0.025));
  [[-10.6, 2], [-9.6, 3], [-10.2, 3.2]].forEach(([x, z], i) => {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + i * 0.12, 0), mat('#3E4C59', { flatShading: true }));
    r.position.set(x, BASE_Y + 0.35, z); r.scale.y = 1.5; r.castShadow = true; world.add(r);
  });

  // International Dormitory (timur) dan Tower 2 (timur laut, latar belakang)
  const dt = dormTex(); const ft = facadeTex(); disposables.push(dt, ft);
  const dM = mat('#FFFFFF', { map: dt }); const dRoof = mat('#C9CED3');
  world.add(box(3, 7, 5, [dM, dM, dRoof, dRoof, dM, dM], 16.2, BASE_Y + 3.5, -3));
  world.add(box(3, 5, 4, [dM, dM, dRoof, dRoof, dM, dM], 16.2, BASE_Y + 2.5, 3.5));
  const fM = mat('#FFFFFF', { map: ft, roughness: 0.5 }); const tRoof = mat('#9AA1A8');
  world.add(box(3.4, 11, 3.2, [fM, fM, tRoof, tRoof, fM, fM], 16.2, BASE_Y + 5.5, -12.2));
  const white = mat('#F5F7FA');
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => world.add(box(0.18, 1.1, 0.18, white, 16.2 + sx * 1.6, BASE_Y + 11.55, -12.2 + sz * 1.5)));
  world.add(box(3.4, 0.18, 3.2, white, 16.2, BASE_Y + 12.1, -12.2));
  // Gateway LoRaWAN (rencana) di atap Tower 2: kotak gateway + tiang + antena
  world.add(box(0.9, 0.6, 0.6, '#F5F7FA', 16.6, BASE_Y + 11.3, -12.6));
  world.add(box(0.12, 2.6, 0.12, '#9AA5B1', 15.8, BASE_Y + 12.3, -12.2));
  const gwAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.6, 10), mat('#1F2933'));
  gwAnt.position.set(15.8, BASE_Y + 14.4, -12.2); gwAnt.castShadow = true; world.add(gwAnt);

  // Pohon rimbun di sekeliling danau (instanced supaya ringan)
  const rand = rng(8);
  const spots = [];
  for (let i = 0; i < 900 && spots.length < 120; i++) {
    const x = -17 + rand() * 29; const z = -15.5 + rand() * 28;
    if (inLake(x, z, 1.6)) continue;                       // air + jogging track
    if (x > 4.4 && x < 10.8 && z > 7.4 && z < 11.8) continue; // plaza
    if (x > 5 && x < 9.8 && z > -4.4 && z < -0.8) continue;   // fitness
    if (x > 4.4 && x < 8.4 && z > -9.8 && z < -6.6) continue; // playground
    if (x > -8.4 && x < 2.4 && z > 10 && z < 13) continue;    // amfiteater
    if (x > -11.8 && x < -8.6 && z > 0.8 && z < 4) continue;  // batu alam
    if (x > -10.4 && x < -6.6 && z > 10.4 && z < 13) continue;// bank sampah
    if (avoid.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 4)) continue;     // sekitar sensor
    if (spots.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 1.4)) continue;
    spots.push([x, z, 0.8 + rand() * 0.7]);
  }
  const trunkGeo = new THREE.CylinderGeometry(0.1, 0.13, 0.7, 6);
  const crownGeo = new THREE.IcosahedronGeometry(0.75, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, mat('#6E5236'), spots.length);
  const crowns = new THREE.InstancedMesh(crownGeo, mat('#FFFFFF', { flatShading: true, roughness: 0.85 }), spots.length);
  const tones = ['#2E7D4A', '#26844B', '#3B9A5E', '#1F6A3D', '#357F45'].map((c) => new THREE.Color(c));
  const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3(); const p = new THREE.Vector3();
  spots.forEach(([x, z, s], i) => {
    m4.compose(p.set(x, BASE_Y + 0.35 * s, z), q, sc.set(s, s, s)); trunks.setMatrixAt(i, m4);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i); m4.compose(p.set(x, BASE_Y + 1.15 * s, z), q, sc.set(s * 1.1, s, s * 1.1)); crowns.setMatrixAt(i, m4); q.identity();
    crowns.setColorAt(i, tones[i % tones.length]);
  });
  trunks.castShadow = crowns.castShadow = true;
  world.add(trunks, crowns);

  return disposables;
}

