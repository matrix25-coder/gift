/**
 * Luxury Birthday Tribute Controller
 * ----------------------------------
 * Exclusive High-Fashion Editorial Birthday Experience
 * - Luxury Editorial Landing Screen & 3D Interactive Showcase
 * - Golden Sparkler "Make a Wish" interaction
 * - Editorial Tribute Letter Modal
 * - Real-Time Customization (Name, Age, Wish, Sender)
 * - Theme Switcher & Visual Clarity Dial
 * - 4K High-Res Editorial Artwork Exporter
 */

(() => {
  "use strict";

  const state = {
    unveiled: false,
    recipient: "Birthday Star",
    sender: "Your Friend",
    age: "",
    wishText: "In a world of billions of lines of code, you are a radiant, one-of-a-kind masterpiece. May this year bring you boundless inspiration, extraordinary adventures, and the fulfillment of your greatest dreams. Keep glowing.",
    wishMade: false
  };

  // Load from URL or LocalStorage
  function loadCustomizations() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("name")) state.recipient = params.get("name").trim();
    else if (localStorage.getItem("lux_recipient")) state.recipient = localStorage.getItem("lux_recipient");

    if (params.get("from")) state.sender = params.get("from").trim();
    else if (localStorage.getItem("lux_sender")) state.sender = localStorage.getItem("lux_sender");

    if (params.get("age")) state.age = params.get("age").trim();
    else if (localStorage.getItem("lux_age")) state.age = localStorage.getItem("lux_age");

    if (params.get("msg")) state.wishText = params.get("msg").trim();
    else if (localStorage.getItem("lux_msg")) state.wishText = localStorage.getItem("lux_msg");
  }

  function saveCustomizations(recipient, sender, age, msg) {
    state.recipient = recipient || "Birthday Star";
    state.sender = sender || "Your Friend";
    state.age = age || "";
    state.wishText = msg || state.wishText;

    localStorage.setItem("lux_recipient", state.recipient);
    localStorage.setItem("lux_sender", state.sender);
    localStorage.setItem("lux_age", state.age);
    localStorage.setItem("lux_msg", state.wishText);

    updateDOMText();
  }

  function updateDOMText() {
    // 1. Landing Screen Text
    const heroName = document.getElementById("landing-hero-name");
    if (heroName) heroName.textContent = state.recipient;

    const previewName = document.getElementById("preview-caption-name");
    if (previewName) previewName.textContent = state.recipient.toUpperCase();

    const previewChapter = document.getElementById("preview-caption-chapter");
    if (previewChapter) {
      previewChapter.textContent = state.age ? `CHAPTER ${state.age}` : "EDITION 2026";
    }

    const inRec = document.getElementById("landing-input-recipient");
    if (inRec && document.activeElement !== inRec) inRec.value = state.recipient;

    const inAge = document.getElementById("landing-input-age");
    if (inAge && document.activeElement !== inAge) inAge.value = state.age;

    const inSend = document.getElementById("landing-input-sender");
    if (inSend && document.activeElement !== inSend) inSend.value = state.sender;

    // 2. Main Portrait Banner
    const bannerName = document.getElementById("lux-banner-name");
    if (bannerName) bannerName.textContent = state.recipient;

    // 3. Tribute Letter Modal
    const letterTo = document.getElementById("letter-recipient");
    if (letterTo) letterTo.textContent = `Dearest ${state.recipient},`;

    const letterBody = document.getElementById("letter-body-text");
    if (letterBody) letterBody.textContent = state.wishText;

    const letterFrom = document.getElementById("letter-sender-name");
    if (letterFrom) letterFrom.textContent = state.sender;

    const letterAge = document.getElementById("letter-age-badge");
    if (letterAge) {
      if (state.age) {
        letterAge.textContent = `CHAPTER ${state.age}`;
        letterAge.style.display = "inline-block";
      } else {
        letterAge.style.display = "none";
      }
    }
  }

  // Inject UI Components
  function createUI() {
    // 1. Top Minimalist Editorial Banner (in portrait view)
    const banner = document.createElement("div");
    banner.id = "lux-banner";
    banner.innerHTML = `
      <div class="lux-banner-inner">
        <span class="lux-monogram">★</span>
        <span class="lux-label">TRIBUTE TO</span>
        <span id="lux-banner-name" class="lux-name">${state.recipient}</span>
        <span class="lux-edition">EDITION 2026</span>
      </div>
    `;
    document.body.appendChild(banner);

    // 2. High-End Floating Glassmorphism Toolbar
    const toolbar = document.createElement("div");
    toolbar.id = "lux-toolbar";
    toolbar.innerHTML = `
      <div class="toolbar-pill">
        <button id="btn-music" class="lux-btn" title="Toggle Ambient Soundtrack">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
          <span id="music-status-text">Audio</span>
        </button>

        <div class="toolbar-divider"></div>

        <button id="btn-letter" class="lux-btn highlight" title="Read Birthday Tribute">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>
          <span>Tribute Letter</span>
        </button>

        <button id="btn-wish" class="lux-btn" title="Make a Birthday Wish">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>
          <span id="wish-btn-text">Make a Wish</span>
        </button>

        <div class="toolbar-divider"></div>

        <div class="lux-clarity-control" title="Adjust Portrait Clarity vs Cyber Matrix">
          <span class="clarity-label">Clarity</span>
          <input type="range" id="clarity-slider" min="0" max="1" step="0.05" value="${window.portraitEngine ? window.portraitEngine.clarity : 0.75}" />
        </div>

        <div class="toolbar-divider"></div>

        <button id="btn-theme" class="lux-btn" title="Switch Luxury Palette">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a7 7 0 0 0 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z"></path></svg>
          <span id="theme-btn-text">Palette</span>
        </button>

        <button id="btn-edit" class="lux-btn" title="Personalize Name & Letter">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>

        <button id="btn-export" class="lux-btn" title="Export 4K Artwork Poster">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
        </button>
      </div>
    `;
    document.body.appendChild(toolbar);

    // 3. Luxury Editorial Birthday Letter Modal
    const letterModal = document.createElement("div");
    letterModal.id = "lux-letter-modal";
    letterModal.hidden = true;
    letterModal.innerHTML = `
      <div class="modal-scrim"></div>
      <div class="letter-folio">
        <button class="modal-close-btn" id="letter-close-btn">✕</button>
        <div class="letter-header">
          <div class="letter-stamp">OFFICIAL COMMENDATION</div>
          <span id="letter-age-badge" class="chapter-badge"></span>
          <h2 id="letter-recipient" class="letter-to">Dearest ${state.recipient},</h2>
        </div>
        <div class="letter-divider"></div>
        <div class="letter-content">
          <p id="letter-body-text" class="letter-body">${state.wishText}</p>
        </div>
        <div class="letter-footer">
          <div class="sig-line">
            <span class="sig-label">WITH HIGHEST REGARDS & ADMIRATION,</span>
            <span id="letter-sender-name" class="sig-name">${state.sender}</span>
          </div>
        </div>
        <div class="letter-actions">
          <button id="btn-modal-edit" class="lux-btn">Personalize Tribute</button>
          <button id="btn-modal-share" class="lux-btn highlight">Copy Direct Link</button>
        </div>
      </div>
    `;
    document.body.appendChild(letterModal);

    // 4. Personalization Modal
    const editModal = document.createElement("div");
    editModal.id = "lux-edit-modal";
    editModal.hidden = true;
    editModal.innerHTML = `
      <div class="modal-scrim"></div>
      <div class="edit-folio">
        <button class="modal-close-btn" id="edit-close-btn">✕</button>
        <h3 class="edit-title">Personalize This Tribute</h3>
        <p class="edit-subtitle">Tailor the names and sentiment for the birthday recipient.</p>

        <div class="edit-fields">
          <div class="input-row">
            <label>Recipient Name</label>
            <input type="text" id="input-rec" placeholder="e.g. Alex" />
          </div>
          <div class="input-row">
            <label>From (Sender Name)</label>
            <input type="text" id="input-send" placeholder="e.g. Your Best Friend" />
          </div>
          <div class="input-row">
            <label>Turning Age / Year (Optional)</label>
            <input type="text" id="input-age-val" placeholder="e.g. 25" />
          </div>
          <div class="input-row">
            <label>Birthday Letter & Wish</label>
            <textarea id="input-msg-val" rows="4"></textarea>
          </div>
        </div>

        <div class="edit-actions">
          <button id="btn-save-edit" class="lux-btn highlight">Save Changes</button>
          <button id="btn-copy-link" class="lux-btn">Copy Shareable Link</button>
        </div>
      </div>
    `;
    document.body.appendChild(editModal);

    bindEvents();
    updateDOMText();
  }

  function bindEvents() {
    const landing = document.getElementById("lux-landing");
    const btnUnveil = document.getElementById("btn-unveil-hero");
    const btnReturn = document.getElementById("btn-return-landing");

    // UNVEIL TRIBUTE ACTION
    function unveilTribute() {
      if (state.unveiled) return;
      state.unveiled = true;

      // Sync inputs before leaving landing
      const r = document.getElementById("landing-input-recipient")?.value.trim();
      const a = document.getElementById("landing-input-age")?.value.trim();
      const s = document.getElementById("landing-input-sender")?.value.trim();
      if (r || a || s) {
        saveCustomizations(r, s, a, state.wishText);
      }

      if (window.ambientAudio) {
        window.ambientAudio.playSealCrack();
        setTimeout(() => {
          window.ambientAudio.playSong();
          const musicStatus = document.getElementById("music-status-text");
          if (musicStatus) musicStatus.textContent = "Audio: On";
          const landingAudio = document.getElementById("landing-audio-label");
          if (landingAudio) landingAudio.textContent = "Soundtrack: Active";
        }, 500);
      }

      // Golden stardust ripple on portrait
      if (window.portraitEngine) {
        window.portraitEngine.ripples.push({
          x: window.innerWidth / 2,
          y: window.innerHeight * 0.45,
          radius: 0,
          maxRadius: Math.max(600, window.innerWidth * 0.6),
          alpha: 1.0,
          speed: 18
        });
      }

      if (landing) landing.classList.add("unveiled");
    }

    if (btnUnveil) btnUnveil.addEventListener("click", unveilTribute);

    // Return to Landing Showcase
    if (btnReturn) {
      btnReturn.addEventListener("click", () => {
        state.unveiled = false;
        if (landing) landing.classList.remove("unveiled");
      });
    }

    // Audio Preview Toggle on Landing
    const landingAudioToggle = document.getElementById("landing-audio-toggle");
    if (landingAudioToggle) {
      landingAudioToggle.addEventListener("click", () => {
        if (!window.ambientAudio) return;
        const isPlaying = window.ambientAudio.toggle();
        const lbl = document.getElementById("landing-audio-label");
        if (lbl) lbl.textContent = isPlaying ? "Soundtrack: Active" : "Soundtrack: Muted";
        const musicStatus = document.getElementById("music-status-text");
        if (musicStatus) musicStatus.textContent = isPlaying ? "Audio: On" : "Audio: Mute";
      });
    }

    // Quick Inputs on Landing (Real-time reactivity)
    const inRec = document.getElementById("landing-input-recipient");
    if (inRec) {
      inRec.addEventListener("input", (e) => {
        state.recipient = e.target.value || "Birthday Star";
        saveCustomizations(state.recipient, state.sender, state.age, state.wishText);
      });
    }
    const inAge = document.getElementById("landing-input-age");
    if (inAge) {
      inAge.addEventListener("input", (e) => {
        state.age = e.target.value;
        saveCustomizations(state.recipient, state.sender, state.age, state.wishText);
      });
    }
    const inSend = document.getElementById("landing-input-sender");
    if (inSend) {
      inSend.addEventListener("input", (e) => {
        state.sender = e.target.value || "Your Friend";
        saveCustomizations(state.recipient, state.sender, state.age, state.wishText);
      });
    }

    // Custom Photo File Picker
    const filePicker = document.getElementById("landing-file-picker");
    if (filePicker) {
      filePicker.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file && file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = () => {
            const previewImg = document.getElementById("landing-preview-img");
            if (previewImg) previewImg.src = reader.result;
            if (window.portraitEngine) {
              window.portraitEngine.loadPhoto(reader.result);
            }
            showLuxuryToast("✨ Custom portrait photo loaded.");
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // 3D Card Hover Perspective Physics
    const previewCard = document.getElementById("landing-preview-card");
    const heroRight = document.querySelector(".hero-right");
    if (previewCard && heroRight) {
      heroRight.addEventListener("pointermove", (e) => {
        const rect = previewCard.getBoundingClientRect();
        const cardX = rect.left + rect.width / 2;
        const cardY = rect.top + rect.height / 2;
        const dx = (e.clientX - cardX) / (rect.width / 2);
        const dy = (e.clientY - cardY) / (rect.height / 2);
        previewCard.style.transform = `rotateY(${dx * 12}deg) rotateX(${-dy * 12}deg) translateY(-4px)`;
      });
      heroRight.addEventListener("pointerleave", () => {
        previewCard.style.transform = "rotateY(-6deg) rotateX(4deg)";
      });
    }

    // Toolbar Audio Button
    const musicBtn = document.getElementById("btn-music");
    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        if (!window.ambientAudio) return;
        const isPlaying = window.ambientAudio.toggle();
        const musicStatus = document.getElementById("music-status-text");
        if (musicStatus) musicStatus.textContent = isPlaying ? "Audio: On" : "Audio: Mute";
        const landingAudio = document.getElementById("landing-audio-label");
        if (landingAudio) landingAudio.textContent = isPlaying ? "Soundtrack: Active" : "Soundtrack: Muted";
      });
    }

    // Letter Modal
    const letterBtn = document.getElementById("btn-letter");
    const letterModal = document.getElementById("lux-letter-modal");
    const letterClose = document.getElementById("letter-close-btn");
    if (letterBtn) letterBtn.addEventListener("click", () => { letterModal.hidden = false; });
    if (letterClose) letterClose.addEventListener("click", () => { letterModal.hidden = true; });

    // Make a Wish Sparkler Interaction
    const wishBtn = document.getElementById("btn-wish");
    if (wishBtn) {
      wishBtn.addEventListener("click", () => {
        if (window.ambientAudio) window.ambientAudio.playEmberWhoosh();

        // Spawn a burst of golden stardust ripples
        if (window.portraitEngine) {
          const cx = window.innerWidth / 2;
          const cy = window.innerHeight * 0.45;
          window.portraitEngine.ripples.push({
            x: cx,
            y: cy,
            radius: 0,
            maxRadius: Math.max(500, window.innerWidth * 0.5),
            alpha: 1.0,
            speed: 18
          });
        }

        const wishBtnText = document.getElementById("wish-btn-text");
        if (wishBtnText) wishBtnText.textContent = "Wish Made ★";

        showLuxuryToast(`✨ Wish made for ${state.recipient}. May every dream come true.`);
      });
    }

    // Clarity Slider
    const claritySlider = document.getElementById("clarity-slider");
    if (claritySlider) {
      claritySlider.addEventListener("input", (e) => {
        if (window.portraitEngine) {
          window.portraitEngine.setClarity(parseFloat(e.target.value));
        }
      });
    }

    // Theme Switcher
    const themes = ["gold", "rose", "emerald", "sapphire", "obsidian"];
    let themeIndex = 0;
    const themeBtn = document.getElementById("btn-theme");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        themeIndex = (themeIndex + 1) % themes.length;
        const key = themes[themeIndex];
        if (window.portraitEngine) {
          window.portraitEngine.setTheme(key);
        }
        const text = document.getElementById("theme-btn-text");
        if (text) text.textContent = key.toUpperCase();
        if (window.ambientAudio) window.ambientAudio.playRipple();
      });
    }

    // Personalize Modal
    const editBtn = document.getElementById("btn-edit");
    const quickCustomize = document.getElementById("btn-quick-customize");
    const modalEditBtn = document.getElementById("btn-modal-edit");
    const editModal = document.getElementById("lux-edit-modal");
    const editClose = document.getElementById("edit-close-btn");

    function openEdit() {
      document.getElementById("input-rec").value = state.recipient;
      document.getElementById("input-send").value = state.sender;
      document.getElementById("input-age-val").value = state.age;
      document.getElementById("input-msg-val").value = state.wishText;
      editModal.hidden = false;
      letterModal.hidden = true;
    }

    if (editBtn) editBtn.addEventListener("click", openEdit);
    if (quickCustomize) quickCustomize.addEventListener("click", openEdit);
    if (modalEditBtn) modalEditBtn.addEventListener("click", openEdit);
    if (editClose) editClose.addEventListener("click", () => { editModal.hidden = true; });

    // Save Personalization
    const saveEditBtn = document.getElementById("btn-save-edit");
    if (saveEditBtn) {
      saveEditBtn.addEventListener("click", () => {
        const rec = document.getElementById("input-rec").value.trim();
        const send = document.getElementById("input-send").value.trim();
        const age = document.getElementById("input-age-val").value.trim();
        const msg = document.getElementById("input-msg-val").value.trim();
        saveCustomizations(rec, send, age, msg);
        editModal.hidden = true;
        showLuxuryToast("✨ Tribute settings updated.");
      });
    }

    // Shareable Link Generator
    function copyLink() {
      const url = new URL(window.location.href);
      url.searchParams.set("name", state.recipient);
      url.searchParams.set("from", state.sender);
      if (state.age) url.searchParams.set("age", state.age);
      url.searchParams.set("msg", state.wishText);

      navigator.clipboard.writeText(url.toString()).then(() => {
        showLuxuryToast("🔗 Personalized tribute link copied to clipboard!");
      }).catch(() => {
        prompt("Copy this URL to share:", url.toString());
      });
    }

    const copyBtn = document.getElementById("btn-copy-link");
    if (copyBtn) copyBtn.addEventListener("click", copyLink);
    const modalShareBtn = document.getElementById("btn-modal-share");
    if (modalShareBtn) modalShareBtn.addEventListener("click", copyLink);

    // Export 4K Artwork Poster
    const exportBtn = document.getElementById("btn-export");
    if (exportBtn) exportBtn.addEventListener("click", exportPoster);
  }

  function showLuxuryToast(msg) {
    let toast = document.getElementById("lux-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "lux-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("visible");
    setTimeout(() => {
      toast.classList.remove("visible");
    }, 4000);
  }

  // High-Resolution Editorial Poster Export
  function exportPoster() {
    const portraitCanvas = document.getElementById("portrait");
    if (!portraitCanvas) return;

    const out = document.createElement("canvas");
    const W = 1600;
    const H = 2200;
    out.width = W;
    out.height = H;
    const ctx = out.getContext("2d");

    // Luxury Obsidian Background with golden gradient border
    ctx.fillStyle = "#09090c";
    ctx.fillRect(0, 0, W, H);

    // Gold frame
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 50, W - 100, H - 100);

    ctx.strokeStyle = "rgba(212, 175, 55, 0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(65, 65, W - 130, H - 130);

    // Draw Portrait Artwork into center frame
    const pw = W - 200;
    const ph = H - 560;
    ctx.drawImage(portraitCanvas, 100, 160, pw, ph);

    // Header Monogram
    ctx.font = "bold 26px 'Cinzel', serif";
    ctx.fillStyle = "#d4af37";
    ctx.textAlign = "center";
    ctx.fillText("★ THE PRIVATE COLLECTION ★", W / 2, 120);

    // Bottom Editorial Typography
    ctx.font = "bold 64px 'Cinzel', serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(state.recipient.toUpperCase(), W / 2, H - 240);

    ctx.font = "italic 28px 'Playfair Display', serif";
    ctx.fillStyle = "#a3882a";
    ctx.fillText(`"A living, luminous tribute" • Curated with love by ${state.sender}`, W / 2, H - 170);

    ctx.font = "18px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#555566";
    ctx.fillText("EDITION MMXXVI • ARTWORK PROTECTED", W / 2, H - 110);

    // Download file
    const link = document.createElement("a");
    link.download = `Tribute-${state.recipient.replace(/\s+/g, "_")}-2026.png`;
    link.href = out.toDataURL("image/png");
    link.click();

    showLuxuryToast("📸 4K Editorial Artwork exported successfully.");
  }

  function init() {
    loadCustomizations();
    createUI();

    // Sync preview image on landing screen
    const src = window.PORTRAIT_SRC || "demo-portrait.jpeg";
    const previewImg = document.getElementById("landing-preview-img");
    if (previewImg && window.PORTRAIT_SRC) {
      previewImg.src = window.PORTRAIT_SRC;
    }

    // Load photo into engine
    if (window.portraitEngine) {
      window.portraitEngine.resize();
      window.portraitEngine.loadPhoto(src);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
