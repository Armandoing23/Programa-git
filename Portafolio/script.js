/* ==========================================================================
   PORTAFOLIO — UNIVERSO INTERACTIVO
   Configuración centralizada. Modifica los valores de CONFIG para personalizar.
   ========================================================================== */
const CONFIG = {
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  colors: {
    bg: '#05060f',
    cyan: '#38bdf8',
    violet: '#a855f7',
    gold: '#fbbf24',
    emerald: '#10b981',
    white: '#ffffff',
    muted: '#94a3b8'
  },
  particles: {
    count: window.innerWidth < 768 ? 40 : 90,
    minDist: 140,
    mouseRadius: 180,
    baseSpeed: 0.25,
    sizes: [0.5, 1, 1.5]
  },
  cursors: [
    { id: 'disenio', name: 'Diseño', color: '#a855f7', theme: 'violet' },
    { id: 'codigo',  name: 'Código',  color: '#38bdf8', theme: 'cyan' },
    { id: 'contenido', name: 'Contenido', color: '#fbbf24', theme: 'gold' }
  ],
  buildDuration: 2800,
  sectionSelector: 'section[data-build]',
  cursorContainerId: 'build-cursors'
};

const utils = {
  lerp: (a, b, t) => a + (b - a) * t,
  dist: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1),
  random: (min, max) => Math.random() * (max - min) + min,
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),
  easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  spiralGalaxy: (centerX, centerY, arms, pointsPerArm, radius) => {
    const pts = [];
    for (let arm = 0; arm < arms; arm++) {
      const armOffset = (arm / arms) * Math.PI * 2;
      for (let i = 0; i < pointsPerArm; i++) {
        const t = i / pointsPerArm;
        const angle = t * Math.PI * 4 + armOffset;
        const r = t * radius;
        pts.push({ x: centerX + Math.cos(angle) * r, y: centerY + Math.sin(angle) * r * 0.5, angle, r, t });
      }
    }
    return pts;
  },
  ellipticalOrbits: (centerX, centerY, orbits, pointsPerOrbit) => {
    const pts = [];
    for (let o = 0; o < orbits; o++) {
      const rx = 100 + o * 60;
      const ry = 40 + o * 25;
      for (let i = 0; i < pointsPerOrbit; i++) {
        const angle = (i / pointsPerOrbit) * Math.PI * 2;
        pts.push({ x: centerX + Math.cos(angle) * rx, y: centerY + Math.sin(angle) * ry, angle, rx, ry, orbit: o });
      }
    }
    return pts;
  },
  constellation: (centerX, centerY, count, spread) => {
    const pts = [];
    for (let i = 0; i < count; i++) {
      pts.push({ x: centerX + utils.random(-spread, spread), y: centerY + utils.random(-spread, spread) });
    }
    return pts;
  },
  comet: (startX, startY, endX, endY, segments) => {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const t = i / (segments - 1);
      pts.push({ x: startX + (endX - startX) * t, y: startY + (endY - startY) * t, t });
    }
    return pts;
  }
};

