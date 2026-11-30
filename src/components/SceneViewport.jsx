import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function createCharacterRig({
  shirtColor = '#2563eb',
  pantsColor = '#1e293b',
  skinColor = '#f1c29b',
  hairColor = '#27272a',
  isChild = false,
  isFemale = false,
}) {
  const root = new THREE.Group();
  const scale = isChild ? 0.74 : 1.0;
  root.scale.set(scale, scale, scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.12, 0.78, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.12, 0.78, 0);

  const legGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.76, 14);
  const shoeGeo = new THREE.BoxGeometry(0.14, 0.09, 0.24);

  const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
  leftLegMesh.position.y = -0.38;
  leftLegMesh.castShadow = true;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.74, 0.04);
  leftLegPivot.add(leftLegMesh, leftShoe);

  const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
  rightLegMesh.position.y = -0.38;
  rightLegMesh.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.74, 0.04);
  rightLegPivot.add(rightLegMesh, rightShoe);

  root.add(leftLegPivot, rightLegPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);

  const torsoGeo = isFemale
    ? new THREE.CylinderGeometry(0.17, 0.21, 0.62, 16)
    : new THREE.CylinderGeometry(0.21, 0.19, 0.64, 16);
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.position.y = 0.32;
  torsoMesh.castShadow = true;
  torsoPivot.add(torsoMesh);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 0.58, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 0.58, 0);

  const armGeo = new THREE.CylinderGeometry(0.058, 0.05, 0.54, 12);
  const handGeo = new THREE.SphereGeometry(0.058, 12, 12);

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
  headGroup.position.set(0, 0.78, 0);

  const headRadius = isChild ? 0.21 : 0.18;
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 20, 20),
    skinMat
  );
  headMesh.position.y = headRadius * 0.85;
  headMesh.castShadow = true;

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(
      headRadius * 1.03,
      18,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.58
    ),
    hairMat
  );
  hairCap.position.set(0, headRadius * 0.9, -0.01);
  hairCap.rotation.x = -0.25;

  const jawMesh = new THREE.Mesh(
    new THREE.BoxGeometry(headRadius * 0.65, 0.045, headRadius * 0.55),
    skinMat
  );
  jawMesh.position.set(0, headRadius * 0.35, headRadius * 0.72);

  headGroup.add(headMesh, hairCap, jawMesh);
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
  };
}

