/**
 * ============================================================================
 * GUILHERME.DATA&AI — Vadim Carazan-Inspired Interactive Portrait Mosaic & FX
 * ============================================================================
 * 1. 60fps Interactive Chiaroscuro Micro-Tile Portrait Canvas (spring physics,
 *    cursor bloom/repulsion, tap/click shockwave ripple, scroll fly-through)
 * 2. Top Scroll Progress Neon Beam
 * 3. Desktop Editorial Spotlight Cursor Aura
 * 4. 3D Tilt + Holographic Mouse-Tracking Sheen on Project & Skill Cards
 * 5. Magnetic Pill Buttons & Staggered Scroll-Reveal Choreography
 */

(function () {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initPortraitMosaicHero() {
    const canvas = document.getElementById('portraitMosaicCanvas');
    const heroSection = document.getElementById('hero');
    const data = window.GUILHERME_PORTRAIT_MOSAIC;
    if (!canvas || !heroSection || !data || !Array.isArray(data.tiles)) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Pointer interaction state
    const pointer = { x: -9999, y: -9999, active: false, down: false };
    const ripples = [];
    let scrollProgress = 0;
    let startTime = performance.now();

    // Build high-performance typed-array particle buffers (60fps for 12,000+ Ultra-HD micro-pixels)
    const isFlatFormat = Array.isArray(data.palette) && data.stride === 5;
    const portraitCount = isFlatFormat ? Math.floor(data.tiles.length / 5) : data.tiles.length;
    const ambientCount = 160;
    const totalCount = portraitCount + ambientCount;

    const palette = isFlatFormat
      ? data.palette.concat(['#fffdf7', '#fbb540', '#f0653b', '#fde68a', '#f59e0b', '#e7e2d5', '#d97706'])
      : [];
    const ambientPaletteOffset = isFlatFormat ? data.palette.length : 0;

    const gxArr = new Float32Array(totalCount);
    const gyArr = new Float32Array(totalCount);
    const sizeArr = new Float32Array(totalCount);
    const alphaArr = new Float32Array(totalCount);
    const bxArr = new Float32Array(totalCount);
    const byArr = new Float32Array(totalCount);
    const xArr = new Float32Array(totalCount);
    const yArr = new Float32Array(totalCount);
    const vxArr = new Float32Array(totalCount);
    const vyArr = new Float32Array(totalCount);
    const initDxArr = new Float32Array(totalCount);
    const initDyArr = new Float32Array(totalCount);
    const phaseArr = new Float32Array(totalCount);
    const twinkleArr = new Float32Array(totalCount);
    const zDepthArr = new Float32Array(totalCount);
    const colorIdxArr = new Uint16Array(totalCount);
    const isAmbientArr = new Uint8Array(totalCount);
    const legacyColors = isFlatFormat ? null : new Array(totalCount);

    for (let i = 0; i < portraitCount; i++) {
      const seed = (i * 2654435761) >>> 0;
      const angle = ((seed % 360) * Math.PI) / 180;
      const spread = 120 + (seed % 300);
      if (isFlatFormat) {
        const o = i * 5;
        gxArr[i] = data.tiles[o];
        gyArr[i] = data.tiles[o + 1];
        sizeArr[i] = data.tiles[o + 2] * 0.01;
        alphaArr[i] = data.tiles[o + 3] * 0.01;
        colorIdxArr[i] = data.tiles[o + 4];
      } else {
        const t = data.tiles[i];
        gxArr[i] = t[0];
        gyArr[i] = t[1];
        sizeArr[i] = t[2];
        alphaArr[i] = t[3];
        legacyColors[i] = t[4];
      }
      initDxArr[i] = Math.cos(angle) * spread;
      initDyArr[i] = Math.sin(angle) * spread;
      phaseArr[i] = (seed % 628) / 100;
      twinkleArr[i] = 0.7 + ((seed % 100) / 100) * 1.6;
      zDepthArr[i] = 0.45 + ((seed % 100) / 100) * 1.15;
      isAmbientArr[i] = 0;
    }

    // Add 160 subtle floating micro-stardust tiles around the portrait edges (KAIRON gold-ember palette)
    const ambientColors = ['#fffdf7', '#fbb540', '#f0653b', '#fde68a', '#f59e0b', '#e7e2d5', '#d97706'];
    for (let j = 0; j < ambientCount; j++) {
      const i = portraitCount + j;
      const a = Math.random() * Math.PI * 2;
      const dist = 0.24 + Math.random() * 0.48;
      gxArr[i] = data.cols * 0.5 + Math.cos(a) * data.cols * dist * 1.35;
      gyArr[i] = data.rows * 0.48 + Math.sin(a) * data.rows * dist * 1.05;
      sizeArr[i] = 0.26 + Math.random() * 0.34;
      alphaArr[i] = 0.14 + Math.random() * 0.36;
      if (isFlatFormat) {
        colorIdxArr[i] = ambientPaletteOffset + (j % ambientColors.length);
      } else {
        legacyColors[i] = ambientColors[j % ambientColors.length];
      }
      initDxArr[i] = (Math.random() - 0.5) * 260;
      initDyArr[i] = (Math.random() - 0.5) * 260;
      phaseArr[i] = Math.random() * Math.PI * 2;
      twinkleArr[i] = 0.5 + Math.random() * 1.8;
      zDepthArr[i] = 0.8 + Math.random() * 1.4;
      isAmbientArr[i] = 1;
    }

    let cellSize = 6;

    function layoutTiles(firstInit) {
      const rect = heroSection.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(460, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Responsive portrait scaling: crisp and dominant on mobile, tablet, laptop, and 4K
      const isMobile = width < 640;
      const portraitHeightTarget = height * (isMobile ? 0.68 : 0.87);
      const portraitWidthTarget = width * (isMobile ? 0.94 : 0.66);
      cellSize = Math.min(portraitHeightTarget / data.rows, portraitWidthTarget / data.cols);

      const gridW = data.cols * cellSize;
      const gridH = data.rows * cellSize;
      const offsetX = (width - gridW) / 2;
      const offsetY = isMobile ? height * 0.11 : Math.max(22, (height - gridH) * 0.32);

      for (let i = 0; i < totalCount; i++) {
        const bx = offsetX + gxArr[i] * cellSize;
        const by = offsetY + gyArr[i] * cellSize;
        bxArr[i] = bx;
        byArr[i] = by;
        if (firstInit) {
          if (prefersReducedMotion) {
            xArr[i] = bx;
            yArr[i] = by;
          } else {
            xArr[i] = bx + initDxArr[i];
            yArr[i] = by + initDyArr[i];
          }
        }
      }
    }

    layoutTiles(true);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => layoutTiles(false), 120);
    });

    function updatePointer(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    }

    heroSection.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY), { passive: true });
    heroSection.addEventListener('mouseleave', () => {
      pointer.active = false;
    });
    heroSection.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      const rect = canvas.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 10,
        maxRadius: Math.min(width, height) * 0.55,
        strength: 1.0
      });
    });

    heroSection.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        const rect = canvas.getBoundingClientRect();
        ripples.push({
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top,
          radius: 8,
          maxRadius: Math.min(width, height) * 0.42,
          strength: 0.85
        });
      }
    }, { passive: true });
    heroSection.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    heroSection.addEventListener('touchend', () => {
      pointer.active = false;
    }, { passive: true });

    window.addEventListener('scroll', () => {
      const h = Math.max(heroSection.offsetHeight, 1);
      scrollProgress = Math.max(0, Math.min(1.4, window.scrollY / h));
    }, { passive: true });

    let heroVisible = true;
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.01 }
      );
      obs.observe(heroSection);
    }

    function animate(now) {
      requestAnimationFrame(animate);
      if (!heroVisible) return;

      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Update expanding ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].radius += 11;
        ripples[r].strength *= 0.945;
        if (ripples[r].radius > ripples[r].maxRadius || ripples[r].strength < 0.03) {
          ripples.splice(r, 1);
        }
      }

      const cx = width * 0.5;
      const cy = height * 0.44;
      const interactRadius = Math.min(width, height) * 0.20;
      const interactRadiusSq = interactRadius * interactRadius;
      const scrollWarp = prefersReducedMotion ? 0 : Math.min(1, scrollProgress);
      const introProgress = prefersReducedMotion ? 1 : Math.min(1, t / 1.35);
      const springK = introProgress < 1 ? 0.095 : 0.12;
      const damping = 0.79;
      const hasPointer = pointer.active && !prefersReducedMotion;
      const rippleCount = ripples.length;
      const scrollFade = 1 - scrollWarp * 0.68;

      let lastColor = '';

      for (let i = 0; i < totalCount; i++) {
        const bx = bxArr[i];
        const by = byArr[i];
        const z = zDepthArr[i];
        const isAmb = isAmbientArr[i] === 1;

        let tx = bx;
        let ty = by;
        if (scrollWarp > 0.005) {
          const factor = 1 + scrollWarp * 0.55 * z;
          tx = cx + (bx - cx) * factor;
          ty = cy + (by - cy) * factor - scrollWarp * 45 * z;
        }

        if (isAmb && !prefersReducedMotion) {
          const ph = phaseArr[i];
          tx += Math.sin(t * 0.65 + ph) * 7;
          ty += Math.cos(t * 0.55 + ph) * 7;
        }

        let px = xArr[i];
        let py = yArr[i];
        let vx = vxArr[i] + (tx - px) * springK;
        let vy = vyArr[i] + (ty - py) * springK;

        let hoverBoost = 0;

        // Cursor radial repulsion + glow bloom
        if (hasPointer) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < interactRadiusSq && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const force = 1 - dist / interactRadius;
            const push = force * force * 8.8;
            vx += (dx / dist) * push;
            vy += (dy / dist) * push;
            hoverBoost = force;
          }
        }

        // Ripple shockwaves
        for (let r = 0; r < rippleCount; r++) {
          const rp = ripples[r];
          const dx = px - rp.x;
          const dy = py - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const ringDelta = Math.abs(dist - rp.radius);
          if (ringDelta < 46) {
            const waveRatio = 1 - ringDelta / 46;
            const wave = waveRatio * rp.strength * 7.2;
            vx += (dx / dist) * wave;
            vy += (dy / dist) * wave;
            const rb = waveRatio * rp.strength;
            if (rb > hoverBoost) hoverBoost = rb;
          }
        }

        vx *= damping;
        vy *= damping;
        px += vx;
        py += vy;
        vxArr[i] = vx;
        vyArr[i] = vy;
        xArr[i] = px;
        yArr[i] = py;

        // Subtle luminous twinkle & scroll fade
        const twinkle = prefersReducedMotion
          ? 0
          : Math.sin(t * twinkleArr[i] + phaseArr[i]) * (isAmb ? 0.15 : 0.055);
        let alpha = (alphaArr[i] + twinkle + hoverBoost * 0.35) * scrollFade;
        if (alpha <= 0.02) continue;
        if (alpha > 1) alpha = 1;

        const scaleBoost = 1 + hoverBoost * 0.38 + scrollWarp * 0.22;
        const tilePx = Math.max(1.15, cellSize * sizeArr[i] * scaleBoost);
        const half = tilePx * 0.5;

        const fillCol = hoverBoost > 0.45
          ? '#fef3c7'
          : (isFlatFormat ? palette[colorIdxArr[i]] : legacyColors[i]);
        if (fillCol !== lastColor) {
          ctx.fillStyle = fillCol;
          lastColor = fillCol;
        }
        ctx.globalAlpha = alpha;
        ctx.fillRect(px - half, py - half, tilePx, tilePx);
      }

      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(animate);
  }

  function initScrollProgressAndSpotlight() {
    const progressBar = document.getElementById('scrollProgressBar');
    if (progressBar) {
      const updateProgress = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, (window.scrollY / maxScroll) * 100) : 0;
        progressBar.style.width = `${pct.toFixed(2)}%`;
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }

    // Subtle desktop spotlight cursor glow
    const spotlight = document.getElementById('cursorSpotlight');
    const hasFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (spotlight && hasFinePointer && !prefersReducedMotion) {
      let sx = -400;
      let sy = -400;
      let tx = -400;
      let ty = -400;

      window.addEventListener('mousemove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        spotlight.style.opacity = '1';
      }, { passive: true });

      document.addEventListener('mouseleave', () => {
        spotlight.style.opacity = '0';
      });

      function tickSpotlight() {
        sx += (tx - sx) * 0.14;
        sy += (ty - sy) * 0.14;
        spotlight.style.transform = `translate3d(${sx - 210}px, ${sy - 210}px, 0)`;
        requestAnimationFrame(tickSpotlight);
      }
      requestAnimationFrame(tickSpotlight);
    }
  }

  function init3DTiltAndMagneticFX() {
    const hasFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!hasFinePointer || prefersReducedMotion) return;

    const tiltCards = document.querySelectorAll(
      '.showcase-card, .car-project-card, .telegram-project-card, .jev-project-card, .gitdigest-project-card, .skill-category-card, .competency-card, .metric-card'
    );

    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;
        const isLarge = rect.width > 560;
        const maxTilt = isLarge ? 2.2 : 6;
        const rotY = (px - 0.5) * maxTilt * 2;
        const rotX = (0.5 - py) * maxTilt * 2;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    magneticBtns.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  function initScrollReveal() {
    const revealTargets = document.querySelectorAll(
      '.section-header, .showcase-card, .car-project-card, .telegram-project-card, .jev-project-card, .gitdigest-project-card, .skill-category-card, .about-card, .timeline-item, .metric-card'
    );
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      return;
    }

    revealTargets.forEach((el) => el.classList.add('reveal-fx'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealTargets.forEach((el) => observer.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPortraitMosaicHero();
    initScrollProgressAndSpotlight();
    init3DTiltAndMagneticFX();
    initScrollReveal();
  });
})();
