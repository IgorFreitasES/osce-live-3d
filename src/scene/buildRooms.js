import * as THREE from 'three';
import {
  std,
  stdNew,
  shade,
  rbox,
  cyl,
  ball,
  capsule,
  tube,
  canvasTexture,
  makeTileTexture,
  makeWallTexture,
  makeGardenTexture,
  makeBlobShadow,
  addRoomLights,
} from './sceneKit.js';
import {
  createHumanFigure,
  poseStanding,
  poseSeated,
  poseLying,
  poseHoldBaby,
  walkFigure,
  seatedGroupY,
  setMood,
  setSpeaking,
  setPosture,
  setHandWash,
  setSleeping,
  updateFigure,
} from './buildCharacters.js';

/* ================================================================== */
/*  Texturas e telas                                                   */
/* ================================================================== */

function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function makeWoodTexture(base = '#6b5446') {
  const [c, g] = canvas2d(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
    g.lineWidth = 1 + Math.random() * 2;
    g.beginPath();
    const y = Math.random() * 256;
    g.moveTo(0, y);
    g.bezierCurveTo(80, y + (Math.random() - 0.5) * 8, 170, y + (Math.random() - 0.5) * 8, 256, y + (Math.random() - 0.5) * 6);
    g.stroke();
  }
  return canvasTexture(c);
}

function makeCurtainMeshTexture() {
  const [c, g] = canvas2d(128, 128);
  g.fillStyle = '#f1efe8';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(120,115,100,0.55)';
  g.lineWidth = 1.2;
  for (let i = 0; i <= 128; i += 8) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 128);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(128, i);
    g.stroke();
  }
  const t = canvasTexture(c, { repeat: [5, 4] });
  return t;
}

function makePosterTexture() {
  const [c, g] = canvas2d(480, 640);
  g.fillStyle = '#f6f3ec';
  g.fillRect(0, 0, 480, 640);
  g.fillStyle = '#2f7f93';
  g.fillRect(0, 0, 480, 70);
  g.fillStyle = '#fff';
  g.font = 'bold 34px sans-serif';
  g.fillText('ANATOMIA HUMANA', 54, 47);

  // silhueta
  g.fillStyle = '#c8d3dc';
  g.beginPath();
  g.arc(170, 150, 42, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(130, 200);
  g.quadraticCurveTo(60, 210, 70, 290);
  g.lineTo(84, 420);
  g.lineTo(120, 420);
  g.lineTo(128, 330);
  g.lineTo(130, 520);
  g.lineTo(165, 520);
  g.lineTo(170, 420);
  g.lineTo(175, 520);
  g.lineTo(210, 520);
  g.lineTo(212, 330);
  g.lineTo(220, 420);
  g.lineTo(256, 420);
  g.lineTo(270, 290);
  g.quadraticCurveTo(280, 210, 210, 200);
  g.closePath();
  g.fill();

  // pulmões e coração
  g.fillStyle = '#f08fb0';
  g.beginPath();
  g.ellipse(140, 262, 24, 46, 0.12, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(200, 262, 24, 46, -0.12, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#d6323f';
  g.beginPath();
  g.ellipse(176, 278, 17, 21, 0.3, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(70,90,110,0.5)';
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.arc(170, 235 + i * 16, 46, 0.2, Math.PI - 0.2);
    g.stroke();
  }

  // legendas
  g.fillStyle = '#4b5563';
  for (let i = 0; i < 7; i++) {
    g.fillRect(300, 150 + i * 62, 150 - (i % 3) * 22, 10);
    g.fillStyle = '#9aa7b2';
    g.fillRect(300, 168 + i * 62, 110 - (i % 2) * 20, 7);
    g.fillStyle = '#4b5563';
  }
  return canvasTexture(c);
}

function makeClockTexture() {
  const [c, g] = canvas2d(256, 256);
  g.fillStyle = '#fbfbfb';
  g.beginPath();
  g.arc(128, 128, 124, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2b2f36';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.lineWidth = i % 3 === 0 ? 7 : 3;
    g.beginPath();
    g.moveTo(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102);
    g.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116);
    g.stroke();
  }
  g.lineCap = 'round';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(128, 128);
  g.lineTo(128 + Math.sin(0.4) * 60, 128 - Math.cos(0.4) * 60);
  g.stroke();
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(128, 128);
  g.lineTo(128 + Math.sin(2.1) * 88, 128 - Math.cos(2.1) * 88);
  g.stroke();
  g.fillStyle = '#c2410c';
  g.beginPath();
  g.arc(128, 128, 7, 0, Math.PI * 2);
  g.fill();
  return canvasTexture(c);
}

function makeEmrTexture() {
  const [c, g] = canvas2d(512, 320);
  g.fillStyle = '#eef4fb';
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#1e5f9e';
  g.fillRect(0, 0, 512, 44);
  g.fillStyle = '#fff';
  g.font = 'bold 22px sans-serif';
  g.fillText('Prontuário', 18, 30);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? '#ffffff' : '#e3edf8';
    g.fillRect(14, 60 + i * 38, 330, 34);
    g.fillStyle = '#5b7691';
    g.fillRect(24, 72 + i * 38, 150 - (i % 3) * 20, 9);
    g.fillStyle = '#9db2c6';
    g.fillRect(24, 84 + i * 38, 220 - (i % 2) * 40, 6);
  }
  g.fillStyle = '#ffffff';
  g.fillRect(360, 60, 140, 224);
  g.strokeStyle = '#2f7fcf';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(370, 240);
  for (let x = 370; x < 495; x += 8) g.lineTo(x, 240 - Math.abs(Math.sin(x * 0.07)) * 70 - (x % 3) * 4);
  g.stroke();
  return canvasTexture(c);
}

function makeTabletTexture() {
  const [c, g] = canvas2d(384, 256);
  g.fillStyle = '#f4f9fb';
  g.fillRect(0, 0, 384, 256);
  g.fillStyle = '#35b8c9';
  g.fillRect(0, 0, 384, 34);
  g.fillStyle = '#d7eff3';
  for (let i = 0; i < 3; i++) g.fillRect(14 + i * 122, 50, 110, 80);
  g.strokeStyle = '#2aa0b3';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(16, 214);
  for (let x = 16; x < 370; x += 10) g.lineTo(x, 190 - Math.sin(x * 0.04) * 28 - (x % 7) * 2);
  g.stroke();
  g.fillStyle = '#9ab';
  g.fillRect(16, 150, 200, 6);
  return canvasTexture(c);
}

/* ------------------------------------------------------------------ */
/*  Monitor de sinais vitais (ECG animado em canvas)                   */
/* ------------------------------------------------------------------ */

const g2 = (p, c, w) => Math.exp(-(((p - c) / w) ** 2));
const ecgWave = (p) =>
  0.1 * g2(p, 0.16, 0.03) - 0.12 * g2(p, 0.295, 0.009) + 1.0 * g2(p, 0.32, 0.01) - 0.22 * g2(p, 0.345, 0.011) + 0.24 * g2(p, 0.55, 0.05);
const artWave = (p) => g2(p, 0.27, 0.1) + 0.42 * g2(p, 0.52, 0.09);
const plethWave = (p) => 0.9 * g2(p, 0.33, 0.14) + 0.18 * g2(p, 0.62, 0.1);

function createVitalsScreen(vitals = {}) {
  const v = { hr: 78, spo2: 98, sys: 120, dia: 80, rr: 16, ...vitals };
  const W = 640;
  const H = 400;
  const WAVE_W = 470;
  const [canvas, g] = canvas2d(W, H);
  const texture = canvasTexture(canvas);

  const lanes = [
    { top: 14, h: 112, color: '#38ff7e', label: 'II', fn: ecgWave, base: 0.64, amp: 0.46, y: 0 },
    { top: 134, h: 112, color: '#ff5767', label: 'ART', fn: artWave, base: 0.88, amp: 0.7, y: 0 },
    { top: 254, h: 112, color: '#bfe6ff', label: 'PLETH', fn: plethWave, base: 0.86, amp: 0.66, y: 0 },
  ];

  const bg = () => {
    g.fillStyle = '#04070c';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(80,110,140,0.18)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(WAVE_W + 8, 0);
    g.lineTo(WAVE_W + 8, H);
    g.stroke();
    g.font = 'bold 15px sans-serif';
    lanes.forEach((l) => {
      g.fillStyle = l.color;
      g.globalAlpha = 0.85;
      g.fillText(l.label, 8, l.top + 14);
      g.globalAlpha = 1;
    });
  };

  const numbers = () => {
    g.fillStyle = '#04070c';
    g.fillRect(WAVE_W + 12, 0, W - WAVE_W - 12, H);
    g.textAlign = 'left';
    g.font = 'bold 15px sans-serif';
    g.fillStyle = '#38ff7e';
    g.fillText('FC  bpm', WAVE_W + 24, 28);
    g.font = 'bold 66px sans-serif';
    g.fillText(String(Math.round(v.hr)), WAVE_W + 24, 90);
    g.font = 'bold 15px sans-serif';
    g.fillStyle = '#7fe0ff';
    g.fillText('SpO₂  %', WAVE_W + 24, 138);
    g.font = 'bold 54px sans-serif';
    g.fillText(String(Math.round(v.spo2)), WAVE_W + 24, 190);
    g.font = 'bold 15px sans-serif';
    g.fillStyle = '#ff6b78';
    g.fillText('PA  mmHg', WAVE_W + 24, 232);
    g.font = 'bold 36px sans-serif';
    g.fillText(`${v.sys}/${v.dia}`, WAVE_W + 24, 274);
    g.font = 'bold 15px sans-serif';
    g.fillStyle = '#ffffff';
    g.fillText('FR  irpm', WAVE_W + 24, 318);
    g.font = 'bold 34px sans-serif';
    g.fillText(String(v.rr), WAVE_W + 24, 356);
  };

  bg();
  numbers();

  let x = 0;
  let time = 0;
  let lastNum = 0;
  lanes.forEach((l) => (l.y = l.top + l.h * (1 - l.base)));
  const PX = 108; // px/s

  function laneY(l, p) {
    return l.top + l.h * (1 - l.base - l.amp * l.fn(p));
  }

  function update(dt) {
    time += dt;
    const steps = Math.max(1, Math.round(dt * PX));
    const hz = v.hr / 60;
    for (let i = 0; i < steps; i++) {
      const nx = x + 1;
      const tt = time - ((steps - 1 - i) / PX);
      const p = (((tt * hz) % 1) + 1) % 1;
      // apaga a faixa à frente
      g.fillStyle = '#04070c';
      g.fillRect(nx + 1, 0, 14, H);
      lanes.forEach((l) => {
        const ny = laneY(l, p) + Math.sin(tt * 0.9) * (l.label === 'PLETH' ? 3 : 0.6);
        g.strokeStyle = l.color;
        g.lineWidth = 2.6;
        g.lineCap = 'round';
        g.shadowColor = l.color;
        g.shadowBlur = 5;
        g.beginPath();
        g.moveTo(x, l.y);
        g.lineTo(nx, ny);
        g.stroke();
        l.y = ny;
      });
      g.shadowBlur = 0;
      x = nx;
      if (x >= WAVE_W) {
        x = 0;
        lanes.forEach((l) => (l.y = laneY(l, (((time * hz) % 1) + 1) % 1)));
      }
    }
    if (time - lastNum > 1.2) {
      lastNum = time;
      numbers();
    }
    texture.needsUpdate = true;
  }

  return { texture, update, vitals: v };
}

/* ================================================================== */
/*  Estrutura da sala                                                  */
/* ================================================================== */

function wallBox(parent, mat, w, h, d, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function makeShell(
  group,
  {
    backColor = '#bcaeab',
    leftColor = '#bcaeab',
    floorBase = '#d9dcde',
    floorGrout = '#a9aeb3',
    trim = '#7b8794',
    door = false,
    window: win = false,
    width = 6,
  } = {}
) {
  const W = width;
  const xOff = (W - 6) / 2; // a parede esquerda fica sempre em x = -3; a sala cresce para a direita
  const D = 6;
  const H = 2.75;

  // piso
  const floorTex = makeTileTexture({ base: floorBase, grout: floorGrout, tiles: 4, repeat: [2.5 * (W / 6), 2.5] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), stdNew({ map: floorTex, roughness: 0.32, metalness: 0.04 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.x = xOff;
  floor.receiveShadow = true;
  group.add(floor);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.14, 0.14, D + 0.14), std('#8d9399', 0.8));
  slab.position.set(xOff, -0.071, 0);
  slab.receiveShadow = true;
  group.add(slab);

  const mkWall = (color, repeat) => stdNew({ map: makeWallTexture({ base: color, repeat }), roughness: 0.88 });
  const backMat = mkWall(backColor, [2 * (W / 6), 1]);
  const leftMat = mkWall(leftColor, [2, 1]);
  const capMat = std(shade(backColor, 0.9), 0.9);

  // parede de fundo (-Z)
  if (door) {
    wallBox(group, backMat, 0.8, H, 0.14, -2.6, H / 2, -3);
    wallBox(group, backMat, 4.2, H, 0.14, 0.9, H / 2, -3);
    wallBox(group, backMat, 1.0, 0.7, 0.14, -1.7, 2.4, -3);
  } else {
    wallBox(group, backMat, W + 0.14, H, 0.14, xOff, H / 2, -3);
  }

  // parede esquerda (-X)
  if (win) {
    wallBox(group, leftMat, 0.14, H, 2.7, -3, H / 2, 1.65); // frente
    wallBox(group, leftMat, 0.14, H, 1.3, -3, H / 2, -2.35); // fundo
    wallBox(group, leftMat, 0.14, 0.95, 2.0, -3, 0.475, -0.7); // sob a janela
    wallBox(group, leftMat, 0.14, 0.75, 2.0, -3, 2.375, -0.7); // sobre a janela
  } else {
    wallBox(group, leftMat, 0.14, H, 6, -3, H / 2, 0);
  }
  // pilar de canto
  wallBox(group, capMat, 0.14, H, 0.14, -3, H / 2, -3);

  // rodapé
  const trimMat = std(trim, 0.55);
  const bb = (len, x, z, rotY = 0) => {
    const m = rbox(len, 0.11, 0.03, trimMat, { r: 0.01, pos: [x, 0.055, z], rot: [0, rotY, 0], receive: true });
    group.add(m);
  };
  if (door) {
    bb(0.76, -2.58, -2.925);
    bb(4.08, 0.84, -2.925);
  } else {
    bb(W - 0.14, xOff, -2.925);
  }
  bb(5.86, -2.925, 0, Math.PI / 2);

  // janela com jardim
  if (win) {
    const garden = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 1.12),
      new THREE.MeshBasicMaterial({ map: makeGardenTexture(), toneMapped: false })
    );
    garden.position.set(-3.16, 1.475, -0.7);
    garden.rotation.y = Math.PI / 2;
    group.add(garden);

    const frameMat = std('#ebe6dc', 0.55);
    const fz = -0.7;
    group.add(
      rbox(0.07, 0.07, 2.12, frameMat, { r: 0.02, pos: [-2.9, 2.0, fz] }),
      rbox(0.07, 0.07, 2.12, frameMat, { r: 0.02, pos: [-2.9, 0.955, fz] }),
      rbox(0.07, 1.1, 0.07, frameMat, { r: 0.02, pos: [-2.9, 1.475, fz - 1.02] }),
      rbox(0.07, 1.1, 0.07, frameMat, { r: 0.02, pos: [-2.9, 1.475, fz + 1.02] })
    );
    // peitoril
    group.add(rbox(0.24, 0.045, 2.2, frameMat, { r: 0.018, pos: [-2.86, 0.93, fz], receive: true }));
    // vaso no peitoril
    const pot = cyl(0.06, 0.045, 0.1, std('#f1ede4', 0.5), { pos: [-2.84, 1.0, -1.3], seg: 20 });
    group.add(pot);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      group.add(
        ball(0.04, std('#4f9a4a', 0.6), {
          pos: [-2.84 + Math.cos(a) * 0.03, 1.1 + (i % 2) * 0.03, -1.3 + Math.sin(a) * 0.03],
          scale: [0.7, 1.5, 0.6],
          rot: [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5],
          seg: 10,
        })
      );
    }
  }

  // teto: planos de face única voltados para baixo => invisíveis quando a câmera olha de cima
  const ceiling = new THREE.Group();
  const down = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std('#f1f1f0', 0.95));
  down.rotation.x = Math.PI / 2;
  down.position.set(xOff, H, 0);
  ceiling.add(down);
  const panelMat = stdNew({ color: '#ffffff', emissive: '#f4f7ff', emissiveIntensity: 1.1, roughness: 0.3 });
  const rimMat = std('#d8dde2', 0.5);
  const lightSpots =
    W === 6
      ? [
          [-1.3, -1.4],
          [1.2, -1.4],
          [-1.3, 1.0],
          [1.2, 1.0],
        ]
      : (() => {
          const cols = Math.round(W / 2.6);
          const out = [];
          for (let i = 0; i < cols; i++) {
            const x = -3 + ((i + 0.5) * W) / cols;
            out.push([x, -1.4], [x, 1.0]);
          }
          return out;
        })();
  for (const [x, z] of lightSpots) {
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, H - 0.004, z);
    const pnl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), panelMat);
    pnl.rotation.x = Math.PI / 2;
    pnl.position.set(x, H - 0.008, z);
    ceiling.add(rim, pnl);
  }
  group.add(ceiling);
  group.userData.ceiling = ceiling;

  return { floor, ceiling };
}

