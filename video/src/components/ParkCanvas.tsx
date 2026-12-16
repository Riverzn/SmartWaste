import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
// Model taman yang sama persis dengan aplikasi.
// @ts-ignore
import { buildPark, mat, PILLAR_H, BASE_Y } from '../../../src/components/park3d.js';
import { C, FONT, STATUS, statusOf } from '../theme';

export const SENSORS = [
  { id: 'SW-01', name: 'Plaza InfinITS', pos: [10.8, 8] },
  { id: 'SW-02', name: 'Fitness Outdoor', pos: [10, -2.4] },
  { id: 'SW-03', name: 'Jogging Track Utara', pos: [-7.2, -11.6] },
];
export const BANK = { id: 'BS-01', name: 'Bank Sampah InfinITS', pos: [-8.5, 11.8] };
export const GATEWAY = { pos: [15.8, 15.3, -12.2] }; // ujung antena gateway di atap Tower 2

export type Cam = { az: number; el: number; zoom: number; tx: number; ty: number; tz: number };
export const CAM_HOME: Cam = { az: Math.PI / 2 - 0.42, el: 0.62, zoom: 1, tx: 0, ty: 2, tz: 0 };
export const CAM_PLAN: Cam = { az: Math.PI / 2, el: 1.553, zoom: 1, tx: 0, ty: 2, tz: 0 };

export const lerpCam = (a: Cam, b: Cam, p: number): Cam => ({
  az: a.az + (b.az - a.az) * p, el: a.el + (b.el - a.el) * p, zoom: a.zoom + (b.zoom - a.zoom) * p,
  tx: a.tx + (b.tx - a.tx) * p, ty: a.ty + (b.ty - a.ty) * p, tz: a.tz + (b.tz - a.tz) * p,
});

type Props = {
  width: number; height: number;
  cam: (t: number) => Cam;
  fills: (t: number) => Record<string, number>;
  labels?: (t: number) => { sensors: boolean; names: boolean; bank: boolean; landmarks?: boolean; highlight?: string; gateway?: number };
  halfW?: number;
  style?: React.CSSProperties;
};

