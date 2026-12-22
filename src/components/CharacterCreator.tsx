import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Maximize2,
  Minimize2,
  Plus,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  CLASS_INFO,
  CharacterClass,
  CharacterData,
  Direction,
  EYE_SWATCHES,
  HAIR_STYLES,
  HAIR_SWATCHES,
  HairStyle,
  SPAWN_POINT,
} from '../game/types';
import { drawModularCharacter, preloadCharacterSprites } from '../game/spriteEngine';
import { gameAudio } from '../game/audio';
import { CharacterPortrait } from './CharacterPortrait';

interface CharacterCreatorProps {
  characters: CharacterData[];
  initialMode?: 'select' | 'create';
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenGooglePlay: () => void;
  onEnterWorld: (char: CharacterData) => void;
  onCreateCharacter: (char: CharacterData) => void;
  onDeleteCharacter: (id: string) => void;
}

const DIRECTIONS: Direction[] = ['front', 'right', 'back', 'left'];
const CLASSES: CharacterClass[] = ['warrior', 'mage', 'archer'];

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({
  characters,
  initialMode = 'select',
  isFullscreen,
  onToggleFullscreen,
  onOpenGooglePlay,
  onEnterWorld,
  onCreateCharacter,
  onDeleteCharacter,
}) => {
  const [mode, setMode] = useState<'select' | 'create'>(
    characters.length === 0 ? 'create' : initialMode
  );
  const [selectedId, setSelectedId] = useState<string>(characters[0]?.id ?? '');
  const [name, setName] = useState('');
  const [charClass, setCharClass] = useState<CharacterClass>('warrior');
  const [hairStyle, setHairStyle] = useState<HairStyle>('normal');
  const [hairColor, setHairColor] = useState(HAIR_SWATCHES[0].hex);
  const [eyeColor, setEyeColor] = useState(EYE_SWATCHES[0].hex);
  const [dirIdx, setDirIdx] = useState(0);
  const [spritesReady, setSpritesReady] = useState(false);
  const [error, setError] = useState('');

  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    preloadCharacterSprites().then(() => {
      if (active) setSpritesReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (characters.length > 0 && !characters.some((c) => c.id === selectedId)) {
      setSelectedId(characters[0].id);
    }
  }, [characters, selectedId]);

  const activeChar =
    mode === 'select' ? characters.find((c) => c.id === selectedId) ?? characters[0] : null;

  // Animated turntable preview canvas
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.78;
      const grad = ctx.createRadialGradient(cx, cy - 20, 12, cx, cy - 20, 150);
      const accent =
        mode === 'select' && activeChar
          ? CLASS_INFO[activeChar.charClass].accent
          : CLASS_INFO[charClass].accent;
      grad.addColorStop(0, `${accent}44`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(218, 198, 160, 0.16)';
      ctx.strokeStyle = 'rgba(226, 184, 98, 0.48)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 88, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const previewClass = mode === 'select' && activeChar ? activeChar.charClass : charClass;
      const previewHair = mode === 'select' && activeChar ? activeChar.hairStyle : hairStyle;
      const previewHairColor = mode === 'select' && activeChar ? activeChar.hairColor : hairColor;
      const previewEyeColor = mode === 'select' && activeChar ? activeChar.eyeColor : eyeColor;
      const bob = Math.sin(t * 2.8) * 2.2;

      drawModularCharacter(ctx, {
        x: cx,
        y: cy + 4,
        charClass: previewClass,
        hairStyle: previewHair,
        hairColor: previewHairColor,
        eyeColor: previewEyeColor,
        dir: DIRECTIONS[dirIdx],
        scale: 2.35,
        bobOffset: bob,
      });

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode, activeChar, charClass, hairStyle, hairColor, eyeColor, dirIdx, spritesReady]);

  const handleConfirmCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Enter a character name (at least 2 letters).');
      return;
    }
    if (trimmed.length > 16) {
      setError('Name must be 16 characters or fewer.');
      return;
    }
    const cls = CLASS_INFO[charClass];
    const created: CharacterData = {
      id: `char_${Date.now()}`,
      name: trimmed,
      charClass,
      hairStyle,
      hairColor,
      eyeColor,
      level: 1,
      xp: 0,
      maxXp: 100,
      gold: 0,
      gems: 2,
      hp: cls.hp,
      maxHp: cls.hp,
      mp: cls.mp,
      maxMp: cls.mp,
      energy: cls.energy,
      maxEnergy: cls.energy,
      title: 'Town Explorer',
      guild: 'Tri-Tree Haven',
      x: SPAWN_POINT.x,
      y: SPAWN_POINT.y,
      dir: 'front',
      createdAt: Date.now(),
    };
    setError('');
    gameAudio.unlock();
    gameAudio.playChime();
    onCreateCharacter(created);
  };

  const clsInfo = CLASS_INFO[charClass];

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#16111e] p-3 sm:p-6">
      {/* Dramatic Mystical Fortress Town Backdrop */}
      <img
        src="/assets/sprites/backdrop_fortress.jpg"
        alt=""
        className="pixelated pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#171022]/65 via-[#181022]/45 to-[#120b1a]/82" />

      <div className="rpg-panel rpg-gold-frame relative z-10 flex max-h-[94vh] w-full max-w-[1060px] flex-col overflow-hidden rounded-2xl">
        {/* Top Banner Header with immediate Fullscreen + Google Play controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2b1a0e] bg-[#3f2817]/95 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold tracking-wide text-[#f7e2aa] sm:text-xl whitespace-nowrap">
              Eldergate Online
            </span>
            <span className="hidden text-xs text-[#cbb082] sm:inline">
              {mode === 'select' ? 'Select Character' : 'Create Character'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                gameAudio.playClick();
                onOpenGooglePlay();
              }}
              className="rpg-btn-green flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white whitespace-nowrap hover:brightness-105"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>Google Play</span>
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playClick();
                onToggleFullscreen();
              }}
              className="rpg-btn-teal flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white whitespace-nowrap hover:brightness-105"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
            </button>
            {characters.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playClick();
                  setMode(mode === 'select' ? 'create' : 'select');
                  setError('');
                }}
                className="rpg-tile cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold text-[#3b2514] whitespace-nowrap"
              >
                {mode === 'select' ? '+ New' : 'Roster'}
              </button>
            )}
          </div>
        </div>

        {/* Main Split Content */}
        <div className="rpg-scroll grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 md:grid-cols-[360px_1fr] md:gap-5 md:p-5">
          {/* Left: Live 4-Direction Turntable Preview */}
          <div className="flex flex-col items-center justify-between rounded-xl border-2 border-[#2d1c10] bg-[#2a1c12]/90 p-4">
            <div className="text-center">
              <div className="font-display text-xl font-bold text-[#f9e7ba]">
                {mode === 'select' && activeChar
                  ? activeChar.name
                  : name.trim() || 'Unnamed Hero'}
              </div>
              <div className="mt-0.5 text-xs text-[#ceb58a]">
                {mode === 'select' && activeChar
                  ? `Lv. ${activeChar.level} · ${CLASS_INFO[activeChar.charClass].label} · ${activeChar.guild}`
                  : `${clsInfo.label} · ${clsInfo.role}`}
              </div>
            </div>

            <div className="relative my-2 flex h-[280px] w-full items-center justify-center sm:h-[300px]">
              <canvas
                ref={previewRef}
                width={320}
                height={300}
                className="pixelated h-full w-auto max-w-full"
              />
            </div>

            {/* Rotate Character Controls */}
            <div className="flex w-full items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Rotate left"
                onClick={() => {
                  gameAudio.playClick();
                  setDirIdx((i) => (i + 3) % 4);
                }}
                className="rpg-btn-dark flex h-10 w-10 items-center justify-center rounded-lg text-[#f7e2aa] hover:brightness-110 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playClick();
                  setDirIdx((i) => (i + 1) % 4);
                }}
                className="rpg-btn-dark flex h-10 items-center gap-2 rounded-lg px-4 text-xs font-semibold uppercase tracking-wider text-[#f7e2aa] hover:brightness-110 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>{DIRECTIONS[dirIdx]}</span>
              </button>
              <button
                type="button"
                aria-label="Rotate right"
                onClick={() => {
                  gameAudio.playClick();
                  setDirIdx((i) => (i + 1) % 4);
                }}
                className="rpg-btn-dark flex h-10 w-10 items-center justify-center rounded-lg text-[#f7e2aa] hover:brightness-110 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Right: Either Roster Select OR Character Creator */}
          {mode === 'select' ? (
            <div className="rpg-parchment flex flex-col justify-between gap-4 rounded-xl p-4 sm:p-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#3b2514]">
                  Your Characters
                </h2>
                <p className="mt-0.5 text-xs text-[#6d4d2c]">
                  Choose a hero to enter Eldergate Town or create a new character.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {characters.map((ch) => {
                    const isSel = ch.id === activeChar?.id;
                    return (
                      <div
                        key={ch.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          gameAudio.playClick();
                          setSelectedId(ch.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(ch.id);
                          }
                        }}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-all ${
                          isSel
                            ? 'border-[#c48b28] bg-[#fff8e6] shadow-md'
                            : 'border-[#b89564] bg-[#eddab6]/70 hover:bg-[#f5e7ca]'
                        }`}
                      >
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#7b5228] bg-[#2c1f16]">
                          <CharacterPortrait
                            hairStyle={ch.hairStyle}
                            hairColor={ch.hairColor}
                            eyeColor={ch.eyeColor}
                            size={52}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-bold text-[#2e1c0e]">{ch.name}</div>
                          <div className="text-xs text-[#6e4c2a]">
                            Lv. {ch.level} · {CLASS_INFO[ch.charClass].label}
                          </div>
                          <div className="text-[11px] text-[#8a653c]">
                            {ch.hairStyle === 'normal'
                              ? 'Normal Cut'
                              : ch.hairStyle.charAt(0).toUpperCase() + ch.hairStyle.slice(1)}
                          </div>
                        </div>
                        {characters.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Delete ${ch.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              gameAudio.playClick();
                              onDeleteCharacter(ch.id);
                            }}
                            className="rounded-lg p-2 text-[#8d372f] hover:bg-[#8d372f]/15 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {characters.length < 6 && (
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playClick();
                        setMode('create');
                      }}
                      className="flex min-h-[84px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#9d7545] bg-[#f4e6c7]/60 p-3 text-sm font-bold text-[#614122] hover:bg-[#fff5dc]"
                    >
                      <Plus className="h-5 w-5" />
                      <span>Create New Character</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#c9a977] pt-4">
                <button
                  type="button"
                  disabled={!activeChar}
                  onClick={() => {
                    if (!activeChar) return;
                    gameAudio.unlock();
                    gameAudio.playChime();
                    onEnterWorld(activeChar);
                  }}
                  className="rpg-btn-green rounded-xl px-8 py-3 text-sm font-bold text-white shadow cursor-pointer hover:brightness-105 disabled:opacity-50"
                >
                  Enter World
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleConfirmCreate}
              className="rpg-parchment flex flex-col gap-4 rounded-xl p-4 sm:p-5"
            >
              {/* Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b1f]">
                  Character Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter hero name..."
                  maxLength={16}
                  className="mt-1.5 w-full rounded-lg border-2 border-[#9a7141] bg-[#fffaf0] px-3.5 py-2.5 text-sm font-semibold text-[#2d1b0e] placeholder-[#a88a62] outline-none focus:border-[#c88d2a]"
                />
                {error && <p className="mt-1 text-xs font-semibold text-[#b33229]">{error}</p>}
              </div>

              {/* 3 Classes */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#5b3b1f]">
                  Class (3 Available)
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-2.5">
                  {CLASSES.map((clsKey) => {
                    const info = CLASS_INFO[clsKey];
                    const active = charClass === clsKey;
                    return (
                      <button
                        key={clsKey}
                        type="button"
                        onClick={() => {
                          gameAudio.playClick();
                          setCharClass(clsKey);
                        }}
                        className={`flex flex-col items-center rounded-xl border-2 px-2 py-2.5 text-center transition-all cursor-pointer ${
                          active
                            ? 'border-[#b97e1f] bg-[#fff8e6] shadow-md'
                            : 'border-[#b79464] bg-[#edd9b5]/75 hover:bg-[#f7ebd2]'
                        }`}
                      >
                        <span
                          className="mb-1 h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: info.accent }}
                        />
                        <span className="text-sm font-bold text-[#2f1d0f]">{info.label}</span>
                        <span className="text-[11px] text-[#6d4c2c]">{info.role}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-xs text-[#694827]">{clsInfo.description}</p>
              </div>

              {/* 4 Hairstyles */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#5b3b1f]">
                  Hair Style
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {HAIR_STYLES.map((hs) => {
                    const active = hairStyle === hs.id;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => {
                          gameAudio.playClick();
                          setHairStyle(hs.id);
                        }}
                        className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 transition-all cursor-pointer ${
                          active
                            ? 'border-[#b97e1f] bg-[#fff8e6] shadow'
                            : 'border-[#b79464] bg-[#edd9b5]/70 hover:bg-[#f7ebd2]'
                        }`}
                      >
                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-[#2c1f16]">
                          <CharacterPortrait
                            hairStyle={hs.id}
                            hairColor={hairColor}
                            eyeColor={eyeColor}
                            size={44}
                          />
                        </div>
                        <span className="text-[11px] font-bold leading-tight text-[#331f10] whitespace-nowrap">
                          {hs.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hair Color & Eye Color */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5b3b1f]">
                    <span>Hair Color</span>
                    <label className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold normal-case text-[#6a4826]">
                      <span>Custom</span>
                      <input
                        type="color"
                        value={hairColor}
                        onChange={(e) => setHairColor(e.target.value)}
                        className="h-5 w-6 cursor-pointer rounded border border-[#7c562c] bg-transparent p-0"
                      />
                    </label>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {HAIR_SWATCHES.map((sw) => {
                      const active = hairColor.toLowerCase() === sw.hex.toLowerCase();
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          title={sw.name}
                          onClick={() => {
                            gameAudio.playClick();
                            setHairColor(sw.hex);
                          }}
                          style={{ backgroundColor: sw.hex }}
                          className={`h-7 w-7 rounded-lg border-2 transition-transform cursor-pointer ${
                            active
                              ? 'scale-110 border-[#2e1c0e] ring-2 ring-[#e6b44c]'
                              : 'border-[#5a3b1f]/60 hover:scale-105'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#5b3b1f]">
                    <span>Eye Color</span>
                    <label className="flex cursor-pointer items-center gap-1 text-[11px] font-semibold normal-case text-[#6a4826]">
                      <span>Custom</span>
                      <input
                        type="color"
                        value={eyeColor}
                        onChange={(e) => setEyeColor(e.target.value)}
                        className="h-5 w-6 cursor-pointer rounded border border-[#7c562c] bg-transparent p-0"
                      />
                    </label>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {EYE_SWATCHES.map((sw) => {
                      const active = eyeColor.toLowerCase() === sw.hex.toLowerCase();
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          title={sw.name}
                          onClick={() => {
                            gameAudio.playClick();
                            setEyeColor(sw.hex);
                          }}
                          style={{ backgroundColor: sw.hex }}
                          className={`h-7 w-7 rounded-lg border-2 transition-transform cursor-pointer ${
                            active
                              ? 'scale-110 border-[#2e1c0e] ring-2 ring-[#e6b44c]'
                              : 'border-[#5a3b1f]/60 hover:scale-105'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#c9a977] pt-3">
                <span className="text-[11px] text-[#6d4c2a]">
                  Basic Attack enabled · No skills yet
                </span>
                <button
                  type="submit"
                  className="rpg-btn-green rounded-xl px-7 py-2.5 text-sm font-bold text-white cursor-pointer hover:brightness-105"
                >
                  Create & Play
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