/* ================================================================== */
/*  Móveis comuns                                                      */
/* ================================================================== */

function buildArmchair({ fabric = '#d4c3a4', wood = '#9b7a58' } = {}) {
  const g = new THREE.Group();
  const fab = std(fabric, 0.85);
  const wd = std(wood, 0.55);
  g.add(rbox(0.6, 0.13, 0.56, fab, { r: 0.05, pos: [0, 0.4, 0.0], receive: true }));
  g.add(rbox(0.6, 0.56, 0.12, fab, { r: 0.05, pos: [0, 0.72, -0.27], rot: [-0.1, 0, 0], receive: true }));
  for (const sx of [-1, 1]) {
    g.add(rbox(0.07, 0.07, 0.58, wd, { r: 0.03, pos: [sx * 0.34, 0.62, -0.02] }));
    g.add(rbox(0.06, 0.28, 0.06, wd, { r: 0.02, pos: [sx * 0.34, 0.47, 0.22] }));
    g.add(rbox(0.07, 0.34, 0.07, wd, { r: 0.02, pos: [sx * 0.34, 0.47, -0.28] }));
    // pés
    g.add(cyl(0.025, 0.018, 0.26, wd, { pos: [sx * 0.27, 0.13, 0.22], seg: 12 }));
    g.add(cyl(0.025, 0.018, 0.26, wd, { pos: [sx * 0.27, 0.13, -0.24], seg: 12 }));
  }
  g.add(rbox(0.62, 0.05, 0.58, wd, { r: 0.02, pos: [0, 0.3, 0] }));
  return g;
}

function buildSideChair(color = '#2b8ab8') {
  const g = new THREE.Group();
  const seat = std(color, 0.7);
  const metal = std('#9aa3ad', 0.3, 0.8);
  g.add(rbox(0.46, 0.065, 0.46, seat, { r: 0.028, pos: [0, 0.435, 0], receive: true }));
  g.add(rbox(0.44, 0.34, 0.05, seat, { r: 0.024, pos: [0, 0.69, -0.215], rot: [-0.08, 0, 0] }));
  for (const [x, z] of [
    [-0.19, -0.19],
    [0.19, -0.19],
    [-0.19, 0.19],
    [0.19, 0.19],
  ]) {
    g.add(cyl(0.016, 0.014, 0.4, metal, { pos: [x, 0.2, z], seg: 10 }));
  }
  g.add(cyl(0.013, 0.013, 0.4, metal, { pos: [0, 0.34, -0.19], rot: [0, 0, Math.PI / 2], seg: 8 }));
  g.add(cyl(0.013, 0.013, 0.4, metal, { pos: [0, 0.34, 0.19], rot: [0, 0, Math.PI / 2], seg: 8 }));
  return g;
}

function buildOfficeChair() {
  const g = new THREE.Group();
  const seat = std('#1f2630', 0.75);
  const metal = std('#aab2bb', 0.3, 0.8);
  const dark = std('#2a2f37', 0.5);
  g.add(rbox(0.5, 0.08, 0.48, seat, { r: 0.034, pos: [0, 0.43, 0.0], receive: true }));
  g.add(rbox(0.46, 0.5, 0.07, seat, { r: 0.03, pos: [0, 0.76, -0.23], rot: [-0.1, 0, 0] }));
  g.add(cyl(0.025, 0.025, 0.3, metal, { pos: [0, 0.24, 0], seg: 12 }));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(rbox(0.3, 0.03, 0.045, dark, { r: 0.012, pos: [Math.sin(a) * 0.13, 0.07, Math.cos(a) * 0.13], rot: [0, a + Math.PI / 2, 0] }));
    g.add(ball(0.03, dark, { pos: [Math.sin(a) * 0.27, 0.035, Math.cos(a) * 0.27], seg: 12 }));
  }
  for (const sx of [-1, 1]) {
    g.add(rbox(0.05, 0.04, 0.3, dark, { r: 0.018, pos: [sx * 0.27, 0.62, -0.02] }));
    g.add(rbox(0.03, 0.18, 0.03, dark, { r: 0.01, pos: [sx * 0.27, 0.52, -0.02] }));
  }
  return g;
}

function buildPlant() {
  const g = new THREE.Group();
  g.add(cyl(0.17, 0.12, 0.3, std('#f0ece4', 0.45), { pos: [0, 0.15, 0], seg: 28 }));
  g.add(cyl(0.155, 0.155, 0.02, std('#4a3a2c', 0.9), { pos: [0, 0.295, 0], seg: 24, cast: false }));
  const leafGreens = ['#3f8f4a', '#4fa055', '#2f7a42', '#5cae5a'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.3;
    const tilt = 0.25 + ((i * 37) % 10) * 0.045;
    const h = 0.2 + ((i * 53) % 10) * 0.035;
    const leaf = ball(0.05, std(leafGreens[i % 4], 0.55), {
      pos: [Math.sin(a) * (0.05 + tilt * 0.1), 0.34 + h * 0.5, Math.cos(a) * (0.05 + tilt * 0.1)],
      scale: [0.9, 3.4 * (h / 0.3), 0.32],
      rot: [Math.cos(a) * tilt * -1, a, Math.sin(a) * tilt],
      seg: 12,
    });
    g.add(leaf);
  }
  return g;
}

function addShadow(group, x, z, w, d, opacity = 0.35, rotY = 0) {
  const s = makeBlobShadow(w, d, opacity);
  s.position.set(x, 0.004, z);
  s.rotation.z = rotY;
  group.add(s);
  return s;
}

/* ================================================================== */
/*  Aparência dos personagens (inalterada na API)                      */
/* ================================================================== */

function getCharacterAppearance(profile, fallbackShirt) {
  switch (profile) {
    case 'child_girl':
      return { avatarGender: 'female', scale: 0.7, hairColor: '#4a2a14', shirtColor: fallbackShirt || '#f472b6', pantsColor: '#6366f1' };
    case 'child_boy':
      return { avatarGender: 'male', scale: 0.72, hairColor: '#2b2118', shirtColor: fallbackShirt || '#38bdf8', pantsColor: '#1e3a8a' };
    case 'elderly_female':
      return { avatarGender: 'female', scale: 0.92, hairColor: '#e2e8f0', shirtColor: fallbackShirt || '#a78bdb', pantsColor: '#3b4658' };
    case 'elderly_male':
      return { avatarGender: 'male', scale: 0.94, hairColor: '#cbd5e1', shirtColor: fallbackShirt || '#6b7f99', pantsColor: '#2b3445' };
    case 'baby':
      return { avatarGender: 'male', scale: 1, hairColor: '#3b2a1e', shirtColor: fallbackShirt || '#bfe3d0', pantsColor: '#f4e6a6' };
    case 'adult_male':
    case 'father':
      return { avatarGender: 'male', scale: 0.98, hairColor: '#2a2420', shirtColor: fallbackShirt || '#d98b8b', pantsColor: '#1e2a45' };
    case 'adult_female':
    case 'mother':
    default:
      return { avatarGender: 'female', scale: 0.94, hairColor: '#3a2a22', shirtColor: fallbackShirt || '#ec6fa3', pantsColor: '#2a3550' };
  }
}

function makeDoctor(caseData, extra = {}) {
  const female = caseData.doctorGender === 'female';
  return createHumanFigure({
    isDoctor: true,
    avatarGender: caseData.doctorGender || 'male',
    hairColor: female ? '#4a2c1a' : '#3a2f28',
    shirtColor: '#2f9bb3',
    pantsColor: '#3a4a63',
    scale: 1,
    ...extra,
  });
}

