import * as THREE from 'three';
import { std, stdNew, shade, ball, capsule, cyl, rbox, tube } from './sceneKit.js';

/**
 * Personagens estilizados e arredondados (estilo "toy"/animação 3D) feitos só com geometria
 * procedural — sem arquivos externos. Mantém a API anterior:
 *   createHumanFigure(opts) -> { group, parts: { leftLeg, rightLeg, torso, leftArm, rightArm, headGroup, mouth, ... } }
 * e adiciona: poses (em pé / sentado / deitado), caminhada, fala e expressões.
 *
 * Convenção: o personagem olha para +Z, pés em y = 0 (antes de escalar).
 * leftLeg/rightLeg/leftArm/rightArm são pivôs no quadril/ombro: rotation.x balança o membro.
 */

const HIP_Y = 0.8;
const THIGH = 0.4;
const SHIN = 0.4;
const HEAD_R = 0.185;
const U = (y) => y - HIP_Y; // coordenadas do grupo "upper" (pivô no quadril)

/* ------------------------------------------------------------------ */
/*  Utilidades de geometria                                            */
/* ------------------------------------------------------------------ */

function lathe(pairs, { segments = 36, phiStart = 0, phiLength = Math.PI * 2, zScale = 0.74, material }) {
  const base = pairs.map(([r, y]) => new THREE.Vector2(r, y));
  const smooth = new THREE.SplineCurve(base).getPoints(pairs.length * 6);
  const geo = new THREE.LatheGeometry(smooth, segments, phiStart, phiLength);
  geo.scale(1, 1, zScale);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.userData = { profile: smooth, zScale };
  return mesh;
}

function radiusAt(profile, y) {
  for (let i = 0; i < profile.length - 1; i++) {
    const a = profile[i];
    const b = profile[i + 1];
    if ((a.y <= y && y <= b.y) || (b.y <= y && y <= a.y)) {
      const t = (y - a.y) / (b.y - a.y || 1);
      return a.x + (b.x - a.x) * t;
    }
  }
  return profile[profile.length - 1].x;
}

/** z da superfície frontal de um lathe em (x, y). */
function frontZ(latheMesh, x, y) {
  const r = radiusAt(latheMesh.userData.profile, y);
  return latheMesh.userData.zScale * Math.sqrt(Math.max(r * r - x * x, 0));
}

function sub(parent, ...children) {
  children.forEach((c) => parent.add(c));
  return parent;
}

/* ------------------------------------------------------------------ */
/*  Cabelo                                                             */
/* ------------------------------------------------------------------ */

function hairCap(mat, { theta = 1.8, tilt = 0.85, grow = 1.07, y = 0.005, z = -0.004 } = {}) {
  const geo = new THREE.SphereGeometry(HEAD_R * grow, 44, 30, 0, Math.PI * 2, 0, theta);
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -tilt;
  m.position.set(0, y, z);
  m.castShadow = true;
  return m;
}

