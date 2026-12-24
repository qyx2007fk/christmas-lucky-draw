/* ==========================================================================
   NOËL ATELIER · Procedural Web Audio Music Box & Tactile Holiday SFX
   Zero external audio files — 100% real-time Web Audio synthesis
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  class HolidayAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.sfxEnabled = true;
      this.musicPlaying = false;
      this.musicTimer = null;
      this.noteIndex = 0;

      // Music-box medley: Jingle Bells chorus + We Wish You a Merry Christmas (MIDI notes, beats)
      this.melody = [
        // Jingle Bells
        [76, 0.5], [76, 0.5], [76, 1.0],
        [76, 0.5], [76, 0.5], [76, 1.0],
        [76, 0.5], [79, 0.5], [72, 0.75], [74, 0.25], [76, 1.75], [0, 0.25],
        [77, 0.5], [77, 0.5], [77, 0.75], [77, 0.25],
        [77, 0.5], [76, 0.5], [76, 0.5], [76, 0.25], [76, 0.25],
        [76, 0.5], [74, 0.5], [74, 0.5], [76, 0.5], [74, 1.0], [79, 1.0],
        [76, 0.5], [76, 0.5], [76, 1.0],
        [76, 0.5], [76, 0.5], [76, 1.0],
        [76, 0.5], [79, 0.5], [72, 0.75], [74, 0.25], [76, 1.75], [0, 0.25],
        [77, 0.5], [77, 0.5], [77, 0.75], [77, 0.25],
        [77, 0.5], [76, 0.5], [76, 0.5], [76, 0.25], [76, 0.25],
        [79, 0.5], [79, 0.5], [77, 0.5], [74, 0.5], [72, 2.0],
        // Gentle pause + We Wish You a Merry Christmas
        [0, 0.5],
        [67, 0.5], [72, 0.5], [72, 0.25], [74, 0.25], [72, 0.25], [71, 0.25],
        [69, 0.5], [69, 0.5], [69, 0.5],
        [74, 0.5], [74, 0.25], [76, 0.25], [74, 0.25], [72, 0.25],
        [71, 0.5], [67, 0.5], [67, 0.5],
        [76, 0.5], [76, 0.25], [77, 0.25], [76, 0.25], [74, 0.25],
        [72, 0.5], [69, 0.5], [67, 0.25], [67, 0.25],
        [69, 0.5], [74, 0.5], [71, 0.5], [72, 1.5], [0, 0.75]
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.22;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.65;
        this.sfxGain.connect(this.masterGain);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = !!enabled;
    }

    playCelestaNote(freq, startTime, duration, volume = 0.25, dest = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const target = dest || this.musicGain;

      // Fundamental warm bell tone
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      // Subtle crystalline harmonic (2x octave + slight shimmer)
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.0, startTime);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.16, startTime);
      g2.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(0.45, duration));

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration + 0.45);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(target);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.5);
      osc2.stop(startTime + duration + 0.5);
    }

    toggleMusic() {
      if (this.musicPlaying) {
        this.stopMusic();
        return false;
      }
      this.startMusic();
      return true;
    }

    startMusic() {
      const ctx = this.ensureContext();
      if (!ctx || this.musicPlaying) return;
      this.musicPlaying = true;
      this.scheduleNextMelodyNote();
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }

    scheduleNextMelodyNote() {
      if (!this.musicPlaying || !this.ctx) return;
      const [midi, beats] = this.melody[this.noteIndex];
      const beatMs = 460;
      const durSec = (beats * beatMs) / 1000;

      if (midi > 0) {
        const now = this.ctx.currentTime + 0.02;
        this.playCelestaNote(this.midiToFreq(midi), now, durSec * 1.15, 0.24, this.musicGain);
        // Gentle accompanying bass harmony on strong notes
        if (beats >= 0.75) {
          this.playCelestaNote(this.midiToFreq(midi - 12), now, durSec * 1.4, 0.1, this.musicGain);
        }
      }

      this.noteIndex = (this.noteIndex + 1) % this.melody.length;
      this.musicTimer = setTimeout(() => this.scheduleNextMelodyNote(), beats * beatMs);
    }

    // Crisp brass wheel peg tick
    playPegTick(speedRatio = 0.5) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 680 + Math.min(1, speedRatio) * 420;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    // Soft glass chime for gift box spotlight / hover
    playSpotlightPing(step = 0) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const scale = [60, 62, 64, 67, 69, 72, 74, 76, 79];
      const midi = scale[step % scale.length];
      this.playCelestaNote(this.midiToFreq(midi), ctx.currentTime, 0.22, 0.22, this.sfxGain);
    }

    // Ribbon untie & lid pop
    playBoxPop() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);

      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    // Sleigh bell jingle burst (high filtered noise shimmer)
    playSleighBells(duration = 0.65) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [3135, 3951, 4698, 5274, 6271];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f + idx * 17, now + idx * 0.03);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.03);
        gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.03 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + idx * 0.03);
        osc.stop(now + duration + 0.05);
      });
    }

    // Genshin-style Wish Cinema Audio: Act 1 Cosmic Warp + Harp Glissando
    playWishWarpStart() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Deep warm cosmic sub-swell
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(165, now + 1.5);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.24, now + 0.9);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      sub.connect(subGain);
      subGain.connect(this.sfxGain);
      sub.start(now);
      sub.stop(now + 1.95);

      // Rising starlight harp sweep
      const arp = [60, 64, 67, 71, 72, 76, 79, 83, 84];
      arp.forEach((m, i) => {
        this.playCelestaNote(this.midiToFreq(m), now + i * 0.11, 0.75, 0.2, this.sfxGain);
      });
    }

    // Act 2 Mid-Flight Rarity Ignition Sound (The iconic "Blue -> Gold/Purple!" moment!)
    playWishIgnition(tierCode) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (tierCode === 'SSR') {
        // Dramatic shimmering golden crescendo chord + high bells!
        const notes = [62, 69, 74, 78, 81, 86, 90, 93];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.045, 1.35, 0.3, this.sfxGain);
        });
        this.playSleighBells(1.0);
      } else if (tierCode === 'SR') {
        const notes = [64, 68, 71, 76, 80, 83];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.055, 1.0, 0.26, this.sfxGain);
        });
      } else {
        const notes = [67, 72, 76, 79];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.06, 0.7, 0.22, this.sfxGain);
        });
      }
    }

    // Act 3 Supernova Impact Boom + Choir Bloom
    playWishImpact(tierCode) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Soft cinematic bass drop
      const boom = ctx.createOscillator();
      const boomG = ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(150, now);
      boom.frequency.exponentialRampToValueAtTime(38, now + 0.55);
      boomG.gain.setValueAtTime(0.38, now);
      boomG.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      boom.connect(boomG);
      boomG.connect(this.sfxGain);
      boom.start(now);
      boom.stop(now + 0.7);

      this.playWinFanfare(tierCode);
    }

    // Tiered celebration fanfare
    playWinFanfare(tierCode) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (tierCode === 'SSR') {
        const notes = [60, 64, 67, 72, 76, 79, 84, 88];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.075, 0.9, 0.3, this.sfxGain);
        });
        // Warm golden chord bloom
        [60, 64, 67, 72].forEach((m) => {
          this.playCelestaNote(this.midiToFreq(m), now + 0.56, 1.5, 0.22, this.sfxGain);
        });
        this.playSleighBells(1.1);
      } else if (tierCode === 'SR') {
        const notes = [64, 67, 71, 76, 79, 83];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.075, 0.75, 0.27, this.sfxGain);
        });
        this.playSleighBells(0.75);
      } else if (tierCode === 'R') {
        const notes = [60, 64, 67, 72, 76];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.08, 0.55, 0.24, this.sfxGain);
        });
      } else {
        const notes = [64, 67, 72];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.09, 0.45, 0.2, this.sfxGain);
        });
      }
    }
  }

  Noel.audio = new HolidayAudioEngine();
})(window);
