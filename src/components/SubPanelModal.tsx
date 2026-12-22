import React from 'react';
import { Gift, MapPin, X } from 'lucide-react';
import {
  ActiveModal,
  CLASS_INFO,
  CharacterData,
  EYE_SWATCHES,
  HAIR_STYLES,
  HAIR_SWATCHES,
  HairStyle,
} from '../game/types';
import { WorldLayout } from '../game/worldMap';
import { CharacterPortrait } from './CharacterPortrait';
import { Minimap } from './Minimap';
import { gameAudio } from '../game/audio';

interface SubPanelModalProps {
  modal: ActiveModal;
  character: CharacterData;
  world: WorldLayout;
  playerX: number;
  playerY: number;
  onClose: () => void;
  onUpdateAppearance: (patch: { hairStyle?: HairStyle; hairColor?: string; eyeColor?: string }) => void;
  onWarp: (x: number, y: number) => void;
  onClaimGift: () => void;
}

const TITLES: Record<string, string> = {
  map: 'WORLD MAP · ELDERGATE TOWN',
  character: 'CHARACTER',
  attributes: 'ATTRIBUTES',
  professions: 'PROFESSIONS',
  quests: 'QUESTS',
  friends: 'FRIENDS',
  guild: 'GUILD',
  stable: 'STABLE',
  pet: 'PET',
  cosmetics: 'COSMETICS',
  title: 'TITLES',
  store: 'STORE',
  rankings: 'RANKINGS',
  mailbox: 'MAILBOX',
  bag: 'BAG',
  gifts: 'GIFT BOX',
};

