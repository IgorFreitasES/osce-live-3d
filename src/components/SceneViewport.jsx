import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createAnatomyPosterTexture,
  createCardiacMonitorTexture,
  createDiplomaTexture,
  createFabricTexture,
  createGardenWindowTexture,
  createScreenTexture,
  createTileFloorTextures,
  createWoodTextures,
  createXrayNegatoscopeTexture,
} from '../three/sceneTextures.js';

function resolvePostureProfile(caseData) {
  const raw =
    caseData?.behavior ||
    caseData?.patient?.behavior ||
    caseData ||
    {};
  const postureText = String(raw.bodyPosture || '').toLowerCase();
  const conditionText = String(raw.physicalCondition || '').toLowerCase();
  const emotionText = String(raw.emotionalState || '').toLowerCase();

  let mode = 'natural';
  if (postureText.includes('curvado') || postureText.includes('desconforto')) {
    mode = 'hunched';
  } else if (postureText.includes('agitado') || postureText.includes('movimentando')) {
    mode = 'restless';
  } else if (postureText.includes('imóvel') || postureText.includes('imovel') || postureText.includes('pouca movimentação')) {
    mode = 'still';
  } else if (conditionText.includes('dor') || conditionText.includes('falta de ar')) {
    mode = 'hunched';
  } else if (emotionText.includes('ansioso') || emotionText.includes('assustado')) {
    mode = 'restless';
  }

  return {
    mode,
    isDistressed:
      mode === 'hunched' ||
      conditionText.includes('dor') ||
      conditionText.includes('falta de ar') ||
      conditionText.includes('debilitado'),
  };
}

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

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);

  const torsoGeo = isFemale
    ? new THREE.CylinderGeometry(0.165, 0.205, 0.62, 18)
    : new THREE.CylinderGeometry(0.205, 0.185, 0.64, 18);
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.position.y = 0.32;
  torsoMesh.castShadow = true;
  torsoPivot.add(torsoMesh);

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

function applyLyingPose(rig, bedX, bedY, bedZ) {
  rig.root.position.set(bedX, bedY + 0.14, bedZ + 0.22);
  rig.root.rotation.set(-Math.PI / 2, 0, 0);

  rig.torsoPivot.position.set(0, 0.18, 0);
  rig.torsoPivot.rotation.set(0, 0, 0);

  rig.headGroup.position.set(0, 0.66, 0.02);
  rig.headGroup.rotation.set(0.14, 0, 0);

  rig.leftLegPivot.position.set(-0.115, 0.18, 0);
  rig.rightLegPivot.position.set(0.115, 0.18, 0);
  rig.leftLegPivot.rotation.set(0, 0, 0);
  rig.rightLegPivot.rotation.set(0, 0, 0);

  rig.leftArmPivot.rotation.set(0, 0, 0.08);
  rig.rightArmPivot.rotation.set(0, 0, -0.08);
}

function applySeatedPose(rig, x, z, yaw, isChild = false) {
  const s = isChild ? 0.74 : 1.0;
  rig.root.position.set(x, 0, z);
  rig.root.rotation.set(0, yaw, 0);
  rig.torsoPivot.position.set(0, 0.47, 0);
  rig.torsoPivot.rotation.set(0, 0, 0);
  rig.headGroup.position.set(0, 0.66, 0);
  rig.headGroup.rotation.set(0, 0, 0);
  rig.leftLegPivot.position.set(-0.115, 0.47, 0);
  rig.rightLegPivot.position.set(0.115, 0.47, 0);
  rig.leftLegPivot.rotation.set(-1.25, 0, 0);
  rig.rightLegPivot.rotation.set(-1.25, 0, 0);
  rig.leftArmPivot.rotation.set(-0.35, 0, 0);
  rig.rightArmPivot.rotation.set(-0.35, 0, 0);
  rig.root.scale.set(s, s, s);
}

function resetStandingPose(rig) {
  rig.root.rotation.set(0, Math.PI / 2, 0);
  rig.torsoPivot.position.set(0, 0.78, 0);
  rig.torsoPivot.rotation.set(0, 0, 0);
  rig.headGroup.position.set(0, 0.66, 0);
  rig.headGroup.rotation.set(0, 0, 0);
  rig.leftLegPivot.position.set(-0.115, 0.78, 0);
  rig.rightLegPivot.position.set(0.115, 0.78, 0);
  rig.leftLegPivot.rotation.set(0, 0, 0);
  rig.rightLegPivot.rotation.set(0, 0, 0);
  rig.leftArmPivot.rotation.set(-0.15, 0, 0);
  rig.rightArmPivot.rotation.set(-0.15, 0, 0);
}

