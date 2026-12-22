import React, { useEffect, useRef } from 'react';
import {
  CLASS_INFO,
  CharacterData,
  Direction,
  GameSettings,
  SPAWN_POINT,
  TOWN_CENTER,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../game/types';
import {
  TOWN_ASSET_PATHS,
  drawModularCharacter,
  getCachedImage,
  preloadCharacterSprites,
  preloadTownAssets,
} from '../game/spriteEngine';
import { ColliderBox, WorldLayout, getDistrictName } from '../game/worldMap';
import { gameAudio } from '../game/audio';

export interface PlayerRuntimeState {
  x: number;
  y: number;
  dir: Direction;
  moving: boolean;
  meditating: boolean;
  hp: number;
  mp: number;
  energy: number;
}

export interface GameCanvasHandle {
  triggerAttack: () => void;
  triggerBlink: () => void;
  toggleMeditate: () => void;
  triggerRecall: () => void;
  teleportTo: (x: number, y: number) => void;
}

interface GameCanvasProps {
  character: CharacterData;
  world: WorldLayout;
  settings: GameSettings;
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  playerStateRef: React.MutableRefObject<PlayerRuntimeState>;
  onDistrictChange: (district: string) => void;
  onZoomChange: (zoom: number) => void;
  onFpsPingUpdate: (fps: number, ping: number) => void;
  onPlayerTick: (patch: {
    hp: number;
    mp: number;
    energy: number;
    x: number;
    y: number;
    dir: Direction;
    meditating: boolean;
  }) => void;
  onAssetsReady: (progress: number) => void;
  apiRef: React.MutableRefObject<GameCanvasHandle | null>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'mote' | 'smoke' | 'dust' | 'slash' | 'bolt' | 'ring' | 'ember';
  angle?: number;
}

// Painterly twilight-moss & dark volcanic slate ground for Outer Hunting Grounds (Mob Zones)
function buildWildGroundTile(): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 160;
  tile.height = 160;
  const g = tile.getContext('2d')!;

  g.fillStyle = '#2d283b';
  g.fillRect(0, 0, 160, 160);

  let s = 44191;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Rich volcanic stone & dark twilight moss patches
  const colors = ['#352e44', '#262938', '#31393a', '#3b3248', '#232030'];
  for (let i = 0; i < 85; i++) {
    g.fillStyle = colors[Math.floor(rand() * colors.length)];
    const px = Math.floor(rand() * 40) * 4;
    const py = Math.floor(rand() * 40) * 4;
    const pw = (2 + Math.floor(rand() * 4)) * 4;
    const ph = (1 + Math.floor(rand() * 3)) * 4;
    g.fillRect(px, py, pw, ph);
  }
  // Faint cracked slate veins
  g.strokeStyle = 'rgba(20, 14, 28, 0.55)';
  g.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const sx = rand() * 140;
    const sy = rand() * 140;
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + (rand() - 0.5) * 34, sy + (rand() - 0.5) * 26);
    g.stroke();
  }
  // Subtle moss tufts & cool moonlight specks
  for (let i = 0; i < 28; i++) {
    g.fillStyle = rand() > 0.45 ? '#3d564a' : '#584d6e';
    const px = Math.floor(rand() * 156);
    const py = Math.floor(rand() * 156);
    g.fillRect(px, py, 3, 2);
  }
  return tile;
}

// Painterly dusty-mauve cracked carved flagstone courtyard tile matching Mystical Fortress Town!
function buildFlagstoneTile(): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 160;
  tile.height = 160;
  const g = tile.getContext('2d')!;

  // Dark plum mortar base (#4d314e)
  g.fillStyle = '#472f49';
  g.fillRect(0, 0, 160, 160);

  const rowH = 32;
  const stoneShades = ['#8e6a87', '#84617d', '#987590', '#7c5a77', '#9f7c95'];
  let s = 88217;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let r = 0; r < 5; r++) {
    const y = r * rowH;
    const offset = r % 2 === 0 ? 0 : -20;
    let x = offset;
    while (x < 160) {
      const w = 40 + (rand() > 0.65 ? 20 : 0);
      const fill = stoneShades[Math.floor(rand() * stoneShades.length)];
      // Main slab body
      g.fillStyle = fill;
      g.fillRect(x + 2, y + 2, w - 4, rowH - 4);
      // Warm dusk top bevel highlight
      g.fillStyle = 'rgba(216, 184, 210, 0.34)';
      g.fillRect(x + 3, y + 3, w - 6, 4);
      g.fillRect(x + 3, y + 3, 3, rowH - 6);
      // Cool bottom-right bevel shadow
      g.fillStyle = 'rgba(54, 30, 56, 0.36)';
      g.fillRect(x + 3, y + rowH - 6, w - 6, 3);
      // Occasional subtle crack line
      if (rand() > 0.55) {
        g.strokeStyle = 'rgba(62, 34, 62, 0.48)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x + 8 + rand() * (w - 16), y + 5);
        g.lineTo(x + 8 + rand() * (w - 16), y + rowH - 6);
        g.stroke();
      }
      // Faint rosy dust highlight speck
      if (rand() > 0.6) {
        g.fillStyle = 'rgba(220, 178, 200, 0.28)';
        g.fillRect(x + 10 + Math.floor(rand() * 14), y + 12 + Math.floor(rand() * 8), 6, 3);
      }
      x += w;
    }
  }
  return tile;
}

