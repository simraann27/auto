import { useGameStore } from '../store/gameStore';

class SoundEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (!useGameStore.getState().soundEnabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(520, 0.08, 'triangle', 0.06);
  }

  playJump() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playOpenPanel() {
    this.playTone(440, 0.12, 'triangle', 0.07, 0);
    this.playTone(554.37, 0.14, 'triangle', 0.07, 0.06);
    this.playTone(659.25, 0.2, 'triangle', 0.08, 0.12);
  }

  playClosePanel() {
    this.playTone(523.25, 0.1, 'triangle', 0.05, 0);
    this.playTone(392, 0.14, 'triangle', 0.05, 0.05);
  }

  playStartGame() {
    this.playTone(392, 0.14, 'triangle', 0.08, 0);
    this.playTone(493.88, 0.14, 'triangle', 0.08, 0.08);
    this.playTone(587.33, 0.16, 'triangle', 0.08, 0.16);
    this.playTone(783.99, 0.32, 'triangle', 0.1, 0.24);
  }
}

export const soundEngine = new SoundEngine();
