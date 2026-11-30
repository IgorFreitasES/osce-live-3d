import * as THREE from 'three';
import { createHumanFigure } from './buildCharacters.js';

function createRoomBase(group, width, depth, floorColorA, floorColorB, wallColor) {
  const tileSize = 0.75;
  const cols = Math.round(width / tileSize);
  const rows = Math.round(depth / tileSize);

  const matA = new THREE.MeshStandardMaterial({
    color: floorColorA,
    roughness: 0.35,
    metalness: 0.05,
  });
  const matB = new THREE.MeshStandardMaterial({
    color: floorColorB,
    roughness: 0.35,
    metalness: 0.05,
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(tileSize - 0.015, 0.08, tileSize - 0.015),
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
  const wallHeight = 2.75;

  // Parede traseira (-Z) com vão da porta à esquerda (-2.2 a -1.2)
  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.8, wallHeight, 0.14), wallMat);
  backWallLeft.position.set(-2.6, wallHeight / 2 - 0.04, -depth / 2);
  backWallLeft.receiveShadow = true;
  group.add(backWallLeft);

  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, wallHeight, 0.14), wallMat);
  backWallRight.position.set(0.9, wallHeight / 2 - 0.04, -depth / 2);
  backWallRight.receiveShadow = true;
  group.add(backWallRight);

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.14), wallMat);
  doorHeader.position.set(-1.7, 2.38, -depth / 2);
  group.add(doorHeader);

  // Parede esquerda (-X)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallHeight, depth), wallMat);
  leftWall.position.set(-width / 2, wallHeight / 2 - 0.04, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Teto parcial com vigas e luminárias LED sem bloquear a câmera
  const ceilingGroup = new THREE.Group();
  const beamMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });
  const lightFixtureMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#e0f2fe',
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  for (const zPos of [-1.6, 0.4]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.08, 0.45), beamMat);
    beam.position.set(0, wallHeight - 0.04, zPos);
    ceilingGroup.add(beam);

    for (const xPos of [-1.4, 1.1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.03, 0.28),
        lightFixtureMat
      );
      panel.position.set(xPos, wallHeight - 0.085, zPos);
      ceilingGroup.add(panel);
    }
  }
  group.add(ceilingGroup);
}

function buildChair(x, z, rotY, color = '#1e293b') {
  const chair = new THREE.Group();
  const seatMat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
  const metalMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    metalness: 0.6,
    roughness: 0.35,
  });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), seatMat);
  seat.position.y = 0.45;
  seat.castShadow = true;
  chair.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.06), seatMat);
  backrest.position.set(0, 0.7, -0.2);
  backrest.castShadow = true;
  chair.add(backrest);

  for (const [lx, lz] of [
    [-0.19, -0.19],
    [0.19, -0.19],
    [-0.19, 0.19],
    [0.19, 0.19],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), metalMat);
    leg.position.set(lx, 0.225, lz);
    chair.add(leg);
  }

  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;
  return chair;
}

function createAnatomyPoster() {
  const posterGroup = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 1.15, 0.04),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 })
  );
  posterGroup.add(frame);

  const canvas = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.06, 0.045),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 })
  );
  posterGroup.add(canvas);

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.5 });
  const heartMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 });
  const lungMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.5 });

  const head = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), bodyMat);
  head.position.set(-0.08, 0.34, 0.025);
  const torso = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.38), bodyMat);
  torso.position.set(-0.08, 0.08, 0.025);

  const leftLung = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.16), lungMat);
  leftLung.position.set(-0.13, 0.15, 0.028);
  const rightLung = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.16), lungMat);
  rightLung.position.set(-0.03, 0.15, 0.028);
  const heart = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), heartMat);
  heart.position.set(-0.06, 0.14, 0.03);

  for (let i = 0; i < 5; i++) {
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.02),
      new THREE.MeshStandardMaterial({ color: '#475569' })
    );
    line.position.set(0.18, 0.3 - i * 0.11, 0.026);
    posterGroup.add(line);
  }

  posterGroup.add(head, torso, leftLung, rightLung, heart);
  return posterGroup;
}

function createPottedPlant() {
  const plant = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.13, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.7 })
  );
  pot.position.y = 0.14;
  pot.castShadow = true;
  plant.add(pot);

  const foliageMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.65 });
  for (const [fx, fy, fz, r] of [
    [0, 0.38, 0, 0.16],
    [-0.1, 0.45, 0.06, 0.12],
    [0.11, 0.44, -0.05, 0.13],
    [0.02, 0.54, 0.03, 0.11],
  ]) {
    const leafBall = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), foliageMat);
    leafBall.position.set(fx, fy, fz);
    leafBall.castShadow = true;
    plant.add(leafBall);
  }
  return plant;
}