class UniverseCanvas {
  constructor(canvasId, config) {
    try {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      if (!this.ctx) return;
      this.config = config;
      this.particles = [];
      this.mouse = { x: null, y: null };
      this.animationId = null;
      this.sectionFigures = {};
      this.time = 0;
      this.resize();
      const count = config.particles.count;
      for (let i = 0; i < count; i++) {
        this.particles.push(this.createParticle());
      }
      this.bindEvents();
      this.animate();
    } catch (e) {
      console.warn('UniverseCanvas init failed:', e);
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    this.ctx.scale(dpr, dpr);
  }

  createParticle() {
    const isDark = document.documentElement.classList.contains('theme-dark');
    const colors = isDark 
      ? ['#38bdf8', '#a855f7', '#fbbf24', '#10b981', '#ffffff']
      : ['#0284c7', '#9333ea', '#f59e0b', '#059669', '#0f172a'];
    return {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * this.config.particles.baseSpeed,
      vy: (Math.random() - 0.5) * this.config.particles.baseSpeed,
      size: this.config.particles.sizes[Math.floor(Math.random() * this.config.particles.sizes.length)],
      baseX: 0,
      baseY: 0,
      angle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.01,
      twinkleOffset: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 0.2 + Math.random() * 0.4,
      pulsePhase: Math.random() * Math.PI * 2
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; });
    window.addEventListener('mouseout', () => { this.mouse.x = null; this.mouse.y = null; });
    
    // Recreate particles on theme change
    const observer = new MutationObserver(() => {
      this.particles.forEach(p => {
        const isDark = document.documentElement.classList.contains('theme-dark');
        const colors = isDark 
          ? ['#38bdf8', '#a855f7', '#fbbf24', '#10b981', '#ffffff']
          : ['#0284c7', '#9333ea', '#f59e0b', '#059669', '#0f172a'];
        p.color = colors[Math.floor(Math.random() * colors.length)];
      });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  setSectionFigure(sectionId, type, centerX, centerY) {
    if (this.config.reducedMotion || this.sectionFigures[sectionId]) return;
    const config = this.config.particles;
    let basePts = [];
    switch (type) {
      case 'galaxy': basePts = utils.spiralGalaxy(centerX, centerY, 4, 45, 220); break;
      case 'orbits': basePts = utils.ellipticalOrbits(centerX, centerY, 5, 30); break;
      case 'constellation': basePts = utils.constellation(centerX, centerY, 25, 300); break;
      case 'comet': basePts = utils.comet(centerX - 200, centerY - 100, centerX + 200, centerY + 100, 40); break;
      default: basePts = utils.constellation(centerX, centerY, 20, 200);
    }
    this.sectionFigures[sectionId] = {
      points: basePts.map((p, i) => {
        const particle = this.particles[i % this.particles.length] || this.createParticle();
        particle.baseX = p.x;
        particle.baseY = p.y;
        particle.x = p.x;
        particle.y = p.y;
        particle.targetX = p.x;
        particle.targetY = p.y;
        particle.followFigure = true;
        particle.sectionId = sectionId;
        particle.indexInFigure = i;
        particle.totalInFigure = basePts.length;
        return particle;
      }),
      progress: 0,
      type
    };
  }

  update() {
    if (!this.canvas) return;
    const { width, height } = this.canvas;
    const config = this.config.particles;
    this.time += 0.016; // ~60fps
    
    this.particles.forEach(p => {
      if (p.followFigure) return;
      
      // Movimiento base con ruido Perlin-like
      p.x += p.vx + Math.sin(this.time + p.angle) * 0.1;
      p.y += p.vy + Math.cos(this.time + p.angle) * 0.1;
      
      // Wrap around edges
      if (p.x < -50) p.x = width + 50;
      if (p.x > width + 50) p.x = -50;
      if (p.y < -50) p.y = height + 50;
      if (p.y > height + 50) p.y = -50;
      
      // Interacción con mouse
      if (this.mouse.x != null) {
        const dx = this.mouse.x - p.x;
        const dy = this.mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < config.mouseRadius) {
          const force = (config.mouseRadius - dist) / config.mouseRadius;
          p.x -= (dx / dist) * force * 1.5;
          p.y -= (dy / dist) * force * 1.5;
        }
      }
      
      // Pulso de opacidad
      p.pulsePhase += p.speed;
    });
    
    Object.values(this.sectionFigures).forEach(fig => {
      if (!fig) return;
      fig.progress = Math.min(fig.progress + 0.0015, 1);
      fig.points.forEach((p) => {
        const drawProgress = (p.indexInFigure / p.totalInFigure) * 1.2;
        const shouldShow = fig.progress > drawProgress - 0.05;
        if (shouldShow) {
          const t = Math.min((fig.progress - drawProgress + 0.05) * 5, 1);
          const ease = utils.easeOutCubic(t);
          p.x = p.baseX + (p.targetX - p.baseX) * ease;
          p.y = p.baseY + (p.targetY - p.baseY) * ease;
        } else {
          p.x = p.baseX + (Math.random() - 0.5) * width;
          p.y = p.baseY + (Math.random() - 0.5) * height;
        }
      });
    });
  }

  draw() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const { width, height } = this.canvas;
    ctx.clearRect(0, 0, width, height);
    
    // Dibujar conexiones entre partículas cercanas (solo las libres)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.03)';
    ctx.lineWidth = 0.5;
    const freeParticles = this.particles.filter(p => !p.followFigure);
    const minDist = this.config.particles.minDist;
    for (let i = 0; i < freeParticles.length; i++) {
      const p1 = freeParticles[i];
      for (let j = i + 1; j < freeParticles.length; j++) {
        const p2 = freeParticles[j];
        const d = utils.dist(p1.x, p1.y, p2.x, p2.y);
        if (d < config.particles.minDist) {
          const opacity = (1 - d / config.particles.minDist) * 0.3;
          ctx.globalAlpha = opacity;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }
    
    // Dibujar partículas libres
    freeParticles.forEach(p => {
      const alpha = p.opacity + Math.sin(this.time * 2 + p.twinkleOffset) * 0.15;
      ctx.globalAlpha = Math.max(0.1, Math.min(0.8, alpha));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      
      // Glow effect para partículas más grandes
      if (p.size > 1) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
    
    // Dibujar figuras de sección
    Object.values(this.sectionFigures).forEach(fig => {
      if (!fig) return;
      const activePts = fig.points.filter(p => {
        const drawProgress = (p.indexInFigure / p.totalInFigure) * 1.2;
        return fig.progress > drawProgress - 0.05;
      });
      
      // Color basado en el tipo de figura
      const hueMap = { galaxy: 280, orbits: 190, constellation: 260, comet: 45 };
      const hue = hueMap[fig.type] || 200;
      
      activePts.forEach((p, idx) => {
        const progress = fig.progress;
        const alpha = 0.6 + Math.sin(this.time * 3 + idx * 0.5) * 0.2;
        ctx.globalAlpha = Math.min(1, alpha * progress);
        ctx.fillStyle = `hsla(${hue}, 80%, 70%, ${Math.min(1, alpha * progress)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5 + Math.sin(this.time * 2 + idx) * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Glow
        ctx.shadowColor = `hsl(${hue}, 80%, 70%)`;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      
      // Conectar puntos de la figura
      if (activePts.length > 1) {
        ctx.strokeStyle = `hsla(${hue}, 80%, 70%, ${0.15 * fig.progress})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        activePts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      }
    });
    
    ctx.globalAlpha = 1;
    this.animationId = requestAnimationFrame(() => { this.update(); this.draw(); });
  }

  stop() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }
}

class SectionBuilder {
  constructor(config) {
    try {
      this.config = config;
      this.container = document.getElementById(config.cursorContainerId);
      this.cursors = [];
      this.builtSections = new Set();
      this.observer = null;
      this.particlesContainer = null;
      this.currentStrokes = []; // Track current strokes for cleanup
      this.init();
    } catch (e) {
      console.warn('SectionBuilder init failed:', e);
    }
  }

  init() {
    // Crear contenedor de partículas
    this.particlesContainer = document.createElement('div');
    this.particlesContainer.className = 'cursor-particles';
    if (this.container) this.container.appendChild(this.particlesContainer);

    this.config.cursors.forEach(cur => {
      const el = document.createElement('div');
      el.className = 'cursor-marker';
      el.style.backgroundColor = cur.color;
      el.style.boxShadow = `0 0 16px ${cur.color}, 0 0 32px rgba(0,0,0,0.6), inset 0 0 8px rgba(255,255,255,0.3)`;
      el.dataset.id = cur.id;
      el.dataset.color = cur.color;
      el.dataset.name = cur.name;
      el.dataset.theme = cur.theme;

      const ring = document.createElement('div');
      ring.className = 'cursor-ring';
      ring.style.borderColor = cur.color;

      const label = document.createElement('div');
      label.className = 'cursor-label';
      label.style.borderColor = cur.color;
      label.style.color = cur.color;
      label.textContent = cur.name;

      const trail = document.createElement('div');
      trail.className = 'cursor-trail';
      trail.style.backgroundColor = cur.color;

      el.appendChild(ring);
      el.appendChild(label);
      el.appendChild(trail);
      if (this.container) this.container.appendChild(el);

      this.cursors.push({ 
        el, ring, label, trail, 
        config: cur, 
        x: 0, y: 0, 
        targetX: 0, targetY: 0, 
        path: null, 
        pathProgress: 0, 
        active: false,
        lastParticleTime: 0
      });
    });
    
    // Escuchar cambios de tema
    this.setupThemeListener();
    this.setupObserver();
  }

  setupThemeListener() {
    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.classList.contains('theme-dark');
      this.updateCursorColors(isDark);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  updateCursorColors(isDark) {
    this.cursors.forEach(cur => {
      if (isDark) {
        cur.el.style.boxShadow = `0 0 16px ${cur.config.color}, 0 0 32px rgba(0,0,0,0.6), inset 0 0 8px rgba(255,255,255,0.3)`;
        cur.ring.style.borderColor = cur.config.color;
        cur.label.style.borderColor = cur.config.color;
        cur.label.style.color = cur.config.color;
        cur.trail.style.backgroundColor = cur.config.color;
      } else {
        cur.el.style.boxShadow = `0 0 12px ${cur.config.color}, 0 0 24px rgba(0,0,0,0.3), inset 0 0 6px rgba(255,255,255,0.5)`;
        cur.ring.style.borderColor = cur.config.color;
        cur.label.style.borderColor = cur.config.color;
        cur.label.style.color = cur.config.color;
        cur.trail.style.backgroundColor = cur.config.color;
      }
    });
  }

  setupObserver() {
    if (this.config.reducedMotion) {
      document.querySelectorAll(this.config.sectionSelector).forEach(sec => {
        sec.classList.add('section-built');
        const skel = sec.querySelector('.section-skeleton');
        if (skel) skel.style.display = 'none';
      });
      return;
    }
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.builtSections.has(entry.target.id)) {
          this.buildSection(entry.target);
          this.builtSections.add(entry.target.id);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });
    document.querySelectorAll(this.config.sectionSelector).forEach(sec => this.observer.observe(sec));

    // Verificar secciones ya visibles al cargar
    setTimeout(() => {
      document.querySelectorAll(this.config.sectionSelector).forEach(sec => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight - 80 && rect.bottom > 80) {
          if (!this.builtSections.has(sec.id)) {
            this.buildSection(sec);
            this.builtSections.add(sec.id);
          }
        }
      });
    }, 600);
  }

  /* ---------- Utilidades de curva Bezier cúbica (más suave) ---------- */
  cubicBezierPoint(t, p0, p1, p2, p3) {
    const c = 1 - t;
    return {
      x: c*c*c * p0.x + 3*c*c*t * p1.x + 3*c*t*t * p2.x + t*t*t * p3.x,
      y: c*c*c * p0.y + 3*c*c*t * p1.y + 3*c*t*t * p2.y + t*t*t * p3.y
    };
  }

  cubicBezierTangent(t, p0, p1, p2, p3) {
    return {
      x: 3*(1-t)*(1-t)*(p1.x-p0.x) + 6*(1-t)*t*(p2.x-p1.x) + 3*t*t*(p3.x-p2.x),
      y: 3*(1-t)*(1-t)*(p1.y-p0.y) + 6*(1-t)*t*(p2.y-p1.y) + 3*t*t*(p3.y-p2.y)
    };
  }

  /* ---------- Easing suave para la animación ---------- */
  easeInOutQuart(t) {
    return t < 0.5 ? 8*t*t*t*t : 1 - 8*Math.pow(t-1, 4);
  }

  /* ---------- Limpiar trazos anteriores ---------- */
  clearPreviousStrokes() {
    this.currentStrokes.forEach(stroke => {
      if (stroke && stroke.parentNode) {
        stroke.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        stroke.style.opacity = '0';
        stroke.style.transform = 'scale(0.95)';
        setTimeout(() => {
          if (stroke.parentNode) stroke.remove();
        }, 400);
      }
    });
    this.currentStrokes = [];
  }

  buildSection(section) {
    const buildType = section.dataset.build;
    const rect = section.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2 + window.scrollX;
    const centerY = rect.top + rect.height / 2 + window.scrollY;
    
    // Limpiar trazos de la sección anterior ANTES de crear nuevos
    this.clearPreviousStrokes();
    
    // Añadir clase de construcción para transición suave
    section.classList.add('section-building');
    section.classList.remove('section-built');

    // Figura cósmica en el canvas
    const universe = window.__universe;
    if (universe) {
      const figMap = {
        hero: { type: 'galaxy', x: rect.left + rect.width * 0.7, y: rect.top + rect.height * 0.5 },
        about: { type: 'constellation', x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 },
        services: { type: 'constellation', x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 },
        projects: { type: 'orbits', x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 },
        skills: { type: 'constellation', x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 },
        contact: { type: 'comet', x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.4 }
      };
      const fig = figMap[buildType];
      if (fig) universe.setSectionFigure(buildType, fig.type, fig.x, fig.y);
    }

    // Crear trazos (líneas que dejan los cursores al dibujar)
    this.createStrokes(section, buildType);

    // Generar trayectorias curvas para los cursores (Bezier cúbica)
    this.generateCursorPaths(section, buildType);

    // Animar cursores
    this.animateCursors(buildType, section);
  }

  createStrokes(section, buildType) {
    const rect = section.getBoundingClientRect();
    const sx = rect.left + window.scrollX;
    const sy = rect.top + window.scrollY;
    const w = rect.width;
    const h = rect.height;

    // Definir trazos por tipo de sección con más puntos de control
    const strokeDefs = {
      hero: [
        { start: { x: sx + w * 0.18, y: sy + h * 0.25 }, cp1: { x: sx + w * 0.35, y: sy + h * 0.15 }, cp2: { x: sx + w * 0.48, y: sy + h * 0.35 }, end: { x: sx + w * 0.58, y: sy + h * 0.38 }, color: '#a855f7' },
        { start: { x: sx + w * 0.58, y: sy + h * 0.38 }, cp1: { x: sx + w * 0.65, y: sy + h * 0.42 }, cp2: { x: sx + w * 0.72, y: sy + h * 0.4 }, end: { x: sx + w * 0.82, y: sy + h * 0.48 }, color: '#38bdf8' },
        { start: { x: sx + w * 0.82, y: sy + h * 0.48 }, cp1: { x: sx + w * 0.88, y: sy + h * 0.5 }, cp2: { x: sx + w * 0.92, y: sy + h * 0.52 }, end: { x: sx + w * 0.95, y: sy + h * 0.55 }, color: '#fbbf24' }
      ],
      about: [
        { start: { x: sx + w * 0.22, y: sy + h * 0.22 }, cp1: { x: sx + w * 0.35, y: sy + h * 0.18 }, cp2: { x: sx + w * 0.42, y: sy + h * 0.3 }, end: { x: sx + w * 0.5, y: sy + h * 0.34 }, color: '#38bdf8' },
        { start: { x: sx + w * 0.5, y: sy + h * 0.34 }, cp1: { x: sx + w * 0.58, y: sy + h * 0.36 }, cp2: { x: sx + w * 0.65, y: sy + h * 0.38 }, end: { x: sx + w * 0.75, y: sy + h * 0.44 }, color: '#a855f7' }
      ],
      services: [
        { start: { x: sx + w * 0.2, y: sy + h * 0.2 }, cp1: { x: sx + w * 0.32, y: sy + h * 0.15 }, cp2: { x: sx + w * 0.4, y: sy + h * 0.28 }, end: { x: sx + w * 0.5, y: sy + h * 0.32 }, color: '#fbbf24' },
        { start: { x: sx + w * 0.5, y: sy + h * 0.32 }, cp1: { x: sx + w * 0.58, y: sy + h * 0.35 }, cp2: { x: sx + w * 0.68, y: sy + h * 0.36 }, end: { x: sx + w * 0.8, y: sy + h * 0.42 }, color: '#10b981' }
      ],
      projects: [
        { start: { x: sx + w * 0.18, y: sy + h * 0.18 }, cp1: { x: sx + w * 0.3, y: sy + h * 0.12 }, cp2: { x: sx + w * 0.4, y: sy + h * 0.25 }, end: { x: sx + w * 0.5, y: sy + h * 0.3 }, color: '#a855f7' },
        { start: { x: sx + w * 0.5, y: sy + h * 0.3 }, cp1: { x: sx + w * 0.58, y: sy + h * 0.32 }, cp2: { x: sx + w * 0.68, y: sy + h * 0.33 }, end: { x: sx + w * 0.8, y: sy + h * 0.4 }, color: '#38bdf8' }
      ],
      skills: [
        { start: { x: sx + w * 0.25, y: sy + h * 0.22 }, cp1: { x: sx + w * 0.38, y: sy + h * 0.18 }, cp2: { x: sx + w * 0.45, y: sy + h * 0.3 }, end: { x: sx + w * 0.55, y: sy + h * 0.35 }, color: '#38bdf8' },
        { start: { x: sx + w * 0.55, y: sy + h * 0.35 }, cp1: { x: sx + w * 0.62, y: sy + h * 0.38 }, cp2: { x: sx + w * 0.7, y: sy + h * 0.4 }, end: { x: sx + w * 0.78, y: sy + h * 0.48 }, color: '#fbbf24' }
      ],
      contact: [
        { start: { x: sx + w * 0.2, y: sy + h * 0.2 }, cp1: { x: sx + w * 0.32, y: sy + h * 0.16 }, cp2: { x: sx + w * 0.4, y: sy + h * 0.28 }, end: { x: sx + w * 0.5, y: sy + h * 0.34 }, color: '#10b981' },
        { start: { x: sx + w * 0.5, y: sy + h * 0.34 }, cp1: { x: sx + w * 0.58, y: sy + h * 0.36 }, cp2: { x: sx + w * 0.68, y: sy + h * 0.38 }, end: { x: sx + w * 0.78, y: sy + h * 0.44 }, color: '#a855f7' }
      ]
    };

    const defs = strokeDefs[buildType] || strokeDefs.hero;

    defs.forEach((def, idx) => {
      const stroke = document.createElement('div');
      stroke.className = 'cursor-stroke';
      stroke.style.backgroundColor = def.color;
      stroke.style.left = `${def.start.x}px`;
      stroke.style.top = `${def.start.y}px`;
      stroke.style.width = '0px';
      stroke.style.height = '3px';
      stroke.dataset.color = def.color;
      stroke.dataset.startX = def.start.x;
      stroke.dataset.startY = def.start.y;
      stroke.dataset.cp1x = def.cp1.x;
      stroke.dataset.cp1y = def.cp1.y;
      stroke.dataset.cp2x = def.cp2.x;
      stroke.dataset.cp2y = def.cp2.y;
      stroke.dataset.endX = def.end.x;
      stroke.dataset.endY = def.end.y;
      stroke.dataset.drawn = 'false';
      stroke.dataset.index = idx;
      stroke.dataset.section = buildType; // Track which section this stroke belongs to
      this.container.appendChild(stroke);
      this.currentStrokes.push(stroke);
    });
  }

  generateCursorPaths(section, buildType) {
    const rect = section.getBoundingClientRect();
    const sx = rect.left + window.scrollX;
    const sy = rect.top + window.scrollY;
    const w = rect.width;
    const h = rect.height;

    // Puntos de control para curvas Bezier cúbicas (inicio, cp1, cp2, fin)
    const pathDefs = {
      disenio: {
        start: { x: sx + w * 0.12, y: sy + h * 0.2 },
        cp1: { x: sx + w * 0.3, y: sy + h * 0.02 },
        cp2: { x: sx + w * 0.5, y: sy + h * 0.1 },
        end: { x: sx + w * 0.65, y: sy + h * 0.38 },
        name: 'Diseño',
        color: '#a855f7'
      },
      codigo: {
        start: { x: sx + w * 0.45, y: sy + h * 0.1 },
        cp1: { x: sx + w * 0.6, y: sy + h * 0.0 },
        cp2: { x: sx + w * 0.65, y: sy + h * 0.2 },
        end: { x: sx + w * 0.6, y: sy + h * 0.45 },
        name: 'Código',
        color: '#38bdf8'
      },
      contenido: {
        start: { x: sx + w * 0.85, y: sy + h * 0.2 },
        cp1: { x: sx + w * 0.7, y: sy + h * 0.05 },
        cp2: { x: sx + w * 0.6, y: sy + h * 0.15 },
        end: { x: sx + w * 0.7, y: sy + h * 0.52 },
        name: 'Contenido',
        color: '#fbbf24'
      }
    };

    this.cursors.forEach((cur, i) => {
      const def = pathDefs[cur.config.id] || pathDefs.disenio;
      cur.path = {
        start: def.start,
        cp1: def.cp1,
        cp2: def.cp2,
        end: def.end,
        color: def.color,
        name: def.name
      };
      cur.active = true;
      cur.pathProgress = 0;
      cur.x = def.start.x;
      cur.y = def.start.y;
      cur.lastParticleTime = 0;
      
      // Activar trail
      cur.trail.classList.add('active');
    });
  }

  createParticle(x, y, color) {
    if (!this.particlesContainer) return;
    const particle = document.createElement('div');
    particle.className = 'cursor-particle';
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.backgroundColor = color;
    particle.style.boxShadow = `0 0 8px ${color}, 0 0 16px ${color}`;
    
    // Dirección aleatoria
    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 40;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    particle.style.setProperty('--tx', `${tx}px`);
    particle.style.setProperty('--ty', `${ty}px`);
    
    this.particlesContainer.appendChild(particle);
    
    // Activar animación
    requestAnimationFrame(() => {
      particle.classList.add('active');
    });
    
    // Limpiar después de la animación
    setTimeout(() => {
      if (particle.parentNode) particle.remove();
    }, 800);
  }

  animateCursors(buildType, section) {
    const duration = this.config.buildDuration;
    const start = Date.now() + 400; // retraso para que se vea el skeleton
    const strokes = this.container.querySelectorAll('.cursor-stroke');
    
    const animate = () => {
      const elapsed = Date.now() - start;
      if (elapsed < 0) {
        requestAnimationFrame(animate);
        return;
      }
      const rawProgress = Math.min(elapsed / duration, 1);
      const progress = this.easeInOutQuart(rawProgress);

      this.cursors.forEach(cur => {
        if (!cur.active) return;

        // Interpolar en curva Bezier cúbica
        const pos = this.cubicBezierPoint(progress, cur.path.start, cur.path.cp1, cur.path.cp2, cur.path.end);
        const tan = this.cubicBezierTangent(progress, cur.path.start, cur.path.cp1, cur.path.cp2, cur.path.end);
        const angle = Math.atan2(tan.y, tan.x) * (180 / Math.PI);
        cur.x = pos.x;
        cur.y = pos.y;
        cur.pathProgress = progress;

        // Actualizar DOM del cursor
        cur.el.style.left = `${cur.x}px`;
        cur.el.style.top = `${cur.y}px`;
        cur.el.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
        cur.el.classList.add('visible');

        cur.label.style.left = `${cur.x}px`;
        cur.label.style.top = `${cur.y - 40}px`;
        cur.label.classList.add('visible');

        cur.trail.style.left = `${cur.x}px`;
        cur.trail.style.top = `${cur.y}px`;
        cur.trail.style.transform = `rotate(${angle}deg)`;
        cur.trail.style.transformOrigin = 'left center';

        // Crear partículas cada cierto tiempo mientras dibuja
        const now = Date.now();
        if (now - cur.lastParticleTime > 80 && progress < 0.9) {
          this.createParticle(cur.x, cur.y, cur.path.color);
          cur.lastParticleTime = now;
        }

        // Dibujar trazos progresivamente (línea que se va trazando en Bezier cúbica)
        const strokeIndex = Math.min(Math.floor(progress * strokes.length), strokes.length - 1);
        const stroke = strokes[strokeIndex];
        if (stroke && stroke.dataset.drawn === 'false') {
          stroke.dataset.drawn = 'true';
          
          // Animar el trazo siguiendo la curva Bezier
          this.animateStrokeAlongPath(stroke, progress);
        }
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Cambiar a estado construido
        if (section) {
          section.classList.remove('section-building');
          section.classList.add('section-built');
        }
        
        // Desvanecer cursores y trails, pero mantener trazos
        this.cursors.forEach(cur => {
          cur.el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
          cur.label.style.transition = 'opacity 0.8s ease';
          cur.trail.style.transition = 'opacity 0.8s ease';
          cur.trail.classList.remove('active');
          cur.el.style.opacity = '0';
          cur.el.style.transform = 'translate(-50%, -50%) scale(0.8)';
          cur.label.style.opacity = '0';
          cur.trail.style.opacity = '0';
          cur.active = false;
        });
        // Los trazos se quedan visibles con animación de glow
        strokes.forEach(stroke => {
          stroke.classList.add('drawn');
        });
      }
    };
    animate();
  }

  animateStrokeAlongPath(stroke, globalProgress) {
    const startX = parseFloat(stroke.dataset.startX);
    const startY = parseFloat(stroke.dataset.startY);
    const cp1x = parseFloat(stroke.dataset.cp1x);
    const cp1y = parseFloat(stroke.dataset.cp1y);
    const cp2x = parseFloat(stroke.dataset.cp2x);
    const cp2y = parseFloat(stroke.dataset.cp2y);
    const endX = parseFloat(stroke.dataset.endX);
    const endY = parseFloat(stroke.dataset.endY);
    const color = stroke.dataset.color;

    // Calcular longitud aproximada de la curva para la animación
    const steps = 20;
    let totalLength = 0;
    let lastX = startX, lastY = startY;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const pt = this.cubicBezierPoint(t, 
        { x: startX, y: startY },
        { x: cp1x, y: cp1y },
        { x: cp2x, y: cp2y },
        { x: endX, y: endY }
      );
      totalLength += Math.hypot(pt.x - lastX, pt.y - lastY);
      lastX = pt.x; lastY = pt.y;
    }

    // Animar el ancho del trazo progresivamente
    stroke.style.transition = 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease';
    stroke.style.transformOrigin = 'left center';
    
    // Calcular ángulo inicial para la orientación
    const initialTan = this.cubicBezierTangent(0.01, 
      { x: startX, y: startY },
      { x: cp1x, y: cp1y },
      { x: cp2x, y: cp2y },
      { x: endX, y: endY }
    );
    const initialAngle = Math.atan2(initialTan.y, initialTan.x);
    stroke.style.transform = `rotate(${initialAngle}rad)`;

    requestAnimationFrame(() => {
      stroke.style.width = `${totalLength}px`;
      stroke.style.opacity = '0.8';
    });

    // Actualizar la rotación durante la animación para seguir la curva
    let animStart = Date.now();
    const animDuration = 1500;
    const animateStrokeRotation = () => {
      const elapsed = Date.now() - animStart;
      if (elapsed >= animDuration) return;
      const t = Math.min(elapsed / animDuration, 1);
      const easedT = this.easeInOutQuart(t);
      
      const tan = this.cubicBezierTangent(easedT, 
        { x: startX, y: startY },
        { x: cp1x, y: cp1y },
        { x: cp2x, y: cp2y },
        { x: endX, y: endY }
      );
      const angle = Math.atan2(tan.y, tan.x);
      stroke.style.transform = `rotate(${angle}rad)`;
      
      requestAnimationFrame(animateStrokeRotation);
    };
    animateStrokeRotation();
  }

  destroy() {
    if (this.observer) this.observer.disconnect();
    this.clearPreviousStrokes();
  }
}

/* ==========================================================================
   SCROLL ANIMATIONS - IntersectionObserver para animaciones de entrada
   ========================================================================== */
function initScrollAnimations() {
  if (CONFIG.reducedMotion) return;
  
  const animateElements = document.querySelectorAll(`
    .hud-card, .service-card, .project-card, .module-card, 
    .metric-card, .channel-item, .phase, .t-badge, .hero-stat
  `);
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger animation
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, index * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  
  // Set initial state and observe
  animateElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    observer.observe(el);
  });
}

