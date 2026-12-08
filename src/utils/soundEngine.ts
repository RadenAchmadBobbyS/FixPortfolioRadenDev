import { useEffect, useState } from 'react';

const SOUND_STORAGE_KEY = 'rabs_sound_enabled';

type SoundListener = (enabled: boolean) => void;

class MicroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;
  private listeners = new Set<SoundListener>();

  constructor() {
    this.enabled = this.readInitialState();
  }

  private readInitialState(): boolean {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved === 'false') return false;
      return true;
    } catch {
      return true;
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    if (this.enabled === next) return;
    this.enabled = next;
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    this.listeners.forEach((cb) => cb(next));
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) {
      this.playMicroClick();
    }
    return next;
  }

  public subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  /** Tactile micro-click for navigation & standard buttons */
  public playMicroClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Subtle mechanical pitch-drop sine tick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.022);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  /** Two-note pop when manually cycling Mochi's mood */
  public playMoodPop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freqStart: 420, freqEnd: 560, delay: 0, dur: 0.065, gain: 0.055 },
      { freqStart: 580, freqEnd: 790, delay: 0.062, dur: 0.08, gain: 0.06 },
    ];

    for (const note of notes) {
      const t = now + note.delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freqStart, t);
      osc.frequency.exponentialRampToValueAtTime(note.freqEnd, t + note.dur);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(note.gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + note.dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + note.dur + 0.01);
    }
  }

  /** Grumpy double buzz when Mochi enters ANGRY mode */
  public playGrumpyBuzz(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pulses = [
      { delay: 0, dur: 0.085, freqStart: 155, freqEnd: 118 },
      { delay: 0.11, dur: 0.105, freqStart: 142, freqEnd: 98 },
    ];

    for (const pulse of pulses) {
      const t = now + pulse.delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(pulse.freqStart, t);
      osc.frequency.linearRampToValueAtTime(pulse.freqEnd, t + pulse.dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(560, t);
      filter.Q.setValueAtTime(2.5, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.065, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + pulse.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + pulse.dur + 0.015);
    }
  }

  /** Warm bloom chord when opening a modal */
  public playWarmBloom(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [261.63, 329.63, 392.0, 493.88]; // Cmaj7 warm pad

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(700, now + 0.34);
    filter.connect(ctx.destination);

    freqs.forEach((freq, idx) => {
      const t = now + idx * 0.018;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.028, t + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  /** Double chime when copying email */
  public playDoubleChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const chimes = [
      { freq: 880, delay: 0, dur: 0.24, gain: 0.048 },
      { freq: 1318.51, delay: 0.07, dur: 0.32, gain: 0.052 },
    ];

    for (const chime of chimes) {
      const t = now + chime.delay;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(chime.freq, t);

      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(chime.freq * 2, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(chime.gain, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + chime.dur);

      overGain.gain.setValueAtTime(0.0001, t);
      overGain.gain.linearRampToValueAtTime(chime.gain * 0.22, t + 0.005);
      overGain.gain.exponentialRampToValueAtTime(0.0001, t + chime.dur * 0.55);

      osc.connect(gain);
      overtone.connect(overGain);
      gain.connect(ctx.destination);
      overGain.connect(ctx.destination);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + chime.dur + 0.02);
      overtone.stop(t + chime.dur + 0.02);
    }
  }

  /** Sonar tone when toggling Blueprint Grid inspector */
  public playSonarTone(active = true): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    if (active) {
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.052, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } else {
      osc.frequency.setValueAtTime(784, now);
      osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.11);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }
}

export const soundEngine = new MicroSoundEngine();

export function useSoundEnabled(): [boolean, () => boolean] {
  const [enabled, setEnabled] = useState<boolean>(() => soundEngine.isEnabled());

  useEffect(() => {
    return soundEngine.subscribe(setEnabled);
  }, []);

  return [enabled, () => soundEngine.toggle()];
}