function getCharacterAppearance(profile, fallbackShirt) {
  switch (profile) {
    case 'child_girl':
      return {
        avatarGender: 'female',
        scale: 0.7,
        hairColor: '#451a03',
        shirtColor: fallbackShirt || '#f472b6',
        pantsColor: '#6366f1',
      };
    case 'child_boy':
      return {
        avatarGender: 'male',
        scale: 0.72,
        hairColor: '#1e293b',
        shirtColor: fallbackShirt || '#38bdf8',
        pantsColor: '#1e3a8a',
      };
    case 'elderly_female':
      return {
        avatarGender: 'female',
        scale: 0.92,
        hairColor: '#e2e8f0',
        shirtColor: fallbackShirt || '#a855f7',
        pantsColor: '#334155',
      };
    case 'elderly_male':
      return {
        avatarGender: 'male',
        scale: 0.94,
        hairColor: '#cbd5e1',
        shirtColor: fallbackShirt || '#64748b',
        pantsColor: '#1e293b',
      };
    case 'adult_male':
    case 'father':
      return {
        avatarGender: 'male',
        scale: 0.98,
        hairColor: '#1f2937',
        shirtColor: fallbackShirt || '#0284c7',
        pantsColor: '#1e293b',
      };
    case 'adult_female':
    case 'mother':
    default:
      return {
        avatarGender: 'female',
        scale: 0.94,
        hairColor: '#292524',
        shirtColor: fallbackShirt || '#ec4899',
        pantsColor: '#1e293b',
      };
  }
}

function poseSeatedFigure(fig, seatY = 0.02) {
  fig.parts.leftLeg.rotation.x = -Math.PI / 2;
  fig.parts.rightLeg.rotation.x = -Math.PI / 2;
  fig.parts.leftLeg.position.set(-0.11, 0.54, 0.22);
  fig.parts.rightLeg.position.set(0.11, 0.54, 0.22);
  fig.group.position.y = seatY;
}