function buildDoorUnit(width = 1.05, height = 2.15) {
  const frameGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.6 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.45 });
  const handleMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7, roughness: 0.25 });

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
    scene.background = new THREE.Color('#0b1220');

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0.3, 2.55, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 360);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.15, -0.3);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    const hemiLight = new THREE.HemisphereLight('#f8fafc', '#1e293b', 1.15);
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 1.25);
    dirLight.position.set(4, 7, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const isEnfermaria = stateRef.current.caseData?.scenario === 'enfermaria';

    // Piso e paredes
    const floorMat = new THREE.MeshStandardMaterial({
      color: isEnfermaria ? '#1e293b' : '#1f2937',
      roughness: 0.75,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 9), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWallMat = new THREE.MeshStandardMaterial({
      color: isEnfermaria ? '#162032' : '#172554',
      roughness: 0.85,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 3.6, 0.14), backWallMat);
    backWall.position.set(0, 1.8, -3.5);
    scene.add(backWall);

    const sideWallMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.85,
    });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 9), sideWallMat);
    leftWall.position.set(-5.2, 1.8, 0.5);
    scene.add(leftWall);

    // Porta na parede esquerda que abre na entrada e fecha ao concluir passagem
    const door = buildDoorUnit(1.05, 2.15);
    door.frameGroup.position.set(-5.14, 0, -1.6);
    door.frameGroup.rotation.y = Math.PI / 2;
    scene.add(door.frameGroup);

    // Mobília de acordo com o cenário
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.65 });
    const metalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4 });
    const fabricMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 });

    if (isEnfermaria) {
      // Leito hospitalar
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 2.2), metalMat);
      bedFrame.position.set(1.25, 0.25, -0.8);
      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.18, 2.05),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 })
      );
      mattress.position.set(1.25, 0.55, -0.8);
      scene.add(bedFrame, mattress);
    } else {
      // Mesa e cadeira do consultório + cadeira do paciente
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.8), woodMat);
      desk.position.set(0.35, 0.78, -0.65);
      const legGeo = new THREE.BoxGeometry(0.07, 0.76, 0.07);
      for (const lx of [-0.35, 1.05]) {
        for (const lz of [-0.98, -0.32]) {
          const leg = new THREE.Mesh(legGeo, metalMat);
          leg.position.set(lx, 0.38, lz);
          scene.add(leg);
        }
      }
      scene.add(desk);
    }

    // Cadeira do paciente/acompanhante em frente ao médico
    const patientSeatX = isEnfermaria ? 0.25 : 0.35;
    const patientSeatZ = isEnfermaria ? 0.55 : 0.35;
    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.52), fabricMat);
    seatMesh.position.set(patientSeatX, 0.46, patientSeatZ);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.06), fabricMat);
    seatBack.position.set(patientSeatX, 0.74, patientSeatZ + 0.23);
    scene.add(seatMesh, seatBack);

    // Personagem Médico (em pé à esquerda/frente)
    const doctorIsFemale = stateRef.current.caseData?.doctorGender === 'female';
    const doctorRig = createCharacterRig({
      shirtColor: '#f8fafc',
      pantsColor: '#1e3a8a',
      skinColor: '#e5b892',
      hairColor: '#1e293b',
      isChild: false,
      isFemale: doctorIsFemale,
    });
    doctorRig.root.position.set(-1.35, 0, -0.55);
    doctorRig.root.rotation.y = Math.PI / 3;
    scene.add(doctorRig.root);

    // Personagem Paciente / Acompanhante (entra pela porta, caminha até o assento e para)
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
      shirtColor: pData.companionColor || pData.shirtColor || '#34d399',
      pantsColor: '#334155',
      skinColor: '#f1c29b',
      hairColor: mainProfile?.startsWith('elderly') ? '#cbd5e1' : '#3f2e21',
      isChild: mainIsChild,
      isFemale: mainIsFemale,
    });

    const entryX = -4.35;
    const entryZ = -1.6;
    const targetX = patientSeatX;
    const targetZ = patientSeatZ;

    speakerRig.root.position.set(entryX, 0, entryZ);
    speakerRig.root.rotation.y = Math.PI / 2;
    scene.add(speakerRig.root);

    // Estado de animação sem loop infinito:
    // phase: 'idle' | 'walking' | 'seated'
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
      }

      if (activeStarted && !lastStationStarted) {
        phase = 'walking';
        speakerRig.root.position.set(entryX, 0, entryZ);
      } else if (!activeStarted && lastStationStarted) {
        phase = 'idle';
      }
      lastStationStarted = activeStarted;

      // Movimento do paciente/acompanhante até o assento (executa uma única vez por estação)
      if (phase === 'walking') {
        const speed = 1.45 * dt;
        const nextX = moveToward(speakerRig.root.position.x, targetX, speed);
        const nextZ = moveToward(speakerRig.root.position.z, targetZ, speed);

        const dx = targetX - speakerRig.root.position.x;
        const dz = targetZ - speakerRig.root.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.02) {
          speakerRig.root.position.x = nextX;
          speakerRig.root.position.z = nextZ;
          speakerRig.root.rotation.y = Math.atan2(dx, dz);

          walkTime += dt * 9;
          const swing = Math.sin(walkTime) * 0.45;
          speakerRig.leftLegPivot.rotation.x = swing;
          speakerRig.rightLegPivot.rotation.x = -swing;
          speakerRig.leftArmPivot.rotation.x = -swing * 0.6;
          speakerRig.rightArmPivot.rotation.x = swing * 0.6;
          speakerRig.torsoPivot.position.y = 0.78 + Math.abs(Math.cos(walkTime)) * 0.025;
        } else {
          speakerRig.root.position.set(targetX, 0, targetZ);
          speakerRig.root.rotation.y = Math.PI; // voltado para o médico
          speakerRig.leftLegPivot.rotation.x = 0;
          speakerRig.rightLegPivot.rotation.x = 0;
          speakerRig.leftArmPivot.rotation.x = 0;
          speakerRig.rightArmPivot.rotation.x = 0;
          speakerRig.torsoPivot.position.y = 0.78;
          phase = 'seated';
        }
      } else if (phase === 'seated') {
        // Acomodado no assento sem caminhar de novo
        speakerRig.root.position.set(targetX, 0, targetZ);
        speakerRig.root.rotation.y = Math.PI;
        speakerRig.leftLegPivot.rotation.x = 1.25;
        speakerRig.rightLegPivot.rotation.x = 1.25;
        speakerRig.torsoPivot.position.y = 0.48;
      } else {
        speakerRig.leftLegPivot.rotation.x = 0;
        speakerRig.rightLegPivot.rotation.x = 0;
        speakerRig.torsoPivot.position.y = 0.78;
      }

      // Porta abre apenas enquanto o personagem atravessa e fecha logo após passar
      const passedDoor = speakerRig.root.position.x > entryX + 0.9;
      const shouldDoorOpen = phase === 'walking' && !passedDoor;
      const targetDoorAngle = shouldDoorOpen ? -Math.PI * 0.45 : 0;
      doorAngle = moveToward(doorAngle, targetDoorAngle, dt * 3.2);
      door.hingePivot.rotation.y = doorAngle;

      // Animação do médico esfregando as mãos quando higieniza com álcool
      if (handsWashed) {
        const rub = Math.sin(elapsed * 16);
        doctorRig.leftArmPivot.rotation.x = -0.85 + rub * 0.12;
        doctorRig.rightArmPivot.rotation.x = -0.85 - rub * 0.12;
        doctorRig.leftArmPivot.rotation.z = -0.25 + rub * 0.08;
        doctorRig.rightArmPivot.rotation.z = 0.25 - rub * 0.08;
      } else {
        doctorRig.leftArmPivot.rotation.x = -0.08;
        doctorRig.rightArmPivot.rotation.x = -0.08;
        doctorRig.leftArmPivot.rotation.z = 0;
        doctorRig.rightArmPivot.rotation.z = 0;
      }

      // Movimento de fala (mandíbula/cabeça) apenas enquanto está falando
      if (speakingNow) {
        speakerRig.jawMesh.position.y =
          mainIsChild ? 0.055 + Math.abs(Math.sin(elapsed * 15)) * 0.025 : 0.06 + Math.abs(Math.sin(elapsed * 15)) * 0.025;
        speakerRig.headGroup.rotation.x = Math.sin(elapsed * 6) * 0.04;
      } else {
        speakerRig.jawMesh.position.y = mainIsChild ? 0.055 : 0.06;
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
      className="w-full h-full min-h-[220px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950"
    />
  );
}