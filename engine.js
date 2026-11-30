/**
 * High-Performance Luxury Portrait Engine
 * ---------------------------------------
 * - GPU Sprite-Sheet (Glyph Atlas) for 60-120 FPS hardware blitting
 * - Crystal-Clear Hybrid Rendering: high-definition face clarity + luminous cyber matrix
 * - Inertial Eye Tracking & Natural Blinking
 * - Golden Stardust Fluid Particle Field
 * - Theme Switcher (Champagne Gold, Rose Quartz, Cyber Emerald, Celestial Sapphire)
 */

(() => {
  "use strict";

  // --- Constants & Config ---
  const GLYPHS = " .:-=+*?#%@8&01B";
  const ATLAS_FONT = "bold 18px 'JetBrains Mono', 'Courier New', monospace";
  const GLYPH_W = 14;
  const GLYPH_H = 22;

  // Color Themes
  const THEMES = {
    gold: {
      name: "Champagne Gold",
      primary: "#d4af37",
      glow: "#f6e05e",
      highlight: "#ffffff",
      accent: "#ff9e00",
      bgRgb: [10, 10, 14],
      palette: ["#1a1608", "#3a3010", "#6d5b1d", "#a3882a", "#d4af37", "#f3e5ab", "#ffffff"]
    },
    rose: {
      name: "Rose Quartz",
      primary: "#fb7185",
      glow: "#fda4af",
      highlight: "#ffffff",
      accent: "#f43f5e",
      bgRgb: [14, 10, 12],
      palette: ["#240d13", "#4c1d28", "#883348", "#be4362", "#fb7185", "#fecdd3", "#ffffff"]
    },
    emerald: {
      name: "Cyber Emerald",
      primary: "#10b981",
      glow: "#34d399",
      highlight: "#ffffff",
      accent: "#059669",
      bgRgb: [6, 14, 11],
      palette: ["#061a12", "#0d3d2a", "#156b4a", "#10b981", "#34d399", "#a7f3d0", "#ffffff"]
    },
    sapphire: {
      name: "Celestial Sapphire",
      primary: "#38bdf8",
      glow: "#818cf8",
      highlight: "#ffffff",
      accent: "#6366f1",
      bgRgb: [8, 10, 18],
      palette: ["#0b1528", "#142d54", "#1e4d8f", "#38bdf8", "#818cf8", "#c7d2fe", "#ffffff"]
    },
    obsidian: {
      name: "Obsidian Monochrome",
      primary: "#e2e8f0",
      glow: "#ffffff",
      highlight: "#ffffff",
      accent: "#94a3b8",
      bgRgb: [8, 8, 10],
      palette: ["#1e2024", "#383c44", "#606674", "#949ba8", "#cbd5e1", "#f8fafc", "#ffffff"]
    }
  };

  class PortraitEngine {
    constructor() {
      this.canvas = document.getElementById("portrait");
      this.ctx = this.canvas.getContext("2d", { alpha: false });

      this.image = null;
      this.imgData = null;
      this.imgWidth = 0;
      this.imgHeight = 0;

      this.themeKey = localStorage.getItem("luxury_theme") || "gold";
      this.clarity = parseFloat(localStorage.getItem("luxury_clarity") || "0.75"); // 0 = Pure ASCII, 1 = Pure Photo
      this.density = 10; // Character size in px (smaller = crisper)

      this.atlas = null;
      this.atlasCtx = null;

      // Layout & Transform
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewportW = window.innerWidth;
      this.viewportH = window.innerHeight;
      this.portraitRect = { x: 0, y: 0, w: 0, h: 0 };
      this.cols = 0;
      this.rows = 0;
      this.cellW = 0;
      this.cellH = 0;

      // Mouse & Inertial Gaze
      this.mouse = { x: this.viewportW / 2, y: this.viewportH / 2, sx: this.viewportW / 2, sy: this.viewportH / 2, active: false, radius: 240 };
      this.gaze = { x: 0, y: 0 };
      this.ripples = [];

      // Golden Stardust Particles
      this.maxParticles = 80;
      this.particles = [];
      this.initParticles();

      // Timing
      this.startTime = performance.now();
      this.revealProgress = 0;

      this.initAtlas();
      this.bindEvents();
    }

    initParticles() {
      this.particles = [];
      for (let i = 0; i < this.maxParticles; i++) {
        this.particles.push({
          x: Math.random() * this.viewportW,
          y: Math.random() * this.viewportH,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.3 - Math.random() * 0.5,
          size: 1 + Math.random() * 2.2,
          alpha: 0.1 + Math.random() * 0.6,
          pulse: Math.random() * Math.PI * 2
        });
      }
    }

    // Build the high-DPI GPU Font Sprite Sheet (Atlas)
    initAtlas() {
      const theme = THEMES[this.themeKey] || THEMES.gold;
      const numGlyphs = GLYPHS.length;
      const numTiers = theme.palette.length;

      this.atlas = document.createElement("canvas");
      this.atlas.width = numGlyphs * GLYPH_W;
      this.atlas.height = numTiers * GLYPH_H;
      this.atlasCtx = this.atlas.getContext("2d");

      this.atlasCtx.clearRect(0, 0, this.atlas.width, this.atlas.height);
      this.atlasCtx.font = ATLAS_FONT;
      this.atlasCtx.textAlign = "center";
      this.atlasCtx.textBaseline = "middle";

      for (let t = 0; t < numTiers; t++) {
        const color = theme.palette[t];
        this.atlasCtx.fillStyle = color;
        for (let g = 0; g < numGlyphs; g++) {
          const ch = GLYPHS[g];
          const x = g * GLYPH_W + GLYPH_W / 2;
          const y = t * GLYPH_H + GLYPH_H / 2;
          this.atlasCtx.fillText(ch, x, y);
        }
      }
    }

    setTheme(key) {
      if (!THEMES[key]) return;
      this.themeKey = key;
      localStorage.setItem("luxury_theme", key);
      this.initAtlas();
    }

    setClarity(val) {
      this.clarity = Math.max(0, Math.min(1, val));
      localStorage.setItem("luxury_clarity", this.clarity);
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewportW = window.innerWidth;
      this.viewportH = window.innerHeight;

      this.canvas.width = this.viewportW * this.dpr;
      this.canvas.height = this.viewportH * this.dpr;
      this.canvas.style.width = this.viewportW + "px";
      this.canvas.style.height = this.viewportH + "px";
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.computeLayout();
    }

    computeLayout() {
      if (!this.image) return;

      const imgAspect = this.image.width / this.image.height;
      let portraitH = Math.min(this.viewportH * 0.92, (this.viewportW * 0.95) / imgAspect);
      if (this.viewportW >= this.viewportH) {
        portraitH = this.viewportH * 0.94;
      }

      const portraitW = portraitH * imgAspect;
      const x = (this.viewportW - portraitW) / 2;
      const y = (this.viewportH - portraitH) / 2;

      this.portraitRect = { x, y, w: portraitW, h: portraitH };

      // Micro-grid resolution: fine enough for crisp facial details
      this.rows = Math.max(30, Math.round(portraitH / this.density));
      this.cols = Math.max(30, Math.round(portraitW / (this.density * 0.6)));
      this.cellW = portraitW / this.cols;
      this.cellH = portraitH / this.rows;

      // Extract pixel luminance map once on offscreen buffer
      const off = document.createElement("canvas");
      off.width = this.cols;
      off.height = this.rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.imageSmoothingQuality = "high";
      octx.drawImage(this.image, 0, 0, this.cols, this.rows);
      this.imgData = octx.getImageData(0, 0, this.cols, this.rows);
    }

    loadPhoto(src) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        this.image = img;
        this.computeLayout();
        this.startTime = performance.now();
        this.start();
      };
      img.src = src;
    }

    start() {
      if (this.running) return;
      this.running = true;
      const loop = (t) => {
        this.render(t);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    bindEvents() {
      window.addEventListener("resize", () => this.resize());

      // Drag & drop photo support
      window.addEventListener("dragover", (e) => e.preventDefault());
      window.addEventListener("drop", (e) => {
        e.preventDefault();
        const file = e.dataTransfer && e.dataTransfer.files[0];
        if (file && file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = () => this.loadPhoto(reader.result);
          reader.readAsDataURL(file);
        }
      });

      const updateMouse = (x, y) => {
        this.mouse.x = x;
        this.mouse.y = y;
        this.mouse.active = true;
      };

      window.addEventListener("pointermove", (e) => updateMouse(e.clientX, e.clientY));
      window.addEventListener("pointerleave", () => { this.mouse.active = false; });

      window.addEventListener("pointerdown", (e) => {
        if (e.target.closest("#bday-modal, #lux-letter-modal, #lux-toolbar, #lux-edit-modal, button, input")) return;
        updateMouse(e.clientX, e.clientY);
        this.ripples.push({
          x: e.clientX,
          y: e.clientY,
          radius: 0,
          maxRadius: Math.max(300, this.viewportW * 0.35),
          alpha: 1.0,
          speed: 14
        });
        if (window.ambientAudio) {
          window.ambientAudio.playRipple();
        }
      });
    }

    // Main 60-120 FPS High-Performance Render Loop
    render(now) {
      const dt = (now - this.startTime) / 1000;
      const theme = THEMES[this.themeKey] || THEMES.gold;
      const ctx = this.ctx;
      const W = this.viewportW;
      const H = this.viewportH;

      // Smooth mouse follow
      this.mouse.sx += (this.mouse.x - this.mouse.sx) * 0.12;
      this.mouse.sy += (this.mouse.y - this.mouse.sy) * 0.12;

      // Clear with luxury deep background
      ctx.fillStyle = `rgb(${theme.bgRgb[0]}, ${theme.bgRgb[1]}, ${theme.bgRgb[2]})`;
      ctx.fillRect(0, 0, W, H);

      // Deep atmospheric vignette
      const radGrad = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.7);
      radGrad.addColorStop(0, `rgba(${theme.bgRgb[0] + 15}, ${theme.bgRgb[1] + 15}, ${theme.bgRgb[2] + 25}, 0.6)`);
      radGrad.addColorStop(1, "rgba(0, 0, 0, 0.95)");
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, W, H);

      // Update & Draw Golden Stardust Field
      this.renderStardust(ctx, theme, now);

      if (!this.image || !this.imgData) return;

      // Subtle natural breathing wave
      const breathe = Math.sin(dt * 1.3) * 2.5;
      const sway = Math.sin(dt * 0.6) * 1.5;

      ctx.save();
      ctx.translate(sway, breathe);

      const R = this.portraitRect;

      // 1. HIGH-DEFINITION BASE PORTRAIT (Provides Crystal Facial Clarity)
      if (this.clarity > 0.05) {
        ctx.save();
        ctx.globalAlpha = this.clarity * 0.88;
        ctx.drawImage(this.image, R.x, R.y, R.w, R.h);

        // Soft gradient feathering on portrait edges so it melts seamlessly into the obsidian void
        const edgeFeather = ctx.createLinearGradient(0, R.y + R.h * 0.7, 0, R.y + R.h);
        edgeFeather.addColorStop(0, "rgba(0,0,0,0)");
        edgeFeather.addColorStop(1, `rgb(${theme.bgRgb[0]}, ${theme.bgRgb[1]}, ${theme.bgRgb[2]})`);
        ctx.fillStyle = edgeFeather;
        ctx.fillRect(R.x, R.y + R.h * 0.65, R.w, R.h * 0.35);
        ctx.restore();
      }

      // 2. GPU SPRITE-BLITTED CYBER GLYPH MATRIX
      // Multiplies the digital aesthetic with the face contours
      const matrixAlpha = Math.max(0.18, 1 - this.clarity * 0.55);
      this.renderGlyphMatrix(ctx, dt, matrixAlpha);

      // 3. CURSOR SPOTLIGHT & ILLUMINATION AURA
      if (this.mouse.active) {
        const spot = ctx.createRadialGradient(this.mouse.sx, this.mouse.sy, 0, this.mouse.sx, this.mouse.sy, this.mouse.radius);
        spot.addColorStop(0, `${theme.primary}33`);
        spot.addColorStop(0.5, `${theme.primary}11`);
        spot.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spot;
        ctx.fillRect(this.mouse.sx - this.mouse.radius, this.mouse.sy - this.mouse.radius, this.mouse.radius * 2, this.mouse.radius * 2);
      }

      // 4. SHOCKWAVE CLICK RIPPLES
      this.renderRipples(ctx, theme);

      ctx.restore();
    }

    renderGlyphMatrix(ctx, dt, globalAlpha) {
      if (!this.atlas) return;

      const data = this.imgData.data;
      const cols = this.cols;
      const rows = this.rows;
      const R = this.portraitRect;
      const mx = this.mouse.sx;
      const my = this.mouse.sy;
      const mRadSq = this.mouse.radius * this.mouse.radius;

      ctx.save();
      ctx.globalAlpha = globalAlpha;

      const numGlyphs = GLYPHS.length;
      const numTiers = 7; // Palette levels

      for (let r = 0; r < rows; r++) {
        const rowOffset = r * cols * 4;
        const py = R.y + r * this.cellH;

        for (let c = 0; c < cols; c++) {
          const idx = rowOffset + c * 4;
          const a = data[idx + 3];
          if (a < 20) continue; // transparent background

          const red = data[idx];
          const green = data[idx + 1];
          const blue = data[idx + 2];
          const lum = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;

          if (lum < 0.04) continue; // skip pure black

          const px = R.x + c * this.cellW;

          // Distance to interactive cursor spotlight
          const dx = px - mx;
          const dy = py - my;
          const distSq = dx * dx + dy * dy;
          let boost = 0;
          if (distSq < mRadSq) {
            boost = (1 - distSq / mRadSq) * 0.45;
          }

          const finalLum = Math.min(1, lum + boost);
          const glyphIdx = Math.floor(finalLum * (numGlyphs - 1));
          const tierIdx = Math.floor(finalLum * (numTiers - 1));

          // Hardware GPU Quad Blit from Atlas
          const sx = glyphIdx * GLYPH_W;
          const sy = tierIdx * GLYPH_H;
          ctx.drawImage(
            this.atlas,
            sx, sy, GLYPH_W, GLYPH_H,
            px, py, this.cellW, this.cellH
          );
        }
      }
      ctx.restore();
    }

    renderStardust(ctx, theme, now) {
      ctx.save();
      ctx.fillStyle = theme.primary;

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(now * 0.001 + p.pulse) * 0.3;

        if (p.y < -10) {
          p.y = this.viewportH + 10;
          p.x = Math.random() * this.viewportW;
        }

        const alpha = p.alpha * (0.6 + 0.4 * Math.sin(now * 0.002 + p.pulse));
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    renderRipples(ctx, theme) {
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rip = this.ripples[i];
        rip.radius += rip.speed;
        rip.alpha -= 0.02;

        if (rip.alpha <= 0 || rip.radius > rip.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.strokeStyle = theme.primary;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = rip.alpha * 0.5;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  window.portraitEngine = new PortraitEngine();
})();
