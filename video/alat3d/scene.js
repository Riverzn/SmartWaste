// SmartWaste (Kelompok 11) - exploded view + fill simulation, versi LoRaWAN. Units are cm.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 1920, H = 1080;
const INK = '#232323', GREEN = '#4caf5a', CREAM = '#f2f0e8', AMBER = '#e5a92f', RED = '#d9534a';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const out = document.createElement('canvas');
out.width = W; out.height = H;
const g = out.getContext('2d');

const scene = new THREE.Scene();
scene.background = new THREE.Color(CREAM);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(30, 60, 40);
scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8a8570, 0.5));
const camera = new THREE.PerspectiveCamera(30, W / H, 1, 2000);

const M = (color, rough = 0.55, metal = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const black = M(0x1b1b1d, 0.45), steel = M(0xc4c7cc, 0.3, 0.9), gold = M(0xd8b04a, 0.3, 0.9);
const pcbBlue = M(0x1d3a5f, 0.5), pcbGreen = M(0x1f6b45, 0.5), pcbDark = M(0x17191f, 0.5);

function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const rbox = (w, h, d, r = 0.2) => new RoundedBoxGeometry(w, h, d, 3, r);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (a, b, h, s = 40, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open);
const group = (parent = scene) => { const o = new THREE.Group(); parent.add(o); return o; };

// ---------- trash bin ----------
const BIN_H = 70, LID_Y = BIN_H; // underside of lid
const bin = group();
const binMat = M(0x3f9a4f, 0.5, 0, { transparent: true, side: THREE.DoubleSide });
add(bin, cyl(20, 16, BIN_H, 64, true), binMat, 0, BIN_H / 2);
add(bin, cyl(16, 16, 1, 64), binMat, 0, 0.5);
const rimMat = M(0x327f40, 0.5);
const rim = add(bin, new THREE.TorusGeometry(20.2, 0.8, 12, 80), rimMat, 0, BIN_H);
rim.rotation.x = Math.PI / 2;
const lid = group();
const lidMat = M(0x46a857, 0.45, 0, { transparent: true });
add(lid, cyl(21, 21.4, 2.2, 64), lidMat, 0, 1.1);

// ---------- ground shadow ----------
const sc = document.createElement('canvas'); sc.width = sc.height = 256;
const sx = sc.getContext('2d');
const grad = sx.createRadialGradient(128, 128, 10, 128, 128, 128);
grad.addColorStop(0, 'rgba(0,0,0,.32)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
sx.fillStyle = grad; sx.fillRect(0, 0, 256, 256);
const shadow = add(scene, new THREE.PlaneGeometry(80, 80),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }), 0, 0.05);
shadow.rotation.x = -Math.PI / 2;

// ---------- electronics unit (origin = top surface of lid) ----------
const unit = group();
const caseMat = M(0xd9d7cf, 0.45);
const base = group(unit);
add(base, rbox(19, 0.6, 13, 0.25), caseMat, 0, 0.3);
for (const s of [-1, 1]) {
  add(base, rbox(19, 3, 0.5), caseMat, 0, 1.8, s * 6.25);
  add(base, rbox(0.5, 3, 13), caseMat, s * 9.25, 1.8, 0);
}
const cover = group(unit);
const coverMat = M(0xe6e4dc, 0.4, 0, { transparent: true });
add(cover, rbox(19.4, 3.2, 13.4, 0.7), coverMat, 0, 4.9);
add(cover, rbox(19.5, 0.35, 13.5, 0.15), black, 0, 3.3); // gasket
for (const x of [-8.4, 8.4]) for (const z of [-5.4, 5.4]) add(cover, cyl(0.45, 0.45, 0.35, 20), steel, x, 6.6, z);
add(cover, rbox(6, 0.12, 1.6, 0.05), M(0x4caf5a, 0.5), 0, 6.55, 1.5);

// PCB + jumper wires (the wires are rebuilt every frame)
const pcb = group(unit);
add(pcb, box(17, 0.25, 6.6), M(0x8a6b3a, 0.7), 0, 0.75, 2.6);
for (let i = -15; i <= 15; i++) for (let j = 0; j < 6; j++) add(pcb, cyl(0.09, 0.09, 0.06, 8), gold, i * 0.54, 0.9, 0.2 + j * 1.0);

