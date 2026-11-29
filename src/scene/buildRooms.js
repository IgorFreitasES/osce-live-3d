import * as THREE from 'three';
import { createHumanFigure } from './buildCharacters.js';

function createRoomBase(group, width, depth, floorColorA, floorColorB, wallColor) {
  const tileSize = 1.0;
  const cols = Math.round(width / tileSize);
  const rows = Math.round(depth / tileSize);

  const matA = new THREE.MeshStandardMaterial({ color: floorColorA, roughness: 0.75 });
  const matB = new THREE.MeshStandardMaterial({ color: floorColorB, roughness: 0.75 });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(tileSize - 0.02, 0.08, tileSize - 0.02),
        (r + c) % 2 === 0 ? matA : matB
      );
      tile.position.set(
        -width / 2 + c * tileSize + tileSize / 2,
        -0.04,
        -depth / 2 + r * tileSize + tileSize / 2
      );
      tile.receiveShadow = true;
      group.add(tile);
    }
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
  const wallHeight = 2.6;

  // Parede traseira (-Z)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, 0.14), wallMat);
  backWall.position.set(0, wallHeight / 2 - 0.04, -depth / 2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Parede esquerda (-X)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallHeight, depth), wallMat);
  leftWall.position.set(-width / 2, wallHeight / 2 - 0.04, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);
}

export function buildConsultorioRoom(scene, caseData = {}) {
  const group = new THREE.Group();
  createRoomBase(group, 6.0, 6.0, '#e2e8f0', '#cbd5e1', '#f1f5f9');

  // Porta articulada na parede traseira
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.6, 0, -2.93);

  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 2.05, 0.08),
    new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.65 })
  );
  doorMesh.position.set(0.5, 1.025, 0);
  doorMesh.castShadow = true;
  doorPivot.add(doorMesh);
  group.add(doorPivot);

  // Escrivaninha e cadeira do médico
  const deskMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.6 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.75), deskMat);
  deskTop.position.set(0.9, 0.78, -1.6);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  const legGeo = new THREE.BoxGeometry(0.08, 0.76, 0.08);
  for (const [lx, lz] of [
    [0.18, -1.28],
    [1.62, -1.28],
    [0.18, -1.92],
    [1.62, -1.92],
  ]) {
    const leg = new THREE.Mesh(legGeo, deskMat);
    leg.position.set(lx, 0.38, lz);
    leg.castShadow = true;
    group.add(leg);
  }

  // Médico (respeitando Dr./Dra. e masculino/feminino)
  const doctor = createHumanFigure({
    isDoctor: true,
    avatarGender: caseData.doctorGender || 'male',
    hairColor: caseData.doctorGender === 'female' ? '#3b2314' : '#1f2937',
    scale: 1,
  });
  doctor.group.position.set(1.0, 0, -0.95);
  doctor.group.rotation.y = Math.PI;
  group.add(doctor.group);

  // Paciente
  const patient = createHumanFigure({
    shirtColor: caseData.patient?.shirtColor || '#38bdf8',
    pantsColor: '#334155',
    skinColor: '#f1c27d',
    hairColor: '#1e293b',
    isDoctor: false,
    scale: caseData.patient?.isChild ? 0.72 : 0.96,
  });
  patient.group.position.set(0.3, 0, -0.65);
  patient.group.rotation.y = 0.25;
  group.add(patient.group);

  // Acompanhante opcional
  let companion = null;
  if (caseData.patient?.accompaniedBy) {
    companion = createHumanFigure({
      shirtColor: caseData.patient?.companionColor || '#f472b6',
      pantsColor: '#1e293b',
      skinColor: '#e0ac69',
      hairColor: '#292524',
      isDoctor: false,
      avatarGender: 'female',
      scale: 0.95,
    });
    companion.group.position.set(-0.45, 0, -0.85);
    companion.group.rotation.y = 0.35;
    group.add(companion.group);
  }

  scene.add(group);

  return {
    type: 'consultorio',
    group,
    doorPivot,
    doctor,
    patient,
    companion,
  };
}

export function buildEnfermariaRoom(scene, caseData = {}) {
  const group = new THREE.Group();
  createRoomBase(group, 6.0, 6.0, '#dbeafe', '#bfdbfe', '#e2e8f0');

  // Leito hospitalar
  const frameMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.4, roughness: 0.4 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.75 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8 });

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 2.15), frameMat);
  bedFrame.position.set(-0.8, 0.25, -1.3);
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  group.add(bedFrame);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.16, 2.05), mattressMat);
  mattress.position.set(-0.8, 0.52, -1.3);
  mattress.castShadow = true;
  group.add(mattress);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.35), pillowMat);
  pillow.position.set(-0.8, 0.65, -2.05);
  group.add(pillow);

  // Monitor multiparamétrico com tela animável
  const monitorScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.38, 0.06),
    new THREE.MeshStandardMaterial({
      color: '#0f172a',
      emissive: '#10b981',
      emissiveIntensity: 0.4,
      roughness: 0.25,
    })
  );
  monitorScreen.position.set(0.35, 1.35, -2.4);
  monitorScreen.rotation.y = -0.35;
  group.add(monitorScreen);

  // Médico
  const doctor = createHumanFigure({
    isDoctor: true,
    avatarGender: caseData.doctorGender || 'male',
    hairColor: caseData.doctorGender === 'female' ? '#3b2314' : '#1f2937',
    scale: 1,
  });
  doctor.group.position.set(0.55, 0, -0.75);
  doctor.group.rotation.y = -0.5;
  group.add(doctor.group);

  // Paciente posicionado sobre o leito
  const patient = createHumanFigure({
    shirtColor: caseData.patient?.shirtColor || '#38bdf8',
    pantsColor: '#1e293b',
    skinColor: '#f1c27d',
    hairColor: '#1f2937',
    isDoctor: false,
    scale: 0.92,
  });
  patient.group.position.set(-0.8, 0.62, -1.15);
  patient.group.rotation.x = -Math.PI / 2;
  group.add(patient.group);

  // Acompanhante opcional ao lado do leito
  let companion = null;
  if (caseData.patient?.accompaniedBy) {
    companion = createHumanFigure({
      shirtColor: caseData.patient?.companionColor || '#f472b6',
      pantsColor: '#1e293b',
      skinColor: '#e0ac69',
      hairColor: '#292524',
      isDoctor: false,
      avatarGender: 'female',
      scale: 0.94,
    });
    companion.group.position.set(-1.75, 0, -0.95);
    companion.group.rotation.y = 0.65;
    group.add(companion.group);
  }

  scene.add(group);

  return {
    type: 'enfermaria',
    group,
    monitorScreen,
    doctor,
    patient,
    companion,
  };
}