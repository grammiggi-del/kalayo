// Lightweight procedural Web Audio synthesizer for town ambience & SFX.
class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicVol = 0.45;
  private sfxVol = 0.7;
  private noteIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVol * 0.14;
      this.sfxGain.gain.value = this.sfxVol * 0.25;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
    this.startMusic();
  }

  public setVolumes(musicPercent: number, effectsPercent: number) {
    this.musicVol = Math.max(0, Math.min(1, musicPercent / 100));
    this.sfxVol = Math.max(0, Math.min(1, effectsPercent / 100));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVol * 0.14, this.ctx.currentTime, 0.05);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.25, this.ctx.currentTime, 0.05);
    }
  }

  public startMusic() {
    if (this.musicTimer !== null) return;
    // Gentle fantasy harp/lute arpeggio in D Dorian / G major
    const melody = [
      293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 392.0, 329.63,
      293.66, 392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0,
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running' || this.musicVol <= 0.01) return;
      const freq = melody[this.noteIdx % melody.length];
      this.noteIdx++;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.28, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 1.0);

      // Warm bass pad every 4 notes
      if (this.noteIdx % 4 === 1) {
        const bass = this.ctx.createOscillator();
        const bEnv = this.ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(freq / 2, now);
        bEnv.gain.setValueAtTime(0.0001, now);
        bEnv.gain.exponentialRampToValueAtTime(0.22, now + 0.15);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
        bass.connect(bEnv);
        bEnv.connect(this.musicGain);
        bass.start(now);
        bass.stop(now + 2.2);
      }
    }, 620);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.045);
    env.gain.setValueAtTime(0.18, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playAttack(charClass: 'warrior' | 'mage' | 'archer') {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    if (charClass === 'warrior') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.18);
      env.gain.setValueAtTime(0.35, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    } else if (charClass === 'mage') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(1040, now + 0.16);
      env.gain.setValueAtTime(0.28, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.11);
      env.gain.setValueAtTime(0.32, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    }

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playBlink() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.12);
    env.gain.setValueAtTime(0.24, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVol <= 0.01) return;
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      env.gain.setValueAtTime(0.001, now + i * 0.08);
      env.gain.exponentialRampToValueAtTime(0.26, now + i * 0.08 + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.38);
    });
  }
}

export const gameAudio = new GameAudioEngine();