function makePerson(profile, shirtOverride, caseData, skin, extra = {}) {
  const look = getCharacterAppearance(profile, shirtOverride);
  return createHumanFigure({
    shirtColor: look.shirtColor,
    pantsColor: look.pantsColor,
    skinColor: skin,
    hairColor: look.hairColor,
    avatarGender: look.avatarGender,
    profile,
    isDoctor: false,
    scale: look.scale,
    ...extra,
  });
}

/* ================================================================== */
/*  Elenco: bebê de colo, acompanhante, perfis                         */
/* ================================================================== */

/**
 * Paciente com menos de 2 anos? O jeito mais seguro é `patient.profile = 'baby'`.
 * Sem profile, detecta pela idade: ageMonths / ageYears (números) ou age / ageText
 * (ex.: 8, "8 meses", "1 ano e 3 meses", "lactente", "bebê"). Um profile explícito diferente de
 * 'baby' (ex.: 'child_girl') sempre vence a detecção.
 */
export function isBabyPatient(patient) {
  if (!patient) return false;
  if (patient.profile) return patient.profile === 'baby';
  const num = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v));
  const months = num(patient.ageMonths);
  if (!Number.isNaN(months)) return months < 24;
  const years = num(patient.ageYears);
  if (!Number.isNaN(years)) return years < 2;
  const raw = patient.ageText ?? patient.age;
  if (typeof raw === 'number') return raw >= 0 && raw < 2;
  const text = String(raw ?? '').toLowerCase().trim();
  if (!text) return false;
  if (/^\d+([.,]\d+)?$/.test(text)) return parseFloat(text.replace(',', '.')) < 2;
  if (/lactente|beb[êe]|rec[ée]m[- ]?nascido|neonat/.test(text)) return true;
  if (/\d\s*(dias?|semanas?)\b/.test(text)) return true;
  const y = text.match(/(\d+(?:[.,]\d+)?)\s*anos?/);
  const m = text.match(/(\d+(?:[.,]\d+)?)\s*(?:meses|m[êe]s)/);
  if (!y && !m) return false;
  const total = (y ? parseFloat(y[1].replace(',', '.')) * 12 : 0) + (m ? parseFloat(m[1].replace(',', '.')) : 0);
  return total < 24;
}

function babyGender(p = {}) {
  return /^(f|fem|menina)/i.test(String(p.gender ?? p.sex ?? p.babyGender ?? '').trim()) ? 'female' : 'male';
}

/** Quem aparece na cena. Bebê sempre vem com acompanhante (mãe por padrão). */
function resolveCast(caseData, scenario) {
  const p = caseData.patient || {};
  const baby = isBabyPatient(p);
  const hasCompanion = (Boolean(p.accompaniedBy) && p.companionProfile !== 'none') || baby;
  const compProfile = p.companionProfile && p.companionProfile !== 'none' ? p.companionProfile : 'mother';
  let patProfile = p.profile || (p.isChild ? 'child_girl' : null);
  if (baby) patProfile = 'baby';
  if (!patProfile) {
    patProfile = scenario === 'consultorio' ? (hasCompanion ? 'child_girl' : 'adult_female') : 'adult_male';
  }
  return { baby, hasCompanion, compProfile, patProfile };
}

function moveToward(current, target, maxStep) {
  const diff = target - current;
  if (Math.abs(diff) <= maxStep) return target;
  return current + Math.sign(diff) * maxStep;
}

/** Anda por uma lista de pontos [x, z]. Retorna true quando terminou. */
function advanceWalker(w, dt) {
  if (w.done) return true;
  const pos = w.fig.group.position;
  const [tx, tz] = w.path[w.idx];
  const dx = tx - pos.x;
  const dz = tz - pos.z;
  const dist = Math.hypot(dx, dz);
  const step = w.speed * dt;
  if (dist <= step) {
    pos.x = tx;
    pos.z = tz;
    w.idx += 1;
    if (w.idx >= w.path.length) w.done = true;
    return w.done;
  }
  pos.x += (dx / dist) * step;
  pos.z += (dz / dist) * step;
  w.fig.group.rotation.y = Math.atan2(dx, dz);
  w.walkTime += dt * 9;
  walkFigure(w.fig, w.walkTime, 1);
  return false;
}

/** Fala, lavar mãos e postura (vêm do app). O acompanhante fala quando existe; senão, o paciente. */
function applyFlags(cast, { speaking = false, washedHands = false, posture = 'natural' }) {
  const { doctor, patient, companion } = cast;
  const talker = companion || patient;
  setSpeaking(patient, speaking && talker === patient);
  if (companion) setSpeaking(companion, speaking && talker === companion);
  setHandWash(doctor, washedHands);
  setPosture(patient, posture);
}


/* ================================================================== */
/*  CONSULTÓRIO                                                        */
/* ================================================================== */

/* ================================================================== */
/*  Móveis do consultório e equipamentos da enfermaria                 */
/* ================================================================== */

function makeLabelTexture(text, { bg = '#eef2f4', fg = '#2a6f86', w = 160, h = 72 } = {}) {
  const [c, g] = canvas2d(w, h);
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.fillRect(0, 0, w, 10);
  g.font = 'bold 40px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 8);
  return canvasTexture(c);
}

function makeVentScreenTexture() {
  const [c, g] = canvas2d(256, 160);
  g.fillStyle = '#071018';
  g.fillRect(0, 0, 256, 160);
  const line = (y, color, amp, f, ph = 0) => {
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 6; x < 250; x += 2) {
      const v = Math.sin(x * f + ph);
      const yy = y - Math.max(-0.2, v) * amp;
      x === 6 ? g.moveTo(x, yy) : g.lineTo(x, yy);
    }
    g.stroke();
  };
  line(36, '#ffe14d', 16, 0.07);
  line(82, '#58e0a0', 14, 0.07, 1.2);
  line(124, '#59b4ff', 12, 0.07, 2.4);
  g.fillStyle = '#cfe8ff';
  g.font = 'bold 14px sans-serif';
  g.fillText('PIP 18  PEEP 5  FR 14', 10, 150);
  return canvasTexture(c);
}

/** Pia com bancada, espelho, torneira, saboneteira e papel-toalha. Parede em z = -0.25, frente em +z. */
function buildSinkUnit() {
  const g = new THREE.Group();
  const white = std('#eceff1', 0.5);
  const chrome = std('#c9ced4', 0.22, 0.95);
  const top = std('#d9d4ca', 0.4);
  g.add(rbox(0.78, 0.75, 0.46, white, { r: 0.015, pos: [0, 0.405, -0.005] }));
  g.add(rbox(0.74, 0.07, 0.4, std('#4b5560', 0.6), { r: 0.01, pos: [0, 0.035, 0.0] })); // rodapé
  for (const sx of [-1, 1]) {
    g.add(rbox(0.36, 0.66, 0.014, std('#f6f8f9', 0.45), { r: 0.006, pos: [sx * 0.19, 0.42, 0.232] }));
    g.add(rbox(0.012, 0.16, 0.02, chrome, { r: 0.005, pos: [sx * 0.04, 0.6, 0.25], cast: false }));
  }
  g.add(rbox(0.84, 0.035, 0.52, top, { r: 0.012, pos: [0, 0.8, 0.005], receive: true }));
  g.add(rbox(0.84, 0.12, 0.02, top, { r: 0.008, pos: [0, 0.875, -0.235] })); // espelho d'água
  g.add(rbox(0.46, 0.012, 0.34, std('#f4f7f8', 0.3), { r: 0.006, pos: [0, 0.823, 0.03], receive: true }));
  g.add(rbox(0.4, 0.008, 0.28, std('#c9d1d6', 0.35), { r: 0.004, pos: [0, 0.829, 0.03], cast: false }));
  g.add(cyl(0.022, 0.022, 0.008, std('#6b747c', 0.3, 0.8), { pos: [0, 0.834, 0.03], seg: 14, cast: false }));
  // torneira
  g.add(cyl(0.028, 0.032, 0.05, chrome, { pos: [0, 0.845, -0.14], seg: 16 }));
  g.add(tube([[0, 0.865, -0.14], [0, 1.0, -0.14], [0, 1.08, -0.1], [0, 1.065, -0.03]], 0.012, chrome, { seg: 24 }));
  g.add(rbox(0.1, 0.012, 0.02, chrome, { r: 0.005, pos: [0.0, 0.9, -0.175], rot: [0, 0, 0.0] }));
  g.add(rbox(0.012, 0.012, 0.09, chrome, { r: 0.005, pos: [0.07, 0.87, -0.12], cast: false }));

  // espelho
  g.add(rbox(0.66, 0.86, 0.03, std('#e3e7ea', 0.45), { r: 0.012, pos: [0, 1.48, -0.232] }));
  const mirror = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.8),
    stdNew({ color: '#dbe8ee', metalness: 0.85, roughness: 0.06, emissive: '#6f8896', emissiveIntensity: 0.4 })
  );
  mirror.position.set(0, 1.48, -0.215);
  g.add(mirror);

  // saboneteira, papel-toalha e lixeira
  g.add(rbox(0.07, 0.17, 0.09, std('#f4f6f7', 0.35), { r: 0.02, pos: [0.54, 1.18, -0.2] }));
  g.add(rbox(0.04, 0.04, 0.08, std('#4aa3c7', 0.4), { r: 0.012, pos: [0.54, 1.12, -0.15], cast: false }));
  g.add(rbox(0.26, 0.36, 0.13, std('#e9edf0', 0.4), { r: 0.03, pos: [-0.56, 1.3, -0.185] }));
  g.add(rbox(0.2, 0.025, 0.02, std('#2b2f36', 0.5), { pos: [-0.56, 1.16, -0.115], cast: false }));
  g.add(rbox(0.12, 0.05, 0.005, std('#ffffff', 0.9), { pos: [-0.56, 1.1, -0.12], cast: false }));
  g.add(cyl(0.11, 0.095, 0.3, std('#9aa3ad', 0.4, 0.5), { pos: [-0.62, 0.15, 0.1], seg: 22 }));
  g.add(cyl(0.115, 0.115, 0.02, std('#2b2f36', 0.5), { pos: [-0.62, 0.31, 0.1], seg: 22, cast: false }));
  return g;
}

/** Armário alto: portas fechadas embaixo, vitrine com medicamentos em cima. Costas em z = -d/2. */
function buildTallCabinet(w = 0.8, h = 1.9, d = 0.45) {
  const g = new THREE.Group();
  const body = std('#eceff1', 0.5);
  const dark = std('#d2d8dd', 0.5);
  const chrome = std('#b9c0c8', 0.25, 0.9);
  g.add(rbox(w, 0.08, d, std('#59636d', 0.6), { r: 0.01, pos: [0, 0.04, 0] })); // rodapé
  for (const sx of [-1, 1]) g.add(rbox(0.025, h - 0.08, d, body, { r: 0.008, pos: [sx * (w / 2 - 0.0125), 0.08 + (h - 0.08) / 2, 0] }));
  g.add(rbox(w, 0.03, d, body, { r: 0.008, pos: [0, h - 0.015, 0] }));
  g.add(rbox(w - 0.02, h - 0.1, 0.02, dark, { r: 0.005, pos: [0, 0.08 + (h - 0.08) / 2, -d / 2 + 0.01] }));
  // prateleiras e itens (parte de cima)
  const boxCols = ['#e8f0f4', '#3aa0c6', '#f2f2f2', '#e5b94c', '#d46a6a', '#8fb98c'];
  const shelfYs = [1.08, 1.34, 1.6, 1.86 - 0.03];
  shelfYs.forEach((y, i) => {
    g.add(rbox(w - 0.06, 0.02, d - 0.06, body, { r: 0.006, pos: [0, y, -0.005], cast: false }));
    if (i === shelfYs.length - 1) return;
    let x = -w / 2 + 0.1;
    let k = 0;
    while (x < w / 2 - 0.12) {
      const bw = 0.07 + ((i * 5 + k * 3) % 4) * 0.02;
      const bh = 0.1 + ((i + k) % 3) * 0.04;
      g.add(rbox(bw, bh, 0.1, std(boxCols[(i + k) % boxCols.length], 0.6), { r: 0.006, pos: [x + bw / 2, y + 0.01 + bh / 2, -0.04], cast: false }));
      x += bw + 0.025;
      k++;
    }
  });
  // portas de baixo
  for (const sx of [-1, 1]) {
    g.add(rbox(w / 2 - 0.02, 0.98, 0.022, std('#f7f9fa', 0.45), { r: 0.008, pos: [sx * (w / 4), 0.6, d / 2 - 0.011] }));
    g.add(rbox(0.014, 0.18, 0.024, chrome, { r: 0.005, pos: [sx * 0.035, 0.7, d / 2 + 0.012], cast: false }));
  }
  // portas de vidro em cima
  const glass = stdNew({ color: '#cfe6ee', roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false });
  for (const sx of [-1, 1]) {
    const cx = sx * (w / 4);
    const gw = w / 2 - 0.02;
    const gh = 0.8;
    const cy = 1.5;
    g.add(rbox(gw, gh, 0.014, glass, { r: 0.004, pos: [cx, cy, d / 2 - 0.007], cast: false }));
    g.add(rbox(gw, 0.025, 0.02, body, { r: 0.006, pos: [cx, cy + gh / 2, d / 2 - 0.005], cast: false }));
    g.add(rbox(gw, 0.025, 0.02, body, { r: 0.006, pos: [cx, cy - gh / 2, d / 2 - 0.005], cast: false }));
    g.add(rbox(0.025, gh, 0.02, body, { r: 0.006, pos: [cx - gw / 2, cy, d / 2 - 0.005], cast: false }));
    g.add(rbox(0.025, gh, 0.02, body, { r: 0.006, pos: [cx + gw / 2, cy, d / 2 - 0.005], cast: false }));
    g.add(rbox(0.014, 0.16, 0.024, chrome, { r: 0.005, pos: [sx * 0.035, 1.5, d / 2 + 0.012], cast: false }));
  }
  // cruz verde de farmácia
  g.add(rbox(0.1, 0.03, 0.01, std('#2fa36b', 0.5), { r: 0.004, pos: [0, 1.0, d / 2 + 0.003], cast: false }));
  g.add(rbox(0.03, 0.1, 0.01, std('#2fa36b', 0.5), { r: 0.004, pos: [0, 1.0, d / 2 + 0.003], cast: false }));
  return g;
}

