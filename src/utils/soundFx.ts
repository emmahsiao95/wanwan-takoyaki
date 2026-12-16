class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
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
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPour() {
    this.playTone(260, 0.16, 'triangle', 0.09, 0, 390);
    this.playTone(340, 0.14, 'sine', 0.06, 0.08, 460);
  }

  public playPick() {
    this.playTone(540, 0.07, 'sine', 0.07, 0, 680);
  }

  public playFlip() {
    this.playTone(320, 0.09, 'triangle', 0.08, 0, 520);
    this.playTone(480, 0.08, 'sine', 0.05, 0.05, 620);
  }

  public playSauce() {
    this.playTone(620, 0.09, 'sine', 0.06, 0, 740);
  }

  public playServe(combo: number) {
    const boost = Math.min(combo * 30, 180);
    this.playTone(523.25 + boost, 0.11, 'triangle', 0.08, 0);
    this.playTone(659.25 + boost, 0.11, 'triangle', 0.08, 0.07);
    this.playTone(783.99 + boost, 0.2, 'sine', 0.09, 0.14);
  }

  public playPurchase() {
    this.playTone(587.33, 0.1, 'triangle', 0.09, 0);
    this.playTone(880, 0.22, 'sine', 0.1, 0.09);
  }

  public playRoundEnd() {
    this.playTone(523.25, 0.14, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 0.14, 'triangle', 0.08, 0.2);
    this.playTone(1046.5, 0.3, 'sine', 0.09, 0.3);
  }
}

export const soundFx = new SoundEffects();
