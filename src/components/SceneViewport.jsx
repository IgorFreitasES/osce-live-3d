import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createAnatomyPosterTexture,
  createDiplomaTexture,
  createScreenTexture,
  createTileFloorTextures,
  createWoodTextures,
  createXrayNegatoscopeTexture,
} from '../three/sceneTextures.js';

function createCharacterRig({
  shirtColor = '#2563eb',
  pantsColor = '#1e293b',
  skinColor = '#f1c29b',
  hairColor = '#27272a',
  isChild = false,
  isFemale = false,
  isDoctor = false,
}) {
  const root = new THREE.Group();
  const scale = isChild ? 0.74 : 1.0;
  root.scale.set(scale, scale, scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: isDoctor ? '#f8fafc' : shirtColor,
    roughness: 0.55,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });

  // Pernas
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.115, 0.78, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.115, 0.78, 0);

  const legGeo = new THREE.CylinderGeometry(0.082, 0.072, 0.76, 16);
  const shoeGeo = new THREE.BoxGeometry(0.14, 0.09, 0.25);

  const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
  leftLegMesh.position.y = -0.38;
  leftLegMesh.castShadow = true;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.74, 0.045);
  leftLegPivot.add(leftLegMesh, leftShoe);

  const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
  rightLegMesh.position.y = -0.38;
  rightLegMesh.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.74, 0.045);
  rightLegPivot.add(rightLegMesh, rightShoe);

  root.add(leftLegPivot, rightLegPivot);

  // Tronco
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);

  const torsoGeo = isFemale
    ? new THREE.CylinderGeometry(0.165, 0.205, 0.62, 18)
    : new THREE.CylinderGeometry(0.205, 0.185, 0.64, 18);
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.position.y = 0.32;
  torsoMesh.castShadow = true;
  torsoPivot.add(torsoMesh);

  // Jaleco e estetoscópio no pescoço para o médico
  if (isDoctor) {
    const coatSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.215, 0.34, 18),
      shirtMat
    );
    coatSkirt.position.y = -0.06;
    coatSkirt.castShadow = true;
    torsoPivot.add(coatSkirt);

    const stethMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.4,
      metalness: 0.3,
    });
    const stethCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.014, 10, 24, Math.PI * 1.35),
      stethMat
    );
    stethCollar.position.set(0, 0.61, 0.03);
    stethCollar.rotation.set(Math.PI * 0.42, 0, -Math.PI * 0.18);
    torsoPivot.add(stethCollar);
  }

  // Braços
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 0.58, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.25, 0.58, 0);

  const armGeo = new THREE.CylinderGeometry(0.056, 0.048, 0.54, 14);
  const handGeo = new THREE.SphereGeometry(0.056, 14, 14);

  const leftArmMesh = new THREE.Mesh(armGeo, shirtMat);
  leftArmMesh.position.y = -0.25;
  leftArmMesh.castShadow = true;
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.y = -0.53;
  leftArmPivot.add(leftArmMesh, leftHand);

  const rightArmMesh = new THREE.Mesh(armGeo, shirtMat);
  rightArmMesh.position.y = -0.25;
  rightArmMesh.castShadow = true;
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.y = -0.53;
  rightArmPivot.add(rightArmMesh, rightHand);

  torsoPivot.add(leftArmPivot, rightArmPivot);

  // Cabeça proporcional (inclusive para criança)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.66, 0);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.12, 14),
    skinMat
  );
  neck.position.y = 0.05;
  headGroup.add(neck);

  const headRadius = isChild ? 0.185 : 0.17;
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 24, 24),
    skinMat
  );
  headMesh.scale.set(0.92, 1.05, 0.96);
  headMesh.position.y = 0.08 + headRadius * 0.95;
  headMesh.castShadow = true;

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(
      headRadius * 1.03,
      20,
      18,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.56
    ),
    hairMat
  );
  hairCap.scale.set(0.94, 1.04, 0.98);
  hairCap.position.set(0, 0.09 + headRadius * 0.98, -0.01);
  hairCap.rotation.x = -0.24;

  // Olhos discretos
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 });
  const eyeGeo = new THREE.SphereGeometry(0.017, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.055, 0.09 + headRadius * 0.98, headRadius * 0.88);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.055, 0.09 + headRadius * 0.98, headRadius * 0.88);

  const jawMesh = new THREE.Mesh(
    new THREE.BoxGeometry(headRadius * 0.55, 0.036, headRadius * 0.45),
    skinMat
  );
  jawMesh.position.set(0, 0.08 + headRadius * 0.42, headRadius * 0.68);

  headGroup.add(headMesh, hairCap, leftEye, rightEye, jawMesh);

  if (isFemale && !isChild) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), hairMat);
    bun.position.set(0, 0.08 + headRadius * 0.9, -headRadius * 0.95);
    headGroup.add(bun);
  }

  torsoPivot.add(headGroup);
  root.add(torsoPivot);

  return {
    root,
    torsoPivot,
    headGroup,
    jawMesh,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    baseJawY: 0.08 + headRadius * 0.42,
  };
}