// ESP32 DevKit V1
const esp = group(unit);
esp.position.set(5.4, 1.5, 2.6);
add(esp, box(2.9, 0.18, 5.3), pcbDark);
add(esp, rbox(1.9, 0.35, 2.3, 0.08), steel, 0, 0.27, -0.9);
add(esp, box(1.9, 0.04, 0.8), gold, 0, 0.12, -2.25); // antenna
add(esp, rbox(0.8, 0.3, 0.6, 0.05), steel, 0, 0.24, 2.45); // USB
add(esp, box(0.8, 0.2, 0.8), black, -0.2, 0.2, 1.1);
for (const s of [-0.85, 0.85]) add(esp, rbox(0.4, 0.3, 0.4, 0.05), steel, s, 0.24, 2.0);
for (const s of [-1.28, 1.28]) {
  add(esp, box(0.25, 0.3, 3.9), black, s, -0.22, 0);
  for (let i = 0; i < 15; i++) add(esp, box(0.09, 0.9, 0.09), gold, s, -0.3, -1.8 + i * 0.26);
}
add(esp, box(0.15, 0.08, 0.3), M(0x55ccff, 0.3, 0, { emissive: 0x2288ff }), 0.9, 0.13, 0.9);

// Buck converter
const buck = group(unit);
buck.position.set(0.6, 1.4, 2.8);
add(buck, box(4.3, 0.18, 2.2), pcbBlue);
add(buck, rbox(1.2, 0.8, 1.2, 0.25), M(0x55575c, 0.6, 0.3), 0.6, 0.5, 0);
for (const x of [-1.55, 1.75]) { add(buck, cyl(0.45, 0.45, 1.1, 24), steel, x, 0.65, -0.35); add(buck, cyl(0.47, 0.47, 0.15, 24), black, x, 1.22, -0.35); }
add(buck, box(0.8, 0.6, 0.7), M(0x2b6fd1, 0.4), -0.5, 0.4, 0.55);
add(buck, cyl(0.16, 0.16, 0.12, 12), gold, -0.5, 0.75, 0.55);
add(buck, box(0.7, 0.3, 0.7), black, -0.5, 0.25, -0.5);

// Charger / BMS module 2S
const chg = group(unit);
chg.position.set(-5.4, 1.4, 2.8);
add(chg, box(4.4, 0.18, 2.4), pcbGreen);
add(chg, rbox(0.9, 0.4, 1.1, 0.12), steel, -2.0, 0.28, 0);
for (let i = 0; i < 3; i++) add(chg, box(0.8, 0.3, 0.6), black, -0.6 + i * 1.1, 0.23, -0.5);
for (let i = 0; i < 4; i++) add(chg, box(0.35, 0.18, 0.2), M(0x9a7b50), -0.7 + i * 0.6, 0.18, 0.6);
add(chg, box(0.2, 0.1, 0.2), M(0xff4444, 0.3, 0, { emissive: 0x881111 }), 1.8, 0.14, 0.7);

// 2 x 18650 in series, with holder
const batt = group(unit);
batt.position.set(0, 1.85, -3.0);
add(batt, rbox(7.6, 0.4, 4.6, 0.15), black, 0, -1.05, 0);
for (const s of [-1, 1]) add(batt, box(0.4, 1.6, 4.6), black, s * 3.55, -0.35, 0);
const sleeve = M(0x2e7d46, 0.35);
[[-1.05, 1], [1.05, -1]].forEach(([z, dir]) => {
  const c = add(batt, cyl(0.93, 0.93, 6.3, 36), sleeve, 0, 0, z); c.rotation.z = Math.PI / 2;
  const a = add(batt, cyl(0.94, 0.94, 0.25, 36), steel, dir * 3.2, 0, z); a.rotation.z = Math.PI / 2;
  const b = add(batt, cyl(0.35, 0.35, 0.3, 24), steel, dir * 3.4, 0, z); b.rotation.z = Math.PI / 2;
  add(batt, box(1.6, 0.04, 0.5), M(0xf2f0e8), 0, 0.94, z);
});

