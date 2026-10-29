/**
 * OmniFlow AI Sound Synthesizer (Web Audio API)
 * Zero-dependency procedural audio cues for automation runs, approvals, and alerts.
 */

const SoundFX = {
  ctx: null,
  enabled: true,

  init() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext && !this.ctx) {
        this.ctx = new AudioContext();
      }
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  },

  resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  playTone(freq, type, duration, gainValue = 0.08, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    this.resumeContext();

    setTimeout(() => {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (err) {}
    }, delay * 1000);
  },

  // Soft haptic tick for buttons
  tick() {
    this.playTone(700, 'sine', 0.04, 0.03, 0);
  },

  // Success chime when automation completes or task is approved
  success() {
    this.playTone(523.25, 'triangle', 0.12, 0.08, 0);       // C5
    this.playTone(659.25, 'triangle', 0.18, 0.07, 0.08);    // E5
    this.playTone(783.99, 'triangle', 0.28, 0.06, 0.16);    // G5
    this.playTone(1046.50, 'triangle', 0.35, 0.05, 0.24);   // C6
  },

  // Notification chime for AI insights or incoming emails
  notification() {
    this.playTone(587.33, 'sine', 0.15, 0.07, 0);     // D5
    this.playTone(880.00, 'sine', 0.25, 0.06, 0.1);   // A5
  },

  // Action executed (e.g. script run step)
  executeStep() {
    this.playTone(320, 'sine', 0.06, 0.05, 0);
    this.playTone(480, 'sine', 0.08, 0.04, 0.05);
  },

  // Alert chime for critical severity or anomaly
  alert() {
    this.playTone(440.00, 'sawtooth', 0.14, 0.06, 0);
    this.playTone(370.00, 'sawtooth', 0.20, 0.06, 0.12);
  }
};

window.addEventListener('click', () => {
  SoundFX.init();
}, { once: true });
