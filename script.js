(() => {
  const coverView = document.getElementById("cover-view");
  const bookView = document.getElementById("book-view");
  const openCardBtn = document.getElementById("open-card-btn");
  const clickMeHint = document.getElementById("click-me-hint");
  const backToCoverBtn = document.getElementById("back-to-cover-btn");

  const cameraBtn = document.getElementById("camera-btn");
  const cameraFlash = document.getElementById("camera-flash");

  const cassetteBtn = document.getElementById("cassette-btn");
  const cassettePromptText = document.getElementById("cassette-prompt-text");
  const miniMusicPill = document.getElementById("mini-music-pill");
  const miniMusicLabel = document.getElementById("mini-music-label");
  const birthdayAudio = document.getElementById("birthday-audio");

  const confettiLayer = document.getElementById("confetti-layer");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");

  /* =========================================================
     AUDIO: SHUTTER CLICK, OPEN CHIME & UPLOADED SONG PLAYER
     ========================================================= */
  let audioCtx = null;
  let isPlaying = false;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playShutterSound() {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.06;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2100, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  function playChimeOpen() {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.07;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  function syncPlayingUI(playing) {
    isPlaying = playing;
    cassetteBtn.classList.toggle("is-playing", playing);
    cassetteBtn.setAttribute("aria-pressed", String(playing));
    miniMusicPill.classList.toggle("is-playing", playing);

    if (playing) {
      cassettePromptText.textContent = "playing... ♪";
      miniMusicLabel.textContent = "Pause Song";
    } else {
      cassettePromptText.textContent = "click me!";
      miniMusicLabel.textContent = "Play Song";
    }
  }

  function setPlayingState(playing) {
    if (!birthdayAudio) return;

    if (playing) {
      const playPromise = birthdayAudio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => syncPlayingUI(true))
          .catch(() => syncPlayingUI(false));
      } else {
        syncPlayingUI(true);
      }
    } else {
      birthdayAudio.pause();
      syncPlayingUI(false);
    }
  }

  function toggleMusic() {
    setPlayingState(!isPlaying);
  }

  if (birthdayAudio) {
    birthdayAudio.addEventListener("ended", () => syncPlayingUI(false));
  }

  cassetteBtn.addEventListener("click", toggleMusic);
  miniMusicPill.addEventListener("click", toggleMusic);

  /* =========================================================
     CELEBRATION PARTICLES & ENVELOPE -> BOOK TRANSITION
     ========================================================= */
  function spawnBurst(originEl) {
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const symbols = ["❤️", "💛", "✨", "💙", "🌼"];

    for (let i = 0; i < 16; i++) {
      const p = document.createElement("span");
      p.className = "burst-particle";
      p.textContent = symbols[i % symbols.length];

      const angle = (Math.PI * 2 * i) / 16 + (Math.random() * 0.35 - 0.17);
      const dist = 80 + Math.random() * 140;
      const dx = `${Math.cos(angle) * dist}px`;
      const dy = `${Math.sin(angle) * dist - 30}px`;
      const rot = `${Math.round(Math.random() * 180 - 90)}deg`;

      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.setProperty("--dx", dx);
      p.style.setProperty("--dy", dy);
      p.style.setProperty("--rot", rot);

      confettiLayer.appendChild(p);
      window.setTimeout(() => p.remove(), 1550);
    }
  }

  function openBook() {
    playChimeOpen();
    spawnBurst(openCardBtn);

    coverView.style.opacity = "0";
    coverView.style.transform = "scale(0.97)";

    window.setTimeout(() => {
      coverView.hidden = true;
      bookView.hidden = false;
      bookView.style.opacity = "0";
      window.scrollTo({ top: 0, behavior: "instant" });

      requestAnimationFrame(() => {
        bookView.style.opacity = "1";
      });
    }, 320);
  }

  function backToCover() {
    bookView.style.opacity = "0";
    window.setTimeout(() => {
      bookView.hidden = true;
      coverView.hidden = false;
      coverView.style.opacity = "0";
      coverView.style.transform = "scale(0.98)";

      requestAnimationFrame(() => {
        coverView.style.opacity = "1";
        coverView.style.transform = "scale(1)";
      });
    }, 240);
  }

  openCardBtn.addEventListener("click", openBook);
  clickMeHint.addEventListener("click", openBook);
  backToCoverBtn.addEventListener("click", backToCover);

  /* =========================================================
     CAMERA EASTER EGG
     ========================================================= */
  cameraBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    playShutterSound();
    cameraFlash.classList.remove("flash-active");
    void cameraFlash.offsetWidth;
    cameraFlash.classList.add("flash-active");
  });

  /* =========================================================
     POLAROID LIGHTBOX
     ========================================================= */
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Memory photo";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".photo-clickable").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(el.dataset.photo, el.dataset.caption);
    });
  });

  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxClose.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