function collidesAt(x: number, y: number, colliders: ColliderBox[]): boolean {
  const rx = 18;
  const ry = 10;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (x + rx > c.x && x - rx < c.x + c.w && y + ry > c.y && y - ry < c.y + c.h) {
      return true;
    }
  }
  return false;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  character,
  world,
  settings,
  joystickRef,
  playerStateRef,
  onDistrictChange,
  onZoomChange,
  onFpsPingUpdate,
  onPlayerTick,
  onAssetsReady,
  apiRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  const charRef = useRef(character);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    charRef.current = character;
  }, [character]);

  useEffect(() => {
    let active = true;
    preloadCharacterSprites();
    preloadTownAssets((done, total) => {
      if (active) onAssetsReady(Math.round((done / total) * 100));
    });
    return () => {
      active = false;
    };
  }, [onAssetsReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const wildTile = buildWildGroundTile();
    const wildPattern = ctx.createPattern(wildTile, 'repeat');
    const flagstoneTile = buildFlagstoneTile();
    const flagstonePattern = ctx.createPattern(flagstoneTile, 'repeat');

    const cam = {
      x: playerStateRef.current.x,
      y: playerStateRef.current.y - 24,
      zoom: settingsRef.current.display.cameraZoom,
      shake: 0,
    };

    const keys = new Set<string>();
    const particles: Particle[] = [];
    let moveTarget: { x: number; y: number; pulse: number } | null = null;
    let attackCooldown = 0;
    let attackAnim = 0;
    let blinkCooldown = 0;
    let recallEffect = 0;
    let dustTimer = 0;
    let walkCycle = 0;
    let lastWalkStep = -1;
    let hudSyncTimer = 0;
    let fpsTimer = 0;
    let frameCount = 0;
    let lastDistrict = '';
    let lastFrameTime = performance.now();
    let animTime = 0;
    let dayClock = 0;
    let lastPinchDist: number | null = null;

    const spawnBiomeMote = () => {
      const fx = world.fountain.x;
      const fy = world.fountain.y;
      const zones = [
        { x: world.treeTriangle.blue.x, y: world.treeTriangle.blue.y - 160, color: '#78d2ff', r: 240 },
        { x: world.treeTriangle.crimson.x, y: world.treeTriangle.crimson.y - 150, color: '#ff5275', r: 240 },
        { x: world.treeTriangle.emerald.x, y: world.treeTriangle.emerald.y - 140, color: '#82f57c', r: 240 },
        { x: fx, y: fy - 70, color: '#8be8ff', r: 95 },
        { x: 1580, y: 1120, color: '#78d8ff', r: 120 },
      ];
      const z = zones[Math.floor(Math.random() * zones.length)];
      particles.push({
        x: z.x + (Math.random() - 0.5) * z.r * 1.8,
        y: z.y + (Math.random() - 0.5) * z.r * 1.2,
        vx: (Math.random() - 0.5) * 20,
        vy: -16 - Math.random() * 20,
        size: 2.5 + Math.random() * 2.5,
        alpha: 0.85,
        life: 0,
        maxLife: 2.6 + Math.random() * 2.2,
        color: z.color,
        kind: 'mote',
      });
    };
    for (let i = 0; i < 48; i++) spawnBiomeMote();

    const triggerAttack = () => {
      if (attackCooldown > 0) return;
      const ps = playerStateRef.current;
      ps.meditating = false;
      const cls = charRef.current.charClass;
      attackCooldown = cls === 'archer' ? 0.34 : cls === 'mage' ? 0.44 : 0.4;
      attackAnim = 0.28;
      gameAudio.playAttack(cls);

      if (settingsRef.current.display.screenShake) {
        cam.shake = cls === 'warrior' ? 6 : 3;
      }

      const dirVec =
        ps.dir === 'left'
          ? { x: -1, y: 0 }
          : ps.dir === 'right'
            ? { x: 1, y: 0 }
            : ps.dir === 'back'
              ? { x: 0, y: -1 }
              : { x: 0, y: 1 };

      if (cls === 'warrior') {
        particles.push({
          x: ps.x + dirVec.x * 36,
          y: ps.y - 34 + dirVec.y * 28,
          vx: dirVec.x * 26,
          vy: dirVec.y * 26,
          size: 46,
          alpha: 0.95,
          life: 0,
          maxLife: 0.22,
          color: '#ff4858',
          kind: 'slash',
          angle: Math.atan2(dirVec.y, dirVec.x),
        });
      } else if (cls === 'mage') {
        particles.push({
          x: ps.x + dirVec.x * 26,
          y: ps.y - 38 + dirVec.y * 22,
          vx: dirVec.x * 420,
          vy: dirVec.y * 420,
          size: 11,
          alpha: 1,
          life: 0,
          maxLife: 0.72,
          color: '#5ecbff',
          kind: 'bolt',
        });
      } else {
        particles.push({
          x: ps.x + dirVec.x * 28,
          y: ps.y - 34 + dirVec.y * 22,
          vx: dirVec.x * 580,
          vy: dirVec.y * 580,
          size: 14,
          alpha: 1,
          life: 0,
          maxLife: 0.56,
          color: '#9cff8f',
          kind: 'bolt',
          angle: Math.atan2(dirVec.y, dirVec.x),
        });
      }
    };

    const triggerBlink = () => {
      if (blinkCooldown > 0) return;
      const ps = playerStateRef.current;
      ps.meditating = false;
      blinkCooldown = 1.4;
      gameAudio.playBlink();
      const dirVec =
        ps.dir === 'left'
          ? { x: -1, y: 0 }
          : ps.dir === 'right'
            ? { x: 1, y: 0 }
            : ps.dir === 'back'
              ? { x: 0, y: -1 }
              : { x: 0, y: 1 };

      particles.push({
        x: ps.x,
        y: ps.y - 20,
        vx: 0,
        vy: 0,
        size: 32,
        alpha: 0.9,
        life: 0,
        maxLife: 0.35,
        color: '#ffe078',
        kind: 'ring',
      });

      const stepDist = 152;
      const steps = 12;
      for (let i = 0; i < steps; i++) {
        const nx = Math.max(80, Math.min(WORLD_WIDTH - 80, ps.x + (dirVec.x * stepDist) / steps));
        const ny = Math.max(120, Math.min(WORLD_HEIGHT - 80, ps.y + (dirVec.y * stepDist) / steps));
        if (!collidesAt(nx, ny, world.colliders)) {
          ps.x = nx;
          ps.y = ny;
        } else {
          break;
        }
      }
      ps.energy = Math.max(0, ps.energy - 18);
      if (settingsRef.current.display.screenShake) cam.shake = 4;

      particles.push({
        x: ps.x,
        y: ps.y - 20,
        vx: 0,
        vy: 0,
        size: 40,
        alpha: 0.95,
        life: 0,
        maxLife: 0.35,
        color: '#7ef3ff',
        kind: 'ring',
      });
    };

    const toggleMeditate = () => {
      const ps = playerStateRef.current;
      ps.meditating = !ps.meditating;
      if (ps.meditating) moveTarget = null;
      gameAudio.playChime();
    };

    const triggerRecall = () => {
      const ps = playerStateRef.current;
      ps.meditating = false;
      moveTarget = null;
      ps.x = SPAWN_POINT.x;
      ps.y = SPAWN_POINT.y;
      ps.dir = 'front';
      recallEffect = 1.0;
      gameAudio.playChime();
      particles.push({
        x: ps.x,
        y: ps.y - 12,
        vx: 0,
        vy: 0,
        size: 64,
        alpha: 1,
        life: 0,
        maxLife: 0.65,
        color: '#7de6ff',
        kind: 'ring',
      });
    };

    const teleportTo = (x: number, y: number) => {
      const ps = playerStateRef.current;
      ps.meditating = false;
      moveTarget = null;
      ps.x = Math.max(120, Math.min(WORLD_WIDTH - 120, x));
      ps.y = Math.max(160, Math.min(WORLD_HEIGHT - 120, y));
      recallEffect = 0.7;
      gameAudio.playChime();
    };

    apiRef.current = { triggerAttack, triggerBlink, toggleMeditate, triggerRecall, teleportTo };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      keys.add(k);
      if (k === ' ' || k === 'j') {
        e.preventDefault();
        triggerAttack();
      } else if (k === 'shift') triggerBlink();
      else if (k === 'm') toggleMeditate();
      else if (k === 'r') triggerRecall();
      else if (k === '=' || k === '+' || k === ']') {
        onZoomChange(Math.min(2.2, +(settingsRef.current.display.cameraZoom + 0.14).toFixed(2)));
      } else if (k === '-' || k === '_' || k === '[') {
        onZoomChange(Math.max(0.32, +(settingsRef.current.display.cameraZoom - 0.14).toFixed(2)));
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());

    const onWheel = (e: WheelEvent) => {
      if (!settingsRef.current.controls.wheelZoom) return;
      e.preventDefault();
      const speedFactor = settingsRef.current.controls.zoomSpeed / 100;
      const delta = -Math.sign(e.deltaY) * 0.1 * speedFactor;
      const next = Math.max(0.32, Math.min(2.2, +(settingsRef.current.display.cameraZoom + delta).toFixed(2)));
      onZoomChange(next);
    };

    const screenToWorld = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: cam.x + (clientX - rect.left - rect.width / 2) / cam.zoom,
        y: cam.y + (clientY - rect.top - rect.height / 2) / cam.zoom,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      gameAudio.unlock();
      const wp = screenToWorld(e.clientX, e.clientY);
      moveTarget = {
        x: Math.max(90, Math.min(WORLD_WIDTH - 90, wp.x)),
        y: Math.max(140, Math.min(WORLD_HEIGHT - 90, wp.y)),
        pulse: 0,
      };
      playerStateRef.current.meditating = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (lastPinchDist !== null) {
          const delta = (dist - lastPinchDist) * 0.004 * (settingsRef.current.controls.zoomSpeed / 100);
          onZoomChange(Math.max(0.32, Math.min(2.2, +(settingsRef.current.display.cameraZoom + delta).toFixed(2))));
        }
        lastPinchDist = dist;
      }
    };
    const onTouchEnd = () => {
      lastPinchDist = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);

    // ---- RENDER HELPERS FOR MYSTIC FORTRESS CITADEL ----
    const drawCliffWallStrip = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      striationSeed = 1
    ) => {
      // Deep vertical volcanic cliff face with striated twilight rock layers
      const grad = c.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, '#5a4162');
      grad.addColorStop(0.28, '#3f2c4a');
      grad.addColorStop(0.75, '#291c34');
      grad.addColorStop(1, '#1a1224');
      c.fillStyle = grad;
      c.fillRect(x, y, w, h);

      // Top parapet rim bevel
      c.fillStyle = '#8b6a8d';
      c.fillRect(x, y, w, 7);
      c.fillStyle = '#2d1c33';
      c.fillRect(x, y + 7, w, 3);

      // Vertical jagged stone pillars / cliff striations
      let seed = striationSeed * 997;
      for (let sx = x; sx < x + w; sx += 28) {
        seed = (seed * 16807) % 2147483647;
        const jw = 10 + (seed % 14);
        const shade = seed % 2 === 0 ? 'rgba(130, 96, 138, 0.24)' : 'rgba(18, 10, 26, 0.34)';
        c.fillStyle = shade;
        c.fillRect(sx, y + 10, jw, h - 10);
      }
    };

    const drawCrenellations = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      gapStart?: number,
      gapEnd?: number
    ) => {
      for (let bx = x; bx < x + w - 18; bx += 38) {
        if (gapStart !== undefined && gapEnd !== undefined && bx + 28 > gapStart && bx < gapEnd) continue;
        c.fillStyle = '#312138';
        c.fillRect(bx, y - 16, 26, 22);
        c.fillStyle = '#735678';
        c.fillRect(bx + 2, y - 14, 22, 16);
        c.fillStyle = '#a989ab';
        c.fillRect(bx + 2, y - 14, 22, 4);
      }
    };

    const drawStaircase = (c: CanvasRenderingContext2D, st: WorldLayout['stairs'][number]) => {
      c.save();
      c.fillStyle = '#3c2944';
      c.fillRect(st.x, st.y, st.w, st.h);

      if (st.orientation === 'ns') {
        const steps = Math.max(5, Math.floor(st.h / 13));
        const sh = st.h / steps;
        for (let i = 0; i < steps; i++) {
          const sy = st.y + i * sh;
          c.fillStyle = i % 2 === 0 ? '#9e8199' : '#8d6f89';
          c.fillRect(st.x + 12, sy, st.w - 24, sh - 2);
          c.fillStyle = 'rgba(235, 210, 228, 0.34)';
          c.fillRect(st.x + 12, sy, st.w - 24, 3);
        }
        // Carved side balustrades
        c.fillStyle = '#6c5073';
        c.fillRect(st.x, st.y - 4, 14, st.h + 8);
        c.fillRect(st.x + st.w - 14, st.y - 4, 14, st.h + 8);
        c.fillStyle = '#b497b5';
        c.fillRect(st.x + 2, st.y - 2, 10, 4);
        c.fillRect(st.x + st.w - 12, st.y - 2, 10, 4);
      } else {
        const steps = Math.max(5, Math.floor(st.w / 14));
        const sw = st.w / steps;
        for (let i = 0; i < steps; i++) {
          const sx = st.x + i * sw;
          c.fillStyle = i % 2 === 0 ? '#9e8199' : '#8d6f89';
          c.fillRect(sx, st.y + 12, sw - 2, st.h - 24);
          c.fillStyle = 'rgba(235, 210, 228, 0.3)';
          c.fillRect(sx, st.y + 12, 3, st.h - 24);
        }
        c.fillStyle = '#6c5073';
        c.fillRect(st.x - 4, st.y, st.w + 8, 14);
        c.fillRect(st.x - 4, st.y + st.h - 14, st.w + 8, 14);
      }
      c.restore();
    };

    const drawWaterfall = (c: CanvasRenderingContext2D, wf: WorldLayout['waterfalls'][number], t: number) => {
      c.save();
      const grad = c.createLinearGradient(wf.x, wf.y, wf.x, wf.y + wf.h);
      grad.addColorStop(0, '#4bc6ff');
      grad.addColorStop(0.5, '#2b86e8');
      grad.addColorStop(1, 'rgba(130, 220, 255, 0.45)');
      c.fillStyle = grad;
      c.fillRect(wf.x, wf.y, wf.w, wf.h);

      // Animated falling streaks
      c.fillStyle = 'rgba(220, 248, 255, 0.65)';
      for (let i = 0; i < 6; i++) {
        const sx = wf.x + 6 + (i / 6) * (wf.w - 14);
        const sy = wf.y + ((t * 140 + i * 48) % wf.h);
        const sh = Math.min(34, wf.y + wf.h - sy);
        c.fillRect(sx, sy, 4, sh);
      }

      // Billowing mist splash cloud at base
      const pulse = 0.85 + Math.sin(t * 3.5 + wf.x) * 0.15;
      const mg = c.createRadialGradient(
        wf.x + wf.w / 2,
        wf.y + wf.h,
        6,
        wf.x + wf.w / 2,
        wf.y + wf.h,
        wf.w * 1.1 * pulse
      );
      mg.addColorStop(0, 'rgba(205, 242, 255, 0.85)');
      mg.addColorStop(0.5, 'rgba(145, 200, 255, 0.35)');
      mg.addColorStop(1, 'rgba(120, 160, 255, 0)');
      c.fillStyle = mg;
      c.beginPath();
      c.ellipse(wf.x + wf.w / 2, wf.y + wf.h, wf.w * 1.1 * pulse, 36 * pulse, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };

    const drawCustomLandmark = (
      c: CanvasRenderingContext2D,
      lm: WorldLayout['customLandmarks'][number],
      t: number
    ) => {
      c.save();
      if (lm.kind === 'astrolabe') {
        // Elevated Arcane Observatory Mana Basin + rotating glowing celestial rings!
        const r = 74;
        // Stone basin rim
        c.fillStyle = '#33223b';
        c.beginPath();
        c.ellipse(lm.x, lm.y + 8, r + 10, (r + 10) * 0.56, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#7c6288';
        c.beginPath();
        c.ellipse(lm.x, lm.y, r + 4, (r + 4) * 0.55, 0, 0, Math.PI * 2);
        c.fill();
        // Glowing blue water pool
        const wg = c.createRadialGradient(lm.x, lm.y, 10, lm.x, lm.y, r);
        wg.addColorStop(0, '#9bf0ff');
        wg.addColorStop(0.6, '#2b88f2');
        wg.addColorStop(1, '#123d8a');
        c.fillStyle = wg;
        c.beginPath();
        c.ellipse(lm.x, lm.y - 2, r - 8, (r - 8) * 0.5, 0, 0, Math.PI * 2);
        c.fill();

        // Floating rotating astrolabe armillary rings!
        const cyOrb = lm.y - 78 + Math.sin(t * 2.2) * 5;
        c.strokeStyle = '#80dcff';
        c.shadowColor = '#43a8ff';
        c.shadowBlur = 16;
        c.lineWidth = 4;
        c.save();
        c.translate(lm.x, cyOrb);
        c.rotate(t * 0.7);
        c.beginPath();
        c.ellipse(0, 0, 48, 16, 0, 0, Math.PI * 2);
        c.stroke();
        c.rotate(Math.PI / 3);
        c.beginPath();
        c.ellipse(0, 0, 48, 18, 0, 0, Math.PI * 2);
        c.stroke();
        c.rotate(Math.PI / 3);
        c.beginPath();
        c.ellipse(0, 0, 44, 44, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();

        // Core star orb
        c.fillStyle = '#e8fbff';
        c.beginPath();
        c.arc(lm.x, cyOrb, 11, 0, Math.PI * 2);
        c.fill();
      } else if (lm.kind === 'crop_patch') {
        // Neat tilled farmland beds echoing the reference SE terrace!
        const w = lm.w ?? 220;
        const h = lm.h ?? 160;
        c.fillStyle = '#472f22';
        c.fillRect(lm.x - w / 2, lm.y - h / 2, w, h);
        c.strokeStyle = '#73503c';
        c.lineWidth = 4;
        c.strokeRect(lm.x - w / 2, lm.y - h / 2, w, h);
        // 4 crop plot beds
        for (let r = 0; r < 2; r++) {
          for (let col = 0; col < 2; col++) {
            const bx = lm.x - w / 2 + 12 + col * (w / 2 - 8);
            const by = lm.y - h / 2 + 12 + r * (h / 2 - 8);
            const bw = w / 2 - 20;
            const bh = h / 2 - 20;
            c.fillStyle = '#332018';
            c.fillRect(bx, by, bw, bh);
            for (let row = 0; row < 4; row++) {
              const ry = by + 9 + row * ((bh - 14) / 3);
              c.fillStyle = (r + col) % 2 === 0 ? '#6bc254' : '#e0ba4f';
              for (let px = bx + 8; px < bx + bw - 8; px += 14) {
                c.beginPath();
                c.arc(px, ry, 5, 0, Math.PI * 2);
                c.fill();
              }
            }
          }
        }
      } else if (lm.kind === 'windmill') {
        // Wooden medieval windmill with smoothly rotating cloth sails!
        c.fillStyle = 'rgba(20, 12, 26, 0.35)';
        c.beginPath();
        c.ellipse(lm.x, lm.y, 44, 15, 0, 0, Math.PI * 2);
        c.fill();
        // Stone base + timber tower
        c.fillStyle = '#5c4b59';
        c.beginPath();
        c.moveTo(lm.x - 32, lm.y);
        c.lineTo(lm.x - 22, lm.y - 98);
        c.lineTo(lm.x + 22, lm.y - 98);
        c.lineTo(lm.x + 32, lm.y);
        c.closePath();
        c.fill();
        c.fillStyle = '#8b5734';
        c.fillRect(lm.x - 16, lm.y - 90, 32, 74);
        // Conical roof
        c.fillStyle = '#8f2d38';
        c.beginPath();
        c.moveTo(lm.x - 30, lm.y - 96);
        c.lineTo(lm.x, lm.y - 134);
        c.lineTo(lm.x + 30, lm.y - 96);
        c.closePath();
        c.fill();
        // Rotating sails!
        c.save();
        c.translate(lm.x, lm.y - 98);
        c.rotate(t * 0.9);
        for (let i = 0; i < 4; i++) {
          c.rotate(Math.PI / 2);
          c.fillStyle = '#4f3320';
          c.fillRect(-3, -64, 6, 64);
          c.fillStyle = '#e8d7b3';
          c.fillRect(3, -58, 16, 46);
          c.strokeStyle = '#6d4b2d';
          c.lineWidth = 1.5;
          c.strokeRect(3, -58, 16, 46);
        }
        c.fillStyle = '#d4a64a';
        c.beginPath();
        c.arc(0, 0, 7, 0, Math.PI * 2);
        c.fill();
        c.restore();
      } else if (lm.kind === 'gatehouse') {
        // Grand Fortified South Gatehouse flanking the open bridge to Hunting Grounds!
        const gap = 112;
        for (const side of [-1, 1]) {
          const tx = lm.x + side * (gap + 52);
          // Shadow
          c.fillStyle = 'rgba(18, 10, 26, 0.45)';
          c.beginPath();
          c.ellipse(tx, lm.y + 8, 56, 20, 0, 0, Math.PI * 2);
          c.fill();
          // Tower masonry
          c.fillStyle = '#33223b';
          c.fillRect(tx - 46, lm.y - 118, 92, 122);
          c.fillStyle = '#5c4466';
          c.fillRect(tx - 42, lm.y - 114, 84, 114);
          // Crenellations
          drawCrenellations(c, tx - 44, lm.y - 114, 88);
          // Crimson banner draped on tower face
          c.fillStyle = '#b5283d';
          c.fillRect(tx - 16, lm.y - 84, 32, 54);
          c.beginPath();
          c.moveTo(tx - 16, lm.y - 30);
          c.lineTo(tx, lm.y - 16);
          c.lineTo(tx + 16, lm.y - 30);
          c.fill();
          c.strokeStyle = '#f2c762';
          c.lineWidth = 2;
          c.strokeRect(tx - 12, lm.y - 80, 24, 44);
          // Glowing torch slot
          c.fillStyle = '#ff9a3d';
          c.fillRect(tx - 4, lm.y - 102, 8, 12);
        }
        // Overhead high stone archway lintel (purely visual so players pass straight under!)
        c.fillStyle = '#473352';
        c.fillRect(lm.x - gap - 10, lm.y - 116, (gap + 10) * 2, 22);
        c.fillStyle = '#8b6d90';
        c.fillRect(lm.x - gap - 10, lm.y - 116, (gap + 10) * 2, 5);
        // Crest gem
        c.fillStyle = '#5edcff';
        c.beginPath();
        c.arc(lm.x, lm.y - 105, 7, 0, Math.PI * 2);
        c.fill();
      } else if (lm.kind === 'watchtower') {
        c.fillStyle = 'rgba(18, 10, 26, 0.42)';
        c.beginPath();
        c.ellipse(lm.x, lm.y + 4, 46, 16, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#3c2944';
        c.fillRect(lm.x - 36, lm.y - 130, 72, 134);
        c.fillStyle = '#62486c';
        c.fillRect(lm.x - 30, lm.y - 126, 60, 126);
        drawCrenellations(c, lm.x - 34, lm.y - 126, 68);
        // Glowing blue beacon spire
        const glow = c.createRadialGradient(lm.x, lm.y - 150, 4, lm.x, lm.y - 150, 42);
        glow.addColorStop(0, 'rgba(92, 212, 255, 0.85)');
        glow.addColorStop(1, 'rgba(92, 212, 255, 0)');
        c.fillStyle = glow;
        c.beginPath();
        c.arc(lm.x, lm.y - 150, 42, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#6ee2ff';
        c.beginPath();
        c.moveTo(lm.x, lm.y - 168);
        c.lineTo(lm.x + 12, lm.y - 144);
        c.lineTo(lm.x, lm.y - 128);
        c.lineTo(lm.x - 12, lm.y - 144);
        c.closePath();
        c.fill();
      } else if (lm.kind === 'lantern') {
        const flicker = 0.86 + Math.sin(t * 7 + lm.x * 0.1) * 0.14;
        const col = lm.color === 'crimson' ? '255, 78, 92' : '255, 168, 72';
        // Warm bounce light pool across the flagstones!
        const pool = c.createRadialGradient(lm.x, lm.y - 6, 4, lm.x, lm.y - 6, 95 * flicker);
        pool.addColorStop(0, `rgba(${col}, 0.32)`);
        pool.addColorStop(1, `rgba(${col}, 0)`);
        c.fillStyle = pool;
        c.beginPath();
        c.ellipse(lm.x, lm.y - 4, 95 * flicker, 58 * flicker, 0, 0, Math.PI * 2);
        c.fill();

        // Ornate iron streetlamp post
        c.fillStyle = '#24192a';
        c.fillRect(lm.x - 5, lm.y - 58, 10, 58);
        c.fillRect(lm.x - 18, lm.y - 54, 36, 5);
        c.fillRect(lm.x - 12, lm.y - 6, 24, 6);
        // Hanging twin lantern globes
        c.fillStyle = `rgba(${col}, 0.96)`;
        c.shadowColor = `rgba(${col}, 0.9)`;
        c.shadowBlur = 12;
        c.fillRect(lm.x - 18, lm.y - 48, 8, 10);
        c.fillRect(lm.x + 10, lm.y - 48, 8, 10);
      } else if (lm.kind === 'banner') {
        const sway = Math.sin(t * 3 + lm.x * 0.05) * 4;
        const bCol = lm.color === 'blue' ? '#2c78cf' : '#be283e';
        c.fillStyle = '#2a1d30';
        c.fillRect(lm.x - 3, lm.y - 78, 6, 78);
        c.fillRect(lm.x - 16, lm.y - 72, 32, 4);
        c.fillStyle = bCol;
        c.beginPath();
        c.moveTo(lm.x - 13, lm.y - 68);
        c.lineTo(lm.x + 13, lm.y - 68);
        c.lineTo(lm.x + 13 + sway, lm.y - 26);
        c.lineTo(lm.x + sway, lm.y - 14);
        c.lineTo(lm.x - 13 + sway, lm.y - 26);
        c.closePath();
        c.fill();
        c.fillStyle = '#f2cc6a';
        c.fillRect(lm.x - 3 + sway * 0.3, lm.y - 56, 6, 16);
      } else if (lm.kind === 'brazier') {
        const flick = 0.8 + Math.sin(t * 11 + lm.x) * 0.2;
        const fg = c.createRadialGradient(lm.x, lm.y - 34, 4, lm.x, lm.y - 34, 72 * flick);
        fg.addColorStop(0, 'rgba(255, 148, 48, 0.55)');
        fg.addColorStop(1, 'rgba(255, 100, 30, 0)');
        c.fillStyle = fg;
        c.beginPath();
        c.arc(lm.x, lm.y - 34, 72 * flick, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#3b2b42';
        c.fillRect(lm.x - 14, lm.y - 28, 28, 28);
        c.fillStyle = '#6a5272';
        c.fillRect(lm.x - 18, lm.y - 32, 36, 8);
        c.fillStyle = '#ff6a26';
        c.beginPath();
        c.moveTo(lm.x - 11, lm.y - 32);
        c.lineTo(lm.x, lm.y - 54 * flick);
        c.lineTo(lm.x + 11, lm.y - 32);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffe678';
        c.beginPath();
        c.moveTo(lm.x - 5, lm.y - 32);
        c.lineTo(lm.x, lm.y - 45 * flick);
        c.lineTo(lm.x + 5, lm.y - 32);
        c.closePath();
        c.fill();
      }
      c.restore();
    };

    const drawLoop = (now: number) => {
      raf = requestAnimationFrame(drawLoop);
      const fpsLimit = settingsRef.current.display.fpsLimit;
      const elapsedMs = now - lastFrameTime;
      if (fpsLimit > 0 && elapsedMs < 1000 / fpsLimit - 1.5) return;

      const dt = Math.min(0.05, elapsedMs / 1000);
      lastFrameTime = now;
      animTime += dt;
      dayClock += dt * 0.08;

      frameCount++;
      fpsTimer += dt;
      if (fpsTimer >= 0.6) {
        onFpsPingUpdate(Math.round(frameCount / fpsTimer), 24 + Math.round(Math.sin(animTime * 1.7) * 6));
        fpsTimer = 0;
        frameCount = 0;
      }

      if (attackCooldown > 0) attackCooldown -= dt;
      if (attackAnim > 0) attackAnim -= dt;
      if (blinkCooldown > 0) blinkCooldown -= dt;
      if (recallEffect > 0) recallEffect = Math.max(0, recallEffect - dt * 1.4);
      if (cam.shake > 0) cam.shake = Math.max(0, cam.shake - dt * 24);

      const ps = playerStateRef.current;
      const charInfo = charRef.current;
      const moveSpeed = CLASS_INFO[charInfo.charClass].speed;

      let vx = 0;
      let vy = 0;
      const scheme = settingsRef.current.controls.moveScheme;
      const useWasd = scheme === 'wasd' || scheme === 'both';
      const useArrows = scheme === 'arrows' || scheme === 'both';

      if ((useWasd && keys.has('w')) || (useArrows && keys.has('arrowup'))) vy -= 1;
      if ((useWasd && keys.has('s')) || (useArrows && keys.has('arrowdown'))) vy += 1;
      if ((useWasd && keys.has('a')) || (useArrows && keys.has('arrowleft'))) vx -= 1;
      if ((useWasd && keys.has('d')) || (useArrows && keys.has('arrowright'))) vx += 1;

      if (Math.abs(joystickRef.current.x) > 0.1 || Math.abs(joystickRef.current.y) > 0.1) {
        vx = joystickRef.current.x;
        vy = joystickRef.current.y;
        moveTarget = null;
      } else if (vx !== 0 || vy !== 0) {
        moveTarget = null;
      } else if (moveTarget) {
        const dx = moveTarget.x - ps.x;
        const dy = moveTarget.y - ps.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          vx = dx / dist;
          vy = dy / dist;
          moveTarget.pulse += dt;
        } else moveTarget = null;
      }

      const len = Math.hypot(vx, vy);
      ps.moving = len > 0.08;
      if (ps.moving) {
        ps.meditating = false;
        const speedMult = Math.min(1, len);
        vx /= Math.max(1, len);
        vy /= Math.max(1, len);
        ps.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : vy < 0 ? 'back' : 'front';

        const nx = Math.max(70, Math.min(WORLD_WIDTH - 70, ps.x + vx * moveSpeed * speedMult * dt));
        const ny = Math.max(130, Math.min(WORLD_HEIGHT - 70, ps.y + vy * moveSpeed * speedMult * dt));
        if (!collidesAt(nx, ps.y, world.colliders)) ps.x = nx;
        if (!collidesAt(ps.x, ny, world.colliders)) ps.y = ny;

        // Smooth walk-cycle cadence synced to each class's slower walking speed
        const walkFps =
          charInfo.charClass === 'archer' ? 6.4 : charInfo.charClass === 'mage' ? 5.6 : 5.8;
        walkCycle = (walkCycle + dt * walkFps * Math.max(0.55, speedMult)) % 4;
        const curStep = Math.floor(walkCycle);

        // Sync soft footstep dust puffs to stride contact frames (0 and 2)
        dustTimer += dt;
        if ((curStep === 0 || curStep === 2) && curStep !== lastWalkStep && dustTimer > 0.14) {
          dustTimer = 0;
          lastWalkStep = curStep;
          particles.push({
            x: ps.x + (Math.random() - 0.5) * 12,
            y: ps.y - 2,
            vx: -vx * 14 + (Math.random() - 0.5) * 8,
            vy: -7 - Math.random() * 6,
            size: 2.5 + Math.random() * 2.5,
            alpha: 0.42,
            life: 0,
            maxLife: 0.44,
            color: '#c9a9c4',
            kind: 'dust',
          });
        }
      } else {
        walkCycle = 0;
        lastWalkStep = -1;
      }

      const regenMult = ps.meditating ? 4.5 : 0.7;
      ps.hp = Math.min(charInfo.maxHp, ps.hp + 6 * regenMult * dt);
      ps.mp = Math.min(charInfo.maxMp, ps.mp + 7 * regenMult * dt);
      ps.energy = Math.min(charInfo.maxEnergy, ps.energy + 10 * regenMult * dt);

      const distName = getDistrictName(ps.x, ps.y);
      if (distName !== lastDistrict) {
        lastDistrict = distName;
        onDistrictChange(distName);
      }

      hudSyncTimer += dt;
      if (hudSyncTimer > 0.25) {
        hudSyncTimer = 0;
        onPlayerTick({
          hp: Math.round(ps.hp),
          mp: Math.round(ps.mp),
          energy: Math.round(ps.energy),
          x: Math.round(ps.x),
          y: Math.round(ps.y),
          dir: ps.dir,
          meditating: ps.meditating,
        });
      }

      const fxLevel = settingsRef.current.display.othersEffects;
      if (fxLevel !== 'off') {
        const rate = fxLevel === 'full' ? 0.12 : 0.3;
        if (Math.random() < dt / rate && particles.length < (fxLevel === 'full' ? 160 : 75)) {
          spawnBiomeMote();
        }
        if (Math.random() < dt * 2.5) {
          for (const p of world.props) {
            if (p.hasSmoke && p.smokeOffset) {
              particles.push({
                x: p.x + p.smokeOffset.x + (Math.random() - 0.5) * 6,
                y: p.y + p.smokeOffset.y,
                vx: 10 + Math.random() * 10,
                vy: -24 - Math.random() * 14,
                size: 6 + Math.random() * 6,
                alpha: 0.4,
                life: 0,
                maxLife: 2.0,
                color: '#d8cfe0',
                kind: 'smoke',
              });
            }
          }
        }
      }

      const rect = canvas.getBoundingClientRect();
      const vw = rect.width;
      const vh = rect.height;
      const targetZoom = settingsRef.current.display.cameraZoom;
      cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 10);

      const targetCamX = ps.x;
      const targetCamY = ps.y - 26;
      if (settingsRef.current.display.centerCharacter) {
        cam.x = targetCamX;
        cam.y = targetCamY;
      } else {
        cam.x += (targetCamX - cam.x) * Math.min(1, dt * 5.2);
        cam.y += (targetCamY - cam.y) * Math.min(1, dt * 5.2);
      }

      const halfW = vw / (2 * cam.zoom);
      const halfH = vh / (2 * cam.zoom);
      if (halfW * 2 < WORLD_WIDTH) cam.x = Math.max(halfW - 40, Math.min(WORLD_WIDTH - halfW + 40, cam.x));
      else cam.x = TOWN_CENTER.x;
      if (halfH * 2 < WORLD_HEIGHT) cam.y = Math.max(halfH - 40, Math.min(WORLD_HEIGHT - halfH + 40, cam.y));
      else cam.y = TOWN_CENTER.y;

      const sx = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake * 2 : 0;
      const sy = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake * 2 : 0;

      // ==================== RENDER WORLD ====================
      ctx.save();
      ctx.fillStyle = '#1b1626';
      ctx.fillRect(0, 0, vw, vh);

      ctx.translate(vw / 2 + sx, vh / 2 + sy);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      // 1. OUTER HUNTING GROUNDS (dark volcanic moss & twilight slate terrain for future mobs!)
      ctx.fillStyle = wildPattern || '#2d283b';
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Subtle dashed perimeter marks showing the 4 wide-open Mob Zone clearings!
      for (const hz of world.huntingZones) {
        ctx.save();
        ctx.fillStyle = 'rgba(20, 14, 30, 0.24)';
        ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
        ctx.strokeStyle = `${hz.accent}44`;
        ctx.lineWidth = 4;
        ctx.setLineDash([18, 16]);
        ctx.strokeRect(hz.x + 8, hz.y + 8, hz.w - 16, hz.h - 16);
        ctx.setLineDash([]);
        ctx.font = '700 18px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = `${hz.accent}99`;
        ctx.fillText(hz.name, hz.x + hz.w / 2, hz.y + hz.h / 2);
        ctx.font = '600 13px "DM Sans", sans-serif';
        ctx.fillStyle = 'rgba(235, 224, 244, 0.5)';
        ctx.fillText('Open field reserved for future mobs', hz.x + hz.w / 2, hz.y + hz.h / 2 + 24);
        ctx.restore();
      }

      // 2. MASSIVE ELEVATED MYSTIC FORTRESS CITADEL CLIFFS & FLAGSTONE FLOOR!
      const cb = world.citadelBounds;
      // Swirling misty abyss glow along bottom & sides of the fortress cliffs!
      ctx.save();
      const mistGlow = ctx.createRadialGradient(
        TOWN_CENTER.x,
        TOWN_CENTER.y,
        cb.w * 0.34,
        TOWN_CENTER.x,
        TOWN_CENTER.y,
        cb.w * 0.68
      );
      mistGlow.addColorStop(0, 'rgba(130, 108, 162, 0.28)');
      mistGlow.addColorStop(0.7, 'rgba(104, 88, 148, 0.14)');
      mistGlow.addColorStop(1, 'rgba(28, 20, 42, 0)');
      ctx.fillStyle = mistGlow;
      ctx.fillRect(cb.x - 320, cb.y - 260, cb.w + 640, cb.h + 620);
      ctx.restore();

      // South thick volcanic cliff wall dropping down into the mist!
      drawCliffWallStrip(ctx, cb.x - 12, cb.y + cb.h - 8, cb.w + 24, 150, 7);
      // Citadel interior rich dusty-mauve cracked flagstones!
      ctx.fillStyle = flagstonePattern || '#8e6a87';
      ctx.fillRect(cb.x, cb.y, cb.w, cb.h);

      // Soft warm courtyard center vignette so the Tri-Tree Sanctuary pops dramatically!
      const courtGlow = ctx.createRadialGradient(
        TOWN_CENTER.x,
        TOWN_CENTER.y + 40,
        100,
        TOWN_CENTER.x,
        TOWN_CENTER.y + 40,
        1180
      );
      courtGlow.addColorStop(0, 'rgba(215, 178, 202, 0.26)');
      courtGlow.addColorStop(0.65, 'rgba(155, 118, 150, 0.08)');
      courtGlow.addColorStop(1, 'rgba(42, 24, 52, 0.38)');
      ctx.fillStyle = courtGlow;
      ctx.fillRect(cb.x, cb.y, cb.w, cb.h);

      // Fortress outer stone parapet walls & crenellations (with open gaps at the 4 Cardinal Gates!)
      const gateHalf = 115;
      ctx.fillStyle = '#33223b';
      ctx.fillRect(cb.x - 10, cb.y - 16, TOWN_CENTER.x - gateHalf - cb.x + 10, 26);
      ctx.fillRect(TOWN_CENTER.x + gateHalf, cb.y - 16, cb.x + cb.w - (TOWN_CENTER.x + gateHalf) + 10, 26);
      ctx.fillRect(cb.x - 14, cb.y - 12, 24, TOWN_CENTER.y - gateHalf - cb.y + 12);
      ctx.fillRect(cb.x - 14, TOWN_CENTER.y + gateHalf, 24, cb.y + cb.h - (TOWN_CENTER.y + gateHalf) + 12);
      ctx.fillRect(cb.x + cb.w - 10, cb.y - 12, 24, TOWN_CENTER.y - gateHalf - cb.y + 12);
      ctx.fillRect(cb.x + cb.w - 10, TOWN_CENTER.y + gateHalf, 24, cb.y + cb.h - (TOWN_CENTER.y + gateHalf) + 12);

      drawCrenellations(ctx, cb.x, cb.y, cb.w, TOWN_CENTER.x - gateHalf, TOWN_CENTER.x + gateHalf);
      drawCrenellations(ctx, cb.x, cb.y + cb.h, cb.w, TOWN_CENTER.x - gateHalf, TOWN_CENTER.x + gateHalf);

      // 3. ELEVATED CLIFF TERRACES (Guild Citadel, Arcane Observatory, Grand Arena, Forge, Mansion, Farm)
      for (let i = 0; i < world.terraces.length; i++) {
        const tr = world.terraces[i];
        // Drop shadow underneath terrace cliff wall
        ctx.fillStyle = 'rgba(18, 10, 26, 0.45)';
        ctx.fillRect(tr.x + 8, tr.y + tr.h - 4, tr.w, tr.wallHeight + 16);
        // Cliff wall front face
        drawCliffWallStrip(ctx, tr.x, tr.y + tr.h - 14, tr.w, tr.wallHeight, i + 11);
        // Raised stone terrace deck
        ctx.fillStyle = flagstonePattern || '#9a7894';
        ctx.fillRect(tr.x, tr.y, tr.w, tr.h - 12);
        // Bright beveled rim outline
        ctx.strokeStyle = '#c4a4c0';
        ctx.lineWidth = 4;
        ctx.strokeRect(tr.x + 2, tr.y + 2, tr.w - 4, tr.h - 16);
      }

      // 4. ROADS & GRAND STONE BRIDGES
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const r of world.roads) {
        if (r.style === 'wild') {
          ctx.strokeStyle = 'rgba(30, 22, 36, 0.6)';
          ctx.lineWidth = r.width + 12;
          ctx.beginPath();
          ctx.moveTo(r.x1, r.y1);
          ctx.lineTo(r.x2, r.y2);
          ctx.stroke();
          ctx.strokeStyle = '#53455c';
          ctx.lineWidth = r.width;
          ctx.beginPath();
          ctx.moveTo(r.x1, r.y1);
          ctx.lineTo(r.x2, r.y2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#472f49';
          ctx.lineWidth = r.width + 14;
          ctx.beginPath();
          ctx.moveTo(r.x1, r.y1);
          ctx.lineTo(r.x2, r.y2);
          ctx.stroke();
          ctx.strokeStyle = r.style === 'bridge' ? 'rgba(202, 174, 200, 0.55)' : '#a687a0';
          ctx.lineWidth = r.width;
          ctx.beginPath();
          ctx.moveTo(r.x1, r.y1);
          ctx.lineTo(r.x2, r.y2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(232, 208, 226, 0.34)';
          ctx.lineWidth = r.width * 0.58;
          ctx.beginPath();
          ctx.moveTo(r.x1, r.y1);
          ctx.lineTo(r.x2, r.y2);
          ctx.stroke();
        }
      }

      // 5. GRAND STONE STAIRCASES (rendered crisp OVER cliff lips so routes are unmistakably clear!)
      for (const st of world.stairs) drawStaircase(ctx, st);

      // 6. CASCADING GLOWING BLUE WATERFALLS pouring down cliffs into mist!
      for (const wf of world.waterfalls) drawWaterfall(ctx, wf, animTime);

      // 7. MYSTIC PLAZAS, ENGRAVED TRIANGLE & ARENA RINGS
      for (const p of world.plazas) {
        ctx.save();
        if (p.style === 'main') {
          ctx.strokeStyle = '#4d314e';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(238, 212, 150, 0.55)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius - 22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(110, 198, 255, 0.38)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 260, 0, Math.PI * 2);
          ctx.stroke();

          // Sacred glowing triangle line joining Blue, Crimson, and Emerald Guardian Trees!
          ctx.strokeStyle = 'rgba(248, 224, 165, 0.5)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(world.treeTriangle.blue.x, world.treeTriangle.blue.y);
          ctx.lineTo(world.treeTriangle.crimson.x, world.treeTriangle.crimson.y);
          ctx.lineTo(world.treeTriangle.emerald.x, world.treeTriangle.emerald.y);
          ctx.closePath();
          ctx.stroke();
        } else if (p.style === 'arena') {
          ctx.fillStyle = '#5e4361';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#8b6682';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#d9485e';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius - 16, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.style === 'astrolabe') {
          ctx.fillStyle = 'rgba(65, 165, 255, 0.28)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.style === 'stone') {
          ctx.fillStyle = 'rgba(196, 168, 192, 0.35)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const tint =
            p.style === 'blue'
              ? ['rgba(74, 168, 255, 0.45)', 'rgba(54, 118, 210, 0.22)', 'rgba(0,0,0,0)']
              : p.style === 'crimson'
                ? ['rgba(220, 48, 76, 0.44)', 'rgba(130, 32, 54, 0.22)', 'rgba(0,0,0,0)']
                : ['rgba(74, 212, 108, 0.40)', 'rgba(48, 138, 68, 0.18)', 'rgba(0,0,0,0)'];
          const g = ctx.createRadialGradient(p.x, p.y, 18, p.x, p.y, p.radius);
          g.addColorStop(0, tint[0]);
          g.addColorStop(0.65, tint[1]);
          g.addColorStop(1, tint[2]);
          cFill(ctx, g, p.x, p.y, p.radius);
        }
        ctx.restore();
      }

      // 8. GROUND PROPS (ancient crimson rune mosaics, magic ripples, wild grass/rocks)
      const viewLeft = cam.x - halfW - 380;
      const viewRight = cam.x + halfW + 380;
      const viewTop = cam.y - halfH - 440;
      const viewBottom = cam.y + halfH + 440;

      ctx.imageSmoothingEnabled = false;
      for (const gp of world.groundProps) {
        if (gp.x < viewLeft || gp.x > viewRight || gp.y < viewTop || gp.y > viewBottom) continue;
        const img = getCachedImage(TOWN_ASSET_PATHS[gp.asset]);
        if (!img) continue;
        if (gp.asset === 'magicRingBlue') {
          ctx.save();
          ctx.globalAlpha = 0.72 + Math.sin(animTime * 2.4) * 0.2;
          ctx.drawImage(img, gp.x - gp.width / 2, gp.y - gp.height, gp.width, gp.height);
          ctx.restore();
        } else {
          ctx.drawImage(img, gp.x - gp.width / 2, gp.y - gp.height, gp.width, gp.height);
        }
      }

      // Farm crop patch sits flat on the ground layer before buildings/windmill!
      for (const lm of world.customLandmarks) {
        if (lm.kind === 'crop_patch') drawCustomLandmark(ctx, lm, animTime);
      }

      // Click-to-move aim ring
      if (moveTarget) {
        const aimHex =
          settingsRef.current.display.aimLineColor === 'yellow'
            ? '#ffe04d'
            : settingsRef.current.display.aimLineColor === 'white'
              ? '#f4f7fb'
              : '#3be8ff';
        const ringR = 14 + Math.sin(animTime * 8) * 3;
        ctx.save();
        ctx.strokeStyle = aimHex;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.ellipse(moveTarget.x, moveTarget.y, ringR, ringR * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 9. Y-SORTED RENDERABLES (Buildings, 3 Massive Trees, Magical Fountain, Custom Landmarks, PLAYER!)
      const renderables: Array<{ y: number; draw: () => void }> = [];

      for (const lm of world.customLandmarks) {
        if (lm.kind === 'crop_patch') continue;
        if (lm.x < viewLeft || lm.x > viewRight || lm.y < viewTop || lm.y > viewBottom) continue;
        renderables.push({
          y: lm.y,
          draw: () => drawCustomLandmark(ctx, lm, animTime),
        });
      }

      for (const p of world.props) {
        if (p.x < viewLeft || p.x > viewRight || p.y < viewTop || p.y > viewBottom) continue;
        renderables.push({
          y: p.y,
          draw: () => {
            const img = getCachedImage(TOWN_ASSET_PATHS[p.asset]);
            if (p.glow) {
              const gCol =
                p.glow === 'blue'
                  ? 'rgba(84, 194, 255, 0.34)'
                  : p.glow === 'crimson'
                    ? 'rgba(255, 58, 92, 0.30)'
                    : p.glow === 'emerald'
                      ? 'rgba(92, 240, 128, 0.28)'
                      : 'rgba(255, 196, 86, 0.28)';
              const pulse = 0.86 + Math.sin(animTime * 2.1 + p.x * 0.01) * 0.14;
              const rad = p.width * 0.58 * pulse;
              const g = ctx.createRadialGradient(p.x, p.y - p.height * 0.42, 12, p.x, p.y - p.height * 0.42, rad);
              g.addColorStop(0, gCol);
              g.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(p.x, p.y - p.height * 0.42, rad, 0, Math.PI * 2);
              ctx.fill();
            }

            if (p.isTree || p.isFountain || p.label) {
              ctx.fillStyle = 'rgba(20, 10, 28, 0.38)';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 6, p.width * 0.36, Math.max(14, p.width * 0.09), 0, 0, Math.PI * 2);
              ctx.fill();
            }

            if (img) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(img, p.x - p.width / 2, p.y - p.height, p.width, p.height);
            }

            if (p.isFountain) {
              ctx.save();
              ctx.strokeStyle = 'rgba(170, 238, 255, 0.65)';
              ctx.lineWidth = 2;
              const rr = p.width * 0.22 + ((animTime * 18) % 24);
              ctx.globalAlpha = Math.max(0, 1 - ((animTime * 18) % 24) / 24) * 0.72;
              ctx.beginPath();
              ctx.ellipse(p.x, p.y - 18, rr, rr * 0.38, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            if (p.label && cam.zoom >= 0.48) {
              ctx.save();
              ctx.font = '700 13px "DM Sans", sans-serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = 'rgba(24, 15, 32, 0.8)';
              const tw = ctx.measureText(p.label).width + 16;
              ctx.beginPath();
              ctx.roundRect(p.x - tw / 2, p.y - p.height - 26, tw, 20, 6);
              ctx.fill();
              ctx.fillStyle = '#fae5b8';
              ctx.fillText(p.label, p.x, p.y - p.height - 12);
              ctx.restore();
            }
          },
        });
      }

      // Player renderable
      renderables.push({
        y: ps.y,
        draw: () => {
          // Real walk-cycle frames carry leg/cape motion, so keep procedural bob & tilt subtle
          const walkBob = ps.moving
            ? -Math.abs(Math.sin((walkCycle / 4) * Math.PI * 2)) * 2.0
            : ps.meditating
              ? Math.sin(animTime * 2.5) * 3 - 4
              : Math.sin(animTime * 2.8) * 1.4;
          const tilt = ps.moving
            ? Math.sin((walkCycle / 4) * Math.PI * 2) * 0.015
            : attackAnim > 0
              ? (ps.dir === 'left' ? -1 : 1) * Math.sin((attackAnim / 0.28) * Math.PI) * 0.14
              : 0;

          if (ps.meditating) {
            ctx.save();
            const g = ctx.createRadialGradient(ps.x, ps.y - 12, 8, ps.x, ps.y - 12, 54);
            g.addColorStop(0, 'rgba(116, 224, 255, 0.55)');
            g.addColorStop(1, 'rgba(116, 224, 255, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(ps.x, ps.y - 12, 54, 26, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          if (recallEffect > 0) {
            ctx.save();
            ctx.globalAlpha = recallEffect * 0.7;
            const bg = ctx.createLinearGradient(ps.x, ps.y - 260, ps.x, ps.y);
            bg.addColorStop(0, 'rgba(120, 232, 255, 0)');
            bg.addColorStop(1, 'rgba(120, 232, 255, 0.85)');
            ctx.fillStyle = bg;
            ctx.fillRect(ps.x - 32, ps.y - 260, 64, 260);
            ctx.restore();
          }

          drawModularCharacter(ctx, {
            x: ps.x,
            y: ps.y,
            charClass: charInfo.charClass,
            hairStyle: charInfo.hairStyle,
            hairColor: charInfo.hairColor,
            eyeColor: charInfo.eyeColor,
            dir: ps.dir,
            scale: 1.0,
            bobOffset: walkBob,
            tiltRad: tilt,
            isMoving: ps.moving,
            walkFrame: Math.floor(walkCycle),
          });

          const nameY = ps.y - 120;
          ctx.save();
          ctx.textAlign = 'center';
          const hpBarCol =
            settingsRef.current.display.partyHpBar === 'cyan'
              ? '#3be8ff'
              : settingsRef.current.display.partyHpBar === 'white'
                ? '#f4f7fa'
                : '#44e06e';
          ctx.fillStyle = 'rgba(18, 12, 22, 0.82)';
          ctx.fillRect(ps.x - 24, nameY + 4, 48, 6);
          ctx.fillStyle = hpBarCol;
          const hpPct = Math.max(0, Math.min(1, ps.hp / Math.max(1, charInfo.maxHp)));
          ctx.fillRect(ps.x - 23, nameY + 5, 46 * hpPct, 4);

          ctx.font = '700 12px "DM Sans", sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(15, 10, 18, 0.92)';
          ctx.strokeText(charInfo.name, ps.x, nameY);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(charInfo.name, ps.x, nameY);

          ctx.font = '600 10px "DM Sans", sans-serif';
          ctx.strokeText(charInfo.guild, ps.x, nameY - 12);
          ctx.fillStyle = '#ffe59c';
          ctx.fillText(charInfo.guild, ps.x, nameY - 12);
          ctx.restore();
        },
      });

      renderables.sort((a, b) => a.y - b.y);
      for (const r of renderables) r.draw();

      // 10. Particles & FX
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        const pRatio = 1 - pt.life / pt.maxLife;
        ctx.save();
        ctx.globalAlpha = pt.alpha * pRatio;
        if (pt.kind === 'slash') {
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.angle ?? 0);
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 9 * pRatio;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(-10, 0, pt.size * 0.72, -0.9, 0.9);
          ctx.stroke();
          ctx.strokeStyle = '#ffd5d5';
          ctx.lineWidth = 3 * pRatio;
          ctx.beginPath();
          ctx.arc(-10, 0, pt.size * 0.72, -0.8, 0.8);
          ctx.stroke();
        } else if (pt.kind === 'ring') {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = 4 * pRatio;
          const r = pt.size * (0.4 + (1 - pRatio) * 1.15);
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, r, r * 0.52, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pt.kind === 'bolt') {
          ctx.fillStyle = pt.color;
          ctx.shadowColor = pt.color;
          ctx.shadowBlur = 12;
          if (pt.angle !== undefined) {
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.angle);
            ctx.fillRect(-pt.size, -2.5, pt.size * 2, 5);
          } else {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size * 0.75, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * (pt.kind === 'smoke' ? 1.5 - pRatio * 0.6 : 1), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();

      // 11. Subtle atmospheric twilight-mist edge vignette + optional Day & Night cycle!
      const vig = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.36, vw / 2, vh / 2, Math.max(vw, vh) * 0.74);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(30, 18, 44, 0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);

      if (settingsRef.current.display.dayNight) {
        const cycle = (Math.sin(dayClock) + 1) / 2;
        const nightAlpha = cycle * 0.4;
        if (nightAlpha > 0.02) {
          ctx.fillStyle = `rgba(14, 18, 52, ${nightAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, vw, vh);
        }
      }
    };

    let raf = requestAnimationFrame(drawLoop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, [world, joystickRef, playerStateRef, onDistrictChange, onZoomChange, onFpsPingUpdate, onPlayerTick, apiRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pixelated block h-full w-full touch-none cursor-crosshair"
    />
  );
};

function cFill(
  ctx: CanvasRenderingContext2D,
  style: CanvasGradient | string,
  x: number,
  y: number,
  r: number
) {
  ctx.fillStyle = style;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