/* ==========================================================================
   HERO ENHANCEMENTS - Efectos adicionales en el hero
   ========================================================================== */
function initHeroEffects() {
  const hero = document.querySelector('.hero');
  const heroGrid = document.querySelector('.hero-grid');
  const terminal = document.querySelector('.hud-terminal');
  
  if (!hero || CONFIG.reducedMotion) return;
  
  // Create floating particles in hero
  createHeroParticles(hero);
  
  // Parallax sutil en el terminal
  let ticking = false;
  function updateParallax() {
    const scrollY = window.scrollY;
    const heroRect = hero.getBoundingClientRect();
    const heroCenter = heroRect.top + heroRect.height / 2;
    const distanceFromCenter = (window.innerHeight / 2) - heroCenter;
    
    if (terminal && Math.abs(distanceFromCenter) < heroRect.height) {
      const parallaxFactor = 0.15;
      const yOffset = distanceFromCenter * parallaxFactor;
      terminal.style.transform = `translateY(${yOffset}px)`;
    }
    ticking = false;
  }
  
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  });
  
  // Efecto de "scan" en el radar
  const radarSweep = document.querySelector('.radar-sweep');
  if (radarSweep) {
    setInterval(() => {
      radarSweep.style.animation = 'none';
      radarSweep.offsetHeight; // trigger reflow
      radarSweep.style.animation = 'spin 3s linear infinite';
    }, 3000);
  }
}