export function buildConsultorioRoom(scene, caseData = {}) {
  const group = new THREE.Group();
  createRoomBase(group, 6.0, 6.0, '#f8fafc', '#e2e8f0', '#ffffff');

  // Porta articulada na parede traseira (-2.2 a -1.2)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-2.2, 0, -2.93);

  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 2.05, 0.08),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.55 })
  );
  doorMesh.position.set(0.5, 1.025, 0);
  doorMesh.castShadow = true;
  doorPivot.add(doorMesh);
  group.add(doorPivot);

  // Quadro anatômico do corpo humano na parede traseira
  const anatomyPoster = createAnatomyPoster();
  anatomyPoster.position.set(0.65, 1.55, -2.9);
  group.add(anatomyPoster);

  // Maca de exame encostada na parede esquerda (-X)
  const examTable = new THREE.Group();
  const tableBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.62, 1.85),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.3, roughness: 0.5 })
  );
  tableBase.position.y = 0.31;
  tableBase.castShadow = true;
  examTable.add(tableBase);

  const tablePad = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.1, 1.88),
    new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.6 })
  );
  tablePad.position.y = 0.67;
  tablePad.castShadow = true;
  examTable.add(tablePad);

  const tablePillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.08, 0.32),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 })
  );
  tablePillow.position.set(0, 0.75, -0.68);
  examTable.add(tablePillow);

  examTable.position.set(-2.45, 0, 0.55);
  group.add(examTable);

  // Plantinha decorativa no canto entre a maca e a mesa
  const plant = createPottedPlant();
  plant.position.set(-2.55, 0, -1.35);
  group.add(plant);

  // Escrivaninha do médico (centralizada à direita)
  const deskMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.45 });
  const deskFrameMat = new THREE.MeshStandardMaterial({
    color: '#475569',
    metalness: 0.5,
    roughness: 0.4,
  });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.82), deskMat);
  deskTop.position.set(0.65, 0.76, -1.15);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  const legGeo = new THREE.BoxGeometry(0.06, 0.75, 0.06);
  for (const [lx, lz] of [
    [-0.16, -0.8],
    [1.46, -0.8],
    [-0.16, -1.5],
    [1.46, -1.5],
  ]) {
    const leg = new THREE.Mesh(legGeo, deskFrameMat);
    leg.position.set(lx, 0.375, lz);
    leg.castShadow = true;
    group.add(leg);
  }

  // Computador / Notebook ligado sobre a mesa do médico
  const laptopGroup = new THREE.Group();
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.018, 0.25),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.3 })
  );
  laptopGroup.add(laptopBase);

  const laptopLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.24, 0.015),
    new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.3 })
  );
  laptopLid.position.set(0, 0.115, -0.115);
  laptopLid.rotation.x = -0.22;
  laptopGroup.add(laptopLid);

  const laptopScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.33, 0.21),
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  laptopScreen.position.set(0, 0.115, -0.106);
  laptopScreen.rotation.x = -0.22;
  laptopGroup.add(laptopScreen);

  laptopGroup.position.set(0.35, 0.805, -1.22);
  laptopGroup.rotation.y = Math.PI;
  group.add(laptopGroup);

  // Cadeiras: 1 do médico atrás da mesa + 2 dos pacientes de frente para a mesa
  group.add(buildChair(0.65, -1.78, 0, '#0f172a'));
  group.add(buildChair(0.28, -0.35, Math.PI, '#0284c7'));
  group.add(buildChair(1.02, -0.35, Math.PI, '#0284c7'));

  // Médico já sentado atrás da mesa simulando digitação no computador
  const doctor = createHumanFigure({
    isDoctor: true,
    avatarGender: caseData.doctorGender || 'male',
    hairColor: caseData.doctorGender === 'female' ? '#3b2314' : '#1f2937',
    scale: 1,
  });
  doctor.group.position.set(0.65, 0.02, -1.72);
  doctor.group.rotation.y = 0;
  poseSeatedFigure(doctor, 0.02);
  doctor.parts.leftArm.rotation.x = -0.65;
  doctor.parts.rightArm.rotation.x = -0.65;
  group.add(doctor.group);

  // Paciente (começa fora da porta e entra ao iniciar a estação)
  const patProfile =
    caseData.patient?.profile || (caseData.patient?.isChild ? 'child_girl' : 'adult_female');
  const patLook = getCharacterAppearance(patProfile, caseData.patient?.shirtColor);

  const patient = createHumanFigure({
    shirtColor: patLook.shirtColor,
    pantsColor: patLook.pantsColor,
    skinColor: '#f1c27d',
    hairColor: patLook.hairColor,
    avatarGender: patLook.avatarGender,
    profile: patProfile,
    isDoctor: false,
    scale: patLook.scale,
  });
  patient.group.position.set(-1.7, 0, -3.45);
  patient.group.rotation.y = 0;
  group.add(patient.group);

  // Acompanhante opcional (entra junto com o paciente e senta na cadeira ao lado)
  let companion = null;
  if (caseData.patient?.accompaniedBy) {
    const compProfile = caseData.patient?.companionProfile || 'mother';
    const compLook = getCharacterAppearance(compProfile, caseData.patient?.companionColor);
    companion = createHumanFigure({
      shirtColor: compLook.shirtColor,
      pantsColor: compLook.pantsColor,
      skinColor: '#e0ac69',
      hairColor: compLook.hairColor,
      avatarGender: compLook.avatarGender,
      profile: compProfile,
      isDoctor: false,
      scale: compLook.scale,
    });
    companion.group.position.set(-1.35, 0, -3.85);
    companion.group.rotation.y = 0;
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
    walkProgress: 0,
    seated: false,
  };
}

export function buildEnfermariaRoom(scene, caseData = {}) {
  const group = new THREE.Group();
  createRoomBase(group, 6.0, 6.0, '#f1f5f9', '#dbeafe', '#ffffff');

  // Leito hospitalar
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    metalness: 0.4,
    roughness: 0.4,
  });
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

  // Paciente sobre o leito respeitando perfil demográfico
  const patProfile =
    caseData.patient?.profile || (caseData.patient?.isChild ? 'child_girl' : 'adult_female');
  const patLook = getCharacterAppearance(patProfile, caseData.patient?.shirtColor);

  const patient = createHumanFigure({
    shirtColor: patLook.shirtColor,
    pantsColor: patLook.pantsColor,
    skinColor: '#f1c27d',
    hairColor: patLook.hairColor,
    avatarGender: patLook.avatarGender,
    profile: patProfile,
    isDoctor: false,
    scale: patLook.scale,
  });
  patient.group.position.set(-0.8, 0.62, -1.15);
  patient.group.rotation.x = -Math.PI / 2;
  group.add(patient.group);

  // Acompanhante opcional ao lado do leito
  let companion = null;
  if (caseData.patient?.accompaniedBy) {
    const compProfile = caseData.patient?.companionProfile || 'mother';
    const compLook = getCharacterAppearance(compProfile, caseData.patient?.companionColor);
    companion = createHumanFigure({
      shirtColor: compLook.shirtColor,
      pantsColor: compLook.pantsColor,
      skinColor: '#e0ac69',
      hairColor: compLook.hairColor,
      avatarGender: compLook.avatarGender,
      profile: compProfile,
      isDoctor: false,
      scale: compLook.scale,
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