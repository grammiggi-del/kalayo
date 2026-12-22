import React, { useEffect, useRef } from 'react';
import { HairStyle } from '../game/types';
import { preloadCharacterSprites, renderPortraitToCanvas } from '../game/spriteEngine';

interface CharacterPortraitProps {
  hairStyle: HairStyle;
  hairColor: string;
  eyeColor: string;
  size?: number;
  className?: string;
}

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({
  hairStyle,
  hairColor,
  eyeColor,
  size = 64,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    const draw = () => {
      if (!active || !canvasRef.current) return;
      renderPortraitToCanvas(canvasRef.current, hairStyle, hairColor, eyeColor);
    };
    draw();
    preloadCharacterSprites().then(draw);
    return () => {
      active = false;
    };
  }, [hairStyle, hairColor, eyeColor, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size * 2}
      height={size * 2}
      style={{ width: size, height: size }}
      className={`pixelated block ${className}`}
    />
  );
};
