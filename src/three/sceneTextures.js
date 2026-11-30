import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function makeTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor && 'colorSpace' in tex) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createTileFloorTextures() {
  const { canvas, ctx } = createCanvas(512, 512);

  ctx.fillStyle = '#e7e5e0';
  ctx.fillRect(0, 0, 512, 512);

  const tileSize = 256;
  const tones = ['#eae8e3', '#e4e2dd', '#e6e4df', '#e8e6e1'];
  let idx = 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = tones[idx % tones.length];
      ctx.fillRect(col * tileSize + 3, row * tileSize + 3, tileSize - 6, tileSize - 6);
      idx++;
    }
  }

  ctx.strokeStyle = '#bdb9b0';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 2; i++) {
    const pos = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(512, pos);
    ctx.stroke();
  }

  const map = makeTexture(canvas, { repeatX: 6, repeatY: 6, isColor: true });
  return { map };
}

export function createWoodTextures() {
  const { canvas, ctx } = createCanvas(512, 256);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#9a5426');
  grad.addColorStop(0.5, '#83431b');
  grad.addColorStop(1, '#6d3513');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * 256;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(42, 17, 4, 0.22)' : 'rgba(214, 134, 76, 0.12)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.7) * 4;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  const map = makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
  return { map };
}

export function createFabricTexture(baseColor = '#f8fafc', shadeColor = '#e2e8f0') {
  const { canvas, ctx } = createCanvas(256, 256);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Trama sutil de tecido e dobras leves
  ctx.strokeStyle = shadeColor;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.14;
  for (let w = 0; w < 6; w++) {
    const y0 = 24 + w * 40;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(85, y0 - 10, 170, y0 + 10, 256, y0 - 4);
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  return makeTexture(canvas, { repeatX: 2, repeatY: 2, isColor: true });
}

export function createCardiacMonitorTexture() {
  const { canvas, ctx } = createCanvas(512, 320);

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 512, 320);

  // Grade sutil do monitor
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y <= 320; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Traçado ECG verde
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 16; x < 330; x += 6) {
    const cycle = x % 78;
    let dy = 0;
    if (cycle > 24 && cycle < 30) dy = -8;
    else if (cycle >= 30 && cycle < 34) dy = 10;
    else if (cycle >= 34 && cycle < 40) dy = -42;
    else if (cycle >= 40 && cycle < 45) dy = 18;
    else if (cycle >= 54 && cycle < 64) dy = -11;
    const py = 85 + dy;
    if (x === 16) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();

  // Onda SpO2 ciano
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 16; x < 330; x += 4) {
    const py = 185 + Math.sin(x * 0.08) * 18 + Math.sin(x * 0.16) * 6;
    if (x === 16) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();

  // Onda respiratória âmbar
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 16; x < 330; x += 4) {
    const py = 265 + Math.sin(x * 0.045) * 14;
    if (x === 16) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();

  // Painéis numéricos laterais
  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('FC bpm', 352, 42);
  ctx.font = 'bold 34px monospace';
  ctx.fillText('82', 352, 82);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SpO2 %', 352, 142);
  ctx.font = 'bold 34px monospace';
  ctx.fillText('98', 352, 182);

  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('PNI mmHg', 352, 238);
  ctx.font = 'bold 26px monospace';
  ctx.fillText('120/78', 352, 274);

  return makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}