function createHeroParticles(container) {
  if (CONFIG.reducedMotion) return;
  
  const particlesContainer = document.createElement('div');
  particlesContainer.className = 'hero-particles';
  particlesContainer.setAttribute('aria-hidden', 'true');
  
  const particleCount = window.innerWidth < 768 ? 8 : 15;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'hero-particle';
    
    // Random properties
    const size = Math.random() * 4 + 2;
    const startX = Math.random() * 100;
    const startY = Math.random() * 100;
    const delay = Math.random() * 15;
    const duration = 10 + Math.random() * 10;
    
    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${startX}%;
      top: ${startY}%;
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;
    
    particlesContainer.appendChild(particle);
  }
  
  container.appendChild(particlesContainer);
}

/* ==========================================================================
   THEME TRANSITIONS - Transiciones suaves al cambiar tema
   ========================================================================== */
function initThemeTransitions() {
  const html = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  
  // Add transition class to elements that need smooth theme changes
  const themeTransitionElements = document.querySelectorAll(`
    .hud-card, .service-card, .project-card, .module-card,
    .metric-card, .channel-item, .btn, .filter-btn,
    .navbar, .sys-topbar, footer, .back-to-top
  `);
  
  themeTransitionElements.forEach(el => {
    el.style.transition = 'background-color 0.4s ease, border-color 0.4s ease, color 0.4s ease, box-shadow 0.4s ease';
  });
  
  // Persist theme preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    if (savedTheme === 'light') {
      html.classList.remove('theme-dark');
      html.classList.add('theme-light');
      themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
  }
  
  // Update theme toggle with persistence
  themeToggle.addEventListener('click', () => {
    const isDark = html.classList.contains('theme-dark');
    const newTheme = isDark ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
  });
}