// LoRa RFM95W (SX1276) 920 MHz di breakout, kabel SPI ke ESP32
const lora = group(unit);
lora.position.set(6.6, 1.4, -3.0);
add(lora, box(3.2, 0.18, 3.2), M(0x1f4e79, 0.5));
add(lora, rbox(1.7, 0.3, 1.7, 0.06), steel, -0.3, 0.24, 0);   // RFM95W shield
for (let i = 0; i < 8; i++) add(lora, box(0.18, 0.05, 0.12), gold, -1.45, 0.11, -1.2 + i * 0.34);
add(lora, cyl(0.32, 0.32, 0.45, 20), gold, 1.15, 0.3, 1.0);       // konektor u.FL/SMA
add(lora, box(0.25, 0.08, 0.25), M(0x55ff99, 0.3, 0, { emissive: 0x22aa55 }), 1.1, 0.14, -1.1);
// antena LoRa keluar dari atas casing (ikut tutup casing saat dibongkar)
const ant = group(cover);
ant.position.set(6.6, 6.5, -3.0);
add(ant, cyl(0.55, 0.55, 0.9, 24), steel, 0, 0.45);
add(ant, cyl(0.42, 0.3, 9.5, 24), M(0x1b1b1d, 0.5), 0, 5.6);
add(ant, cyl(0.3, 0.3, 0.3, 24), M(0x1b1b1d, 0.5), 0, 10.4);

// A02YYUW waterproof ultrasonic probe, face looking down through the lid
const sensor = group(unit);
const sensorBody = M(0x202124, 0.4);
add(sensor, cyl(1.5, 1.5, 0.9, 40), sensorBody, 0, -0.3);
add(sensor, cyl(1.15, 1.15, 3.2, 40), sensorBody, 0, -2.3);
for (let i = 0; i < 8; i++) { const t = add(sensor, new THREE.TorusGeometry(1.17, 0.07, 8, 40), sensorBody, 0, -1.1 - i * 0.22); t.rotation.x = Math.PI / 2; }
add(sensor, cyl(1.7, 1.7, 0.5, 6), black, 0, -3.0); // nut
add(sensor, cyl(1.4, 1.25, 0.9, 40), sensorBody, 0, -4.3);
add(sensor, cyl(0.95, 0.95, 0.1, 40), M(0x8f9499, 0.3, 0.7), 0, -4.78);
const ring = add(sensor, new THREE.TorusGeometry(1.05, 0.12, 10, 40), steel, 0, -4.76); ring.rotation.x = Math.PI / 2;

const wireGroup = group(unit);
const wireMats = [0xd9433b, 0x222222, 0xe8b923, 0x2f7fd1].map((c) => M(c, 0.45));
function wire(mat, pts, r = 0.11) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  add(wireGroup, new THREE.TubeGeometry(curve, 40, r, 8), mat);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rebuildWires(e) {
  wireGroup.children.forEach((c) => c.geometry.dispose());
  wireGroup.clear();
  const at = (o, x, y, z) => o.position.clone().add(V(x, y, z));
  const link = (m, a, b, lift) => wire(m, [a, a.clone().lerp(b, 0.25).add(V(0, lift, 0)), a.clone().lerp(b, 0.75).add(V(0, lift, 0)), b]);
  const sag = 1.1 + e * 0.6;
  link(wireMats[0], at(batt, -3.6, -0.2, -0.6), at(chg, -1.0, 0.2, -1.0), sag);
  link(wireMats[1], at(batt, -3.6, -0.6, 0.6), at(chg, -0.2, 0.2, -1.0), sag * 0.7);
  link(wireMats[0], at(chg, 2.0, 0.2, 0.3), at(buck, -2.0, 0.2, 0.3), sag);
  link(wireMats[1], at(chg, 2.0, 0.2, 0.9), at(buck, -2.0, 0.2, 0.9), sag * 0.6);
  link(wireMats[0], at(buck, 2.0, 0.2, 0.4), at(esp, -1.3, 0.1, 1.6), sag);
  link(wireMats[1], at(buck, 2.0, 0.2, 0.9), at(esp, -1.3, 0.1, 2.1), sag * 0.6);
  // SPI ESP32 <-> LoRa (SCK, MISO, MOSI, NSS) + kabel antena
  [0x8e44ad, 0x16a085, 0xe67e22, 0x2c3e50].forEach((c, i) => {
    link(M(c, 0.45), at(esp, 0.6 - i * 0.4, 0.1, -2.5), at(lora, -1.45, 0.1, -1.0 + i * 0.6), sag * 0.8);
  });
  wire(M(0x111111, 0.5), [at(lora, 1.15, 0.5, 1.0), at(lora, 1.15, 2.0 + e * 4, 1.0), cover.position.clone().add(ant.position).add(V(0, -0.2, 0))], 0.09);
  // sensor cable: VCC, GND, RX, TX
  const top = sensor.position.clone().add(V(0, 0.2, 0));
  wireMats.forEach((m, i) => {
    const end = at(esp, 1.3, 0.1, -0.2 + i * 0.4);
    const off = V((i - 1.5) * 0.28, 0, 0);
    wire(m, [top.clone().add(off), top.clone().add(off).add(V(0, 1.6, 0)), top.clone().lerp(end, 0.55).add(V(2.0, 1.6 + i * 0.15, 0)), end], 0.08);
  });
}

