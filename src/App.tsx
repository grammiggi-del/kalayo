import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  ChevronDown,
  ChevronUp,
  Crown,
  FlaskConical,
  Gift,
  Lock,
  Mail,
  Map as MapIcon,
  Maximize2,
  Menu,
  MessageSquare,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  ScrollText,
  Send,
  Settings,
  Shield,
  Sparkles,
  Swords,
  Users,
  Wand2,
  Wind,
  Crosshair,
  ZoomIn,
} from 'lucide-react';
import {
  ActiveModal,
  CLASS_INFO,
  CharacterData,
  ChatMessage,
  DEFAULT_SETTINGS,
  GameSettings,
  HairStyle,
  SPAWN_POINT,
} from './game/types';
import { createTownWorld } from './game/worldMap';
import { gameAudio } from './game/audio';
import { CharacterCreator } from './components/CharacterCreator';
import { CharacterPortrait } from './components/CharacterPortrait';
import { GameCanvas, GameCanvasHandle, PlayerRuntimeState } from './components/GameCanvas';
import { Minimap } from './components/Minimap';
import { VirtualJoystick } from './components/VirtualJoystick';
import { MainMenuModal } from './components/MainMenuModal';
import { SettingsModal } from './components/SettingsModal';
import { SubPanelModal } from './components/SubPanelModal';
import { GooglePlayModal } from './components/GooglePlayModal';

const STORAGE_CHARS_KEY = 'eldergate_characters_v1';
const STORAGE_SETTINGS_KEY = 'eldergate_settings_v1';

const BAD_WORDS = ['damn', 'hell', 'shit', 'fuck', 'bitch', 'asshole', 'gago', 'puta', 'tanga'];

function filterProfanity(text: string): string {
  let out = text;
  for (const word of BAD_WORDS) {
    const rx = new RegExp(`\\b${word}\\b`, 'gi');
    out = out.replace(rx, '*'.repeat(word.length));
  }
  return out;
}

