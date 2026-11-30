/**
 * The Mystery of Her • Interactive Birthday Quest
 * Complete Game Controller:
 * - Stage 0: The Secret Vault Intro
 * - Stage 1: The Constellation of Her (Star Connect)
 * - Stage 2: The Memory Fragment Puzzle (Photo Tile Swap)
 * - Stage 3: The Heart Cipher Safe (Passcode Dial)
 * - Stage 4: The Grand Finale (Vault Unlocked, Confetti, Letter, Cake & Polaroid)
 */

(() => {
  "use strict";

  // --- Game State ---
  const state = {
    stage: 0,
    herName: "Nishika",
    fromName: "Tera Best Friend 👯‍♀️",
    passcode: "0212",
    passcodeHint: "Your official birthday date (DDMM - 2nd Dec) 🔐",
    photoSrc: "demo-portrait.jpeg",
    letterText: "Happy Birthday to my favorite Chudel & certified partner-in-crime, Nishika! 🥳💖\n\nFrom non-stop roasting, 2 AM life rants, and laughing till our stomachs hurt, to surviving every chaotic plot twist together — life would be so quiet (and boring) without your daily drama and chaos! 😂\n\nThank you for being my constant, my unpaid therapist, and the one person who always matches my exact level of madness. On your special day (Dec 2), I wish you endless happiness, glowing skin, unlimited food, big wins, and zero stress (aur haan, mera thoda kam dimaag khana aaj)! 🎂\n\nHappy Birthday, Nishika! You will always be the most iconic Chudel & best friend forever! 👑✨",
    candlesBlown: false
  };

  // Load customizations from URL or LocalStorage
  function loadSettings() {
    if (localStorage.getItem("quest_her") === "Aarzoo") {
      localStorage.removeItem("quest_her");
      localStorage.removeItem("quest_code");
      localStorage.removeItem("quest_hint");
      localStorage.removeItem("quest_msg");
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("her")) state.herName = params.get("her").trim();
    else if (localStorage.getItem("quest_her")) state.herName = localStorage.getItem("quest_her");

    if (params.get("from")) state.fromName = params.get("from").trim();
    else if (localStorage.getItem("quest_from")) state.fromName = localStorage.getItem("quest_from");

    if (params.get("code")) state.passcode = params.get("code").trim();
    else if (localStorage.getItem("quest_code")) state.passcode = localStorage.getItem("quest_code");

    if (params.get("hint")) state.passcodeHint = params.get("hint").trim();
    else if (localStorage.getItem("quest_hint")) state.passcodeHint = localStorage.getItem("quest_hint");

    if (params.get("msg")) state.letterText = params.get("msg").trim();
    else if (localStorage.getItem("quest_msg")) state.letterText = localStorage.getItem("quest_msg");

    if (localStorage.getItem("quest_custom_photo")) {
      state.photoSrc = localStorage.getItem("quest_custom_photo");
    }
  }

  function saveSettings(her, from, code, hint, msg) {
    state.herName = her || "Nishika";
    state.fromName = from || "Tera Best Friend 👯‍♀️";
    state.passcode = code || "0212";
    state.passcodeHint = hint || "Your official birthday date (DDMM - 2nd Dec) 🔐";
    state.letterText = msg || state.letterText;

    localStorage.setItem("quest_her", state.herName);
    localStorage.setItem("quest_from", state.fromName);
    localStorage.setItem("quest_code", state.passcode);
    localStorage.setItem("quest_hint", state.passcodeHint);
    localStorage.setItem("quest_msg", state.letterText);

    updateDOM();
  }

  // --- Stage Navigation ---
  function goToStage(stageNum) {
    state.stage = stageNum;
    document.querySelectorAll(".game-stage").forEach((el) => {
      el.classList.remove("active");
    });

    const target = document.getElementById(`stage-${stageNum}`);
    if (target) {
      target.classList.add("active");
    }

    // Stage specific setups
    if (stageNum === 1) initStage1();
    if (stageNum === 2) initStage2();
    if (stageNum === 3) initStage3();
    if (stageNum === 4) initStage4();

    updateDOM();
  }

  // --- STAGE 1: CONSTELLATION CONNECT ---
  const STARS = [
    { label: "2 AM Vent Queen 📞", x: 0.28, y: 0.32 },
    { label: "Certified Chudel 👻", x: 0.50, y: 0.20 },
    { label: "Partner in Crime 👯‍♀️", x: 0.72, y: 0.32 },
    { label: "Unfiltered Laughs 😂", x: 0.65, y: 0.58 },
    { label: "The Golden Heart 💛", x: 0.50, y: 0.78 },
    { label: "Birthday Queen 👑", x: 0.35, y: 0.58 }
  ];

  let nextStarIndex = 0;
  let canvas, ctx;

  function initStage1() {
    nextStarIndex = 0;
    canvas = document.getElementById("constellation-canvas");
    if (!canvas) return;
    resizeConstellation();

    const starContainer = document.getElementById("star-nodes-container");
    starContainer.innerHTML = "";

    STARS.forEach((star, idx) => {
      const node = document.createElement("button");
      node.className = "star-node";
      node.id = `star-node-${idx}`;
      node.style.left = `${star.x * 100}%`;
      node.style.top = `${star.y * 100}%`;
      node.innerHTML = `
        <span class="star-sparkle">★</span>
        <span class="star-label">${star.label}</span>
      `;
      node.addEventListener("click", () => handleStarClick(idx));
      starContainer.appendChild(node);
    });

    drawConstellationLines();
  }

  function resizeConstellation() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * (window.devicePixelRatio || 1);
    canvas.height = rect.height * (window.devicePixelRatio || 1);
    ctx = canvas.getContext("2d");
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
  }
  window.addEventListener("resize", () => {
    if (state.stage === 1) {
      resizeConstellation();
      drawConstellationLines();
    }
  });

  function handleStarClick(idx) {
    if (idx === nextStarIndex) {
      if (window.gameAudio) window.gameAudio.playStarChime(idx);
      const node = document.getElementById(`star-node-${idx}`);
      if (node) node.classList.add("connected");

      nextStarIndex++;
      drawConstellationLines();

      // Check if all connected (forming heart)
      if (nextStarIndex === STARS.length) {
        if (window.gameAudio) window.gameAudio.playStageClear();
        document.getElementById("stage-1-status").innerHTML = `<span class="gold-text">✨ Bestie Constellation Linked! Key 1 Acquired 🗝️</span>`;
        setTimeout(() => {
          goToStage(2);
        }, 1400);
      } else {
        document.getElementById("stage-1-status").textContent = `Connected ${nextStarIndex} of ${STARS.length} bestie stars...`;
      }
    }
  }

  function drawConstellationLines() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);
    if (nextStarIndex <= 1) return;

    ctx.save();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#ffd166";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(STARS[0].x * w, STARS[0].y * h);

    for (let i = 1; i < nextStarIndex; i++) {
      ctx.lineTo(STARS[i].x * w, STARS[i].y * h);
    }
    // If all stars connected, loop back to start to close the heart
    if (nextStarIndex === STARS.length) {
      ctx.lineTo(STARS[0].x * w, STARS[0].y * h);
    }
    ctx.stroke();
    ctx.restore();
  }

  // --- STAGE 2: MEMORY FRAGMENT TILE PUZZLE ---
  let tiles = [];
  let selectedTile = null;

  function initStage2() {
    selectedTile = null;
    const grid = document.getElementById("puzzle-grid");
    if (!grid) return;
    grid.innerHTML = "";

    // 3x3 tiles: indices 0..8
    tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];

    // Shuffle tiles (ensure not already solved)
    shuffle(tiles);
    if (isPuzzleSolved()) shuffle(tiles);

    renderTiles();
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function renderTiles() {
    const grid = document.getElementById("puzzle-grid");
    grid.innerHTML = "";

    tiles.forEach((targetPos, currentIdx) => {
      const tile = document.createElement("div");
      tile.className = "puzzle-tile";
      if (targetPos === currentIdx) tile.classList.add("correct");

      // Calculate background position for 3x3
      const row = Math.floor(targetPos / 3);
      const col = targetPos % 3;
      tile.style.backgroundImage = `url('${state.photoSrc}')`;
      tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
      tile.innerHTML = `<span class="tile-number">${targetPos + 1}</span>`;

      tile.addEventListener("click", () => handleTileClick(currentIdx));
      grid.appendChild(tile);
    });
  }

  function handleTileClick(idx) {
    if (window.gameAudio) window.gameAudio.playTileClick();

    if (selectedTile === null) {
      selectedTile = idx;
      const all = document.querySelectorAll(".puzzle-tile");
      all[idx]?.classList.add("selected");
    } else {
      // Swap tiles
      [tiles[selectedTile], tiles[idx]] = [tiles[idx], tiles[selectedTile]];
      selectedTile = null;
      renderTiles();

      if (isPuzzleSolved()) {
        if (window.gameAudio) window.gameAudio.playStageClear();
        document.getElementById("puzzle-grid").classList.add("solved");
        document.getElementById("stage-2-status").innerHTML = `<span class="gold-text">✨ Portrait Restored! Key 2 Acquired 🗝️ (Iconic as always!)</span>`;
        setTimeout(() => {
          goToStage(3);
        }, 1600);
      }
    }
  }

  function isPuzzleSolved() {
    return tiles.every((val, idx) => val === idx);
  }

  // --- STAGE 3: THE HEART CIPHER SAFE ---
  let currentCode = [0, 0, 0, 0];

  function initStage3() {
    currentCode = [0, 0, 0, 0];
    updateSafeDisplay();
    const hintEl = document.getElementById("safe-hint-text");
    if (hintEl) hintEl.textContent = state.passcodeHint;
  }

  function updateSafeDisplay() {
    for (let i = 0; i < 4; i++) {
      const el = document.getElementById(`digit-${i}`);
      if (el) el.textContent = currentCode[i];
    }
  }

  function adjustDigit(index, delta) {
    if (window.gameAudio) window.gameAudio.playDialTick();
    currentCode[index] = (currentCode[index] + delta + 10) % 10;
    updateSafeDisplay();
    checkSafeCode();
  }

  function checkSafeCode() {
    const entered = currentCode.join("");
    if (entered === state.passcode) {
      if (window.gameAudio) window.gameAudio.playVaultOpen();
      const safe = document.getElementById("safe-vault-box");
      if (safe) safe.classList.add("unlocked");
      document.getElementById("stage-3-status").innerHTML = `<span class="gold-text">🔓 ALL 3 KEYS MATCHED! OPENING VAULT FOR THE QUEEN... 👑</span>`;
      setTimeout(() => {
        goToStage(4);
      }, 1500);
    }
  }

  // --- STAGE 4: THE GRAND FINALE ---
  function initStage4() {
    // Start Happy Birthday music box automatically
    if (window.gameAudio) {
      setTimeout(() => {
        window.gameAudio.playHappyBirthday();
        const musicBtn = document.getElementById("game-music-btn");
        if (musicBtn) musicBtn.classList.add("playing");
      }, 600);
    }

    // Launch grand celebration confetti & fireworks
    launchCelebrationParticles();

    // Setup Polaroid
    const polaroidImg = document.getElementById("finale-polaroid-img");
    if (polaroidImg) polaroidImg.src = state.photoSrc;
  }

  // --- Ultra-Smooth Mobile-Optimized Confetti & Particle Engine ---
  let activeParticleLoop = false;
  const particlePool = [];
  const CONFETTI_COLORS = ["#ff477e", "#ffd166", "#06d6a0", "#70d6ff", "#f3e5ab", "#ff9e00", "#ffffff"];

  function launchCelebrationParticles() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = window.innerWidth < 600 ? 65 : 90; // Optimized particle budget for mobile 60-120fps
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight * 0.38;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      const isRibbon = Math.random() > 0.3;

      particlePool.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        w: isRibbon ? 8 + Math.random() * 8 : 4 + Math.random() * 4,
        h: isRibbon ? 12 + Math.random() * 10 : 4 + Math.random() * 4,
        isRibbon,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 0.15,
        wobble: Math.random() * Math.PI,
        wobbleSpeed: 0.08 + Math.random() * 0.12,
        life: 1.0,
        decay: 0.008 + Math.random() * 0.012
      });
    }

    if (!activeParticleLoop) {
      activeParticleLoop = true;
      requestAnimationFrame(() => updateParticleFrame(ctx, canvas, dpr));
    }
  }

  function updateParticleFrame(ctx, canvas, dpr) {
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    for (let i = particlePool.length - 1; i >= 0; i--) {
      const p = particlePool[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.13; // smooth gravity
      p.vx *= 0.985;
      p.angle += p.vAngle;
      p.wobble += p.wobbleSpeed;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > window.innerHeight + 20) {
        particlePool.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.isRibbon) {
        // High-performance 3D fluttering paper ribbon (NO font/text rasterization overhead!)
        const scaleY = Math.cos(p.wobble);
        ctx.scale(1, scaleY);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        // Stardust glitter sparkle
        ctx.beginPath();
        ctx.arc(0, 0, p.w, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particlePool.length > 0) {
      requestAnimationFrame(() => updateParticleFrame(ctx, canvas, dpr));
    } else {
      activeParticleLoop = false;
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    }
  }

  // --- Candle Blowing Logic ---
  function blowCandles() {
    if (state.candlesBlown) return;
    state.candlesBlown = true;
    if (window.gameAudio) window.gameAudio.playCandleBlow();

    document.querySelectorAll(".cake-flame").forEach((f) => {
      f.classList.add("extinguished");
    });

    const blowBtn = document.getElementById("btn-blow-candles");
    if (blowBtn) {
      blowBtn.textContent = "✨ Wish Made! ✨";
      blowBtn.disabled = true;
    }

    launchCelebrationParticles();
    showToast(`🎂 Wish granted for our favorite Chudel (${state.herName})! May this year bring endless laughs & wins! 💖`);
  }

  // --- Toast Notification ---
  function showToast(msg) {
    let t = document.getElementById("game-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "game-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => {
      t.classList.remove("show");
    }, 4500);
  }

  // --- Update DOM Text ---
  function updateDOM() {
    // Stage 0 Intro
    const introTitle = document.getElementById("intro-her-name");
    if (introTitle) introTitle.textContent = state.herName;

    // Stage 4 Finale
    const finaleTitle = document.getElementById("finale-her-name");
    if (finaleTitle) finaleTitle.textContent = "CHUDEL";

    const letterTo = document.getElementById("finale-letter-to");
    if (letterTo) letterTo.textContent = `To My Favorite Chudel, ${state.herName} 💖`;

    const letterBody = document.getElementById("finale-letter-body");
    if (letterBody) letterBody.textContent = state.letterText;

    const letterFrom = document.getElementById("finale-letter-from");
    if (letterFrom) letterFrom.textContent = state.fromName;

    const polaroidCaption = document.getElementById("polaroid-caption-text");
    if (polaroidCaption) {
      polaroidCaption.textContent = `✨ Happy Birthday Chudel! 👑👻 ✨`;
    }
  }

  // --- Keepsake Polaroid Exporter ---
  function exportKeepsake() {
    const out = document.createElement("canvas");
    const W = 1000;
    const H = 1300;
    out.width = W;
    out.height = H;
    const ctx = out.getContext("2d");

    // Classic white polaroid frame with soft drop shadow
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // Inner photo box
    const margin = 60;
    const photoW = W - margin * 2;
    const photoH = H - 280;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.drawImage(img, margin, margin, photoW, photoH);

      // Bottom handwritten typography
      ctx.font = "italic bold 38px 'Playfair Display', serif";
      ctx.fillStyle = "#ff477e";
      ctx.textAlign = "center";
      ctx.fillText(`✨ Happy Birthday Chudel (${state.herName})! 👑👻 ✨`, W / 2, H - 150);

      ctx.font = "24px 'Outfit', sans-serif";
      ctx.fillStyle = "#555566";
      ctx.fillText(`Dec 2 Special • From ${state.fromName}`, W / 2, H - 90);

      const link = document.createElement("a");
      link.download = `Happy-Birthday-Chudel-Nishika.png`;
      link.href = out.toDataURL("image/png");
      link.click();
      showToast("📸 Keepsake Polaroid downloaded for Chudel!");
    };
    img.src = state.photoSrc;
  }

  // --- Bind All Events ---
  function bindEvents() {
    // Start Quest Button
    const startBtn = document.getElementById("btn-start-quest");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        if (window.gameAudio) window.gameAudio.playStageClear();
        goToStage(1);
      });
    }

    // Auto-Solve Hint for Puzzle
    const hintPuzzleBtn = document.getElementById("btn-solve-puzzle");
    if (hintPuzzleBtn) {
      hintPuzzleBtn.addEventListener("click", () => {
        tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        renderTiles();
        if (window.gameAudio) window.gameAudio.playStageClear();
        document.getElementById("puzzle-grid").classList.add("solved");
        document.getElementById("stage-2-status").innerHTML = `<span class="gold-text">✨ Portrait Restored! Key 2 Acquired 🗝️</span>`;
        setTimeout(() => {
          goToStage(3);
        }, 1200);
      });
    }

    // Passcode Dial Buttons
    for (let i = 0; i < 4; i++) {
      const up = document.getElementById(`digit-up-${i}`);
      const down = document.getElementById(`digit-down-${i}`);
      if (up) up.addEventListener("click", () => adjustDigit(i, 1));
      if (down) down.addEventListener("click", () => adjustDigit(i, -1));
    }

    // Blow Candles
    const blowBtn = document.getElementById("btn-blow-candles");
    if (blowBtn) blowBtn.addEventListener("click", blowCandles);

    // Audio Toggle
    const musicBtn = document.getElementById("game-music-btn");
    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        if (!window.gameAudio) return;
        const playing = window.gameAudio.toggleMusic();
        musicBtn.classList.toggle("playing", playing);
        musicBtn.innerHTML = playing ? `<span>🎵</span> Music: On` : `<span>🔇</span> Music: Off`;
      });
    }

    // Wax Seal on Letter
    const seal = document.getElementById("wax-seal-button");
    const letter = document.getElementById("birthday-letter-card");
    if (seal && letter) {
      seal.addEventListener("click", () => {
        if (window.gameAudio) window.gameAudio.playStageClear();
        letter.classList.add("opened");
        seal.style.display = "none";
      });
    }

    // Personalization Modal
    const configBtn = document.getElementById("btn-open-config");
    const modal = document.getElementById("config-modal");
    const closeBtn = document.getElementById("btn-close-config");
    const saveBtn = document.getElementById("btn-save-config");
    const copyLinkBtn = document.getElementById("btn-copy-link");
    const photoPicker = document.getElementById("input-custom-photo");

    if (configBtn) {
      configBtn.addEventListener("click", () => {
        document.getElementById("cfg-her").value = state.herName;
        document.getElementById("cfg-from").value = state.fromName;
        document.getElementById("cfg-code").value = state.passcode;
        document.getElementById("cfg-hint").value = state.passcodeHint;
        document.getElementById("cfg-msg").value = state.letterText;
        modal.hidden = false;
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", () => { modal.hidden = true; });

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const h = document.getElementById("cfg-her").value.trim();
        const f = document.getElementById("cfg-from").value.trim();
        const c = document.getElementById("cfg-code").value.trim();
        const hi = document.getElementById("cfg-hint").value.trim();
        const m = document.getElementById("cfg-msg").value.trim();
        saveSettings(h, f, c, hi, m);
        modal.hidden = true;
        showToast("✨ Game personalized for your bestie!");
      });
    }

    if (photoPicker) {
      photoPicker.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file && file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = () => {
            state.photoSrc = reader.result;
            localStorage.setItem("quest_custom_photo", reader.result);
            showToast("✨ Custom photo updated for her puzzle!");
          };
          reader.readAsDataURL(file);
        }
      });
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", () => {
        const url = new URL(window.location.href);
        url.searchParams.set("her", state.herName);
        url.searchParams.set("from", state.fromName);
        url.searchParams.set("code", state.passcode);
        url.searchParams.set("hint", state.passcodeHint);
        url.searchParams.set("msg", state.letterText);

        navigator.clipboard.writeText(url.toString()).then(() => {
          showToast("🔗 Secret link copied! Send it to your bestie 👯‍♀️");
        }).catch(() => {
          prompt("Copy this URL to share with your bestie:", url.toString());
        });
      });
    }

    // Export Keepsake Polaroid
    const exportBtn = document.getElementById("btn-download-keepsake");
    if (exportBtn) exportBtn.addEventListener("click", exportKeepsake);
  }

  function init() {
    loadSettings();
    updateDOM();
    bindEvents();
    goToStage(0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
