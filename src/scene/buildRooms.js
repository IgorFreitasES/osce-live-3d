import * as THREE from 'three';
import { createHumanFigure } from './buildCharacters.js';

/**
 * Constrói o Cenário 1: Consultório Ambulatorial
 * Porta abre, paciente e acompanhante caminham até as cadeiras e sentam.
 */
export function buildConsultorioRoom(scene, caseData) {
  const roomGroup = new THREE.Group();

  // Piso
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.8 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Paredes
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.9 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat);
  backWall.position.set(0, 1.8, -3.5);
  backWall.receiveShadow = true;

  const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 10), wallMat);
  sideWall.position.set(-4.5, 1.8, 0);
  roomGroup.add(backWall, sideWall);

  // Porta articulada (pivô na dobradiça)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-3.2, 0, -3.38);
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.2, 0.08),
    new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.5 })
  );
  doorMesh.position.set(0.55, 1.1, 0);
  doorMesh.castShadow = true;
  doorPivot.add(doorMesh);
  roomGroup.add(doorPivot);

  // Mesa do Médico
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.08, 1.0),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
  );
  desk.position.set(0.6, 0.78, 0.4);
  desk.castShadow = true;
  desk.receiveShadow = true;
  roomGroup.add(desk);

  const deskLeg1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.78, 0.9),
    new THREE.MeshStandardMaterial({ color: '#475569' })
  );
  deskLeg1.position.set(-0.4, 0.39, 0.4);
  const deskLeg2 = deskLeg1.clone();
  deskLeg2.position.set(1.6, 0.39, 0.4);
  roomGroup.add(deskLeg1, deskLeg2);

  // Cadeira do Paciente
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.08, 0.55),
    new THREE.MeshStandardMaterial({ color: '#334155' })
  );
  chairSeat.position.set(0.3, 0.46, -0.65);
  roomGroup.add(chairSeat);

  // Maca de exame no canto
  const examBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.55, 2.0),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0' })
  );
  examBed.position.set(3.2, 0.28, -1.6);
  examBed.castShadow = true;
  roomGroup.add(examBed);

  // Médico sentado atrás da mesa
  const doctor = createHumanFigure({ isDoctor: true, scale: 1 });
  doctor.group.position.set(0.6, 0.15, 1.25);
  doctor.group.rotation.y = Math.PI;
  doctor.parts.leftLeg.rotation.x = -Math.PI / 2;
  doctor.parts.rightLeg.rotation.x = -Math.PI / 2;
  doctor.parts.leftLeg.position.set(-0.11, 0.65, -0.25);
  doctor.parts.rightLeg.position.set(0.11, 0.65, -0.25);
  roomGroup.add(doctor.group);

  // Paciente (começa perto da porta e caminha até a cadeira)
  const patient = createHumanFigure({
    shirtColor: caseData.patient.shirtColor || '#38bdf8',
    scale: caseData.specialty === 'Pediatria' ? 0.78 : 1,
  });
  patient.group.position.set(-2.6, 0, -2.8);
  roomGroup.add(patient.group);

  // Acompanhante (se houver)
  let companion = null;
  if (caseData.patient.accompaniedBy) {
    companion = createHumanFigure({
      shirtColor: caseData.patient.companionColor || '#f472b6',
      scale: 0.96,
    });
    companion.group.position.set(-2.1, 0, -3.1);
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
 * Constrói o Cenário 2: Enfermaria / Leito Hospitalar
 * Paciente já internado no leito com suporte de soro e monitor multiparamétrico.
 */
export function buildEnfermariaRoom(scene, caseData) {
  const roomGroup = new THREE.Group();

  // Piso hospitalar
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.7 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Paredes
  const wallMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.9 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat);
  backWall.position.set(0, 1.8, -3.2);
  roomGroup.add(backWall);

  // Leito hospitalar central
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.55, 2.3),
    new THREE.MeshStandardMaterial({ color: '#475569' })
  );
  bedFrame.position.set(0, 0.28, -0.6);
  bedFrame.castShadow = true;

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.18, 2.2),
    new THREE.MeshStandardMaterial({ color: '#ffffff' })
  );
  mattress.position.set(0, 0.62, -0.6);
  roomGroup.add(bedFrame, mattress);

  // Suporte de soro
  const ivPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 2.1),
    new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.7 })
  );
  ivPole.position.set(-0.95, 1.05, -1.4);
  const ivBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.26, 0.08),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.75 })
  );
  ivBag.position.set(-0.95, 1.85, -1.4);
  roomGroup.add(ivPole, ivBag);

  // Monitor Multiparamétrico
  const monitorStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 1.1, 0.45),
    new THREE.MeshStandardMaterial({ color: '#1e293b' })
  );
  monitorStand.position.set(1.1, 0.55, -1.3);

  const monitorScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.32, 0.08),
    new THREE.MeshStandardMaterial({
      color: '#020617',
      emissive: '#10b981',
      emissiveIntensity: 0.45,
    })
  );
  monitorScreen.position.set(1.1, 1.28, -1.3);
  roomGroup.add(monitorStand, monitorScreen);

  // Paciente deitado no leito
  const patient = createHumanFigure({
    shirtColor: caseData.patient.shirtColor || '#60a5fa',
    scale: caseData.specialty === 'Pediatria' ? 0.8 : 1,
  });
  patient.group.rotation.x = -Math.PI / 2 + 0.18;
  patient.group.position.set(0, 0.82, -1.35);
  roomGroup.add(patient.group);

  // Médico em pé ao lado do leito
  const doctor = createHumanFigure({ isDoctor: true, scale: 1 });
  doctor.group.position.set(1.05, 0, 0.25);
  doctor.group.rotation.y = -Math.PI / 2.6;
  roomGroup.add(doctor.group);

  // Acompanhante ao lado esquerdo
  let companion = null;
  if (caseData.patient.accompaniedBy) {
    companion = createHumanFigure({
      shirtColor: caseData.patient.companionColor || '#94a3b8',
      scale: 0.96,
    });
    companion.group.position.set(-1.1, 0, -0.2);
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