function buildDoorUnit(width = 1.05, height = 2.18) {
  const frameGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 });
  const handleMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    metalness: 0.75,
    roughness: 0.25,
  });

  const postGeo = new THREE.BoxGeometry(0.08, height, 0.16);
  const topGeo = new THREE.BoxGeometry(width + 0.16, 0.09, 0.16);

  const leftPost = new THREE.Mesh(postGeo, frameMat);
  leftPost.position.set(-width / 2 - 0.04, height / 2, 0);
  const rightPost = new THREE.Mesh(postGeo, frameMat);
  rightPost.position.set(width / 2 + 0.04, height / 2, 0);
  const topBar = new THREE.Mesh(topGeo, frameMat);
  topBar.position.set(0, height + 0.045, 0);
  frameGroup.add(leftPost, rightPost, topBar);

  const hingePivot = new THREE.Group();
  hingePivot.position.set(-width / 2, 0, 0);

  const leaf = new THREE.Mesh(
    new THREE.BoxGeometry(width, height - 0.04, 0.05),
    doorMat
  );
  leaf.position.set(width / 2, (height - 0.04) / 2, 0);
  leaf.castShadow = true;

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.11), handleMat);
  handle.position.set(width - 0.12, 1.02, 0.04);

  hingePivot.add(leaf, handle);
  frameGroup.add(hingePivot);

  return { frameGroup, hingePivot };
}

function buildPaddedChair(fabricColor = '#d6cfc2') {
  const chair = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: fabricColor, roughness: 0.78 });
  const metalMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    metalness: 0.65,
    roughness: 0.3,
  });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), fabricMat);
  seat.position.y = 0.46;
  seat.castShadow = true;
  seat.receiveShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.08), fabricMat);
  back.position.set(0, 0.72, -0.2);
  back.castShadow = true;

  chair.add(seat, back);

  const legGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10);
  for (const lx of [-0.21, 0.21]) {
    for (const lz of [-0.2, 0.2]) {
      const leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(lx, 0.22, lz);
      chair.add(leg);
    }
  }

  return chair;
}

function buildGasPanel() {
  const panel = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.26, 0.07),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 })
  );
  panel.add(housing);

  const outletColors = ['#16a34a', '#eab308', '#f8fafc', '#f8fafc'];
  outletColors.forEach((col, i) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.03),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    box.position.set(-0.38 + i * 0.25, 0, 0.045);
    panel.add(box);
  });

  return panel;
}

function moveToward(current, target, maxStep) {
  const diff = target - current;
  if (Math.abs(diff) <= maxStep) return target;
  return current + Math.sign(diff) * maxStep;
}

