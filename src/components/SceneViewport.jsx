import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildConsultorioRoom, buildEnfermariaRoom } from '../scene/buildRooms.js';

export default function SceneViewport({
  caseData,
  isSpeaking,
  stationStarted,
  washedHands = false,
}) {
  const mountRef = useRef(null);
  const speakingRef = useRef(isSpeaking);
  const startedRef = useRef(stationStarted);
  const washedHandsRef = useRef(washedHands);
  const rubStartTimeRef = useRef(null);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    startedRef.current = stationStarted;
  }, [stationStarted]);

  useEffect(() => {
    const prev = washedHandsRef.current;
    washedHandsRef.current = washedHands;
    if (washedHands && !prev) {
      rubStartTimeRef.current = performance.now();
    }
  }, [washedHands]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const isEnfermaria = caseData.scenario === 'enfermaria';
    const bgColor = isEnfermaria ? '#dbeafe' : '#e2e8f0';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.Fog(bgColor, 12, 24);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(3.4, 3.1, 4.1);
    camera.lookAt(0.1, 0.85, -0.75);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'default',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight('#ffffff', '#cbd5e1', 0.9);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 1.05);
    dirLight.position.set(4.5, 7.5, 5.2);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 22;
    const d = 5.5;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight('#e0f2fe', 0.35);
    fillLight.position.set(-4, 4, -3);
    scene.add(fillLight);

    const roomState = isEnfermaria
      ? buildEnfermariaRoom(scene, caseData)
      : buildConsultorioRoom(scene, caseData);

    // Frasco de álcool em gel sobre a mesa do consultório ou criado-mudo da enfermaria
    const alcoholBottle = new THREE.Group();
    const bottleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.044, 0.13, 16),
      new THREE.MeshStandardMaterial({
        color: '#e0f2fe',
        roughness: 0.25,
        transparent: true,
        opacity: 0.92,
      })
    );
    bottleBody.position.y = 0.065;
    bottleBody.castShadow = true;

    const bottleLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.06, 16),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.5 })
    );
    bottleLabel.position.y = 0.065;

    const pumpNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.014, 0.03, 12),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
    );
    pumpNeck.position.y = 0.145;

    const pumpNozzle = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.016, 0.022),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
    );
    pumpNozzle.position.set(0.01, 0.16, 0);

    alcoholBottle.add(bottleBody, bottleLabel, pumpNeck, pumpNozzle);

    if (isEnfermaria) {
      alcoholBottle.position.set(0.25, 0.02, -0.55);
    } else {
      alcoholBottle.position.set(1.18, 0.795, -1.05);
    }
    scene.add(alcoholBottle);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Animação de abertura da porta e entrada do paciente/acompanhante no Consultório
      if (roomState.type === 'consultorio' && startedRef.current) {
        if (roomState.doorPivot.rotation.y < 1.35) {
          roomState.doorPivot.rotation.y = Math.min(
            1.35,
            roomState.doorPivot.rotation.y + 0.035
          );
        }

        if (roomState.walkProgress < 1) {
          roomState.walkProgress = Math.min(1, roomState.walkProgress + 0.009);
          const p = roomState.walkProgress;
          const bob = Math.abs(Math.sin(elapsed * 10)) * 0.025;

          // Caminho até a cadeira esquerda da mesa (0.28, -0.35)
          const px = THREE.MathUtils.lerp(-1.7, 0.28, p);
          const pz = THREE.MathUtils.lerp(-3.45, -0.35, p);
          roomState.patient.group.position.set(px, bob, pz);
          roomState.patient.group.rotation.y = Math.atan2(0.28 - -1.7, -0.35 - -3.45);

          const step = Math.sin(elapsed * 10) * 0.35;
          roomState.patient.parts.leftLeg.rotation.x = step;
          roomState.patient.parts.rightLeg.rotation.x = -step;
          roomState.patient.parts.leftArm.rotation.x = -step * 0.6;
          roomState.patient.parts.rightArm.rotation.x = step * 0.6;

          if (roomState.companion) {
            const cx = THREE.MathUtils.lerp(-1.35, 1.02, p);
            const cz = THREE.MathUtils.lerp(-3.85, -0.35, p);
            roomState.companion.group.position.set(cx, bob, cz);
            roomState.companion.group.rotation.y = Math.atan2(1.02 - -1.35, -0.35 - -3.85);
            roomState.companion.parts.leftLeg.rotation.x = -step;
            roomState.companion.parts.rightLeg.rotation.x = step;
            roomState.companion.parts.leftArm.rotation.x = step * 0.6;
            roomState.companion.parts.rightArm.rotation.x = -step * 0.6;
          }
        } else if (!roomState.seated) {
          roomState.seated = true;
          // Senta o paciente na cadeira virado para a mesa do médico (rotation.y = Math.PI)
          roomState.patient.group.position.set(0.28, 0.02, -0.35);
          roomState.patient.group.rotation.y = Math.PI;
          roomState.patient.parts.leftLeg.rotation.x = -Math.PI / 2;
          roomState.patient.parts.rightLeg.rotation.x = -Math.PI / 2;
          roomState.patient.parts.leftLeg.position.set(-0.11, 0.54, 0.22);
          roomState.patient.parts.rightLeg.position.set(0.11, 0.54, 0.22);
          roomState.patient.parts.leftArm.rotation.x = -0.25;
          roomState.patient.parts.rightArm.rotation.x = -0.25;

          if (roomState.companion) {
            roomState.companion.group.position.set(1.02, 0.02, -0.35);
            roomState.companion.group.rotation.y = Math.PI;
            roomState.companion.parts.leftLeg.rotation.x = -Math.PI / 2;
            roomState.companion.parts.rightLeg.rotation.x = -Math.PI / 2;
            roomState.companion.parts.leftLeg.position.set(-0.11, 0.54, 0.22);
            roomState.companion.parts.rightLeg.position.set(0.11, 0.54, 0.22);
            roomState.companion.parts.leftArm.rotation.x = -0.25;
            roomState.companion.parts.rightArm.rotation.x = -0.25;
          }
        }
      }

      // Respiração sutil do médico
      if (roomState.doctor?.parts?.torso) {
        roomState.doctor.parts.torso.scale.y = 1 + Math.sin(elapsed * 2.2) * 0.012;
      }

      // Braços do médico: passando álcool em gel OU digitando/anotando no notebook
      const docLeftArm = roomState.doctor?.parts?.leftArm;
      const docRightArm = roomState.doctor?.parts?.rightArm;
      let isRubbingHands = false;

      if (rubStartTimeRef.current !== null && docLeftArm && docRightArm) {
        const dtSec = (performance.now() - rubStartTimeRef.current) / 1000;
        if (dtSec < 2.5) {
          isRubbingHands = true;
          const rubWave = Math.sin(dtSec * 18);
          docLeftArm.rotation.x = -0.95 + rubWave * 0.14;
          docRightArm.rotation.x = -0.95 - rubWave * 0.14;
          docLeftArm.rotation.y = 0.35 + Math.cos(dtSec * 18) * 0.08;
          docRightArm.rotation.y = -0.35 - Math.cos(dtSec * 18) * 0.08;
        } else {
          rubStartTimeRef.current = null;
        }
      }

      if (!isRubbingHands && docLeftArm && docRightArm) {
        if (roomState.type === 'consultorio') {
          // Simula digitação/anotação no notebook em cima da mesa
          const typeWave = Math.sin(elapsed * 9) * 0.05;
          docLeftArm.rotation.x = THREE.MathUtils.lerp(docLeftArm.rotation.x, -0.68 + typeWave, 0.15);
          docRightArm.rotation.x = THREE.MathUtils.lerp(docRightArm.rotation.x, -0.68 - typeWave, 0.15);
          docLeftArm.rotation.y = THREE.MathUtils.lerp(docLeftArm.rotation.y, 0.18, 0.15);
          docRightArm.rotation.y = THREE.MathUtils.lerp(docRightArm.rotation.y, -0.18, 0.15);
        } else {
          docLeftArm.rotation.x = THREE.MathUtils.lerp(docLeftArm.rotation.x, 0, 0.12);
          docRightArm.rotation.x = THREE.MathUtils.lerp(docRightArm.rotation.x, 0, 0.12);
          docLeftArm.rotation.y = THREE.MathUtils.lerp(docLeftArm.rotation.y, 0, 0.12);
          docRightArm.rotation.y = THREE.MathUtils.lerp(docRightArm.rotation.y, 0, 0.12);
        }
      }

      if (washedHandsRef.current) {
        alcoholBottle.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.04);
      } else {
        alcoholBottle.scale.setScalar(1);
      }

      // Animação de fala (boca e cabeça do paciente/acompanhante)
      const speaker = roomState.companion || roomState.patient;
      if (speaker && speakingRef.current) {
        speaker.parts.mouth.scale.y = 1 + Math.abs(Math.sin(elapsed * 18)) * 2.4;
        speaker.parts.headGroup.rotation.x = Math.sin(elapsed * 8) * 0.06;
        speaker.parts.headGroup.rotation.y = Math.cos(elapsed * 5) * 0.05;
      } else if (speaker) {
        speaker.parts.mouth.scale.y = 1;
        speaker.parts.headGroup.rotation.x = 0;
        speaker.parts.headGroup.rotation.y = 0;
      }

      // Pulso do monitor multiparamétrico na enfermaria
      if (roomState.type === 'enfermaria' && roomState.monitorScreen) {
        roomState.monitorScreen.material.emissiveIntensity = 0.35 + Math.sin(elapsed * 5) * 0.2;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m?.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [caseData]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-xs">
        <span
          className={`w-2 h-2 rounded-full ${
            caseData.scenario === 'enfermaria' ? 'bg-amber-400' : 'bg-emerald-400'
          }`}
        />
        <span className="font-semibold text-slate-200">
          {caseData.scenario === 'enfermaria'
            ? 'Cenário 2: Enfermaria / Leito Hospitalar'
            : 'Cenário 1: Consultório Ambulatorial'}
        </span>
      </div>

      {isSpeaking && (
        <div className="absolute bottom-3 left-3 bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 px-3 py-1 rounded-full text-xs font-medium animate-pulse">
          Paciente / Acompanhante falando...
        </div>
      )}
    </div>
  );
}