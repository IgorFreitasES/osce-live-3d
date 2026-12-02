import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupRenderer } from '../scene/sceneKit.js';
import { buildEnfermariaRoom, buildConsultorioRoom } from '../scene/buildRooms.js';

/** Postura do paciente a partir do comportamento do caso (mesma lógica de antes). */
function resolvePostureProfile(caseData) {
  const raw = caseData?.behavior || caseData?.patient?.behavior || caseData || {};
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
  return { mode };
}

const CAMERAS = {
  enfermaria: {
    final: { pos: [3.9, 3.4, 4.5], target: [-0.5, 0.9, -1.0] },
    intro: { pos: [2.2, 2.2, 3.4], target: [-0.6, 1.0, -1.0] },
  },
  consultorio: {
    final: { pos: [4.0, 3.6, 4.6], target: [0, 0.9, -1.0] },
    intro: { pos: [2.6, 2.3, 3.4], target: [-1.2, 1.0, -1.6] },
  },
};

function disposeScene(scene) {
  const mats = new Set();
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const m = o.material;
    if (m) (Array.isArray(m) ? m : [m]).forEach((x) => mats.add(x));
  });
  mats.forEach((m) => {
    Object.values(m).forEach((v) => {
      if (v && v.isTexture) v.dispose();
    });
    m.dispose();
  });
  if (scene.environment) scene.environment.dispose();
}

export default function SceneViewport({
  caseData,
  isSpeaking = false,
  stationStarted = false,
  washedHands = false,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({ caseData, isSpeaking, stationStarted, washedHands });
  stateRef.current = { caseData, isSpeaking, stationStarted, washedHands };

  // Só reconstrói a cena quando algo que muda o elenco/ambiente muda.
  const p = caseData?.patient || {};
  const sceneKey = useMemo(
    () =>
      JSON.stringify([
        caseData?.id,
        caseData?.scenario,
        caseData?.doctorGender,
        p.profile,
        p.isChild,
        p.accompaniedBy,
        p.companionProfile,
        p.shirtColor,
        p.companionColor,
        p.gender,
        p.sex,
        p.age,
        p.ageText,
        p.ageYears,
        p.ageMonths,
        p.name,
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [caseData]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const snap = stateRef.current;
    const scenario = snap.caseData?.scenario === 'enfermaria' ? 'enfermaria' : 'consultorio';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#111827');

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 360);
    container.appendChild(renderer.domElement);
    setupRenderer(renderer, scene);

    const room =
      scenario === 'enfermaria'
        ? buildEnfermariaRoom(scene, snap.caseData)
        : buildConsultorioRoom(scene, snap.caseData);
    const cams = room.cameras || CAMERAS[scenario];

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    const finalPos = new THREE.Vector3(...cams.final.pos);
    const finalTarget = new THREE.Vector3(...cams.final.target);
    const introPos = new THREE.Vector3(...cams.intro.pos);
    const introTarget = new THREE.Vector3(...cams.intro.target);
    const seatedPos = cams.seated ? new THREE.Vector3(...cams.seated.pos) : null;
    const seatedTarget = cams.seated ? new THREE.Vector3(...cams.seated.target) : null;
    camera.position.copy(finalPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(finalTarget);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 1.6;
    controls.maxDistance = 14;
    controls.minAzimuthAngle = -0.25;
    controls.maxAzimuthAngle = 1.75;
    controls.update();

    // animações de câmera: 'intro' (entrada) e 'seated' (gira até a vista lateral quando o paciente senta)
    let intro = null; // { p }
    let swing = null; // { p, fromPos, fromTarget, wait }
    const onUserInteract = () => {
      intro = null;
      swing = null;
    };
    controls.addEventListener('start', onUserInteract);
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

    let lastStarted = snap.stationStarted;
    if (lastStarted) {
      room.settle();
      // abrindo o app com a estação já em andamento: vai direto para a vista lateral
      if (seatedPos) {
        camera.position.copy(seatedPos);
        controls.target.copy(seatedTarget);
        controls.update();
      }
    } else {
      room.reset();
    }
    let lastPhase = room.phase;

    let last = performance.now();
    let elapsed = 0;
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;

      const cur = stateRef.current;
      if (cur.stationStarted && !lastStarted) {
        room.start();
        intro = { p: 0 };
        swing = null;
        camera.position.copy(introPos);
        controls.target.copy(introTarget);
      } else if (!cur.stationStarted && lastStarted) {
        room.reset();
        intro = null;
        swing = null;
        camera.position.copy(finalPos);
        controls.target.copy(finalTarget);
      }
      lastStarted = cur.stationStarted;

      // câmera de entrada
      if (intro) {
        intro.p = Math.min(1, intro.p + dt * 0.22);
        const e = ease(intro.p);
        camera.position.lerpVectors(introPos, finalPos, e);
        controls.target.lerpVectors(introTarget, finalTarget, e);
        if (intro.p >= 1) intro = null;
      }

      // paciente sentou: a câmera gira até a vista lateral (médico e paciente lado a lado)
      const phase = room.phase;
      if (seatedPos && phase === 'seated' && lastPhase !== 'seated' && cur.stationStarted) {
        intro = null;
        swing = { p: 0, wait: 0.9, fromPos: camera.position.clone(), fromTarget: controls.target.clone() };
      }
      lastPhase = phase;
      if (swing) {
        if (swing.wait > 0) {
          swing.wait -= dt;
        } else {
          swing.p = Math.min(1, swing.p + dt / 3.4);
          const e = ease(swing.p);
          // gira em arco (interpolando em coordenadas esféricas em torno do alvo) em vez de cortar em linha reta
          const tgt = new THREE.Vector3().lerpVectors(swing.fromTarget, seatedTarget, e);
          const a0 = new THREE.Vector3().subVectors(swing.fromPos, swing.fromTarget);
          const a1 = new THREE.Vector3().subVectors(seatedPos, seatedTarget);
          const s0 = new THREE.Spherical().setFromVector3(a0);
          const s1 = new THREE.Spherical().setFromVector3(a1);
          const sp = new THREE.Spherical(
            s0.radius + (s1.radius - s0.radius) * e,
            s0.phi + (s1.phi - s0.phi) * e,
            s0.theta + (s1.theta - s0.theta) * e
          );
          camera.position.copy(tgt).add(new THREE.Vector3().setFromSpherical(sp));
          controls.target.copy(tgt);
          if (swing.p >= 1) swing = null;
        }
      }

      room.update(elapsed, dt, {
        speaking: cur.isSpeaking,
        washedHands: cur.washedHands,
        posture: resolvePostureProfile(cur.caseData).mode,
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // só redimensiona quando o tamanho muda de verdade (evita piscar por variações de 1px / barra de rolagem)
    let lastW = 0;
    let lastH = 0;
    const handleResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      if (Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 2) return;
      lastW = w;
      lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    lastW = container.clientWidth || 640;
    lastH = container.clientHeight || 360;

    // perda de contexto WebGL (comum em celular com pouca memória): deixa o navegador restaurar sozinho
    const onContextLost = (e) => {
      e.preventDefault();
      console.warn('[Cena 3D] contexto WebGL perdido; aguardando restauração');
    };
    const onContextRestored = () => console.info('[Cena 3D] contexto WebGL restaurado');
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', handleResize);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize);
      ro.observe(container);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.removeEventListener('start', onUserInteract);
      controls.dispose();
      disposeScene(scene);
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [sceneKey]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[220px] rounded-xl overflow-hidden border border-slate-800 bg-[#111827]"
    />
  );
}