export default function SceneViewport({
  caseData,
  isSpeaking = false,
  stationStarted = false,
  washedHands = false,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    caseData,
    isSpeaking,
    stationStarted,
    washedHands,
  });

  useEffect(() => {
    stateRef.current = {
      caseData,
      isSpeaking,
      stationStarted,
      washedHands,
    };
  }, [caseData, isSpeaking, stationStarted, washedHands]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfd7cb');

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(-2.9, 2.75, 4.9);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 360);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.15, 1.15, -0.35);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;

    // Iluminação quente e clara no estilo da referência
    const hemiLight = new THREE.HemisphereLight('#fffaf0', '#b8afa2', 1.35);
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const mainLight = new THREE.DirectionalLight('#fff7ed', 1.35);
    mainLight.position.set(-2.5, 6.5, 4.5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(1024, 1024);
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 20;
    mainLight.shadow.camera.left = -6;
    mainLight.shadow.camera.right = 6;
    mainLight.shadow.camera.top = 6;
    mainLight.shadow.camera.bottom = -6;
    scene.add(mainLight);

    const fillLight = new THREE.PointLight('#fef3c7', 0.75, 14);
    fillLight.position.set(0.5, 3.2, -0.2);
    scene.add(fillLight);

    const isEnfermaria = stateRef.current.caseData?.scenario === 'enfermaria';

    // Texturas procedurais
    const { map: floorMap } = createTileFloorTextures();
    const { map: woodMap } = createWoodTextures();
    const xrayTex = createXrayNegatoscopeTexture();
    const anatomyTex1 = createAnatomyPosterTexture('full');
    const anatomyTex2 = createAnatomyPosterTexture('alt');
    const diplomaTex = createDiplomaTexture();
    const laptopTex = createScreenTexture('laptop');
    const tabletTex = createScreenTexture('tablet');

    // Piso cerâmico quadriculado
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorMap,
      roughness: 0.42,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 9.5), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Paredes em tom areia/off-white quente e rodapé
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#dfd3c3',
      roughness: 0.85,
    });
    const baseboardMat = new THREE.MeshStandardMaterial({
      color: '#c7baa8',
      roughness: 0.7,
    });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 3.5, 0.16), wallMat);
    backWall.position.set(0, 1.75, -3.4);
    backWall.receiveShadow = true;

    const backBaseboard = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.12, 0.19),
      baseboardMat
    );
    backBaseboard.position.set(0, 0.06, -3.4);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.5, 9.5), wallMat);
    rightWall.position.set(5.4, 1.75, 1.3);
    rightWall.receiveShadow = true;

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.5, 9.5), wallMat);
    leftWall.position.set(-5.4, 1.75, 1.3);
    leftWall.receiveShadow = true;

    scene.add(backWall, backBaseboard, rightWall, leftWall);

    // Porta na parede esquerda (abre na entrada e fecha logo após passagem)
    const door = buildDoorUnit(1.05, 2.18);
    door.frameGroup.position.set(-5.31, 0, -1.75);
    door.frameGroup.rotation.y = Math.PI / 2;
    scene.add(door.frameGroup);

    const woodMat = new THREE.MeshStandardMaterial({
      map: woodMap,
      roughness: 0.38,
      metalness: 0.05,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.75,
      roughness: 0.25,
    });
    const cabinetMat = new THREE.MeshStandardMaterial({
      color: '#b8afa2',
      roughness: 0.55,
    });

    let patientSeatX = 0.25;
    let patientSeatZ = -0.75;
    let patientFaceAngle = -Math.PI * 0.55;

    if (isEnfermaria) {
      // === CENÁRIO ENFERMARIA ===
      // Janela ampla com vista de jardim na parede esquerda
      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 1.15, 2.15),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
      );
      winFrame.position.set(-5.3, 1.75, 1.0);
      const winGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.0, 1.0),
        new THREE.MeshBasicMaterial({ color: '#bae6fd' })
      );
      winGlass.rotation.y = Math.PI / 2;
      winGlass.position.set(-5.24, 1.75, 1.0);
      scene.add(winFrame, winGlass);

      // Leito hospitalar articulado
      const bedGroup = new THREE.Group();
      bedGroup.position.set(1.65, 0, -1.2);

      const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 2.25), chromeMat);
      bedBase.position.y = 0.28;
      bedBase.castShadow = true;

      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(1.08, 0.18, 2.12),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 })
      );
      mattress.position.y = 0.54;
      mattress.castShadow = true;

      const blanket = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.19, 1.25),
        new THREE.MeshStandardMaterial({ color: '#93c5fd', roughness: 0.75 })
      );
      blanket.position.set(0, 0.545, 0.42);

      const pillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.12, 0.38),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 })
      );
      pillow.position.set(0, 0.68, -0.78);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.08), woodMat);
      headboard.position.set(0, 0.52, -1.12);

      bedGroup.add(bedBase, mattress, blanket, pillow, headboard);
      scene.add(bedGroup);

      // Painel de gases na parede atrás do leito
      const gas = buildGasPanel();
      gas.position.set(1.65, 1.55, -3.28);
      scene.add(gas);

      // Mesa de cabeceira e monitor multiparamétrico
      const nightstand = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.72, 0.5),
        cabinetMat
      );
      nightstand.position.set(2.75, 0.36, -1.85);
      nightstand.castShadow = true;

      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.28, 0.14),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
      );
      monitor.position.set(2.75, 0.88, -1.85);
      const monitorScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 0.22),
        new THREE.MeshBasicMaterial({ map: laptopTex })
      );
      monitorScreen.position.set(2.75, 0.88, -1.775);

      scene.add(nightstand, monitor, monitorScreen);

      // Suporte de soro
      const ivPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.025, 1.95, 12),
        chromeMat
      );
      ivPole.position.set(0.85, 0.98, -1.95);
      const ivBag = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.22, 0.06),
        new THREE.MeshStandardMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.85,
        })
      );
      ivBag.position.set(0.85, 1.78, -1.88);
      scene.add(ivPole, ivBag);

      // Cadeira acolchoada ao lado do leito para o paciente/acompanhante
      patientSeatX = 0.25;
      patientSeatZ = -0.35;
      patientFaceAngle = -Math.PI * 0.5;
      const visitorChair = buildPaddedChair('#d6cfc2');
      visitorChair.position.set(patientSeatX, 0, patientSeatZ);
      visitorChair.rotation.y = patientFaceAngle;
      scene.add(visitorChair);
    } else {
      // === CENÁRIO CONSULTÓRIO AMBULATORIAL ===
      // Mesa executiva de madeira com gaveteiro lateral
      const deskGroup = new THREE.Group();
      deskGroup.position.set(-0.25, 0, 0.15);
      deskGroup.rotation.y = -0.35;

      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.07, 0.88), woodMat);
      deskTop.position.y = 0.76;
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;

      const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.82), woodMat);
      leftPanel.position.set(-0.86, 0.37, 0);
      leftPanel.castShadow = true;

      const drawerCabinet = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.74, 0.82),
        woodMat
      );
      drawerCabinet.position.set(0.66, 0.37, 0);
      drawerCabinet.castShadow = true;

      const modestyPanel = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.52, 0.05),
        woodMat
      );
      modestyPanel.position.set(-0.18, 0.45, -0.32);

      // Notebook, tablet e estetoscópio sobre a mesa
      const laptopBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.02, 0.25),
        chromeMat
      );
      laptopBase.position.set(-0.35, 0.805, 0.08);
      const laptopLid = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.24, 0.015),
        chromeMat
      );
      laptopLid.position.set(-0.35, 0.92, -0.04);
      laptopLid.rotation.x = -0.22;
      const laptopDisplay = new THREE.Mesh(
        new THREE.PlaneGeometry(0.33, 0.21),
        new THREE.MeshBasicMaterial({ map: laptopTex })
      );
      laptopDisplay.position.set(-0.35, 0.92, -0.031);
      laptopDisplay.rotation.x = -0.22;

      const tablet = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.015),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 })
      );
      tablet.position.set(0.18, 0.87, -0.02);
      tablet.rotation.x = -0.32;
      const tabletDisplay = new THREE.Mesh(
        new THREE.PlaneGeometry(0.21, 0.15),
        new THREE.MeshBasicMaterial({ map: tabletTex })
      );
      tabletDisplay.position.set(0.18, 0.873, -0.011);
      tabletDisplay.rotation.x = -0.32;

      deskGroup.add(
        deskTop,
        leftPanel,
        drawerCabinet,
        modestyPanel,
        laptopBase,
        laptopLid,
        laptopDisplay,
        tablet,
        tabletDisplay
      );
      scene.add(deskGroup);

      // Cadeiras acolchoadas do outro lado da mesa para paciente/acompanhante
      patientSeatX = 0.22;
      patientSeatZ = -0.68;
      patientFaceAngle = -0.35;

      const patientChair = buildPaddedChair('#d6cfc2');
      patientChair.position.set(patientSeatX, 0, patientSeatZ);
      patientChair.rotation.y = patientFaceAngle;

      const secondChair = buildPaddedChair('#d6cfc2');
      secondChair.position.set(0.88, 0, -0.44);
      secondChair.rotation.y = patientFaceAngle;

      scene.add(patientChair, secondChair);

      // Negatoscópio iluminado na parede esquerda com radiografia de tórax
      const negFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.88, 1.75),
        new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.4 })
      );
      negFrame.position.set(-5.28, 1.72, -0.25);

      const negScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.62, 0.76),
        new THREE.MeshBasicMaterial({ map: xrayTex })
      );
      negScreen.rotation.y = Math.PI / 2;
      negScreen.position.set(-5.22, 1.72, -0.25);
      scene.add(negFrame, negScreen);

      // Diplomas na parede esquerda
      const diplomaMat = new THREE.MeshBasicMaterial({ map: diplomaTex });
      const frameMat = new THREE.MeshStandardMaterial({ color: '#5c2d16', roughness: 0.5 });
      [-0.75, 0.15].forEach((dz) => {
        const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.64), frameMat);
        dFrame.position.set(-5.3, 2.62, dz);
        const dArt = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.38), diplomaMat);
        dArt.rotation.y = Math.PI / 2;
        dArt.position.set(-5.27, 2.62, dz);
        scene.add(dFrame, dArt);
      });

      // Pôsteres anatômicos na parede do fundo
      const poster1 = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.92),
        new THREE.MeshBasicMaterial({ map: anatomyTex1 })
      );
      poster1.position.set(-1.35, 2.05, -3.31);

      const poster2 = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.92),
        new THREE.MeshBasicMaterial({ map: anatomyTex2 })
      );
      poster2.position.set(-0.55, 2.05, -3.31);

      const poster3 = new THREE.Mesh(
        new THREE.PlaneGeometry(0.82, 1.08),
        new THREE.MeshBasicMaterial({ map: anatomyTex1 })
      );
      poster3.position.set(2.35, 2.05, -3.31);

      scene.add(poster1, poster2, poster3);

      // Armário alto de consultório
      const cabinet = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 2.05, 0.55),
        cabinetMat
      );
      cabinet.position.set(0.85, 1.025, -3.05);
      cabinet.castShadow = true;
      scene.add(cabinet);

      // Carrinho auxiliar inox
      const cart = new THREE.Group();
      cart.position.set(2.15, 0, -2.65);
      const shelfTop = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.45), chromeMat);
      shelfTop.position.y = 0.85;
      const shelfBottom = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.04, 0.45),
        chromeMat
      );
      shelfBottom.position.y = 0.25;
      cart.add(shelfTop, shelfBottom);
      for (const cx of [-0.29, 0.29]) {
        for (const cz of [-0.19, 0.19]) {
          const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.015, 0.88, 10),
            chromeMat
          );
          post.position.set(cx, 0.44, cz);
          cart.add(post);
        }
      }
      scene.add(cart);

      // Maca clínica à direita
      const examTable = new THREE.Group();
      examTable.position.set(3.65, 0, -1.65);
      const tablePad = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.14, 1.85),
        new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.65 })
      );
      tablePad.position.y = 0.78;
      tablePad.castShadow = true;

      const paperSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.015, 1.55),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 })
      );
      paperSheet.position.y = 0.855;

      const tablePillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.1, 0.34),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 })
      );
      tablePillow.position.set(0, 0.9, -0.68);

      examTable.add(tablePad, paperSheet, tablePillow);
      for (const tx of [-0.36, 0.36]) {
        for (const tz of [-0.82, 0.82]) {
          const tLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.025, 0.74, 12),
            chromeMat
          );
          tLeg.position.set(tx, 0.37, tz);
          examTable.add(tLeg);
        }
      }
      scene.add(examTable);

      // Painel de gases na parede direita
      const rightGas = buildGasPanel();
      rightGas.rotation.y = -Math.PI / 2;
      rightGas.position.set(5.28, 1.65, -1.75);
      scene.add(rightGas);
    }

    // Personagem Médico posicionado à mesa / frente do paciente
    const doctorIsFemale = stateRef.current.caseData?.doctorGender === 'female';
    const doctorRig = createCharacterRig({
      shirtColor: '#f8fafc',
      pantsColor: '#475569',
      skinColor: '#e5b892',
      hairColor: '#3f2e21',
      isChild: false,
      isFemale: doctorIsFemale,
      isDoctor: true,
    });
    doctorRig.root.position.set(isEnfermaria ? -0.95 : -0.68, 0, isEnfermaria ? -0.35 : 0.82);
    doctorRig.root.rotation.y = isEnfermaria ? Math.PI * 0.5 : Math.PI - 0.35;
    scene.add(doctorRig.root);

    // Personagem Paciente / Acompanhante
    const pData = stateRef.current.caseData?.patient || {};
    const hasCompanion =
      Boolean(pData.accompaniedBy) && pData.companionProfile !== 'none';
    const mainProfile = hasCompanion
      ? pData.companionProfile
      : pData.profile || (pData.isChild ? 'child_girl' : 'adult_female');

    const mainIsChild = mainProfile === 'child_girl' || mainProfile === 'child_boy';
    const mainIsFemale =
      mainProfile === 'child_girl' ||
      mainProfile === 'adult_female' ||
      mainProfile === 'elderly_female' ||
      mainProfile === 'mother';

    const speakerRig = createCharacterRig({
      shirtColor: pData.companionColor || pData.shirtColor || '#d88c9a',
      pantsColor: '#334155',
      skinColor: '#f1c29b',
      hairColor: mainProfile?.startsWith('elderly') ? '#cbd5e1' : '#4a3525',
      isChild: mainIsChild,
      isFemale: mainIsFemale,
      isDoctor: false,
    });

    const entryX = -4.55;
    const entryZ = -1.75;

    speakerRig.root.position.set(entryX, 0, entryZ);
    speakerRig.root.rotation.y = Math.PI / 2;
    scene.add(speakerRig.root);

    // Segundo personagem (criança ao lado da mãe quando há acompanhante)
    let childRig = null;
    if (hasCompanion) {
      const childIsGirl = pData.profile === 'child_girl';
      childRig = createCharacterRig({
        shirtColor: pData.shirtColor || '#38bdf8',
        pantsColor: '#1e3a8a',
        skinColor: '#f1c29b',
        hairColor: '#27272a',
        isChild: true,
        isFemale: childIsGirl,
        isDoctor: false,
      });
      childRig.root.position.set(entryX - 0.55, 0, entryZ + 0.15);
      childRig.root.rotation.y = Math.PI / 2;
      scene.add(childRig.root);
    }

    // Controle de estado sem loop infinito: 'idle' -> 'walking' -> 'seated'
    let phase = 'idle';
    let doorAngle = 0;
    let walkTime = 0;
    let elapsed = 0;
    let lastStationStarted = stateRef.current.stationStarted;
    let lastCaseId = stateRef.current.caseData?.id;

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const {
        stationStarted: activeStarted,
        isSpeaking: speakingNow,
        washedHands: handsWashed,
        caseData: currentCase,
      } = stateRef.current;

      if (currentCase?.id !== lastCaseId) {
        lastCaseId = currentCase?.id;
        phase = 'idle';
        doorAngle = 0;
        speakerRig.root.position.set(entryX, 0, entryZ);
        speakerRig.root.rotation.y = Math.PI / 2;
        if (childRig) {
          childRig.root.position.set(entryX - 0.55, 0, entryZ + 0.15);
          childRig.root.rotation.y = Math.PI / 2;
        }
      }

      if (activeStarted && !lastStationStarted) {
        phase = 'walking';
        speakerRig.root.position.set(entryX, 0, entryZ);
        if (childRig) {
          childRig.root.position.set(entryX - 0.55, 0, entryZ + 0.15);
        }
      } else if (!activeStarted && lastStationStarted) {
        phase = 'idle';
      }
      lastStationStarted = activeStarted;

      const childTargetX = patientSeatX + 0.66;
      const childTargetZ = patientSeatZ + 0.24;

      if (phase === 'walking') {
        const speed = 1.55 * dt;
        const dx = patientSeatX - speakerRig.root.position.x;
        const dz = patientSeatZ - speakerRig.root.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.03) {
          speakerRig.root.position.x = moveToward(
            speakerRig.root.position.x,
            patientSeatX,
            speed
          );
          speakerRig.root.position.z = moveToward(
            speakerRig.root.position.z,
            patientSeatZ,
            speed
          );
          speakerRig.root.rotation.y = Math.atan2(dx, dz);

          walkTime += dt * 9;
          const swing = Math.sin(walkTime) * 0.45;
          speakerRig.leftLegPivot.rotation.x = swing;
          speakerRig.rightLegPivot.rotation.x = -swing;
          speakerRig.leftArmPivot.rotation.x = -swing * 0.55;
          speakerRig.rightArmPivot.rotation.x = swing * 0.55;
          speakerRig.torsoPivot.position.y = 0.78 + Math.abs(Math.cos(walkTime)) * 0.025;

          if (childRig) {
            const cdx = childTargetX - childRig.root.position.x;
            const cdz = childTargetZ - childRig.root.position.z;
            childRig.root.position.x = moveToward(
              childRig.root.position.x,
              childTargetX,
              speed
            );
            childRig.root.position.z = moveToward(
              childRig.root.position.z,
              childTargetZ,
              speed
            );
            childRig.root.rotation.y = Math.atan2(cdx, cdz);
            childRig.leftLegPivot.rotation.x = -swing;
            childRig.rightLegPivot.rotation.x = swing;
            childRig.torsoPivot.position.y = 0.78 + Math.abs(Math.sin(walkTime)) * 0.02;
          }
        } else {
          phase = 'seated';
        }
      } else if (phase === 'seated') {
        speakerRig.root.position.set(patientSeatX, 0, patientSeatZ);
        speakerRig.root.rotation.y = patientFaceAngle;
        speakerRig.leftLegPivot.rotation.x = 1.25;
        speakerRig.rightLegPivot.rotation.x = 1.25;
        speakerRig.leftArmPivot.rotation.x = -0.35;
        speakerRig.rightArmPivot.rotation.x = -0.35;
        speakerRig.torsoPivot.position.y = 0.47;

        if (childRig) {
          childRig.root.position.set(childTargetX, 0, childTargetZ);
          childRig.root.rotation.y = patientFaceAngle;
          childRig.leftLegPivot.rotation.x = 1.25;
          childRig.rightLegPivot.rotation.x = 1.25;
          childRig.leftArmPivot.rotation.x = -0.3;
          childRig.rightArmPivot.rotation.x = -0.3;
          childRig.torsoPivot.position.y = 0.47;
        }
      } else {
        speakerRig.leftLegPivot.rotation.x = 0;
        speakerRig.rightLegPivot.rotation.x = 0;
        speakerRig.torsoPivot.position.y = 0.78;
        if (childRig) {
          childRig.leftLegPivot.rotation.x = 0;
          childRig.rightLegPivot.rotation.x = 0;
          childRig.torsoPivot.position.y = 0.78;
        }
      }

      // Porta abre apenas durante a travessia e fecha imediatamente depois
      const passedDoor = speakerRig.root.position.x > entryX + 1.05;
      const shouldDoorOpen = phase === 'walking' && !passedDoor;
      const targetDoorAngle = shouldDoorOpen ? -Math.PI * 0.46 : 0;
      doorAngle = moveToward(doorAngle, targetDoorAngle, dt * 3.4);
      door.hingePivot.rotation.y = doorAngle;

      // Higienização das mãos do médico (apenas o gesto de esfregar as mãos)
      if (handsWashed) {
        const rub = Math.sin(elapsed * 16);
        doctorRig.leftArmPivot.rotation.x = -0.85 + rub * 0.12;
        doctorRig.rightArmPivot.rotation.x = -0.85 - rub * 0.12;
        doctorRig.leftArmPivot.rotation.z = -0.25 + rub * 0.08;
        doctorRig.rightArmPivot.rotation.z = 0.25 - rub * 0.08;
      } else {
        doctorRig.leftArmPivot.rotation.x = -0.15;
        doctorRig.rightArmPivot.rotation.x = -0.15;
        doctorRig.leftArmPivot.rotation.z = 0;
        doctorRig.rightArmPivot.rotation.z = 0;
      }

      // Movimento labial/cabeça durante fala
      if (speakingNow) {
        speakerRig.jawMesh.position.y =
          speakerRig.baseJawY - Math.abs(Math.sin(elapsed * 15)) * 0.018;
        speakerRig.headGroup.rotation.x = Math.sin(elapsed * 6) * 0.035;
      } else {
        speakerRig.jawMesh.position.y = speakerRig.baseJawY;
        speakerRig.headGroup.rotation.x = 0;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[220px] rounded-xl overflow-hidden border border-slate-800 bg-[#dfd7cb]"
    />
  );
}