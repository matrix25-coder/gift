/**
 * Birthday Gift Edition Controller
 * --------------------------------
 * Adds heartwarming birthday elements to Animated ASCII Portrait:
 * - 3D Gift Box Unwrapping Experience
 * - Web Audio API Happy Birthday Music Box & Sound Effects
 * - Interactive Blowable Birthday Cake with Candles & Smoke
 * - Floating ASCII Balloons with pop physics
 * - Real-time ASCII Party Hat anchored to the head
 * - Confetti & Fireworks Particle System
 * - Personalized Birthday Card / Letter Modal with customizer
 * - Shareable Link Generator (with ?name=...&msg=... URL params)
 * - Polaroid Snapshot exporter
 */

(() => {
  "use strict";

  // --- Configuration & State ---
  const state = {
    unwrapped: false,
    musicPlaying: false,
    candlesBlown: false,
    partyHatEnabled: true,
    balloonsEnabled: true,
    recipientName: "Birthday Star",
    senderName: "Your Friend",
    birthdayWish: "Wishing you a year filled with radiant joy, endless inspiration, and magical moments. You bring so much light to everyone around you—keep glowing!",
    age: "",
    soundMuted: false
  };

  // Load from URL or LocalStorage
  function loadCustomizations() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("name")) state.recipientName = params.get("name").trim();
    else if (localStorage.getItem("bday_recipient")) state.recipientName = localStorage.getItem("bday_recipient");

    if (params.get("from")) state.senderName = params.get("from").trim();
    else if (localStorage.getItem("bday_sender")) state.senderName = localStorage.getItem("bday_sender");

    if (params.get("msg")) state.birthdayWish = params.get("msg").trim();
    else if (localStorage.getItem("bday_msg")) state.birthdayWish = localStorage.getItem("bday_msg");

    if (params.get("age")) state.age = params.get("age").trim();
    else if (localStorage.getItem("bday_age")) state.age = localStorage.getItem("bday_age");
  }

  function saveCustomizations(name, from, msg, age) {
    state.recipientName = name || "Birthday Star";
    state.senderName = from || "Your Friend";
    state.birthdayWish = msg || "";
    state.age = age || "";

    localStorage.setItem("bday_recipient", state.recipientName);
    localStorage.setItem("bday_sender", state.senderName);
    localStorage.setItem("bday_msg", state.birthdayWish);
    localStorage.setItem("bday_age", state.age);

    updateGreetingText();
  }

  // --- Web Audio Music Box Synthesizer ---
  let audioCtx = null;
  let musicTimer = null;
  let isPlayingSong = false;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  // Synthesize a chime / music box bell note
  function playMusicBoxNote(freq, time, duration = 0.8, volume = 0.22) {
    if (!audioCtx || state.soundMuted) return;

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    // Pure bell-like harmonics: Sine fundamental + gentle octave harmonic
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, time);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, time);

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(volume, time);

    gainNode.gain.setValueAtTime(0, time);
    gainNode.gain.linearRampToValueAtTime(1, time + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration);
    osc2.stop(time + duration);
  }

  // Sound Effects
  function playPopSound() {
    initAudio();
    if (!audioCtx || state.soundMuted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(650, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playSparkleSound() {
    initAudio();
    if (!audioCtx || state.soundMuted) return;
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => {
      playMusicBoxNote(f, now + i * 0.06, 0.4, 0.15);
    });
  }

  function playBlowSound() {
    initAudio();
    if (!audioCtx || state.soundMuted) return;
    // Gentle pink-ish noise for blowing wind
    const bufferSize = audioCtx.sampleRate * 0.6;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99 * b0 + white * 0.05;
      b1 = 0.96 * b1 + white * 0.1;
      b2 = 0.85 * b2 + white * 0.2;
      data[i] = (b0 + b1 + b2) * 0.25;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(800, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.6);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
  }

  // "Happy Birthday to You" notes & durations
  const BDAY_SONG = [
    // Phrase 1: Happy Birthday to you
    { note: 261.63, dur: 0.75 }, // C4
    { note: 261.63, dur: 0.25 }, // C4
    { note: 293.66, dur: 1.00 }, // D4
    { note: 261.63, dur: 1.00 }, // C4
    { note: 349.23, dur: 1.00 }, // F4
    { note: 329.63, dur: 2.00 }, // E4

    // Phrase 2: Happy Birthday to you
    { note: 261.63, dur: 0.75 }, // C4
    { note: 261.63, dur: 0.25 }, // C4
    { note: 293.66, dur: 1.00 }, // D4
    { note: 261.63, dur: 1.00 }, // C4
    { note: 392.00, dur: 1.00 }, // G4
    { note: 349.23, dur: 2.00 }, // F4

    // Phrase 3: Happy Birthday dear [Name]
    { note: 261.63, dur: 0.75 }, // C4
    { note: 261.63, dur: 0.25 }, // C4
    { note: 523.25, dur: 1.00 }, // C5
    { note: 440.00, dur: 1.00 }, // A4
    { note: 349.23, dur: 1.00 }, // F4
    { note: 329.63, dur: 1.00 }, // E4
    { note: 293.66, dur: 2.00 }, // D4

    // Phrase 4: Happy Birthday to you!
    { note: 466.16, dur: 0.75 }, // A#4
    { note: 466.16, dur: 0.25 }, // A#4
    { note: 440.00, dur: 1.00 }, // A4
    { note: 349.23, dur: 1.00 }, // F4
    { note: 392.00, dur: 1.00 }, // G4
    { note: 349.23, dur: 2.50 }, // F4
  ];

  function playHappyBirthdaySong() {
    initAudio();
    if (!audioCtx) return;
    isPlayingSong = true;
    updateMusicButton();

    let currentTime = audioCtx.currentTime + 0.1;
    const tempo = 0.52; // seconds per beat

    BDAY_SONG.forEach((item) => {
      playMusicBoxNote(item.note, currentTime, item.dur * tempo * 1.5, 0.24);
      currentTime += item.dur * tempo;
    });

    const totalDuration = (currentTime - audioCtx.currentTime) * 1000;
    clearTimeout(musicTimer);
    musicTimer = setTimeout(() => {
      if (isPlayingSong) {
        // Loop song softly after a brief pause
        musicTimer = setTimeout(playHappyBirthdaySong, 3500);
      }
    }, totalDuration);
  }

  function stopHappyBirthdaySong() {
    isPlayingSong = false;
    clearTimeout(musicTimer);
    updateMusicButton();
  }

  function toggleMusic() {
    initAudio();
    if (isPlayingSong) {
      stopHappyBirthdaySong();
    } else {
      playHappyBirthdaySong();
    }
  }

  function updateMusicButton() {
    const btn = document.getElementById("bday-music-btn");
    if (!btn) return;
    if (isPlayingSong) {
      btn.innerHTML = `<span class="icon">🎵</span> Music: On`;
      btn.classList.add("playing");
    } else {
      btn.innerHTML = `<span class="icon">🔇</span> Music: Off`;
      btn.classList.remove("playing");
    }
  }

  // --- Confetti & Fireworks Canvas System ---
  const confettiCanvas = document.createElement("canvas");
  confettiCanvas.id = "bday-confetti";
  document.body.appendChild(confettiCanvas);
  const cctx = confettiCanvas.getContext("2d");

  const particles = [];
  const fireworks = [];
  const asciiChars = ["★", "♥", "♦", "✧", "🎂", "🎉", "✨", "♫", "•", "0", "1"];
  const festiveColors = [
    "#ff477e", "#ff70a6", "#ffd166", "#06d6a0", "#118ab2",
    "#70d6ff", "#e0aaff", "#c77dff", "#ff9e00", "#ffffff"
  ];

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  function spawnConfetti(x, y, count = 50) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8;
      particles.push({
        x: x || window.innerWidth / 2,
        y: y || window.innerHeight / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        color: festiveColors[Math.floor(Math.random() * festiveColors.length)],
        char: Math.random() > 0.4 ? asciiChars[Math.floor(Math.random() * asciiChars.length)] : null,
        size: 8 + Math.random() * 12,
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 12,
        life: 1.0,
        decay: 0.008 + Math.random() * 0.012
      });
    }
  }

  function spawnFireworks(x, y) {
    const color = festiveColors[Math.floor(Math.random() * festiveColors.length)];
    const count = 40 + Math.floor(Math.random() * 30);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 6.5;
      fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 2 + Math.random() * 3.5,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02
      });
    }
    playPopSound();
  }

  function updateAndDrawParticles() {
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    // Update confetti particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // gravity
      p.vx *= 0.98; // drag
      p.rotation += p.vr;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > window.innerHeight + 40) {
        particles.splice(i, 1);
        continue;
      }

      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate((p.rotation * Math.PI) / 180);
      cctx.globalAlpha = Math.max(0, p.life);

      if (p.char) {
        cctx.font = `bold ${p.size}px 'Courier New', monospace`;
        cctx.fillStyle = p.color;
        cctx.textAlign = "center";
        cctx.textBaseline = "middle";
        cctx.fillText(p.char, 0, 0);
      } else {
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      cctx.restore();
    }

    // Update fireworks sparks
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.05;
      f.alpha -= f.decay;

      if (f.alpha <= 0) {
        fireworks.splice(i, 1);
        continue;
      }

      cctx.save();
      cctx.globalAlpha = f.alpha;
      cctx.fillStyle = f.color;
      cctx.shadowBlur = 8;
      cctx.shadowColor = f.color;
      cctx.beginPath();
      cctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      cctx.fill();
      cctx.restore();
    }

    requestAnimationFrame(updateAndDrawParticles);
  }
  requestAnimationFrame(updateAndDrawParticles);

  // Trigger confetti burst on click/tap
  window.addEventListener("pointerdown", (e) => {
    // Avoid triggering if interacting with buttons/inputs
    if (e.target.closest("#bday-modal, #bday-card-modal, #bday-toolbar, button, input, textarea")) return;
    spawnConfetti(e.clientX, e.clientY, 15);
  });

  // --- Floating ASCII Balloons ---
  const balloons = [];
  const BALLOON_ASCII = [
    [" .---. ", "/  ★  \\", "\\  *  /", " '---' ", "   |   ", "  /    ", "  ~    "],
    ["  .-.  ", " ( ♥ ) ", "  '-'  ", "   |   ", "   ~   "],
    ["  ,o.  ", " ( B ) ", "  '-'  ", "   |   ", "  /    ", "  ~    "],
    ["  .-.  ", " (DAY) ", "  '-'  ", "   |   ", "   ~   "]
  ];

  function spawnBalloon() {
    if (!state.balloonsEnabled || !state.unwrapped) return;
    const template = BALLOON_ASCII[Math.floor(Math.random() * BALLOON_ASCII.length)];
    const color = festiveColors[Math.floor(Math.random() * (festiveColors.length - 1))];
    const el = document.createElement("div");
    el.className = "ascii-balloon";
    el.style.color = color;
    el.style.left = `${Math.random() * (window.innerWidth - 100) + 50}px`;
    el.style.bottom = "-120px";
    el.innerHTML = template.join("<br/>");

    el.addEventListener("click", (e) => {
      e.stopPropagation();
      playPopSound();
      const rect = el.getBoundingClientRect();
      spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 25);
      el.remove();
      const idx = balloons.indexOf(el);
      if (idx !== -1) balloons.splice(idx, 1);
    });

    document.body.appendChild(el);
    balloons.push({
      el,
      x: parseFloat(el.style.left),
      y: -120,
      speed: 0.8 + Math.random() * 1.2,
      sway: Math.random() * 10,
      swaySpeed: 0.02 + Math.random() * 0.02,
      time: Math.random() * 100
    });
  }

  function updateBalloons() {
    if (state.balloonsEnabled && state.unwrapped) {
      if (balloons.length < 5 && Math.random() < 0.015) {
        spawnBalloon();
      }
    }
    for (let i = balloons.length - 1; i >= 0; i--) {
      const b = balloons[i];
      b.time += b.swaySpeed;
      b.y += b.speed;
      const swayX = Math.sin(b.time) * 25;
      b.el.style.transform = `translate(${swayX}px, ${-b.y}px)`;

      if (b.y > window.innerHeight + 250) {
        b.el.remove();
        balloons.splice(i, 1);
      }
    }
    requestAnimationFrame(updateBalloons);
  }
  requestAnimationFrame(updateBalloons);

  // --- Real-Time ASCII Party Hat ---
  // Hooked via window.PORTRAIT_DRAW_OVERLAY
  const PARTY_HAT_ASCII = [
    { text: "   *   ", color: "#ffd166" }, // Pom-pom
    { text: "  / \\  ", color: "#ff477e" },
    { text: " / * \\ ", color: "#ffd166" },
    { text: "/  o  \\", color: "#06d6a0" },
    { text: "| * * |", color: "#70d6ff" },
    { text: "=======", color: "#e0aaff" }
  ];

  window.PORTRAIT_DRAW_OVERLAY = function (ctx, info) {
    if (!state.partyHatEnabled || !state.unwrapped) return;

    const { face, offsetX, offsetY, cols, rows, cellW, cellH, t, breathe, motion } = info;
    if (!face) return;

    // Anchor hat atop the face oval
    const headX = offsetX + face.x * cols * cellW;
    const headTopY = offsetY + (face.y - face.h * 1.02) * rows * cellH;

    // Subtle bobbing & sway
    const hatSway = Math.sin(t * 1.25) * 1.5 * motion;
    const hatTilt = Math.sin(t * 0.6) * 0.06 * motion;

    // Smooth fade in as reveal finishes
    const hatAlpha = Math.min(1, Math.max(0, (t - 1.2) / 1.5));
    if (hatAlpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = hatAlpha;
    ctx.translate(headX + hatSway, headTopY);
    ctx.rotate(hatTilt);

    const hatFontH = Math.max(12, cellH * 1.2);
    ctx.font = `bold ${hatFontH}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    const totalLines = PARTY_HAT_ASCII.length;
    for (let i = 0; i < totalLines; i++) {
      const line = PARTY_HAT_ASCII[i];
      const lineY = -(totalLines - 1 - i) * (hatFontH * 0.9);
      ctx.fillStyle = line.color;
      ctx.shadowColor = line.color;
      ctx.shadowBlur = 6;
      ctx.fillText(line.text, 0, lineY);
    }

    ctx.restore();
  };

  // --- UI: Greeting Banner & Controls ---
  function updateGreetingText() {
    const titleEl = document.getElementById("bday-banner-name");
    if (titleEl) {
      titleEl.textContent = state.recipientName;
    }
    const cardTo = document.getElementById("card-to-name");
    if (cardTo) cardTo.textContent = state.recipientName;

    const cardFrom = document.getElementById("card-from-name");
    if (cardFrom) cardFrom.textContent = state.senderName;

    const cardWish = document.getElementById("card-wish-text");
    if (cardWish) cardWish.textContent = state.birthdayWish;

    const cardAge = document.getElementById("card-age-badge");
    if (cardAge) {
      if (state.age) {
        cardAge.textContent = `Turning ${state.age} & Glowing! 🌟`;
        cardAge.style.display = "inline-block";
      } else {
        cardAge.style.display = "none";
      }
    }
  }

  // --- UI Elements Initialization ---
  function createBirthdayUI() {
    // 1. Festive Top Banner
    const banner = document.createElement("div");
    banner.id = "bday-banner";
    banner.innerHTML = `
      <div class="banner-content">
        <span class="sparkle">✨</span>
        <span class="banner-prefix">HAPPY BIRTHDAY,</span>
        <span id="bday-banner-name" class="banner-name">Birthday Star</span>
        <span class="sparkle">🎂</span>
      </div>
    `;
    document.body.appendChild(banner);

    // 2. Birthday Control Toolbar
    const toolbar = document.createElement("div");
    toolbar.id = "bday-toolbar";
    toolbar.innerHTML = `
      <button id="bday-music-btn" class="bday-btn" title="Toggle Happy Birthday Music">
        <span class="icon">🎵</span> Music: On
      </button>
      <button id="bday-card-btn" class="bday-btn highlight" title="Open Birthday Letter">
        <span class="icon">💌</span> Birthday Card
      </button>
      <button id="bday-hat-btn" class="bday-btn" title="Toggle Party Hat">
        <span class="icon">🥳</span> Party Hat
      </button>
      <button id="bday-cake-btn" class="bday-btn" title="Make a Wish & Blow Candles">
        <span class="icon">🎂</span> Cake & Wish
      </button>
      <button id="bday-custom-btn" class="bday-btn" title="Personalize Name & Wish">
        <span class="icon">✏️</span> Edit Wish
      </button>
      <button id="bday-snapshot-btn" class="bday-btn" title="Save Polaroid Snapshot">
        <span class="icon">📸</span> Gift Polaroid
      </button>
    `;
    document.body.appendChild(toolbar);

    // 3. Interactive Birthday Cake Widget
    const cakeWidget = document.createElement("div");
    cakeWidget.id = "bday-cake-widget";
    cakeWidget.innerHTML = `
      <div class="cake-box">
        <div class="cake-candles" id="cake-candles">
          <span class="candle"><i class="flame">★</i>|</span>
          <span class="candle"><i class="flame">★</i>|</span>
          <span class="candle"><i class="flame">★</i>|</span>
          <span class="candle"><i class="flame">★</i>|</span>
        </div>
        <pre class="cake-ascii">
 [=================]
 |  ★ HAPPY B-DAY ★ |
[===================]
| ~ ~ ~ ~ ~ ~ ~ ~ ~ |
~~~~~~~~~~~~~~~~~~~~~</pre>
        <button id="cake-blow-btn" class="cake-btn">🌬️ Blow the Candles!</button>
      </div>
    `;
    document.body.appendChild(cakeWidget);

    // 4. Gift Unwrapping Modal Overlay
    const unwrapOverlay = document.createElement("div");
    unwrapOverlay.id = "bday-unwrap-overlay";
    unwrapOverlay.innerHTML = `
      <div class="gift-container">
        <div class="gift-floating-decor">
          <span class="float-star s1">★</span>
          <span class="float-star s2">✧</span>
          <span class="float-star s3">✦</span>
          <span class="float-star s4">♥</span>
        </div>
        <div class="gift-card-tag">
          <div class="tag-title">A Special Gift For:</div>
          <div class="tag-name" id="tag-recipient-name">Birthday Star</div>
          <div class="tag-subtitle">Touch or Click to Unwrap Your Surprise 🎁</div>
        </div>
        <div class="gift-box" id="interactive-gift-box">
          <div class="gift-lid">
            <div class="ribbon-bow">🎀</div>
          </div>
          <div class="gift-body">
            <div class="ribbon-v"></div>
            <div class="ribbon-h"></div>
          </div>
        </div>
        <button id="unwrap-action-btn" class="unwrap-btn">
          ✨ UNWRAP BIRTHDAY GIFT ✨
        </button>
      </div>
    `;
    document.body.appendChild(unwrapOverlay);

    // 5. Birthday Letter Modal
    const cardModal = document.createElement("div");
    cardModal.id = "bday-card-modal";
    cardModal.hidden = true;
    cardModal.innerHTML = `
      <div class="card-backdrop"></div>
      <div class="card-envelope">
        <button class="card-close-btn" id="card-close-btn">×</button>
        <div class="card-header">
          <span class="card-decor">🎉 🎂 🎉</span>
          <h2 id="card-to-name">Dear Birthday Star,</h2>
          <span id="card-age-badge" class="age-badge"></span>
        </div>
        <div class="card-body">
          <p id="card-wish-text">Wishing you a year filled with radiant joy, endless inspiration, and magical moments. You bring so much light to everyone around you—keep glowing!</p>
        </div>
        <div class="card-footer">
          <p class="sign-off">With love & warmest wishes,</p>
          <h3 id="card-from-name">Your Friend</h3>
        </div>
        <div class="card-actions">
          <button id="card-edit-trigger" class="bday-btn">✏️ Personalize This Letter</button>
          <button id="card-share-trigger" class="bday-btn highlight">🔗 Copy Shareable Gift Link</button>
        </div>
      </div>
    `;
    document.body.appendChild(cardModal);

    // 6. Customization Modal
    const customModal = document.createElement("div");
    customModal.id = "bday-custom-modal";
    customModal.hidden = true;
    customModal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-content">
        <button class="card-close-btn" id="custom-close-btn">×</button>
        <h3>🎁 Customize Birthday Gift</h3>
        <p class="custom-hint">Personalize the names, age, and message for your special person!</p>
        <div class="form-group">
          <label>Recipient's Name:</label>
          <input type="text" id="input-recipient" placeholder="e.g. Sarah, Alex, Bro, Mom" />
        </div>
        <div class="form-group">
          <label>Sender's Name (From):</label>
          <input type="text" id="input-sender" placeholder="e.g. Your Bestie, Alex, With Love" />
        </div>
        <div class="form-group">
          <label>Turning Age (Optional):</label>
          <input type="text" id="input-age" placeholder="e.g. 21, 25, 30" />
        </div>
        <div class="form-group">
          <label>Birthday Wish / Letter:</label>
          <textarea id="input-wish" rows="4" placeholder="Write your heartfelt birthday wish here..."></textarea>
        </div>
        <div class="modal-buttons">
          <button id="save-custom-btn" class="bday-btn highlight">Save & Apply</button>
          <button id="copy-link-btn" class="bday-btn">🔗 Copy Shareable Link</button>
        </div>
      </div>
    `;
    document.body.appendChild(customModal);

    bindEvents();
    updateGreetingText();
  }

  // --- Event Bindings ---
  function bindEvents() {
    // Unwrap Gift Action
    const unwrapBtn = document.getElementById("unwrap-action-btn");
    const giftBox = document.getElementById("interactive-gift-box");
    const unwrapOverlay = document.getElementById("bday-unwrap-overlay");

    function triggerUnwrap() {
      if (state.unwrapped) return;
      state.unwrapped = true;

      // Animate box lid flying off
      if (giftBox) giftBox.classList.add("opened");
      playSparkleSound();

      // Confetti burst
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      spawnConfetti(cx, cy, 120);
      spawnFireworks(cx - 150, cy - 100);
      spawnFireworks(cx + 150, cy - 100);

      // Start Happy Birthday music
      setTimeout(() => {
        playHappyBirthdaySong();
      }, 500);

      // Fade out overlay
      setTimeout(() => {
        unwrapOverlay.classList.add("fade-out");
        setTimeout(() => {
          unwrapOverlay.style.display = "none";
        }, 800);
      }, 700);
    }

    if (unwrapBtn) unwrapBtn.addEventListener("click", triggerUnwrap);
    if (giftBox) giftBox.addEventListener("click", triggerUnwrap);

    // Music Button
    const musicBtn = document.getElementById("bday-music-btn");
    if (musicBtn) musicBtn.addEventListener("click", toggleMusic);

    // Party Hat Toggle
    const hatBtn = document.getElementById("bday-hat-btn");
    if (hatBtn) {
      hatBtn.addEventListener("click", () => {
        state.partyHatEnabled = !state.partyHatEnabled;
        hatBtn.classList.toggle("disabled", !state.partyHatEnabled);
        hatBtn.innerHTML = `<span class="icon">🥳</span> Party Hat: ${state.partyHatEnabled ? "On" : "Off"}`;
      });
    }

    // Cake & Wish Button
    const cakeBtn = document.getElementById("bday-cake-btn");
    const cakeWidget = document.getElementById("bday-cake-widget");
    if (cakeBtn) {
      cakeBtn.addEventListener("click", () => {
        cakeWidget.classList.toggle("visible");
      });
    }

    // Blow Candles
    const blowBtn = document.getElementById("cake-blow-btn");
    if (blowBtn) {
      blowBtn.addEventListener("click", blowCandles);
    }
    const candleContainer = document.getElementById("cake-candles");
    if (candleContainer) {
      candleContainer.addEventListener("click", blowCandles);
    }

    // Birthday Card Modal
    const cardBtn = document.getElementById("bday-card-btn");
    const cardModal = document.getElementById("bday-card-modal");
    const cardClose = document.getElementById("card-close-btn");
    if (cardBtn) cardBtn.addEventListener("click", () => { cardModal.hidden = false; });
    if (cardClose) cardClose.addEventListener("click", () => { cardModal.hidden = true; });

    // Customizer Modal
    const customBtn = document.getElementById("bday-custom-btn");
    const customModal = document.getElementById("bday-custom-modal");
    const customClose = document.getElementById("custom-close-btn");
    const cardEditTrigger = document.getElementById("card-edit-trigger");

    function openCustomizer() {
      document.getElementById("input-recipient").value = state.recipientName;
      document.getElementById("input-sender").value = state.senderName;
      document.getElementById("input-age").value = state.age || "";
      document.getElementById("input-wish").value = state.birthdayWish;
      customModal.hidden = false;
      cardModal.hidden = true;
    }

    if (customBtn) customBtn.addEventListener("click", openCustomizer);
    if (cardEditTrigger) cardEditTrigger.addEventListener("click", openCustomizer);
    if (customClose) customClose.addEventListener("click", () => { customModal.hidden = true; });

    // Save Customizations
    const saveBtn = document.getElementById("save-custom-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const name = document.getElementById("input-recipient").value.trim();
        const from = document.getElementById("input-sender").value.trim();
        const age = document.getElementById("input-age").value.trim();
        const msg = document.getElementById("input-wish").value.trim();
        saveCustomizations(name, from, msg, age);
        customModal.hidden = true;
        playSparkleSound();
        spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 40);
      });
    }

    // Copy Shareable Link
    function copyShareLink() {
      const url = new URL(window.location.href);
      url.searchParams.set("name", state.recipientName);
      url.searchParams.set("from", state.senderName);
      if (state.age) url.searchParams.set("age", state.age);
      url.searchParams.set("msg", state.birthdayWish);

      navigator.clipboard.writeText(url.toString()).then(() => {
        alert("🎉 Birthday Gift link copied to clipboard!\nSend this link to the birthday star!");
      }).catch(() => {
        prompt("Copy this link to share the birthday gift:", url.toString());
      });
    }

    const copyBtn = document.getElementById("copy-link-btn");
    if (copyBtn) copyBtn.addEventListener("click", copyShareLink);
    const cardShareTrigger = document.getElementById("card-share-trigger");
    if (cardShareTrigger) cardShareTrigger.addEventListener("click", copyShareLink);

    // Polaroid Snapshot
    const snapshotBtn = document.getElementById("bday-snapshot-btn");
    if (snapshotBtn) snapshotBtn.addEventListener("click", generatePolaroid);

    // Keyboard shortcut 'H' for hat, 'M' for music, 'B' for blow
    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (k === "h") {
        if (hatBtn) hatBtn.click();
      } else if (k === "m") {
        toggleMusic();
      } else if (k === "b") {
        blowCandles();
      }
    });
  }

  // --- Blow Candles Logic ---
  function blowCandles() {
    const candles = document.querySelectorAll(".flame");
    const blowBtn = document.getElementById("cake-blow-btn");
    playBlowSound();

    candles.forEach((flame) => {
      flame.innerHTML = "~";
      flame.classList.add("blown");
    });

    if (blowBtn) {
      blowBtn.textContent = "✨ Wish Made! ✨";
      blowBtn.disabled = true;
    }

    // Huge celebration burst
    const rect = document.getElementById("bday-cake-widget")?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top : window.innerHeight * 0.7;

    spawnConfetti(cx, cy, 100);
    spawnFireworks(cx - 100, cy - 120);
    spawnFireworks(cx + 100, cy - 120);
    playSparkleSound();

    // Show toast message
    const toast = document.getElementById("toast");
    if (toast) {
      toast.innerHTML = `<b>🎉 WISH GRANTED! 🎂</b><br/>May all your birthday dreams come true, ${state.recipientName}!`;
      toast.hidden = false;
      setTimeout(() => { toast.hidden = true; }, 6000);
    }
  }

  // --- Birthday Polaroid Exporter ---
  function generatePolaroid() {
    const portraitCanvas = document.getElementById("portrait");
    if (!portraitCanvas) return;

    const polaroid = document.createElement("canvas");
    const pctx = polaroid.getContext("2d");

    const w = 900;
    const h = 1100;
    polaroid.width = w;
    polaroid.height = h;

    // Vintage polaroid white frame with soft gradient
    pctx.fillStyle = "#ffffff";
    pctx.fillRect(0, 0, w, h);

    // Inner photo box
    const photoMargin = 50;
    const photoW = w - photoMargin * 2;
    const photoH = h - 240;

    pctx.fillStyle = "#0c0d12";
    pctx.fillRect(photoMargin, photoMargin, photoW, photoH);

    // Draw portrait canvas into the frame
    pctx.drawImage(portraitCanvas, photoMargin, photoMargin, photoW, photoH);

    // Polaroid bottom text
    pctx.font = "bold 40px 'Courier New', monospace";
    pctx.fillStyle = "#ff477e";
    pctx.textAlign = "center";
    pctx.fillText(`✨ Happy Birthday, ${state.recipientName}! ✨`, w / 2, h - 130);

    pctx.font = "italic 22px 'Courier New', monospace";
    pctx.fillStyle = "#4a4a4a";
    pctx.fillText(`"A living work of art" • With love from ${state.senderName}`, w / 2, h - 75);

    // Trigger download
    const link = document.createElement("a");
    link.download = `Birthday-Gift-${state.recipientName.replace(/\s+/g, "_")}.png`;
    link.href = polaroid.toDataURL("image/png");
    link.click();

    spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 60);
  }

  // --- Initialize on DOM Ready ---
  function init() {
    loadCustomizations();
    createBirthdayUI();
    const tagRecipient = document.getElementById("tag-recipient-name");
    if (tagRecipient) tagRecipient.textContent = state.recipientName;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
