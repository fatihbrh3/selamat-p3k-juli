(() => {
  'use strict';

  /* =========================================================
   * KONFIGURASI MUDAH (bisa diubah sesuai keinginan)
   * ========================================================= */
  const SONG_PATH = 'assets/audio/lagu.mp3';

  const WISH_MESSAGES = [
    'Semoga langkah Juli setelah P3K selalu terasa ringan dan teduh.',
    'Skripsi lancar, bimbingan nyaman, revisi ramah, dan cepat wisuda!',
    'Terima kasih sudah berjuang hebat menuntaskan mata kuliah wajib P3K.',
    'Semoga mata di balik kacamata teduh itu selalu sehat dan banyak senyum.',
    'Jangan lupa istirahat ya — kamu sudah jauh melampaui banyak hal.',
    'Doa terbaik untuk bab baru yang sedang kamu siapkan.',
    'Setiap bintang ini buat ngingetin kalau aku bangga sekali sama Juli.',
    'Semoga selalu dikelilingi hal-hal baik, hangat, dan menenangkan.'
  ];

  const CHEER_NOTES = [
    {
      tag: 'Pengingat lembut',
      text: 'Tidak apa-apa mulai dari satu kalimat dulu. Yang penting jalan, bukan harus sempurna hari ini.'
    },
    {
      tag: 'Kabar baik',
      text: 'Kamu baru saja menuntaskan mata kuliah wajib P3K sebagai syarat kelulusan — artinya kamu jauh lebih kuat dan mampu dari yang kamu kira.'
    },
    {
      tag: 'Hak istimewa',
      text: 'Istirahat juga bagian dari progres skripsi. Tutup laptopnya kalau kepala sudah terasa penuh ya.'
    },
    {
      tag: 'Janji kecil',
      text: 'Kapan pun revisi terasa bikin pusing, ada aku yang siap dengerin ceritamu tanpa menghakimi.'
    },
    {
      tag: 'Jeda teduh',
      text: 'Lepas kacamata sebentar, pejamkan mata 2 menit, tarik napas dalam — dunia tetap menunggu kamu kok.'
    },
    {
      tag: 'Voucher spesial',
      text: 'Klaim: satu sesi ngopi atau jajan enak bareng aku setiap selesai satu target kecil skripsi!'
    },
    {
      tag: 'Doa kecil',
      text: 'Semoga dosen pembimbing selalu ramah, referensi cepat ketemu, dan hati tetap tenang sampai sidang.'
    },
    {
      tag: 'Selalu bangga',
      text: 'Apapun kecepatannya, pelan atau cepat, aku akan selalu duduk di barisan paling depan mendukung Juli.'
    }
  ];

  /* =========================================================
   * 1. SPARKLE OVERLAY (percikan halus saat klik/centang)
   * ========================================================= */
  const sparkleCanvas = document.getElementById('sparkle-overlay');
  const sCtx = sparkleCanvas ? sparkleCanvas.getContext('2d') : null;
  let sparkles = [];
  let sparkleRaf = null;

  function resizeSparkleCanvas() {
    if (!sparkleCanvas || !sCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sparkleCanvas.width = window.innerWidth * dpr;
    sparkleCanvas.height = window.innerHeight * dpr;
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnSparkles(x, y, count = 12) {
    if (!sCtx) return;
    const palette = ['#7FB0CE', '#A9CBE2', '#DFBA78', '#F6EBD5', '#4B7DA1'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 1.4 + Math.random() * 2.8;
      sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: 2.5 + Math.random() * 3,
        alpha: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0.7 + Math.random() * 0.45
      });
    }
    if (!sparkleRaf) {
      animateSparkles();
    }
  }

  function animateSparkles() {
    if (!sCtx || !sparkleCanvas) return;
    sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    sparkles = sparkles.filter((p) => p.alpha > 0.02);
    for (const p of sparkles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.vx *= 0.985;
      p.alpha -= 0.02 / p.life;

      sCtx.save();
      sCtx.globalAlpha = Math.max(p.alpha, 0);
      sCtx.fillStyle = p.color;
      sCtx.translate(p.x, p.y);
      sCtx.rotate(p.alpha * 3);
      // Bentuk bintang 4 sudut mini
      const r = p.size;
      sCtx.beginPath();
      sCtx.moveTo(0, -r);
      sCtx.quadraticCurveTo(0, 0, r, 0);
      sCtx.quadraticCurveTo(0, 0, 0, r);
      sCtx.quadraticCurveTo(0, 0, -r, 0);
      sCtx.quadraticCurveTo(0, 0, 0, -r);
      sCtx.fill();
      sCtx.restore();
    }

    if (sparkles.length > 0) {
      sparkleRaf = requestAnimationFrame(animateSparkles);
    } else {
      sparkleRaf = null;
      sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  resizeSparkleCanvas();
  window.addEventListener('resize', resizeSparkleCanvas);

  /* =========================================================
   * 2. PEMUTAR MUSIK LATAR (dengan fallback aman bila mp3 belum ada)
   * ========================================================= */
  const musicPlayer = document.getElementById('music-player');
  const bgAudio = document.getElementById('bg-audio');
  const musicToggle = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');
  const musicHint = document.getElementById('music-hint');

  let audioMissing = false;
  let hintTimer = null;

  if (bgAudio) {
    const sourceEl = bgAudio.querySelector('source');
    if (sourceEl) {
      sourceEl.src = SONG_PATH;
      bgAudio.load();
    }
    bgAudio.addEventListener('error', () => {
      audioMissing = true;
    });
    if (sourceEl) {
      sourceEl.addEventListener('error', () => {
        audioMissing = true;
      });
    }
  }

  function showMusicHint(text, duration = 4500) {
    if (!musicHint) return;
    musicHint.textContent = text;
    musicHint.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      musicHint.hidden = true;
    }, duration);
  }

  function updateMusicUI(isPlaying) {
    if (!musicPlayer || !musicToggle || !musicLabel) return;
    musicPlayer.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicLabel.textContent = isPlaying ? 'Jeda Musik' : 'Putar Musik';
  }

  async function tryPlayAudio(silentIfMissing = false) {
    if (!bgAudio) return false;
    if (audioMissing) {
      updateMusicUI(false);
      if (!silentIfMissing) {
        showMusicHint('Belum ada file lagu.mp3 di folder assets/audio/. Lihat panduan untuk menambahkannya.');
      }
      return false;
    }

    try {
      await bgAudio.play();
      updateMusicUI(true);
      return true;
    } catch {
      updateMusicUI(false);
      // Cek apakah error karena file tidak ditemukan atau autoplay diblokir
      if (!silentIfMissing) {
        const noValidSource = bgAudio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || bgAudio.error;
        if (noValidSource) {
          audioMissing = true;
          showMusicHint('Belum ada file lagu.mp3 di folder assets/audio/. Lihat panduan untuk menambahkannya.');
        } else {
          showMusicHint('Ketuk tombol musik sekali lagi untuk memutar lagu.', 3200);
        }
      }
      return false;
    }
  }

  if (musicToggle && bgAudio) {
    musicToggle.addEventListener('click', () => {
      if (bgAudio.paused) {
        tryPlayAudio(false);
      } else {
        bgAudio.pause();
        updateMusicUI(false);
      }
    });
  }

  /* =========================================================
   * 3. AMPLOP PEMBUKA
   * ========================================================= */
  const openingCover = document.getElementById('opening-cover');
  const openLetterBtn = document.getElementById('open-letter-btn');

  if (openingCover) {
    document.body.classList.add('cover-open');

    const dismissCover = () => {
      openingCover.classList.add('is-hidden');
      document.body.classList.remove('cover-open');
      setTimeout(() => {
        openingCover.style.display = 'none';
      }, 700);

      tryPlayAudio(true);
    };

    if (openLetterBtn) {
      openLetterBtn.addEventListener('click', () => {
        const rect = openLetterBtn.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
        dismissCover();
      });
    }
  }

  /* =========================================================
   * 4. REVEAL SAAT SCROLL
   * ========================================================= */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* =========================================================
   * 5. CATATAN P.S. TERLIPAT
   * ========================================================= */
  const psToggle = document.getElementById('ps-toggle');
  const psNote = document.getElementById('ps-note');
  if (psToggle && psNote) {
    psToggle.addEventListener('click', () => {
      const expanded = psToggle.getAttribute('aria-expanded') === 'true';
      psToggle.setAttribute('aria-expanded', String(!expanded));
      psNote.hidden = expanded;
    });
  }

  /* =========================================================
   * 6. GALERI POLAROID + FALLBACK PLACEHOLDER + LIGHTBOX
   * ========================================================= */
  const polaroids = Array.from(document.querySelectorAll('.polaroid'));
  const lightbox = document.getElementById('lightbox');
  const lightboxMedia = document.getElementById('lightbox-media');
  const lightboxTag = document.getElementById('lightbox-tag');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activePhotoIndex = 0;

  // Deteksi foto yang belum ditambahkan agar langsung menampilkan placeholder SVG yang rapi
  polaroids.forEach((card) => {
    const frame = card.querySelector('.polaroid-frame');
    const img = card.querySelector('img');
    if (!frame || !img) return;

    const markMissing = () => frame.classList.add('is-missing');
    const markLoaded = () => frame.classList.remove('is-missing');

    img.addEventListener('error', markMissing);
    img.addEventListener('load', markLoaded);

    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    }
  });

  function renderLightbox(index) {
    if (!lightbox || !lightboxMedia || !lightboxTag || !lightboxCaption) return;
    activePhotoIndex = (index + polaroids.length) % polaroids.length;
    const card = polaroids[activePhotoIndex];
    const frame = card.querySelector('.polaroid-frame');
    const img = card.querySelector('img');
    const placeholderSvg = card.querySelector('.photo-placeholder svg');

    lightboxMedia.innerHTML = '';
    if (frame && !frame.classList.contains('is-missing') && img) {
      const cloneImg = document.createElement('img');
      cloneImg.src = img.currentSrc || img.src;
      cloneImg.alt = img.alt;
      lightboxMedia.appendChild(cloneImg);
    } else if (placeholderSvg) {
      lightboxMedia.appendChild(placeholderSvg.cloneNode(true));
    }

    lightboxTag.textContent = card.dataset.tag || '';
    lightboxCaption.textContent = card.dataset.caption || '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  polaroids.forEach((card, index) => {
    card.addEventListener('click', () => openLightbox(index));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => renderLightbox(activePhotoIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => renderLightbox(activePhotoIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(activePhotoIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(activePhotoIndex + 1);
  });

  /* =========================================================
   * 7. KANVAS LANGIT BINTANG JATUH INTERAKTIF
   * ========================================================= */
  const skyStage = document.getElementById('sky-stage');
  const skyCanvas = document.getElementById('shooting-star-canvas');
  const ctx = skyCanvas ? skyCanvas.getContext('2d') : null;
  const btnSingleStar = document.getElementById('btn-single-star');
  const btnMeteorShower = document.getElementById('btn-meteor-shower');
  const starCountNum = document.getElementById('star-count-num');
  const wishToast = document.getElementById('wish-toast');
  const wishText = document.getElementById('wish-text');
  const heroMeteorBtn = document.getElementById('hero-meteor-btn');
  const footerMeteorLink = document.getElementById('footer-meteor-link');

  let skyW = 0;
  let skyH = 0;
  let bgStars = [];
  let shootingStars = [];
  let bursts = [];
  let totalStarsSent = 0;
  let wishIndex = 0;
  let lastWishUpdate = 0;
  let ambientTimer = null;

  function initBgStars() {
    const count = Math.min(180, Math.max(70, Math.floor((skyW * skyH) / 6800)));
    bgStars = Array.from({ length: count }, () => ({
      x: Math.random() * skyW,
      y: Math.random() * (skyH * 0.86),
      r: 0.6 + Math.random() * 1.75,
      baseAlpha: 0.28 + Math.random() * 0.68,
      twinkleSpeed: 0.008 + Math.random() * 0.022,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.78 ? '#F8E7C2' : Math.random() > 0.5 ? '#D8EEFB' : '#FFFFFF'
    }));
  }

  function resizeSkyCanvas() {
    if (!skyStage || !skyCanvas || !ctx) return;
    const rect = skyStage.getBoundingClientRect();
    skyW = Math.max(rect.width, 300);
    skyH = Math.max(rect.height, 420);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyCanvas.width = skyW * dpr;
    skyCanvas.height = skyH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initBgStars();
  }

  function updateWishUI(force = false) {
    const now = Date.now();
    if (!force && now - lastWishUpdate < 900) return;
    lastWishUpdate = now;

    if (wishText && wishToast) {
      wishText.textContent = WISH_MESSAGES[wishIndex % WISH_MESSAGES.length];
      wishIndex += 1;
      wishToast.classList.remove('is-pop');
      void wishToast.offsetWidth;
      wishToast.classList.add('is-pop');
    }
  }

  function addStarCount() {
    totalStarsSent += 1;
    if (starCountNum) {
      starCountNum.textContent = String(totalStarsSent);
    }
  }

  function createBurst(x, y, color = '#F6EBD5') {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 2;
      bursts.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        alpha: 0.95,
        r: 1 + Math.random() * 2,
        color
      });
    }
  }

  function launchShootingStar({ targetX = null, targetY = null, countWish = true, isAmbient = false } = {}) {
    if (!skyW || !skyH) return;

    const fromRight = Math.random() > 0.25;
    const angle = fromRight
      ? (Math.PI * 0.62) + Math.random() * 0.28 // jatuh ke kiri-bawah
      : (Math.PI * 0.14) + Math.random() * 0.22; // jatuh ke kanan-bawah

    const speed = isAmbient ? 6.5 + Math.random() * 3 : 8.5 + Math.random() * 5.5;
    const length = isAmbient ? 95 + Math.random() * 55 : 115 + Math.random() * 90;

    let startX;
    let startY;
    if (targetX !== null && targetY !== null) {
      // Pastikan lintasan melewati tepat di area yang diketuk pengguna
      const backDist = 90 + Math.random() * 80;
      startX = targetX - Math.cos(angle) * backDist;
      startY = targetY - Math.sin(angle) * backDist;
      createBurst(targetX, targetY, '#EBF6FD');
    } else {
      startX = fromRight ? skyW * (0.25 + Math.random() * 0.85) : skyW * (Math.random() * 0.55);
      startY = skyH * (0.04 + Math.random() * 0.34);
    }

    const colorOptions = [
      { head: '#FFFDF6', tail: 'rgba(182, 222, 246, 0.92)' },
      { head: '#FFFFFF', tail: 'rgba(223, 186, 120, 0.88)' },
      { head: '#F4FAFF', tail: 'rgba(143, 198, 232, 0.95)' }
    ];
    const palette = colorOptions[Math.floor(Math.random() * colorOptions.length)];

    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length,
      alpha: 1,
      decay: isAmbient ? 0.012 : 0.0085 + Math.random() * 0.006,
      width: isAmbient ? 1.8 : 2.1 + Math.random() * 1.4,
      head: palette.head,
      tail: palette.tail
    });

    if (countWish) {
      addStarCount();
      updateWishUI(false);
    }
  }

  function triggerMeteorShower(amount = 16) {
    updateWishUI(true);
    for (let i = 0; i < amount; i++) {
      setTimeout(() => {
        launchShootingStar({ countWish: true, isAmbient: false });
      }, i * 115 + Math.random() * 90);
    }
  }

  function drawSkyFrame(time) {
    if (!ctx) return;

    // Latar belakang gradien biru laut malam yang lembut
    const bgGrad = ctx.createLinearGradient(0, 0, 0, skyH);
    bgGrad.addColorStop(0, '#0B1D30');
    bgGrad.addColorStop(0.55, '#15324E');
    bgGrad.addColorStop(0.84, '#244C6E');
    bgGrad.addColorStop(1, '#316085');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, skyW, skyH);

    // Nebula lembut biru pastel di tengah langit
    const nebula = ctx.createRadialGradient(
      skyW * 0.5,
      skyH * 0.42,
      20,
      skyW * 0.5,
      skyH * 0.42,
      Math.max(skyW, skyH) * 0.48
    );
    nebula.addColorStop(0, 'rgba(130, 182, 218, 0.16)');
    nebula.addColorStop(0.55, 'rgba(92, 146, 186, 0.06)');
    nebula.addColorStop(1, 'rgba(11, 29, 48, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, skyW, skyH);

    // Bulan sabit halus di sudut kanan atas langit
    const moonX = skyW * 0.84;
    const moonY = skyH * 0.2;
    const moonR = Math.max(20, Math.min(34, skyW * 0.032));
    const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 3.4);
    moonGlow.addColorStop(0, 'rgba(248, 236, 206, 0.3)');
    moonGlow.addColorStop(1, 'rgba(248, 236, 206, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fillStyle = '#F9F0D8';
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(moonX - moonR * 0.34, moonY - moonR * 0.16, moonR * 0.9, 0, Math.PI * 2);
    ctx.fillStyle = '#112941';
    ctx.fill();
    ctx.restore();

    // Bintang latar berkelap-kelip
    for (const st of bgStars) {
      const alpha = st.baseAlpha * (0.58 + 0.42 * Math.sin(time * 0.0016 * (st.twinkleSpeed * 120) + st.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = st.tint;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Garis kilau laut halus di bawah
    const horizonY = skyH * 0.87;
    ctx.strokeStyle = 'rgba(216, 238, 251, 0.14)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const ry = horizonY + i * 11;
      const waveLen = 70 + i * 24;
      const shift = Math.sin(time * 0.0009 + i * 1.4) * 16;
      const rx = skyW * 0.82 - waveLen * 0.5 + shift;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + waveLen, ry);
      ctx.stroke();
    }

    // Bintang jatuh
    shootingStars = shootingStars.filter((s) => s.alpha > 0.02);
    for (const s of shootingStars) {
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= s.decay;

      const mag = Math.hypot(s.vx, s.vy) || 1;
      const tailX = s.x - (s.vx / mag) * s.length;
      const tailY = s.y - (s.vy / mag) * s.length;

      const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      grad.addColorStop(0, s.head);
      grad.addColorStop(0.28, s.tail);
      grad.addColorStop(1, 'rgba(182, 222, 246, 0)');

      ctx.save();
      ctx.globalAlpha = Math.max(s.alpha, 0);
      ctx.strokeStyle = grad;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      // Kepala bintang bersinar
      ctx.shadowColor = '#D8EEFB';
      ctx.shadowBlur = 14;
      ctx.fillStyle = s.head;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.width * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Percikan bintang saat disentuh
    bursts = bursts.filter((b) => b.alpha > 0.03);
    for (const b of bursts) {
      b.x += b.vx;
      b.y += b.vy;
      b.alpha -= 0.028;
      ctx.save();
      ctx.globalAlpha = Math.max(b.alpha, 0);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(drawSkyFrame);
  }

  if (skyStage && skyCanvas && ctx) {
    resizeSkyCanvas();
    window.addEventListener('resize', resizeSkyCanvas);
    requestAnimationFrame(drawSkyFrame);

    // Bintang jatuh lembut otomatis sesekali agar langit selalu hidup
    ambientTimer = setInterval(() => {
      if (!document.hidden && shootingStars.length < 4) {
        launchShootingStar({ countWish: false, isAmbient: true });
      }
    }, 3600);

    // Ketuk / klik di mana saja pada langit untuk membuat bintang jatuh
    skyStage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.target.closest('.sky-controls')) return;
      const rect = skyCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      launchShootingStar({ targetX: x, targetY: y, countWish: true });
    });

    if (btnSingleStar) {
      btnSingleStar.addEventListener('click', (e) => {
        e.stopPropagation();
        launchShootingStar({ countWish: true });
      });
    }

    if (btnMeteorShower) {
      btnMeteorShower.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerMeteorShower(16);
      });
    }

    const scrollAndShower = () => {
      skyStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => triggerMeteorShower(14), 520);
    };

    if (heroMeteorBtn) {
      heroMeteorBtn.addEventListener('click', scrollAndShower);
    }

    if (footerMeteorLink) {
      footerMeteorLink.addEventListener('click', (e) => {
        e.preventDefault();
        scrollAndShower();
      });
    }

    // Bersihkan interval jika halaman ditutup
    window.addEventListener('beforeunload', () => clearInterval(ambientTimer));
  }

  /* =========================================================
   * 8. KARTU PENYEMANGAT SKRIPSI & CHECKLIST
   * ========================================================= */
  const cheerDisplay = document.getElementById('cheer-display');
  const cheerTag = document.getElementById('cheer-tag');
  const cheerMessage = document.getElementById('cheer-message');
  const cheerIndexEl = document.getElementById('cheer-index');
  const btnNextCheer = document.getElementById('btn-next-cheer');

  let currentCheer = 0;

  if (btnNextCheer && cheerDisplay && cheerTag && cheerMessage && cheerIndexEl) {
    btnNextCheer.addEventListener('click', () => {
      currentCheer = (currentCheer + 1) % CHEER_NOTES.length;
      cheerDisplay.classList.add('is-swapping');

      const rect = btnNextCheer.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top, 8);

      setTimeout(() => {
        const note = CHEER_NOTES[currentCheer];
        cheerTag.textContent = note.tag;
        cheerMessage.textContent = note.text;
        cheerIndexEl.textContent = `${currentCheer + 1} / ${CHEER_NOTES.length}`;
        cheerDisplay.classList.remove('is-swapping');
      }, 210);
    });
  }

  const checkboxes = Array.from(document.querySelectorAll('.cheer-check'));
  const progressEl = document.getElementById('checklist-progress');
  const checklistNote = document.getElementById('checklist-note');

  function updateChecklist(targetInput = null) {
    const done = checkboxes.filter((cb) => cb.checked).length;
    if (progressEl) {
      progressEl.textContent = `${done}/${checkboxes.length} selesai`;
    }
    if (checklistNote) {
      if (done === 0) {
        checklistNote.textContent = 'Ketuk kotaknya kalau sudah setuju ya, Juli.';
      } else if (done < checkboxes.length) {
        checklistNote.textContent = 'Bagus sekali! Sedikit lagi semuanya tercentang.';
      } else {
        checklistNote.textContent = 'Yeay, deal semua! Semangat menuju skripsi ya, Juli!';
      }
    }

    if (targetInput && targetInput.checked) {
      const label = targetInput.closest('label');
      if (label) {
        const rect = label.getBoundingClientRect();
        spawnSparkles(rect.left + 28, rect.top + rect.height / 2, 10);
      }
    }
  }

  checkboxes.forEach((cb) => {
    cb.addEventListener('change', () => updateChecklist(cb));
  });

  /* =========================================================
   * 9. BISIKAN KATA LEMBUT DI LATAR BELAKANG (selain langit bintang jatuh)
   * ========================================================= */
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHISPER_PHRASES = [
    'teduh',
    'kacamata teduh',
    'bangga sama Juli',
    '3 hari di Bandung',
    'Laud & Juli',
    'pelan-pelan ya',
    'semangat skripsi',
    'terima kasih',
    'istirahat cukup',
    'biru laut',
    'selalu ada',
    'langkah baru',
    'tetap tenang',
    'sehat selalu',
    'matkul P3K selesai',
    'momen manis'
  ];

  const whisperSectionConfigs = [
    { selector: '.hero', max: 2, interval: 2900 },
    { selector: '.journey-section', max: 2, interval: 3300 },
    { selector: '.letter-section', max: 2, interval: 3200 },
    { selector: '.gallery-section', max: 2, interval: 3100 },
    { selector: '.skripsi-section', max: 2, interval: 3400 }
  ];

  function createWhisperLayer(section) {
    const layer = document.createElement('div');
    layer.className = 'ambient-whispers';
    layer.setAttribute('aria-hidden', 'true');
    section.insertBefore(layer, section.firstChild);
    return layer;
  }

  function spawnWhisper(layer) {
    const isMobile = window.innerWidth <= 600;
    const phrase = WHISPER_PHRASES[Math.floor(Math.random() * WHISPER_PHRASES.length)];
    const el = document.createElement('span');
    const styleClasses = ['whisper-word'];
    if (Math.random() > 0.62) styleClasses.push('is-serif');
    if (Math.random() > 0.5) styleClasses.push('is-ocean-soft');
    el.className = styleClasses.join(' ');
    el.textContent = phrase;

    // Pilih area pinggir / atas-bawah yang lebih lapang supaya tidak mengganggu teks utama
    const sideChoice = Math.random();
    let leftPct;
    let topPct;
    if (isMobile) {
      leftPct = sideChoice > 0.5 ? 12 + Math.random() * 24 : 64 + Math.random() * 24;
      topPct = 10 + Math.random() * 78;
    } else if (sideChoice < 0.42) {
      leftPct = 5 + Math.random() * 14;
      topPct = 14 + Math.random() * 72;
    } else if (sideChoice < 0.84) {
      leftPct = 81 + Math.random() * 14;
      topPct = 14 + Math.random() * 72;
    } else {
      leftPct = 28 + Math.random() * 44;
      topPct = Math.random() > 0.5 ? 7 + Math.random() * 10 : 84 + Math.random() * 9;
    }

    const sizeRem = isMobile ? 1.05 + Math.random() * 0.25 : 1.2 + Math.random() * 0.58;
    const duration = 6.4 + Math.random() * 2.8;
    const rot = (Math.random() - 0.5) * 8;
    const peakOpacity = isMobile ? 0.30 + Math.random() * 0.10 : 0.42 + Math.random() * 0.14;

    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;
    el.style.fontSize = `${sizeRem.toFixed(2)}rem`;
    el.style.setProperty('--dur', `${duration.toFixed(2)}s`);
    el.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
    el.style.setProperty('--peak', peakOpacity.toFixed(2));

    layer.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, duration * 1000 + 200);
  }

  if (!prefersReducedMotion) {
    const whisperTimers = [];
    whisperSectionConfigs.forEach(({ selector, max, interval }, idx) => {
      const section = document.querySelector(selector);
      if (!section) return;
      const layer = createWhisperLayer(section);

      // Munculkan 1 kata pertama dengan jeda halus
      setTimeout(() => {
        if (!document.hidden) spawnWhisper(layer);
      }, 650 + idx * 450);

      const timer = setInterval(() => {
        if (document.hidden) return;
        const limit = window.innerWidth <= 600 ? 1 : max;
        if (layer.children.length < limit) {
          spawnWhisper(layer);
        }
      }, interval);

      whisperTimers.push(timer);
    });

    window.addEventListener('beforeunload', () => {
      whisperTimers.forEach((t) => clearInterval(t));
    });
  }
})();