export const ParkCanvas: React.FC<Props> = ({ width, height, cam, fills, labels, halfW = 21, style }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [handle] = useState(() => delayRender('Menyiapkan peta 3D'));

  const world = useMemo(() => {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#F4F9FD', '#8CC79E', 1.5));
    const sun = new THREE.DirectionalLight('#FFF8EC', 2.3);
    sun.position.set(-16, 30, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; scene.add(sun);
    const g = new THREE.Group(); scene.add(g);
    buildPark(g, [...SENSORS.map((s) => s.pos), BANK.pos]);
    // bank sampah
    const bank = new THREE.Group();
    const bx = (w: number, h: number, d: number, c: string, y: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.y = y; m.castShadow = true; m.receiveShadow = true; bank.add(m); };
    bx(2, 1.4, 1.8, '#F5F7FA', BASE_Y + 0.7); bx(2.4, 0.22, 2.2, '#2C6E9E', BASE_Y + 1.5);
    bank.position.set(BANK.pos[0], 0, BANK.pos[1]); g.add(bank);
    // pilar tempat sampah
    const glassM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false });
    const bins: Record<string, { fill: THREE.Mesh; fillMat: THREE.MeshStandardMaterial; ping: THREE.Mesh; tubeY: number; g: THREE.Group }> = {};
    SENSORS.forEach((s) => {
      const b = new THREE.Group(); b.position.set(s.pos[0], 0, s.pos[1]);
      const add = (m: THREE.Mesh, y: number) => { m.position.y = y; m.castShadow = true; b.add(m); return m; };
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.95, 20), mat('#323F4B', { roughness: 0.7 })), BASE_Y + 0.48);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.1, 20), mat('#1F2933')), BASE_Y + 1.0);
      add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.3), mat('#F5F7FA')), BASE_Y + 1.12);
      const tubeY = BASE_Y + 1.2;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, PILLAR_H, 24, 1, true), glassM); glass.position.y = tubeY + PILLAR_H / 2; b.add(glass);
      const fillMat = new THREE.MeshStandardMaterial({ color: C.grass, roughness: 0.45, emissive: C.grass, emissiveIntensity: 0.15 });
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 24), fillMat); fill.castShadow = true; b.add(fill);
      const mark = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 6, 28), mat('#1F2933')); mark.rotation.x = Math.PI / 2; mark.position.y = tubeY + PILLAR_H * 0.8; b.add(mark);
      const ping = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 40), new THREE.MeshBasicMaterial({ color: STATUS.full, transparent: true, opacity: 0, depthWrite: false }));
      ping.rotation.x = -Math.PI / 2; ping.position.y = BASE_Y + 0.07; b.add(ping);
      g.add(b);
      bins[s.id] = { fill, fillMat, ping, tubeY, g: b };
    });
    const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 300);
    return { scene, camera, bins };
  }, []);

  // Kamera dan isi pilar dihitung murni dari frame.
  const c = cam(t);
  const aspect = width / height;
  const hh = Math.max(9, halfW / aspect) / c.zoom;
  const { camera, bins } = world;
  camera.left = -hh * aspect; camera.right = hh * aspect; camera.top = hh; camera.bottom = -hh; camera.updateProjectionMatrix();
  const r = 60;
  camera.position.set(c.tx + r * Math.cos(c.el) * Math.cos(c.az), c.ty + r * Math.sin(c.el), c.tz + r * Math.cos(c.el) * Math.sin(c.az));
  camera.lookAt(c.tx, c.ty, c.tz); camera.updateMatrixWorld();
  const fv = fills(t);
  SENSORS.forEach((s) => {
    const b = bins[s.id]; const v = fv[s.id] ?? 0;
    const h = Math.max(0.04, (v / 100) * PILLAR_H);
    b.fill.scale.y = h; b.fill.position.y = b.tubeY + h / 2;
    const col = STATUS[statusOf(v) as 'ok' | 'warn' | 'full'];
    b.fillMat.color.set(col); b.fillMat.emissive.set(col);
    const full = v >= 80; const p = (t % 1.8) / 1.8;
    (b.ping.material as THREE.MeshBasicMaterial).opacity = full ? 0.6 * (1 - p) : 0;
    b.ping.scale.setScalar(1 + p * 1.6);
  });

  useLayoutEffect(() => {
    if (!rendererRef.current && canvasRef.current) {
      const rd = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true, alpha: true, preserveDrawingBuffer: true });
      rd.setPixelRatio(1); rd.setSize(width, height, false);
      rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.outputColorSpace = THREE.SRGBColorSpace;
      rendererRef.current = rd;
    }
    rendererRef.current?.render(world.scene, camera);
    continueRender(handle);
  });

  const L = labels ? labels(t) : { sensors: true, names: true, bank: true };
  const proj = (x: number, y: number, z: number) => { const v = new THREE.Vector3(x, y, z).project(camera); return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height]; };
  return (
    <div style={{ position: 'relative', width, height, ...style }}>
      <canvas ref={canvasRef} width={width} height={height} style={{ width, height, display: 'block' }} />
      {(L.gateway ?? 0) > 0 && (() => {
        const k = L.gateway as number;
        const [gx, gy] = proj(GATEWAY.pos[0], GATEWAY.pos[1], GATEWAY.pos[2]);
        return (
          <>
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0, opacity: k }}>
              {SENSORS.map((s, i) => {
                const [sx, sy] = proj(s.pos[0], BASE_Y + 1.2, s.pos[1]);
                const p = ((t * 0.6 + i / 3) % 1);
                return (
                  <g key={s.id}>
                    <line x1={sx} y1={sy} x2={gx} y2={gy} stroke={C.blue} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-t * 40} opacity={0.85} />
                    <circle cx={sx + (gx - sx) * p} cy={sy + (gy - sy) * p} r={9} fill={C.bin} stroke="#fff" strokeWidth={3} />
                  </g>
                );
              })}
            </svg>
            <div style={{ position: 'absolute', left: gx, top: gy - 14, translate: '-50% -100%', opacity: k, background: C.blue, color: '#fff', borderRadius: 99, padding: '8px 16px', fontFamily: FONT, fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>Gateway LoRaWAN (rencana)</div>
          </>
        );
      })()}
      {L.bank && (() => { const [x, y] = proj(BANK.pos[0], BASE_Y + 1.9, BANK.pos[1]); return (
        <div style={{ position: 'absolute', left: x, top: y, translate: '-50% -100%', background: C.sky700, color: '#fff', borderRadius: 99, padding: '8px 16px', fontFamily: FONT, fontSize: 22, fontWeight: 700, whiteSpace: 'nowrap' }}>Bank Sampah InfinITS</div>
      ); })()}
      {L.sensors && SENSORS.map((s) => {
        const v = fv[s.id] ?? 0; const st = statusOf(v) as 'ok' | 'warn' | 'full';
        const [x, y] = proj(s.pos[0], BASE_Y + 1.2 + PILLAR_H + 0.4, s.pos[1]);
        const hi = L.highlight === s.id;
        return (
          <div key={s.id} style={{ position: 'absolute', left: x, top: y, translate: '-50% -100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px 8px 12px', borderRadius: 99,
            background: hi ? C.asphalt : '#fff', color: hi ? '#fff' : C.asphalt, fontFamily: FONT, fontWeight: 800, fontSize: 26, boxShadow: '0 12px 30px -12px rgba(31,41,51,.45)', whiteSpace: 'nowrap' }}>
            <span style={{ width: 14, height: 14, borderRadius: 99, background: STATUS[st] }} />
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round(v)}%</span>
            {L.names && <span style={{ fontWeight: 600, fontSize: 22, opacity: 0.75 }}>{s.name}</span>}
          </div>
        );
      })}
    </div>
  );
};