/** Ar-condicionado split de parede. Costas em z = -0.105. */
function buildAirConditioner() {
  const g = new THREE.Group();
  const white = std('#f5f7f8', 0.35);
  g.add(rbox(1.0, 0.3, 0.21, white, { r: 0.07, pos: [0, 0, 0] }));
  g.add(rbox(0.94, 0.045, 0.16, std('#e0e5e8', 0.4), { r: 0.018, pos: [0, -0.12, 0.045], rot: [0.3, 0, 0], cast: false }));
  g.add(rbox(0.86, 0.016, 0.01, std('#252a31', 0.6), { r: 0.004, pos: [0, -0.085, 0.104], cast: false }));
  for (let i = 0; i < 4; i++) g.add(rbox(0.8, 0.005, 0.008, std('#dbe0e3', 0.5), { pos: [0, 0.095 - i * 0.012, 0.107], cast: false }));
  g.add(ball(0.009, stdNew({ color: '#5cffa0', emissive: '#37e386', emissiveIntensity: 1.6 }), { pos: [0.4, 0.01, 0.106], seg: 10, cast: false }));
  g.add(rbox(0.07, 0.022, 0.006, std('#8e979f', 0.5), { r: 0.004, pos: [-0.38, 0.01, 0.107], cast: false }));
  return g;
}

/** Aparador baixo com materiais em cima. Costas em z = -d/2. */
function buildCredenza(w = 1.3, d = 0.45) {
  const g = new THREE.Group();
  const wood = stdNew({ map: makeWoodTexture('#cdb287'), roughness: 0.5 });
  const body = std('#eceff1', 0.5);
  g.add(rbox(w, 0.78, d, body, { r: 0.015, pos: [0, 0.43, 0] }));
  g.add(rbox(w - 0.04, 0.07, d - 0.06, std('#59636d', 0.6), { r: 0.01, pos: [0, 0.035, 0] }));
  g.add(rbox(w + 0.04, 0.04, d + 0.03, wood, { r: 0.014, pos: [0, 0.84, 0.005], receive: true }));
  const n = 3;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w / n) * (i + 0.5);
    g.add(rbox(w / n - 0.03, 0.66, 0.02, std('#f7f9fa', 0.45), { r: 0.008, pos: [x, 0.43, d / 2 + 0.002] }));
    g.add(rbox(0.12, 0.014, 0.02, std('#9aa3ad', 0.3, 0.9), { r: 0.005, pos: [x, 0.7, d / 2 + 0.02], cast: false }));
  }
  // em cima: caixa de luvas, bandeja, caixa de lenços e frasco
  g.add(rbox(0.22, 0.11, 0.12, std('#58b6dd', 0.5), { r: 0.012, pos: [-0.45, 0.915, 0.0] }));
  g.add(rbox(0.12, 0.04, 0.005, std('#ffffff', 0.7), { pos: [-0.45, 0.92, 0.062], cast: false }));
  g.add(rbox(0.3, 0.02, 0.22, std('#c3cad1', 0.4, 0.6), { r: 0.008, pos: [0.0, 0.87, 0.02] }));
  g.add(rbox(0.1, 0.05, 0.06, std('#f2f2f2', 0.6), { r: 0.01, pos: [-0.04, 0.9, 0.02] }));
  g.add(cyl(0.025, 0.025, 0.1, std('#e8f0f4', 0.4), { pos: [0.08, 0.92, 0.03], seg: 16 }));
  g.add(cyl(0.016, 0.016, 0.02, std('#3aa0c6', 0.4), { pos: [0.08, 0.98, 0.03], seg: 12, cast: false }));
  g.add(rbox(0.2, 0.09, 0.1, std('#e5e2da', 0.7), { r: 0.015, pos: [0.46, 0.905, 0.0] }));
  return g;
}

function starBase(g, radius = 0.3, y = 0.07, chrome = std('#c7ccd3', 0.22, 0.95), dark = std('#2c3138', 0.55)) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    g.add(rbox(radius, 0.024, 0.032, chrome, { r: 0.01, pos: [Math.sin(a) * radius * 0.47, y, Math.cos(a) * radius * 0.47], rot: [0, a + Math.PI / 2, 0] }));
    g.add(ball(0.03, dark, { pos: [Math.sin(a) * radius * 0.95, 0.032, Math.cos(a) * radius * 0.95], seg: 12 }));
  }
}

/** Carrinho de parada: gavetas vermelhas + desfibrilador em cima. Frente em +z. */
function buildCrashCart() {
  const g = new THREE.Group();
  const red = std('#c23b35', 0.45);
  const redDark = std('#9f2c27', 0.5);
  const dark = std('#2c3138', 0.55);
  const chrome = std('#c7ccd3', 0.25, 0.9);
  g.add(rbox(0.62, 0.86, 0.5, red, { r: 0.025, pos: [0, 0.55, 0] }));
  g.add(rbox(0.66, 0.035, 0.54, std('#d8dde2', 0.4, 0.4), { r: 0.012, pos: [0, 0.995, 0], receive: true }));
  for (let i = 0; i < 4; i++) {
    const y = 0.24 + i * 0.205;
    g.add(rbox(0.56, 0.18, 0.02, i % 2 ? redDark : std('#d2453f', 0.45), { r: 0.008, pos: [0, y + 0.3, 0.255] }));
    g.add(rbox(0.2, 0.018, 0.03, chrome, { r: 0.007, pos: [0, y + 0.34, 0.275], cast: false }));
  }
  g.add(rbox(0.08, 0.025, 0.01, std('#ffffff', 0.5), { pos: [-0.22, 1.0, 0.255], cast: false }));
  g.add(rbox(0.025, 0.08, 0.01, std('#ffffff', 0.5), { pos: [-0.22, 1.0, 0.255], cast: false }));
  // desfibrilador
  const def = new THREE.Group();
  def.add(rbox(0.4, 0.17, 0.3, std('#2b3139', 0.45), { r: 0.03 }));
  def.add(rbox(0.2, 0.11, 0.012, stdNew({ color: '#08151d', emissive: '#1f8f6a', emissiveIntensity: 0.9, roughness: 0.3 }), { r: 0.004, pos: [-0.06, 0.0, 0.152], cast: false }));
  def.add(rbox(0.09, 0.09, 0.014, std('#e5a43a', 0.4), { r: 0.012, pos: [0.12, 0.0, 0.152], cast: false }));
  def.add(rbox(0.3, 0.025, 0.05, dark, { r: 0.01, pos: [0, 0.095, 0.0] }));
  def.position.set(0, 1.1, 0);
  g.add(def);
  // barra de empurrar, lateral
  g.add(rbox(0.04, 0.04, 0.54, chrome, { r: 0.015, pos: [-0.33, 0.9, 0] }));
  g.add(rbox(0.04, 0.2, 0.04, chrome, { r: 0.012, pos: [-0.33, 0.82, 0.25], cast: false }));
  g.add(rbox(0.04, 0.2, 0.04, chrome, { r: 0.012, pos: [-0.33, 0.82, -0.25], cast: false }));
  // rodízios
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(cyl(0.055, 0.055, 0.04, dark, { pos: [sx * 0.27, 0.055, sz * 0.2], rot: [0, 0, Math.PI / 2], seg: 18 }));
  }
  return g;
}

/** Ventilador mecânico em carrinho (em standby). */
function buildVentilator() {
  const g = new THREE.Group();
  const chrome = std('#c7ccd3', 0.22, 0.95);
  const body = std('#dfe4e8', 0.4);
  const dark = std('#2b3139', 0.45);
  starBase(g, 0.5);
  g.add(cyl(0.035, 0.04, 0.8, chrome, { pos: [0, 0.5, 0], seg: 14 }));
  const unit = new THREE.Group();
  unit.add(rbox(0.5, 0.36, 0.38, body, { r: 0.04 }));
  unit.add(rbox(0.46, 0.04, 0.34, dark, { r: 0.012, pos: [0, -0.17, 0.0] }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.21), new THREE.MeshBasicMaterial({ map: makeVentScreenTexture(), toneMapped: false }));
  scr.position.set(0, 0.04, 0.192);
  unit.add(rbox(0.38, 0.25, 0.016, dark, { r: 0.012, pos: [0, 0.04, 0.186], cast: false }));
  unit.add(scr);
  for (let i = 0; i < 4; i++) unit.add(cyl(0.022, 0.022, 0.03, std('#aab2bb', 0.3, 0.8), { pos: [-0.15 + i * 0.1, -0.12, 0.195], rot: [Math.PI / 2, 0, 0], seg: 14, cast: false }));
  unit.position.set(0, 1.25, 0.0);
  unit.rotation.x = -0.05;
  g.add(unit);
  // braço articulado + circuito do paciente + umidificador
  const hose = stdNew({ color: '#cfe5ee', roughness: 0.4, transparent: true, opacity: 0.85 });
  g.add(rbox(0.04, 0.04, 0.34, chrome, { r: 0.015, pos: [0.3, 1.18, 0.0] }));
  g.add(tube([[0.2, 1.2, 0.1], [0.32, 1.05, 0.2], [0.4, 0.9, 0.32], [0.34, 0.78, 0.4]], 0.014, hose, { seg: 32, cast: false }));
  g.add(tube([[0.12, 1.12, 0.14], [0.2, 0.95, 0.28], [0.28, 0.82, 0.38]], 0.014, std('#6fb6d4', 0.4), { seg: 32, cast: false }));
  g.add(cyl(0.06, 0.06, 0.12, stdNew({ color: '#d9eef6', roughness: 0.1, transparent: true, opacity: 0.5 }), { pos: [-0.3, 1.18, 0.0], seg: 18 }));
  return g;
}

/** Cilindro de oxigênio em suporte com fluxômetro. */
function buildO2Cylinder() {
  const g = new THREE.Group();
  const green = std('#2f8f5a', 0.35, 0.25);
  const chrome = std('#c7ccd3', 0.25, 0.9);
  g.add(rbox(0.26, 0.04, 0.26, std('#59636d', 0.5), { r: 0.015, pos: [0, 0.02, 0] }));
  g.add(cyl(0.075, 0.075, 0.62, green, { pos: [0, 0.35, 0], seg: 24 }));
  g.add(ball(0.075, green, { pos: [0, 0.66, 0], scale: [1, 0.7, 1], seg: 20 }));
  g.add(cyl(0.025, 0.03, 0.06, chrome, { pos: [0, 0.74, 0], seg: 12 }));
  g.add(rbox(0.12, 0.08, 0.07, chrome, { r: 0.02, pos: [0.0, 0.8, 0.03] }));
  g.add(cyl(0.04, 0.04, 0.02, std('#f4f6f7', 0.4), { pos: [0, 0.82, 0.075], rot: [Math.PI / 2, 0, 0], seg: 20, cast: false }));
  g.add(rbox(0.01, 0.025, 0.004, std('#e03a3a', 0.4), { pos: [0.005, 0.82, 0.087], cast: false }));
  g.add(cyl(0.012, 0.012, 0.1, std('#ffffff', 0.4), { pos: [0.06, 0.74, 0.02], rot: [0, 0, Math.PI / 2], seg: 10, cast: false }));
  g.add(rbox(0.04, 0.5, 0.03, std('#59636d', 0.5), { r: 0.01, pos: [0, 0.3, -0.115] }));
  return g;
}