/* ==========================================================================
   PERFORMANCE OPTIMIZATIONS
   ========================================================================== */
// Throttle function for scroll events
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Debounce function for resize events
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

// Reduce motion on low-end devices
function checkPerformance() {
  const isLowEnd = navigator.hardwareConcurrency <= 4 || 
                   (navigator.deviceMemory && navigator.deviceMemory <= 4);
  if (isLowEnd) {
    document.documentElement.classList.add('low-performance');
    // Reduce particle count
    if (window.__universe) {
      window.__universe.config.particles.count = Math.min(40, window.__universe.config.particles.count);
    }
  }
}

/* ==========================================================================
   LOADER - Progressive enhancement: hidden by default, shown via JS
   ========================================================================== */
// Immediately show loader (only runs if JS is enabled)
(function() {
  const loader = document.getElementById('loader');
  if (loader) loader.classList.add('js-active');
})();

function hideLoader() {
  try {
    const loader = document.getElementById('loader');
    if (loader && !loader.classList.contains('loaded')) {
      loader.classList.add('loaded', 'hidden');
      loader.classList.remove('js-active');
      loader.style.cssText = 'opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; display: none !important;';
      setTimeout(() => { 
        if (loader.parentNode) loader.remove(); 
      }, 100);
    }
  } catch (e) {
    console.warn('hideLoader failed:', e);
    // Fallback agresivo
    const loader = document.getElementById('loader');
    if (loader) {
      loader.style.cssText = 'opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; display: none !important;';
      if (loader.parentNode) loader.remove();
    }
  }
}

