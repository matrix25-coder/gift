/**
 * Birthday Puzzle Game Procedural Audio Engine
 * Pure Web Audio API: Chimes, Tile clicks, Safe gear ticks, Fanfare, Music Box
 */

class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicPlaying = false;
    this.musicTimer = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
  }

  playNote(freq, time, duration = 0.6, type = "sine", vol = 0.2) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    osc.stop(time + duration);
  }

  // Star connection crystal chime
  playStarChime(index = 0) {
    this.init();
    if (!this.ctx || this.muted) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
    const freq = scale[index % scale.length];
    const now = this.ctx.currentTime;
    this.playNote(freq, now, 0.8, "sine", 0.25);
    this.playNote(freq * 2, now, 0.5, "triangle", 0.1);
  }

  // Tile slide click
  playTileClick() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Safe lock mechanical tick
  playDialTick() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.03);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  // Stage clear harp fanfare
  playStageClear() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const arpeggio = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    arpeggio.forEach((freq, i) => {
      this.playNote(freq, now + i * 0.08, 1.2, "sine", 0.2);
    });
  }

  // Vault door opening heavy rumble & magical chime
  playVaultOpen() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Heavy slide
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.linearRampToValueAtTime(40, now + 1.2);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);

    // Chimes
    setTimeout(() => {
      this.playStageClear();
    }, 400);
  }

  // Candle blow whoosh
  playCandleBlow() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(150, now + 0.5);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  // Soft romantic music box Happy Birthday melody
  playHappyBirthday() {
    this.init();
    if (!this.ctx) return;
    this.musicPlaying = true;

    const notes = [
      { f: 261.63, d: 0.75 }, { f: 261.63, d: 0.25 }, { f: 293.66, d: 1.00 }, { f: 261.63, d: 1.00 }, { f: 349.23, d: 1.00 }, { f: 329.63, d: 2.00 },
      { f: 261.63, d: 0.75 }, { f: 261.63, d: 0.25 }, { f: 293.66, d: 1.00 }, { f: 261.63, d: 1.00 }, { f: 392.00, d: 1.00 }, { f: 349.23, d: 2.00 },
      { f: 261.63, d: 0.75 }, { f: 261.63, d: 0.25 }, { f: 523.25, d: 1.00 }, { f: 440.00, d: 1.00 }, { f: 349.23, d: 1.00 }, { f: 329.63, d: 1.00 }, { f: 293.66, d: 2.00 },
      { f: 466.16, d: 0.75 }, { f: 466.16, d: 0.25 }, { f: 440.00, d: 1.00 }, { f: 349.23, d: 1.00 }, { f: 392.00, d: 1.00 }, { f: 349.23, d: 2.50 }
    ];

    let t = this.ctx.currentTime + 0.1;
    const beat = 0.54;

    notes.forEach((item) => {
      this.playNote(item.f, t, item.d * beat * 1.5, "sine", 0.2);
      this.playNote(item.f * 2, t, item.d * beat * 0.8, "triangle", 0.08); // subtle bell overtone
      t += item.d * beat;
    });

    const dur = (t - this.ctx.currentTime) * 1000;
    clearTimeout(this.musicTimer);
    this.musicTimer = setTimeout(() => {
      if (this.musicPlaying) {
        this.musicTimer = setTimeout(() => this.playHappyBirthday(), 4000);
      }
    }, dur);
  }

  stopMusic() {
    this.musicPlaying = false;
    clearTimeout(this.musicTimer);
  }

  toggleMusic() {
    if (this.musicPlaying) {
      this.stopMusic();
    } else {
      this.playHappyBirthday();
    }
    return this.musicPlaying;
  }
}

window.gameAudio = new GameAudio();