function buildHair(headGroup, style, hairMat, hairColor) {
  const add = (...m) => m.forEach((x) => headGroup.add(x));

  switch (style) {
    case 'short_male': {
      add(hairCap(hairMat, { theta: 1.56, tilt: 0.63 }));
      // topete suave na frente
      const quiff = ball(0.075, hairMat, { pos: [0.015, 0.155, 0.085], scale: [1.5, 0.7, 1.15], rot: [0.5, 0, -0.18] });
      add(quiff);
      break;
    }
    case 'boy': {
      add(hairCap(hairMat, { theta: 1.62, tilt: 0.68, grow: 1.08 }));
      const fringe = ball(0.085, hairMat, { pos: [-0.02, 0.135, 0.11], scale: [1.7, 0.62, 1], rot: [0.55, 0, 0.16] });
      add(fringe);
      break;
    }
    case 'long_female': {
      add(hairCap(hairMat, { theta: 1.95, tilt: 0.78, grow: 1.08 }));
      const back = capsule(0.105, 0.3, hairMat, { pos: [0, -0.2, -0.085], scale: [1.4, 1, 0.74], rot: [0.06, 0, 0] });
      const sideL = capsule(0.036, 0.22, hairMat, { pos: [-0.158, -0.085, 0.03], rot: [0, 0, 0.1] });
      const sideR = capsule(0.036, 0.22, hairMat, { pos: [0.158, -0.085, 0.03], rot: [0, 0, -0.1] });
      const part = ball(0.08, hairMat, { pos: [0.03, 0.14, 0.1], scale: [1.9, 0.6, 1], rot: [0.5, 0, -0.25] });
      add(back, sideL, sideR, part);
      break;
    }
    case 'ponytail': {
      add(hairCap(hairMat, { theta: 1.62, tilt: 0.68, grow: 1.075 }));
      const tail = capsule(0.052, 0.24, hairMat, { pos: [0, -0.1, -0.215], rot: [0.62, 0, 0] });
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 20), std('#3b82f6', 0.5));
      tie.position.set(0, 0.035, -0.19);
      tie.rotation.x = 0.62 + Math.PI / 2;
      const part = ball(0.08, hairMat, { pos: [0.03, 0.14, 0.1], scale: [1.9, 0.6, 1], rot: [0.5, 0, -0.25] });
      add(tail, tie, part);
      break;
    }
    case 'pigtails': {
      add(hairCap(hairMat, { theta: 1.66, tilt: 0.72, grow: 1.08 }));
      const bowMat = std('#f43f5e', 0.45);
      for (const sx of [-1, 1]) {
        const tail = capsule(0.045, 0.18, hairMat, { pos: [sx * 0.2, -0.04, -0.02], rot: [0, 0, sx * -0.28] });
        const tieBall = ball(0.03, bowMat, { pos: [sx * 0.185, 0.075, -0.02] });
        const bowL = ball(0.024, bowMat, { pos: [sx * 0.21, 0.1, -0.02], scale: [1, 0.7, 0.7] });
        add(tail, tieBall, bowL);
      }
      const fringe = ball(0.085, hairMat, { pos: [0, 0.14, 0.11], scale: [1.9, 0.6, 1], rot: [0.55, 0, 0] });
      add(fringe);
      break;
    }
    case 'elderly_female': {
      add(hairCap(hairMat, { theta: 1.9, tilt: 0.85, grow: 1.08 }));
      // cachinhos ao redor
      for (let i = 0; i < 12; i++) {
        const a = -2.35 + (i / 11) * 4.7; // costas e laterais, deixa o rosto livre
        const curl = ball(0.05, hairMat, {
          pos: [Math.sin(a) * 0.168, -0.03 + Math.cos(a * 2) * 0.012, -Math.cos(a) * 0.155 - 0.01],
        });
        add(curl);
      }
      const top = ball(0.1, hairMat, { pos: [0, 0.15, -0.02], scale: [1.35, 0.7, 1.2] });
      add(top);
      break;
    }
    case 'elderly_male': {
      // calvície avançada: só uma coroa baixa nas laterais e atrás
      add(hairCap(hairMat, { theta: 1.15, tilt: 1.22, grow: 1.06, y: -0.01 }));
      for (const sx of [-1, 1]) {
        add(ball(0.048, hairMat, { pos: [sx * 0.163, 0.015, -0.035], scale: [0.7, 1.4, 1.5] }));
      }
      break;
    }
    case 'baby':
    case 'baby_girl': {
      add(hairCap(hairMat, { theta: 1.32, tilt: 0.72, grow: 1.04 }));
      add(ball(0.034, hairMat, { pos: [0, 0.178, 0.07], scale: [1, 1.5, 1], seg: 12 }));
      if (style === 'baby_girl') {
        const bow = std('#f472b6', 0.45);
        add(
          ball(0.03, bow, { pos: [-0.034, 0.2, 0.078], scale: [1.6, 0.85, 0.7], rot: [0, 0, 0.45], seg: 12 }),
          ball(0.03, bow, { pos: [0.034, 0.2, 0.078], scale: [1.6, 0.85, 0.7], rot: [0, 0, -0.45], seg: 12 }),
          ball(0.014, bow, { pos: [0, 0.2, 0.08], seg: 10 })
        );
      }
      break;
    }
    case 'short_neat_male':
    default: {
      add(hairCap(hairMat, { theta: 1.54, tilt: 0.62 }));
      const side = ball(0.07, hairMat, { pos: [0.02, 0.15, 0.09], scale: [1.6, 0.6, 1.1], rot: [0.5, 0, -0.15] });
      add(side);
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Rosto                                                              */
/* ------------------------------------------------------------------ */

function buildFace(headGroup, { skinColor, hairColor, eyeColor, female, child, glasses }) {
  const skin = std(skinColor, 0.55);
  const skinDeep = std(shade(skinColor, 0.92), 0.6);

  // cabeça + queixo
  const head = ball(HEAD_R, skin, { seg: 40, scale: [1, 1.05, 1] });
  headGroup.add(head);
  const chin = ball(0.11, skin, { pos: [0, -0.095, 0.045], scale: [1.05, 0.85, 0.92], seg: 28 });
  headGroup.add(chin);

  // orelhas
  for (const sx of [-1, 1]) {
    headGroup.add(ball(0.04, skinDeep, { pos: [sx * 0.182, -0.005, 0], scale: [0.45, 1.05, 0.8], seg: 16 }));
  }

  // nariz
  headGroup.add(ball(0.024, skin, { pos: [0, -0.028, 0.176], scale: [0.95, 1.15, 1.05], seg: 20 }));

  // bochechas
  const blush = new THREE.MeshBasicMaterial({
    color: female || child ? '#ff7e8b' : '#e9806f',
    transparent: true,
    opacity: child ? 0.3 : 0.2,
    depthWrite: false,
  });
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), blush);
    cheek.position.set(sx * 0.108, -0.045, 0.138);
    cheek.scale.set(1, 0.8, 0.3);
    cheek.rotation.y = sx * 0.55;
    headGroup.add(cheek);
  }

  // olhos
  const eyes = [];
  const sclera = std('#fbfbfd', 0.35);
  const iris = std(eyeColor, 0.3);
  const pupil = std('#0a0a0e', 0.2);
  const spark = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lashCol = female ? '#241512' : shade(hairColor, 0.7);
  const eyeScale = child ? 1.18 : 1;

  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(sx * 0.066, 0.025, 0.163);
    eye.scale.setScalar(eyeScale);
    eye.add(ball(0.033, sclera, { scale: [1, 1.12, 0.6], seg: 20, cast: false }));
    eye.add(ball(0.0215, iris, { pos: [sx * -0.002, 0, 0.012], scale: [1, 1, 0.5], seg: 18, cast: false }));
    eye.add(ball(0.0105, pupil, { pos: [sx * -0.002, 0, 0.0165], scale: [1, 1, 0.4], seg: 12, cast: false }));
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), spark);
    sp.position.set(0.008, 0.009, 0.0225);
    eye.add(sp);
    // linha dos cílios
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, female ? 0.0048 : 0.0036, 6, 18, 2.3),
      std(lashCol, 0.6)
    );
    lash.rotation.z = Math.PI / 2 - 1.15;
    lash.position.z = 0.016;
    eye.add(lash);
    headGroup.add(eye);
    eyes.push(eye);
  }

  // sobrancelhas
  const browMat = std(shade(hairColor, 0.85), 0.8);
  const brows = [];
  for (const sx of [-1, 1]) {
    const b = capsule(0.0068, child ? 0.04 : 0.05, browMat, {
      pos: [sx * 0.068, 0.077, 0.158],
      rot: [0, sx * -0.38, Math.PI / 2],
      seg: 8,
      cast: false,
    });
    const restY = 0.077 + (child ? 0.014 : 0);
    b.position.y = restY;
    b.userData = { baseY: restY, restY, sx };
    headGroup.add(b);
    brows.push(b);
  }

  // boca (animável: scale.y abre) + sorriso
  const mouthGeo = new THREE.SphereGeometry(0.02, 18, 12);
  mouthGeo.scale(1.7, 0.34, 0.5);
  const mouth = new THREE.Mesh(mouthGeo, std('#6e1f2e', 0.5));
  mouth.position.set(0, -0.083, 0.162);

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.07, 0.0042, 6, 24, 1.15),
    std(female ? '#b64a5c' : '#a24a4a', 0.5)
  );
  smile.rotation.z = Math.PI * 1.5 - 0.575;
  smile.position.set(0, -0.0145, 0.166);
  headGroup.add(mouth, smile);

  // óculos
  if (glasses) {
    const frame = std(glasses === 'gold' ? '#a98756' : '#2b2f38', 0.35, glasses === 'gold' ? 0.6 : 0.1);
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0048, 8, 32), frame);
      ring.position.set(sx * 0.066, 0.025, 0.188);
      ring.scale.set(1.05, 0.92, 1);
      headGroup.add(ring);
      tube(
        [
          [sx * 0.108, 0.03, 0.18],
          [sx * 0.17, 0.028, 0.1],
          [sx * 0.186, 0.02, 0.0],
        ],
        0.0032,
        frame,
        { seg: 12, cast: false, parent: headGroup }
      );
    }
    const bridge = cyl(0.0035, 0.0035, 0.03, frame, { pos: [0, 0.03, 0.192], rot: [0, 0, Math.PI / 2], seg: 8, parent: headGroup });
    bridge.castShadow = false;
  }

  return { eyes, brows, mouth, smile, head };
}

