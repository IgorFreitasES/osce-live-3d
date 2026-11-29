import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildConsultorioRoom, buildEnfermariaRoom } from '../scene/buildRooms.js';
import { INITIAL_CASES } from '../data/initialCases.js';

function clearSceneGroup(scene, group) {
  if (!group) return;
  scene.remove(group);
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry?.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m?.dispose());
      } else {
        obj.material?.dispose();
      }
    }
  });
}

export default function AmbientLoginBackdrop() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1e293b');
    scene.fog = new THREE.Fog('#1e293b', 9, 21);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(3.5, 3.0, 4.3);
    camera.lookAt(0.1, 0.85, -0.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'low-power',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight('#fffbeb', '#64748b', 0.9);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight('#ffffff', 1.0);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    const consultorioCase =
      INITIAL_CASES.find((c) => c.scenario !== 'enfermaria') || {
        scenario: 'consultorio',
        specialty: 'Pediatria',
        patient: { name: 'Paciente', accompaniedBy: 'Acompanhante', shirtColor: '#38bdf8' },
      };

    const enfermariaCase =
      INITIAL_CASES.find((c) => c.scenario === 'enfermaria') || {
        scenario: 'enfermaria',
        specialty: 'Clínica Médica',
        patient: { name: 'Paciente', accompaniedBy: 'Acompanhante', shirtColor: '#60a5fa' },
      };

    let currentMode = 'consultorio';
    let roomState = buildConsultorioRoom(scene, consultorioCase);

    const switchRoom = (nextMode) => {
      if (currentMode === nextMode) return;
      clearSceneGroup(scene, roomState.group);
      currentMode = nextMode;
      roomState =
        nextMode === 'enfermaria'
          ? buildEnfermariaRoom(scene, enfermariaCase)
          : buildConsultorioRoom(scene, consultorioCase);
    };

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Alterna suavemente entre consultório e enfermaria a cada ~14s
      const desiredMode = Math.floor(t / 14) % 2 === 0 ? 'consultorio' : 'enfermaria';
      switchRoom(desiredMode);

      camera.position.x = 3.5 + Math.sin(t * 0.25) * 0.5;
      camera.position.y = 3.0 + Math.cos(t * 0.2) * 0.18;
      camera.lookAt(0.1, 0.85, -0.4);

      if (roomState.type === 'consultorio') {
        if (roomState.doorPivot) {
          roomState.doorPivot.rotation.y = Math.max(-1.25, -Math.min(1.25, t * 0.35));
        }
        const walkLoop = (Math.sin(t * 0.5) + 1) * 0.5;
        roomState.patient.group.position.x = THREE.MathUtils.lerp(-2.2, 0.3, walkLoop);
        roomState.patient.group.position.z = THREE.MathUtils.lerp(-2.8, -0.65, walkLoop);
        roomState.patient.parts.leftLeg.rotation.x = Math.sin(t * 8) * 0.28;
        roomState.patient.parts.rightLeg.rotation.x = -Math.sin(t * 8) * 0.28;

        if (roomState.companion) {
          roomState.companion.group.position.x = THREE.MathUtils.lerp(-1.7, -0.45, walkLoop);
          roomState.companion.group.position.z = THREE.MathUtils.lerp(-3.1, -0.85, walkLoop);
          roomState.companion.parts.leftLeg.rotation.x = -Math.sin(t * 8) * 0.28;
          roomState.companion.parts.rightLeg.rotation.x = Math.sin(t * 8) * 0.28;
        }
      }

      if (roomState.type === 'enfermaria' && roomState.monitorScreen) {
        roomState.monitorScreen.material.emissiveIntensity = 0.35 + Math.sin(t * 5) * 0.2;
      }

      const speaker = roomState.companion || roomState.patient;
      if (speaker?.parts?.mouth) {
        speaker.parts.mouth.scale.y = 1 + Math.abs(Math.sin(t * 12)) * 1.6;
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
      clearSceneGroup(scene, roomState.group);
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
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <div ref={mountRef} className="w-full h-full scale-105 blur-[3px] brightness-75" />
      <div className="absolute inset-0 bg-slate-950/60" />
    </div>
  );
}