// ---------- simulation: fill, ultrasonic waves ----------
const trash = group();
const trashMats = [0x8c7b62, 0x6f7d8c, 0xb6a98c, 0x58705a, 0x9a5a4a, 0xcfcabb].map((c) => M(c, 0.85));
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const bits = [];
for (let i = 0; i < 520; i++) {
  const y = (i / 520) * 61 + 2;
  const R = 15.5 + (y / BIN_H) * 3.2;
  const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * (R - 2.6);
  const geo = i % 3 ? new THREE.IcosahedronGeometry(1.6 + rnd() * 1.6, 0) : rbox(2.5 + rnd() * 3, 1.5 + rnd() * 2, 2 + rnd() * 3, 0.3);
  const m = add(trash, geo, trashMats[i % 6], Math.cos(a) * rr, y, Math.sin(a) * rr);
  m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
  bits.push(m);
}
const waves = group();
for (let i = 0; i < 5; i++) {
  const t = add(waves, new THREE.TorusGeometry(1, 0.035, 8, 80), new THREE.MeshBasicMaterial({ color: 0x1f8fd6, transparent: true }));
  t.rotation.x = Math.PI / 2;
}

// ---------- timeline ----------
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const span = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
export const DURATION = 64;
const HOLD_A = 36, HOLD = 6;
const warp = (t) => (t < HOLD_A ? t : t < HOLD_A + HOLD ? HOLD_A : t - HOLD);

function cameraAt(t) {
  // [time, azimuth deg, elevation deg, distance, target y]
  const K = [
    [0, -38, 16, 205, 38], [6, -10, 17, 195, 38], [10.5, 14, 30, 68, 74], [13, 14, 24, 70, 74],
    [18, 6, 22, 79, 77], [26, -14, 23, 79, 77], [32, 16, 25, 79, 77], [37, 4, 22, 79, 77],
    [41, -14, 28, 70, 74], [45, -24, 13, 215, 40], [58, 16, 13, 215, 40],
  ];
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], k = ease((t - a[0]) / (b[0] - a[0]));
  const [az, el, d, ty] = [1, 2, 3, 4].map((j) => lerp(a[j], b[j], k));
  const ra = az * Math.PI / 180, re = el * Math.PI / 180;
  camera.position.set(d * Math.cos(re) * Math.sin(ra), ty + d * Math.sin(re), d * Math.cos(re) * Math.cos(ra));
  camera.lookAt(0, ty, 0);
}

const fillAt = (t) => {
  const K = [[45, 18], [47.5, 42], [50, 63], [53, 82], [55, 86], [58, 86]];
  if (t < K[0][0]) return 18;
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
  return 86;
};
const EMPTY_D = 60, FULL_D = 10;