/* ------------------------------------------------------------------ */
/*  Figura                                                             */
/* ------------------------------------------------------------------ */

export function createHumanFigure({
  shirtColor = '#38bdf8',
  pantsColor = '#1e293b',
  skinColor = '#f1c27d',
  hairColor = '#1f2937',
  eyeColor = '#4a3022',
  isDoctor = false,
  avatarGender = 'male',
  profile = null,
  scale = 1,
  shoeColor = null,
  sleeves = null, // 'long' | 'short'
  glasses = undefined, // false | true | 'gold'
  hairStyle = null,
  blanketColor = null,
} = {}) {
  if (profile === 'baby') {
    return createBabyFigure({ skinColor, hairColor, shirtColor, eyeColor, avatarGender, blanketColor, scale });
  }
  const isChildGirl = profile === 'child_girl';
  const isChildBoy = profile === 'child_boy';
  const isChild = isChildGirl || isChildBoy;
  const isElderly = profile === 'elderly_female' || profile === 'elderly_male';

  const gender =
    profile === 'child_girl' || profile === 'elderly_female' || profile === 'adult_female' || profile === 'mother'
      ? 'female'
      : profile === 'child_boy' || profile === 'elderly_male' || profile === 'adult_male' || profile === 'father'
      ? 'male'
      : avatarGender;
  const female = gender === 'female';

  const resolvedScale = isChild ? Math.min(scale, 0.72) : scale;
  const hairCol = isElderly ? (female ? '#e6e8ee' : '#cfd4dc') : hairColor;
  const useGlasses = glasses === undefined ? isElderly : glasses;
  const sleeveType = sleeves || (isDoctor || isElderly ? 'long' : 'short');

  const group = new THREE.Group();
  group.scale.setScalar(resolvedScale);

  /* materiais */
  const skin = std(skinColor, 0.55);
  const scrubColor = isDoctor ? shirtColor : shirtColor;
  const shirtMat = std(scrubColor, 0.7);
  const pantsMat = std(pantsColor, 0.8);
  const coatMat = isDoctor
    ? stdNew({ color: '#f6f7f9', roughness: 0.72, side: THREE.DoubleSide })
    : null;
  const shoeMat = std(shoeColor || (isDoctor ? '#eef1f4' : '#2b3340'), 0.55);
  const hairMat = stdNew({ color: hairCol, roughness: 0.62 });

  /* medidas do corpo */
  const B = female
    ? { sx: 0.205, sR: 0.178, cR: 0.168, wR: 0.138, hR: 0.186 }
    : { sx: 0.238, sR: 0.206, cR: 0.19, wR: 0.168, hR: 0.178 };
  if (isElderly) B.wR += 0.028;
  if (isChild) {
    B.wR += 0.022;
    B.sx -= 0.02;
  }

  /* ---------- pernas ---------- */
  function buildLeg(sx) {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.092, HIP_Y, 0);
    capsule(0.074, THIGH - 0.148, pantsMat, { pos: [0, -THIGH / 2, 0], parent: hip });
    const knee = new THREE.Group();
    knee.position.set(0, -THIGH, 0);
    hip.add(knee);
    ball(0.064, pantsMat, { parent: knee });
    capsule(0.058, 0.26, pantsMat, { pos: [0, -0.19, 0], parent: knee });
    rbox(0.108, 0.072, 0.252, shoeMat, { r: 0.034, pos: [0, -0.364, 0.05], parent: knee });
    return { hip, knee };
  }
  const L = buildLeg(-1);
  const R = buildLeg(1);

  /* ---------- tronco / quadril ---------- */
  const upper = new THREE.Group();
  upper.position.set(0, HIP_Y, 0);

  const pelvis = lathe(
    [
      [B.hR * 0.9, 0.58],
      [B.hR * 0.935, 0.64],
      [B.hR * 0.945, 0.72],
      [B.hR * 0.93, 0.8],
    ],
    { material: pantsMat, zScale: 0.78 }
  );

  const torso = lathe(
    [
      [B.hR * 0.975, 0.72],
      [B.hR, 0.8],
      [B.wR, 0.95],
      [B.cR, 1.1],
      [B.sR, 1.22],
      [B.sR * 0.62, 1.3],
      [0.072, 1.345],
    ],
    { material: shirtMat, zScale: 0.74 }
  );
  torso.position.y = U(0);

  group.add(L.hip, R.hip, pelvis);
  upper.add(torso);

  /* jaleco do médico */
  let coatUpper = null;
  let coatSkirt = null;
  if (isDoctor) {
    const gap = 0.32;
    coatUpper = lathe(
      [
        [B.hR * 1.12, 0.8],
        [B.wR * 1.15, 0.95],
        [B.cR * 1.1, 1.1],
        [B.sR * 1.08, 1.22],
        [B.sR * 0.68, 1.3],
        [0.088, 1.35],
      ],
      { material: coatMat, zScale: 0.82, phiStart: gap, phiLength: Math.PI * 2 - gap * 2 }
    );
    coatSkirt = lathe(
      [
        [B.hR * 1.62, 0.44],
        [B.hR * 1.42, 0.56],
        [B.hR * 1.2, 0.69],
        [B.hR * 1.12, 0.8],
      ],
      { material: coatMat, zScale: 0.8, phiStart: 0.1, phiLength: Math.PI * 2 - 0.2 }
    );
    coatUpper.position.y = U(0);
    upper.add(coatUpper);
    group.add(coatSkirt);

    // gola
    const collarMat = coatMat;
    for (const sx of [-1, 1]) {
      const collar = rbox(0.07, 0.115, 0.016, collarMat, {
        r: 0.007,
        pos: [sx * 0.062, U(1.285), 0.088],
        rot: [-0.32, sx * -0.42, sx * 0.62],
      });
      upper.add(collar);
    }
    // bolso, crachá, caneta
    const px = female ? -0.1 : -0.115;
    const pocket = rbox(0.075, 0.062, 0.01, coatMat, {
      r: 0.004,
      pos: [px, U(0.9), frontZ(coatUpper, px, 0.9) + 0.004],
      rot: [0, -Math.asin(Math.min(0.9, Math.abs(px) / radiusAt(coatUpper.userData.profile, 0.9))) * 0.9 * -1, 0],
    });
    const badge = rbox(0.05, 0.034, 0.006, std('#ffffff', 0.4), {
      r: 0.003,
      pos: [0.098, U(1.12), frontZ(coatUpper, 0.098, 1.12) + 0.004],
      rot: [0, 0.5, 0],
    });
    const badgeStripe = rbox(0.05, 0.009, 0.0065, std('#0ea5e9', 0.4), {
      r: 0.002,
      pos: [0.098, U(1.12) + 0.013, frontZ(coatUpper, 0.098, 1.12) + 0.0045],
      rot: [0, 0.5, 0],
    });
    const pen = cyl(0.004, 0.004, 0.045, std('#2563eb', 0.4), {
      pos: [px + 0.02, U(0.93), frontZ(coatUpper, px + 0.02, 0.93) + 0.012],
      seg: 8,
    });
    upper.add(pocket, badge, badgeStripe, pen);

    // estetoscópio
    const stethMat = std('#22262e', 0.4, 0.2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.0095, 8, 32), stethMat);
    ring.position.set(0, U(1.36), -0.004);
    ring.rotation.x = Math.PI / 2 - 0.25;
    upper.add(ring);
    const zf = (y, x) => frontZ(coatUpper, x, y) + 0.013;
    for (const sx of [-1, 1]) {
      tube(
        [
          [sx * 0.07, U(1.375), 0.03],
          [sx * 0.092, U(1.3), zf(1.3, 0.092)],
          [sx * 0.068, U(1.2), zf(1.2, 0.068)],
          [sx * 0.034, U(1.1), zf(1.1, 0.034)],
          [0.0, U(1.04), zf(1.04, 0.0)],
        ],
        0.0075,
        stethMat,
        { seg: 24, cast: false, parent: upper }
      );
    }
    const chest = cyl(0.026, 0.026, 0.013, std('#b9c0c9', 0.3, 0.7), {
      pos: [0, U(1.035), zf(1.035, 0)],
      rot: [Math.PI / 2 - 0.08, 0, 0],
      seg: 24,
    });
    upper.add(chest);
  }

  /* ---------- braços ---------- */
  const longSleeve = sleeveType === 'long';
  const sleeveMat = isDoctor ? coatMat : shirtMat;
  const forearmMat = longSleeve ? sleeveMat : skin;

  function buildArm(sx) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * B.sx, U(1.236), 0);
    ball(0.06, sleeveMat, { parent: shoulder });
    capsule(0.052, 0.196, sleeveMat, { pos: [0, -0.15, 0], parent: shoulder });
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.3, 0);
    shoulder.add(elbow);
    ball(0.05, longSleeve ? sleeveMat : skin, { parent: elbow });
    capsule(0.044, 0.2, forearmMat, { pos: [0, -0.15, 0], parent: elbow });
    if (longSleeve) {
      cyl(0.048, 0.048, 0.022, sleeveMat, { pos: [0, -0.268, 0], seg: 20, parent: elbow });
    }
    ball(0.045, skin, { pos: [0, -0.312, 0.006], scale: [0.95, 1.18, 0.78], parent: elbow });
    ball(0.016, skin, { pos: [sx * -0.034, -0.292, 0.018], scale: [0.8, 1.3, 0.8], seg: 12, parent: elbow });
    return { shoulder, elbow };
  }
  const AL = buildArm(-1);
  const AR = buildArm(1);

  /* ---------- pescoço e cabeça ---------- */
  const neck = cyl(0.056, 0.064, 0.11, skin, { pos: [0, U(1.375), 0], seg: 20 });
  const headGroup = new THREE.Group();
  const headScale = isChild ? 1.3 : 1.12;
  headGroup.scale.setScalar(headScale);
  headGroup.position.set(0, U(1.57 + (isChild ? 0.02 : 0)), isElderly ? 0.035 : 0);

  const face = buildFace(headGroup, {
    skinColor,
    hairColor: hairCol,
    eyeColor,
    female,
    child: isChild,
    glasses: useGlasses ? (isElderly && female ? 'gold' : true) : false,
  });

  const style =
    hairStyle ||
    (isChildGirl
      ? 'pigtails'
      : isChildBoy
      ? 'boy'
      : profile === 'elderly_female'
      ? 'elderly_female'
      : profile === 'elderly_male'
      ? 'elderly_male'
      : isDoctor
      ? female
        ? 'ponytail'
        : 'short_neat_male'
      : female
      ? 'long_female'
      : 'short_male');
  buildHair(headGroup, style, hairMat, hairCol);

  upper.add(AL.shoulder, AR.shoulder, neck, headGroup);
  if (isElderly) upper.rotation.x = 0.09;
  group.add(upper);

  /* sombra de contato circular simples sob os pés é feita pela sala */

  const parts = {
    leftLeg: L.hip,
    rightLeg: R.hip,
    leftKnee: L.knee,
    rightKnee: R.knee,
    torso,
    upper,
    pelvis,
    coatSkirt,
    leftArm: AL.shoulder,
    rightArm: AR.shoulder,
    leftForearm: AL.elbow,
    rightForearm: AR.elbow,
    headGroup,
    mouth: face.mouth,
    smile: face.smile,
    eyes: face.eyes,
    brows: face.brows,
  };

  const fig = {
    group,
    parts,
    state: {
      pose: 'standing',
      speaking: false,
      talk: 0,
      gesture: true,
      phase: Math.random() * 6.28,
      nextBlink: 1 + Math.random() * 3,
      blinkT: -10,
      look: { x: isElderly ? 0.08 : 0, y: 0 },
      mood: 'neutral',
      base: null,
      defaultBase: null,
      elderly: isElderly,
      scale: resolvedScale,
      baseScale: resolvedScale,
      walking: false,
      holding: null,
      heldBy: null,
      posture: 'natural',
      handwash: false,
      cry: 0,
      isBaby: false,
      lean: isElderly ? 0.09 : 0,
      upperY: HIP_Y,
    },
  };

  poseStanding(fig);
  setMood(fig, 'neutral');
  return fig;
}

