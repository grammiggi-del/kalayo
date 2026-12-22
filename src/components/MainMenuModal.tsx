import React from 'react';
import {
  Award,
  Compass,
  Crown,
  Gem,
  Mail,
  Map as MapIcon,
  PawPrint,
  Pickaxe,
  ScrollText,
  Settings,
  Shield,
  Sparkles,
  Swords,
  User,
  Users,
  X,
} from 'lucide-react';
import { ActiveModal, CLASS_INFO, CharacterData } from '../game/types';
import { CharacterPortrait } from './CharacterPortrait';
import { gameAudio } from '../game/audio';

interface MainMenuModalProps {
  character: CharacterData;
  onClose: () => void;
  onOpenModal: (modal: ActiveModal) => void;
  onSwitchCharacter: () => void;
  onSignOut: () => void;
}

const MENU_TILES: Array<{ id: ActiveModal; label: string; icon: React.ReactNode; color: string }> = [
  { id: 'character', label: 'Character', icon: <User className="h-7 w-7" />, color: '#8f6033' },
  { id: 'attributes', label: 'Attributes', icon: <Swords className="h-7 w-7" />, color: '#5372a3' },
  { id: 'professions', label: 'Professions', icon: <Pickaxe className="h-7 w-7" />, color: '#a3642e' },
  { id: 'quests', label: 'Quests', icon: <ScrollText className="h-7 w-7" />, color: '#d49424' },
  { id: 'friends', label: 'Friends', icon: <Users className="h-7 w-7" />, color: '#45875a' },
  { id: 'guild', label: 'Guild', icon: <Shield className="h-7 w-7" />, color: '#9c3e3a' },
  { id: 'stable', label: 'Stable', icon: <Compass className="h-7 w-7" />, color: '#7d5b34' },
  { id: 'pet', label: 'Pet', icon: <PawPrint className="h-7 w-7" />, color: '#9c6244' },
  { id: 'cosmetics', label: 'Cosmetics', icon: <Sparkles className="h-7 w-7" />, color: '#c84b68' },
  { id: 'title', label: 'Title', icon: <Award className="h-7 w-7" />, color: '#b5842a' },
  { id: 'store', label: 'Store', icon: <Gem className="h-7 w-7" />, color: '#8e4ad9' },
  { id: 'rankings', label: 'Rankings', icon: <Crown className="h-7 w-7" />, color: '#d9a426' },
  { id: 'mailbox', label: 'Mailbox', icon: <Mail className="h-7 w-7" />, color: '#4a7ba8' },
  { id: 'map', label: 'Map', icon: <MapIcon className="h-7 w-7" />, color: '#499155' },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-7 w-7" />, color: '#616770' },
];

export const MainMenuModal: React.FC<MainMenuModalProps> = ({
  character,
  onClose,
  onOpenModal,
  onSwitchCharacter,
  onSignOut,
}) => {
  const xpPct = Math.round((character.xp / Math.max(1, character.maxXp)) * 100);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="rpg-panel rpg-gold-frame flex max-h-[92vh] w-full max-w-[780px] flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Wooden Header Bar matching video */}
        <div className="flex items-center justify-between border-b-2 border-[#2b1a0e] bg-[#432b19] px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold tracking-wider text-[#f7cb67]">EARLY ACCESS</span>
            <span className="font-mono-num text-[#d8c39b]">v0.1.0</span>
          </div>
          <h2 className="font-display text-lg font-bold tracking-widest text-[#fbe7b2] sm:text-xl">
            MENU
          </h2>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#7b522c] bg-[#e9d5ac] text-[#3a2413] hover:bg-[#fff3d6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content: Left Character Card + Right 4x4 Tile Grid */}
        <div className="rpg-scroll grid flex-1 grid-cols-1 gap-4 overflow-y-auto bg-[#e3c898] p-4 sm:grid-cols-[215px_1fr]">
          {/* Left Character Summary Card */}
          <div className="flex flex-col items-center rounded-xl border-2 border-[#2f1d10] bg-gradient-to-b from-[#4f3420] to-[#3a2415] p-4 text-center text-[#f7e9c7]">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-3 border-[#e2b862] bg-[#2a1d13] shadow-lg">
              <CharacterPortrait
                hairStyle={character.hairStyle}
                hairColor={character.hairColor}
                eyeColor={character.eyeColor}
                size={76}
              />
            </div>
            <div className="font-display mt-3 text-lg font-bold text-[#ffebb8]">
              {character.name}
            </div>
            <div className="text-xs font-semibold text-[#e6cf9e]">
              Lv. {character.level} · {CLASS_INFO[character.charClass].label}
            </div>
            <div className="mt-0.5 text-[11px] text-[#c7ae82]">{character.guild}</div>

            <div className="mt-4 w-full space-y-2 border-t border-[#6e4a2b] pt-3 text-left text-xs font-bold">
              <div className="flex items-center justify-between">
                <span className="text-[#f5c84b]">Gold</span>
                <span className="font-mono-num text-[#ffebb8]">{character.gold}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c589ff]">Gems</span>
                <span className="font-mono-num text-[#ffebb8]">{character.gems}</span>
              </div>
            </div>

            <div className="mt-auto w-full pt-4">
              <div className="mb-1 flex items-center justify-between text-[11px] text-[#e0caa0]">
                <span>Experience</span>
                <span className="font-mono-num">{xpPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border border-[#1f1208] bg-[#22150b]">
                <div
                  className="h-full bg-gradient-to-r from-[#d49a28] to-[#f7d86b]"
                  style={{ width: `${Math.max(4, xpPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right 4x4 Tile Grid */}
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {MENU_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => {
                  gameAudio.playClick();
                  onOpenModal(tile.id);
                }}
                className="rpg-tile flex min-h-[82px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[#362213]"
              >
                <span style={{ color: tile.color }}>{tile.icon}</span>
                <span className="text-xs font-bold leading-tight whitespace-nowrap">
                  {tile.label}
                </span>
              </button>
            ))}
            {/* Empty 16th slot echoing the video layout */}
            <div className="hidden rounded-xl border-2 border-dashed border-[#b6935e] bg-[#d9bc89]/45 sm:block" />
          </div>
        </div>

        {/* Bottom Action Row matching video */}
        <div className="grid grid-cols-3 gap-2.5 border-t-2 border-[#2b1a0e] bg-[#d7ba86] p-3">
          <button
            type="button"
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="rpg-btn-green cursor-pointer rounded-xl py-2.5 text-sm font-bold text-white hover:brightness-105"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={() => {
              gameAudio.playClick();
              onSwitchCharacter();
            }}
            className="rpg-btn-teal cursor-pointer rounded-xl py-2.5 text-sm font-bold text-white hover:brightness-105"
          >
            Switch character
          </button>
          <button
            type="button"
            onClick={() => {
              gameAudio.playClick();
              onSignOut();
            }}
            className="rpg-btn-red cursor-pointer rounded-xl py-2.5 text-sm font-bold text-white hover:brightness-105"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
