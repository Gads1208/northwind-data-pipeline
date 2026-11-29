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

    // Build tile physics entities from pre-computed portrait mosaic
    const particles = data.tiles.map((t, idx) => {
      const [gx, gy, size, alpha, color] = t;
      const seed = (idx * 2654435761) >>> 0;
      const angle = ((seed % 360) * Math.PI) / 180;
      const spread = 140 + (seed % 340);
      return {
        gx,
        gy,
        size,
        alpha,
        color,
        bx: 0,
        by: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        initDx: Math.cos(angle) * spread,
        initDy: Math.sin(angle) * spread,
        phase: (seed % 628) / 100,
        twinkleSpeed: 0.7 + ((seed % 100) / 100) * 1.8,
        zDepth: 0.45 + ((seed % 100) / 100) * 1.15,
        isAmbient: false
      };
    });

    // Add 160 subtle floating micro-stardust tiles around the portrait edges (KAIRON gold-ember palette)
    const ambientColors = ['#fffdf7', '#fbb540', '#f0653b', '#fde68a', '#f59e0b', '#e7e2d5', '#d97706'];
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 0.24 + Math.random() * 0.48;
      particles.push({
        gx: data.cols * 0.5 + Math.cos(a) * data.cols * dist * 1.35,
        gy: data.rows * 0.48 + Math.sin(a) * data.rows * dist * 1.05,
        size: 0.16 + Math.random() * 0.24,
        alpha: 0.12 + Math.random() * 0.36,
        color: ambientColors[i % ambientColors.length],
        bx: 0,
        by: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        initDx: (Math.random() - 0.5) * 260,
        initDy: (Math.random() - 0.5) * 260,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.5 + Math.random() * 1.8,
        zDepth: 0.8 + Math.random() * 1.4,
        isAmbient: true
      });
    }

    let cellSize = 8;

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
      const portraitHeightTarget = height * (isMobile ? 0.66 : 0.86);
      const portraitWidthTarget = width * (isMobile ? 0.94 : 0.66);
      cellSize = Math.min(portraitHeightTarget / data.rows, portraitWidthTarget / data.cols);

      const gridW = data.cols * cellSize;
      const gridH = data.rows * cellSize;
      const offsetX = (width - gridW) / 2;
      const offsetY = isMobile ? height * 0.11 : Math.max(24, (height - gridH) * 0.32);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.bx = offsetX + p.gx * cellSize;
        p.by = offsetY + p.gy * cellSize;
        if (firstInit) {
          if (prefersReducedMotion) {
            p.x = p.bx;
            p.y = p.by;
          } else {
            p.x = p.bx + p.initDx;
            p.y = p.by + p.initDy;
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
      const interactRadius = Math.min(width, height) * 0.21;
      const scrollWarp = prefersReducedMotion ? 0 : Math.min(1, scrollProgress);
      const introProgress = prefersReducedMotion ? 1 : Math.min(1, t / 1.35);
      const springK = introProgress < 1 ? 0.085 : 0.11;
      const damping = 0.80;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Scroll fly-through warp target
        let tx = p.bx;
        let ty = p.by;
        if (scrollWarp > 0.005) {
          const factor = 1 + scrollWarp * 0.55 * p.zDepth;
          tx = cx + (p.bx - cx) * factor;
          ty = cy + (p.by - cy) * factor - scrollWarp * 45 * p.zDepth;
        }

        if (p.isAmbient && !prefersReducedMotion) {
          tx += Math.sin(t * 0.65 + p.phase) * 7;
          ty += Math.cos(t * 0.55 + p.phase) * 7;
        }

        // Spring towards target
        p.vx += (tx - p.x) * springK;
        p.vy += (ty - p.y) * springK;

        let hoverBoost = 0;

        // Cursor radial repulsion + glow bloom
        if (pointer.active && !prefersReducedMotion) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < interactRadius * interactRadius && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / interactRadius);
            const push = force * force * 9.5;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
            hoverBoost = force;
          }
        }

        // Ripple shockwaves
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const dx = p.x - rp.x;
          const dy = p.y - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const ringDelta = Math.abs(dist - rp.radius);
          if (ringDelta < 46) {
            const wave = (1 - ringDelta / 46) * rp.strength * 7.5;
            p.vx += (dx / dist) * wave;
            p.vy += (dy / dist) * wave;
            hoverBoost = Math.max(hoverBoost, (1 - ringDelta / 46) * rp.strength);
          }
        }

        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;

        // Twinkle & scroll fade
        const twinkle = prefersReducedMotion
          ? 0
          : Math.sin(t * p.twinkleSpeed + p.phase) * (p.isAmbient ? 0.16 : 0.08);
        const alpha = Math.max(
          0,
          Math.min(1, (p.alpha + twinkle + hoverBoost * 0.35) * (1 - scrollWarp * 0.68))
        );
        if (alpha <= 0.02) continue;

        const scaleBoost = 1 + hoverBoost * 0.42 + scrollWarp * 0.25;
        const tilePx = Math.max(1.3, cellSize * p.size * scaleBoost);
        const half = tilePx * 0.5;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = hoverBoost > 0.45 ? '#fef3c7' : p.color;

        // Micro-tile square with crisp rounded pixel look
        if (tilePx >= 4.2) {
          ctx.fillRect(p.x - half, p.y - half, tilePx, tilePx);
          // Subtle luminous inner highlight on brighter tiles (mimics tiny glowing UI thumbnails)
          if (p.size > 0.72 && !p.isAmbient) {
            ctx.globalAlpha = alpha * 0.35;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(p.x - half + 0.8, p.y - half + 0.8, tilePx * 0.42, tilePx * 0.42);
          }
        } else {
          ctx.fillRect(p.x - half, p.y - half, tilePx, tilePx);
        }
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
