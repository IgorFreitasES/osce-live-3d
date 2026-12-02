import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ------------------------------------------------------------------ */
/*  Materiais                                                          */
/* ------------------------------------------------------------------ */

const matCache = new Map();

/** MeshStandardMaterial compartilhado (cache por cor/rugosidade/metal). Não altere o resultado. */
export function std(color, roughness = 0.6, metalness = 0) {
  const key = `${color}|${roughness}|${metalness}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    matCache.set(key, m);
  }
  return m;
}

/** Material novo (use quando precisar de emissive, transparência, mapas…). */
export function stdNew(params) {
  return new THREE.MeshStandardMaterial(params);
}

export function shade(hex, factor) {
  const c = new THREE.Color(hex).multiplyScalar(factor);
  return `#${c.getHexString()}`;
}

export function mix(hexA, hexB, t) {
  const c = new THREE.Color(hexA).lerp(new THREE.Color(hexB), t);
  return `#${c.getHexString()}`;
}

/* ------------------------------------------------------------------ */
/*  Primitivas com acabamento arredondado                              */
/* ------------------------------------------------------------------ */

function finish(mesh, { pos, rot, scale, cast = true, receive = false, parent } = {}) {
  if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (parent) parent.add(mesh);
  return mesh;
}

/** Caixa com cantos arredondados. */
export function rbox(w, h, d, material, opts = {}) {
  const maxR = Math.min(w, h, d) / 2 - 0.0005;
  const r = Math.min(opts.r ?? Math.min(w, h, d) * 0.28, maxR);
  const geo = new RoundedBoxGeometry(w, h, d, opts.seg ?? (Math.max(w, h, d) < 0.3 ? 2 : 3), r);
  return finish(new THREE.Mesh(geo, material), opts);
}

export function cyl(rTop, rBottom, h, material, opts = {}) {
  const geo = new THREE.CylinderGeometry(rTop, rBottom, h, opts.seg ?? 28);
  return finish(new THREE.Mesh(geo, material), opts);
}

export function ball(r, material, opts = {}) {
  const geo = new THREE.SphereGeometry(r, opts.seg ?? (r < 0.05 ? 14 : 22), Math.max(8, Math.floor((opts.seg ?? (r < 0.05 ? 14 : 22)) * 0.7)));
  return finish(new THREE.Mesh(geo, material), opts);
}

export function capsule(r, length, material, opts = {}) {
  const geo = new THREE.CapsuleGeometry(r, length, 6, opts.seg ?? 16);
  return finish(new THREE.Mesh(geo, material), opts);
}

export function tube(points, radius, material, { closed = false, seg = 64, parent, cast = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, 8, closed), material);
  mesh.castShadow = cast;
  if (parent) parent.add(mesh);
  return mesh;
}