export const SubPanelModal: React.FC<SubPanelModalProps> = ({
  modal,
  character,
  world,
  playerX,
  playerY,
  onClose,
  onUpdateAppearance,
  onWarp,
  onClaimGift,
}) => {
  if (!modal || modal === 'menu' || modal === 'settings') return null;

  const cls = CLASS_INFO[character.charClass];

  const LANDMARKS = [
    { name: 'Magical Fountain', x: world.fountain.x, y: world.fountain.y + 150, color: '#46c6ef' },
    { name: 'Blue Guardian Tree', x: world.treeTriangle.blue.x, y: world.treeTriangle.blue.y + 120, color: '#4a9eff' },
    { name: 'Crimson Guardian Tree', x: world.treeTriangle.crimson.x + 110, y: world.treeTriangle.crimson.y + 90, color: '#e64758' },
    { name: 'Emerald Guardian Tree', x: world.treeTriangle.emerald.x - 110, y: world.treeTriangle.emerald.y + 90, color: '#46c768' },
    { name: 'Guild Citadel', x: 2800, y: 1320, color: '#c4453d' },
    { name: 'Arcane Observatory', x: 1580, y: 1320, color: '#58c7ff' },
    { name: 'Grand Arena', x: 4020, y: 1320, color: '#e05a6a' },
    { name: 'Mob Zone (South)', x: 2800, y: 3740, color: '#ff6e78' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="rpg-panel rpg-gold-frame flex max-h-[88vh] w-full max-w-[720px] flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#2b1a0e] bg-[#432b19] px-4 py-2.5">
          <div className="w-8" />
          <h2 className="font-display text-base font-bold tracking-wider text-[#fbe7b2] sm:text-lg">
            {TITLES[modal] ?? modal.toUpperCase()}
          </h2>
          <button
            type="button"
            aria-label="Close panel"
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#7b522c] bg-[#e9d5ac] text-[#3a2413] hover:bg-[#fff3d6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rpg-scroll flex-1 overflow-y-auto bg-[#e6cc9e] p-4 text-[#342012]">
          {modal === 'map' && (
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-xl border-3 border-[#472c18] bg-[#2a3f22] p-1 shadow-inner">
                <Minimap
                  world={world}
                  playerX={playerX}
                  playerY={playerY}
                  size={340}
                  interactive
                  onWarp={(x, y) => {
                    onWarp(x, y);
                    onClose();
                  }}
                />
              </div>
              <p className="text-xs font-semibold text-[#5a3c20]">
                Click anywhere on the map or pick a landmark below to travel instantly.
              </p>
              <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.name}
                    type="button"
                    onClick={() => {
                      onWarp(lm.x, lm.y);
                      onClose();
                    }}
                    className="rpg-tile flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-2 text-left text-[11px] font-bold text-[#362213]"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: lm.color }} />
                    <span className="truncate">{lm.name.split(' (')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(modal === 'character' || modal === 'attributes') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_1fr]">
              <div className="flex flex-col items-center rounded-xl border-2 border-[#a8824e] bg-[#f6e8c8] p-4 text-center">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-3 border-[#c9963b] bg-[#2c1f16]">
                  <CharacterPortrait
                    hairStyle={character.hairStyle}
                    hairColor={character.hairColor}
                    eyeColor={character.eyeColor}
                    size={88}
                  />
                </div>
                <div className="font-display mt-2.5 text-lg font-bold">{character.name}</div>
                <div className="text-xs text-[#694828]">
                  Lv. {character.level} · {cls.label}
                </div>
                <div className="mt-1 text-[11px] text-[#7c5933]">{character.title}</div>
              </div>

              <div className="rpg-parchment space-y-3 rounded-xl p-4">
                <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
                  <StatBox label="Health (HP)" value={`${character.hp} / ${character.maxHp}`} />
                  <StatBox label="Mana (MP)" value={`${character.mp} / ${character.maxMp}`} />
                  <StatBox label="Energy" value={`${character.energy} / ${character.maxEnergy}`} />
                  <StatBox label="Move Speed" value={`${cls.speed}`} />
                </div>
                <div className="border-t border-[#c4a16f] pt-3">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#5b3b1f]">
                    Base Attributes
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-center">
                    <MiniAttr label="STR" value={cls.stats.str} />
                    <MiniAttr label="AGI" value={cls.stats.agi} />
                    <MiniAttr label="INT" value={cls.stats.int} />
                    <MiniAttr label="VIT" value={cls.stats.vit} />
                    <MiniAttr label="DEX" value={cls.stats.dex} />
                  </div>
                </div>
                <div className="border-t border-[#c4a16f] pt-3 text-xs text-[#614222]">
                  Active Skills: <span className="font-bold">None yet</span> (basic attack enabled).
                </div>
              </div>
            </div>
          )}

          {modal === 'cosmetics' && (
            <div className="rpg-parchment space-y-4 rounded-xl p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-3 border-[#c9963b] bg-[#2c1f16]">
                  <CharacterPortrait
                    hairStyle={character.hairStyle}
                    hairColor={character.hairColor}
                    eyeColor={character.eyeColor}
                    size={76}
                  />
                </div>
                <div>
                  <div className="font-display text-lg font-bold">Hair & Eye Appearance</div>
                  <p className="text-xs text-[#6c4b2a]">
                    Updates your character live on the town map and portraits.
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold uppercase text-[#5b3b1f]">Hair Style</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {HAIR_STYLES.map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        gameAudio.playClick();
                        onUpdateAppearance({ hairStyle: hs.id });
                      }}
                      className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                        character.hairStyle === hs.id
                          ? 'border-[#b97e1f] bg-[#fff8e6]'
                          : 'border-[#b79464] bg-[#ecd6ad]'
                      }`}
                    >
                      {hs.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-xs font-bold uppercase text-[#5b3b1f]">Hair Color</div>
                  <div className="flex flex-wrap gap-1.5">
                    {HAIR_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() => {
                          gameAudio.playClick();
                          onUpdateAppearance({ hairColor: sw.hex });
                        }}
                        style={{ backgroundColor: sw.hex }}
                        className={`h-7 w-7 cursor-pointer rounded-lg border-2 ${
                          character.hairColor.toLowerCase() === sw.hex.toLowerCase()
                            ? 'scale-110 border-[#2b1a0c] ring-2 ring-[#eab74a]'
                            : 'border-[#5a3b1f]/60'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={character.hairColor}
                      onChange={(e) => onUpdateAppearance({ hairColor: e.target.value })}
                      className="h-7 w-7 cursor-pointer rounded-lg border-2 border-[#7c562c] bg-transparent p-0"
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-xs font-bold uppercase text-[#5b3b1f]">Eye Color</div>
                  <div className="flex flex-wrap gap-1.5">
                    {EYE_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() => {
                          gameAudio.playClick();
                          onUpdateAppearance({ eyeColor: sw.hex });
                        }}
                        style={{ backgroundColor: sw.hex }}
                        className={`h-7 w-7 cursor-pointer rounded-lg border-2 ${
                          character.eyeColor.toLowerCase() === sw.hex.toLowerCase()
                            ? 'scale-110 border-[#2b1a0c] ring-2 ring-[#eab74a]'
                            : 'border-[#5a3b1f]/60'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={character.eyeColor}
                      onChange={(e) => onUpdateAppearance({ eyeColor: e.target.value })}
                      className="h-7 w-7 cursor-pointer rounded-lg border-2 border-[#7c562c] bg-transparent p-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {modal === 'gifts' && (
            <div className="rpg-parchment flex flex-col items-center gap-3 rounded-xl p-6 text-center">
              <Gift className="h-12 w-12 text-[#c94a64]" />
              <div className="font-display text-xl font-bold">Early Access Gift Box</div>
              <p className="max-w-sm text-sm text-[#614222]">
                Claim 1 free Gem while exploring Eldergate Town during Early Access. You can hide
                this box anytime in Settings → Ads.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClaimGift();
                  onClose();
                }}
                className="rpg-btn-gold mt-1 cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold"
              >
                Claim +1 Gem
              </button>
            </div>
          )}

          {!['map', 'character', 'attributes', 'cosmetics', 'gifts'].includes(modal) && (
            <div className="rpg-parchment flex flex-col items-center justify-center rounded-xl p-8 text-center">
              <div className="font-display text-lg font-bold text-[#3f2816]">
                {TITLES[modal] ?? 'Coming Soon'}
              </div>
              <p className="mt-2 max-w-md text-sm text-[#654526]">
                This town preview focuses on exploring the Tri-Tree Sanctuary, customizing your
                Warrior, Mage, or Archer, and configuring HUD & camera zoom settings. NPCs, mobs,
                and active skills are intentionally turned off for now.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-lg border border-[#bd9a66] bg-[#fff5de] px-3 py-2">
    <div className="text-[11px] text-[#7a5832]">{label}</div>
    <div className="font-mono-num text-sm font-bold text-[#2f1d0e]">{value}</div>
  </div>
);

const MiniAttr: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded-lg border border-[#bd9a66] bg-[#fff5de] py-2">
    <div className="text-[10px] font-bold text-[#7c5933]">{label}</div>
    <div className="font-mono-num text-sm font-bold text-[#2d1a0d]">{value}</div>
  </div>
);