/* ------------------------------------------------------------------ */
/*  Bebê de colo                                                       */
/* ------------------------------------------------------------------ */

/**
 * Bebê estilizado (corpo de macacão + manta nas perninhas), em pé no seu próprio eixo:
 * cabeça em +Y, rosto em +Z, origem no quadril. Use poseHoldBaby(mae, bebe) para colocá-lo no colo.
 * Tem a mesma API dos outros personagens (parts, state), então updateFigure/setMood/setSpeaking funcionam.
 */
function createBabyFigure({
  skinColor = '#f3c9a0',
  hairColor = '#3b2a1e',
  shirtColor = '#bfe3d0',
  eyeColor = '#4a3022',
  avatarGender = 'male',
  blanketColor = null,
  scale = 1,
} = {}) {
  const female = avatarGender === 'female';
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const skin = std(skinColor, 0.5);
  const onesie = std(shirtColor, 0.8);
  const diaper = std('#f7f7f4', 0.85);
  const blanketMain = blanketColor || (female ? '#f6cfdd' : '#f4e6a6');
  const blanket = std(blanketMain, 0.92);
  const blanketFold = std(shade(blanketMain, 1.06), 0.92);
  const hairMat = stdNew({ color: hairColor, roughness: 0.62 });

  const upper = new THREE.Group();
  group.add(upper);

  // tronco (grupo animado para respirar)
  const torsoG = new THREE.Group();
  upper.add(torsoG);
  capsule(0.076, 0.1, onesie, { pos: [0, 0.075, 0], scale: [1.08, 1, 0.92], seg: 20, parent: torsoG });
  ball(0.084, diaper, { pos: [0, -0.012, 0], scale: [1.1, 0.82, 1], seg: 20, parent: torsoG });

  // manta nas pernas + dobra + pezinhos de meia
  capsule(0.09, 0.12, blanket, { pos: [0, -0.078, 0.004], scale: [1.06, 1, 0.96], seg: 20, parent: upper });
  const fold = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.02, 10, 28), blanketFold);
  fold.position.set(0, 0.056, 0.002);
  fold.rotation.x = Math.PI / 2;
  fold.scale.set(1.08, 0.95, 1);
  fold.castShadow = true;
  upper.add(fold);
  for (const sx of [-1, 1]) {
    ball(0.031, onesie, { pos: [sx * 0.036, -0.218, 0.04], scale: [1, 0.85, 1.25], seg: 12, parent: upper });
  }

  // braços
  function buildBabyArm(sx) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * 0.1, 0.162, 0);
    capsule(0.03, 0.05, onesie, { pos: [0, -0.04, 0], seg: 12, parent: shoulder });
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.085, 0);
    shoulder.add(elbow);
    capsule(0.025, 0.05, skin, { pos: [0, -0.035, 0], seg: 12, parent: elbow });
    ball(0.03, skin, { pos: [0, -0.078, 0.004], scale: [1, 1.05, 0.9], seg: 12, parent: elbow });
    return { shoulder, elbow };
  }
  const AL = buildBabyArm(-1);
  const AR = buildBabyArm(1);
  upper.add(AL.shoulder, AR.shoulder);

  // cabeça grande
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.27, 0.005);
  headGroup.scale.setScalar(0.66);
  const face = buildFace(headGroup, {
    skinColor,
    hairColor,
    eyeColor,
    female,
    child: true,
    glasses: false,
  });
  buildHair(headGroup, female ? 'baby_girl' : 'baby', hairMat, hairColor);
  upper.add(headGroup);

  // compatibilidade com a API das pessoas (pernas "vazias")
  const emptyLegL = new THREE.Group();
  const emptyLegR = new THREE.Group();
  const emptyKneeL = new THREE.Group();
  const emptyKneeR = new THREE.Group();

  const base = {
    lArm: [-0.3, 0, -0.38],
    lFore: [-0.95, 0, 0.1],
    rArm: [-0.3, 0, 0.38],
    rFore: [-0.95, 0, -0.1],
  };
  AL.shoulder.rotation.set(...base.lArm);
  AL.elbow.rotation.set(...base.lFore);
  AR.shoulder.rotation.set(...base.rArm);
  AR.elbow.rotation.set(...base.rFore);

  const fig = {
    group,
    parts: {
      leftLeg: emptyLegL,
      rightLeg: emptyLegR,
      leftKnee: emptyKneeL,
      rightKnee: emptyKneeR,
      torso: torsoG,
      upper,
      pelvis: null,
      coatSkirt: null,
      leftArm: AL.shoulder,
      rightArm: AR.shoulder,
      leftForearm: AL.elbow,
      rightForearm: AR.elbow,
      headGroup,
      mouth: face.mouth,
      smile: face.smile,
      eyes: face.eyes,
      brows: face.brows,
    },
    state: {
      pose: 'standing',
      speaking: false,
      talk: 0,
      gesture: false,
      phase: Math.random() * 6.28,
      nextBlink: 1 + Math.random() * 3,
      blinkT: -10,
      look: { x: 0, y: 0 },
      mood: 'neutral',
      base,
      defaultBase: base,
      elderly: false,
      scale,
      baseScale: scale,
      walking: false,
      holding: null,
      heldBy: null,
      posture: 'natural',
      handwash: false,
      cry: 0,
      isBaby: true,
      lean: 0,
      upperY: 0,
    },
  };
  setMood(fig, 'neutral');
  return fig;
}

