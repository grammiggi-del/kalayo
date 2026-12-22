import React, { useRef, useState } from 'react';
import { Download, Gamepad2, ShieldCheck, Upload, X } from 'lucide-react';
import { CharacterData } from '../game/types';
import { gameAudio } from '../game/audio';

interface GooglePlayModalProps {
  characters: CharacterData[];
  onClose: () => void;
  onImportCharacters: (chars: CharacterData[]) => void;
}

export const GooglePlayModal: React.FC<GooglePlayModalProps> = ({
  characters,
  onClose,
  onImportCharacters,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const handleExport = () => {
    gameAudio.playClick();
    const payload = JSON.stringify({ game: 'Eldergate Online', version: '0.1.0', characters }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eldergate-characters-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatus(`Exported ${characters.length} character(s) to backup file.`);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const list = Array.isArray(data) ? data : data?.characters;
        if (!Array.isArray(list) || list.length === 0) {
          setStatus('Invalid backup file — no characters found.');
          return;
        }
        onImportCharacters(list);
        gameAudio.playChime();
        setStatus(`Imported ${list.length} character(s) successfully.`);
      } catch {
        setStatus('Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="rpg-panel rpg-gold-frame flex max-h-[88vh] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#2b1a0e] bg-[#432b19] px-4 py-2.5">
          <div className="flex items-center gap-2 text-[#fbe7b2]">
            <Gamepad2 className="h-5 w-5 text-[#66e08b]" />
            <h2 className="font-display text-base font-bold tracking-wider sm:text-lg">
              GOOGLE PLAY GAMES
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Google Play modal"
            onClick={() => {
              gameAudio.playClick();
              onClose();
            }}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#7b522c] bg-[#e9d5ac] text-[#3a2413] hover:bg-[#fff3d6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rpg-scroll space-y-4 overflow-y-auto bg-[#e6cc9e] p-4 text-[#342012]">
          <div className="rpg-parchment space-y-2 rounded-xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#3f2816]">Account Mode</span>
              <span className="text-xs font-bold text-[#8a5d22]">Browser Guest (Local Save)</span>
            </div>
            <p className="text-xs leading-relaxed text-[#5c3e20]">
              Native <strong>Google Play Games Services</strong> sign-in requires wrapping this
              browser game as an Android app (TWA / Capacitor) and linking your Play Console Game
              ID & OAuth client. Right now, your characters and settings are saved locally in this
              browser.
            </p>
          </div>

          <div className="rpg-parchment space-y-2 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4f3218]">
              <ShieldCheck className="h-4 w-4 text-[#2f8b49]" />
              <span>Android Play Store Connection Checklist</span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#54371c]">
              <li>• Package web build with Android TWA or Capacitor</li>
              <li>• Register OAuth 2.0 Web & Android SHA-1 client IDs</li>
              <li>• Enable Play Games Services v2 & Cloud Saved Games</li>
              <li>• Link Game ID inside Play Console before publishing</li>
            </ul>
          </div>

          <div className="rpg-parchment space-y-3 rounded-xl p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#4f3218]">
              Portable Character Backup
            </div>
            <p className="text-xs text-[#614222]">
              Export or restore your created characters ({characters.length}) while testing in the
              browser.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                disabled={characters.length === 0}
                className="rpg-btn-green flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Backup</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playClick();
                  fileRef.current?.click();
                }}
                className="rpg-btn-teal flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import Backup</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
            {status && (
              <div className="rounded-lg border border-[#a57b3c] bg-[#fff5d8] px-3 py-1.5 text-xs font-semibold text-[#472d12]">
                {status}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
