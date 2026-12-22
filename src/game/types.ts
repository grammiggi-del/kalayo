export type CharacterClass = 'warrior' | 'mage' | 'archer';
export type HairStyle = 'long' | 'ponytail' | 'buzz' | 'normal';
export type Direction = 'front' | 'back' | 'left' | 'right';

export interface CharacterData {
  id: string;
  name: string;
  charClass: CharacterClass;
  hairStyle: HairStyle;
  hairColor: string;
  eyeColor: string;
  level: number;
  xp: number;
  maxXp: number;
  gold: number;
  gems: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  energy: number;
  maxEnergy: number;
  title: string;
  guild: string;
  x: number;
  y: number;
  dir: Direction;
  createdAt: number;
}

export interface GameSettings {
  display: {
    displayMode: 'windowed' | 'fullscreen';
    screenShake: boolean;
    centerCharacter: boolean;
    fpsLimit: 30 | 60 | 0; // 0 = Max
    showFpsPing: boolean;
    othersEffects: 'full' | 'reduced' | 'off';
    partyHpBar: 'green' | 'cyan' | 'white';
    dayNight: boolean;
    aimLineColor: 'cyan' | 'yellow' | 'white';
    cameraZoom: number; // 0.45 to 2.2
  };
  audio: {
    musicVolume: number; // 0..100
    effectsVolume: number; // 0..100
  };
  controls: {
    moveScheme: 'wasd' | 'arrows' | 'both';
    virtualJoystick: 'auto' | 'on' | 'off';
    wheelZoom: boolean;
    zoomSpeed: number; // 50..200 (%)
    attackKey: string;
    blinkKey: string;
    meditateKey: string;
    recallKey: string;
  };
  general: {
    language: 'English' | 'Filipino';
    server: string;
    filterBadWords: boolean;
  };
  ads: {
    adGiftBox: boolean;
  };
}

export type ActiveModal =
  | null
  | 'menu'
  | 'settings'
  | 'map'
  | 'character'
  | 'attributes'
  | 'professions'
  | 'quests'
  | 'friends'
  | 'guild'
  | 'stable'
  | 'pet'
  | 'cosmetics'
  | 'title'
  | 'store'
  | 'rankings'
  | 'mailbox'
  | 'bag'
  | 'gifts';

export type SettingsTab = 'display' | 'audio' | 'controls' | 'general' | 'ads';

export interface ChatMessage {
  id: string;
  channel: 'Town' | 'Guild' | 'System';
  sender: string;
  text: string;
  time: string;
}

export const CLASS_INFO: Record<
  CharacterClass,
  {
    label: string;
    role: string;
    description: string;
    accent: string;
    hp: number;
    mp: number;
    energy: number;
    speed: number;
    stats: { str: number; agi: number; int: number; vit: number; dex: number };
  }
> = {
  warrior: {
    label: 'Warrior',
    role: 'Vanguard',
    description: 'Crimson-armored frontline fighter wielding a heavy greatsword.',
    accent: '#e04f47',
    hp: 680,
    mp: 260,
    energy: 120,
    speed: 146,
    stats: { str: 14, agi: 8, int: 6, vit: 14, dex: 8 },
  },
  mage: {
    label: 'Mage',
    role: 'Arcanist',
    description: 'Azure-robed spellcaster channeling energy through a crystal staff.',
    accent: '#4a96f5',
    hp: 490,
    mp: 560,
    energy: 100,
    speed: 138,
    stats: { str: 6, agi: 8, int: 16, vit: 9, dex: 11 },
  },
  archer: {
    label: 'Archer',
    role: 'Ranger',
    description: 'Emerald-cloaked scout armed with a keen crystal-carved bow.',
    accent: '#4bc477',
    hp: 540,
    mp: 340,
    energy: 140,
    speed: 158,
    stats: { str: 8, agi: 15, int: 8, vit: 9, dex: 15 },
  },
};

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'long', label: 'Long Hair' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'buzz', label: 'Buzz Cut' },
  { id: 'normal', label: 'Normal Hair Cut' },
];

export const HAIR_SWATCHES = [
  { name: 'Silver Frost', hex: '#d8e2f0' },
  { name: 'Raven Black', hex: '#282d38' },
  { name: 'Crimson Flame', hex: '#c83b3b' },
  { name: 'Sunburst Gold', hex: '#e5b84b' },
  { name: 'Emerald Leaf', hex: '#3e9f63' },
  { name: 'Sapphire Sky', hex: '#3b82d6' },
  { name: 'Violet Mist', hex: '#8856c9' },
  { name: 'Chestnut Oak', hex: '#7a4a2a' },
  { name: 'Sakura Rose', hex: '#e37ba4' },
  { name: 'Copper Ember', hex: '#d46c35' },
];

export const EYE_SWATCHES = [
  { name: 'Azure', hex: '#2b86f6' },
  { name: 'Emerald', hex: '#2fbf6b' },
  { name: 'Crimson', hex: '#e23b45' },
  { name: 'Amber Gold', hex: '#f0b22e' },
  { name: 'Amethyst', hex: '#9452f0' },
  { name: 'Obsidian', hex: '#3b4252' },
  { name: 'Cyan Frost', hex: '#2bd4e3' },
  { name: 'Rose Quartz', hex: '#eb5ca2' },
];

export const SERVERS = ['Emerald Bay', 'Crimson Reach', 'Azure Spire'];

export const DEFAULT_SETTINGS: GameSettings = {
  display: {
    displayMode: 'windowed',
    screenShake: false,
    centerCharacter: true,
    fpsLimit: 60,
    showFpsPing: true,
    othersEffects: 'reduced',
    partyHpBar: 'green',
    dayNight: false,
    aimLineColor: 'cyan',
    cameraZoom: 0.92,
  },
  audio: {
    musicVolume: 45,
    effectsVolume: 70,
  },
  controls: {
    moveScheme: 'both',
    virtualJoystick: 'auto',
    wheelZoom: true,
    zoomSpeed: 100,
    attackKey: 'Space',
    blinkKey: 'Shift',
    meditateKey: 'M',
    recallKey: 'R',
  },
  general: {
    language: 'English',
    server: 'Emerald Bay',
    filterBadWords: false,
  },
  ads: {
    adGiftBox: true,
  },
};

export const WORLD_WIDTH = 5600;
export const WORLD_HEIGHT = 4400;
export const TOWN_CENTER = { x: 2800, y: 2150 };
export const SPAWN_POINT = { x: 2800, y: 2430 };