export function createGardenWindowTexture() {
  const { canvas, ctx } = createCanvas(512, 256);

  // Céu claro suave
  const sky = ctx.createLinearGradient(0, 0, 0, 175);
  sky.addColorStop(0, '#bae6fd');
  sky.addColorStop(1, '#f0f9ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 175);

  // Gramado ao fundo
  ctx.fillStyle = '#86efac';
  ctx.fillRect(0, 165, 512, 91);

  // Arbustos e folhagens em camadas
  const bushColors = ['#15803d', '#16a34a', '#22c55e', '#4ade80'];
  for (let i = 0; i < 22; i++) {
    const bx = (i / 21) * 512;
    const by = 148 + (i % 3) * 16;
    const radius = 26 + (i % 4) * 10;
    ctx.fillStyle = bushColors[i % bushColors.length];
    ctx.beginPath();
    ctx.arc(bx, by, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pequenas flores no jardim
  const flowerColors = ['#f472b6', '#facc15', '#ffffff'];
  for (let f = 0; f < 18; f++) {
    const fx = 24 + ((f * 73) % 468);
    const fy = 182 + ((f * 29) % 58);
    ctx.fillStyle = flowerColors[f % flowerColors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}

export function createXrayNegatoscopeTexture() {
  const { canvas, ctx } = createCanvas(1024, 512);

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#f8fafc');
  bg.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  const rxX = 362;
  const rxY = 38;
  const rxW = 300;
  const rxH = 436;

  ctx.fillStyle = '#18202c';
  ctx.fillRect(rxX, rxY, rxW, rxH);

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(rxX + 150, rxY + 95);
  ctx.quadraticCurveTo(rxX + 85, rxY + 75, rxX + 45, rxY + 108);
  ctx.moveTo(rxX + 150, rxY + 95);
  ctx.quadraticCurveTo(rxX + 215, rxY + 75, rxX + 255, rxY + 108);
  ctx.stroke();

  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.beginPath();
  ctx.ellipse(rxX + 96, rxY + 215, 44, 105, -0.06, 0, Math.PI * 2);
  ctx.ellipse(rxX + 204, rxY + 215, 44, 105, 0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 6; r++) {
    const cy = rxY + 135 + r * 26;
    ctx.beginPath();
    ctx.arc(rxX + 150, cy - 18, 65 + r * 4, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.beginPath();
  ctx.ellipse(rxX + 162, rxY + 255, 42, 58, 0.2, 0, Math.PI * 2);
  ctx.fill();

  return makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}

export function createAnatomyPosterTexture(variant = 'full') {
  const { canvas, ctx } = createCanvas(384, 512);

  ctx.fillStyle = '#f8f5ee';
  ctx.fillRect(0, 0, 384, 512);

  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(24, 24, 336, 36);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    variant === 'full' ? 'SISTEMA CIRCULATÓRIO E ANATOMIA' : 'ANATOMIA HUMANA',
    192,
    47
  );

  ctx.fillStyle = '#e7c6ab';
  ctx.beginPath();
  ctx.arc(192, 112, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2a885';
  ctx.fillRect(166, 140, 52, 130);
  ctx.fillRect(138, 146, 22, 105);
  ctx.fillRect(224, 146, 22, 105);
  ctx.fillRect(168, 274, 20, 145);
  ctx.fillRect(196, 274, 20, 145);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(192, 152);
  ctx.lineTo(192, 405);
  ctx.moveTo(192, 175);
  ctx.lineTo(146, 242);
  ctx.moveTo(192, 175);
  ctx.lineTo(238, 242);
  ctx.stroke();

  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(185, 165);
  ctx.lineTo(185, 395);
  ctx.stroke();

  return makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}

export function createDiplomaTexture() {
  const { canvas, ctx } = createCanvas(420, 280);

  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 420, 280);

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 388, 248);

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 18px serif';
  ctx.textAlign = 'center';
  ctx.fillText('CERTIFICADO DE GRADUAÇÃO', 210, 74);

  ctx.fillStyle = '#64748b';
  ctx.font = '13px sans-serif';
  ctx.fillText('Faculdade de Medicina — Prática Clínica OSCE', 210, 112);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(95, 195);
  ctx.lineTo(325, 195);
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(335, 212, 18, 0, Math.PI * 2);
  ctx.fill();

  return makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}

export function createScreenTexture(variant = 'laptop') {
  const { canvas, ctx } = createCanvas(320, 200);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 320, 200);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 320, 28);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(
    variant === 'laptop' ? 'PRONTUÁRIO ELETRÔNICO • OSCE' : 'CHECKLIST CLÍNICO',
    12,
    18
  );

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(12, 40, 190, 144);
  ctx.fillRect(212, 40, 96, 68);
  ctx.fillRect(212, 116, 96, 68);

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(22, 54, 120, 10);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(22, 74, 165, 7);
  ctx.fillRect(22, 88, 140, 7);
  ctx.fillRect(22, 108, 155, 7);

  ctx.fillStyle = '#22c55e';
  ctx.fillRect(222, 54, 65, 10);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(222, 130, 72, 10);

  return makeTexture(canvas, { repeatX: 1, repeatY: 1, isColor: true });
}