import React, { useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { DEFAULT_SETTINGS, GameSettings, SERVERS, SettingsTab } from '../game/types';
import { gameAudio } from '../game/audio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdate: (next: GameSettings) => void;
  onClose: () => void;
  onSwitchAccount: () => void;
  onOpenGooglePlay: () => void;
  onDeleteCharacter: () => void;
  onQuit: () => void;
}

const TABS: Array<{ id: SettingsTab; label: string }> = [
  { id: 'display', label: 'Display' },
  { id: 'audio', label: 'Audio' },
  { id: 'controls', label: 'Controls' },
  { id: 'general', label: 'General' },
  { id: 'ads', label: 'Ads' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdate,
  onClose,
  onSwitchAccount,
  onOpenGooglePlay,
  onDeleteCharacter,
  onQuit,
}) => {
  const [tab, setTab] = useState<SettingsTab>('display');
  const [notice, setNotice] = useState<string | null>(null);

  const patchDisplay = <K extends keyof GameSettings['display']>(
    key: K,
    value: GameSettings['display'][K]
  ) => {
    gameAudio.playClick();
    if (key === 'displayMode') {
      if (value === 'fullscreen' && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (value === 'windowed' && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
    onUpdate({ ...settings, display: { ...settings.display, [key]: value } });
  };

  const patchAudio = (key: keyof GameSettings['audio'], value: number) => {
    const next = { ...settings, audio: { ...settings.audio, [key]: value } };
    gameAudio.setVolumes(next.audio.musicVolume, next.audio.effectsVolume);
    onUpdate(next);
  };

  const patchControls = <K extends keyof GameSettings['controls']>(
    key: K,
    value: GameSettings['controls'][K]
  ) => {
    gameAudio.playClick();
    onUpdate({ ...settings, controls: { ...settings.controls, [key]: value } });
  };

  const patchGeneral = <K extends keyof GameSettings['general']>(
    key: K,
    value: GameSettings['general'][K]
  ) => {
    gameAudio.playClick();
    onUpdate({ ...settings, general: { ...settings.general, [key]: value } });
  };

  const Segmented = <T extends string | number>({
    options,
    value,
    onChange,
  }: {
    options: Array<{ label: string; value: T }>;
    value: T;
    onChange: (v: T) => void;
  }) => (
    <div className="flex flex-wrap items-center gap-1.5">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`min-w-[66px] cursor-pointer rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              active
                ? 'border-[#1d542d] bg-gradient-to-b from-[#49b868] to-[#2e8a47] text-white shadow'
                : 'border-[#7c5838] bg-[#b5946d] text-[#2e1c0e] hover:bg-[#c5a47d]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="rpg-panel rpg-gold-frame flex h-[min(560px,90vh)] w-full max-w-[780px] flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#2b1a0e] bg-[#432b19] px-4 py-2.5">
          <div className="w-8" />
          <h2 className="font-display text-lg font-bold tracking-widest text-[#fbe7b2] sm:text-xl">
            SETTINGS
          </h2>
          <button
            type="button"
            aria-label="Close settings"
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#7b522c] bg-[#e9d5ac] text-[#3a2413] hover:bg-[#fff3d6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col overflow-hidden bg-[#e4ca9c] sm:flex-row">
          {/* Sidebar Tabs */}
          <div className="flex shrink-0 flex-row gap-1.5 overflow-x-auto border-b-2 border-[#c29f6a] bg-[#c9ab78] p-2.5 sm:w-[152px] sm:flex-col sm:border-r-2 sm:border-b-0">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    gameAudio.playClick();
                    setTab(t.id);
                    setNotice(null);
                  }}
                  className={`cursor-pointer rounded-lg border-2 px-3 py-2 text-center text-sm font-bold transition-all whitespace-nowrap ${
                    active
                      ? 'border-[#8f5e16] bg-gradient-to-b from-[#f7cf6c] to-[#d99d30] text-[#2e1a0a] shadow'
                      : 'border-[#8d6a45] bg-[#a37d53] text-[#f5e6c8] hover:bg-[#b58c61]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="rpg-scroll flex-1 overflow-y-auto p-4 text-[#332012] sm:p-5">
            {notice && (
              <div className="mb-3 rounded-lg border-2 border-[#946a30] bg-[#fff4d4] px-3 py-2 text-xs font-semibold text-[#472d12]">
                {notice}
              </div>
            )}

            {tab === 'display' && (
              <div className="space-y-3">
                <Row label="Display mode">
                  <Segmented
                    value={settings.display.displayMode}
                    onChange={(v) => patchDisplay('displayMode', v)}
                    options={[
                      { label: 'Windowed', value: 'windowed' },
                      { label: 'Fullscreen', value: 'fullscreen' },
                    ]}
                  />
                </Row>

                <Row label="Camera zoom">
                  <div className="flex w-full max-w-[270px] items-center gap-2.5">
                    <input
                      type="range"
                      min={0.32}
                      max={2.2}
                      step={0.02}
                      value={settings.display.cameraZoom}
                      onChange={(e) => patchDisplay('cameraZoom', Number(e.target.value))}
                      className="rpg-slider flex-1"
                    />
                    <span className="font-mono-num w-12 text-right text-xs font-bold">
                      {Math.round(settings.display.cameraZoom * 100)}%
                    </span>
                  </div>
                </Row>

                <Row label="Screen shake">
                  <Segmented
                    value={settings.display.screenShake ? 'on' : 'off'}
                    onChange={(v) => patchDisplay('screenShake', v === 'on')}
                    options={[
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="Center character">
                  <Segmented
                    value={settings.display.centerCharacter ? 'on' : 'off'}
                    onChange={(v) => patchDisplay('centerCharacter', v === 'on')}
                    options={[
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="FPS limit">
                  <Segmented
                    value={settings.display.fpsLimit}
                    onChange={(v) => patchDisplay('fpsLimit', v)}
                    options={[
                      { label: '30', value: 30 },
                      { label: '60', value: 60 },
                      { label: 'Max', value: 0 },
                    ]}
                  />
                </Row>

                <Row label="Show FPS · ping">
                  <Segmented
                    value={settings.display.showFpsPing ? 'on' : 'off'}
                    onChange={(v) => patchDisplay('showFpsPing', v === 'on')}
                    options={[
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="Others' effects">
                  <Segmented
                    value={settings.display.othersEffects}
                    onChange={(v) => patchDisplay('othersEffects', v)}
                    options={[
                      { label: 'Full', value: 'full' },
                      { label: 'Reduced', value: 'reduced' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="Party HP bar">
                  <Segmented
                    value={settings.display.partyHpBar}
                    onChange={(v) => patchDisplay('partyHpBar', v)}
                    options={[
                      { label: 'Green', value: 'green' },
                      { label: 'Cyan', value: 'cyan' },
                      { label: 'White', value: 'white' },
                    ]}
                  />
                </Row>

                <Row label="Day & night">
                  <Segmented
                    value={settings.display.dayNight ? 'on' : 'off'}
                    onChange={(v) => patchDisplay('dayNight', v === 'on')}
                    options={[
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="Aim line color">
                  <Segmented
                    value={settings.display.aimLineColor}
                    onChange={(v) => patchDisplay('aimLineColor', v)}
                    options={[
                      { label: 'Cyan', value: 'cyan' },
                      { label: 'Yellow', value: 'yellow' },
                      { label: 'White', value: 'white' },
                    ]}
                  />
                </Row>
              </div>
            )}

            {tab === 'audio' && (
              <div className="space-y-6 pt-3">
                <Row label="Music">
                  <div className="flex w-full max-w-[290px] items-center gap-3">
                    <Volume2 className="h-5 w-5 shrink-0 text-[#6c4824]" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.audio.musicVolume}
                      onChange={(e) => patchAudio('musicVolume', Number(e.target.value))}
                      className="rpg-slider flex-1"
                    />
                    <span className="font-mono-num w-11 text-right text-sm font-bold">
                      {settings.audio.musicVolume}%
                    </span>
                  </div>
                </Row>

                <Row label="Effects">
                  <div className="flex w-full max-w-[290px] items-center gap-3">
                    <Volume2 className="h-5 w-5 shrink-0 text-[#6c4824]" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.audio.effectsVolume}
                      onChange={(e) => patchAudio('effectsVolume', Number(e.target.value))}
                      className="rpg-slider flex-1"
                    />
                    <span className="font-mono-num w-11 text-right text-sm font-bold">
                      {settings.audio.effectsVolume}%
                    </span>
                  </div>
                </Row>
              </div>
            )}

            {tab === 'controls' && (
              <div className="space-y-3.5">
                <Row label="Movement keys">
                  <Segmented
                    value={settings.controls.moveScheme}
                    onChange={(v) => patchControls('moveScheme', v)}
                    options={[
                      { label: 'WASD', value: 'wasd' },
                      { label: 'Arrows', value: 'arrows' },
                      { label: 'Both', value: 'both' },
                    ]}
                  />
                </Row>

                <Row label="Virtual joystick">
                  <Segmented
                    value={settings.controls.virtualJoystick}
                    onChange={(v) => patchControls('virtualJoystick', v)}
                    options={[
                      { label: 'Auto', value: 'auto' },
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="Mouse wheel zoom">
                  <Segmented
                    value={settings.controls.wheelZoom ? 'on' : 'off'}
                    onChange={(v) => patchControls('wheelZoom', v === 'on')}
                    options={[
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <Row label="Zoom sensitivity">
                  <div className="flex w-full max-w-[260px] items-center gap-2.5">
                    <input
                      type="range"
                      min={50}
                      max={200}
                      step={10}
                      value={settings.controls.zoomSpeed}
                      onChange={(e) => patchControls('zoomSpeed', Number(e.target.value))}
                      className="rpg-slider flex-1"
                    />
                    <span className="font-mono-num w-12 text-right text-xs font-bold">
                      {settings.controls.zoomSpeed}%
                    </span>
                  </div>
                </Row>

                <div className="mt-4 rounded-xl border-2 border-[#c29f6a] bg-[#f4e6c7] p-3 text-xs">
                  <div className="font-bold text-[#4a2e16]">Quick Keybinds</div>
                  <div className="mt-2 grid grid-cols-2 gap-y-1.5 text-[#5c3e20]">
                    <span>Basic Attack</span>
                    <span className="font-mono-num font-bold">Space / J</span>
                    <span>Blink Dash</span>
                    <span className="font-mono-num font-bold">Shift</span>
                    <span>Meditate</span>
                    <span className="font-mono-num font-bold">M</span>
                    <span>Recall to Fountain</span>
                    <span className="font-mono-num font-bold">R</span>
                    <span>Camera Zoom In / Out</span>
                    <span className="font-mono-num font-bold">Wheel / Pinch / + -</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playClick();
                      onUpdate(DEFAULT_SETTINGS);
                      setNotice('Settings reset to defaults.');
                    }}
                    className="rpg-tile cursor-pointer rounded-lg px-4 py-2 text-xs font-bold text-[#3a2413]"
                  >
                    Reset defaults
                  </button>
                </div>
              </div>
            )}

            {tab === 'general' && (
              <div className="flex h-full flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <Row label="Language">
                    <select
                      value={settings.general.language}
                      onChange={(e) =>
                        patchGeneral('language', e.target.value as 'English' | 'Filipino')
                      }
                      className="cursor-pointer rounded-lg border-2 border-[#8c6438] bg-[#f9efda] px-3 py-1.5 text-sm font-bold text-[#332012] outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Filipino">Filipino</option>
                    </select>
                  </Row>

                  <Row label="Server">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={settings.general.server}
                        onChange={(e) => patchGeneral('server', e.target.value)}
                        className="cursor-pointer rounded-lg border-2 border-[#8c6438] bg-[#f9efda] px-3 py-1.5 text-sm font-bold text-[#332012] outline-none"
                      >
                        {SERVERS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Row>

                  <Row label="Account">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playClick();
                          onOpenGooglePlay();
                        }}
                        className="rpg-btn-green cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        Google Play
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playClick();
                          onSwitchAccount();
                        }}
                        className="rpg-btn-teal cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        Switch account
                      </button>
                    </div>
                  </Row>

                  <Row label="Terms">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playClick();
                          setNotice('Early Access town build: no NPCs, mobs, or active skills yet.');
                        }}
                        className="rpg-btn-green cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playClick();
                          onDeleteCharacter();
                        }}
                        className="rpg-btn-red cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        Delete character
                      </button>
                    </div>
                  </Row>

                  <Row label="Filter bad words">
                    <Segmented
                      value={settings.general.filterBadWords ? 'on' : 'off'}
                      onChange={(v) => patchGeneral('filterBadWords', v === 'on')}
                      options={[
                        { label: 'On', value: 'on' },
                        { label: 'Off', value: 'off' },
                      ]}
                    />
                  </Row>
                </div>

                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playClick();
                      onQuit();
                    }}
                    className="rpg-btn-red w-full max-w-[180px] cursor-pointer rounded-xl py-2.5 text-sm font-bold text-white"
                  >
                    Quit
                  </button>
                </div>
              </div>
            )}

            {tab === 'ads' && (
              <div className="space-y-4">
                <Row label="Ad gift box">
                  <Segmented
                    value={settings.ads.adGiftBox ? 'on' : 'off'}
                    onChange={(v) => {
                      gameAudio.playClick();
                      onUpdate({ ...settings, ads: { adGiftBox: v === 'on' } });
                    }}
                    options={[
                      { label: 'On', value: 'on' },
                      { label: 'Off', value: 'off' },
                    ]}
                  />
                </Row>

                <p className="rounded-xl border border-[#c3a16e] bg-[#f4e6c7] p-3.5 text-sm leading-relaxed text-[#4f341c]">
                  Now and then a gift box appears next to the minimap. Tap it to collect optional
                  bonus Gems during Early Access. If you turn this off, the gift box no longer
                  appears on the HUD — you can toggle it back on at any time.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
    <span className="text-sm font-bold text-[#3f2816]">{label}</span>
    {children}
  </div>
);