/** Mesa de cabeceira/refeição (altura regulável). */
function buildOverbedTable() {
  const g = new THREE.Group();
  const wood = stdNew({ map: makeWoodTexture('#d8c7a4'), roughness: 0.45 });
  const chrome = std('#c7ccd3', 0.25, 0.9);
  g.add(rbox(0.76, 0.03, 0.4, wood, { r: 0.012, pos: [0, 0.96, 0], receive: true }));
  g.add(rbox(0.78, 0.015, 0.42, std('#9aa3ad', 0.3, 0.7), { r: 0.006, pos: [0, 0.935, 0], cast: false }));
  g.add(cyl(0.022, 0.022, 0.88, chrome, { pos: [0.3, 0.48, 0.0], seg: 12 }));
  g.add(rbox(0.06, 0.04, 0.52, chrome, { r: 0.015, pos: [0.3, 0.045, 0.0] }));
  g.add(rbox(0.44, 0.04, 0.05, chrome, { r: 0.015, pos: [0.1, 0.03, -0.24] }));
  g.add(rbox(0.44, 0.04, 0.05, chrome, { r: 0.015, pos: [0.1, 0.03, 0.24] }));
  for (const sz of [-1, 1]) g.add(ball(0.03, std('#2c3138', 0.5), { pos: [0.3, 0.03, sz * 0.26], seg: 12 }));
  g.add(cyl(0.035, 0.03, 0.09, stdNew({ color: '#d9eef6', roughness: 0.1, transparent: true, opacity: 0.5 }), { pos: [-0.2, 1.025, 0.05], seg: 18 }));
  g.add(cyl(0.04, 0.04, 0.012, std('#f4f6f7', 0.5), { pos: [0.0, 0.98, -0.02], seg: 20, cast: false }));
  g.add(rbox(0.14, 0.01, 0.1, std('#e9edf0', 0.6), { r: 0.004, pos: [0.15, 0.978, 0.06], cast: false }));
  return g;
}

/** Placa com o número do leito. */
function buildBedPlaque(n) {
  const g = new THREE.Group();
  g.add(rbox(0.3, 0.14, 0.02, std('#8d99a3', 0.4), { r: 0.008 }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.125), new THREE.MeshBasicMaterial({ map: makeLabelTexture(`LEITO ${n}`, { w: 224, h: 100 }), toneMapped: false }));
  face.position.z = 0.0105;
  g.add(face);
  return g;
}

/** Roupa de cama: ocupado = cobertor volumoso sobre o paciente; vago = lençol liso + cobertor dobrado. */
function addBedLinen(group, bx, bz, { occupied = true, blanket = '#f3f4f6' } = {}) {
  const blanketMat = std(blanket, 0.92);
  group.add(rbox(0.62, 0.13, 0.4, std('#f6f7f9', 0.85), { r: 0.06, pos: [bx, 0.665, bz - 0.78], receive: true }));
  if (occupied) {
    const len = 1.12;
    group.add(rbox(1.0, 0.29, len, blanketMat, { r: 0.09, pos: [bx, 0.768, bz + 0.44], receive: true }));
    group.add(rbox(1.02, 0.3, 0.1, std('#ffffff', 0.9), { r: 0.05, pos: [bx, 0.772, bz - 0.14], receive: true }));
    for (const sx of [-1, 1]) group.add(rbox(0.04, 0.24, len * 0.97, blanketMat, { r: 0.018, pos: [bx + sx * 0.5, 0.6, bz + 0.44] }));
  } else {
    group.add(rbox(0.96, 0.04, 1.4, std('#eef2f6', 0.9), { r: 0.018, pos: [bx, 0.64, bz + 0.1], receive: true }));
    group.add(rbox(0.96, 0.09, 0.5, blanketMat, { r: 0.035, pos: [bx, 0.69, bz + 0.62], receive: true }));
  }
}

