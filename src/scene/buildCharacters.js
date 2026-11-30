import * as THREE from 'three';

/**
 * Constrói um personagem humanoide estilizado em blocos (voxel/low-poly)
 * articulado para Médico, Criança (menina/menino), Adulto ou Idoso(a).
 */
export function createHumanFigure({
  shirtColor = '#38bdf8',
  pantsColor = '#1e293b',
  skinColor = '#f1c27d',
  hairColor = '#1f2937',
  isDoctor = false,
  avatarGender = 'male',
  profile = null,
  scale = 1,
}) {
  const isChildGirl = profile === 'child_girl';
  const isChildBoy = profile === 'child_boy';
  const isChild = isChildGirl || isChildBoy;
  const isElderly = profile === 'elderly_female' || profile === 'elderly_male';

  const resolvedGender =
    profile === 'child_girl' || profile === 'elderly_female' || profile === 'adult_female'
      ? 'female'
      : profile === 'child_boy' || profile === 'elderly_male' || profile === 'adult_male'
      ? 'male'
      : avatarGender;

  const resolvedScale = isChild ? Math.min(scale, 0.72) : scale;
  const resolvedHairColor = isElderly ? '#e2e8f0' : hairColor;

  const group = new THREE.Group();
  group.scale.set(resolvedScale, resolvedScale, resolvedScale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: isDoctor ? '#f8fafc' : shirtColor,
    roughness: 0.7,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: resolvedHairColor, roughness: 0.9 });

  // Pernas
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), pantsMat);
  leftLeg.position.set(-0.11, 0.34, 0);
  leftLeg.castShadow = true;

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.16), pantsMat);
  rightLeg.position.set(0.11, 0.34, 0);
  rightLeg.castShadow = true;

  // Tronco (leve inclinação para idosos)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.24), shirtMat);
  torso.position.set(0, 1.0, 0);
  if (isElderly) {
    torso.rotation.x = 0.08;
  }
  torso.castShadow = true;

  if (isDoctor) {
    const lapelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.6 });
    const leftLapel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.02), lapelMat);
    leftLapel.position.set(-0.08, 1.05, 0.125);
    const rightLapel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.02), lapelMat);
    rightLapel.position.set(0.08, 1.05, 0.125);
    group.add(leftLapel, rightLapel);

    const stethMat = new THREE.MeshStandardMaterial({
      color: '#0284c7',
      metalness: 0.35,
      roughness: 0.35,
    });
    const steth = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.02, 8, 20, Math.PI),
      stethMat
    );
    steth.position.set(0, 1.26, 0.13);
    steth.rotation.x = Math.PI;
    group.add(steth);
  }

  // Braços
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.13), shirtMat);
  leftArm.position.set(-0.31, 1.01, 0);
  leftArm.castShadow = true;

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.13), shirtMat);
  rightArm.position.set(0.31, 1.01, 0);
  rightArm.castShadow = true;

  // Grupo da cabeça
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.52, isElderly ? 0.03 : 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.34), hairMat);
  hair.position.set(0, 0.16, -0.01);
  headGroup.add(hair);

  if (resolvedGender === 'female') {
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.1), hairMat);
    backHair.position.set(0, 0.02, -0.14);
    backHair.castShadow = true;

    const leftSideHair = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.16), hairMat);
    leftSideHair.position.set(-0.16, 0.04, -0.04);

    const rightSideHair = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.16), hairMat);
    rightSideHair.position.set(0.16, 0.04, -0.04);

    headGroup.add(backHair, leftSideHair, rightSideHair);

    // Maria-chiquinhas para criança menina
    if (isChildGirl) {
      const pigMat = new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.6 });
      const leftPig = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.1), hairMat);
      leftPig.position.set(-0.22, 0.14, -0.02);
      const rightPig = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.1), hairMat);
      rightPig.position.set(0.22, 0.14, -0.02);
      const leftBow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), pigMat);
      leftBow.position.set(-0.19, 0.21, 0.02);
      const rightBow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), pigMat);
      rightBow.position.set(0.19, 0.21, 0.02);
      headGroup.add(leftPig, rightPig, leftBow, rightBow);
    }
  }

  // Olhos
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#0f172a' });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
  leftEye.position.set(-0.07, 0.03, 0.16);
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
  rightEye.position.set(0.07, 0.03, 0.16);
  headGroup.add(leftEye, rightEye);

  // Boca animável
  const mouthMat = new THREE.MeshStandardMaterial({ color: '#be123c' });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.02), mouthMat);
  mouth.position.set(0, -0.08, 0.16);
  headGroup.add(mouth);

  group.add(leftLeg, rightLeg, torso, leftArm, rightArm, headGroup);

  return {
    group,
    parts: { leftLeg, rightLeg, torso, leftArm, rightArm, headGroup, mouth },
  };
}