const CRADLE_ARMS = {
  lArm: [-0.5, 0, 0.12],
  lFore: [-1.35, -0.2, 0],
  rArm: [-0.5, 0, -0.12],
  rFore: [-1.35, 0.2, 0],
};

/**
 * Coloca o bebê no colo de `mother` (nos braços, em "berço"): o bebê vira filho do tronco da mãe,
 * então acompanha respiração, inclinação e caminhada. Chame depois de criar os dois (e não adicione
 * baby.group à cena: ele passa a ser filho da mãe).
 */
export function poseHoldBaby(mother, baby, { offset = [-0.04, 0.36, 0.27], tilt = 0.95 } = {}) {
  const holder = new THREE.Group();
  holder.position.set(offset[0], offset[1], offset[2]);
  // deita o bebê: cabeça -> +X (esquerda da mãe), rosto -> +Y; depois inclina o rosto para frente
  const m = new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1);
  holder.quaternion.setFromRotationMatrix(m);
  holder.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt));

  if (baby.group.parent) baby.group.parent.remove(baby.group);
  baby.group.position.set(0, 0, 0);
  baby.group.rotation.set(0, 0, 0);
  baby.group.scale.setScalar(baby.state.baseScale / mother.state.scale);
  holder.add(baby.group);
  mother.parts.upper.add(holder);

  mother.state.holding = baby;
  mother.state.gesture = false;
  mother.parts.holder = holder;
  baby.state.heldBy = mother;
  applyArms(mother);
  return mother;
}