export function buildConsultorioRoom(scene, caseData = {}) {
  const group = new THREE.Group();
  const shell = makeShell(group, {
    backColor: '#efe8dd',
    leftColor: '#a9c0b3',
    floorBase: '#cdc9c0',
    floorGrout: '#9b968c',
    trim: '#8b9a93',
    door: true,
  });
  addRoomLights(group, { target: [0, 0.8, -1], key: [3.0, 5.6, 3.2] });

  /* corredor atrás da porta */
  const corridorFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.4),
    stdNew({ map: makeTileTexture({ base: '#cfd2d4', grout: '#a4a9ae', tiles: 4, repeat: [1.5, 1] }), roughness: 0.35 })
  );
  corridorFloor.rotation.x = -Math.PI / 2;
  corridorFloor.position.set(-1.4, 0.001, -4.2);
  corridorFloor.receiveShadow = true;
  group.add(corridorFloor);
  const corrWallMat = stdNew({ map: makeWallTexture({ base: '#d9dde0', repeat: [1.5, 1] }), roughness: 0.9 });
  wallBox(group, corrWallMat, 3.6, 2.75, 0.12, -1.4, 1.375, -5.4);
  wallBox(group, corrWallMat, 0.12, 2.75, 2.4, -3.2, 1.375, -4.2);
  const corrLight = new THREE.PointLight('#e8f0ff', 0.7, 6, 2);
  corrLight.position.set(-1.7, 2.4, -4.0);
  group.add(corrLight);

  /* porta com batente */
  const frameMat = std('#e6e9ec', 0.5);
  group.add(
    rbox(0.07, 2.12, 0.2, frameMat, { r: 0.02, pos: [-2.235, 1.06, -3.0] }),
    rbox(0.07, 2.12, 0.2, frameMat, { r: 0.02, pos: [-1.165, 1.06, -3.0] }),
    rbox(1.14, 0.08, 0.2, frameMat, { r: 0.02, pos: [-1.7, 2.1, -3.0] })
  );
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-2.2, 0, -2.93);
  const doorWood = stdNew({ map: makeWoodTexture('#b3835a'), roughness: 0.55 });
  const leaf = rbox(1.0, 2.05, 0.055, doorWood, { r: 0.012, pos: [0.5, 1.025, -0.035] });
  doorPivot.add(leaf);
  const inset = std('#a2744d', 0.6);
  for (const y of [0.55, 1.5]) {
    doorPivot.add(rbox(0.62, y === 0.55 ? 0.5 : 0.7, 0.012, inset, { r: 0.004, pos: [0.5, y, -0.003], cast: false }));
  }
  const metal = std('#c9ced4', 0.25, 0.9);
  doorPivot.add(
    rbox(0.14, 0.022, 0.03, metal, { r: 0.01, pos: [0.88, 1.0, 0.0] }),
    cyl(0.03, 0.03, 0.02, metal, { pos: [0.93, 1.0, -0.02], rot: [Math.PI / 2, 0, 0], seg: 16 }),
    rbox(0.9, 0.18, 0.01, metal, { r: 0.004, pos: [0.5, 0.1, 0.0], cast: false })
  );
  group.add(doorPivot);

  /* decoração de parede */
  const poster = new THREE.Group();
  poster.add(rbox(0.88, 1.18, 0.04, std('#39424e', 0.5), { r: 0.012 }));
  const posterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.04), new THREE.MeshBasicMaterial({ map: makePosterTexture() }));
  posterFace.position.z = 0.022;
  poster.add(posterFace);
  poster.position.set(0.65, 1.55, -2.9);
  group.add(poster);

  const clock = new THREE.Group();
  clock.add(cyl(0.2, 0.2, 0.04, std('#2b2f36', 0.4), { rot: [Math.PI / 2, 0, 0], seg: 36 }));
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.18, 36), new THREE.MeshBasicMaterial({ map: makeClockTexture() }));
  clockFace.position.z = 0.022;
  clock.add(clockFace);
  clock.position.set(2.15, 1.95, -2.9);
  group.add(clock);

  for (const [x, y, w, h] of [
    [1.7, 1.45, 0.34, 0.26],
    [2.2, 1.45, 0.34, 0.26],
  ]) {
    const fr = new THREE.Group();
    fr.add(rbox(w, h, 0.03, std('#c0a36c', 0.4, 0.5), { r: 0.008 }));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), new THREE.MeshBasicMaterial({ color: '#f3f1ea' }));
    f.position.z = 0.017;
    fr.add(f);
    for (let i = 0; i < 3; i++) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry((w - 0.12) * (1 - i * 0.2), 0.012), new THREE.MeshBasicMaterial({ color: '#8a96a3' }));
      l.position.set(0, 0.04 - i * 0.04, 0.019);
      fr.add(l);
    }
    fr.position.set(x, y, -2.905);
    group.add(fr);
  }

  // dispenser de álcool gel
  const sanitizer = new THREE.Group();
  sanitizer.add(rbox(0.1, 0.22, 0.08, std('#f5f7f8', 0.35), { r: 0.025 }));
  sanitizer.add(rbox(0.06, 0.05, 0.1, std('#4aa3c7', 0.4), { r: 0.015, pos: [0, -0.04, 0.03] }));
  sanitizer.position.set(-0.95, 1.2, -2.89);
  group.add(sanitizer);

  /* maca de exame */
  const exam = new THREE.Group();
  const white = std('#eef1f3', 0.4);
  exam.add(rbox(0.7, 0.5, 1.62, white, { r: 0.04, pos: [0, 0.3, 0.02], receive: true }));
  for (const z of [-0.35, 0.05, 0.45]) {
    exam.add(rbox(0.62, 0.11, 0.012, std('#d2d8dd', 0.5), { r: 0.004, pos: [0.0, 0.5 - (z > 0 ? 0.0 : 0.0) - 0.1, z + 0.02 - 0.0], cast: false }));
  }
  exam.add(rbox(0.2, 0.014, 0.012, std('#9aa3ad', 0.3, 0.9), { r: 0.005, pos: [0.0, 0.35, 0.84] }));
  exam.add(rbox(0.76, 0.095, 1.62, std('#3f8fa5', 0.6), { r: 0.045, pos: [0, 0.6, 0.02], receive: true }));
  exam.add(rbox(0.74, 0.085, 0.55, std('#3f8fa5', 0.6), { r: 0.04, pos: [0, 0.69, -0.73], rot: [0.28, 0, 0], receive: true }));
  exam.add(cyl(0.045, 0.045, 0.7, std('#fbfbfb', 0.7), { pos: [0, 0.74, -1.0], rot: [0, 0, Math.PI / 2], seg: 20 }));
  exam.add(rbox(0.5, 0.02, 0.3, std('#fdfdfd', 0.8), { r: 0.008, pos: [0, 0.665, -0.5], cast: false }));
  const step = rbox(0.4, 0.17, 0.3, std('#bcc4cb', 0.5), { r: 0.04, pos: [0.52, 0.085, 0.45] });
  exam.add(step);
  exam.position.set(-2.45, 0, 0.55);
  group.add(exam);
  addShadow(group, -2.4, 0.57, 1.2, 2.2, 0.38);

  /* planta */
  const plant = buildPlant();
  plant.position.set(2.75, 0, -2.62);
  group.add(plant);
  addShadow(group, 2.75, -2.62, 0.6, 0.6, 0.3);

  /* pia com espelho (parede esquerda, perto da porta) */
  const sink = buildSinkUnit();
  sink.position.set(-2.93 + 0.25, 0, -2.2);
  sink.rotation.y = Math.PI / 2;
  group.add(sink);
  addShadow(group, -2.62, -2.2, 0.75, 1.0, 0.32);

  /* armário alto com vitrine (parede do fundo) */
  const cabinet = buildTallCabinet(0.8, 1.9, 0.45);
  cabinet.position.set(-0.45, 0, -2.93 + 0.225);
  group.add(cabinet);
  addShadow(group, -0.45, -2.68, 0.95, 0.7, 0.32);

  /* aparador baixo sob os quadros */
  const credenza = buildCredenza(1.3, 0.45);
  credenza.position.set(1.95, 0, -2.93 + 0.225);
  group.add(credenza);
  addShadow(group, 1.95, -2.68, 1.5, 0.7, 0.32);

  /* ar-condicionado split no alto da parede */
  const ac = buildAirConditioner();
  ac.position.set(1.0, 2.42, -2.93 + 0.105);
  group.add(ac);

  /* escrivaninha */
  const deskWood = stdNew({ map: makeWoodTexture('#cdb287'), roughness: 0.5 });
  const deskFrame = std('#e9edf0', 0.45);
  group.add(rbox(1.75, 0.045, 0.82, deskWood, { r: 0.016, pos: [0.65, 0.7275, -1.15], receive: true }));
  // lateral esquerda + módulo de gavetas
  group.add(rbox(0.045, 0.7, 0.78, deskFrame, { r: 0.014, pos: [-0.2, 0.35, -1.15] }));
  const drawers = rbox(0.42, 0.7, 0.76, deskFrame, { r: 0.016, pos: [1.2, 0.35, -1.15] });
  group.add(drawers);
  for (let i = 0; i < 3; i++) {
    group.add(
      rbox(0.38, 0.2, 0.012, std('#dde3e8', 0.5), { r: 0.006, pos: [1.2, 0.56 - i * 0.22, -0.765], cast: false }),
      rbox(0.12, 0.014, 0.016, std('#9aa3ad', 0.3, 0.9), { r: 0.005, pos: [1.2, 0.62 - i * 0.22, -0.755], cast: false })
    );
  }
  group.add(rbox(1.5, 0.3, 0.02, deskFrame, { r: 0.008, pos: [0.5, 0.58, -1.52] })); // painel frontal (lado do médico)

  // notebook
  const lap = new THREE.Group();
  lap.add(rbox(0.36, 0.016, 0.25, std('#c3c9d0', 0.3, 0.8), { r: 0.006 }));
  const lid = rbox(0.36, 0.24, 0.012, std('#b6bdc5', 0.3, 0.8), { r: 0.005, pos: [0, 0.115, -0.115], rot: [-0.22, 0, 0] });
  lap.add(lid);
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.33, 0.21),
    new THREE.MeshBasicMaterial({ map: makeEmrTexture(), toneMapped: false })
  );
  lapScreen.position.set(0, 0.115, -0.108);
  lapScreen.rotation.x = -0.22;
  lap.add(lapScreen);
  lap.position.set(0.35, 0.75, -1.22);
  lap.rotation.y = Math.PI;
  group.add(lap);

  // itens de mesa: porta-lápis, bloco, luminária
  group.add(
    cyl(0.04, 0.035, 0.09, std('#3b4a5c', 0.5), { pos: [1.05, 0.795, -1.4], seg: 18 }),
    rbox(0.2, 0.012, 0.28, std('#f7f6f1', 0.8), { r: 0.004, pos: [0.95, 0.757, -0.95], rot: [0, 0.2, 0], receive: true })
  );
  const lamp = new THREE.Group();
  lamp.add(cyl(0.07, 0.08, 0.018, std('#2b2f36', 0.4), { seg: 20 }));
  lamp.add(cyl(0.009, 0.009, 0.3, std('#2b2f36', 0.4), { pos: [0, 0.16, 0], seg: 8 }));
  lamp.add(cyl(0.012, 0.012, 0.22, std('#2b2f36', 0.4), { pos: [0.08, 0.3, 0], rot: [0, 0, 1.0], seg: 8 }));
  lamp.add(cyl(0.015, 0.06, 0.07, std('#e9edf0', 0.4), { pos: [0.17, 0.35, 0], rot: [0, 0, 0.5], seg: 16 }));
  lamp.position.set(1.4, 0.75, -1.4);
  group.add(lamp);

  /* cadeiras */
  const docChair = buildOfficeChair();
  docChair.position.set(0.65, 0, -1.8);
  group.add(docChair);
  const chairA = buildSideChair('#2b8ab8');
  chairA.position.set(0.28, 0, -0.35);
  chairA.rotation.y = Math.PI;
  const chairB = buildSideChair('#2b8ab8');
  chairB.position.set(1.02, 0, -0.35);
  chairB.rotation.y = Math.PI;
  group.add(chairA, chairB);
  addShadow(group, 0.65, -1.4, 2.4, 1.6, 0.3);
  addShadow(group, 0.65, -0.35, 1.7, 0.7, 0.28);

  /* elenco */
  const { baby, hasCompanion, compProfile, patProfile } = resolveCast(caseData, 'consultorio');
  const pd = caseData.patient || {};

  // médico sentado digitando
  const doctor = makeDoctor(caseData);
  group.add(doctor.group);

  // paciente e acompanhante (começam no corredor, atrás da porta)
  const patient = makePerson(
    patProfile,
    pd.shirtColor,
    caseData,
    baby ? '#f5cfa8' : '#f1c27d',
    baby ? { avatarGender: babyGender(pd) } : {}
  );
  const companion = hasCompanion ? makePerson(compProfile, pd.companionColor, caseData, '#e0ac69') : null;
  if (baby) poseHoldBaby(companion, patient); // o bebê vira "filho" do tronco da mãe
  else group.add(patient.group);
  if (companion) group.add(companion.group);

  scene.add(group);

  const seatSpots = {
    A: { x: 0.28, z: -0.35, rotY: Math.PI, seatTop: 0.465 },
    B: { x: 1.02, z: -0.35, rotY: Math.PI, seatTop: 0.465 },
  };
  const DOORWAY = [-1.7, -2.45];

  // quem entra primeiro: o acompanhante (se existir); o paciente vem atrás
  const leader = companion || patient;
  const follower = companion && !baby ? patient : null;
  const walkers = [{ fig: leader, spot: 'A', start: [-1.7, -3.9] }];
  if (follower) walkers.push({ fig: follower, spot: 'B', start: [-1.7, -4.55] });
  walkers.forEach((w) => {
    const s = seatSpots[w.spot];
    w.path = [DOORWAY, [-1.7, 0.3], [s.x, 0.3], [s.x, 0.05]];
    w.speed = 1.5;
    w.walkTime = Math.random() * 6;
  });

  function seatFigure(fig, spot) {
    const s = seatSpots[spot];
    poseSeated(fig, { arms: 'lap' });
    const back = -0.02;
    fig.group.position.set(s.x - Math.sin(s.rotY) * back, seatedGroupY(fig, s.seatTop), s.z - Math.cos(s.rotY) * back);
    fig.group.rotation.set(0, s.rotY, 0);
  }

  function seatDoctor() {
    poseSeated(doctor, { arms: 'type' });
    doctor.group.position.set(0.65, seatedGroupY(doctor, 0.465), -1.78);
    doctor.group.rotation.set(0, 0, 0);
  }

  function placeOutside() {
    walkers.forEach((w) => {
      poseStanding(w.fig);
      w.fig.group.position.set(w.start[0], 0, w.start[1]);
      w.fig.group.rotation.set(0, 0, 0);
      w.idx = 0;
      w.done = false;
      w.seated = false;
    });
  }

  let phase = 'idle'; // idle -> walking -> seated
  let doorAngle = 0;
  const figures = [doctor, patient, companion].filter(Boolean);
  const cast = { doctor, patient, companion };

  const room = {
    type: 'consultorio',
    group,
    doorPivot,
    doctor,
    patient,
    companion,
    isBaby: baby,
    ceiling: shell.ceiling,
    /** Câmeras sugeridas. `seated` = vista lateral com médico e paciente lado a lado (use quando phase vira 'seated'). */
    cameras: {
      final: { pos: [4.0, 3.6, 4.6], target: [0, 0.9, -1.0] },
      intro: { pos: [2.6, 2.3, 3.4], target: [-1.2, 1.0, -1.6] },
      seated: { pos: [4.3, 1.65, -1.0], target: [0.5, 0.98, -1.0] },
    },
    get phase() {
      return phase;
    },
    /** Estado antes da estação: médico digitando, paciente fora, porta fechada. */
    reset() {
      phase = 'idle';
      doorAngle = 0;
      doorPivot.rotation.y = 0;
      seatDoctor();
      placeOutside();
    },
    /** Inicia a estação: a porta abre e o paciente (e o acompanhante) entram e sentam. */
    start() {
      room.reset();
      phase = 'walking';
    },
    /** Pula a animação e deixa todos sentados (ex.: abrir o app com a estação já em andamento). */
    settle() {
      room.reset();
      walkers.forEach((w) => {
        seatFigure(w.fig, w.spot);
        w.done = true;
        w.seated = true;
      });
      phase = 'seated';
    },
    /** Chame todo frame. flags: { speaking, washedHands, posture } */
    update(t, dt = 1 / 60, flags = {}) {
      if (phase === 'walking') {
        walkers.forEach((w) => {
          if (w.seated) return;
          if (advanceWalker(w, dt)) {
            seatFigure(w.fig, w.spot);
            w.seated = true;
          }
        });
        if (walkers.every((w) => w.seated)) phase = 'seated';
      }
      const doorWanted = phase === 'walking' && walkers.some((w) => !w.seated && w.fig.group.position.z < -2.4);
      doorAngle = moveToward(doorAngle, doorWanted ? -Math.PI * 0.46 : 0, dt * 3.4);
      doorPivot.rotation.y = doorAngle;

      applyFlags(cast, flags);
      figures.forEach((f) => updateFigure(f, t, dt));
    },
  };

  room.reset();
  return room;
}

/* ================================================================== */
/*  ENFERMARIA                                                         */
/* ================================================================== */

function buildHospitalBed() {
  const bed = new THREE.Group();
  const frameLight = std('#dde1e5', 0.42);
  const frameMid = std('#9aa3ad', 0.4, 0.3);
  const dark = std('#2c3138', 0.55);
  const woodTex = makeWoodTexture('#6a5446');
  const wood = stdNew({ map: woodTex, roughness: 0.5 });

  // chassi + rodízios
  bed.add(rbox(0.8, 0.1, 1.7, frameMid, { r: 0.03, pos: [0, 0.24, 0] }));
  bed.add(rbox(0.2, 0.2, 0.2, frameMid, { r: 0.05, pos: [0, 0.14, 0] }));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 0.37;
      const cz = sz * 0.78;
      bed.add(rbox(0.06, 0.1, 0.1, frameLight, { r: 0.02, pos: [cx, 0.11, cz] }));
      const wheel = cyl(0.062, 0.062, 0.045, dark, { pos: [cx, 0.062, cz + 0.03], rot: [0, 0, Math.PI / 2], seg: 24 });
      bed.add(wheel);
      bed.add(cyl(0.03, 0.03, 0.05, std('#b3bac2', 0.3, 0.8), { pos: [cx, 0.062, cz + 0.03], rot: [0, 0, Math.PI / 2], seg: 14, cast: false }));
    }
  }

  // plataforma e colchão
  bed.add(rbox(0.98, 0.07, 2.04, std('#c3cad1', 0.5), { r: 0.025, pos: [0, 0.43, 0], receive: true }));
  bed.add(rbox(0.94, 0.17, 1.98, std('#dfe6eb', 0.85), { r: 0.07, pos: [0, 0.54, 0], receive: true }));

  // cabeceira e peseira (com painel amadeirado, como na referência)
  const board = (z, h, insetH) => {
    const g = new THREE.Group();
    g.add(rbox(1.02, h, 0.07, frameLight, { r: 0.03 }));
    g.add(rbox(0.74, insetH, 0.078, wood, { r: 0.012, pos: [0, -h * 0.08, 0] }));
    for (const sx of [-1, 1]) {
      g.add(rbox(0.1, 0.05, 0.08, dark, { r: 0.024, pos: [sx * 0.37, h * 0.28, 0] }));
    }
    g.position.set(0, 0.28 + h / 2, z);
    return g;
  };
  bed.add(board(-1.04, 0.76, 0.3));
  bed.add(board(1.04, 0.6, 0.27));

  // grades laterais
  const rail = (x, z, len) => {
    const g = new THREE.Group();
    g.add(rbox(0.05, 0.27, len, frameLight, { r: 0.022 }));
    g.add(rbox(0.054, 0.09, len * 0.72, dark, { r: 0.03 }));
    g.position.set(x, 0.84, z);
    return g;
  };
  bed.add(rail(-0.51, 0.0, 1.05));
  bed.add(rail(0.51, -0.5, 0.6));
  return bed;
}

