/**
 * Ambient Studio Audio Engine
 * ----------------------------
 * High-fidelity Web Audio synthesis:
 * - Lush ambient piano / kalimba / chime chords
 * - Emotional "Happy Birthday" melody with warm reverb and detuned harmonics
 * - Interactive foley: wax seal break, crystal chime, ember whoosh
 */

class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.reverbNode = null;
    this.isPlayingSong = false;
    this.muted = false;
    this.songTimer = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();

    // Master bus
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

    // Create algorithmic studio reverb
    this.createReverb();
    this.masterGain.connect(this.ctx.destination);
  }

  createReverb() {
    if (!this.ctx) return;
    const rate = this.ctx.sampleRate;
    const length = rate * 2.2;
    const decay = 2.0;
    const impulse = this.ctx.createBuffer(2, length, rate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
      const n = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      left[i] = n;
      right[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }

    this.reverbNode = this.ctx.createConvolver();
    this.reverbNode.buffer = impulse;

    const reverbGain = this.ctx.createGain();
    reverbGain.gain.setValueAtTime(0.45, this.ctx.currentTime);

    this.reverbNode.connect(reverbGain);
    reverbGain.connect(this.masterGain);
  }

  // Plays a rich, warm music box / acoustic chime note
  playChime(freq, time, duration = 1.4, velocity = 0.25) {
    if (!this.ctx || this.muted) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    // Fundamental (sine) + subtle detuned warm harmonics (triangle)
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 1.002, time); // detuned chorus

    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 2.0, time); // bell octave overtone

    // Lowpass filter for warm analog feel
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3200, time);
    filter.frequency.exponentialRampToValueAtTime(800, time + duration);

    // Envelope
    noteGain.gain.setValueAtTime(0, time);
    noteGain.gain.linearRampToValueAtTime(velocity, time + 0.012);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(noteGain);
    osc2.connect(noteGain);
    osc3.connect(noteGain);
    noteGain.connect(filter);
    filter.connect(this.masterGain);
    if (this.reverbNode) {
      filter.connect(this.reverbNode);
    }

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    osc1.stop(time + duration);
    osc2.stop(time + duration);
    osc3.stop(time + duration);
  }

  // Sound effects
  playSealCrack() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    // Harmonic golden chime cascade
    const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    chord.forEach((freq, idx) => {
      this.playChime(freq, now + idx * 0.05, 1.8, 0.2);
    });
  }

  playEmberWhoosh() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(150, now + 0.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();

    // Accompanying soft bell
    this.playChime(880, now + 0.1, 2.2, 0.18);
  }

  playRipple() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 783.99, 987.77, 1318.51];
    const n = notes[Math.floor(Math.random() * notes.length)];
    this.playChime(n, now, 0.8, 0.08);
  }

  // Elegant "Happy Birthday" rendition with bass harmony
  playSong() {
    this.init();
    if (!this.ctx) return;
    this.isPlayingSong = true;

    // Melody: [freq, durationInBeats, optionalBassFreq]
    const song = [
      // Happy Birthday to you
      { f: 261.63, b: 130.81, d: 0.75 },
      { f: 261.63, b: null, d: 0.25 },
      { f: 293.66, b: 146.83, d: 1.00 },
      { f: 261.63, b: null, d: 1.00 },
      { f: 349.23, b: 174.61, d: 1.00 },
      { f: 329.63, b: 164.81, d: 2.00 },

      // Happy Birthday to you
      { f: 261.63, b: 130.81, d: 0.75 },
      { f: 261.63, b: null, d: 0.25 },
      { f: 293.66, b: 146.83, d: 1.00 },
      { f: 261.63, b: null, d: 1.00 },
      { f: 392.00, b: 196.00, d: 1.00 },
      { f: 349.23, b: 174.61, d: 2.00 },

      // Happy Birthday dear [Name]
      { f: 261.63, b: 130.81, d: 0.75 },
      { f: 261.63, b: null, d: 0.25 },
      { f: 523.25, b: 261.63, d: 1.00 },
      { f: 440.00, b: 220.00, d: 1.00 },
      { f: 349.23, b: 174.61, d: 1.00 },
      { f: 329.63, b: 164.81, d: 1.00 },
      { f: 293.66, b: 146.83, d: 2.00 },

      // Happy Birthday to you!
      { f: 466.16, b: 233.08, d: 0.75 },
      { f: 466.16, b: null, d: 0.25 },
      { f: 440.00, b: 220.00, d: 1.00 },
      { f: 349.23, b: 174.61, d: 1.00 },
      { f: 392.00, b: 196.00, d: 1.00 },
      { f: 349.23, b: 174.61, d: 2.50 }
    ];

    let t = this.ctx.currentTime + 0.1;
    const beat = 0.58; // seconds per beat

    song.forEach((item) => {
      this.playChime(item.f, t, item.d * beat * 1.8, 0.22);
      if (item.b) {
        // Deep warm acoustic bass note
        this.playChime(item.b, t, item.d * beat * 2.2, 0.16);
      }
      t += item.d * beat;
    });

    const totalDur = (t - this.ctx.currentTime) * 1000;
    clearTimeout(this.songTimer);
    this.songTimer = setTimeout(() => {
      if (this.isPlayingSong) {
        this.songTimer = setTimeout(() => this.playSong(), 4500); // loop gracefully
      }
    }, totalDur);
  }

  stopSong() {
    this.isPlayingSong = false;
    clearTimeout(this.songTimer);
  }

  toggle() {
    if (this.isPlayingSong) {
      this.stopSong();
    } else {
      this.playSong();
    }
    return this.isPlayingSong;
  }
}

window.ambientAudio = new AmbientAudioEngine();
