import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildConsultorioRoom, buildEnfermariaRoom } from '../scene/buildRooms.js';

/**
 * Viewport 3D encapsulado em React (useRef + useEffect)
 * Renderiza o consultório ou enfermaria, anima chegada do paciente e sincronia labial.
 */
export default function SceneViewport({ caseData, isSpeaking, stationStarted }) {
  const mountRef = useRef(null);
  const speakingRef = useRef(isSpeaking);
  const startedRef = useRef(stationStarted);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    startedRef.current = stationStarted;
  }, [stationStarted]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const isEnfermaria = caseData.scenario === 'enfermaria';
    const bgColor = isEnfermaria ? '#dbeafe' : '#e6e1d6';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.Fog(bgColor, 11, 23);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(3.5, 3.15, 4.3);
    camera.lookAt(0.15, 0.85, -0.35);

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

    // Iluminação suave estilo diorama/miniatura
    const hemiLight = new THREE.HemisphereLight('#fffbeb', '#cbd5e1', 0.85);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 1.1);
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

    // Constrói sala conforme cenário do caso
    const roomState = isEnfermaria
      ? buildEnfermariaRoom(scene, caseData)
      : buildConsultorioRoom(scene, caseData);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Animação de entrada no Consultório
      if (roomState.type === 'consultorio' && startedRef.current) {
        if (roomState.doorPivot.rotation.y > -1.35) {
          roomState.doorPivot.rotation.y = Math.max(
            -1.35,
            roomState.doorPivot.rotation.y - 0.03
          );
        }

        if (roomState.walkProgress < 1) {
          roomState.walkProgress = Math.min(1, roomState.walkProgress + 0.008);
          const p = roomState.walkProgress;
          const bob = Math.abs(Math.sin(elapsed * 10)) * 0.03;

          roomState.patient.group.position.x = THREE.MathUtils.lerp(-2.2, 0.3, p);
          roomState.patient.group.position.z = THREE.MathUtils.lerp(-2.8, -0.65, p);
          roomState.patient.group.position.y = bob;

          const step = Math.sin(elapsed * 10) * 0.35;
          roomState.patient.parts.leftLeg.rotation.x = step;
          roomState.patient.parts.rightLeg.rotation.x = -step;
          roomState.patient.parts.leftArm.rotation.x = -step * 0.6;
          roomState.patient.parts.rightArm.rotation.x = step * 0.6;

          if (roomState.companion) {
            roomState.companion.group.position.x = THREE.MathUtils.lerp(-1.7, -0.45, p);
            roomState.companion.group.position.z = THREE.MathUtils.lerp(-3.1, -0.85, p);
            roomState.companion.group.position.y = bob;
            roomState.companion.parts.leftLeg.rotation.x = -step;
            roomState.companion.parts.rightLeg.rotation.x = step;
            roomState.companion.parts.leftArm.rotation.x = step * 0.6;
            roomState.companion.parts.rightArm.rotation.x = -step * 0.6;
          }
        } else if (!roomState.seated) {
          roomState.seated = true;
          roomState.patient.group.rotation.y = 0;
          roomState.patient.parts.leftLeg.rotation.x = -Math.PI / 2;
          roomState.patient.parts.rightLeg.rotation.x = -Math.PI / 2;
          roomState.patient.parts.leftLeg.position.set(-0.11, 0.56, 0.24);
          roomState.patient.parts.rightLeg.position.set(0.11, 0.56, 0.24);
          roomState.patient.parts.leftArm.rotation.x = -0.25;
          roomState.patient.parts.rightArm.rotation.x = -0.25;
          roomState.patient.group.position.y = 0.02;

          if (roomState.companion) {
            roomState.companion.parts.leftLeg.rotation.x = 0;
            roomState.companion.parts.rightLeg.rotation.x = 0;
            roomState.companion.parts.leftArm.rotation.x = 0;
            roomState.companion.parts.rightArm.rotation.x = 0;
            roomState.companion.group.position.y = 0;
          }
        }
      }

      // Respiração sutil quando parado
      if (roomState.doctor?.parts?.torso) {
        roomState.doctor.parts.torso.scale.y = 1 + Math.sin(elapsed * 2.2) * 0.012;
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