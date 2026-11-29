import * as THREE from 'three';
import { createHumanFigure } from './buildCharacters.js';

function createCheckeredFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const size = 64;
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#e6e4de' : '#dcd9d2';
      ctx.fillRect(x * size, y * size, size, size);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Constrói o Cenário 1: Consultório Ambulatorial (estilo voxel/miniatura)
 * Porta abre, paciente e acompanhante caminham até as cadeiras e sentam.
 */
export function buildConsultorioRoom(scene, caseData) {
  const roomGroup = new THREE.Group();

  // Piso quadriculado suave
  const floorTex = createCheckeredFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Paredes em tom creme/areia claro
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f3ebd8', roughness: 0.9 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat);
  backWall.position.set(0, 1.8, -3.5);
  backWall.receiveShadow = true;

  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 10), wallMat);
  sideWall.position.set(-4.5, 1.8, 0);
  sideWall.receiveShadow = true;
  roomGroup.add(backWall, sideWall);

  // Porta azul articulada (pivô na dobradiça)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-2.6, 0, -3.38);
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 2.15, 0.08),
    new THREE.MeshStandardMaterial({ color: '#3b9cc8', roughness: 0.55 })
  );
  doorMesh.position.set(0.525, 1.075, 0);
  doorMesh.castShadow = true;

  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.05, 0.14),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35 })
  );
  doorHandle.position.set(0.88, 1.05, 0.06);
  doorPivot.add(doorMesh, doorHandle);
  roomGroup.add(doorPivot);

  // Quadro / pôster na parede ao fundo
  const posterFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.92, 0.04),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6 })
  );
  posterFrame.position.set(-0.95, 2.05, -3.37);
  const posterArt = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.78, 0.045),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 })
  );
  posterArt.position.set(-0.95, 2.05, -3.365);
  const posterAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.32, 0.05),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.6 })
  );
  posterAccent.position.set(-1.04, 2.02, -3.36);
  roomGroup.add(posterFrame, posterArt, posterAccent);

  // Vasinho de planta no canto esquerdo
  const pot = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.36, 0.42),
    new THREE.MeshStandardMaterial({ color: '#9a7b5c', roughness: 0.8 })
  );
  pot.position.set(-3.8, 0.18, -1.3);
  pot.castShadow = true;

  const leafMat = new THREE.MeshStandardMaterial({ color: '#4d8b46', roughness: 0.7 });
  const leaf1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.22), leafMat);
  leaf1.position.set(-3.8, 0.52, -1.3);
  const leaf2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.18), leafMat);
  leaf2.position.set(-3.72, 0.64, -1.25);
  const leaf3 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.38), leafMat);
  leaf3.position.set(-3.88, 0.6, -1.38);
  roomGroup.add(pot, leaf1, leaf2, leaf3);

  // Mesa branca do Médico + detalhes voxel
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.08, 1.05),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
  );
  desk.position.set(0.6, 0.78, 0.4);
  desk.castShadow = true;
  desk.receiveShadow = true;
  roomGroup.add(desk);

  const deskLegMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 });
  const deskLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.96), deskLegMat);
  deskLeg1.position.set(-0.48, 0.39, 0.4);
  const deskLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.96), deskLegMat);
  deskLeg2.position.set(1.68, 0.39, 0.4);
  roomGroup.add(deskLeg1, deskLeg2);

  // Mini notebook na mesa
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.03, 0.32),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4 })
  );
  laptopBase.position.set(0.42, 0.835, 0.22);
  const laptopScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.3, 0.03),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4 })
  );
  laptopScreen.position.set(0.42, 0.98, 0.07);
  laptopScreen.rotation.x = -0.18;
  const laptopDisplay = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.24, 0.01),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.25,
    })
  );
  laptopDisplay.position.set(0.42, 0.98, 0.082);
  laptopDisplay.rotation.x = -0.18;
  roomGroup.add(laptopBase, laptopScreen, laptopDisplay);

  // Prancheta na mesa
  const clipboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.02, 0.36),
    new THREE.MeshStandardMaterial({ color: '#b47b48', roughness: 0.7 })
  );
  clipboard.position.set(0.95, 0.83, 0.48);
  clipboard.rotation.y = 0.15;
  roomGroup.add(clipboard);

  // Cadeira giratória escura do médico
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.08, 0.54),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })
  );
  chairSeat.position.set(0.6, 0.48, 1.25);
  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.46, 0.08),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })
  );
  chairBack.position.set(0.6, 0.72, 1.49);
  const chairPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.44, 0.08),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 })
  );
  chairPost.position.set(0.6, 0.24, 1.25);
  roomGroup.add(chairSeat, chairBack, chairPost);

  // Cadeira do Paciente
  const patientChairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 0.55),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.65 })
  );
  patientChairSeat.position.set(0.3, 0.46, -0.65);
  const patientChairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.44, 0.08),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.65 })
  );
  patientChairBack.position.set(0.3, 0.7, -0.89);
  roomGroup.add(patientChairSeat, patientChairBack);

  // Maca de exame no canto
  const examBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.52, 2.0),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 })
  );
  examBed.position.set(3.2, 0.26, -1.6);
  examBed.castShadow = true;
  roomGroup.add(examBed);

  // Médico sentado atrás da mesa, de frente para os pacientes, com pernas sob a mesa
  const doctor = createHumanFigure({ isDoctor: true, scale: 1 });
  doctor.group.position.set(0.6, 0.02, 1.25);
  doctor.group.rotation.y = Math.PI;
  doctor.parts.leftLeg.rotation.x = -Math.PI / 2;
  doctor.parts.rightLeg.rotation.x = -Math.PI / 2;
  doctor.parts.leftLeg.position.set(-0.11, 0.56, 0.24);
  doctor.parts.rightLeg.position.set(0.11, 0.56, 0.24);
  roomGroup.add(doctor.group);

  // Paciente (começa perto da porta e caminha até a cadeira)
  const patient = createHumanFigure({
    shirtColor: caseData.patient.shirtColor || '#38bdf8',
    scale: caseData.specialty === 'Pediatria' ? 0.78 : 1,
  });
  patient.group.position.set(-2.2, 0, -2.8);
  roomGroup.add(patient.group);

  // Acompanhante (se houver)
  let companion = null;
  if (caseData.patient.accompaniedBy) {
    companion = createHumanFigure({
      shirtColor: caseData.patient.companionColor || '#f472b6',
      scale: 0.96,
    });
    companion.group.position.set(-1.7, 0, -3.1);
    roomGroup.add(companion.group);
  }

  scene.add(roomGroup);

  return {
    type: 'consultorio',
    group: roomGroup,
    doorPivot,
    doctor,
    patient,
    companion,
    walkProgress: 0,
    seated: false,
  };
}