function loadStoredCharacters(): CharacterData[] {
  try {
    const raw = localStorage.getItem(STORAGE_CHARS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const p = JSON.parse(raw);
    return {
      display: { ...DEFAULT_SETTINGS.display, ...(p.display ?? {}) },
      audio: { ...DEFAULT_SETTINGS.audio, ...(p.audio ?? {}) },
      controls: { ...DEFAULT_SETTINGS.controls, ...(p.controls ?? {}) },
      general: { ...DEFAULT_SETTINGS.general, ...(p.general ?? {}) },
      ads: { ...DEFAULT_SETTINGS.ads, ...(p.ads ?? {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [characters, setCharacters] = useState<CharacterData[]>(loadStoredCharacters);
  const [activeCharId, setActiveCharId] = useState<string | null>(null);
  const [screen, setScreen] = useState<'select' | 'playing'>('select');
  const [settings, setSettings] = useState<GameSettings>(loadStoredSettings);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [district, setDistrict] = useState('Tri-Tree Plaza');
  const [fpsPing, setFpsPing] = useState({ fps: 60, ping: 24 });
  const [quickExpanded, setQuickExpanded] = useState(false);
  const [leftTab, setLeftTab] = useState<'quests' | 'party' | null>(null);
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [assetsPct, setAssetsPct] = useState(0);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [googlePlayOpen, setGooglePlayOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'sys_1',
      channel: 'System',
      sender: 'Eldergate',
      text: 'Welcome to Tri-Tree Sanctuary! Explore freely or use mouse wheel / +/- to zoom.',
      time: nowTime(),
    },
  ]);

  const world = useMemo(() => createTownWorld(), []);
  const joystickRef = useRef({ x: 0, y: 0 });
  const canvasApiRef = useRef<GameCanvasHandle | null>(null);

  const activeChar = useMemo(
    () => characters.find((c) => c.id === activeCharId) ?? null,
    [characters, activeCharId]
  );

  const playerStateRef = useRef<PlayerRuntimeState>({
    x: SPAWN_POINT.x,
    y: SPAWN_POINT.y,
    dir: 'front',
    moving: false,
    meditating: false,
    hp: 680,
    mp: 260,
    energy: 120,
  });

  const [hudPos, setHudPos] = useState({
    x: SPAWN_POINT.x,
    y: SPAWN_POINT.y,
    hp: 680,
    mp: 260,
    energy: 120,
    meditating: false,
  });

  useEffect(() => {
    setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHARS_KEY, JSON.stringify(characters));
    } catch {
      // ignore storage quota
    }
  }, [characters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    gameAudio.setVolumes(settings.audio.musicVolume, settings.audio.effectsVolume);
  }, [settings]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        showToast('Fullscreen is not supported in this frame.');
      });
      setSettings((prev) => ({
        ...prev,
        display: { ...prev.display, displayMode: 'fullscreen' },
      }));
    } else {
      document.exitFullscreen?.().catch(() => {});
      setSettings((prev) => ({
        ...prev,
        display: { ...prev.display, displayMode: 'windowed' },
      }));
    }
  }, [showToast]);

  const enterWorld = useCallback((char: CharacterData) => {
    setActiveCharId(char.id);
    playerStateRef.current = {
      x: char.x,
      y: char.y,
      dir: char.dir,
      moving: false,
      meditating: false,
      hp: char.hp,
      mp: char.mp,
      energy: char.energy,
    };
    setHudPos({
      x: char.x,
      y: char.y,
      hp: char.hp,
      mp: char.mp,
      energy: char.energy,
      meditating: false,
    });
    setActiveModal(null);
    setScreen('playing');
  }, []);

  const handleCreateCharacter = useCallback(
    (char: CharacterData) => {
      setCharacters((prev) => [...prev, char]);
      enterWorld(char);
    },
    [enterWorld]
  );

  const handleDeleteCharacter = useCallback((id: string) => {
    setCharacters((prev) => prev.filter((c) => c.id !== id));
    if (activeCharId === id) {
      setActiveCharId(null);
      setActiveModal(null);
      setScreen('select');
    }
  }, [activeCharId]);

  const handleZoomChange = useCallback((zoom: number) => {
    setSettings((prev) => ({
      ...prev,
      display: { ...prev.display, cameraZoom: zoom },
    }));
  }, []);

  const handleFpsPingUpdate = useCallback((fps: number, ping: number) => {
    setFpsPing({ fps, ping });
  }, []);

  const handlePlayerTick = useCallback(
    (patch: {
      hp: number;
      mp: number;
      energy: number;
      x: number;
      y: number;
      dir: CharacterData['dir'];
      meditating: boolean;
    }) => {
      setHudPos({
        x: patch.x,
        y: patch.y,
        hp: patch.hp,
        mp: patch.mp,
        energy: patch.energy,
        meditating: patch.meditating,
      });
      setCharacters((prev) =>
        prev.map((c) =>
          c.id === activeCharId
            ? { ...c, hp: patch.hp, mp: patch.mp, energy: patch.energy, x: patch.x, y: patch.y, dir: patch.dir }
            : c
        )
      );
    },
    [activeCharId]
  );

  const handleUpdateAppearance = useCallback(
    (patch: { hairStyle?: HairStyle; hairColor?: string; eyeColor?: string }) => {
      setCharacters((prev) =>
        prev.map((c) => (c.id === activeCharId ? { ...c, ...patch } : c))
      );
    },
    [activeCharId]
  );

  const handleClaimGift = useCallback(() => {
    gameAudio.playChime();
    setCharacters((prev) =>
      prev.map((c) => (c.id === activeCharId ? { ...c, gems: c.gems + 1 } : c))
    );
    showToast('Received +1 Gem!');
  }, [activeCharId, showToast]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = chatInput.trim();
    if (!raw || !activeChar) return;
    const text = settings.general.filterBadWords ? filterProfanity(raw) : raw;
    setMessages((prev) => [
      ...prev.slice(-24),
      {
        id: `msg_${Date.now()}`,
        channel: 'Town',
        sender: activeChar.name,
        text,
        time: nowTime(),
      },
    ]);
    setChatInput('');
    gameAudio.playClick();
  };

  // Global hotkeys (Escape menu, Tab map)
  useEffect(() => {
    if (screen !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        setActiveModal((prev) => (prev ? null : 'menu'));
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setActiveModal((prev) => (prev === 'map' ? null : 'map'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen]);

  const showJoystick =
    settings.controls.virtualJoystick === 'on' ||
    (settings.controls.virtualJoystick === 'auto' && isTouchDevice);

  if (screen === 'select' || !activeChar) {
    return (
      <>
        <CharacterCreator
          characters={characters}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onOpenGooglePlay={() => setGooglePlayOpen(true)}
          onEnterWorld={enterWorld}
          onCreateCharacter={handleCreateCharacter}
          onDeleteCharacter={handleDeleteCharacter}
        />
        {googlePlayOpen && (
          <GooglePlayModal
            characters={characters}
            onClose={() => setGooglePlayOpen(false)}
            onImportCharacters={(imported) => setCharacters(imported)}
          />
        )}
      </>
    );
  }

  const cls = CLASS_INFO[activeChar.charClass];
  const hpPct = Math.round((hudPos.hp / Math.max(1, activeChar.maxHp)) * 100);
  const mpPct = Math.round((hudPos.mp / Math.max(1, activeChar.maxMp)) * 100);
  const enPct = Math.round((hudPos.energy / Math.max(1, activeChar.maxEnergy)) * 100);
  const xpPct = Math.round((activeChar.xp / Math.max(1, activeChar.maxXp)) * 100);
  const zoomPct = Math.round(settings.display.cameraZoom * 100);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#2b4222]">
      {/* LIVE FULL-VIEWPORT TOWN CANVAS */}
      <GameCanvas
        character={activeChar}
        world={world}
        settings={settings}
        joystickRef={joystickRef}
        playerStateRef={playerStateRef}
        onDistrictChange={setDistrict}
        onZoomChange={handleZoomChange}
        onFpsPingUpdate={handleFpsPingUpdate}
        onPlayerTick={handlePlayerTick}
        onAssetsReady={setAssetsPct}
        apiRef={canvasApiRef}
      />

      {/* Quick asset loading indicator only until complete */}
      {assetsPct < 100 && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center">
          <div className="rpg-btn-dark rounded-lg px-4 py-1.5 text-xs font-bold text-[#f9e5b2]">
            Loading town assets... {assetsPct}%
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center">
          <div className="rounded-xl border-2 border-[#e2b862] bg-[#2e1e12]/92 px-4 py-2 text-xs font-bold text-[#fff0c6] shadow-lg">
            {toast}
          </div>
        </div>
      )}

      {/* ==================== TOP-LEFT HUD CLUSTER ==================== */}
      <div className="pointer-events-none fixed top-2.5 left-2.5 z-20 flex flex-col gap-1.5 sm:top-3 sm:left-3">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border-2 border-[#d9ae54] bg-gradient-to-b from-[#4a311e]/92 to-[#2e1e12]/92 p-1.5 pr-3 shadow-lg">
          {/* Portrait + Level Badge */}
          <button
            type="button"
            onClick={() => {
              gameAudio.playClick();
              setActiveModal('character');
            }}
            className="relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[#f0c766] bg-[#241810] sm:h-14 sm:w-14"
          >
            <CharacterPortrait
              hairStyle={activeChar.hairStyle}
              hairColor={activeChar.hairColor}
              eyeColor={activeChar.eyeColor}
              size={50}
            />
            <span className="font-mono-num absolute -bottom-0.5 right-0 rounded-full border border-[#2b1a0c] bg-[#e2ad38] px-1.5 text-[10px] font-bold leading-tight text-[#251608]">
              {activeChar.level}
            </span>
          </button>

          {/* Name & Bars */}
          <div className="flex w-[142px] flex-col gap-1 sm:w-[172px]">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="truncate font-bold text-[#fff1cc]">{activeChar.name}</span>
              <span className="shrink-0 text-[10px] font-semibold" style={{ color: cls.accent }}>
                {cls.label}
              </span>
            </div>

            {/* HP */}
            <BarRow value={hpPct} text={`${hudPos.hp}/${activeChar.maxHp}`} gradient="from-[#e05744] to-[#b52c22]" />
            {/* MP */}
            <BarRow value={mpPct} text={`${hudPos.mp}/${activeChar.maxMp}`} gradient="from-[#4a9eff] to-[#235fb8]" />
            {/* Energy */}
            <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#1a1008] bg-[#21150c]">
              <div
                className="h-full bg-gradient-to-r from-[#f0cb51] to-[#c99124]"
                style={{ width: `${enPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Location / Channel Line */}
        <div className="pointer-events-auto inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#1d140d]/72 px-2.5 py-1 text-[11px] font-bold text-[#9df098] backdrop-blur-[2px]">
          <span>{district}</span>
          <span className="text-[#c9b48a]">·</span>
          <span className="text-[#e7f5e6]">Peaceful 1/1</span>
        </div>

        {/* Collapsible Quests / Party tabs matching video */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              gameAudio.playClick();
              setLeftTab((t) => (t === 'quests' ? null : 'quests'));
            }}
            className="cursor-pointer rounded-lg border border-[#caa04a]/80 bg-[#2a1d13]/82 px-2.5 py-1 text-[11px] font-bold text-[#f4e2b8] hover:bg-[#3d2b1d]"
          >
            Quests (0)
          </button>
          <button
            type="button"
            onClick={() => {
              gameAudio.playClick();
              setLeftTab((t) => (t === 'party' ? null : 'party'));
            }}
            className="cursor-pointer rounded-lg border border-[#caa04a]/80 bg-[#2a1d13]/82 px-2.5 py-1 text-[11px] font-bold text-[#f4e2b8] hover:bg-[#3d2b1d]"
          >
            Party
          </button>
        </div>

        {leftTab && (
          <div className="pointer-events-auto w-[195px] rounded-xl border border-[#caa04a]/75 bg-[#241810]/82 px-3 py-2 text-[11px] text-[#e5d1a6] backdrop-blur-[2px]">
            {leftTab === 'quests'
              ? 'No active quests. NPCs and quests are not placed yet.'
              : 'Solo exploration mode. No party members online.'}
          </div>
        )}
      </div>

      {/* ==================== TOP-RIGHT HUD CLUSTER ==================== */}
      <div className="pointer-events-none fixed top-2.5 right-2.5 z-20 flex flex-col items-end gap-2 sm:top-3 sm:right-3">
        <div className="flex items-start gap-2">
          {/* Quick Action Buttons (expandable row echoing 00:08!) */}
          <div className="pointer-events-auto flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5">
              <HudCircleBtn
                label="Quests"
                onClick={() => setActiveModal('quests')}
                icon={<ScrollText className="h-4 w-4" />}
              />
              <HudCircleBtn
                label="Map"
                onClick={() => setActiveModal('map')}
                icon={<MapIcon className="h-4 w-4" />}
              />
              <HudCircleBtn
                label="Bag"
                onClick={() => setActiveModal('bag')}
                icon={<Backpack className="h-4 w-4" />}
              />
              <HudCircleBtn
                label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                onClick={toggleFullscreen}
                icon={isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              />
              <HudCircleBtn
                label="Menu"
                onClick={() => setActiveModal('menu')}
                icon={<Menu className="h-4 w-4" />}
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Toggle quick bar"
                onClick={() => {
                  gameAudio.playClick();
                  setQuickExpanded((v) => !v);
                }}
                className="rpg-btn-dark flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#f4d78d]"
              >
                {quickExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>

              {quickExpanded && (
                <>
                  <HudCircleBtn
                    label="Cosmetics"
                    small
                    onClick={() => setActiveModal('cosmetics')}
                    icon={<Sparkles className="h-3.5 w-3.5" />}
                  />
                  <HudCircleBtn
                    label="Rankings"
                    small
                    onClick={() => setActiveModal('rankings')}
                    icon={<Crown className="h-3.5 w-3.5" />}
                  />
                  <HudCircleBtn
                    label="Mail"
                    small
                    onClick={() => setActiveModal('mailbox')}
                    icon={<Mail className="h-3.5 w-3.5" />}
                  />
                  <HudCircleBtn
                    label="Friends"
                    small
                    onClick={() => setActiveModal('friends')}
                    icon={<Users className="h-3.5 w-3.5" />}
                  />
                  <HudCircleBtn
                    label="Guild"
                    small
                    onClick={() => setActiveModal('guild')}
                    icon={<Shield className="h-3.5 w-3.5" />}
                  />
                  <HudCircleBtn
                    label="Settings"
                    small
                    onClick={() => setActiveModal('settings')}
                    icon={<Settings className="h-3.5 w-3.5" />}
                  />
                </>
              )}
            </div>

            {/* Optional Gift Box (Settings → Ads) */}
            {settings.ads.adGiftBox && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playClick();
                  setActiveModal('gifts');
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#e2b862] bg-gradient-to-b from-[#9c324a] to-[#6a1f31] px-2.5 py-1 text-[11px] font-bold text-[#ffebc2] shadow hover:brightness-110"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>Gifts</span>
              </button>
            )}
          </div>

          {/* Square Live Minimap + Camera Zoom In / Out bar */}
          <div className="pointer-events-auto flex flex-col items-center gap-1.5">
            <div className="overflow-hidden rounded-xl border-3 border-[#d9ae54] bg-[#24391d] shadow-xl">
              <Minimap
                world={world}
                playerX={hudPos.x}
                playerY={hudPos.y}
                size={108}
                onExpand={() => {
                  gameAudio.playClick();
                  setActiveModal('map');
                }}
              />
            </div>

            {/* DEDICATED CAMERA ZOOM IN / OUT CONTROLS */}
            <div className="flex items-center gap-1 rounded-xl border-2 border-[#d4a84e] bg-[#2e1e12]/90 px-1.5 py-1 shadow">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  gameAudio.playClick();
                  handleZoomChange(Math.max(0.32, +(settings.display.cameraZoom - 0.14).toFixed(2)));
                }}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-[#4c331f] text-[#f9e4ad] hover:bg-[#66452a]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Reset camera zoom"
                onClick={() => {
                  gameAudio.playClick();
                  handleZoomChange(0.92);
                }}
                className="font-mono-num flex min-w-[44px] cursor-pointer items-center justify-center gap-0.5 text-[10px] font-bold text-[#fbe5b0]"
              >
                <ZoomIn className="h-3 w-3 opacity-80" />
                <span>{zoomPct}%</span>
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => {
                  gameAudio.playClick();
                  handleZoomChange(Math.min(2.2, +(settings.display.cameraZoom + 0.14).toFixed(2)));
                }}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-[#4c331f] text-[#f9e4ad] hover:bg-[#66452a]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Recall button matching top-right cluster */}
        <div className="pointer-events-auto flex items-center gap-2 pr-1">
          <button
            type="button"
            onClick={() => {
              canvasApiRef.current?.triggerRecall();
              showToast('Recalled to Magical Fountain');
            }}
            className="rpg-btn-dark flex h-11 w-11 cursor-pointer flex-col items-center justify-center rounded-full text-[#e8f6ff] hover:brightness-110"
            title="Recall to Fountain (R)"
          >
            <RotateCcw className="h-4 w-4 text-[#7ee3ff]" />
            <span className="text-[8px] font-bold leading-none">Recall</span>
          </button>
        </div>
      </div>

      {/* ==================== BOTTOM-LEFT HUD CLUSTER (Joystick + EXP + FPS/Ping) ==================== */}
      <div className="pointer-events-none fixed bottom-6 left-3 z-20 flex flex-col items-start gap-2 sm:bottom-7 sm:left-4">
        {showJoystick && (
          <div className="pointer-events-auto">
            <VirtualJoystick vectorRef={joystickRef} size={112} />
          </div>
        )}
        {!showJoystick && (
          <div className="rounded-lg bg-[#1d140d]/65 px-2.5 py-1 text-[10px] font-semibold text-[#e5d2a7] backdrop-blur-[2px]">
            WASD / Arrows / Click to move · Wheel to zoom
          </div>
        )}
      </div>

      {/* ==================== BOTTOM-CENTER CHAT + 4 QUICK SLOTS ==================== */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex items-end justify-center px-3 sm:bottom-6">
        <div className="pointer-events-auto flex max-w-[540px] flex-1 items-end gap-2">
          {/* Translucent Chat Box */}
          <div className="hidden min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#caa04a]/65 bg-[#1b140f]/72 backdrop-blur-[2px] sm:flex">
            {chatOpen && (
              <div className="rpg-scroll max-h-[82px] space-y-0.5 overflow-y-auto px-2.5 py-1.5 text-[11px] leading-snug">
                {messages.map((m) => (
                  <div key={m.id} className="break-words">
                    <span
                      className={
                        m.channel === 'System'
                          ? 'font-bold text-[#9cf29b]'
                          : 'font-bold text-[#f7d574]'
                      }
                    >
                      [{m.channel}] {m.sender}:
                    </span>{' '}
                    <span className="text-[#f5eedc]">{m.text}</span>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleSendChat} className="flex items-center border-t border-[#caa04a]/35">
              <button
                type="button"
                aria-label="Toggle chat log"
                onClick={() => setChatOpen((v) => !v)}
                className="cursor-pointer px-2 py-1.5 text-[#dfc48a] hover:text-white"
              >
                <MessageSquare className="h-3.5 w-3.5" />
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Chat in Eldergate..."
                className="min-w-0 flex-1 bg-transparent py-1 text-[11px] text-[#fff6df] placeholder-[#b9a582] outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="cursor-pointer px-2 py-1.5 text-[#f2cb72] hover:text-white"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* 4 Quick Potion/Utility Circles */}
          <div className="mx-auto flex items-center gap-1.5 sm:mx-0">
            <QuickSlot
              color="#d94545"
              label="HP"
              onClick={() => {
                gameAudio.playChime();
                playerStateRef.current.hp = activeChar.maxHp;
                showToast('HP restored');
              }}
            />
            <QuickSlot
              color="#3a89e8"
              label="MP"
              onClick={() => {
                gameAudio.playChime();
                playerStateRef.current.mp = activeChar.maxMp;
                showToast('MP restored');
              }}
            />
            <QuickSlot
              color="#636b75"
              empty
              onClick={() => showToast('Empty quick slot')}
            />
            <QuickSlot
              color="#636b75"
              empty
              onClick={() => showToast('Empty quick slot')}
            />
          </div>
        </div>
      </div>

      {/* ==================== BOTTOM-RIGHT COMBAT WHEEL (No Skills Yet!) ==================== */}
      <div className="pointer-events-none fixed right-3 bottom-6 z-20 flex items-end gap-2.5 sm:right-4 sm:bottom-7">
        {/* Blink & Meditate utility buttons */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <button
            type="button"
            onClick={() => canvasApiRef.current?.triggerBlink()}
            className="rpg-btn-dark flex h-12 w-12 cursor-pointer flex-col items-center justify-center rounded-full text-[#ffe8a3] hover:brightness-110 active:scale-95"
            title="Blink dash (Shift)"
          >
            <Wind className="h-4 w-4 text-[#ffd75e]" />
            <span className="text-[9px] font-bold">Blink</span>
          </button>
          <button
            type="button"
            onClick={() => canvasApiRef.current?.toggleMeditate()}
            className={`rpg-btn-dark flex h-12 w-12 cursor-pointer flex-col items-center justify-center rounded-full hover:brightness-110 active:scale-95 ${
              hudPos.meditating ? 'ring-2 ring-[#7de8ff]' : ''
            }`}
            title="Meditate (M)"
          >
            <Sparkles className={`h-4 w-4 ${hudPos.meditating ? 'text-[#7de8ff]' : 'text-[#89d4ff]'}`} />
            <span className="text-[8px] font-bold text-[#e6f5ff]">
              {hudPos.meditating ? 'Active' : 'Meditate'}
            </span>
          </button>
        </div>

        {/* 4 Locked Empty Skill Slots Arc + Large ATTACK button */}
        <div className="pointer-events-auto relative h-[156px] w-[156px]">
          {/* Arc positions matching the video's wheel layout — intentionally locked ("no skills yet") */}
          <LockedSkillSlot top={0} left={58} onClick={() => showToast('No skills yet')} />
          <LockedSkillSlot top={16} left={12} onClick={() => showToast('No skills yet')} />
          <LockedSkillSlot top={60} left={0} onClick={() => showToast('No skills yet')} />
          <LockedSkillSlot top={104} left={14} onClick={() => showToast('No skills yet')} />

          {/* Main ATTACK button */}
          <button
            type="button"
            onClick={() => canvasApiRef.current?.triggerAttack()}
            className="rpg-gold-frame absolute right-1 bottom-1 flex h-[86px] w-[86px] cursor-pointer flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#5d3d25] to-[#2c1c10] text-[#ffe9b3] shadow-2xl transition-transform hover:brightness-110 active:scale-95"
            title="Basic Attack (Space / J)"
          >
            {activeChar.charClass === 'warrior' && <Swords className="h-8 w-8 text-[#ff665c]" />}
            {activeChar.charClass === 'mage' && <Wand2 className="h-8 w-8 text-[#63bcff]" />}
            {activeChar.charClass === 'archer' && <Crosshair className="h-8 w-8 text-[#6be384]" />}
            <span className="mt-0.5 text-[10px] font-extrabold tracking-wider">ATTACK</span>
          </button>
        </div>
      </div>

      {/* ==================== BOTTOM FULL-WIDTH SLIM EXP BAR + FPS/PING ==================== */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex h-4 items-center border-t border-[#1e1209] bg-[#1a120b]/90 px-2">
        <span className="font-mono-num mr-2 text-[9px] font-bold text-[#ffd773]">
          LV.{activeChar.level}
        </span>
        <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#2e2116]">
          <div
            className="h-full bg-gradient-to-r from-[#d49824] to-[#f8db6d]"
            style={{ width: `${Math.max(2, xpPct)}%` }}
          />
        </div>
        <span className="font-mono-num ml-2 text-[9px] font-bold text-[#f2dfb0]">{xpPct}%</span>
        {settings.display.showFpsPing && (
          <span className="font-mono-num ml-3 text-[9px] font-semibold text-[#c9b48a]">
            {fpsPing.fps} fps · {fpsPing.ping} ms
          </span>
        )}
      </div>

      {/* ==================== MODALS ==================== */}
      {activeModal === 'menu' && (
        <MainMenuModal
          character={activeChar}
          onClose={() => setActiveModal(null)}
          onOpenModal={(m) => setActiveModal(m)}
          onSwitchCharacter={() => {
            setActiveModal(null);
            setScreen('select');
          }}
          onSignOut={() => {
            setActiveModal(null);
            setActiveCharId(null);
            setScreen('select');
          }}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdate={setSettings}
          onClose={() => setActiveModal(null)}
          onSwitchAccount={() => {
            setActiveModal(null);
            setScreen('select');
          }}
          onOpenGooglePlay={() => setGooglePlayOpen(true)}
          onDeleteCharacter={() => handleDeleteCharacter(activeChar.id)}
          onQuit={() => {
            setActiveModal(null);
            setScreen('select');
          }}
        />
      )}

      {googlePlayOpen && (
        <GooglePlayModal
          characters={characters}
          onClose={() => setGooglePlayOpen(false)}
          onImportCharacters={(imported) => setCharacters(imported)}
        />
      )}

      {activeModal && activeModal !== 'menu' && activeModal !== 'settings' && (
        <SubPanelModal
          modal={activeModal}
          character={activeChar}
          world={world}
          playerX={hudPos.x}
          playerY={hudPos.y}
          onClose={() => setActiveModal(null)}
          onUpdateAppearance={handleUpdateAppearance}
          onWarp={(x, y) => canvasApiRef.current?.teleportTo(x, y)}
          onClaimGift={handleClaimGift}
        />
      )}
    </div>
  );
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const BarRow: React.FC<{ value: number; text: string; gradient: string }> = ({
  value,
  text,
  gradient,
}) => (
  <div className="relative h-3.5 w-full overflow-hidden rounded-full border border-[#1a1008] bg-[#21150c]">
    <div
      className={`h-full bg-gradient-to-r ${gradient} transition-all duration-150`}
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
    <span className="font-mono-num absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">
      {text}
    </span>
  </div>
);

const HudCircleBtn: React.FC<{
  label: string;
  icon: React.ReactNode;
  small?: boolean;
  onClick: () => void;
}> = ({ label, icon, small = false, onClick }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={() => {
      gameAudio.playClick();
      onClick();
    }}
    className={`rpg-btn-dark flex cursor-pointer items-center justify-center rounded-full text-[#f8e2aa] transition-transform hover:brightness-115 active:scale-95 ${
      small ? 'h-8 w-8' : 'h-10 w-10'
    }`}
  >
    {icon}
  </button>
);

const QuickSlot: React.FC<{
  color: string;
  label?: string;
  empty?: boolean;
  onClick: () => void;
}> = ({ color, label, empty, onClick }) => (
  <button
    type="button"
    onClick={() => {
      gameAudio.playClick();
      onClick();
    }}
    className="rpg-btn-dark flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:brightness-115 active:scale-95"
  >
    {empty ? (
      <span className="h-2.5 w-2.5 rounded-full bg-[#6d5c4c]/45" />
    ) : (
      <div className="relative flex flex-col items-center justify-center">
        <FlaskConical className="h-4 w-4" style={{ color }} />
        {label && <span className="text-[7px] font-bold leading-none text-[#f4e4c2]">{label}</span>}
      </div>
    )}
  </button>
);

const LockedSkillSlot: React.FC<{ top: number; left: number; onClick: () => void }> = ({
  top,
  left,
  onClick,
}) => (
  <button
    type="button"
    title="Skill slot (locked — no skills yet)"
    aria-label="Locked skill slot"
    onClick={() => {
      gameAudio.playClick();
      onClick();
    }}
    style={{ top, left }}
    className="absolute flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-[#a88240]/85 bg-[#2a1d13]/72 text-[#c2a46d] shadow hover:brightness-110"
  >
    <Lock className="h-3.5 w-3.5 opacity-80" />
  </button>
);
