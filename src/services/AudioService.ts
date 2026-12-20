class AudioServiceImpl {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(580, 0.08, 'triangle', 0.05, 0, 740);
  }

  playHit() {
    this.tone(175, 0.09, 'sawtooth', 0.045, 0, 72);
  }

  playHeal() {
    this.tone(523.25, 0.22, 'sine', 0.05, 0);
    this.tone(659.25, 0.25, 'sine', 0.05, 0.07);
    this.tone(783.99, 0.28, 'sine', 0.045, 0.14);
  }

  playUltimate() {
    this.tone(330, 0.32, 'triangle', 0.07, 0, 660);
    this.tone(493.88, 0.36, 'sine', 0.06, 0.08, 987.77);
  }

  playReward() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.24, 'triangle', 0.06, i * 0.065));
  }

  playVictory() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => this.tone(n, 0.35, 'triangle', 0.07, i * 0.09));
  }

  playDefeat() {
    this.tone(311.13, 0.35, 'sine', 0.06, 0, 261.63);
    this.tone(246.94, 0.45, 'sine', 0.06, 0.18, 196.0);
  }

  playSummonReveal(isLegendary: boolean) {
    if (isLegendary) {
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((n, i) => this.tone(n, 0.42, 'triangle', 0.075, i * 0.08));
    } else {
      this.tone(440, 0.22, 'sine', 0.055, 0, 659.25);
      this.tone(659.25, 0.28, 'triangle', 0.05, 0.1);
    }
  }
}

export const AudioService = new AudioServiceImpl();