// Forzar ocultamiento del loader después de 1.5 segundos sin importar qué
setTimeout(() => {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.classList.add('loaded', 'hidden');
    loader.classList.remove('js-active');
    loader.style.cssText = 'opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; display: none !important;';
    if (loader.parentNode) loader.remove();
  }
}, 1500);

// Ocultar loader inmediatamente (fallback rápido) y también en window.load
setTimeout(hideLoader, 500);
window.addEventListener('load', hideLoader);

// Catch-all para errores no controlados
window.addEventListener('error', (e) => {
  console.error('Global error:', e.error);
  hideLoader();
});
window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled rejection:', e.reason);
  hideLoader();
});

// También ocultar en DOMContentLoaded como respaldo final
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(hideLoader, 100);
  
  // Check performance first
  checkPerformance();
  
  try {
    window.__universe = new UniverseCanvas('universe-canvas', CONFIG);
  } catch (e) {
    console.warn('UniverseCanvas failed:', e);
  }
  try {
    window.__builder = new SectionBuilder(CONFIG);
  } catch (e) {
    console.warn('SectionBuilder failed:', e);
  }

  // Inicializar animaciones de scroll
  initScrollAnimations();
  
  // Inicializar efectos del hero
  initHeroEffects();
  
  // Inicializar transiciones de tema
  initThemeTransitions();

  // Reloj y año
  try {
    document.getElementById('year').textContent = new Date().getFullYear();
    function updateClock() {
      const now = new Date();
      const el = document.getElementById('sys-clock');
      if (el) el.textContent = now.toLocaleTimeString('es-CO', { hour12: false });
    }
    setInterval(updateClock, 1000);
    updateClock();
  } catch (e) { console.warn('clock failed:', e); }

  // Typing hero
  try {
    const typingText = document.getElementById('typing-text');
    if (typingText) {
      const fullText = typingText.textContent;
      typingText.textContent = '';
      let i = 0;
      function typeWriter() {
        if (i < fullText.length) {
          typingText.textContent += fullText.charAt(i);
          i++;
          setTimeout(typeWriter, 35);
        }
      }
      if (!CONFIG.reducedMotion) setTimeout(typeWriter, 1200);
    }
  } catch (e) { console.warn('typing failed:', e); }

  // Terminal logs rotativos
  try {
    const terminalLogs = document.getElementById('terminal-logs');
    if (terminalLogs) {
      const logMessages = [
        '> Inicializando módulos de arquitectura web...',
        '> Verificando políticas de seguridad & DLP... [OK]',
        '> Conectando motores SQL & Power BI... [OK]',
        '> Estado: Listo para despliegue en producción.',
        '> Escaneo de vulnerabilidades... [LIMPIO]',
        '> Desplegando contenedores en cloud... [OK]',
        '> Sistema operativo: Nivel de amenaza bajo.'
      ];
      let logIdx = 0;
      function addLog() {
        if (logIdx >= logMessages.length) logIdx = 0;
        const p = document.createElement('p');
        p.textContent = logMessages[logIdx];
        terminalLogs.appendChild(p);
        terminalLogs.scrollTop = terminalLogs.scrollHeight;
        logIdx++;
        setTimeout(addLog, 3500);
      }
      if (!CONFIG.reducedMotion) setTimeout(addLog, 2000);
    }
  } catch (e) { console.warn('logs failed:', e); }

  // Menú móvil
  try {
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuToggle && navLinks) {
      menuToggle.addEventListener('click', () => {
        const isActive = navLinks.classList.toggle('active');
        menuToggle.setAttribute('aria-expanded', isActive);
      });
      document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('active');
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }
  } catch (e) { console.warn('menu failed:', e); }

  // Navbar scroll - throttled
  try {
    const navbar = document.querySelector('.navbar');
    const handleScroll = throttle(() => {
      if (window.scrollY > 50) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    }, 50);
    window.addEventListener('scroll', handleScroll);
  } catch (e) { console.warn('navbar failed:', e); }

  // Active nav link - throttled
  try {
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a');
    function setActiveLink() {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop - 200) current = section.getAttribute('id');
      });
      navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === `#${current}`) item.classList.add('active');
      });
    }
    window.addEventListener('scroll', throttle(setActiveLink, 100));
  } catch (e) { console.warn('active link failed:', e); }

  // Scroll progress - throttled
  try {
    const scrollProgress = document.querySelector('.scroll-progress');
    window.addEventListener('scroll', throttle(() => {
      if (!scrollProgress) return;
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      scrollProgress.style.width = `${(winScroll / height) * 100}%`;
    }, 16));
  } catch (e) { console.warn('scroll progress failed:', e); }

  // Back to top
  try {
    const backToTop = document.getElementById('back-to-top');
    window.addEventListener('scroll', throttle(() => {
      if (window.scrollY > 400) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    }, 100));
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  } catch (e) { console.warn('back to top failed:', e); }

  // Tema claro/oscuro - con persistencia
  try {
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    
    function applyTheme(isDark) {
      if (isDark) {
        html.classList.remove('theme-light');
        html.classList.add('theme-dark');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
      } else {
        html.classList.remove('theme-dark');
        html.classList.add('theme-light');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
      }
      // Notificar a los sistemas de cursores
      if (window.__builder && window.__builder.updateCursorColors) {
        window.__builder.updateCursorColors(isDark);
      }
      if (window.__cursor3d && window.__cursor3d.updateTheme) {
        window.__cursor3d.updateTheme(isDark);
      }
    }
    
    themeToggle.addEventListener('click', () => {
      const isDark = html.classList.contains('theme-dark');
      applyTheme(!isDark);
      localStorage.setItem('theme', isDark ? 'light' : 'dark');
    });
    
    // Inicializar cursor 3D con tema actual
    const initialIsDark = html.classList.contains('theme-dark');
    applyTheme(initialIsDark);
  } catch (e) { console.warn('theme failed:', e); }

  // Cursor 3D - Sistema mejorado con soporte de tema
  try {
    const cursor3d = document.querySelector('.cursor-3d');
    const cursorCore = document.querySelector('.cursor-core');
    const cursorRing = document.querySelector('.cursor-ring');
    const cursorGlow = document.querySelector('.cursor-glow');
    const cursorShadow = document.querySelector('.cursor-shadow');

    let mouseX = 0, mouseY = 0, currentX = 0, currentY = 0;
    let isDarkTheme = document.documentElement.classList.contains('theme-dark');
    
    function getThemeColors() {
      return isDarkTheme 
        ? { primary: '#38bdf8', secondary: '#a855f7', accent: '#fbbf24', emerald: '#10b981', bg: '#05060f' }
        : { primary: '#0284c7', secondary: '#9333ea', accent: '#f59e0b', emerald: '#059669', bg: '#f8fafc' };
    }
    
    function lerp(a, b, t) { return a + (b - a) * t; }
    
    function animateCursor() {
      currentX = lerp(currentX, mouseX, 0.15);
      currentY = lerp(currentY, mouseY, 0.15);
      if (cursor3d) {
        cursor3d.style.left = `${currentX}px`;
        cursor3d.style.top = `${currentY}px`;
      }
      if (cursorCore) {
        const rotateX = (mouseY - window.innerHeight / 2) / 100;
        const rotateY = -(mouseX - window.innerWidth / 2) / 100;
        cursorCore.style.transform = `scale(0.6) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      }
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const interactiveElements = 'a, button, .project-card, .hud-card, .filter-btn, .btn, .service-card, .module-card, .testimonial-card, .metric-card, .channel-item, .social-icon';
    
    function updateCursorTheme() {
      const colors = getThemeColors();
      if (cursorCore) cursorCore.style.background = `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`;
      if (cursorRing) cursorRing.style.borderColor = colors.primary;
      if (cursorGlow) cursorGlow.style.background = `radial-gradient(circle, ${colors.primary}40 0%, transparent 70%)`;
      if (cursorShadow) cursorShadow.style.background = isDarkTheme ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.15)';
    }
    
    function onEnter() {
      if (cursor3d) cursor3d.classList.add('active');
      const colors = getThemeColors();
      if (cursorRing) cursorRing.style.borderColor = colors.emerald;
      if (cursorCore) cursorCore.style.background = `linear-gradient(135deg, ${colors.emerald}, ${colors.primary})`;
    }
    
    function onLeave() {
      if (cursor3d) cursor3d.classList.remove('active');
      const colors = getThemeColors();
      if (cursorRing) cursorRing.style.borderColor = colors.primary;
      if (cursorCore) cursorCore.style.background = `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`;
    }

    document.querySelectorAll(interactiveElements).forEach(el => {
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
    });

    // Exponer API para cambio de tema
    window.__cursor3d = { updateTheme: (dark) => { isDarkTheme = dark; updateCursorTheme(); } };
    
    // Inicializar
    updateCursorTheme();
  } catch (e) { console.warn('cursor3d failed:', e); }

  // Filtros de proyectos
  try {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        projectCards.forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = 'flex';
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 100);
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  } catch (e) { console.warn('filters failed:', e); }

  // Autocompletar formulario
  try {
    document.querySelectorAll('.quote-link').forEach(link => {
      link.addEventListener('click', () => {
        const projectName = link.dataset.project;
        const detailsBox = document.getElementById('project-details');
        if (detailsBox) detailsBox.value = `Hola, me interesa desarrollar un proyecto similar a: ${projectName}.`;
        const contacto = document.getElementById('contacto');
        if (contacto) contacto.scrollIntoView({ behavior: 'smooth' });
      });
    });
  } catch (e) { console.warn('quote-link failed:', e); }

  // WhatsApp
  try {
    const WHATSAPP_NUMBER = '573000000000';
    document.getElementById('whatsapp-form').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('client-name').value.trim();
      const service = document.getElementById('service-type').value;
      const details = document.getElementById('project-details').value.trim();
      const text = `Hola Julián, soy *${name}*.\nMe interesa: *${service}*.\nDetalles: ${details}`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener');
    });
  } catch (e) { console.warn('whatsapp failed:', e); }

  // Smooth scroll anchors
  try {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  } catch (e) { console.warn('smooth scroll failed:', e); }
  
  // Resize handler for canvas - debounced
  window.addEventListener('resize', debounce(() => {
    if (window.__universe && window.__universe.resize) {
      window.__universe.resize();
    }
  }, 250));

  // Fallback: force-show all sections if SectionBuilder fails
  setTimeout(() => {
    document.querySelectorAll('section[data-build]').forEach(sec => {
      if (!sec.classList.contains('section-built')) {
        sec.classList.remove('section-building');
        sec.classList.add('section-built');
        const skel = sec.querySelector('.section-skeleton');
        if (skel) skel.style.display = 'none';
      }
    });
  }, 3000);
});
