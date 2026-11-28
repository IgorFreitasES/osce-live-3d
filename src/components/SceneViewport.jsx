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

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');
    scene.fog = new THREE.Fog('#0f172a', 9, 18);

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(3.4, 3.1, 4.2);
    camera.lookAt(0.2, 0.9, -0.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Iluminação
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.72);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 0.95);
    dirLight.position.set(4, 7, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Constrói sala conforme cenário do caso
    const roomState =
      caseData.scenario === 'enfermaria'
        ? buildEnfermariaRoom(scene, caseData)
        : buildConsultorioRoom(scene, caseData);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Animação de entrada no Consultório
      if (roomState.type === 'consultorio' && startedRef.current) {
        // Abre a porta
        if (roomState.doorPivot.rotation.y > -1.35) {
          roomState.doorPivot.rotation.y -= 0.03;
        }

        // Caminha até a cadeira
        if (roomState.walkProgress < 1) {
          roomState.walkProgress = Math.min(1, roomState.walkProgress + 0.008);
          const p = roomState.walkProgress;

          roomState.patient.group.position.x = THREE.MathUtils.lerp(-2.6, 0.3, p);
          roomState.patient.group.position.z = THREE.MathUtils.lerp(-2.8, -0.65, p);

          // Balanço de passos
          const step = Math.sin(elapsed * 10) * 0.35;
          roomState.patient.parts.leftLeg.rotation.x = step;
          roomState.patient.parts.rightLeg.rotation.x = -step;

          if (roomState.companion) {
            roomState.companion.group.position.x = THREE.MathUtils.lerp(-2.1, -0.45, p);
            roomState.companion.group.position.z = THREE.MathUtils.lerp(-3.1, -0.85, p);
            roomState.companion.parts.leftLeg.rotation.x = -step;
            roomState.companion.parts.rightLeg.rotation.x = step;
          }
        } else if (!roomState.seated) {
          // Senta na cadeira
          roomState.seated = true;
          roomState.patient.group.rotation.y = 0;
          roomState.patient.parts.leftLeg.rotation.x = -Math.PI / 2;
          roomState.patient.parts.rightLeg.rotation.x = -Math.PI / 2;
          roomState.patient.parts.leftLeg.position.set(-0.11, 0.65, 0.25);
          roomState.patient.parts.rightLeg.position.set(0.11, 0.65, 0.25);
          roomState.patient.group.position.y = -0.18;

          if (roomState.companion) {
            roomState.companion.parts.leftLeg.rotation.x = 0;
            roomState.companion.parts.rightLeg.rotation.x = 0;
          }
        }
      }

      // Animação de fala (boca e cabeça do paciente/acompanhante)
      const speaker = roomState.companion || roomState.patient;
      if (speaker && speakingRef.current) {
        speaker.parts.mouth.scale.y = 1 + Math.abs(Math.sin(elapsed * 18)) * 2.4;
        speaker.parts.headGroup.rotation.x = Math.sin(elapsed * 8) * 0.06;
      } else if (speaker) {
        speaker.parts.mouth.scale.y = 1;
        speaker.parts.headGroup.rotation.x = 0;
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
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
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
