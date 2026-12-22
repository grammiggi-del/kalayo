import React, { useEffect, useRef } from 'react';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../game/types';
import { WorldLayout } from '../game/worldMap';

interface MinimapProps {
  world: WorldLayout;
  playerX: number;
  playerY: number;
  size?: number;
  interactive?: boolean;
  onExpand?: () => void;
  onWarp?: (x: number, y: number) => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  world,
  playerX,
  playerY,
  size = 112,
  interactive = false,
  onExpand,
  onWarp,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const w = interactive ? Math.round(size * (WORLD_WIDTH / WORLD_HEIGHT)) : size;
  const h = size;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sx = w / WORLD_WIDTH;
    const sy = h / WORLD_HEIGHT;

    // Outer Hunting Grounds backdrop
    ctx.fillStyle = '#2b2538';
    ctx.fillRect(0, 0, w, h);

    // Highlight the 4 Outer Mob Zones clearly
    for (const hz of world.huntingZones) {
      ctx.fillStyle = 'rgba(20, 14, 30, 0.45)';
      ctx.fillRect(hz.x * sx, hz.y * sy, hz.w * sx, hz.h * sy);
      ctx.strokeStyle = `${hz.accent}88`;
      ctx.lineWidth = interactive ? 1.5 : 0.8;
      ctx.strokeRect(hz.x * sx, hz.y * sy, hz.w * sx, hz.h * sy);
    }

    // Elevated Mystic Fortress Citadel plateau!
    const cb = world.citadelBounds;
    ctx.fillStyle = '#8b6a86';
    ctx.fillRect(cb.x * sx, cb.y * sy, cb.w * sx, cb.h * sy);
    ctx.strokeStyle = '#3b2542';
    ctx.lineWidth = interactive ? 2.5 : 1.5;
    ctx.strokeRect(cb.x * sx, cb.y * sy, cb.w * sx, cb.h * sy);

    // Elevated Terraces
    for (const tr of world.terraces) {
      ctx.fillStyle = '#9c7d96';
      ctx.fillRect(tr.x * sx, tr.y * sy, tr.w * sx, tr.h * sy);
      ctx.strokeStyle = '#c8aac4';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(tr.x * sx, tr.y * sy, tr.w * sx, tr.h * sy);
    }

    // Roads
    ctx.lineCap = 'round';
    for (const r of world.roads) {
      ctx.strokeStyle = r.style === 'wild' ? '#584963' : '#b89bb4';
      ctx.lineWidth = Math.max(1.5, r.width * sx);
      ctx.beginPath();
      ctx.moveTo(r.x1 * sx, r.y1 * sy);
      ctx.lineTo(r.x2 * sx, r.y2 * sy);
      ctx.stroke();
    }

    // Waterfalls tint
    for (const wf of world.waterfalls) {
      ctx.fillStyle = '#4fc6ff';
      ctx.fillRect(wf.x * sx, wf.y * sy, Math.max(2, wf.w * sx), Math.max(3, wf.h * sy));
    }

    // Triangle linking the 3 massive Guardian Trees
    ctx.strokeStyle = 'rgba(247, 224, 150, 0.72)';
    ctx.lineWidth = interactive ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(world.treeTriangle.blue.x * sx, world.treeTriangle.blue.y * sy);
    ctx.lineTo(world.treeTriangle.crimson.x * sx, world.treeTriangle.crimson.y * sy);
    ctx.lineTo(world.treeTriangle.emerald.x * sx, world.treeTriangle.emerald.y * sy);
    ctx.closePath();
    ctx.stroke();

    // Landmarks & Trees
    for (const prop of world.props) {
      if (prop.isTree) {
        if (prop.id === 'massive_tree_blue') {
          ctx.fillStyle = '#47a8ff';
          ctx.beginPath();
          ctx.arc(prop.x * sx, prop.y * sy, interactive ? 9 : 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (prop.id === 'massive_tree_crimson') {
          ctx.fillStyle = '#f03e52';
          ctx.beginPath();
          ctx.arc(prop.x * sx, prop.y * sy, interactive ? 9 : 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (prop.id === 'massive_tree_emerald') {
          ctx.fillStyle = '#46df6c';
          ctx.beginPath();
          ctx.arc(prop.x * sx, prop.y * sy, interactive ? 9 : 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (prop.id === 'magical_fountain') {
        ctx.fillStyle = '#6cf0ff';
        ctx.beginPath();
        ctx.arc(prop.x * sx, prop.y * sy, interactive ? 6.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.label && prop.asset !== 'signpostEmerald') {
        ctx.fillStyle =
          prop.asset === 'guildHall'
            ? '#c93848'
            : prop.asset === 'mansion'
              ? '#5a4361'
              : '#7d5a3b';
        ctx.fillRect(prop.x * sx - (interactive ? 7 : 2.5), prop.y * sy - (interactive ? 5 : 2), interactive ? 14 : 5, interactive ? 10 : 4);
      }
    }

    if (interactive) {
      ctx.font = '700 10px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      const labels = [
        { t: 'Guild Citadel', x: 2800, y: 1020, c: '#ffe8b8' },
        { t: 'Arcane Observatory', x: 1580, y: 1020, c: '#8fe6ff' },
        { t: 'Grand Arena', x: 4020, y: 1020, c: '#ffadb8' },
        { t: 'Blue Tree', x: 2800, y: 1500, c: '#8fd5ff' },
        { t: 'Crimson Tree', x: 2300, y: 2630, c: '#ff9fae' },
        { t: 'Emerald Tree', x: 3300, y: 2630, c: '#9effb0' },
        { t: 'Mob Zone (South)', x: 2800, y: 3900, c: '#ffadb8' },
        { t: 'Mob Zone (West)', x: 540, y: 2150, c: '#ffadb8' },
        { t: 'Mob Zone (East)', x: 5060, y: 2150, c: '#9effb0' },
        { t: 'Mob Zone (North)', x: 2800, y: 440, c: '#8fd5ff' },
      ];
      for (const l of labels) {
        ctx.strokeStyle = 'rgba(18, 12, 24, 0.9)';
        ctx.lineWidth = 3;
        ctx.strokeText(l.t, l.x * sx, l.y * sy);
        ctx.fillStyle = l.c;
        ctx.fillText(l.t, l.x * sx, l.y * sy);
      }
    }

    // Player Marker
    const px = playerX * sx;
    const py = playerY * sy;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1d1222';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, interactive ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    ctx.arc(px, py, interactive ? 3 : 2, 0, Math.PI * 2);
    ctx.fill();
  }, [world, playerX, playerY, w, h, interactive]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (interactive && onWarp && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      onWarp(
        ((e.clientX - rect.left) / rect.width) * WORLD_WIDTH,
        ((e.clientY - rect.top) / rect.height) * WORLD_HEIGHT
      );
      return;
    }
    onExpand?.();
  };

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      onClick={handleClick}
      style={{ width: w, height: h }}
      title={interactive ? 'Click anywhere to teleport' : 'Open World Map'}
      className={`block cursor-pointer rounded-lg ${interactive ? 'max-h-[60vh] w-full max-w-[680px]' : ''}`}
    />
  );
};