function pose(t) {
  const e = span(t, 13, 18) - span(t, 37.5, 41.5);
  const sim = span(t, 42.5, 45);
  lid.position.set(0, LID_Y - e * 9, 0);
  unit.position.set(0, LID_Y + 2.2, 0);
  cover.position.y = e * 11.5;
  base.position.y = -e * 2.2;
  pcb.position.y = e * 0.4;
  esp.position.set(5.4 + e * 3.6, 1.5 + e * 6.2, 2.6 + e * 0.6);
  buck.position.set(0.6 + e * 0.4, 1.4 + e * 4.4, 2.8 + e * 2.2);
  chg.position.set(-5.4 - e * 3.8, 1.4 + e * 5.0, 2.8 + e * 1.4);
  batt.position.set(-e * 6.0, 1.85 + e * 6.4, -3.0 + e * 2.0);
  lora.position.set(6.6 + e * 5.2, 1.4 + e * 8.0, -3.0 - e * 2.5);
  // assembled: the probe face sits just under the lid; exploded: it drops below
  sensor.position.set(e * 1.0, 2.0 - e * 4.5, e * 13);
  wireGroup.visible = true;
  rebuildWires(e);
  // bin fades while the unit is taken apart, turns see-through for the simulation
  const binOp = e > 0 ? 1 - e : lerp(1, 0.2, sim);
  binMat.opacity = binOp; binMat.depthWrite = binOp > 0.9;
  bin.visible = binOp > 0.02; rim.visible = bin.visible;
  shadow.visible = e < 0.5;
  lidMat.opacity = e > 0 ? 1 - e : lerp(1, 0.55, sim); lidMat.depthWrite = lidMat.opacity > 0.9; lid.visible = lidMat.opacity > 0.02; coverMat.opacity = lerp(1, 0.9, sim);

  const fill = fillAt(t);
  const dist = EMPTY_D - (EMPTY_D - FULL_D) * fill / 100;
  // probe face is at y = LID_Y - 0.6; trash surface sits `dist` cm below it
  const surface = LID_Y - 0.6 - dist;
  bits.forEach((m) => { m.visible = sim > 0.5 && m.position.y <= surface - 1.5; });
  waves.children.forEach((w, i) => {
    const k = ((t * 0.9 + i / 5) % 1);
    const down = k < 0.5 ? k * 2 : (1 - k) * 2;
    w.position.y = LID_Y - 1 - down * (dist - 1);
    w.scale.setScalar(1.5 + down * 11);
    w.material.opacity = sim * (k < 0.5 ? 0.85 : 0.4) * (1 - down * 0.45);
  });
  waves.visible = sim > 0;
  return { e, sim, fill, dist, surface };
}

// ---------- 2D overlay ----------
const font = (w, s) => `${w} ${s}px Jakarta`;
function text(s, x, y, size, color = INK, weight = 500, align = 'left') {
  g.font = font(weight, size); g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y);
}
function card(x, y, w, h, fill = '#ffffff', r = 16) {
  g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
function project(obj, off) {
  const p = off.clone(); obj.localToWorld(p); p.project(camera);
  return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H];
}

// side, row y, object, anchor offset, name, function, appear time
const LABELS = [
  ['L', 250, cover, V(-8, 5.5, 4), 'Casing tahan air', 'Melindungi rangkaian elektronik', 18.0],
  ['L', 420, batt, V(-3.4, 0.6, 0), 'Baterai Li-ion 18650 (2 sel seri)', 'Sumber daya perangkat', 19.6],
  ['L', 600, chg, V(-1.8, 0.2, 0), 'Modul pengisi daya 2S', 'Mengisi ulang dan melindungi baterai', 21.2],
  ['L', 800, buck, V(0, 0.3, 1), 'Buck converter', 'Menurunkan 7,4 V menjadi 5 V', 22.8],
  ['R', 260, lora, V(0, 0.4, 0), 'Modul LoRa RFM95W + antena', 'Kirim data via LoRaWAN (920 MHz)', 26.0],
  ['R', 450, esp, V(0.6, 0.4, -0.8), 'ESP32 DevKit V1', 'Membaca sensor, mengatur kiriman', 24.4],
  ['R', 660, pcb, V(8.2, 0.9, 4), 'PCB dan kabel jumper', 'Penghubung antarkomponen', 27.6],
  ['R', 860, sensor, V(1.3, -3.6, 0), 'Sensor ultrasonik A02YYUW', 'Mengukur jarak permukaan sampah', 29.2],
];

function labels(t) {
  const fade = 1 - span(t, 37, 38);
  for (const [side, y, obj, off, name, fn, t0] of LABELS) {
    const k = span(t, t0, t0 + 0.7) * fade;
    if (k <= 0) continue;
    const [ax, ay] = project(obj, off);
    const w = 500, x = side === 'L' ? 60 : W - 60 - w;
    const ex = side === 'L' ? x + w : x;
    g.globalAlpha = k;
    g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath();
    g.moveTo(ex, y); g.lineTo(ex + (side === 'L' ? 40 : -40), y); g.lineTo(ax, ay); g.stroke();
    g.fillStyle = GREEN; g.beginPath(); g.arc(ax, ay, 7, 0, 7); g.fill();
    card(x, y - 48, w, 96);
    text(name, x + 24, y - 8, 27, INK, 800);
    text(fn, x + 24, y + 27, 21, '#5d5b55', 500);
    g.globalAlpha = 1;
  }
}

function heading(t, a, b, title, sub) {
  const k = span(t, a, a + 0.6) - span(t, b - 0.6, b);
  if (k <= 0) return;
  g.globalAlpha = k;
  text(title, 60, 100, 54, INK, 800);
  text(sub, 62, 146, 26, '#5d5b55', 500);
  g.globalAlpha = 1;
}

