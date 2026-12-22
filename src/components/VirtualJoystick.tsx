import React, { useRef, useState } from 'react';

interface VirtualJoystickProps {
  vectorRef: React.MutableRefObject<{ x: number; y: number }>;
  size?: number;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ vectorRef, size = 116 }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointer = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxRadius = size * 0.34;

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    vectorRef.current = { x: dx / maxRadius, y: dy / maxRadius };
  };

  const reset = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    vectorRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={baseRef}
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        activePointer.current = e.pointerId;
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointer.current !== e.pointerId) return;
        e.stopPropagation();
        updateFromClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointer.current !== e.pointerId) return;
        e.stopPropagation();
        reset();
      }}
      onPointerCancel={reset}
      className="relative flex touch-none items-center justify-center rounded-full border-2 border-[#e0b862]/80 bg-[#2b1e14]/45 shadow-lg backdrop-blur-[2px]"
    >
      <div className="pointer-events-none h-[68%] w-[68%] rounded-full border border-[#d6b064]/35" />
      <div
        style={{
          width: size * 0.42,
          height: size * 0.42,
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
        className="pointer-events-none absolute rounded-full border-2 border-[#f2cf7e] bg-gradient-to-b from-[#6e5034]/90 to-[#3d2919]/90 shadow-md"
      />
    </div>
  );
};
