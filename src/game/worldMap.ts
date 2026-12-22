import { TownAssetKey } from './spriteEngine';
import { TOWN_CENTER, WORLD_HEIGHT, WORLD_WIDTH } from './types';

export interface ColliderBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WorldProp {
  id: string;
  asset: TownAssetKey;
  x: number;
  y: number;
  width: number;
  height: number;
  layer: 'ground' | 'sort';
  collider?: ColliderBox;
  label?: string;
  glow?: 'blue' | 'crimson' | 'emerald' | 'gold';
  hasSmoke?: boolean;
  smokeOffset?: { x: number; y: number };
  isFountain?: boolean;
  isTree?: boolean;
}

export interface RoadSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  style: 'citadel' | 'bridge' | 'wild';
}

export interface PlazaCircle {
  x: number;
  y: number;
  radius: number;
  style: 'main' | 'blue' | 'crimson' | 'emerald' | 'stone' | 'arena' | 'astrolabe';
}

export interface CliffTerrace {
  x: number;
  y: number;
  w: number;
  h: number;
  wallHeight: number;
  elevated?: boolean;
  label?: string;
  borderWalls?: Array<'top' | 'bottom' | 'left' | 'right'>;
}

export interface StaircaseZone {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'ns' | 'ew';
}

export interface WaterfallFX {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CustomLandmark {
  id: string;
  kind: 'lantern' | 'banner' | 'astrolabe' | 'windmill' | 'gatehouse' | 'crop_patch' | 'watchtower' | 'brazier';
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: 'crimson' | 'blue' | 'gold';
}

export interface HuntingZone {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
}

export interface WorldLayout {
  citadelBounds: { x: number; y: number; w: number; h: number };
  terraces: CliffTerrace[];
  stairs: StaircaseZone[];
  waterfalls: WaterfallFX[];
  customLandmarks: CustomLandmark[];
  huntingZones: HuntingZone[];
  props: WorldProp[];
  groundProps: WorldProp[];
  colliders: ColliderBox[];
  roads: RoadSegment[];
  plazas: PlazaCircle[];
  treeTriangle: {
    blue: { x: number; y: number };
    crimson: { x: number; y: number };
    emerald: { x: number; y: number };
  };
  fountain: { x: number; y: number };
}

function makeProp(
  id: string,
  asset: TownAssetKey,
  x: number,
  y: number,
  width: number,
  height: number,
  opts?: {
    layer?: 'ground' | 'sort';
    colW?: number;
    colH?: number;
    colOffsetY?: number;
    label?: string;
    glow?: 'blue' | 'crimson' | 'emerald' | 'gold';
    hasSmoke?: boolean;
    smokeOffset?: { x: number; y: number };
    isFountain?: boolean;
    isTree?: boolean;
  }
): WorldProp {
  const layer = opts?.layer ?? 'sort';
  let collider: ColliderBox | undefined;
  if (opts?.colW && opts?.colH) {
    collider = {
      x: x - opts.colW / 2,
      y: y - opts.colH + (opts.colOffsetY ?? 0),
      w: opts.colW,
      h: opts.colH,
    };
  }
  return {
    id,
    asset,
    x,
    y,
    width,
    height,
    layer,
    collider,
    label: opts?.label,
    glow: opts?.glow,
    hasSmoke: opts?.hasSmoke,
    smokeOffset: opts?.smokeOffset,
    isFountain: opts?.isFountain,
    isTree: opts?.isTree,
  };
}

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createTownWorld(): WorldLayout {
  const cx = TOWN_CENTER.x; // 2800
  const cy = TOWN_CENTER.y; // 2150

  // Massive Elevated Mystic Fortress Citadel sitting inside the 5600x4400 world!
  // Leaves huge open Outer Hunting Grounds (Mob Zones) on ALL 4 sides outside the cliff walls!
  const citadelBounds = {
    x: 1120,
    y: 860,
    w: 3360,
    h: 2480,
  };

  // Equilateral triangle of the 3 Massive Guardian Trees around the Magical Fountain!
  const blueTreePos = { x: cx, y: cy - 520 }; // (2800, 1630)
  const crimsonTreePos = { x: cx - 500, y: cy + 280 }; // (2300, 2430)
  const emeraldTreePos = { x: cx + 500, y: cy + 280 }; // (3300, 2430)

  // Elevated Cliff Terraces framing the fortress skyline just like the reference image!
  const terraces: CliffTerrace[] = [
    // North Citadel Terrace (Guild Hall perches above central plaza!)
    { x: cx - 440, y: 920, w: 880, h: 420, wallHeight: 64, elevated: true, label: 'Guild Citadel' },
    // North-West Elevated Arcane Observatory Terrace
    { x: 1220, y: 960, w: 720, h: 420, wallHeight: 58, elevated: true, label: 'Arcane Observatory' },
    // North-East Elevated Arena Colosseum Terrace
    { x: 3660, y: 960, w: 720, h: 420, wallHeight: 58, elevated: true, label: 'Grand Arena' },
    // West Forge Raised Deck
    { x: 1200, y: 1840, w: 560, h: 460, wallHeight: 42, elevated: true },
    // East Noble Raised Deck
    { x: 3840, y: 1840, w: 560, h: 460, wallHeight: 42, elevated: true },
    // South-East Farmland & Windmill Terrace
    { x: 3760, y: 2660, w: 620, h: 460, wallHeight: 38, elevated: true },
  ];

  // Wide walkable Grand Stone Staircases linking elevated terraces + the 4 citadel outer gates!
  const stairs: StaircaseZone[] = [
    // North Guild Citadel central staircase
    { x: cx - 90, y: 1320, w: 180, h: 92, orientation: 'ns' },
    // NW Arcane Observatory staircase
    { x: 1810, y: 1360, w: 140, h: 86, orientation: 'ns' },
    // NE Arena Colosseum staircase
    { x: 3650, y: 1360, w: 140, h: 86, orientation: 'ns' },
    // West Forge terrace stairs
    { x: 1740, y: 2040, w: 82, h: 120, orientation: 'ew' },
    // East Noble terrace stairs
    { x: 3778, y: 2040, w: 82, h: 120, orientation: 'ew' },
    // South-East Farm terrace stairs
    { x: 3700, y: 2820, w: 78, h: 112, orientation: 'ew' },
    // Outer Gate Bridges / Grand Stairways descending into the Outer Hunting Grounds!
    { x: cx - 105, y: 3320, w: 210, h: 160, orientation: 'ns' }, // South Gate -> South Mob Field
    { x: cx - 105, y: 720, w: 210, h: 160, orientation: 'ns' }, // North Gate -> North Wilds
    { x: 960, y: cy - 88, w: 170, h: 176, orientation: 'ew' }, // West Gate -> West Crimson Wastes
    { x: 4470, y: cy - 88, w: 170, h: 176, orientation: 'ew' }, // East Gate -> East Emerald Wilds
  ];

  // Cascading glowing blue waterfalls pouring off the fortress cliffs into mist!
  const waterfalls: WaterfallFX[] = [
    { x: 1185, y: 1360, w: 68, h: 250 },
    { x: 4350, y: 1360, w: 64, h: 240 },
    { x: 1360, y: 3305, w: 74, h: 270 },
    { x: 4160, y: 3305, w: 74, h: 270 },
    { x: 1092, y: 2660, w: 56, h: 220 },
  ];

  // Wide-open Outer Hunting Grounds clearly reserved for future mobs!
  const huntingZones: HuntingZone[] = [
    { id: 'hunt_south', name: 'Outer Hunting Grounds · South Field', x: 1500, y: 3560, w: 2600, h: 660, accent: '#e05a65' },
    { id: 'hunt_west', name: 'Crimson Outskirts · West Mob Zone', x: 180, y: 1080, w: 740, h: 2160, accent: '#e04f62' },
    { id: 'hunt_east', name: 'Emerald Outskirts · East Mob Zone', x: 4680, y: 1080, w: 740, h: 2160, accent: '#56d67a' },
    { id: 'hunt_north', name: 'Twilight Peaks · North Wilds', x: 1500, y: 180, w: 2600, h: 520, accent: '#5caeff' },
  ];

  // Wide carved flagstone roads & bridges
  const roads: RoadSegment[] = [
    // Grand N-S Spine through fortress into both North & South hunting fields
    { x1: cx, y1: 280, x2: cx, y2: 4080, width: 168, style: 'citadel' },
    // Grand W-E Spine through fortress into both West & East hunting fields
    { x1: 300, y1: cy, x2: 5300, y2: cy, width: 156, style: 'citadel' },
    // Outer ring connecting the 4 elevated districts smoothly
    { x1: 1880, y1: 1540, x2: 3720, y2: 1540, width: 112, style: 'citadel' },
    { x1: 1880, y1: 2940, x2: 3720, y2: 2940, width: 120, style: 'citadel' },
    { x1: 1880, y1: 1540, x2: 1880, y2: 2940, width: 106, style: 'citadel' },
    { x1: 3720, y1: 1540, x2: 3720, y2: 2940, width: 106, style: 'citadel' },
    // Sacred triangle mosaic lines linking the 3 massive Guardian Trees
    { x1: blueTreePos.x, y1: blueTreePos.y, x2: crimsonTreePos.x, y2: crimsonTreePos.y, width: 68, style: 'bridge' },
    { x1: blueTreePos.x, y1: blueTreePos.y, x2: emeraldTreePos.x, y2: emeraldTreePos.y, width: 68, style: 'bridge' },
    { x1: crimsonTreePos.x, y1: crimsonTreePos.y, x2: emeraldTreePos.x, y2: emeraldTreePos.y, width: 72, style: 'bridge' },
    // Wild outer dirt-and-slate trails in Hunting Grounds for future mob patrol routes
    { x1: 580, y1: 1180, x2: 580, y2: 3820, width: 88, style: 'wild' },
    { x1: 5020, y1: 1180, x2: 5020, y2: 3820, width: 88, style: 'wild' },
    { x1: 580, y1: 3820, x2: 5020, y2: 3820, width: 96, style: 'wild' },
    { x1: 580, y1: 420, x2: 5020, y2: 420, width: 90, style: 'wild' },
  ];

  // Concentric mystic plazas & elemental sanctuary discs
  const plazas: PlazaCircle[] = [
    // Huge wide-open central gathering courtyard!
    { x: cx, y: cy + 50, radius: 590, style: 'main' },
    // Elemental sanctuary circles right beneath the 3 massive Guardian Trees
    { x: blueTreePos.x, y: blueTreePos.y - 25, radius: 245, style: 'blue' },
    { x: crimsonTreePos.x, y: crimsonTreePos.y - 20, radius: 245, style: 'crimson' },
    { x: emeraldTreePos.x, y: emeraldTreePos.y - 20, radius: 245, style: 'emerald' },
    // North-West Arcane Astrolabe Basin
    { x: 1580, y: 1165, radius: 165, style: 'astrolabe' },
    // North-East Stone Colosseum Arena Ring
    { x: 4020, y: 1170, radius: 195, style: 'arena' },
    // South market & gate concourse
    { x: cx, y: 2940, radius: 220, style: 'stone' },
  ];

  const customLandmarks: CustomLandmark[] = [
    // Arcane Astrolabe Fountain centerpiece (NW elevated terrace)
    { id: 'nw_astrolabe', kind: 'astrolabe', x: 1580, y: 1165, w: 180, h: 180 },
    // Animated Wooden Windmill + Crop Beds (SE elevated farm terrace)
    { id: 'se_crops_1', kind: 'crop_patch', x: 3960, y: 2890, w: 230, h: 170 },
    { id: 'se_windmill', kind: 'windmill', x: 4215, y: 2860, w: 120, h: 165 },
    // Grand Fortified South Gatehouse
    { id: 'south_gatehouse', kind: 'gatehouse', x: cx, y: 3320, w: 380, h: 170, color: 'crimson' },
    // Fortress Corner Watchtowers
    { id: 'wt_sw', kind: 'watchtower', x: 1220, y: 3180, w: 120, h: 180, color: 'blue' },
    { id: 'wt_se', kind: 'watchtower', x: 4380, y: 3180, w: 120, h: 180, color: 'blue' },
    // Gothic Iron Street Lanterns framing the wide-open central plaza!
    { id: 'lan_1', kind: 'lantern', x: cx - 340, y: cy + 310, color: 'gold' },
    { id: 'lan_2', kind: 'lantern', x: cx + 340, y: cy + 310, color: 'gold' },
    { id: 'lan_3', kind: 'lantern', x: cx - 410, y: cy - 110, color: 'gold' },
    { id: 'lan_4', kind: 'lantern', x: cx + 410, y: cy - 110, color: 'gold' },
    { id: 'lan_5', kind: 'lantern', x: cx - 190, y: 2920, color: 'gold' },
    { id: 'lan_6', kind: 'lantern', x: cx + 190, y: 2920, color: 'gold' },
    { id: 'lan_7', kind: 'lantern', x: cx - 190, y: 1420, color: 'crimson' },
    { id: 'lan_8', kind: 'lantern', x: cx + 190, y: 1420, color: 'crimson' },
    { id: 'lan_9', kind: 'lantern', x: 1880, y: 2220, color: 'gold' },
    { id: 'lan_10', kind: 'lantern', x: 3720, y: 2220, color: 'gold' },
    // Standing Crimson Fortress Banners flanking central fountain & citadel
    { id: 'ban_1', kind: 'banner', x: cx - 230, y: cy + 205, color: 'crimson' },
    { id: 'ban_2', kind: 'banner', x: cx + 230, y: cy + 205, color: 'crimson' },
    { id: 'ban_3', kind: 'banner', x: cx - 140, y: 1290, color: 'crimson' },
    { id: 'ban_4', kind: 'banner', x: cx + 140, y: 1290, color: 'crimson' },
    { id: 'ban_5', kind: 'banner', x: 3820, y: 1120, color: 'crimson' },
    { id: 'ban_6', kind: 'banner', x: 4220, y: 1120, color: 'crimson' },
    { id: 'ban_7', kind: 'banner', x: cx - 175, y: 3440, color: 'blue' },
    { id: 'ban_8', kind: 'banner', x: cx + 175, y: 3440, color: 'blue' },
    // Flaming Braziers at Arena & Guild Citadel
    { id: 'br_1', kind: 'brazier', x: cx - 235, y: 1185, color: 'gold' },
    { id: 'br_2', kind: 'brazier', x: cx + 235, y: 1185, color: 'gold' },
    { id: 'br_3', kind: 'brazier', x: 3865, y: 1325, color: 'gold' },
    { id: 'br_4', kind: 'brazier', x: 4175, y: 1325, color: 'gold' },
  ];

  const props: WorldProp[] = [];
  const groundProps: WorldProp[] = [];

  // ---- GROUND LAYER ASSETS ----
  // Ancient crimson rune compass directly south of the Magical Fountain in the wide-open gathering space!
  groundProps.push(makeProp('center_rune_mosaic', 'ancientFloor', cx, cy + 430, 290, 290, { layer: 'ground' }));
  // Ancient rune mosaic inside the NE Colosseum Arena!
  groundProps.push(makeProp('arena_rune_floor', 'ancientFloor', 4020, 1290, 260, 260, { layer: 'ground' }));
  // Subtle rune floor pedestals under the 3 Massive Guardian Trees
  groundProps.push(makeProp('rune_pad_blue', 'ancientFloor', blueTreePos.x, blueTreePos.y + 85, 165, 165, { layer: 'ground' }));
  groundProps.push(makeProp('rune_pad_crimson', 'ancientFloor', crimsonTreePos.x, crimsonTreePos.y + 90, 165, 165, { layer: 'ground' }));
  groundProps.push(makeProp('rune_pad_emerald', 'ancientFloor', emeraldTreePos.x, emeraldTreePos.y + 90, 165, 165, { layer: 'ground' }));
  // Glowing blue magic ripple rings underneath the Magical Fountain
  groundProps.push(makeProp('fountain_magic_ring', 'magicRingBlue', cx, cy + 36, 210, 215, { layer: 'ground', glow: 'blue' }));

  // Stepping stone ruin paths leading out into the outer hunting grounds!
  const outerPaths = [
    { x: cx, y: 3560 },
    { x: cx, y: 3700 },
    { x: cx, y: 650 },
    { x: cx, y: 520 },
    { x: 840, y: cy },
    { x: 4760, y: cy },
  ];
  outerPaths.forEach((s, idx) => {
    groundProps.push(makeProp(`step_outer_${idx}`, 'stonePath', s.x, s.y + 62, 126, 126, { layer: 'ground' }));
  });

  // ---- CENTRAL MAGICAL FOUNTAIN (middle of the equilateral triangle!) ----
  props.push(
    makeProp('magical_fountain', 'magicFountain', cx, cy + 30, 188, 188, {
      colW: 120,
      colH: 64,
      colOffsetY: -6,
      glow: 'blue',
      isFountain: true,
    })
  );

  // ---- THREE MASSIVE GUARDIAN TREES (Exact equilateral triangle!) ----
  props.push(
    makeProp('massive_tree_blue', 'treeBlueMassive', blueTreePos.x, blueTreePos.y, 445, 422, {
      colW: 145,
      colH: 68,
      colOffsetY: -8,
      glow: 'blue',
      isTree: true,
    })
  );
  props.push(
    makeProp('massive_tree_crimson', 'treeCrimsonMassive', crimsonTreePos.x, crimsonTreePos.y, 445, 412, {
      colW: 148,
      colH: 68,
      colOffsetY: -8,
      glow: 'crimson',
      isTree: true,
    })
  );
  props.push(
    makeProp('massive_tree_emerald', 'treeEmeraldMassive', emeraldTreePos.x, emeraldTreePos.y, 455, 392, {
      colW: 148,
      colH: 68,
      colOffsetY: -8,
      glow: 'emerald',
      isTree: true,
    })
  );

  // Sanctuary crystals & pillars hugging each Guardian Tree
  props.push(
    makeProp('crystal_blue_w', 'crystalBlue', blueTreePos.x - 215, blueTreePos.y + 20, 78, 80, { colW: 42, colH: 28, glow: 'blue' }),
    makeProp('crystal_blue_e', 'crystalBlue', blueTreePos.x + 215, blueTreePos.y + 20, 78, 80, { colW: 42, colH: 28, glow: 'blue' }),
    makeProp('pillar_blue_n', 'pillarBlue', blueTreePos.x - 255, blueTreePos.y - 80, 68, 88, { colW: 38, colH: 26 }),
    makeProp('pillar_blue_ne', 'pillarBlue', blueTreePos.x + 255, blueTreePos.y - 80, 68, 88, { colW: 38, colH: 26 }),
    makeProp('bush_blue_1', 'bushBlue', blueTreePos.x - 160, blueTreePos.y + 100, 88, 62),
    makeProp('bush_blue_2', 'bushBlue', blueTreePos.x + 160, blueTreePos.y + 100, 88, 62),

    makeProp('crystal_crimson_w', 'crystalCrimson', crimsonTreePos.x - 215, crimsonTreePos.y + 35, 82, 88, { colW: 44, colH: 28, glow: 'crimson' }),
    makeProp('pillar_crimson_n', 'pillarCrimson', crimsonTreePos.x - 195, crimsonTreePos.y - 105, 68, 88, { colW: 38, colH: 26 }),
    makeProp('arch_crimson_s', 'archCrimson', crimsonTreePos.x + 185, crimsonTreePos.y - 5, 146, 138),

    makeProp('runestone_em_1', 'runestoneEmerald', emeraldTreePos.x + 215, emeraldTreePos.y - 85, 76, 86, { colW: 40, colH: 26, glow: 'emerald' }),
    makeProp('crystal_em_1', 'crystalEmerald', emeraldTreePos.x + 225, emeraldTreePos.y + 50, 86, 54, { colW: 44, colH: 24, glow: 'emerald' }),
    makeProp('arch_emerald_w', 'archEmerald', emeraldTreePos.x - 185, emeraldTreePos.y - 5, 150, 140),
    makeProp('bush_em_1', 'bushEmerald', emeraldTreePos.x + 145, emeraldTreePos.y + 105, 82, 54)
  );

  // ---- SEPARATED MAJOR TOWN BUILDINGS ON ELEVATED TERRACES ----
  // 1. Massive Guild Hall (Elevated North Citadel)
  props.push(
    makeProp('guild_hall', 'guildHall', cx, 1185, 395, 395, {
      colW: 310,
      colH: 145,
      colOffsetY: -12,
      label: 'Guild Hall',
      glow: 'gold',
    })
  );
  // 2. Blacksmith Forge (West Raised Deck)
  props.push(
    makeProp('blacksmith_forge', 'blacksmith', 1480, 2090, 240, 240, {
      colW: 196,
      colH: 98,
      colOffsetY: -8,
      label: 'Blacksmith Forge',
      hasSmoke: true,
      smokeOffset: { x: 40, y: -190 },
    })
  );
  // 3. Gothic Mansion (East Raised Deck)
  props.push(
    makeProp('noble_mansion', 'mansion', 4110, 2090, 310, 310, {
      colW: 248,
      colH: 120,
      colOffsetY: -10,
      label: 'Elder Mansion',
      hasSmoke: true,
      smokeOffset: { x: 52, y: -255 },
    })
  );
  // Secondary stone fountain in West lower plaza
  props.push(
    makeProp('west_plaza_fountain', 'townFountain', 1500, 2660, 128, 128, {
      colW: 88,
      colH: 46,
      colOffsetY: -6,
      isFountain: true,
    })
  );

  // 4. Separate Bungalow Cottages spaced generously across the fortress quarters
  const cottages = [
    { id: 'cottage_nw_low', x: 1460, y: 1620, label: 'Arcane Inn' },
    { id: 'cottage_ne_low', x: 4140, y: 1620, label: 'Arena Lodge' },
    { id: 'cottage_sw', x: 1520, y: 3020, label: 'West Keep Home' },
    { id: 'cottage_se', x: 3920, y: 3060, label: 'Farm Cottage' },
  ];
  cottages.forEach((c) => {
    props.push(
      makeProp(c.id, 'bungalow', c.x, c.y, 198, 198, {
        colW: 154,
        colH: 80,
        colOffsetY: -6,
        label: c.label,
      })
    );
  });

  // 5. Market Stalls neatly split into SW & SE flanks (just like the reference image!)
  const stalls = [
    { id: 'stall_w1', x: 2040, y: 2770 },
    { id: 'stall_w2', x: 2210, y: 2890 },
    { id: 'stall_e1', x: 3390, y: 2890 },
    { id: 'stall_e2', x: 3560, y: 2770 },
  ];
  stalls.forEach((st) => {
    props.push(
      makeProp(st.id, 'marketStall', st.x, st.y, 162, 162, {
        colW: 124,
        colH: 56,
        colOffsetY: -8,
      })
    );
  });

  // 6. Park benches lining the wide-open gathering courtyard
  const benches = [
    { x: cx - 440, y: cy + 80 },
    { x: cx + 440, y: cy + 80 },
    { x: cx - 290, y: cy + 510 },
    { x: cx + 290, y: cy + 510 },
    { x: 1320, y: 2660 },
    { x: 1680, y: 2660 },
    { x: cx - 320, y: 1240 },
    { x: cx + 320, y: 1240 },
  ];
  benches.forEach((b, i) => {
    props.push(makeProp(`bench_${i}`, 'bench', b.x, b.y, 78, 78, { colW: 58, colH: 24, colOffsetY: -8 }));
  });

  // 7. Ancient Gate Arches at the West, East, and North fortress walls
  props.push(
    makeProp('gate_north', 'archBlue', cx, 895, 200, 175),
    makeProp('gate_west', 'archCrimson', 1140, cy + 10, 195, 185),
    makeProp('gate_east', 'archEmerald', 4460, cy + 10, 195, 185)
  );

  // 8. Signposts guiding players out to the Hunting Grounds (Mob Zones)
  props.push(
    makeProp('sign_south', 'signpostEmerald', cx + 165, 3530, 62, 58, { colW: 20, colH: 16, label: 'Hunting Grounds' }),
    makeProp('sign_west', 'signpostEmerald', 900, cy - 85, 62, 58, { colW: 20, colH: 16, label: 'West Mob Zone' }),
    makeProp('sign_east', 'signpostEmerald', 4700, cy - 85, 62, 58, { colW: 20, colH: 16, label: 'East Mob Zone' }),
    makeProp('sign_north', 'signpostEmerald', cx + 165, 680, 62, 58, { colW: 20, colH: 16, label: 'North Wilds' })
  );

  // ---- CITADEL ACCENT TREES + WILD OUTER HUNTING GROUND TREES & CRYSTALS ----
  const blueMeds: TownAssetKey[] = ['treeBlueMed1', 'treeBlueMed2', 'treeBlueMed3', 'treeBlueMed4'];
  const crimMeds: TownAssetKey[] = ['treeCrimsonMed1', 'treeCrimsonMed2', 'treeCrimsonMed3', 'treeCrimsonMed4'];
  const emMeds: TownAssetKey[] = ['treeEmeraldMed1', 'treeEmeraldMed2', 'treeEmeraldMed3', 'treeEmeraldMed4'];

  const sceneryTrees: Array<{ x: number; y: number; zone: 'blue' | 'crimson' | 'emerald'; scale: number }> = [
    // Flanking the North Guild Citadel & terraces
    { x: 2150, y: 1180, zone: 'crimson', scale: 0.92 },
    { x: 3450, y: 1180, zone: 'blue', scale: 0.92 },
    { x: 1320, y: 1150, zone: 'blue', scale: 0.88 },
    { x: 4320, y: 1180, zone: 'crimson', scale: 0.85 },
    { x: 1960, y: 1640, zone: 'crimson', scale: 0.80 },
    { x: 3640, y: 1640, zone: 'emerald', scale: 0.80 },
    // Inside lower citadel corners
    { x: 1320, y: 3120, zone: 'crimson', scale: 0.90 },
    { x: 1760, y: 3190, zone: 'emerald', scale: 0.86 },
    { x: 3660, y: 3190, zone: 'crimson', scale: 0.84 },
    { x: 4260, y: 3160, zone: 'emerald', scale: 0.90 },
    // Outer Hunting Grounds border trees (leaving HUGE open clearings in the middle for mobs!)
    { x: 340, y: 920, zone: 'crimson', scale: 1.15 },
    { x: 260, y: 1620, zone: 'crimson', scale: 1.08 },
    { x: 280, y: 2660, zone: 'crimson', scale: 1.12 },
    { x: 380, y: 3560, zone: 'crimson', scale: 1.15 },
    { x: 960, y: 4060, zone: 'crimson', scale: 1.08 },
    { x: 1740, y: 4160, zone: 'crimson', scale: 1.05 },
    { x: 3860, y: 4160, zone: 'emerald', scale: 1.05 },
    { x: 4680, y: 4060, zone: 'emerald', scale: 1.1 },
    { x: 5260, y: 3520, zone: 'emerald', scale: 1.12 },
    { x: 5320, y: 2640, zone: 'emerald', scale: 1.06 },
    { x: 5320, y: 1580, zone: 'blue', scale: 1.06 },
    { x: 5180, y: 880, zone: 'blue', scale: 1.14 },
    { x: 4520, y: 320, zone: 'blue', scale: 1.08 },
    { x: 3680, y: 240, zone: 'blue', scale: 1.04 },
    { x: 1920, y: 240, zone: 'blue', scale: 1.06 },
    { x: 1080, y: 320, zone: 'crimson', scale: 1.1 },
  ];

  sceneryTrees.forEach((t, i) => {
    const pool = t.zone === 'blue' ? blueMeds : t.zone === 'crimson' ? crimMeds : emMeds;
    const w = Math.round(188 * t.scale);
    const h = Math.round(178 * t.scale);
    props.push(
      makeProp(`scenery_tree_${i}`, pool[i % pool.length], t.x, t.y, w, h, {
        colW: 50 * t.scale,
        colH: 26 * t.scale,
        colOffsetY: -6,
        isTree: true,
      })
    );
  });

  // Glowing blue crystals flanking the South Gatehouse ramparts (exact reference vibe!)
  props.push(
    makeProp('gate_crys_l', 'crystalBlue', cx - 235, 3365, 84, 86, { colW: 42, colH: 26, glow: 'blue' }),
    makeProp('gate_crys_r', 'crystalBlue', cx + 235, 3365, 84, 86, { colW: 42, colH: 26, glow: 'blue' }),
    makeProp('hunt_crys_sw', 'crystalCrimson', 1940, 3680, 78, 84, { colW: 38, colH: 24, glow: 'crimson' }),
    makeProp('hunt_crys_se', 'crystalEmerald', 3660, 3680, 82, 54, { colW: 42, colH: 22, glow: 'emerald' })
  );

  // Scatter subtle grass tufts, rocks & logs ONLY inside the Outer Hunting Grounds so the fortress stone courtyard stays crisp!
  const rng = seeded(772026);
  for (let i = 0; i < 85; i++) {
    const gx = 260 + rng() * (WORLD_WIDTH - 520);
    const gy = 260 + rng() * (WORLD_HEIGHT - 520);
    // Keep strictly outside citadel walls!
    if (
      gx > citadelBounds.x - 90 &&
      gx < citadelBounds.x + citadelBounds.w + 90 &&
      gy > citadelBounds.y - 90 &&
      gy < citadelBounds.y + citadelBounds.h + 110
    ) {
      continue;
    }
    const r = rng();
    if (r < 0.45) {
      groundProps.push(makeProp(`wild_grass_${i}`, 'grassTuft', gx, gy, 42, 42, { layer: 'ground' }));
    } else if (r < 0.72) {
      props.push(makeProp(`wild_rock_${i}`, 'rockEmerald', gx, gy, 68, 56, { colW: 38, colH: 22 }));
    } else if (r < 0.88) {
      props.push(makeProp(`wild_stump_${i}`, 'stumpEmerald', gx, gy, 54, 34, { colW: 30, colH: 16 }));
    } else {
      groundProps.push(makeProp(`wild_flower_${i}`, 'flowerEmerald', gx, gy, 36, 32, { layer: 'ground' }));
    }
  }

  // ---- FORTRESS PARAPET COLLIDERS (leaving the 4 wide cardinal Gates 100% open!) ----
  const cb = citadelBounds;
  const gateHalf = 115;
  const wallThick = 34;
  const wallColliders: ColliderBox[] = [
    // North fortress walls (left & right of North Gate)
    { x: cb.x, y: cb.y - 10, w: cx - gateHalf - cb.x, h: wallThick },
    { x: cx + gateHalf, y: cb.y - 10, w: cb.x + cb.w - (cx + gateHalf), h: wallThick },
    // South fortress walls (left & right of South Gate)
    { x: cb.x, y: cb.y + cb.h - 24, w: cx - gateHalf - cb.x, h: wallThick },
    { x: cx + gateHalf, y: cb.y + cb.h - 24, w: cb.x + cb.w - (cx + gateHalf), h: wallThick },
    // West fortress walls (top & bottom of West Gate)
    { x: cb.x - 10, y: cb.y, w: wallThick, h: cy - gateHalf - cb.y },
    { x: cb.x - 10, y: cy + gateHalf, w: wallThick, h: cb.y + cb.h - (cy + gateHalf) },
    // East fortress walls (top & bottom of East Gate)
    { x: cb.x + cb.w - 24, y: cb.y, w: wallThick, h: cy - gateHalf - cb.y },
    { x: cb.x + cb.w - 24, y: cy + gateHalf, w: wallThick, h: cb.y + cb.h - (cy + gateHalf) },
  ];

  // Add subtle front cliff lip colliders on elevated terraces where there are NO staircases (keeps stairs open!)
  const colliders: ColliderBox[] = [
    ...props.filter((p) => p.collider).map((p) => p.collider!),
    ...wallColliders,
    // Small solid base for NW astrolabe basin & SE windmill
    { x: 1580 - 68, y: 1165 - 38, w: 136, h: 72 },
    { x: 4215 - 36, y: 2860 - 44, w: 72, h: 40 },
  ];

  groundProps.sort((a, b) => a.y - b.y);

  return {
    citadelBounds,
    terraces,
    stairs,
    waterfalls,
    customLandmarks,
    huntingZones,
    props,
    groundProps,
    colliders,
    roads,
    plazas,
    treeTriangle: {
      blue: blueTreePos,
      crimson: crimsonTreePos,
      emerald: emeraldTreePos,
    },
    fountain: { x: cx, y: cy + 30 },
  };
}

export function getDistrictName(x: number, y: number): string {
  const cx = TOWN_CENTER.x;
  const cy = TOWN_CENTER.y;
  if (y > 3360) return 'South Hunting Grounds';
  if (y < 840) return 'North Wilds · Mob Zone';
  if (x < 1090) return 'West Crimson Outskirts';
  if (x > 4510) return 'East Emerald Outskirts';
  if (Math.hypot(x - cx, y - 1140) < 380) return 'Guild Citadel';
  if (Math.hypot(x - 1580, y - 1165) < 340) return 'Arcane Observatory';
  if (Math.hypot(x - 4020, y - 1170) < 340) return 'Grand Arena';
  if (Math.hypot(x - cx, y - 1630) < 310) return 'Blue Tree Shrine';
  if (Math.hypot(x - (cx - 500), y - 2430) < 310) return 'Crimson Tree Sanctum';
  if (Math.hypot(x - (cx + 500), y - 2430) < 310) return 'Emerald Tree Grove';
  if (Math.hypot(x - cx, y - (cy + 50)) < 590) return 'Tri-Tree Sanctuary Plaza';
  if (Math.hypot(x - 1480, y - 2090) < 340) return 'Forge Terrace';
  if (Math.hypot(x - 4110, y - 2090) < 340) return 'Elder Estate';
  if (x > 3740 && y > 2640) return 'Windmill Farmlands';
  if (y > 2680 && x > 1880 && x < 3720) return 'Market Concourse';
  return 'Mystic Fortress Town';
}