function simPanel(t, s) {
  const k = span(t, 44.5, 45.5);
  if (k <= 0) return;
  g.globalAlpha = k;
  const pct = Math.round(s.fill);
  const [col, label] = pct >= 80 ? [RED, 'Masuk prioritas angkut'] : pct >= 55 ? [AMBER, 'Perlu dipantau'] : [GREEN, 'Masih lega'];
  card(1300, 200, 560, 420, INK, 24);
  text('Jarak sensor ke sampah', 1340, 265, 26, '#bdbab0');
  text(`${Math.round(s.dist)} cm`, 1340, 335, 64, CREAM, 800);
  text('Tingkat kepenuhan', 1340, 405, 26, '#bdbab0');
  text(`${pct}%`, 1340, 490, 84, col, 800);
  card(1340, 515, 480, 18, '#44433f', 9);
  card(1340, 515, 480 * pct / 100, 18, col, 9);
  card(1340, 555, 480, 44, col, 22);
  text(label, 1580, 585, 24, INK, 800, 'center');
  card(60, 200, 520, 150);
  text('Kalibrasi (contoh)', 90, 248, 24, '#5d5b55', 800);
  text(`kosong = ${EMPTY_D} cm, penuh = ${FULL_D} cm`, 90, 287, 26, INK, 500);
  text(`% penuh = (${EMPTY_D} − jarak) / ${EMPTY_D - FULL_D} × 100`, 90, 325, 26, INK, 800);
  // data path
  const steps = ['Sensor', 'ESP32', 'LoRa', 'Gateway', 'Network server', 'ThingsBoard', 'PWA'];
  const active = Math.floor((t * 2.2) % steps.length);
  steps.forEach((n, i) => {
    const x = 60 + i * 262;
    card(x, 965, 222, 62, i === active ? GREEN : '#ffffff', 31);
    text(n, x + 111, 1005, 23, INK, 800, 'center');
    if (i < steps.length - 1) text('→', x + 242, 1006, 28, INK, 800, 'center');
  });
  // distance marker on the 3D scene
  const [x1, y1] = project(waves.parent, V(-13, LID_Y - 0.6, 0));
  const [x2, y2] = project(waves.parent, V(-13, s.surface, 0));
  g.strokeStyle = '#1f6fb0'; g.lineWidth = 4; g.beginPath();
  g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.moveTo(x1 - 14, y1); g.lineTo(x1 + 14, y1); g.moveTo(x2 - 14, y2); g.lineTo(x2 + 14, y2); g.stroke();
  g.globalAlpha = 1;
}

export async function init(fonts) {
  for (const [weight, data] of Object.entries(fonts)) {
    const f = new FontFace('Jakarta', `url(data:font/woff2;base64,${data})`, { weight });
    document.fonts.add(await f.load());
  }
}

export function frame(t0) {
  const t = warp(t0);
  const s = pose(t);
  cameraAt(t);
  if (t0 > HOLD_A && t0 < HOLD_A + HOLD) {
    const k = ease((t0 - HOLD_A) / HOLD);
    camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(k * Math.PI) * 0.35);
    camera.lookAt(0, 77, 0);
  }
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  renderer.render(scene, camera);
  g.drawImage(renderer.domElement, 0, 0);
  heading(t, 0, 10.5, 'SmartWaste', 'Unit pemantau kepenuhan tempat sampah, terhubung LoRaWAN');
  heading(t, 10.5, 16, 'Satu unit di setiap tutup', 'Sensor menghadap ke bawah, antena LoRa di atas casing');
  heading(t, 16, 42, 'Komponen perangkat', 'Exploded view sesuai rincian perangkat keras pada proposal');
  heading(t, 43, 60, 'Cara kerja sensor', 'Gelombang ultrasonik dipantulkan permukaan sampah');
  labels(t);
  simPanel(t, s);
  if (s.sim > 0) { g.globalAlpha = s.sim; text('Simulasi · data ilustrasi', 1860, 100, 24, '#5d5b55', 800, 'right'); g.globalAlpha = 1; }
  const fadeIn = 1 - span(t, 0, 0.6);
  if (fadeIn > 0) { g.globalAlpha = fadeIn; g.fillStyle = CREAM; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  return out.toDataURL('image/jpeg', 0.92);
}