function buildNightstand() {
  const g = new THREE.Group();
  const wood = stdNew({ map: makeWoodTexture('#4c3b33'), roughness: 0.5 });
  const metal = std('#aab1b9', 0.3, 0.85);
  const dark = std('#242a30', 0.6);
  g.add(rbox(0.56, 0.035, 0.5, wood, { r: 0.012, pos: [0, 0.775, 0], receive: true }));
  for (const sx of [-1, 1]) {
    g.add(rbox(0.02, 0.62, 0.46, dark, { r: 0.006, pos: [sx * 0.26, 0.45, 0] }));
  }
  g.add(rbox(0.5, 0.62, 0.02, dark, { r: 0.006, pos: [0, 0.45, -0.22] }));
  g.add(rbox(0.5, 0.17, 0.025, wood, { r: 0.008, pos: [0, 0.69, 0.235] }));
  g.add(rbox(0.2, 0.015, 0.02, metal, { r: 0.006, pos: [0, 0.69, 0.255] }));
  g.add(rbox(0.5, 0.39, 0.025, std('#2d343b', 0.55), { r: 0.008, pos: [0, 0.31, 0.235] }));
  g.add(rbox(0.012, 0.18, 0.02, metal, { r: 0.005, pos: [-0.2, 0.33, 0.255] }));
  g.add(rbox(0.5, 0.04, 0.46, metal, { r: 0.012, pos: [0, 0.14, 0] }));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(cyl(0.015, 0.015, 0.12, metal, { pos: [sx * 0.24, 0.07, sz * 0.2], seg: 8 }));
      g.add(ball(0.03, dark, { pos: [sx * 0.24, 0.03, sz * 0.2], seg: 12 }));
    }
  }

  // tablet em suporte
  const tablet = new THREE.Group();
  tablet.add(rbox(0.26, 0.012, 0.18, std('#1d2127', 0.4), { r: 0.006 }));
  const tscr = new THREE.Mesh(new THREE.PlaneGeometry(0.235, 0.158), new THREE.MeshBasicMaterial({ map: makeTabletTexture(), toneMapped: false }));
  tscr.rotation.x = -Math.PI / 2;
  tscr.position.y = 0.0072;
  tablet.add(tscr);
  tablet.position.set(0.06, 0.865, 0.02);
  tablet.rotation.set(0.62, 0.2, 0);
  g.add(tablet);
  g.add(rbox(0.2, 0.012, 0.09, std('#1d2127', 0.4), { r: 0.005, pos: [0.06, 0.8, -0.12], rot: [0.3, 0.2, 0] }));

  // jarra e copo
  const glass = stdNew({ color: '#d9eef6', roughness: 0.08, transparent: true, opacity: 0.45 });
  g.add(cyl(0.055, 0.05, 0.2, glass, { pos: [0.2, 0.89, -0.1], seg: 24 }));
  g.add(cyl(0.05, 0.05, 0.11, stdNew({ color: '#a9d8ea', roughness: 0.1, transparent: true, opacity: 0.55 }), { pos: [0.2, 0.845, -0.1], seg: 24, cast: false }));
  g.add(tube([[0.255, 0.95, -0.1], [0.3, 0.93, -0.1], [0.3, 0.85, -0.1], [0.252, 0.83, -0.1]], 0.007, glass, { seg: 12 }));
  g.add(cyl(0.03, 0.025, 0.07, glass, { pos: [-0.2, 0.83, 0.1], seg: 18 }));
  return g;
}

function buildIVPole(bagAndPumpY = 1.2, { extra = false } = {}) {
  const g = new THREE.Group();
  const chrome = std('#c7ccd3', 0.22, 0.95);
  const dark = std('#2c3138', 0.55);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    g.add(rbox(0.3, 0.024, 0.032, chrome, { r: 0.01, pos: [Math.sin(a) * 0.14, 0.07, Math.cos(a) * 0.14], rot: [0, a + Math.PI / 2, 0] }));
    g.add(ball(0.03, dark, { pos: [Math.sin(a) * 0.285, 0.032, Math.cos(a) * 0.285], seg: 12 }));
  }
  g.add(cyl(0.035, 0.035, 0.08, chrome, { pos: [0, 0.1, 0], seg: 16 }));
  g.add(cyl(0.014, 0.014, 1.0, chrome, { pos: [0, 0.6, 0], seg: 12 }));
  g.add(cyl(0.01, 0.01, 1.0, chrome, { pos: [0, 1.5, 0], seg: 12 }));
  g.add(cyl(0.02, 0.02, 0.06, dark, { pos: [0, 1.04, 0], seg: 14 }));
  // gancho
  g.add(rbox(0.5, 0.02, 0.02, chrome, { r: 0.008, pos: [0, 1.97, 0] }));
  for (const sx of [-1, 1]) {
    g.add(tube([[sx * 0.22, 1.97, 0], [sx * 0.22, 1.93, 0], [sx * 0.19, 1.915, 0]], 0.004, chrome, { seg: 10 }));
  }

  // bolsa de soro
  const bagMat = stdNew({ color: '#e7f4f8', roughness: 0.12, transparent: true, opacity: 0.5 });
  const fluid = stdNew({ color: '#b6dfea', roughness: 0.2, transparent: true, opacity: 0.78 });
  const bag = new THREE.Group();
  bag.add(rbox(0.13, 0.22, 0.04, bagMat, { r: 0.018, cast: false }));
  bag.add(rbox(0.118, 0.15, 0.034, fluid, { r: 0.016, pos: [0, -0.034, 0], cast: false }));
  bag.add(rbox(0.07, 0.07, 0.044, std('#f5f7f8', 0.5), { r: 0.006, pos: [0, 0.025, 0.002], cast: false }));
  bag.add(rbox(0.07, 0.014, 0.046, std('#3aa0c6', 0.5), { r: 0.004, pos: [0, 0.045, 0.002], cast: false }));
  bag.position.set(-0.19, 1.8, 0.04);
  g.add(bag);
  g.add(cyl(0.012, 0.012, 0.08, std('#e9eef1', 0.3), { pos: [-0.19, 1.62, 0.04], seg: 10 }));

  // bomba de infusão
  const pump = new THREE.Group();
  pump.add(rbox(0.17, 0.24, 0.12, std('#e9edf0', 0.4), { r: 0.025 }));
  pump.add(rbox(0.12, 0.085, 0.01, stdNew({ color: '#0b1730', emissive: '#1d6fd1', emissiveIntensity: 1.2, roughness: 0.3 }), { r: 0.004, pos: [0, 0.07, 0.062], cast: false }));
  pump.add(rbox(0.13, 0.06, 0.012, std('#242b33', 0.4), { r: 0.006, pos: [0, -0.04, 0.062], cast: false }));
  for (let i = 0; i < 4; i++) {
    pump.add(rbox(0.018, 0.012, 0.014, std('#8fb5c9', 0.4), { r: 0.004, pos: [-0.04 + i * 0.027, -0.04, 0.07], cast: false }));
  }
  pump.add(rbox(0.05, 0.09, 0.05, std('#9aa3ad', 0.4, 0.6), { r: 0.01, pos: [0, 0.0, -0.085] }));
  pump.position.set(0.075, bagAndPumpY, 0.06);
  g.add(pump);
  if (extra) {
    // segunda bomba + segunda bolsa
    const pump2 = pump.clone();
    pump2.position.set(0.075, bagAndPumpY - 0.27, 0.06);
    g.add(pump2);
    const bag2 = bag.clone();
    bag2.position.set(0.2, 1.8, 0.04);
    g.add(bag2);
    g.add(cyl(0.012, 0.012, 0.08, std('#e9eef1', 0.3), { pos: [0.2, 1.62, 0.04], seg: 10 }));
  }
  return g;
}

function buildGasPanel() {
  const g = new THREE.Group();
  g.add(rbox(1.2, 0.2, 0.05, std('#e8ebee', 0.4), { r: 0.018 }));
  g.add(rbox(1.24, 0.035, 0.065, std('#c8cdd3', 0.35, 0.4), { r: 0.014, pos: [0, 0.115, 0.006] }));
  g.add(rbox(1.24, 0.035, 0.065, std('#c8cdd3', 0.35, 0.4), { r: 0.014, pos: [0, -0.115, 0.006] }));
  const outlets = [
    ['#3fae62', -0.46],
    ['#1f6f4a', -0.27],
    ['#e9c33d', -0.08],
  ];
  for (const [color, x] of outlets) {
    g.add(rbox(0.1, 0.13, 0.03, std('#f4f5f7', 0.4), { r: 0.014, pos: [x, 0, 0.035] }));
    g.add(cyl(0.032, 0.032, 0.035, std(color, 0.35), { pos: [x, 0.005, 0.058], rot: [Math.PI / 2, 0, 0], seg: 20 }));
    g.add(cyl(0.012, 0.012, 0.04, std('#2b2f36', 0.4), { pos: [x, 0.005, 0.07], rot: [Math.PI / 2, 0, 0], seg: 12, cast: false }));
  }
  // tomadas
  for (const x of [0.2, 0.4, 0.58]) {
    g.add(rbox(0.1, 0.13, 0.025, std('#f7f7f8', 0.35), { r: 0.012, pos: [x, 0, 0.035] }));
    g.add(rbox(0.012, 0.04, 0.008, std('#2b2f36', 0.5), { pos: [x - 0.015, 0.018, 0.05], cast: false }));
    g.add(rbox(0.012, 0.04, 0.008, std('#2b2f36', 0.5), { pos: [x + 0.015, 0.018, 0.05], cast: false }));
    g.add(cyl(0.007, 0.007, 0.008, std('#2b2f36', 0.5), { pos: [x, -0.03, 0.05], rot: [Math.PI / 2, 0, 0], seg: 10, cast: false }));
  }
  return g;
}