/* ------------------------------------------------------------------ */
/*  Poses                                                              */
/* ------------------------------------------------------------------ */

const HUNCH_ARMS = {
  standing: { lArm: [-0.3, 0, -0.05], lFore: [-1.35, 0, 0.55], rArm: [-0.3, 0, 0.05], rFore: [-1.35, 0, -0.55] },
  seated: { lArm: [-0.42, 0, -0.04], lFore: [-1.4, 0, 0.7], rArm: [-0.42, 0, 0.04], rFore: [-1.4, 0, -0.7] },
  lying: { lArm: [-0.05, 0, 0.12], lFore: [-1.45, 0, 0.5], rArm: [-0.05, 0, -0.12], rFore: [-1.45, 0, -0.5] },
};

/** Aplica os braços da pose atual considerando: bebê no colo e postura "curvado" (mãos no peito/abdômen). */
function applyArms(fig) {
  const s = fig.state;
  const p = fig.parts;
  let a = s.defaultBase;
  if (s.holding) a = CRADLE_ARMS;
  else if (s.posture === 'hunched' && !s.isBaby && HUNCH_ARMS[s.pose]) a = HUNCH_ARMS[s.pose];
  if (!a) return;
  p.leftArm.rotation.set(...a.lArm);
  p.leftForearm.rotation.set(...a.lFore);
  p.rightArm.rotation.set(...a.rArm);
  p.rightForearm.rotation.set(...a.rFore);
  s.base = a;
}

function setArms(fig, { lArm = [0, 0, 0], lFore = [0, 0, 0], rArm = [0, 0, 0], rFore = [0, 0, 0] }) {
  fig.state.defaultBase = { lArm, lFore, rArm, rFore };
  applyArms(fig);
}

export function poseStanding(fig) {
  const p = fig.parts;
  const s = fig.state;
  s.pose = 'standing';
  s.walking = false;
  s.gesture = !s.holding && !s.isBaby;
  s.lean = s.elderly ? 0.09 : 0;
  fig.group.rotation.x = 0;
  p.leftLeg.rotation.set(0, 0, 0);
  p.rightLeg.rotation.set(0, 0, 0);
  p.leftKnee.rotation.set(0, 0, 0);
  p.rightKnee.rotation.set(0, 0, 0);
  if (p.coatSkirt) p.coatSkirt.visible = true;
  p.upper.position.y = s.upperY ?? HIP_Y;
  p.upper.rotation.set(s.lean, 0, 0);
  setArms(fig, {
    lArm: [0.03, 0, -0.07],
    lFore: [-0.22, 0, 0],
    rArm: [0.03, 0, 0.07],
    rFore: [-0.22, 0, 0],
  });
  return fig;
}