/**
 * Constrói o Cenário 2: Enfermaria / Leito Hospitalar (estilo voxel/diorama)
 * Paciente no leito com grades, travesseiro, manta, suporte de soro, divisória e monitor.
 */
export function buildEnfermariaRoom(scene, caseData) {
  const roomGroup = new THREE.Group();

  // Piso quadriculado claro de enfermaria
  const floorTex = createCheckeredFloorTexture();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Paredes claras e rodapé
  const wallMat = new THREE.MeshStandardMaterial({ color: '#e8eff5', roughness: 0.9 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat);
  backWall.position.set(0, 1.8, -3.4);
  backWall.receiveShadow = true;

  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 10), wallMat);
  sideWall.position.set(-4.5, 1.8, 0);
  sideWall.receiveShadow = true;

  const baseboardMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.7 });
  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(10, 0.14, 0.22), baseboardMat);
  backBaseboard.position.set(0, 0.07, -3.39);
  roomGroup.add(backWall, sideWall, backBaseboard);

  // Régua de gases medicinais na parede ao fundo (oxigênio / vácuo / ar)
  const gasRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.14, 0.08),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.45 })
  );
  gasRail.position.set(0, 1.55, -3.26);
  const o2Valve = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.1, 0.06),
    new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.5 })
  );
  o2Valve.position.set(-0.35, 1.55, -3.2);
  const vacValve = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.1, 0.06),
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.5 })
  );
  vacValve.position.set(0.05, 1.55, -3.2);
  roomGroup.add(gasRail, o2Valve, vacValve);

  // Cortina / divisória lateral de leito
  const privacyCurtain = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 2.2, 1.8),
    new THREE.MeshStandardMaterial({ color: '#93c5fd', roughness: 0.85 })
  );
  privacyCurtain.position.set(-1.65, 1.1, -0.7);
  privacyCurtain.castShadow = true;
  roomGroup.add(privacyCurtain);

  // Leito hospitalar detalhado
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.46, 2.35),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 })
  );
  bedFrame.position.set(0, 0.23, -0.6);
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;

  const headboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.95, 0.12),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 })
  );
  headboard.position.set(0, 0.48, -1.72);
  headboard.castShadow = true;

  const footboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.68, 0.12),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 })
  );
  footboard.position.set(0, 0.34, 0.52);
  footboard.castShadow = true;

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.18, 2.15),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 })
  );
  mattress.position.set(0, 0.55, -0.6);
  mattress.receiveShadow = true;

  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.11, 0.36),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.75 })
  );
  pillow.position.set(0, 0.69, -1.38);

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.2, 1.15),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.75 })
  );
  blanket.position.set(0, 0.56, -0.05);
  blanket.castShadow = true;

  // Grades laterais do leito
  const railMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.4 });
  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 1.25), railMat);
  leftRail.position.set(-0.68, 0.72, -0.55);
  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 1.25), railMat);
  rightRail.position.set(0.68, 0.72, -0.55);

  roomGroup.add(
    bedFrame,
    headboard,
    footboard,
    mattress,
    pillow,
    blanket,
    leftRail,
    rightRail
  );

  // Suporte de soro com frasco
  const ivBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.06, 0.36),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.5 })
  );
  ivBase.position.set(-0.95, 0.03, -1.45);

  const ivPole = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.05, 0.05),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35 })
  );
  ivPole.position.set(-0.95, 1.05, -1.45);

  const ivBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.26, 0.09),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.8,
      roughness: 0.2,
    })
  );
  ivBag.position.set(-0.95, 1.88, -1.36);
  roomGroup.add(ivBase, ivPole, ivBag);

  // Mesinha de cabeceira + Monitor Multiparamétrico
  const standCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.82, 0.52),
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.5 })
  );
  standCabinet.position.set(1.15, 0.41, -1.35);
  standCabinet.castShadow = true;

  const monitorBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.14),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
  );
  monitorBody.position.set(1.15, 1.02, -1.35);
  monitorBody.castShadow = true;

  const monitorScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.25, 0.03),
    new THREE.MeshStandardMaterial({
      color: '#064e3b',
      emissive: '#10b981',
      emissiveIntensity: 0.45,
    })
  );
  monitorScreen.position.set(1.15, 1.02, -1.27);
  roomGroup.add(standCabinet, monitorBody, monitorScreen);

  // Paciente deitado sobre o colchão
  const patient = createHumanFigure({
    shirtColor: caseData.patient.shirtColor || '#60a5fa',
    scale: caseData.specialty === 'Pediatria' ? 0.8 : 1,
  });
  patient.group.rotation.x = -Math.PI / 2;
  patient.group.position.set(0, 0.72, -1.25);
  roomGroup.add(patient.group);

  // Médico em pé ao lado direito do leito, voltado para o paciente
  const doctor = createHumanFigure({ isDoctor: true, scale: 1 });
  doctor.group.position.set(1.15, 0, 0.15);
  doctor.group.rotation.y = -Math.PI / 2.4;
  roomGroup.add(doctor.group);

  // Acompanhante ao lado esquerdo
  let companion = null;
  if (caseData.patient.accompaniedBy) {
    companion = createHumanFigure({
      shirtColor: caseData.patient.companionColor || '#f472b6',
      scale: 0.96,
    });
    companion.group.position.set(-1.15, 0, -0.25);
    companion.group.rotation.y = Math.PI / 3;
    roomGroup.add(companion.group);
  }

  scene.add(roomGroup);

  return {
    type: 'enfermaria',
    group: roomGroup,
    doctor,
    patient,
    companion,
    monitorScreen,
    seated: true,
  };
}