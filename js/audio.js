/* ==========================================================================
   NOËL ATELIER · Multi-Track Luxury Christmas Music Box & Cinema SFX Engine
   6 Curated Holiday Music-Box Presets + Synchronized 5.8s Video-Style Cinema SFX
   ========================================================================== */

(function (global) {
  const Noel = (global.Noel = global.Noel || {});

  const MUSIC_TRACKS = [
    {
      id: 'jingle_bells',
      title: '铃儿响叮当',
      subtitle: 'Jingle Bells · 欢快雪橇八音盒',
      tempoMs: 410,
      timbre: 'celesta',
      notes: [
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
        [79, 0.5], [79, 0.5], [77, 0.5], [74, 0.5], [72, 2.0], [0, 0.5]
      ]
    },
    {
      id: 'silent_night',
      title: '平安夜',
      subtitle: 'Silent Night · 静谧星雪水晶盒',
      tempoMs: 560,
      timbre: 'crystal',
      notes: [
        [79, 0.75], [81, 0.25], [79, 0.5], [76, 1.5],
        [79, 0.75], [81, 0.25], [79, 0.5], [76, 1.5],
        [86, 1.0], [86, 0.5], [83, 1.5],
        [84, 1.0], [84, 0.5], [79, 1.5],
        [81, 1.0], [81, 0.5], [84, 0.75], [83, 0.25], [81, 0.5],
        [79, 0.75], [81, 0.25], [79, 0.5], [76, 1.5],
        [81, 1.0], [81, 0.5], [84, 0.75], [83, 0.25], [81, 0.5],
        [79, 0.75], [81, 0.25], [79, 0.5], [76, 1.5],
        [86, 1.0], [86, 0.5], [89, 0.75], [86, 0.25], [83, 0.5],
        [84, 1.5], [88, 1.5],
        [84, 0.5], [79, 0.5], [76, 0.5], [79, 0.75], [77, 0.25], [74, 0.5],
        [72, 2.25], [0, 0.75]
      ]
    },
    {
      id: 'merry_christmas',
      title: '祝你圣诞快乐',
      subtitle: 'We Wish You a Merry Christmas · 宫廷圆舞曲',
      tempoMs: 420,
      timbre: 'celesta',
      notes: [
        [67, 0.5], [72, 0.5], [72, 0.25], [74, 0.25], [72, 0.25], [71, 0.25],
        [69, 0.5], [69, 0.5], [69, 0.5],
        [74, 0.5], [74, 0.25], [76, 0.25], [74, 0.25], [72, 0.25],
        [71, 0.5], [67, 0.5], [67, 0.5],
        [76, 0.5], [76, 0.25], [77, 0.25], [76, 0.25], [74, 0.25],
        [72, 0.5], [69, 0.5], [67, 0.25], [67, 0.25],
        [69, 0.5], [74, 0.5], [71, 0.5], [72, 1.5],
        [67, 0.5], [72, 0.5], [72, 0.5], [72, 0.5], [71, 1.0],
        [71, 0.5], [72, 0.5], [71, 0.5], [69, 0.5], [67, 1.0],
        [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [79, 0.5], [67, 0.5],
        [67, 0.25], [67, 0.25], [69, 0.5], [74, 0.5], [71, 0.5], [72, 1.75], [0, 0.5]
      ]
    },
    {
      id: 'o_christmas_tree',
      title: '圣诞树',
      subtitle: 'O Tannenbaum · 巴黎经典发条盒',
      tempoMs: 480,
      timbre: 'harp',
      notes: [
        [67, 0.5], [72, 0.75], [72, 0.25], [72, 1.0],
        [74, 0.5], [76, 0.75], [76, 0.25], [76, 1.0],
        [76, 0.25], [74, 0.25], [76, 0.5], [77, 0.5], [71, 0.5], [74, 0.5], [72, 1.25], [0, 0.25],
        [67, 0.5], [72, 0.75], [72, 0.25], [72, 1.0],
        [74, 0.5], [76, 0.75], [76, 0.25], [76, 1.0],
        [76, 0.25], [74, 0.25], [76, 0.5], [77, 0.5], [71, 0.5], [74, 0.5], [72, 1.25],
        [79, 0.25], [79, 0.25], [76, 0.5], [81, 1.0], [79, 0.25], [79, 0.25], [77, 0.5], [77, 1.0],
        [77, 0.25], [77, 0.25], [74, 0.5], [79, 1.0], [77, 0.25], [77, 0.25], [76, 0.5], [76, 1.0],
        [67, 0.5], [72, 0.75], [72, 0.25], [72, 1.0],
        [74, 0.5], [76, 0.75], [76, 0.25], [76, 1.0],
        [76, 0.25], [74, 0.25], [76, 0.5], [77, 0.5], [71, 0.5], [74, 0.5], [72, 1.75], [0, 0.5]
      ]
    },
    {
      id: 'deck_the_halls',
      title: '装点圣诞大厅',
      subtitle: 'Deck the Halls · 鎏金舞会颂歌',
      tempoMs: 390,
      timbre: 'celesta',
      notes: [
        [79, 0.75], [77, 0.25], [76, 0.5], [74, 0.5], [72, 0.5], [74, 0.5], [76, 0.5], [72, 0.5],
        [74, 0.25], [76, 0.25], [77, 0.25], [74, 0.25], [76, 0.75], [74, 0.25], [72, 0.5], [71, 0.5], [72, 1.0],
        [79, 0.75], [77, 0.25], [76, 0.5], [74, 0.5], [72, 0.5], [74, 0.5], [76, 0.5], [72, 0.5],
        [74, 0.25], [76, 0.25], [77, 0.25], [74, 0.25], [76, 0.75], [74, 0.25], [72, 0.5], [71, 0.5], [72, 1.0],
        [74, 0.75], [76, 0.25], [77, 0.5], [74, 0.5], [76, 0.75], [77, 0.25], [79, 0.5], [74, 0.5],
        [76, 0.25], [77, 0.25], [79, 0.5], [81, 0.25], [83, 0.25], [84, 0.5], [83, 0.5], [81, 0.5], [79, 1.0],
        [79, 0.75], [77, 0.25], [76, 0.5], [74, 0.5], [72, 0.5], [74, 0.5], [76, 0.5], [72, 0.5],
        [81, 0.25], [81, 0.25], [81, 0.25], [81, 0.25], [79, 0.75], [77, 0.25], [76, 0.5], [74, 0.5], [72, 1.5], [0, 0.5]
      ]
    },
    {
      id: 'greensleeves',
      title: '绿袖子 · 冬夜小夜曲',
      subtitle: 'What Child Is This · 古典鎏金竖琴',
      tempoMs: 500,
      timbre: 'harp',
      notes: [
        [69, 0.5], [72, 1.0], [74, 0.5], [76, 0.75], [77, 0.25], [76, 0.5],
        [74, 1.0], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5],
        [72, 1.0], [69, 0.5], [69, 0.75], [68, 0.25], [69, 0.5],
        [71, 1.0], [68, 0.5], [64, 1.0],
        [69, 0.5], [72, 1.0], [74, 0.5], [76, 0.75], [77, 0.25], [76, 0.5],
        [74, 1.0], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5],
        [72, 0.75], [71, 0.25], [69, 0.5], [68, 0.75], [66, 0.25], [68, 0.5],
        [69, 1.5], [69, 1.0],
        [79, 1.5], [79, 0.75], [77, 0.25], [76, 0.5],
        [74, 1.0], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5],
        [72, 1.0], [69, 0.5], [69, 0.75], [68, 0.25], [69, 0.5],
        [71, 1.0], [68, 0.5], [64, 1.5],
        [79, 1.5], [79, 0.75], [77, 0.25], [76, 0.5],
        [74, 1.0], [71, 0.5], [67, 0.75], [69, 0.25], [71, 0.5],
        [72, 0.75], [71, 0.25], [69, 0.5], [68, 0.75], [66, 0.25], [68, 0.5],
        [69, 2.0], [0, 0.75]
      ]
    }
  ];

  class HolidayAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.sfxEnabled = true;
      this.musicPlaying = false;
      this.musicTimer = null;
      this.trackIndex = 0;
      this.noteIndex = 0;
      this.listeners = new Set();

      // Remember last chosen track cleanly
      try {
        const savedId = localStorage.getItem('noel_music_track_id');
        if (savedId) {
          const found = MUSIC_TRACKS.findIndex((t) => t.id === savedId);
          if (found >= 0) this.trackIndex = found;
        }
      } catch (e) {}
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit() {
      this.listeners.forEach((fn) => {
        try { fn(this.getState()); } catch (e) {}
      });
    }

    getTracks() {
      return MUSIC_TRACKS;
    }

    getCurrentTrack() {
      return MUSIC_TRACKS[this.trackIndex] || MUSIC_TRACKS[0];
    }

    getState() {
      return {
        playing: this.musicPlaying,
        trackIndex: this.trackIndex,
        track: this.getCurrentTrack()
      };
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.82;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.24;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.68;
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

    playCelestaNote(freq, startTime, duration, volume = 0.25, dest = null, timbre = 'celesta') {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const target = dest || this.musicGain;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = timbre === 'harp' ? 'triangle' : 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = timbre === 'crystal' ? 'sine' : 'triangle';
      osc2.frequency.setValueAtTime(timbre === 'crystal' ? freq * 3.0 : freq * 2.0, startTime);

      const g2 = ctx.createGain();
      const overtoneVol = timbre === 'crystal' ? 0.14 : timbre === 'harp' ? 0.12 : 0.18;
      g2.gain.setValueAtTime(overtoneVol, startTime);
      g2.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(0.42, duration));

      const release = timbre === 'crystal' ? 0.72 : timbre === 'harp' ? 0.62 : 0.48;
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.011);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration + release);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(target);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + release + 0.05);
      osc2.stop(startTime + duration + release + 0.05);
    }

    selectTrack(trackId, autoPlay = true) {
      const idx = MUSIC_TRACKS.findIndex((t) => t.id === trackId);
      if (idx < 0) return this.getCurrentTrack();
      this.trackIndex = idx;
      this.noteIndex = 0;
      try { localStorage.setItem('noel_music_track_id', MUSIC_TRACKS[idx].id); } catch (e) {}

      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }

      if (autoPlay || this.musicPlaying) {
        this.musicPlaying = false;
        this.startMusic();
      } else {
        this.emit();
      }
      return this.getCurrentTrack();
    }

    nextTrack() {
      const nextIdx = (this.trackIndex + 1) % MUSIC_TRACKS.length;
      return this.selectTrack(MUSIC_TRACKS[nextIdx].id, true);
    }

    prevTrack() {
      const prevIdx = (this.trackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
      return this.selectTrack(MUSIC_TRACKS[prevIdx].id, true);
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
      if (!ctx) return;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
      this.musicPlaying = true;
      this.emit();
      this.scheduleNextMelodyNote();
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
      this.emit();
    }

    scheduleNextMelodyNote() {
      if (!this.musicPlaying || !this.ctx) return;
      const track = this.getCurrentTrack();
      const notes = track.notes;
      if (this.noteIndex >= notes.length) this.noteIndex = 0;

      const [midi, beats] = notes[this.noteIndex];
      const beatMs = track.tempoMs || 450;
      const durSec = (beats * beatMs) / 1000;

      if (midi > 0) {
        const now = this.ctx.currentTime + 0.02;
        this.playCelestaNote(this.midiToFreq(midi), now, durSec * 1.15, 0.25, this.musicGain, track.timbre);
        if (beats >= 0.75) {
          this.playCelestaNote(this.midiToFreq(midi - 12), now, durSec * 1.45, 0.11, this.musicGain, track.timbre);
          if (beats >= 1.25) {
            this.playCelestaNote(this.midiToFreq(midi - 5), now + 0.04, durSec * 1.2, 0.08, this.musicGain, track.timbre);
          }
        }
      }

      this.noteIndex = (this.noteIndex + 1) % notes.length;
      this.musicTimer = setTimeout(() => this.scheduleNextMelodyNote(), beats * beatMs);
    }

    // Crisp mechanical brass-and-wood wheel peg clapper tick (pitch & crispness follow wheel speed!)
    playPegTick(speedRatio = 0.5) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 640 + Math.min(1, speedRatio) * 460;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.042);

      const vol = 0.2 + Math.min(1, speedRatio) * 0.1;
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    // Soft velvety wind-up chime when wheel begins spinning
    playWheelSpinStart() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [67, 72, 76, 79];
      notes.forEach((m, i) => {
        this.playCelestaNote(this.midiToFreq(m), now + i * 0.045, 0.35, 0.18, this.sfxGain, 'crystal');
      });
    }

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
        gain.gain.linearRampToValueAtTime(0.065, now + idx * 0.03 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + idx * 0.03);
        osc.stop(now + duration + 0.05);
      });
    }

    // Cinema Act 1 (0ms): Sapphire Star Entry Shimmer & Descending Fairy Chimes
    playWishWarpStart() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(210, now + 1.4);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.22, now + 0.85);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);
      sub.connect(subGain);
      subGain.connect(this.sfxGain);
      sub.start(now);
      sub.stop(now + 1.75);

      const arp = [72, 76, 79, 83, 84, 88, 91, 96];
      arp.forEach((m, i) => {
        this.playCelestaNote(this.midiToFreq(m), now + i * 0.09, 0.72, 0.2, this.sfxGain, 'crystal');
      });
    }

    // Cinema Act 2 (1350ms): Tri-Color Ribbon Vortex Rising Harp Swirl
    playWishIgnition(tierCode) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (tierCode === 'SSR' || tierCode === 'MYSTERY') {
        const notes = [62, 69, 74, 78, 81, 86, 90, 93, 98];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.06, 1.35, 0.28, this.sfxGain, 'celesta');
        });
        this.playSleighBells(1.1);
      } else if (tierCode === 'SR') {
        const notes = [64, 68, 71, 76, 80, 83];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.065, 1.05, 0.25, this.sfxGain, 'celesta');
        });
      } else {
        const notes = [67, 72, 76, 79, 84];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.07, 0.85, 0.22, this.sfxGain, 'crystal');
        });
      }
    }

    // Cinema Act 3 (3150ms): Golden Sunburst & Winged Wreath Bell Choir Bloom
    playWishImpact(tierCode) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const boom = ctx.createOscillator();
      const boomG = ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(165, now);
      boom.frequency.exponentialRampToValueAtTime(42, now + 0.62);
      boomG.gain.setValueAtTime(0.38, now);
      boomG.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      boom.connect(boomG);
      boomG.connect(this.sfxGain);
      boom.start(now);
      boom.stop(now + 0.75);

      this.playWinFanfare(tierCode);
    }

    playWinFanfare(tierCode) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (tierCode === 'SSR' || tierCode === 'MYSTERY') {
        const notes = [60, 64, 67, 72, 76, 79, 84, 88, 91];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.07, 1.05, 0.3, this.sfxGain, 'celesta');
        });
        [60, 64, 67, 72, 76].forEach((m) => {
          this.playCelestaNote(this.midiToFreq(m), now + 0.55, 1.6, 0.22, this.sfxGain, 'crystal');
        });
        this.playSleighBells(1.25);
      } else if (tierCode === 'SR') {
        const notes = [64, 67, 71, 76, 79, 83];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.075, 0.85, 0.27, this.sfxGain, 'celesta');
        });
        this.playSleighBells(0.8);
      } else if (tierCode === 'R') {
        const notes = [60, 64, 67, 72, 76];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.08, 0.65, 0.24, this.sfxGain, 'celesta');
        });
      } else {
        const notes = [64, 67, 72];
        notes.forEach((m, i) => {
          this.playCelestaNote(this.midiToFreq(m), now + i * 0.09, 0.5, 0.2, this.sfxGain, 'crystal');
        });
      }
    }
  }

  Noel.MUSIC_TRACKS = MUSIC_TRACKS;
  Noel.audio = new HolidayAudioEngine();
})(window);