/**
 * Sentado. arms: 'lap' (mãos no colo) | 'type' (digitando) | 'armrest' (apoiados nos braços da cadeira).
 * Posicione o grupo com seatedGroupY(): quadril no assento.
 */
export function poseSeated(fig, { arms = 'lap' } = {}) {
  const p = fig.parts;
  const s = fig.state;
  s.pose = 'seated';
  s.walking = false;
  s.gesture = !s.holding && !s.isBaby;
  s.lean = s.elderly ? 0.07 : 0;
  fig.group.rotation.x = 0;
  p.leftLeg.rotation.set(-1.36, 0, -0.05);
  p.rightLeg.rotation.set(-1.36, 0, 0.05);
  p.leftKnee.rotation.set(1.34, 0, 0);
  p.rightKnee.rotation.set(1.34, 0, 0);
  if (p.coatSkirt) p.coatSkirt.visible = false;
  p.upper.position.y = s.upperY ?? HIP_Y;
  p.upper.rotation.set(s.lean, 0, 0);

  if (arms === 'type') {
    setArms(fig, {
      lArm: [-0.62, 0, -0.1],
      lFore: [-0.86, 0, 0.12],
      rArm: [-0.62, 0, 0.1],
      rFore: [-0.86, 0, -0.12],
    });
  } else if (arms === 'armrest') {
    setArms(fig, {
      lArm: [-0.4, 0, -0.2],
      lFore: [-0.95, 0, 0.15],
      rArm: [-0.4, 0, 0.2],
      rFore: [-0.95, 0, -0.15],
    });
  } else {
    setArms(fig, {
      lArm: [-0.18, 0, -0.07],
      lFore: [-1.15, 0, 0.55],
      rArm: [-0.18, 0, 0.07],
      rFore: [-1.15, 0, -0.55],
    });
  }
  return fig;
}

/** y do grupo para o quadril ficar sobre um assento de altura seatTop. */
export function seatedGroupY(fig, seatTop) {
  return seatTop + 0.074 * fig.state.scale - HIP_Y * fig.state.scale;
}

/** Deitado de costas (cabeça para -Z). */
export function poseLying(fig) {
  const p = fig.parts;
  const s = fig.state;
  s.pose = 'lying';
  s.walking = false;
  s.gesture = false;
  s.lean = 0;
  fig.group.rotation.set(-Math.PI / 2, 0, 0);
  p.leftLeg.rotation.set(0.0, 0, -0.06);
  p.rightLeg.rotation.set(0.0, 0, 0.06);
  p.leftKnee.rotation.set(0.05, 0, 0);
  p.rightKnee.rotation.set(0.05, 0, 0);
  if (p.coatSkirt) p.coatSkirt.visible = false;
  p.upper.position.y = s.upperY ?? HIP_Y;
  p.upper.rotation.set(0, 0, 0);
  setArms(fig, {
    lArm: [0.0, 0, -0.16],
    lFore: [0, 0.0, 0.62],
    rArm: [0.0, 0, 0.16],
    rFore: [0, 0.0, -0.62],
  });
  return fig;
}

/** Ciclo de caminhada. phase em radianos (use t * velocidade), amount 0..1. Com bebê no colo, os braços ficam parados. */
export function walkFigure(fig, phase, amount = 1) {
  const p = fig.parts;
  const s = fig.state;
  s.walking = true;
  const sn = Math.sin(phase);
  const c = Math.cos(phase);
  p.leftLeg.rotation.x = sn * 0.55 * amount;
  p.rightLeg.rotation.x = -sn * 0.55 * amount;
  p.leftKnee.rotation.x = Math.max(0, -c) * 0.7 * amount;
  p.rightKnee.rotation.x = Math.max(0, c) * 0.7 * amount;
  if (!s.holding) {
    p.leftArm.rotation.x = -sn * 0.42 * amount;
    p.rightArm.rotation.x = sn * 0.42 * amount;
    p.leftForearm.rotation.x = -0.25 - Math.max(0, sn) * 0.35 * amount;
    p.rightForearm.rotation.x = -0.25 - Math.max(0, -sn) * 0.35 * amount;
  }
  p.upper.position.y = (s.upperY ?? HIP_Y) + Math.abs(Math.cos(phase)) * 0.014 * amount;
  p.upper.rotation.z = sn * 0.025 * amount;
}

/** Olha para um ponto (rotação suave de cabeça relativa ao corpo). */
export function lookAt(fig, { x = 0, y = 0 } = {}) {
  fig.state.look.x = x;
  fig.state.look.y = y;
}

/* ------------------------------------------------------------------ */
/*  Expressões, postura e fala                                         */
/* ------------------------------------------------------------------ */

export function setMood(fig, mood = 'neutral') {
  const { brows, smile } = fig.parts;
  fig.state.mood = mood;
  const cfg = {
    neutral: { tilt: 0, raise: 0, smile: 1 },
    happy: { tilt: 0.05, raise: 0.004, smile: 1.35 },
    worried: { tilt: 0.34, raise: 0.006, smile: 0.0 },
    pain: { tilt: 0.46, raise: 0.002, smile: 0.0 },
  }[mood] || { tilt: 0, raise: 0, smile: 1 };
  fig.state.moodCfg = cfg;
  brows.forEach((b) => {
    const sx = b.userData.sx;
    b.rotation.z = Math.PI / 2 + sx * cfg.tilt;
    b.userData.baseY = b.userData.restY + cfg.raise;
    b.position.y = b.userData.baseY;
  });
  smile.userData.mood = cfg.smile;
  smile.visible = cfg.smile > 0.01;
  smile.scale.set(1, cfg.smile > 1 ? 1.4 : 1, 1);
}

/**
 * Postura do paciente: 'natural' | 'hunched' (curvado/com dor: mãos no peito, cabeça baixa)
 * | 'restless' (agitado/ansioso: inquieto) | 'still' (imóvel).
 * Em bebê: 'restless' vira choro, 'hunched' vira choramingo.
 */