/* ------------------------------------------------------------------ */
/*  Texturas procedurais (canvas)                                      */
/* ------------------------------------------------------------------ */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function canvasTexture(canvas, { repeat, srgb = true, anisotropy = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = anisotropy;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

/** Piso de porcelanato com rejunte e variação sutil entre peças. */
export function makeTileTexture({
  base = '#d8dbdd',
  grout = '#a9aeb3',
  tiles = 4,
  size = 1024,
  jitter = 0.03,
  repeat = [2.5, 2.5],
} = {}) {
  const c = makeCanvas(size, size);
  const g = c.getContext('2d');
  const ts = size / tiles;
  const baseCol = new THREE.Color(base);

  for (let r = 0; r < tiles; r++) {
    for (let col = 0; col < tiles; col++) {
      const k = 1 + (Math.random() - 0.5) * 2 * jitter;
      const tc = baseCol.clone().multiplyScalar(k);
      const x = col * ts;
      const y = r * ts;
      const grad = g.createLinearGradient(x, y, x + ts, y + ts);
      grad.addColorStop(0, `#${tc.clone().multiplyScalar(1.035).getHexString()}`);
      grad.addColorStop(1, `#${tc.clone().multiplyScalar(0.965).getHexString()}`);
      g.fillStyle = grad;
      g.fillRect(x, y, ts, ts);
    }
  }

  // granulado leve
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
    g.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  // rejunte + bisel
  for (let i = 0; i <= tiles; i++) {
    const p = i * ts;
    g.fillStyle = grout;
    g.fillRect(p - 2.5, 0, 5, size);
    g.fillRect(0, p - 2.5, size, 5);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fillRect(p + 2.5, 0, 1.5, size);
    g.fillRect(0, p + 2.5, size, 1.5);
  }

  return canvasTexture(c, { repeat });
}

/** Parede com granulado muito leve para não ficar "chapada". */
export function makeWallTexture({ base = '#bfb0ad', repeat = [1, 1] } = {}) {
  const c = makeCanvas(512, 512);
  const g = c.getContext('2d');
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.025)';
    g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  return canvasTexture(c, { repeat });
}

/** Jardim visto pela janela (blobs suaves de folhas e flores). */
export function makeGardenTexture(w = 640, h = 480) {
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');

  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#dfeee0');
  sky.addColorStop(1, '#a9c7a0');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  const blob = (x, y, r, color, alpha) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, color.replace('A', alpha));
    rg.addColorStop(1, color.replace('A', 0));
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };

  // luz de fundo
  blob(w * 0.55, h * 0.1, h * 0.5, 'rgba(255,252,225,A)', 0.55);

  // tronco
  g.fillStyle = '#5b4632';
  g.fillRect(w * 0.47, h * 0.28, w * 0.03, h * 0.6);
  g.fillRect(w * 0.43, h * 0.5, w * 0.06, h * 0.012);

  // folhagem
  const greens = [
    'rgba(46,110,52,A)',
    'rgba(74,140,70,A)',
    'rgba(112,170,86,A)',
    'rgba(30,86,48,A)',
    'rgba(150,196,100,A)',
  ];
  // massa de fundo desfocada
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h * 0.85 + h * 0.05;
    blob(x, y, 20 + Math.random() * 36, greens[Math.floor(Math.random() * greens.length)], 0.45);
  }
  // folhas definidas
  const leafCols = ['#2f7a3d', '#3f8f4a', '#58a458', '#7dba62', '#256338'];
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h * 0.95;
    g.save();
    g.translate(x, y);
    g.rotate(Math.random() * Math.PI);
    g.globalAlpha = 0.5 + Math.random() * 0.45;
    g.fillStyle = leafCols[Math.floor(Math.random() * leafCols.length)];
    g.beginPath();
    g.ellipse(0, 0, 5 + Math.random() * 11, 2 + Math.random() * 4, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;

  // flores
  const flowers = ['rgba(222,150,200,A)', 'rgba(190,150,230,A)', 'rgba(250,190,210,A)'];
  for (let i = 0; i < 26; i++) {
    const x = w * 0.2 + Math.random() * w * 0.65;
    const y = h * 0.66 + Math.random() * h * 0.28;
    blob(x, y, 8 + Math.random() * 12, flowers[Math.floor(Math.random() * flowers.length)], 0.9);
  }

  return canvasTexture(c);
}

/** Sombra de contato falsa (mancha escura suave no chão). */
export function makeBlobShadow(width, depth, opacity = 0.32) {
  const c = makeCanvas(128, 128);
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  rg.addColorStop(0, 'rgba(0,0,0,1)');
  rg.addColorStop(0.55, 'rgba(0,0,0,0.55)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 128, 128);
  const tex = canvasTexture(c, { srgb: false, anisotropy: 1 });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  mesh.renderOrder = 1;
  return mesh;
}

/* ------------------------------------------------------------------ */
/*  Renderer e luzes                                                   */
/* ------------------------------------------------------------------ */

/**
 * Chame uma vez depois de criar o renderer e a scene:
 *   setupRenderer(renderer, scene);
 * Liga tone mapping, sombras suaves e um ambiente (reflexos suaves) sem precisar de arquivo HDR.
 */
export function setupRenderer(renderer, scene, { exposure = 0.92, envIntensity = 0.32 } = {}) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // suave nas versões novas do three

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  if ('environmentIntensity' in scene) scene.environmentIntensity = envIntensity;
  pmrem.dispose();
  return env;
}

/** Luzes de ambiente hospitalar: hemisférica + chave direcional com sombra + 2 pontuais de preenchimento. */
export function addRoomLights(
  root,
  { target = [0, 0.8, -1], key = [3.2, 5.6, 3.4], extent = 4.2, shadowSize = 2048, points } = {}
) {
  const lights = [];

  const hemi = new THREE.HemisphereLight('#fff5ee', '#8c8178', 0.42);
  root.add(hemi);
  lights.push(hemi);

  const sun = new THREE.DirectionalLight('#fff1e0', 1.05);
  sun.position.set(key[0], key[1], key[2]);
  sun.target.position.set(target[0], target[1], target[2]);
  sun.castShadow = true;
  // celulares/tablets: mapa de sombra menor (a enfermaria com 4096 pesa e trava o áudio/tela)
  const coarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  const smSize = coarse ? Math.min(shadowSize, 2048) : shadowSize;
  sun.shadow.mapSize.set(smSize, smSize);
  sun.shadow.camera.left = -extent;
  sun.shadow.camera.right = extent;
  sun.shadow.camera.top = extent;
  sun.shadow.camera.bottom = -extent;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 16 + extent * 1.2;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 4;
  root.add(sun, sun.target);
  lights.push(sun);

  for (const [x, z] of points || [
    [-1.3, -1.4],
    [1.2, 0.2],
  ]) {
    const p = new THREE.PointLight('#fff0dd', 0.55, 7, 2);
    p.position.set(x, 2.55, z);
    root.add(p);
    lights.push(p);
  }
  return lights;
}

export { THREE };