function buildCurtain(width = 0.95, height = 2.2) {
  const g = new THREE.Group();
  const pleats = Math.max(7, Math.round(width * 7.4));
  const makePanel = (w, h, mat, y) => {
    const geo = new THREE.PlaneGeometry(w, h, 90, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, 0.05 * Math.sin((x / w) * Math.PI * 2 * pleats) + 0.012 * Math.sin((x / w) * 40));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const cloth = stdNew({ color: '#cfc3ad', roughness: 0.95, side: THREE.DoubleSide });
  const mesh = stdNew({
    map: makeCurtainMeshTexture(),
    roughness: 0.9,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  g.add(makePanel(width, 1.32, cloth, 0.4 + 0.66));
  g.add(makePanel(width, 0.82, mesh, 0.4 + 1.32 + 0.41));
  const track = rbox(width + 0.2, 0.035, 0.05, std('#b6bcc4', 0.3, 0.8), { r: 0.012, pos: [0, 2.64, 0] });
  g.add(track);
  for (let i = 0; i < 12; i++) {
    g.add(cyl(0.012, 0.012, 0.03, std('#d7dbe0', 0.4), { pos: [-width / 2 + 0.04 + i * (width - 0.08) / 11, 2.6, 0], seg: 8, cast: false }));
  }
  return g;
}

export function buildEnfermariaRoom(scene, caseData = {}) {
  const group = new THREE.Group();
  const shell = makeShell(group, {
    backColor: '#bcaeab',
    leftColor: '#b6a8a6',
    floorBase: '#c4c8cb',
    floorGrout: '#8f959b',
    trim: '#76828f',
    window: true,
    width: 9.6, // 3 leitos lado a lado, separados por cortinas
  });
  addRoomLights(group, {
    target: [1.4, 0.8, -1.2],
    key: [5.2, 6.4, 3.8],
    extent: 6.4,
    shadowSize: 4096,
    points: [
      [-1.3, -1.4],
      [1.5, 0.2],
      [3.9, -1.4],
      [5.6, 0.2],
    ],
  });

  /* leito 1 (o do atendimento) */
  const bedPos = new THREE.Vector3(-0.8, 0, -1.55);
  const bed = buildHospitalBed();
  bed.position.copy(bedPos);
  group.add(bed);
  addShadow(group, bedPos.x, bedPos.z, 1.7, 2.7, 0.42);
  addBedLinen(group, bedPos.x, bedPos.z, { occupied: true });

  /* parede do fundo: painel de gases, monitor, dispenser */
  const gas = buildGasPanel();
  gas.position.set(bedPos.x, 1.36, -2.88);
  group.add(gas);
  const plaque1 = buildBedPlaque(1);
  plaque1.position.set(bedPos.x, 2.1, -2.91);
  group.add(plaque1);

  const sock = new THREE.Group();
  sock.add(rbox(0.09, 0.13, 0.022, std('#f7f7f8', 0.35), { r: 0.012 }));
  sock.add(cyl(0.012, 0.012, 0.01, std('#2b2f36', 0.5), { rot: [Math.PI / 2, 0, 0], pos: [0, 0.015, 0.014], seg: 10, cast: false }));
  sock.add(cyl(0.012, 0.012, 0.01, std('#2b2f36', 0.5), { rot: [Math.PI / 2, 0, 0], pos: [0, -0.015, 0.014], seg: 10, cast: false }));
  sock.position.set(1.15, 0.45, -2.915);
  group.add(sock);

  const sanitizer = new THREE.Group();
  sanitizer.add(rbox(0.1, 0.22, 0.08, std('#f5f7f8', 0.35), { r: 0.025 }));
  sanitizer.add(rbox(0.06, 0.05, 0.1, std('#4aa3c7', 0.4), { r: 0.015, pos: [0, -0.04, 0.03] }));
  sanitizer.position.set(-2.4, 1.2, -2.89);
  group.add(sanitizer);

  /* cortinas divisórias (correm de trás para a frente, entre os leitos) */
  const BAY2 = 2.65;
  const BAY3 = 5.25;
  for (const cx of [1.35, 3.95]) {
    const curtain = buildCurtain(2.3, 2.2);
    curtain.position.set(cx, 0, -1.8);
    curtain.rotation.y = Math.PI / 2;
    group.add(curtain);
  }

  /* monitor de parede (um por leito) */
  const mkMonitor = (x, y, tex) => {
    const monitor = new THREE.Group();
    monitor.add(rbox(0.7, 0.46, 0.05, std('#14181d', 0.35), { r: 0.018 }));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.4), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    scr.position.z = 0.0265;
    monitor.add(scr);
    monitor.add(rbox(0.12, 0.1, 0.1, std('#2b3038', 0.4), { r: 0.02, pos: [0, 0, -0.07] }));
    monitor.position.set(x, y, -2.52);
    monitor.rotation.y = 0.26;
    group.add(monitor);
    group.add(
      cyl(0.014, 0.014, 0.3, std('#9aa3ad', 0.3, 0.8), { pos: [x, y, -2.7], rot: [Math.PI / 2, 0, 0], seg: 10 }),
      rbox(0.1, 0.13, 0.03, std('#2b3038', 0.4), { r: 0.012, pos: [x, y, -2.9] })
    );
    return scr;
  };
  const vitals = createVitalsScreen(caseData.vitals);
  const mscr = mkMonitor(-1.95, 1.65, vitals.texture);

  /* criado-mudo e suporte de soro do leito 1 */
  const nightstand = buildNightstand();
  nightstand.position.set(0.8, 0, -2.62);
  group.add(nightstand);
  addShadow(group, 0.8, -2.6, 0.8, 0.8, 0.4);

  const IV_X = 0.05;
  const iv = buildIVPole(1.18);
  iv.position.set(IV_X, 0, -2.2);
  group.add(iv);
  addShadow(group, IV_X, -2.2, 0.7, 0.7, 0.3);

  /* ---------------- leito 2: paciente dormindo, soro duplo, oxigênio e mesa de refeição ---------------- */
  const bed2Pos = new THREE.Vector3(BAY2, 0, -1.55);
  const bed2 = buildHospitalBed();
  bed2.position.copy(bed2Pos);
  group.add(bed2);
  addShadow(group, bed2Pos.x, bed2Pos.z, 1.7, 2.7, 0.42);
  addBedLinen(group, bed2Pos.x, bed2Pos.z, { occupied: true, blanket: '#a9cbe2' });
  const gas2 = buildGasPanel();
  gas2.position.set(BAY2 - 0.1, 1.36, -2.88);
  group.add(gas2);
  const plaque2 = buildBedPlaque(2);
  plaque2.position.set(BAY2, 2.1, -2.91);
  group.add(plaque2);
  const vitals2 = createVitalsScreen({ hr: 72, spo2: 94, sys: 138, dia: 82, rr: 18 });
  mkMonitor(BAY2 - 0.9, 1.88, vitals2.texture);
  const night2 = buildNightstand();
  night2.position.set(BAY2 - 0.95, 0, -2.62);
  group.add(night2);
  addShadow(group, BAY2 - 0.95, -2.6, 0.8, 0.8, 0.4);
  const iv2 = buildIVPole(1.3, { extra: true });
  iv2.position.set(BAY2 + 0.78, 0, -2.0);
  group.add(iv2);
  addShadow(group, BAY2 + 0.78, -2.0, 0.7, 0.7, 0.3);
  const o2 = buildO2Cylinder();
  o2.position.set(BAY2 + 1.12, 0, -2.72);
  group.add(o2);
  addShadow(group, BAY2 + 1.12, -2.72, 0.4, 0.4, 0.35);
  const table2 = buildOverbedTable();
  table2.position.set(BAY2 + 0.72, 0, -0.62);
  table2.rotation.y = Math.PI / 2 + 0.25;
  group.add(table2);
  addShadow(group, BAY2 + 0.72, -0.62, 0.9, 0.7, 0.3);

  /* ---------------- leito 3: leito vago com carrinho de parada e ventilador ---------------- */
  const bed3Pos = new THREE.Vector3(BAY3, 0, -1.55);
  const bed3 = buildHospitalBed();
  bed3.position.copy(bed3Pos);
  group.add(bed3);
  addShadow(group, bed3Pos.x, bed3Pos.z, 1.7, 2.7, 0.42);
  addBedLinen(group, bed3Pos.x, bed3Pos.z, { occupied: false, blanket: '#a9cbe2' });
  const gas3 = buildGasPanel();
  gas3.position.set(BAY3 - 0.1, 1.36, -2.88);
  group.add(gas3);
  const plaque3 = buildBedPlaque(3);
  plaque3.position.set(BAY3, 2.1, -2.91);
  group.add(plaque3);
  const vitals3 = createVitalsScreen({ hr: 0, spo2: 0, sys: 0, dia: 0, rr: 0 });
  vitals3.update(0.05);
  mkMonitor(BAY3 - 0.85, 1.88, vitals3.texture);
  const crash = buildCrashCart();
  crash.position.set(4.4, 0, -2.55);
  group.add(crash);
  addShadow(group, 4.4, -2.55, 0.8, 0.75, 0.38);
  const vent = buildVentilator();
  vent.position.set(BAY3 + 0.98, 0, -2.0);
  vent.rotation.y = -0.35;
  group.add(vent);
  addShadow(group, BAY3 + 0.98, -2.0, 0.9, 0.9, 0.3);
  const night3 = buildNightstand();
  night3.position.set(BAY3 + 0.98, 0, -0.85);
  night3.rotation.y = -Math.PI / 2;
  group.add(night3);
  addShadow(group, BAY3 + 0.98, -0.85, 0.8, 0.8, 0.35);

  /* poltrona do acompanhante */
  const armchair = buildArmchair();
  const chairPos = { x: -2.05, z: -0.7, rotY: 0.95 };
  armchair.position.set(chairPos.x, 0, chairPos.z);
  armchair.rotation.y = chairPos.rotY;
  group.add(armchair);
  addShadow(group, chairPos.x, chairPos.z, 1.1, 1.1, 0.4);

  /* elenco */
  const { baby, hasCompanion, compProfile, patProfile } = resolveCast(caseData, 'enfermaria');
  const pd = caseData.patient || {};

  const doctor = makeDoctor(caseData);
  group.add(doctor.group);
  const docShadow = addShadow(group, 0, 0, 0.7, 0.55, 0.35);

  const patient = makePerson(
    patProfile,
    baby ? pd.shirtColor : pd.gownColor || '#8fb8e6',
    caseData,
    baby ? '#f5cfa8' : '#f1c27d',
    baby ? { avatarGender: babyGender(pd) } : { shoeColor: '#d6dde4' }
  );
  const companion = hasCompanion ? makePerson(compProfile, pd.companionColor, caseData, '#e0ac69') : null;

  if (!baby) {
    // paciente deitado no leito
    poseLying(patient);
    setMood(patient, pd.mood || 'worried');
    patient.state.look.y = 0.35;
    const s = patient.state.scale;
    const depth = 0.138 * s; // espessura do tronco (costas -> plano médio)
    const headCenterY = 1.57 * s;
    patient.group.position.set(bedPos.x, 0.625 + depth + 0.002, bedPos.z - 0.75 + headCenterY);
    group.add(patient.group);
  } else if (!caseData.vitals) {
    Object.assign(vitals.vitals, { hr: 128, spo2: 98, sys: 92, dia: 56, rr: 34 }); // sinais típicos de lactente
  }

  if (companion) {
    poseSeated(companion, { arms: 'armrest' });
    const back = -0.02;
    companion.group.position.set(
      chairPos.x - Math.sin(chairPos.rotY) * back,
      seatedGroupY(companion, 0.44),
      chairPos.z - Math.cos(chairPos.rotY) * back
    );
    companion.group.rotation.y = chairPos.rotY;
    if (baby) poseHoldBaby(companion, patient); // o bebê fica no colo da mãe
    group.add(companion.group);
  }

  /* paciente do leito 2 (dormindo) */
  const patient2 = makePerson('elderly_female', '#9ec5e8', caseData, '#e0ac69', { shoeColor: '#d6dde4' });
  poseLying(patient2);
  setMood(patient2, 'neutral');
  setSleeping(patient2, true);
  patient2.state.look.y = 0.35;
  {
    const s2 = patient2.state.scale;
    patient2.group.position.set(bed2Pos.x, 0.625 + 0.138 * s2 + 0.002, bed2Pos.z - 0.75 + 1.57 * s2);
    group.add(patient2.group);
  }

  /* acesso venoso: bolsa -> bomba -> braço do paciente (só quando há paciente no leito) */
  const wristX = bedPos.x + 0.27;
  const dxIv = IV_X - 0.2;
  const ivLine = tube(
    [
      [0.01 + dxIv, 1.72, -2.16],
      [0.0 + dxIv, 1.45, -2.14],
      [0.13 + dxIv, 1.27, -2.14],
      [0.12 + dxIv, 1.02, -2.05],
      [-0.12 + dxIv, 0.98, -1.9],
      [-0.28 + dxIv, 0.88, -1.72],
      [wristX, 0.84, -1.55],
    ],
    0.0045,
    stdNew({ color: '#d8eef4', roughness: 0.15, transparent: true, opacity: 0.7 }),
    { seg: 96, cast: false, parent: group }
  );
  ivLine.visible = !baby;

  scene.add(group);

  /* onde o médico fica: ao lado do leito, ou diante da mãe quando é bebê de colo */
  const DOC = baby
    ? {
        x: -1.0,
        z: 0.15,
        yaw: Math.atan2(chairPos.x - -1.0, chairPos.z - 0.15),
      }
    : { x: -0.05, z: -1.0, yaw: -1.25 };
  const DOC_START = { x: 2.3, z: 2.1 };

  let doctorWalking = false;
  let walkTime = 0;
  const figures = [doctor, patient, patient2, companion].filter(Boolean);
  const cast = { doctor, patient, companion };

  function placeDoctor(x, z, yaw) {
    poseStanding(doctor);
    doctor.group.position.set(x, 0, z);
    doctor.group.rotation.set(0, yaw, 0);
  }

  const room = {
    type: 'enfermaria',
    group,
    monitorScreen: mscr,
    vitals,
    doctor,
    patient,
    companion,
    isBaby: baby,
    ceiling: shell.ceiling,
    cameras: {
      final: { pos: [5.9, 4.1, 6.1], target: [1.0, 0.9, -1.2] },
      intro: { pos: [2.2, 2.2, 3.4], target: [-0.6, 1.0, -1.0] },
    },
    ivLine,
    get phase() {
      return doctorWalking ? 'walking' : 'idle';
    },
    /** Estado antes da estação: médico ao lado do leito (ou da mãe, se for bebê). */
    reset() {
      doctorWalking = false;
      placeDoctor(DOC.x, DOC.z, DOC.yaw);
    },
    /** Inicia a estação: o médico entra andando até o leito. */
    start() {
      doctorWalking = true;
      walkTime = 0;
      placeDoctor(DOC_START.x, DOC_START.z, Math.atan2(DOC.x - DOC_START.x, DOC.z - DOC_START.z));
    },
    settle() {
      room.reset();
    },
    /** Chame todo frame. flags: { speaking, washedHands, posture } */
    update(t, dt = 1 / 60, flags = {}) {
      if (doctorWalking) {
        const pos = doctor.group.position;
        const dx = DOC.x - pos.x;
        const dz = DOC.z - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.03) {
          const step = Math.min(dist, 1.35 * dt);
          pos.x += (dx / dist) * step;
          pos.z += (dz / dist) * step;
          doctor.group.rotation.y = Math.atan2(dx, dz);
          walkTime += dt * 8.5;
          walkFigure(doctor, walkTime, 1);
        } else {
          placeDoctor(DOC.x, DOC.z, DOC.yaw);
          doctorWalking = false;
        }
      }
      docShadow.position.x = doctor.group.position.x;
      docShadow.position.z = doctor.group.position.z;

      applyFlags(cast, flags);
      vitals.update(dt);
      vitals2.update(dt);
      figures.forEach((f) => updateFigure(f, t, dt));
    },
  };

  room.reset();
  return room;
}
