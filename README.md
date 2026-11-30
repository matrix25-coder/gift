# 🗝️ The Secret Vault — A Birthday Puzzle Quest for Her ✨

A romantic, interactive surprise puzzle game crafted for her birthday.
She solves 3 celestial puzzle keys to crack the vault and reveal her heartfelt birthday surprise!

**Mobile-First Optimized**: Designed specifically for iPhone & Android touchscreens with zero lag, fluid responsive layouts, thumb-friendly touch targets, and a silky smooth **60–120 FPS hardware particle engine**.

---

## 📱 Mobile-First Features & Performance Optimizations

1. **Zero Particle Lag / 60–120 FPS Burst Engine**:
   - Replaced heavy per-frame text/emoji font rasterization with GPU-hardware 2D geometric ribbons & stardust sparkles.
   - Realistic 3D paper flutter using sinusoidal wobble physics (`Math.cos(p.wobble)`).
   - Instantaneous, butter-smooth burst upon vault unlock and candle blowing with zero stutter on mobile chips.
2. **Thumb-Friendly Touch Ergonomics**:
   - `touch-action: manipulation` eliminates 300ms tap delays and prevents accidental double-tap zoom.
   - Big, finger-friendly touch targets for safe dials (40px+ buttons), constellation stars, and puzzle tiles.
3. **Fluid Responsive 3x3 Photo Puzzle**:
   - Auto-scales using `aspect-ratio: 1 / 1` and `1fr` CSS grid units to fit any mobile screen width (320px to 430px+) without clipping.
4. **iOS Safari Form Zoom Fix**:
   - Explicit 16px input font sizing prevents iOS from annoying auto-zoom when editing her name or love letter.

---

## 🎮 The 3 Puzzle Keys

### ✦ Key I: The Constellation of Her
- She connects 6 glowing celestial stars (*Her Smile*, *Her Eyes*, *Her Kindness*, *Her Laughter*, *Her Magic*, *Birthday Star*).
- As each star connects, a crystal chime rings out, drawing a radiant glowing heart constellation.

### 🧩 Key II: The Memory Fragment Puzzle
- An interactive 3x3 photo tile puzzle using her picture!
- She taps any two tiles to swap them into order.
- Includes a discreet **"✨ Auto-Align Hint"** button so she can instantly assemble it if she wants a quick bypass.
- When completed, her photo locks into place with a golden shockwave.

### 🔐 Key III: The Heart Cipher Safe
- A sleek luxury safe with 4 rotary dials (0–9) and mechanical click sounds.
- She enters the 4-digit code (default `2026` or customized to her birth year or a special anniversary).
- Displays a sweet clue card to guide her.

---

## 🎁 The Grand Finale Surprise (Vault Unlocked!)

When all 3 keys are acquired, the vault doors slide open with celebration fireworks & confetti:
1. **The Royal Wax-Sealed Birthday Letter**:
   - An embossed wax seal that she taps to break open.
   - Reveals an intimate, heartfelt birthday letter written in romantic handwritten script.
2. **Interactive 3D Birthday Cake**:
   - 4 flickering candle flames that she can blow out or click to make a wish.
   - Flames turn to smoke puffs with a *"Wish Granted!"* blessing.
3. **Keepsake Polaroid Card**:
   - A framed retro Polaroid photo of her with custom birthday caption.
   - Includes a **"📸 Download Keepsake Card"** button to save to her phone or camera roll.

---

## ⚙️ How to Personalize for Her (In 30 Seconds)

1. Open **`index.html`** in your mobile browser or desktop browser.
2. Tap the **`⚙️ Personalize`** button in the top right corner:
   - **Her Name** (e.g., *Aarzoo*, *Sophia*, *Maya*)
   - **Your Name / From**
   - **Her Photo** (upload any favorite photo of her)
   - **Secret 4-Digit Passcode** (e.g., *2026*, her birthdate)
   - **Clue / Hint**
   - **Your Birthday Love Letter**
3. Tap **"🔗 Copy Secret Link for Her"**:
   - Generates a custom URL (`index.html?her=...&from=...&code=...`) with all your personal settings pre-filled!
   - Send her the link and let her solve the mystery on her phone!
