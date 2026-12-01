/**
 * Generative ASCII Portrait Viewer (GPU-Accelerated 60-120 FPS Edition)
 * Pre-renders the high-density ASCII character matrix & ambient backdrop into
 * offscreen GPU layers and uses a pre-rasterized glyph sprite sheet for the
 * scramble-in reveal, eliminating per-frame font re-rasterization lag.
 */
(() => {
  "use strict";

  const RAMP = " .,:;-~=+*#%@0";
  const BG_RAMP = " .,:;~-";
  const SCRAMBLE = "!<>-_\\/[]{}=+*^?#%@$&01";
  const FONT = "'JetBrains Mono', 'Courier New', ui-monospace, Menlo, monospace";
  const CHAR_ASPECT = 0.6;
  const CHAR_SIZE = 6.5;
  const REVEAL_SECONDS = 2.8;

  const PORTRAIT_PHOTOS = ["1.jpeg", "2.jpeg"];

  // Calibrated face/eye coordinates for 1.jpeg (2304x4096) and 2.jpeg (908x1600)
  const PORTRAIT_PRESETS = {
    "1.jpeg": {
      eyes: [
        { x: 0.432, y: 0.202, w: 0.045, h: 0.018 },
        { x: 0.506, y: 0.203, w: 0.045, h: 0.018 }
      ],
      face: { x: 0.47, y: 0.215, w: 0.095, h: 0.085 },
      wind: { x: 0.6, y: -0.15 }
    },
    "2.jpeg": {
      eyes: [
        { x: 0.532, y: 0.535, w: 0.048, h: 0.02 },
        { x: 0.608, y: 0.526, w: 0.048, h: 0.02 }
      ],
      face: { x: 0.568, y: 0.545, w: 0.105, h: 0.09 },
      wind: { x: 0.7, y: -0.15 }
    }
  };

  // Generic centered fallback for user-uploaded portraits
  const GENERIC_SETTINGS = {
    eyes: [],
    face: { x: 0.5, y: 0.42, w: 0.2, h: 0.24 },
    wind: { x: 0.8, y: -0.15 }
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutQuart = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);
  const hash = (a, b, c = 0) => {
    const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const waitMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Top-layer exit animation detection (modern-web-guidance)
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay();
  }

  class AsciiPortraitViewer {
    constructor() {
      this.dialog = null;
      this.canvas = null;
      this.ctx = null;
      this.titleEl = null;
      this.photoBtn = null;
      this.themeBtn = null;
      this.modeBtn = null;
      this.clarityBtn = null;

      this.bloom = document.createElement("canvas");
      this.bctx = this.bloom.getContext("2d");
      this.portraitLayer = null;
      this.portraitDpr = 1;
      this.bgLayer = null;
      this.scrambleAtlas = null;
      this.scrambleCellW = 24;
      this.scrambleCellH = 34;
      this.featheredPhotoColor = null;
      this.featheredPhotoMono = null;

      this.theme = localStorage.getItem("ascii-studio-theme") || "dark";
      this.colorMode = localStorage.getItem("ascii-studio-color") || "color";
      this.hdClarity = localStorage.getItem("ascii-studio-clarity") !== "off";
      this.reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

      this.image = null;
      this.rawSrc = "1.jpeg";
      this.currentSrc = "";
      this.builtSizeKey = "";
      this.recipientName = "";
      this.settings = PORTRAIT_PRESETS["1.jpeg"];

      this.cells = [];
      this.revealBlocks = [];
      this.grid = [];
      this.eyes = [];
      this.cols = 0;
      this.rows = 0;
      this.cellW = 0;
      this.cellH = 0;
      this.offsetX = 0;
      this.offsetY = 0;
      this.stage = { x: 0, y: 0, w: 0, h: 0 };
      this.mouseRadius = 180;
      this.grain = null;

      this.mouse = { x: 0, y: 0, sx: 0, sy: 0, active: false, presence: 0 };
      this.gaze = { x: 0, y: 0 };
      this.ripples = [];
      this.dust = Array.from({ length: 65 }, () => ({
        x: Math.random(),
        y: Math.random(),
        s: 0.25 + Math.random() * 0.85,
        p: Math.random() * 6.283
      }));

      this.startTime = null;
      this.rafId = null;
      this.isOpen = false;
      this.openSession = 0;
      this.resizeTimer = null;
      this.bound = false;
    }

    initDOM() {
      if (this.bound) return true;
      this.dialog = document.getElementById("ascii-portrait-dialog");
      this.canvas = document.getElementById("ascii-portrait-canvas");
      if (!this.dialog || !this.canvas) return false;

      this.ctx = this.canvas.getContext("2d", { alpha: false });
      this.titleEl = document.getElementById("ascii-dialog-title");
      this.photoBtn = document.getElementById("btn-ascii-photo");
      this.themeBtn = document.getElementById("btn-ascii-theme");
      this.modeBtn = document.getElementById("btn-ascii-mode");
      this.clarityBtn = document.getElementById("btn-ascii-clarity");

      const closeBtn = document.getElementById("btn-close-ascii");
      const replayBtn = document.getElementById("btn-ascii-replay");
      const saveBtn = document.getElementById("btn-ascii-save");

      if (closeBtn) closeBtn.addEventListener("click", () => this.close());
      if (this.photoBtn) this.photoBtn.addEventListener("click", () => this.switchPhoto());
      if (replayBtn) replayBtn.addEventListener("click", () => this.replay());
      if (this.themeBtn) this.themeBtn.addEventListener("click", () => this.toggleTheme());
      if (this.modeBtn) this.modeBtn.addEventListener("click", () => this.toggleColorMode());
      if (this.clarityBtn) this.clarityBtn.addEventListener("click", () => this.toggleClarity());
      if (saveBtn) saveBtn.addEventListener("click", () => this.saveSnapshot());

      this.dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        this.close();
      });

      this.dialog.addEventListener("close", () => {
        this.isOpen = false;
        this.openSession++;
        this.stopLoop();
        this.dialog.removeAttribute("data-ready");
        this.dialog.returnValue = "";
      });

      const setPointer = (x, y) => {
        if (!this.mouse.active && this.mouse.presence < 0.05) {
          this.mouse.sx = x;
          this.mouse.sy = y;
        }
        this.mouse.x = x;
        this.mouse.y = y;
        this.mouse.active = true;
      };

      this.canvas.addEventListener("pointermove", (e) => setPointer(e.clientX, e.clientY));
      this.canvas.addEventListener("pointerleave", () => { this.mouse.active = false; });
      this.canvas.addEventListener("pointerdown", (e) => {
        setPointer(e.clientX, e.clientY);
        const nowSec = this.startTime === null ? 0 : (performance.now() - this.startTime) / 1000;
        this.ripples.push({ x: e.clientX, y: e.clientY, t: nowSec });
      });

      window.addEventListener("resize", () => {
        if (!this.isOpen) return;
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => this.build(), 140);
      });

      this.syncUIState();
      this.bound = true;
      return true;
    }

    syncUIState() {
      if (!this.dialog) return;
      this.dialog.dataset.asciiTheme = this.theme;
      if (this.photoBtn) {
        const idx = PORTRAIT_PHOTOS.indexOf(this.rawSrc);
        this.photoBtn.hidden = idx === -1;
        if (idx !== -1) {
          this.photoBtn.querySelector("[data-label]").textContent = `Photo ${idx + 1} / ${PORTRAIT_PHOTOS.length}`;
        }
      }
      if (this.themeBtn) {
        this.themeBtn.querySelector("[data-label]").textContent =
          this.theme === "dark" ? "Light Paper" : "Dark Studio";
      }
      if (this.modeBtn) {
        this.modeBtn.querySelector("[data-label]").textContent =
          this.colorMode === "color" ? "Monochrome" : "True Color";
      }
      if (this.clarityBtn) {
        this.clarityBtn.querySelector("[data-label]").textContent =
          this.hdClarity ? "HD Clarity: On" : "Pure ASCII";
      }
    }

    async open({ photoSrc = "1.jpeg", recipientName = "" } = {}) {
      if (!this.initDOM()) return;

      const session = ++this.openSession;
      this.recipientName = recipientName;
      this.rawSrc = photoSrc;
      if (this.titleEl) {
        this.titleEl.textContent = recipientName
          ? `ASCII Portrait • ${recipientName}`
          : "Generative ASCII Portrait";
      }

      this.settings = PORTRAIT_PRESETS[photoSrc] || GENERIC_SETTINGS;
      this.syncUIState();

      this.dialog.removeAttribute("data-closing");
      this.dialog.removeAttribute("data-ready");
      if (!this.dialog.open) {
        this.dialog.showModal();
      }
      this.isOpen = true;
      this.mouse.active = false;
      this.mouse.presence = 0;
      this.ripples = [];

      // Wait for the dialog's 300ms CSS entry transition to complete smoothly before CPU build work
      await waitMs(this.reduceMotion ? 90 : 280);
      if (session !== this.openSession || !this.isOpen) return;

      await this.prepareAndStart(photoSrc, session);
    }

    async switchPhoto() {
      const idx = PORTRAIT_PHOTOS.indexOf(this.rawSrc);
      if (idx === -1) return;
      const nextSrc = PORTRAIT_PHOTOS[(idx + 1) % PORTRAIT_PHOTOS.length];
      this.rawSrc = nextSrc;
      this.settings = PORTRAIT_PRESETS[nextSrc] || GENERIC_SETTINGS;
      this.syncUIState();

      const session = ++this.openSession;
      this.dialog.removeAttribute("data-ready");
      this.stopLoop();
      this.ripples = [];

      await nextFrame();
      if (session !== this.openSession || !this.isOpen) return;
      await this.prepareAndStart(nextSrc, session);
    }

    async prepareAndStart(photoSrc, session) {
      const resolvedSrc = await this.resolveImageSrc(photoSrc);
      if (session !== this.openSession || !this.isOpen) return;

      const sizeKey = `${window.innerWidth}x${window.innerHeight}`;
      if (resolvedSrc !== this.currentSrc || !this.image) {
        await this.loadImage(resolvedSrc);
      } else if (this.builtSizeKey !== sizeKey || !this.cells.length) {
        this.build();
      }
      if (session !== this.openSession || !this.isOpen) return;

      this.startTime = null;
      this.dialog.setAttribute("data-ready", "true");
      this.startLoop();
    }

    async close() {
      if (!this.dialog || !this.dialog.open) return;
      if (!supportsTopLayerExit()) {
        this.dialog.setAttribute("data-closing", "");
        const animations = this.dialog.getAnimations({ subtree: true });
        if (animations.length > 0) {
          await Promise.race([
            Promise.allSettled(animations.map((a) => a.finished)),
            new Promise((r) => setTimeout(r, 1500))
          ]);
        }
        if (!this.dialog.hasAttribute("data-closing")) return;
        this.dialog.removeAttribute("data-closing");
      }
      this.dialog.close();
    }

    replay() {
      this.startTime = null;
      this.ripples = [];
    }

    toggleTheme() {
      this.theme = this.theme === "dark" ? "paper" : "dark";
      localStorage.setItem("ascii-studio-theme", this.theme);
      this.syncUIState();
      if (this.cells.length) {
        this.applyTheme();
        this.buildBgLayer();
      }
    }

    toggleColorMode() {
      this.colorMode = this.colorMode === "color" ? "mono" : "color";
      localStorage.setItem("ascii-studio-color", this.colorMode);
      this.syncUIState();
      if (this.cells.length) this.applyTheme();
    }

    toggleClarity() {
      this.hdClarity = !this.hdClarity;
      localStorage.setItem("ascii-studio-clarity", this.hdClarity ? "on" : "off");
      this.syncUIState();
    }

    saveSnapshot() {
      if (!this.canvas || !this.stage.w) return;
      const dpr = this.canvas.width / (window.innerWidth || 1);
      const out = document.createElement("canvas");
      out.width = Math.round(this.stage.w * dpr);
      out.height = Math.round(this.stage.h * dpr);
      out.getContext("2d").drawImage(
        this.canvas,
        this.stage.x * dpr,
        this.stage.y * dpr,
        out.width,
        out.height,
        0,
        0,
        out.width,
        out.height
      );
      const safeName = (this.recipientName || "portrait")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const link = document.createElement("a");
      link.download = `ascii-portrait-${safeName || "studio"}.png`;
      link.href = out.toDataURL("image/png");
      link.click();
    }

    resolveImageSrc(src) {
      if (!PORTRAIT_PHOTOS.includes(src) || window.location.protocol !== "file:") {
        return Promise.resolve(src);
      }
      if (window.PORTRAIT_DATA_URIS?.[src]) {
        return Promise.resolve(window.PORTRAIT_DATA_URIS[src]);
      }
      return new Promise((resolve) => {
        const s = document.createElement("script");
        s.src = "portraits-data.js";
        s.onload = () => resolve(window.PORTRAIT_DATA_URIS?.[src] || src);
        s.onerror = () => resolve(src);
        document.head.appendChild(s);
      });
    }

    loadImage(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = async () => {
          if (typeof img.decode === "function") {
            try { await img.decode(); } catch { /* ignore decode warning */ }
          }
          this.image = img;
          this.currentSrc = src;
          this.build();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });
    }

    build() {
      if (!this.canvas || !this.ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = window.innerWidth;
      const H = window.innerHeight;
      this.builtSizeKey = `${W}x${H}`;
      this.portraitDpr = dpr;
      this.canvas.width = W * dpr;
      this.canvas.height = H * dpr;
      this.canvas.style.width = W + "px";
      this.canvas.style.height = H + "px";
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.stage = { x: 0, y: 0, w: W, h: H };

      if (!this.image) return;

      const imgAspect = this.image.width / this.image.height;
      const portraitH = W >= H
        ? this.stage.h * (imgAspect > 1 ? 0.96 : 1.02)
        : Math.min(this.stage.h * 0.86, (this.stage.w * 0.94) / imgAspect);

      this.rows = clamp(Math.round(portraitH / CHAR_SIZE), 62, 165);
      this.cols = Math.round((this.rows * imgAspect) / CHAR_ASPECT);
      this.cellH = portraitH / this.rows;
      this.cellW = this.cellH * CHAR_ASPECT;
      this.offsetX = this.stage.x + (this.stage.w - this.cols * this.cellW) / 2;
      this.offsetY = W >= H
        ? this.stage.y + this.stage.h * 0.03
        : this.stage.y + (this.stage.h - this.rows * this.cellH) / 2;
      this.mouseRadius = Math.max(100, this.stage.h * 0.16);

      this.buildFeatheredPhoto();

      const off = document.createElement("canvas");
      off.width = this.cols;
      off.height = this.rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.imageSmoothingQuality = "high";
      octx.drawImage(this.image, 0, 0, this.cols, this.rows);

      let px;
      try {
        px = octx.getImageData(0, 0, this.cols, this.rows).data;
      } catch {
        const fallback = window.PORTRAIT_DATA_URIS?.[this.rawSrc];
        if (fallback && this.currentSrc !== fallback) {
          this.loadImage(fallback);
        }
        return;
      }

      const rows = this.rows;
      const cols = this.cols;
      const total = rows * cols;
      const lumBuf = new Float32Array(total);
      for (let i = 0; i < total; i++) {
        const j = i * 4;
        lumBuf[i] = (0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]) / 255;
      }

      // Separable O(rows * cols) box blur (9x5 window)
      const horiz = new Float32Array(total);
      const meanBuf = new Float32Array(total);
      for (let r = 0; r < rows; r++) {
        const rowBase = r * cols;
        for (let c = 0; c < cols; c++) {
          let sum = 0;
          for (let dx = -4; dx <= 4; dx++) {
            sum += lumBuf[rowBase + clamp(c + dx, 0, cols - 1)];
          }
          horiz[rowBase + c] = sum / 9;
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let sum = 0;
          for (let dy = -2; dy <= 2; dy++) {
            sum += horiz[clamp(r + dy, 0, rows - 1) * cols + c];
          }
          meanBuf[r * cols + c] = sum / 5;
        }
      }

      const isBackdrop = (c, r) => {
        const idx = r * cols + c;
        const j = idx * 4;
        if (px[j + 3] < 200) return true;
        const sat = Math.max(px[j], px[j + 1], px[j + 2]) - Math.min(px[j], px[j + 1], px[j + 2]);
        return lumBuf[idx] > 0.85 && sat < 26;
      };

      const bgMask = new Uint8Array(total);
      const stack = [];
      for (let c = 0; c < cols; c++) stack.push(c, 0, c, rows - 1);
      for (let r = 0; r < rows; r++) stack.push(0, r, cols - 1, r);
      while (stack.length) {
        const r = stack.pop();
        const c = stack.pop();
        if (c < 0 || r < 0 || c >= cols || r >= rows || bgMask[r * cols + c] || !isBackdrop(c, r)) continue;
        bgMask[r * cols + c] = 1;
        stack.push(c + 1, r, c - 1, r, c, r + 1, c, r - 1);
      }
      const bgAt = (c, r) => (c < 0 || r < 0 || c >= cols || r >= rows ? r < rows : bgMask[r * cols + c]);

      const face = this.settings.face || GENERIC_SETTINGS.face;
      const fcx = face.x * cols;
      const fcy = face.y * rows;
      this.cells = [];
      this.grid = Array.from({ length: rows }, () => new Array(cols).fill(null));

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const i = idx * 4;
          if (bgAt(c, r) || bgAt(c - 1, r) || bgAt(c + 1, r) || bgAt(c, r - 1) || bgAt(c, r + 1)) continue;
          const R = px[i], G = px[i + 1], B = px[i + 2];
          const base = lumBuf[idx];
          const detail = base - meanBuf[idx];
          const lum = clamp(base + detail * 1.9, 0, 1);

          const cell = { c, r, R, G, B, lum };
          const fd = Math.hypot((c - fcx) / (face.w * cols), (r - fcy) / (face.h * rows));
          cell.delay = 0.12 + clamp(fd / 3.2, 0, 1) * (REVEAL_SECONDS - 1.0) + hash(c, r) * 0.35;
          cell.seed = hash(r, c, 7);

          this.cells.push(cell);
          this.grid[r][c] = cell;
        }
      }

      // Contrast stretch
      const sorted = this.cells.map((k) => k.lum).sort((a, b) => a - b);
      const lo = sorted[Math.floor(sorted.length * 0.03)] || 0;
      const hi = sorted[Math.floor(sorted.length * 0.97)] || 1;
      for (const k of this.cells) {
        k.lum = clamp((k.lum - lo) / (hi - lo || 1), 0, 1);
      }

      // Soft edge feathering
      const FEATHER = Math.round(54 / this.cellH);
      const dist = new Float32Array(total).fill(FEATHER);
      const queue = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (bgMask[idx]) {
            dist[idx] = 0;
            queue.push(idx);
          } else {
            const edge = Math.min(c + 1, cols - c, r + 1, rows - r);
            if (edge < FEATHER) {
              dist[idx] = edge;
              queue.push(idx);
            }
          }
        }
      }
      for (let q = 0; q < queue.length; q++) {
        const idx = queue[q];
        const c = idx % cols;
        const r = (idx / cols) | 0;
        const d = dist[idx] + 1;
        if (d >= FEATHER) continue;
        const neighbors = [
          c > 0 ? idx - 1 : -1,
          c < cols - 1 ? idx + 1 : -1,
          r > 0 ? idx - cols : -1,
          r < rows - 1 ? idx + cols : -1
        ];
        for (const j of neighbors) {
          if (j >= 0 && dist[j] > d) {
            dist[j] = d;
            queue.push(j);
          }
        }
      }
      for (const k of this.cells) {
        k.fade = smooth(0, FEATHER, dist[k.r * cols + k.c]);
      }

      this.addFlyaways();
      this.buildEyes();
      this.buildRevealBlocks();
      this.applyTheme();
      this.buildBgLayer();
    }

    buildFeatheredPhoto() {
      if (!this.image) return;
      const maxH = 720;
      const scale = Math.min(1, maxH / this.image.height);
      const pw = Math.max(1, Math.round(this.image.width * scale));
      const ph = Math.max(1, Math.round(this.image.height * scale));

      const makeMasked = (mono) => {
        const c = document.createElement("canvas");
        c.width = pw;
        c.height = ph;
        const cctx = c.getContext("2d");
        cctx.imageSmoothingQuality = "high";
        cctx.drawImage(this.image, 0, 0, pw, ph);

        if (mono) {
          try {
            const imgData = cctx.getImageData(0, 0, pw, ph);
            const d = imgData.data;
            for (let i = 0; i < d.length; i += 4) {
              const g = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) | 0;
              d[i] = d[i + 1] = d[i + 2] = g;
            }
            cctx.putImageData(imgData, 0, 0);
          } catch { /* ignore if tainted */ }
        }

        cctx.globalCompositeOperation = "destination-in";
        const hGrad = cctx.createLinearGradient(0, 0, pw, 0);
        hGrad.addColorStop(0, "rgba(0,0,0,0)");
        hGrad.addColorStop(0.12, "rgba(0,0,0,1)");
        hGrad.addColorStop(0.88, "rgba(0,0,0,1)");
        hGrad.addColorStop(1, "rgba(0,0,0,0)");
        cctx.fillStyle = hGrad;
        cctx.fillRect(0, 0, pw, ph);

        const vGrad = cctx.createLinearGradient(0, 0, 0, ph);
        vGrad.addColorStop(0, "rgba(0,0,0,0)");
        vGrad.addColorStop(0.1, "rgba(0,0,0,1)");
        vGrad.addColorStop(0.88, "rgba(0,0,0,1)");
        vGrad.addColorStop(1, "rgba(0,0,0,0)");
        cctx.fillStyle = vGrad;
        cctx.fillRect(0, 0, pw, ph);
        cctx.globalCompositeOperation = "source-over";
        return c;
      };

      this.featheredPhotoColor = makeMasked(false);
      this.featheredPhotoMono = makeMasked(true);
    }

    addFlyaways() {
      const SUB = 3;
      const w = this.cols * SUB;
      const h = this.rows * SUB;
      const hi = document.createElement("canvas");
      hi.width = w;
      hi.height = h;
      const hctx = hi.getContext("2d", { willReadFrequently: true });
      hctx.drawImage(this.image, 0, 0, w, h);
      const d = hctx.getImageData(0, 0, w, h).data;
      const dark = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const j = i * 4;
        if (d[j + 3] < 128) continue;
        if ((0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]) / 255 < 0.8) dark[i] = 1;
      }

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c]) continue;
          let touching = false;
          for (let y = r - 1; y <= r + 1 && !touching; y++) {
            for (let x = c - 1; x <= c + 1; x++) {
              if (this.grid[y]?.[x]) {
                touching = true;
                break;
              }
            }
          }
          if (touching) continue;

          let n = 0, R = 0, G = 0, B = 0;
          for (let y = r * SUB; y < (r + 1) * SUB; y++) {
            for (let x = c * SUB; x < (c + 1) * SUB; x++) {
              const i = y * w + x;
              if (dark[i]) {
                n++;
                R += d[i * 4];
                G += d[i * 4 + 1];
                B += d[i * 4 + 2];
              }
            }
          }
          const cover = n / (SUB * SUB);
          if (cover < 0.08 || cover > 0.55) continue;

          let m = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
          for (let y = (r - 1) * SUB; y < (r + 2) * SUB; y++) {
            for (let x = (c - 1) * SUB; x < (c + 2) * SUB; x++) {
              if (x < 0 || y < 0 || x >= w || y >= h || !dark[y * w + x]) continue;
              const X = x * CHAR_ASPECT;
              const Y = y;
              m++;
              sx += X;
              sy += Y;
              sxx += X * X;
              syy += Y * Y;
              sxy += X * Y;
            }
          }
          const mx = sx / m;
          const my = sy / m;
          const cxx = sxx / m - mx * mx;
          const cyy = syy / m - my * my;
          const cxy = sxy / m - mx * my;
          const angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
          const spread = Math.sqrt((cxx - cyy) ** 2 + 4 * cxy * cxy) / (cxx + cyy + 1e-6);
          let ch = "~";
          if (spread > 0.35) {
            const a = ((angle % Math.PI) + Math.PI) % Math.PI;
            ch = a < Math.PI / 8 || a > (7 * Math.PI) / 8
              ? "-"
              : a < (3 * Math.PI) / 8
                ? "\\"
                : a < (5 * Math.PI) / 8
                  ? "|"
                  : "/";
          }
          const fade = clamp(cover * 2.2, 0.25, 0.85);
          this.cells.push({
            c,
            r,
            R: R / n,
            G: G / n,
            B: B / n,
            lum: 0.3,
            wisp: ch,
            fade,
            delay: 0.12 + (REVEAL_SECONDS - 1.0) + hash(c, r) * 0.35,
            seed: hash(r, c, 7)
          });
        }
      }
    }

    // Divide portrait into ~500 blocks for silky GPU-accelerated radial reveal
    buildRevealBlocks() {
      const face = this.settings.face || GENERIC_SETTINGS.face;
      const fcx = face.x * this.cols;
      const fcy = face.y * this.rows;
      const blockCols = Math.max(4, Math.round(this.cols / 22));
      const blockRows = Math.max(4, Math.round(this.rows / 26));
      this.revealBlocks = [];

      for (let br = 0; br < this.rows; br += blockRows) {
        const rh = Math.min(blockRows, this.rows - br);
        for (let bc = 0; bc < this.cols; bc += blockCols) {
          const cw = Math.min(blockCols, this.cols - bc);
          const midC = bc + cw * 0.5;
          const midR = br + rh * 0.5;
          const fd = Math.hypot((midC - fcx) / (face.w * this.cols), (midR - fcy) / (face.h * this.rows));
          const delay = 0.08 + clamp(fd / 3.1, 0, 1) * (REVEAL_SECONDS - 0.9) + hash(bc, br) * 0.28;

          this.revealBlocks.push({
            c: bc,
            r: br,
            cw,
            rh,
            x: bc * this.cellW,
            y: br * this.cellH,
            w: cw * this.cellW,
            h: rh * this.cellH,
            delay,
            seed: hash(br, bc, 13)
          });
        }
      }
    }

    buildScrambleAtlas() {
      const dark = this.theme === "dark";
      const colors = dark
        ? ["#ffd166", "#e2e8f0", "#64748b"]
        : ["#9a7414", "#1e293b", "#64748b"];
      const cw = this.scrambleCellW;
      const ch = this.scrambleCellH;

      const atlas = document.createElement("canvas");
      atlas.width = SCRAMBLE.length * cw;
      atlas.height = colors.length * ch;
      const actx = atlas.getContext("2d");
      actx.font = `600 20px ${FONT}`;
      actx.textAlign = "center";
      actx.textBaseline = "middle";

      for (let row = 0; row < colors.length; row++) {
        actx.fillStyle = colors[row];
        for (let col = 0; col < SCRAMBLE.length; col++) {
          actx.fillText(SCRAMBLE[col], col * cw + cw / 2, row * ch + ch / 2);
        }
      }
      this.scrambleAtlas = atlas;
    }

    buildBgLayer() {
      const W = this.stage.w || window.innerWidth;
      const H = this.stage.h || window.innerHeight;
      const dark = this.theme === "dark";
      const dpr = this.portraitDpr;

      const bgCanvas = document.createElement("canvas");
      bgCanvas.width = Math.max(1, Math.round(W * dpr));
      bgCanvas.height = Math.max(1, Math.round(H * dpr));
      const bctx = bgCanvas.getContext("2d");
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const bgH = Math.max(13, this.cellH * 2.3);
      const bgW = bgH * CHAR_ASPECT;
      const bgCols = Math.ceil(W / bgW);
      const bgRows = Math.ceil(H / bgH);

      bctx.font = `${bgH * 0.95}px ${FONT}`;
      bctx.textBaseline = "top";
      bctx.fillStyle = dark ? "rgb(200,205,215)" : "rgb(90,90,98)";

      for (let r = 0; r < bgRows; r++) {
        for (let c = 0; c < bgCols; c++) {
          const gc = Math.floor(((c + 0.5) * bgW - this.offsetX) / this.cellW);
          const gr = Math.floor(((r + 0.5) * bgH - this.offsetY) / this.cellH);
          if (this.grid[gr] && this.grid[gr][gc]) continue;

          const n = Math.sin(c * 0.09) + Math.sin(r * 0.15 + c * 0.03) + Math.sin((c + r) * 0.05);
          const v = (n + 3) / 6;
          const u = c / bgCols;
          const w = r / bgRows;
          const beam = Math.exp(-Math.pow((u - 0.15 - w * 0.55) * 4.2, 2)) * (1 - w * 0.5);
          const level = v * (0.35 + beam * 0.9);
          if (level < 0.26) continue;

          bctx.globalAlpha = clamp((level - 0.26) * (dark ? 0.85 : 0.55), 0, 0.36);
          const glyph = BG_RAMP[clamp(Math.floor(level * BG_RAMP.length), 1, BG_RAMP.length - 1)];
          bctx.fillText(glyph, c * bgW, r * bgH);
        }
      }
      bctx.globalAlpha = 1;
      this.bgLayer = bgCanvas;
    }

    applyTheme() {
      const dark = this.theme === "dark";
      const mono = this.colorMode === "mono";

      for (const cell of this.cells) {
        const { lum, R, G, B } = cell;
        const n = clamp(((dark ? lum : 1 - lum) - 0.04) / 0.92, 0, 1);
        const ink = (0.2 + 0.8 * Math.pow(n, 0.85)) * (0.45 + 0.55 * cell.fade);
        cell.ink = ink;
        cell.ch = cell.wisp || RAMP[clamp(Math.round(ink * (RAMP.length - 1)), 0, RAMP.length - 1)];

        if (mono) {
          const v = dark ? Math.round(90 + ink * 165) : Math.round(135 - ink * 120);
          const q = (v >> 3) << 3;
          cell.color = `rgb(${q},${q},${Math.min(255, q + (dark ? 8 : 0))})`;
        } else {
          const grey = (R + G + B) / 3;
          const sat = 1.32;
          let r = grey + (R - grey) * sat;
          let g = grey + (G - grey) * sat;
          let b = grey + (B - grey) * sat;
          const m = Math.max(r, g, b, 1);
          const value = dark ? 128 + ink * 127 : 108 - ink * 98;
          r = (clamp((r / m) * value, 0, 255) & 0xf8);
          g = (clamp((g / m) * value, 0, 255) & 0xf8);
          b = (clamp((b / m) * value, 0, 255) & 0xf8);
          cell.color = `rgb(${r},${g},${b})`;
        }
      }

      // Pre-render the complete settled ASCII portrait once onto an offscreen GPU layer
      this.buildPortraitLayer();
      this.buildScrambleAtlas();

      const grainCanvas = document.createElement("canvas");
      grainCanvas.width = 160;
      grainCanvas.height = 160;
      const gctx = grainCanvas.getContext("2d");
      const img = gctx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      this.grain = this.ctx.createPattern(grainCanvas, "repeat");
    }

    buildPortraitLayer() {
      const dpr = this.portraitDpr;
      const pw = Math.max(1, Math.round(this.cols * this.cellW));
      const ph = Math.max(1, Math.round(this.rows * this.cellH));

      const layer = document.createElement("canvas");
      layer.width = Math.round(pw * dpr);
      layer.height = Math.round(ph * dpr);
      const lctx = layer.getContext("2d");
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.font = `600 ${this.cellH * 1.15}px ${FONT}`;
      lctx.textBaseline = "top";

      const sorted = this.cells.slice().sort((a, b) => (a.color < b.color ? -1 : a.color > b.color ? 1 : 0));
      let lastColor = "";
      let lastAlpha = -1;

      for (const cell of sorted) {
        if (cell.eye || cell.ch === " ") continue;
        const qAlpha = Math.max(0.05, Math.round(cell.fade * 20) / 20);
        if (cell.color !== lastColor) {
          lctx.fillStyle = cell.color;
          lastColor = cell.color;
        }
        if (qAlpha !== lastAlpha) {
          lctx.globalAlpha = qAlpha;
          lastAlpha = qAlpha;
        }
        lctx.fillText(cell.ch, cell.c * this.cellW, cell.r * this.cellH);
      }
      lctx.globalAlpha = 1;
      this.portraitLayer = layer;
    }

    buildEyes() {
      this.eyes = (this.settings.eyes || []).map((e) => {
        const cx = e.x * this.cols;
        const cy = e.y * this.rows;
        const rx = (e.w * this.cols) / 2;
        const ry = Math.max((e.h * this.rows) / 2, 1.5);
        const list = [];
        for (let r = Math.floor(cy - ry); r <= Math.ceil(cy + ry); r++) {
          for (let c = Math.floor(cx - rx); c <= Math.ceil(cx + rx); c++) {
            const cell = this.grid[r] && this.grid[r][c];
            if (!cell) continue;
            const u = (c - cx) / rx;
            const v = (r - cy) / ry;
            if (u * u + v * v <= 1) {
              cell.eye = { u, v };
              list.push(cell);
            }
          }
        }
        const lid = this.grid[Math.round(cy - ry - 1.5)]?.[Math.round(cx)] || list[0];
        for (const cell of list) cell.eye.lid = lid;
        return { cells: list, cx, cy, rx, ry };
      });
    }

    blinkAmount(t) {
      const period = 4.2;
      const n = Math.floor(t / period);
      const local = t - n * period - hash(n, 3) * 1.5;
      const one = (x) => (x > 0 && x < 0.22 ? Math.sin((x / 0.22) * Math.PI) : 0);
      return Math.max(one(local), hash(n, 9) > 0.7 ? one(local - 0.3) : 0);
    }

    startLoop() {
      if (this.rafId !== null) return;
      const tick = (now) => {
        if (!this.isOpen) {
          this.rafId = null;
          return;
        }
        if (this.startTime === null) this.startTime = now;
        this.frame(now);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    frame(now) {
      const ctx = this.ctx;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const t = (now - this.startTime) / 1000;
      const motion = this.reduceMotion ? 0.2 : 1;
      const dark = this.theme === "dark";
      const S = this.stage;

      ctx.fillStyle = dark ? "#06070b" : "#f4f4f6";
      ctx.fillRect(0, 0, W, H);

      if (!this.portraitLayer) return;

      this.mouse.sx += (this.mouse.x - this.mouse.sx) * 0.14;
      this.mouse.sy += (this.mouse.y - this.mouse.sy) * 0.14;
      this.mouse.presence += ((this.mouse.active ? 1 : 0) - this.mouse.presence) * 0.06;

      // 1. Pre-rendered ASCII backdrop + drifting dust motes (0.3ms)
      this.drawBackdrop(t, motion, dark);

      const face = this.settings.face || GENERIC_SETTINGS.face;
      const eyeY = this.eyes.length ? this.eyes[0].cy / this.rows : face.y;
      const intro = easeOutQuart(t / (REVEAL_SECONDS + 1.2));
      const fx = this.offsetX + face.x * this.cols * this.cellW;
      const fy = this.offsetY + (eyeY + (face.y - eyeY) * intro) * this.rows * this.cellH;
      const zoom =
        (1 + (1 - intro) * 0.65 * motion) *
        (1 + motion * 0.035 * smooth(REVEAL_SECONDS, REVEAL_SECONDS + 5, t) * (0.5 - 0.5 * Math.cos(t * 0.14)));
      const driftX = Math.sin(t * 0.21) * 5.5 * motion;
      const driftY = Math.cos(t * 0.17) * 3.5 * motion;
      const breathe = Math.sin(t * 1.25) * motion;

      ctx.save();
      ctx.translate(fx + driftX, fy + driftY);
      ctx.scale(zoom, zoom);
      ctx.translate(-fx, -fy);

      const toWorld = (sx, sy) => [(sx - fx - driftX) / zoom + fx, (sy - fy - driftY) / zoom + fy];
      const [mx, my] = toWorld(this.mouse.sx, this.mouse.sy);
      const R = this.mouseRadius / zoom;
      const pres = this.mouse.presence;

      // 2. Subtle HD portrait underlay
      if (this.hdClarity) {
        const underlay = this.colorMode === "mono" ? this.featheredPhotoMono : this.featheredPhotoColor;
        const clarityAlpha = smooth(0.65, REVEAL_SECONDS + 0.1, t) * (dark ? 0.34 : 0.22);
        if (underlay && clarityAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = clarityAlpha;
          ctx.drawImage(
            underlay,
            this.offsetX,
            this.offsetY - breathe * 1.2,
            this.cols * this.cellW,
            this.rows * this.cellH
          );
          ctx.restore();
        }
      }

      // 3. GPU-accelerated ASCII Portrait Layer (Block scramble reveal -> Silky strip breathing)
      const portraitW = this.cols * this.cellW;
      const portraitH = this.rows * this.cellH;
      const dpr = this.portraitDpr;
      const revealing = t < REVEAL_SECONDS + 0.8;

      if (revealing) {
        this.drawRevealFrame(ctx, t, dpr);
      } else {
        // Horizontal micro-strips give gentle breathing + sway at <0.4ms on GPU
        const strips = 36;
        const stripH = portraitH / strips;
        const srcStripH = this.portraitLayer.height / strips;
        for (let i = 0; i < strips; i++) {
          const bodyFrac = i / strips;
          const lower = smooth(0.45, 1, bodyFrac);
          const dx = Math.sin(t * 0.55 + bodyFrac * 1.6) * 1.4 * lower * motion;
          const dy = -breathe * 2.6 * lower;
          const sy = i * srcStripH;
          const sh = Math.max(1, Math.min(srcStripH, this.portraitLayer.height - sy));
          ctx.drawImage(
            this.portraitLayer,
            0, sy, this.portraitLayer.width, sh,
            this.offsetX + dx, this.offsetY + i * stripH + dy, portraitW, stripH + 0.6
          );
        }
      }

      // 4. Live Blinking & Subtle Cursor Gaze on Eye Cells (~60 cells)
      this.drawEyes(ctx, t, mx, my, pres, dark, breathe);

      // 5. Cursor Spotlight & Expanding Click Ripples
      if (pres > 0.01) {
        const spot = ctx.createRadialGradient(mx, my, 0, mx, my, R * 1.3);
        spot.addColorStop(0, dark ? `rgba(255,255,255,${0.14 * pres})` : `rgba(255,255,255,${0.48 * pres})`);
        spot.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spot;
        ctx.fillRect(mx - R * 1.3, my - R * 1.3, R * 2.6, R * 2.6);
      }

      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const age = t - this.ripples[i].t;
        if (age > 2.0) {
          this.ripples.splice(i, 1);
          continue;
        }
        const [rx, ry] = toWorld(this.ripples[i].x, this.ripples[i].y);
        const radius = age * 380;
        const alpha = (1 - age / 2.0) * 0.45;
        ctx.save();
        ctx.strokeStyle = dark ? `rgba(255, 209, 102, ${alpha})` : `rgba(154, 116, 20, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rx, ry, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      if (dark) this.drawBloom(W, H);
      this.drawLens(t, dark);
    }

    drawRevealFrame(ctx, t, dpr) {
      const cw = this.scrambleCellW;
      const ch = this.scrambleCellH;

      for (const b of this.revealBlocks) {
        const rawP = (t - b.delay) / 0.62;
        if (rawP <= 0) continue;

        const destX = this.offsetX + b.x;
        const destY = this.offsetY + b.y;
        const sx = Math.min(this.portraitLayer.width - 1, Math.max(0, b.x * dpr));
        const sy = Math.min(this.portraitLayer.height - 1, Math.max(0, b.y * dpr));
        const sw = Math.max(1, Math.min(b.w * dpr, this.portraitLayer.width - sx));
        const sh = Math.max(1, Math.min(b.h * dpr, this.portraitLayer.height - sy));

        if (rawP >= 1) {
          ctx.drawImage(
            this.portraitLayer,
            sx, sy, sw, sh,
            destX, destY, b.w + 0.5, b.h + 0.5
          );
        } else {
          const easeP = rawP * rawP * (3 - 2 * rawP);
          ctx.globalAlpha = easeP;
          ctx.drawImage(
            this.portraitLayer,
            sx, sy, sw, sh,
            destX, destY, b.w + 0.5, b.h + 0.5
          );

          // Blit a few shimmering scramble glyphs from GPU sprite sheet during transition
          if (this.scrambleAtlas) {
            const scrambleAlpha = (1 - easeP) * 0.85;
            ctx.globalAlpha = scrambleAlpha;
            const stepC = Math.max(2, Math.floor(b.cw / 4));
            const stepR = Math.max(2, Math.floor(b.rh / 4));
            for (let sr = 0; sr < b.rh; sr += stepR) {
              for (let sc = 0; sc < b.cw; sc += stepC) {
                const glyphIdx = Math.floor(t * 24 + b.seed * 80 + sr * 7 + sc * 13) % SCRAMBLE.length;
                const tier = (sr + sc) % 3;
                ctx.drawImage(
                  this.scrambleAtlas,
                  glyphIdx * cw, tier * ch, cw, ch,
                  destX + sc * this.cellW, destY + sr * this.cellH, this.cellW * 1.4, this.cellH * 1.3
                );
              }
            }
          }
          ctx.globalAlpha = 1;
        }
      }
    }

    drawEyes(ctx, t, mx, my, pres, dark, breathe) {
      if (!this.eyes.length) return;
      const revealAlpha = smooth(0.4, 1.4, t);
      if (revealAlpha <= 0.01) return;

      const eyeMidX = this.offsetX + (this.eyes.reduce((s, e) => s + e.cx, 0) / this.eyes.length) * this.cellW;
      const eyeMidY = this.offsetY + this.eyes[0].cy * this.cellH;
      const wanderX = Math.sin(t * 0.4) * 0.35;
      const wanderY = Math.sin(t * 0.3) * 0.18;
      const targetX = wanderX + (clamp((mx - eyeMidX) / 300, -1, 1) - wanderX) * pres;
      const targetY = wanderY + (clamp((my - eyeMidY) / 300, -1, 1) - wanderY) * pres;
      this.gaze.x += (targetX - this.gaze.x) * 0.08;
      this.gaze.y += (targetY - this.gaze.y) * 0.08;

      const blink = this.blinkAmount(t);
      const lidLine = -1 + 2.2 * blink;

      ctx.save();
      ctx.font = `600 ${this.cellH * 1.15}px ${FONT}`;
      ctx.textBaseline = "top";
      ctx.globalAlpha = revealAlpha;

      for (const eye of this.eyes) {
        for (const cell of eye.cells) {
          if (!cell.eye?.lid) continue;
          let ch = cell.ch;
          let color = cell.color;
          const src = this.grid[cell.r - Math.round(this.gaze.y)]?.[cell.c - Math.round(this.gaze.x * 2)];
          if (src && src.eye && Math.abs(cell.eye.u) < 0.85) {
            ch = src.ch;
            color = src.color;
          }
          if (cell.eye.v < lidLine - 0.35) {
            ch = cell.eye.lid.ch;
            color = cell.eye.lid.color;
          } else if (cell.eye.v < lidLine + 0.35 && blink > 0.05) {
            ch = "-";
            color = dark ? "#2a2a2a" : "#111111";
          }
          if (ch === " ") continue;
          const lower = smooth(0.45, 1, cell.r / this.rows);
          const x = this.offsetX + cell.c * this.cellW;
          const y = this.offsetY + cell.r * this.cellH - breathe * 2.6 * lower;
          ctx.fillStyle = color;
          ctx.fillText(ch, x, y);
        }
      }
      ctx.restore();
    }

    drawBackdrop(t, motion, dark) {
      const ctx = this.ctx;
      const S = this.stage;
      const fade = smooth(0, 0.9, t);

      if (this.bgLayer && fade > 0.01) {
        ctx.save();
        ctx.globalAlpha = fade;
        const driftX = Math.sin(t * 0.15 * motion) * 6;
        const driftY = Math.cos(t * 0.12 * motion) * 4;
        ctx.drawImage(this.bgLayer, driftX, driftY, S.w, S.h);
        ctx.restore();
      }

      ctx.fillStyle = dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.18)";
      for (const d of this.dust) {
        const x = S.x + ((d.x + t * 0.004 * d.s) % 1) * S.w;
        const y = S.y + ((d.y - t * 0.006 * d.s + 1) % 1) * S.h + Math.sin(t * 0.5 + d.p) * 8;
        ctx.fillRect(x, y, d.s * 1.8, d.s * 1.8);
      }
    }

    // Hardware bilinear downscale bloom (fast 60-120fps without CPU filter stall)
    drawBloom(W, H) {
      const bw = Math.max(1, Math.ceil(W / 4));
      const bh = Math.max(1, Math.ceil(H / 4));
      if (this.bloom.width !== bw || this.bloom.height !== bh) {
        this.bloom.width = bw;
        this.bloom.height = bh;
      }
      this.bctx.imageSmoothingEnabled = true;
      this.bctx.imageSmoothingQuality = "high";
      this.bctx.drawImage(this.canvas, 0, 0, bw, bh);

      this.ctx.save();
      this.ctx.globalCompositeOperation = "lighter";
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = "high";
      this.ctx.globalAlpha = 0.1;
      this.ctx.drawImage(this.bloom, 0, 0, W, H);
      this.ctx.restore();
    }

    drawLens(t, dark) {
      const ctx = this.ctx;
      const S = this.stage;
      const cx = S.x + S.w / 2;
      const cy = S.y + S.h / 2;
      const vig = ctx.createRadialGradient(cx, cy, S.h * 0.45, cx, cy, S.w * 0.68);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, dark ? "rgba(0,0,0,0.62)" : "rgba(0,0,0,0.22)");
      ctx.fillStyle = vig;
      ctx.fillRect(S.x, S.y, S.w, S.h);

      if (this.grain) {
        ctx.save();
        ctx.globalAlpha = dark ? 0.04 : 0.05;
        ctx.globalCompositeOperation = "overlay";
        ctx.translate(Math.random() * 160, Math.random() * 160);
        ctx.fillStyle = this.grain;
        ctx.fillRect(S.x - 160, S.y - 160, S.w + 160, S.h + 160);
        ctx.restore();
      }

      const fadeIn = 1 - smooth(0, 0.9, t);
      if (fadeIn > 0) {
        ctx.fillStyle = dark ? `rgba(6,7,11,${fadeIn})` : `rgba(244,244,246,${fadeIn})`;
        ctx.fillRect(S.x, S.y, S.w, S.h);
      }
    }
  }

  window.asciiPortraitViewer = new AsciiPortraitViewer();
})();
