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
  const PORTRAIT_PHOTOS = ["1.jpeg", "2.jpeg"];
  const state = {
    stage: 0,
    herName: "Nishika",
    fromName: "Tera Best Friend 👯‍♀️",
    passcode: "0212",
    passcodeHint: "Your official birthday date (DDMM - 2nd Dec) 🔐",
    photoSrc: "1.jpeg",
    polaroidIndex: 1,
    polaroidSrc: "2.jpeg",
    hasCustomPhoto: false,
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
      state.polaroidSrc = state.photoSrc;
      state.hasCustomPhoto = true;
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
    { label: "Kind & Thoughtful ✨", x: 0.28, y: 0.32 },
    { label: "Bright Humor 😄", x: 0.50, y: 0.20 },
    { label: "Genuine Friend 🤝", x: 0.72, y: 0.32 },
    { label: "Positive Energy 🌟", x: 0.65, y: 0.58 },
    { label: "Calm & Grace 🌿", x: 0.50, y: 0.78 },
    { label: "Birthday Star ⭐", x: 0.35, y: 0.58 }
  ];

  let nextStarIndex = 0;
  let canvas, ctx;
  let constellationAnimId = null;

  function initStage1() {
    nextStarIndex = 0;
    if (constellationAnimId !== null) {
      cancelAnimationFrame(constellationAnimId);
      constellationAnimId = null;
    }

    const wrapper = document.querySelector(".constellation-wrapper");
    if (wrapper) {
      wrapper.classList.remove("celebrate");
      wrapper.querySelector(".constellation-unlock-badge")?.remove();
    }

    canvas = document.getElementById("constellation-canvas");
    if (!canvas) return;
    resizeConstellation();

    const starContainer = document.getElementById("star-nodes-container");
    starContainer.innerHTML = "";

    STARS.forEach((star, idx) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "star-node" + (idx === 0 ? " next-target" : "");
      node.id = `star-node-${idx}`;
      node.style.left = `${star.x * 100}%`;
      node.style.top = `${star.y * 100}%`;
      const startBadge = idx === 0 ? `<span class="star-start-badge">START HERE</span>` : "";
      node.innerHTML = `
        ${startBadge}
        <span class="star-sparkle">★</span>
        <span class="star-label">${star.label}</span>
      `;
      node.addEventListener("click", () => handleStarClick(idx));
      starContainer.appendChild(node);
    });

    const statusEl = document.getElementById("stage-1-status");
    if (statusEl) {
      statusEl.innerHTML = `Start at <span class="gold-text">"${STARS[0].label}"</span>, then connect the stars clockwise ✨`;
    }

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
      if (node) {
        node.classList.remove("next-target");
        node.classList.add("connected");
        const badge = node.querySelector(".star-start-badge");
        if (badge) badge.remove();
      }

      nextStarIndex++;
      drawConstellationLines();

      // Check if all connected
      if (nextStarIndex === STARS.length) {
        if (window.gameAudio) window.gameAudio.playStageClear();
        document.getElementById("stage-1-status").innerHTML = `<span class="gold-text">✨ Constellation Linked! Key 1 Acquired 🗝️</span>`;
        playConstellationCelebration(() => {
          if (state.stage === 1) goToStage(2);
        });
      } else {
        const nextNode = document.getElementById(`star-node-${nextStarIndex}`);
        if (nextNode) nextNode.classList.add("next-target");
        document.getElementById("stage-1-status").innerHTML =
          `Connected ${nextStarIndex} of ${STARS.length} — Next: <span class="gold-text">"${STARS[nextStarIndex].label}"</span>`;
      }
    } else if (idx > nextStarIndex) {
      document.getElementById("stage-1-status").innerHTML =
        `Tap the glowing star first: <span class="gold-text">"${STARS[nextStarIndex].label}"</span> ✨`;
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
    // If all stars connected, loop back to start to close the constellation
    if (nextStarIndex === STARS.length) {
      ctx.lineTo(STARS[0].x * w, STARS[0].y * h);
    }
    ctx.stroke();
    ctx.restore();
  }

  function playConstellationCelebration(onComplete) {
    if (!canvas || !ctx) {
      setTimeout(onComplete, 1600);
      return;
    }

    const wrapper = document.querySelector(".constellation-wrapper");
    if (wrapper) {
      wrapper.classList.add("celebrate");
      const badge = document.createElement("div");
      badge.className = "constellation-unlock-badge";
      badge.innerHTML = `<span class="unlock-key-icon">🗝️</span><span>Key I Unlocked!</span>`;
      wrapper.appendChild(badge);
    }

    document.querySelectorAll("#star-nodes-container .star-node").forEach((node, idx) => {
      node.style.setProperty("--stagger", `${idx * 70}ms`);
    });

    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const cx = w * 0.5;
    const cy = h * 0.48;

    const sparkColors = ["#ffd166", "#fff3b0", "#70d6ff", "#a7f3d0", "#ffffff"];
    const sparks = [];
    // Cute burst of twinkling mini-stars from all 6 nodes + center
    STARS.forEach((star) => {
      for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.6 + Math.random() * 1.8;
        sparks.push({
          x: star.x * w,
          y: star.y * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: 2.2 + Math.random() * 3.2,
          color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
          isStar: Math.random() > 0.35,
          phase: Math.random() * Math.PI * 2,
          life: 1.0,
          decay: 0.011 + Math.random() * 0.009
        });
      }
    });
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.2;
      const speed = 1.4 + Math.random() * 2.2;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 3.5,
        color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
        isStar: true,
        phase: Math.random() * Math.PI * 2,
        life: 1.0,
        decay: 0.01 + Math.random() * 0.008
      });
    }

    const duration = 2050;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      const closeT = Math.min(1, elapsed / 420);
      const closeEase = 1 - Math.pow(1 - closeT, 3);

      ctx.clearRect(0, 0, w, h);

      // Soft inner celestial glow once closed
      if (closeT > 0.25) {
        const glowAlpha = Math.sin(p * Math.PI) * 0.16;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(STARS[0].x * w, STARS[0].y * h);
        for (let i = 1; i < STARS.length; i++) {
          ctx.lineTo(STARS[i].x * w, STARS[i].y * h);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(255, 209, 102, ${glowAlpha})`;
        ctx.fill();
        ctx.restore();
      }

      // Expanding gentle halo ring from center
      if (p < 0.85) {
        const ringP = p / 0.85;
        const ringR = 16 + ringP * Math.min(w, h) * 0.44;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 209, 102, ${(1 - ringP) * 0.55})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Constellation lines with pulsing shimmer
      ctx.save();
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2.6 + Math.sin(elapsed * 0.012) * 0.6;
      ctx.shadowColor = "#ffd166";
      ctx.shadowBlur = 14 + Math.sin(elapsed * 0.012) * 6;
      ctx.beginPath();
      ctx.moveTo(STARS[0].x * w, STARS[0].y * h);
      for (let i = 1; i < STARS.length; i++) {
        ctx.lineTo(STARS[i].x * w, STARS[i].y * h);
      }
      const last = STARS[STARS.length - 1];
      const first = STARS[0];
      const lx = (last.x + (first.x - last.x) * closeEase) * w;
      const ly = (last.y + (first.y - last.y) * closeEase) * h;
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.restore();

      // Cute floating mini-stars & stardust sparkles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.97;
        s.vy *= 0.97;
        s.life -= s.decay;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 0.02 + s.phase);
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life * twinkle);
        ctx.fillStyle = s.color;
        ctx.translate(s.x, s.y);
        if (s.isStar) {
          // Draw crisp 4-point cute sparkle star
          const r = s.size;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.4);
          ctx.quadraticCurveTo(0, 0, r * 1.4, 0);
          ctx.quadraticCurveTo(0, 0, 0, r * 1.4);
          ctx.quadraticCurveTo(0, 0, -r * 1.4, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r * 1.4);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        constellationAnimId = requestAnimationFrame(step);
      } else {
        constellationAnimId = null;
        onComplete();
      }
    };

    constellationAnimId = requestAnimationFrame(step);
  }

  // --- STAGE 2: MEMORY FRAGMENT TILE PUZZLE ---
  let tiles = [];
  let selectedTile = null;
  let puzzlePhotoAspect = 2304 / 4096; // Default aspect for 1.jpeg until loaded

  function initStage2() {
    selectedTile = null;
    const grid = document.getElementById("puzzle-grid");
    if (!grid) return;
    grid.classList.remove("solved");
    grid.innerHTML = "";

    // 3x3 tiles: indices 0..8
    tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];

    // Shuffle tiles (ensure not already solved)
    shuffle(tiles);
    if (isPuzzleSolved()) shuffle(tiles);

    const probe = new Image();
    probe.onload = () => {
      if (probe.naturalWidth && probe.naturalHeight) {
        puzzlePhotoAspect = probe.naturalWidth / probe.naturalHeight;
        if (state.stage === 2) renderTiles();
      }
    };
    probe.src = state.photoSrc;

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

    const gridAspect = 3 / 4; // Matches .puzzle-grid aspect-ratio: 3 / 4
    const imgAspect = puzzlePhotoAspect || gridAspect;

    tiles.forEach((targetPos, currentIdx) => {
      const tile = document.createElement("div");
      tile.className = "puzzle-tile";
      if (targetPos === currentIdx) tile.classList.add("correct");

      const row = Math.floor(targetPos / 3);
      const col = targetPos % 3;

      const img = document.createElement("img");
      img.className = "puzzle-tile-img";
      img.src = state.photoSrc;
      img.alt = "";

      if (imgAspect <= gridAspect) {
        // Portrait image: fit width across 3 columns, bias vertical crop near upper portrait
        const imgHeightInTiles = 3 * (gridAspect / imgAspect);
        const cropTopTiles = Math.max(0, (imgHeightInTiles - 3) * 0.16);
        img.style.width = "300%";
        img.style.height = "auto";
        img.style.left = `${-col * 100}%`;
        img.style.top = `${-(row + cropTopTiles) * 100}%`;
      } else {
        // Square or landscape image: fit height across 3 rows, center horizontally
        const imgWidthInTiles = 3 * (imgAspect / gridAspect);
        const cropLeftTiles = Math.max(0, (imgWidthInTiles - 3) * 0.5);
        img.style.height = "300%";
        img.style.width = "auto";
        img.style.left = `${-(col + cropLeftTiles) * 100}%`;
        img.style.top = `${-row * 100}%`;
      }

      const num = document.createElement("span");
      num.className = "tile-number";
      num.textContent = targetPos + 1;

      tile.appendChild(img);
      tile.appendChild(num);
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
    // Launch grand celebration confetti & fireworks
    launchCelebrationParticles();

    // Setup Polaroid
    updatePolaroidView();
  }

  function updatePolaroidView() {
    const polaroidImg = document.getElementById("finale-polaroid-img");
    if (polaroidImg) polaroidImg.src = state.polaroidSrc;

    const switchBtn = document.getElementById("btn-switch-polaroid");
    if (switchBtn) {
      switchBtn.hidden = state.hasCustomPhoto;
      const label = switchBtn.querySelector("span");
      if (label) label.textContent = `🖼️ Switch Photo (${state.polaroidIndex + 1}/2)`;
    }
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
      // Aspect-preserving cover crop into the Polaroid frame
      const imgAspect = img.width / img.height;
      const boxAspect = photoW / photoH;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 3.5; // Bias slightly toward upper portrait framing
      }
      ctx.drawImage(img, sx, sy, sw, sh, margin, margin, photoW, photoH);

      // Bottom handwritten typography
      ctx.font = "italic bold 38px 'Playfair Display', serif";
      ctx.fillStyle = "#ff477e";
      ctx.textAlign = "center";
      ctx.fillText(`✨ Happy Birthday ${state.herName}! ✨`, W / 2, H - 150);

      ctx.font = "24px 'Outfit', sans-serif";
      ctx.fillStyle = "#555566";
      ctx.fillText(`Dec 2 Special • From ${state.fromName}`, W / 2, H - 90);

      const link = document.createElement("a");
      link.download = `Happy-Birthday-${state.herName}.png`;
      link.href = out.toDataURL("image/png");
      link.click();
      showToast("📸 Keepsake Polaroid downloaded!");
    };
    img.src = state.polaroidSrc;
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
            state.polaroidSrc = reader.result;
            state.hasCustomPhoto = true;
            localStorage.setItem("quest_custom_photo", reader.result);
            updatePolaroidView();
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

    // Switch Polaroid Photo (1 <-> 2)
    const switchPolaroidBtn = document.getElementById("btn-switch-polaroid");
    if (switchPolaroidBtn) {
      switchPolaroidBtn.addEventListener("click", () => {
        if (state.hasCustomPhoto) return;
        state.polaroidIndex = (state.polaroidIndex + 1) % PORTRAIT_PHOTOS.length;
        state.polaroidSrc = PORTRAIT_PHOTOS[state.polaroidIndex];
        updatePolaroidView();
      });
    }

    // Export Keepsake Polaroid
    const exportBtn = document.getElementById("btn-download-keepsake");
    if (exportBtn) exportBtn.addEventListener("click", exportKeepsake);

    // Animated ASCII Portrait Modal Triggers
    const openAsciiPortrait = (preferredSrc) => {
      if (!window.asciiPortraitViewer) return;
      window.asciiPortraitViewer.open({
        photoSrc: preferredSrc || state.photoSrc,
        recipientName: state.herName
      });
    };
    const asciiTopBtn = document.getElementById("btn-open-ascii-top");
    const asciiFinaleBtn = document.getElementById("btn-open-ascii-finale");
    if (asciiTopBtn) asciiTopBtn.addEventListener("click", () => openAsciiPortrait(state.photoSrc));
    if (asciiFinaleBtn) asciiFinaleBtn.addEventListener("click", () => openAsciiPortrait(state.polaroidSrc));
  }

  function initIntroSplash() {
    const splash = document.getElementById("intro-splash");
    if (!splash) return;

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minDuration = reduceMotion ? 450 : 1950;
    const start = performance.now();
    let dismissed = false;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add("is-hidden");
      splash.setAttribute("aria-hidden", "true");
      const removeSplash = () => { splash.hidden = true; };
      splash.addEventListener("transitionend", removeSplash, { once: true });
      setTimeout(removeSplash, 750);
    };

    splash.addEventListener("click", () => {
      if (performance.now() - start > 400) dismiss();
    });

    const fontsReady = document.fonts?.ready || Promise.resolve();
    fontsReady.then(() => {
      const remaining = Math.max(0, minDuration - (performance.now() - start));
      setTimeout(dismiss, remaining);
    });

    // Hard fallback in case fonts promise stalls offline
    setTimeout(dismiss, minDuration + 500);
  }

  function init() {
    initIntroSplash();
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