export function setPosture(fig, mode = 'natural') {
  const s = fig.state;
  if (s.posture === mode) return;
  s.posture = mode;
  if (s.isBaby) setMood(fig, mode === 'restless' ? 'pain' : mode === 'hunched' ? 'worried' : 'neutral');
  applyArms(fig);
}

/** Liga/desliga a animação de lavar as mãos (braços à frente, esfregando). */
export function setHandWash(fig, on = true) {
  if (fig.state.handwash === !!on) return;
  fig.state.handwash = !!on;
  if (!on) applyArms(fig);
}

/** Olhos fechados (paciente dormindo em outro leito). */
export function setSleeping(fig, on = true) {
  fig.state.sleeping = !!on;
}

/** Liga/desliga a fala (boca + cabeça + mãos). */
export function setSpeaking(fig, speaking = true) {
  fig.state.speaking = !!speaking;
}

/** Chame todo frame: respiração, piscadas, olhar, fala, postura, choro do bebê. t = segundos, dt = delta. */
export function updateFigure(fig, t, dt = 1 / 60) {
  const p = fig.parts;
  const s = fig.state;
  s.talk += ((s.speaking ? 1 : 0) - s.talk) * Math.min(1, dt * 9);
  const talk = s.talk;
  const hunched = s.posture === 'hunched';
  const restless = s.posture === 'restless';

  // respiração
  const br = Math.sin(t * (s.isBaby ? 3.2 : 1.75) + s.phase);
  p.torso.scale.set(1 + 0.012 * br, 1 + 0.006 * br, 1 + 0.024 * br);

  // piscar (dormindo: olhos fechados)
  if (s.sleeping) s.nextBlink = t + 5;
  if (!s.sleeping && t > s.nextBlink) {
    s.blinkT = t;
    s.nextBlink = t + 2.4 + Math.random() * 3.6;
  }
  const bt = t - s.blinkT;
  const blink = s.sleeping ? 1 : bt >= 0 && bt < 0.17 ? Math.sin((bt / 0.17) * Math.PI) : 0;
  p.eyes.forEach((e) => (e.scale.y = Math.max(0.08, 1 - 0.94 * blink) * (e.userData.sy ?? (e.userData.sy = e.scale.x))));

  // boca: fala e choro
  s.cry += ((s.isBaby ? (restless ? 1 : hunched ? 0.4 : 0) : 0) - s.cry) * Math.min(1, dt * 4);
  const env =
    Math.abs(Math.sin(t * 11.3 + s.phase)) * (0.55 + 0.45 * Math.abs(Math.sin(t * 3.9 + 1.7)));
  const cryOpen = s.cry * (0.5 + 0.5 * Math.abs(Math.sin(t * 6.5 + s.phase)));
  const open = Math.max(talk * env, cryOpen);
  p.mouth.scale.set(1 - 0.2 * open, 1 + 3.9 * open, 1);
  p.mouth.position.y = -0.083 - open * 0.004;
  if (p.smile.userData.mood > 0.01) p.smile.visible = talk < 0.3 && s.cry < 0.2;

  p.brows.forEach((b) => {
    b.position.y = b.userData.baseY + talk * env * 0.004;
  });

  // cabeça: olhar + postura + balanço de fala
  p.headGroup.rotation.set(
    s.look.x + (hunched ? (s.pose === 'lying' ? 0.06 : 0.16) : 0) + talk * 0.035 * Math.sin(t * 2.9 + s.phase),
    s.look.y + (restless && !s.isBaby ? Math.sin(t * 3.2 + s.phase) * 0.09 : 0) + talk * 0.08 * Math.sin(t * 1.9 + 0.5 + s.phase),
    talk * 0.03 * Math.sin(t * 2.3 + s.phase) + (s.cry > 0.05 ? Math.sin(t * 5 + s.phase) * 0.06 * s.cry : 0)
  );

  // tronco: inclinação/inquietação (a caminhada controla o próprio balanço)
  if (!s.walking) {
    p.upper.rotation.x = s.lean + (hunched && !s.isBaby && s.pose !== 'lying' ? 0.14 : 0);
    p.upper.rotation.z = restless && !s.isBaby ? Math.sin(t * 4.5 + s.phase) * 0.04 : 0;
  }

  // braços
  const base = s.base;
  if (s.handwash && s.pose !== 'lying') {
    const rub = Math.sin(t * 16);
    p.leftArm.rotation.set(-0.62 + rub * 0.07, 0, 0.16);
    p.rightArm.rotation.set(-0.62 - rub * 0.07, 0, -0.16);
    p.leftForearm.rotation.set(-1.2 + rub * 0.12, 0.25, 0.55);
    p.rightForearm.rotation.set(-1.2 - rub * 0.12, -0.25, -0.55);
  } else if (s.isBaby && base) {
    const w = 0.1 + s.cry * 0.35;
    const f = 1.8 + s.cry * 2.6;
    p.leftArm.rotation.x = base.lArm[0] + Math.sin(t * f + s.phase) * w;
    p.rightArm.rotation.x = base.rArm[0] + Math.sin(t * f * 1.13 + s.phase + 1.2) * w;
    p.leftForearm.rotation.x = base.lFore[0] + Math.sin(t * f * 1.3 + s.phase) * w;
    p.rightForearm.rotation.x = base.rFore[0] + Math.sin(t * f * 0.9 + s.phase + 2) * w;
  } else if (s.gesture && base && s.pose !== 'lying' && !s.walking && !s.holding) {
    const g = talk * (0.5 + 0.5 * Math.sin(t * 2.4 + s.phase));
    const seated = s.pose === 'seated';
    p.rightArm.rotation.set(base.rArm[0] - g * (seated ? 0.18 : 0.28), base.rArm[1], base.rArm[2]);
    p.rightForearm.rotation.set(base.rFore[0] - g * (seated ? 0.32 : 0.62), base.rFore[1], base.rFore[2]);
  }
}
