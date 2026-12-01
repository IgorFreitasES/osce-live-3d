import React, { useEffect, useRef, useState } from 'react';

const ITEMS = [
  { id: 1, type: 'stethoscope', x: 8, y: 14, size: 42, rot: -18, tone: 'cyan' },
  { id: 2, type: 'syringe', x: 22, y: 34, size: 36, rot: 28, tone: 'slate' },
  { id: 3, type: 'stethoscope', x: 14, y: 72, size: 46, rot: 14, tone: 'cyan' },
  { id: 4, type: 'syringe', x: 34, y: 14, size: 34, rot: -35, tone: 'cyan' },
  { id: 5, type: 'syringe', x: 38, y: 82, size: 38, rot: 20, tone: 'slate' },
  { id: 6, type: 'stethoscope', x: 54, y: 12, size: 40, rot: 22, tone: 'slate' },
  { id: 7, type: 'stethoscope', x: 64, y: 84, size: 44, rot: -24, tone: 'cyan' },
  { id: 8, type: 'syringe', x: 76, y: 20, size: 36, rot: 32, tone: 'cyan' },
  { id: 9, type: 'stethoscope', x: 86, y: 46, size: 44, rot: -15, tone: 'slate' },
  { id: 10, type: 'syringe', x: 82, y: 76, size: 38, rot: -28, tone: 'cyan' },
  { id: 11, type: 'syringe', x: 92, y: 14, size: 32, rot: 16, tone: 'slate' },
  { id: 12, type: 'stethoscope', x: 28, y: 56, size: 38, rot: -10, tone: 'cyan' },
];

function StethoscopeIcon({ className, style }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M12 8V20C12 26.6274 17.3726 32 24 32C30.6274 32 36 26.6274 36 20V8"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M9 8H15M33 8H39"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 32V37C24 41.4183 27.5817 45 32 45C36.4183 45 40 41.4183 40 37V34"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle
        cx="40"
        cy="30.5"
        r="4"
        stroke="currentColor"
        strokeWidth="2.6"
      />
    </svg>
  );
}

function SyringeIcon({ className, style }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M34 8L40 14M37 11L31 17"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M27 13L35 21L18 38L10 30L27 13Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 38L5 43M22 18L25 21M18 22L21 25M14 26L17 29"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function MedicalPatternBackground() {
  const [pointer, setPointer] = useState({ x: -9999, y: -9999 });
  const containerRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setPointer({ x: e.clientX, y: e.clientY });
    };
    const handleMouseLeave = () => {
      setPointer({ x: -9999, y: -9999 });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-gradient-to-br from-slate-100 via-cyan-50/85 to-sky-100/75"
    >
      {/* Brilhos suaves dentro da paleta clara */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-cyan-300/25 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-sky-300/20 blur-3xl" />

      {ITEMS.map((item) => {
        const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
        const centerX = (item.x / 100) * winW;
        const centerY = (item.y / 100) * winH;

        const dx = pointer.x - centerX;
        const dy = pointer.y - centerY;
        const dist = Math.hypot(dx, dy);
        const maxRadius = 210;
        const influence = dist < maxRadius ? 1 - dist / maxRadius : 0;

        const shiftX = influence > 0 ? (-dx / (dist || 1)) * influence * 18 : 0;
        const shiftY = influence > 0 ? (-dy / (dist || 1)) * influence * 18 : 0;
        const extraRot = influence * (item.id % 2 === 0 ? 22 : -22);
        const scale = 1 + influence * 0.16;

        const toneClass =
          item.tone === 'cyan' ? 'text-cyan-700/20' : 'text-slate-600/15';

        const iconStyle = {
          width: `${item.size}px`,
          height: `${item.size}px`,
          transform: `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(
            1
          )}px, 0) rotate(${(item.rot + extraRot).toFixed(1)}deg) scale(${scale.toFixed(
            2
          )})`,
          transition:
            influence > 0
              ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
        };

        return (
          <div
            key={item.id}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${toneClass}`}
          >
            {item.type === 'stethoscope' ? (
              <StethoscopeIcon style={iconStyle} />
            ) : (
              <SyringeIcon style={iconStyle} />
            )}
          </div>
        );
      })}
    </div>
  );
}