function animateWalkStep(rig, walkPhase) {
  const swing = Math.sin(walkPhase) * 0.44;
  rig.leftLegPivot.rotation.x = swing;
  rig.rightLegPivot.rotation.x = -swing;
  rig.leftArmPivot.rotation.x = -swing * 0.55;
  rig.rightArmPivot.rotation.x = swing * 0.55;
  rig.torsoPivot.position.y = 0.78 + Math.abs(Math.cos(walkPhase)) * 0.025;
}

function resetWalkStep(rig) {
  rig.leftLegPivot.rotation.x = 0;
  rig.rightLegPivot.rotation.x = 0;
  rig.leftArmPivot.rotation.x = -0.15;
  rig.rightArmPivot.rotation.x = -0.15;
  rig.torsoPivot.position.y = 0.78;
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
  seat.position.set(0, 0.46, 0.02);
  seat.castShadow = true;
  seat.receiveShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.08), fabricMat);
  back.position.set(0, 0.72, -0.2);
  back.castShadow = true;

  chair.add(seat, back);

  const legGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10);
  for (const lx of [-0.21, 0.21]) {
    for (const lz of [-0.18, 0.22]) {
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

function buildHospitalBed({ woodMat, chromeMat, sheetTex, blanketTex }) {
  const bedGroup = new THREE.Group();

  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.36, 2.25), chromeMat);
  bedBase.position.y = 0.28;
  bedBase.castShadow = true;
  bedBase.receiveShadow = true;

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.08, 0.18, 2.12),
    new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.65 })
  );
  mattress.position.y = 0.54;
  mattress.castShadow = true;
  mattress.receiveShadow = true;

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.14, 1.15),
    new THREE.MeshStandardMaterial({ map: blanketTex, roughness: 0.78 })
  );
  blanket.position.set(0, 0.67, 0.45);
  blanket.castShadow = true;

  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.11, 0.38),
    new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.72 })
  );
  pillow.position.set(0, 0.68, -0.78);
  pillow.castShadow = true;

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.08), woodMat);
  headboard.position.set(0, 0.52, -1.12);
  headboard.castShadow = true;

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.56, 0.07), woodMat);
  footboard.position.set(0, 0.34, 1.12);
  footboard.castShadow = true;

  const railGeo = new THREE.BoxGeometry(0.03, 0.03, 0.92);
  const postGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8);
  for (const sideX of [-0.57, 0.57]) {
    const topRail = new THREE.Mesh(railGeo, chromeMat);
    topRail.position.set(sideX, 0.76, -0.15);
    const midRail = new THREE.Mesh(railGeo, chromeMat);
    midRail.position.set(sideX, 0.68, -0.15);
    bedGroup.add(topRail, midRail);

    for (const rz of [-0.56, 0.26]) {
      const post = new THREE.Mesh(postGeo, chromeMat);
      post.position.set(sideX, 0.66, rz);
      bedGroup.add(post);
    }
  }

  bedGroup.add(bedBase, mattress, blanket, pillow, headboard, footboard);
  return bedGroup;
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

    const isEnfermaria = stateRef.current.caseData?.scenario === 'enfermaria';

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    const finalCamPos = isEnfermaria
      ? new THREE.Vector3(-2.45, 2.35, 3.85)
      : new THREE.Vector3(-2.85, 2.7, 4.85);
    const finalCamTarget = isEnfermaria
      ? new THREE.Vector3(0.75, 1.02, -0.75)
      : new THREE.Vector3(0.2, 1.12, -0.45);

    const introCamPos = isEnfermaria
      ? new THREE.Vector3(-3.85, 2.25, 2.65)
      : new THREE.Vector3(-4.2, 2.35, 3.35);
    const introCamTarget = isEnfermaria
      ? new THREE.Vector3(0.1, 1.05, -0.85)
      : new THREE.Vector3(-1.4, 1.1, -1.25);

    camera.position.copy(finalCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 360);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(finalCamTarget);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 2.2;
    controls.maxDistance = 10.5;

    let cameraIntroActive = false;
    let cameraIntroProgress = 0;
    const onUserInteract = () => {
      cameraIntroActive = false;
    };
    controls.addEventListener('start', onUserInteract);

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

    const fillLight = new THREE.PointLight('#fef3c7', 0.78, 14);
    fillLight.position.set(0.5, 3.2, -0.2);
    scene.add(fillLight);

    const { map: floorMap } = createTileFloorTextures();
    const { map: woodMap } = createWoodTextures();
    const xrayTex = createXrayNegatoscopeTexture();
    const anatomyTex1 = createAnatomyPosterTexture('full');
    const anatomyTex2 = createAnatomyPosterTexture('alt');
    const diplomaTex = createDiplomaTexture();
    const laptopTex = createScreenTexture('laptop');
    const tabletTex = createScreenTexture('tablet');
    const cardiacTex = createCardiacMonitorTexture();
    const gardenTex = createGardenWindowTexture();
    const sheetTex = createFabricTexture('#f8fafc', '#cbd5e1');
    const blanketTex = createFabricTexture('#93c5fd', '#60a5fa');
    const curtainTex = createFabricTexture('#d6cfc2', '#a89f91');

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorMap,
      roughness: 0.42,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 9.5), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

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

    const pData = stateRef.current.caseData?.patient || {};
    const hasCompanion =
      Boolean(pData.accompaniedBy) && pData.companionProfile !== 'none';

    let patientSeatX = 0.25;
    let patientSeatZ = -0.55;
    let patientFaceAngle = -Math.PI * 0.15;

    const bedX = 1.45;
    const bedZ = -1.15;
    const mattressTopY = 0.63;

    const wardCompanionX = 2.28;
    const wardCompanionZ = -0.25;
    const wardCompanionYaw = -Math.PI * 0.75;

    const doctorStartX = isEnfermaria ? -1.15 : -0.52;
    const doctorStartZ = isEnfermaria ? 0.68 : 0.68;
    const doctorTargetX = isEnfermaria ? 0.42 : -0.52;
    const doctorTargetZ = isEnfermaria ? -0.52 : 0.68;
    const doctorTargetYaw = isEnfermaria ? Math.PI * 0.52 : Math.PI - 0.35;

    if (isEnfermaria) {
      const winFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.25, 2.25),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
      );
      winFrame.position.set(-5.3, 1.75, 1.0);
      const winGarden = new THREE.Mesh(
        new THREE.PlaneGeometry(2.05, 1.06),
        new THREE.MeshBasicMaterial({ map: gardenTex })
      );
      winGarden.rotation.y = Math.PI / 2;
      winGarden.position.set(-5.235, 1.75, 1.0);
      scene.add(winFrame, winGarden);

      const bedGroup = buildHospitalBed({
        woodMat,
        chromeMat,
        sheetTex,
        blanketTex,
      });
      bedGroup.position.set(bedX, 0, bedZ);
      scene.add(bedGroup);

      const gas = buildGasPanel();
      gas.position.set(bedX, 1.55, -3.28);
      scene.add(gas);

      const nightstand = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.72, 0.52),
        woodMat
      );
      nightstand.position.set(2.55, 0.36, -1.85);
      nightstand.castShadow = true;

      const pitcher = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.045, 0.18, 14),
        new THREE.MeshStandardMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.8,
        })
      );
      pitcher.position.set(2.42, 0.81, -1.72);

      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.026, 0.09, 12),
        new THREE.MeshStandardMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.8,
        })
      );
      cup.position.set(2.62, 0.765, -1.68);

      const monitorHousing = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.32, 0.14),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
      );
      monitorHousing.position.set(2.55, 0.9, -1.88);
      const monitorScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.26),
        new THREE.MeshBasicMaterial({ map: cardiacTex })
      );
      monitorScreen.position.set(2.55, 0.9, -1.805);

      scene.add(nightstand, pitcher, cup, monitorHousing, monitorScreen);

      const ivPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.025, 1.95, 12),
        chromeMat
      );
      ivPole.position.set(0.65, 0.98, -1.95);
      const ivBag = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.24, 0.06),
        new THREE.MeshStandardMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.85,
        })
      );
      ivBag.position.set(0.65, 1.78, -1.88);
      const infusionPump = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.22, 0.14),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 })
      );
      infusionPump.position.set(0.65, 1.25, -1.89);
      scene.add(ivPole, ivBag, infusionPump);

      const curtainRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.04, 2.6),
        chromeMat
      );
      curtainRail.position.set(3.45, 2.75, 0.35);
      const curtainPanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 2.45, 0.65),
        new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.85 })
      );
      curtainPanel.position.set(3.45, 1.5, -0.75);
      curtainPanel.castShadow = true;
      scene.add(curtainRail, curtainPanel);

      if (hasCompanion) {
        const visitorChair = buildPaddedChair('#d6cfc2');
        visitorChair.position.set(wardCompanionX, 0, wardCompanionZ);
        visitorChair.rotation.y = wardCompanionYaw;
        scene.add(visitorChair);
      }
    } else {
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

      patientSeatX = 0.25;
      patientSeatZ = -0.55;
      patientFaceAngle = -Math.PI * 0.15;

      const patientChair = buildPaddedChair('#d6cfc2');
      patientChair.position.set(patientSeatX, 0, patientSeatZ);
      patientChair.rotation.y = patientFaceAngle;

      const secondChair = buildPaddedChair('#d6cfc2');
      secondChair.position.set(0.82, 0, -0.32);
      secondChair.rotation.y = patientFaceAngle;

      const doctorChair = buildPaddedChair('#334155');
      doctorChair.position.set(doctorTargetX, 0, doctorTargetZ);
      doctorChair.rotation.y = doctorTargetYaw;

      scene.add(patientChair, secondChair, doctorChair);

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

      const cabinet = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 2.05, 0.55),
        cabinetMat
      );
      cabinet.position.set(0.85, 1.025, -3.05);
      cabinet.castShadow = true;
      scene.add(cabinet);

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

      const rightGas = buildGasPanel();
      rightGas.rotation.y = -Math.PI / 2;
      rightGas.position.set(5.28, 1.65, -1.75);
      scene.add(rightGas);
    }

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

    if (isEnfermaria) {
      doctorRig.root.position.set(doctorTargetX, 0, doctorTargetZ);
      doctorRig.root.rotation.y = doctorTargetYaw;
    } else {
      applySeatedPose(doctorRig, doctorTargetX, doctorTargetZ, doctorTargetYaw, false);
    }
    scene.add(doctorRig.root);

    const bedPatientProfile =
      pData.profile || (pData.isChild ? 'child_girl' : 'adult_male');
    const mainProfile =
      !isEnfermaria && hasCompanion
        ? pData.companionProfile
        : isEnfermaria
        ? bedPatientProfile
        : pData.profile || (pData.isChild ? 'child_girl' : 'adult_female');

    const mainIsChild = mainProfile === 'child_girl' || mainProfile === 'child_boy';
    const mainIsFemale =
      mainProfile === 'child_girl' ||
      mainProfile === 'adult_female' ||
      mainProfile === 'elderly_female' ||
      mainProfile === 'mother';

    const speakerRig = createCharacterRig({
      shirtColor: isEnfermaria
        ? pData.shirtColor || '#60a5fa'
        : pData.companionColor || pData.shirtColor || '#d88c9a',
      pantsColor: '#334155',
      skinColor: '#f1c29b',
      hairColor: mainProfile?.startsWith('elderly') ? '#cbd5e1' : '#4a3525',
      isChild: mainIsChild,
      isFemale: mainIsFemale,
      isDoctor: false,
    });

    const entryX = -4.55;
    const entryZ = -1.75;

    let companionRig = null;
    let childRig = null;

    if (isEnfermaria) {
      applyLyingPose(speakerRig, bedX, mattressTopY, bedZ);
      scene.add(speakerRig.root);

      if (hasCompanion) {
        const compIsFemale =
          pData.companionProfile === 'mother' ||
          pData.companionProfile === 'elderly_female';
        companionRig = createCharacterRig({
          shirtColor: pData.companionColor || '#c084fc',
          pantsColor: '#334155',
          skinColor: '#f1c29b',
          hairColor: pData.companionProfile === 'elderly_female' ? '#cbd5e1' : '#4a3525',
          isChild: false,
          isFemale: compIsFemale,
          isDoctor: false,
        });
        applySeatedPose(companionRig, wardCompanionX, wardCompanionZ, wardCompanionYaw, false);
        scene.add(companionRig.root);
      }
    } else {
      speakerRig.root.position.set(entryX, 0, entryZ);
      speakerRig.root.rotation.y = Math.PI / 2;
      scene.add(speakerRig.root);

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
    }

    let phase = isEnfermaria ? 'lying' : 'idle';
    let doctorWalking = false;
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

      const postureInfo = resolvePostureProfile(currentCase);

      if (currentCase?.id !== lastCaseId) {
        lastCaseId = currentCase?.id;
        doorAngle = 0;
        cameraIntroActive = false;
        doctorWalking = false;
        if (isEnfermaria) {
          doctorRig.root.position.set(doctorTargetX, 0, doctorTargetZ);
          doctorRig.root.rotation.y = doctorTargetYaw;
          resetWalkStep(doctorRig);
          applyLyingPose(speakerRig, bedX, mattressTopY, bedZ);
          phase = 'lying';
          if (companionRig) {
            applySeatedPose(
              companionRig,
              wardCompanionX,
              wardCompanionZ,
              wardCompanionYaw,
              false
            );
          }
        } else {
          applySeatedPose(doctorRig, doctorTargetX, doctorTargetZ, doctorTargetYaw, false);
          resetStandingPose(speakerRig);
          speakerRig.root.position.set(entryX, 0, entryZ);
          phase = 'idle';
          if (childRig) {
            resetStandingPose(childRig);
            childRig.root.position.set(entryX - 0.55, 0, entryZ + 0.15);
          }
        }
      }

      if (activeStarted && !lastStationStarted) {
        cameraIntroActive = true;
        cameraIntroProgress = 0;
        camera.position.copy(introCamPos);
        controls.target.copy(introCamTarget);

        if (isEnfermaria) {
          doctorWalking = true;
          doctorRig.root.position.set(doctorStartX, 0, doctorStartZ);
          applyLyingPose(speakerRig, bedX, mattressTopY, bedZ);
          if (companionRig) {
            applySeatedPose(
              companionRig,
              wardCompanionX,
              wardCompanionZ,
              wardCompanionYaw,
              false
            );
          }
          phase = 'lying';
        } else {
          doctorWalking = false;
          applySeatedPose(doctorRig, doctorTargetX, doctorTargetZ, doctorTargetYaw, false);
          resetStandingPose(speakerRig);
          speakerRig.root.position.set(entryX, 0, entryZ);
          if (childRig) {
            resetStandingPose(childRig);
            childRig.root.position.set(entryX - 0.55, 0, entryZ + 0.15);
          }
          phase = 'walking';
        }
      } else if (!activeStarted && lastStationStarted) {
        cameraIntroActive = false;
        if (isEnfermaria) {
          applyLyingPose(speakerRig, bedX, mattressTopY, bedZ);
          if (companionRig) {
            applySeatedPose(
              companionRig,
              wardCompanionX,
              wardCompanionZ,
              wardCompanionYaw,
              false
            );
          }
          phase = 'lying';
        } else {
          applySeatedPose(doctorRig, doctorTargetX, doctorTargetZ, doctorTargetYaw, false);
          phase = 'idle';
        }
      }
      lastStationStarted = activeStarted;

      if (cameraIntroActive) {
        cameraIntroProgress = Math.min(1, cameraIntroProgress + dt * 0.3);
        const eased =
          cameraIntroProgress < 0.5
            ? 2 * cameraIntroProgress * cameraIntroProgress
            : 1 - Math.pow(-2 * cameraIntroProgress + 2, 2) / 2;

        camera.position.lerpVectors(introCamPos, finalCamPos, eased);
        controls.target.lerpVectors(introCamTarget, finalCamTarget, eased);

        if (cameraIntroProgress >= 1) {
          cameraIntroActive = false;
        }
      }

      const childTargetX = patientSeatX + 0.57;
      const childTargetZ = patientSeatZ + 0.23;

      if (isEnfermaria) {
        applyLyingPose(speakerRig, bedX, mattressTopY, bedZ);
        if (companionRig) {
          applySeatedPose(
            companionRig,
            wardCompanionX,
            wardCompanionZ,
            wardCompanionYaw,
            false
          );
        }
      } else {
        applySeatedPose(doctorRig, doctorTargetX, doctorTargetZ, doctorTargetYaw, false);
      }

      if (doctorWalking) {
        const docSpeed = 1.35 * dt;
        const ddx = doctorTargetX - doctorRig.root.position.x;
        const ddz = doctorTargetZ - doctorRig.root.position.z;
        const dDist = Math.hypot(ddx, ddz);

        if (dDist > 0.03) {
          doctorRig.root.position.x = moveToward(
            doctorRig.root.position.x,
            doctorTargetX,
            docSpeed
          );
          doctorRig.root.position.z = moveToward(
            doctorRig.root.position.z,
            doctorTargetZ,
            docSpeed
          );
          doctorRig.root.rotation.y = Math.atan2(ddx, ddz);
          walkTime += dt * 8.5;
          animateWalkStep(doctorRig, walkTime);
        } else {
          doctorRig.root.position.set(doctorTargetX, 0, doctorTargetZ);
          doctorRig.root.rotation.y = doctorTargetYaw;
          resetWalkStep(doctorRig);
          doctorWalking = false;
        }
      }

      if (!isEnfermaria) {
        if (phase === 'walking') {
          const speed = 1.5 * dt;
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
            animateWalkStep(speakerRig, walkTime);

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
              animateWalkStep(childRig, -walkTime);
            }
          } else {
            phase = 'seated';
          }
        } else if (phase === 'seated') {
          applySeatedPose(
            speakerRig,
            patientSeatX,
            patientSeatZ,
            patientFaceAngle,
            mainIsChild
          );

          if (childRig) {
            applySeatedPose(childRig, childTargetX, childTargetZ, patientFaceAngle, true);
          }
        }
      }

      const passedDoor = speakerRig.root.position.x > entryX + 1.05;
      const shouldDoorOpen = !isEnfermaria && phase === 'walking' && !passedDoor;
      const targetDoorAngle = shouldDoorOpen ? -Math.PI * 0.46 : 0;
      doorAngle = moveToward(doorAngle, targetDoorAngle, dt * 3.4);
      door.hingePivot.rotation.y = doorAngle;

      if (handsWashed) {
        const rub = Math.sin(elapsed * 16);
        doctorRig.leftArmPivot.rotation.x = -0.85 + rub * 0.12;
        doctorRig.rightArmPivot.rotation.x = -0.85 - rub * 0.12;
        doctorRig.leftArmPivot.rotation.z = -0.25 + rub * 0.08;
        doctorRig.rightArmPivot.rotation.z = 0.25 - rub * 0.08;
      } else if (!doctorWalking) {
        doctorRig.leftArmPivot.rotation.x = isEnfermaria ? -0.15 : -0.35;
        doctorRig.rightArmPivot.rotation.x = isEnfermaria ? -0.15 : -0.35;
        doctorRig.leftArmPivot.rotation.z = 0;
        doctorRig.rightArmPivot.rotation.z = 0;
      }

      const talker = isEnfermaria && companionRig ? companionRig : speakerRig;
      const patientTargetRig = isEnfermaria ? speakerRig : childRig || speakerRig;

      if (patientTargetRig && (isEnfermaria || phase === 'seated')) {
        if (postureInfo.mode === 'hunched') {
          patientTargetRig.torsoPivot.rotation.x = isEnfermaria ? -0.12 : 0.16;
          patientTargetRig.headGroup.rotation.x = isEnfermaria ? 0.22 : 0.12;
          patientTargetRig.leftArmPivot.rotation.x = -0.45;
          patientTargetRig.rightArmPivot.rotation.x = -0.45;
        } else if (postureInfo.mode === 'restless') {
          const fidget = Math.sin(elapsed * 4.5) * 0.04;
          patientTargetRig.torsoPivot.rotation.z = fidget;
          patientTargetRig.headGroup.rotation.y = Math.sin(elapsed * 3.2) * 0.09;
        } else if (postureInfo.mode === 'still') {
          patientTargetRig.torsoPivot.rotation.set(0, 0, 0);
          patientTargetRig.headGroup.rotation.set(isEnfermaria ? 0.14 : 0, 0, 0);
        }
      }

      if (speakingNow) {
        talker.jawMesh.position.y =
          talker.baseJawY - Math.abs(Math.sin(elapsed * 15)) * 0.018;
        if (!isEnfermaria || companionRig) {
          talker.headGroup.rotation.x = Math.sin(elapsed * 6) * 0.035;
        }
      } else {
        talker.jawMesh.position.y = talker.baseJawY;
        if (!isEnfermaria || companionRig) {
          talker.headGroup.rotation.x =
            patientTargetRig === talker && postureInfo.mode === 'hunched'
              ? isEnfermaria
                ? 0.22
                : 0.12
              : isEnfermaria
              ? 0.14
              : 0;
        }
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
      controls.removeEventListener('start', onUserInteract);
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