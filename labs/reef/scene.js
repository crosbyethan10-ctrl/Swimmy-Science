/* Swimmy Science — Reef Lab canvas scene */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const INK = '#0E2A3A';
  const BONE = '#F7F1E4';
  const CORAL = '#FF6B45';
  const BRAIN = '#F2B233';
  const TEAL_CORAL = '#3FBFB2';
  const FAN = '#D95F9A';
  const DEAD = '#7B8A80';

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
    const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
    const k = clamp(t, 0, 1);
    const r = Math.round(ar + (br - ar) * k);
    const g = Math.round(ag + (bg - ag) * k);
    const bl = Math.round(ab + (bb - ab) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fillRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
    roundRectPath(ctx, x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1.5;
      ctx.stroke();
    }
  }

  function fillCircle(ctx, x, y, r, fill, stroke, lineWidth) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1.5;
      ctx.stroke();
    }
  }

  function coralColor(healthy, zK, dead) {
    if (dead) return DEAD;
    return mixHex(BONE, healthy, clamp(zK, 0, 1));
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let cssW = 1200;
    let cssH = 820;
    let dpr = 1;

    function resize() {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.max(1, Math.round(w * nextDpr));
      const ph = Math.max(1, Math.round(h * nextDpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      cssW = w;
      cssH = h;
      dpr = nextDpr;
    }

    if (window.ResizeObserver && canvas.parentElement) {
      const ro = new ResizeObserver(resize);
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);
    resize();

    /* ---------- drawing parts ---------- */

    function drawBranch(ctx, x, y, len, angle, depth, color, widthScale) {
      if (depth <= 0 || len < 2) return;
      const nx = x + Math.cos(angle) * len;
      const ny = y + Math.sin(angle) * len;
      const lw = Math.max(2, (depth * 3.4 + 2) * widthScale);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.85)';
      ctx.lineWidth = lw + 2.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      if (depth === 1) {
        fillCircle(ctx, nx, ny, lw * 0.65 + 0.6, color === DEAD ? DEAD : '#FFF3DC', INK, 1.4);
        return;
      }
      const spread = 0.48 + (depth % 2) * 0.08;
      drawBranch(ctx, nx, ny, len * 0.72, angle - spread, depth - 1, color, widthScale);
      drawBranch(ctx, nx, ny, len * 0.76, angle + spread * 0.82, depth - 1, color, widthScale);
      if (depth > 2) drawBranch(ctx, nx, ny, len * 0.62, angle + 0.06, depth - 1, color, widthScale);
    }

    function drawFish(ctx, x, y, s, color, dir, t, phase) {
      ctx.save();
      ctx.translate(x, y + Math.sin(t * 2.2 + phase) * 3 * s);
      ctx.scale(dir * s, s);
      ctx.lineJoin = 'round';
      // tail
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-24, -9);
      ctx.lineTo(-24, 9);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      // body
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 9.5, 0, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();
      // fin
      ctx.beginPath();
      ctx.moveTo(-2, -7);
      ctx.lineTo(4, -15);
      ctx.lineTo(8, -6);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // eye
      fillCircle(ctx, 8, -2, 2.2, '#FFFDF6', INK, 1.2);
      fillCircle(ctx, 8.7, -2, 0.9, INK);
      ctx.restore();
    }

    function drawClam(ctx, x, y, size, shellK, t) {
      const open = 0.1 + Math.sin(t * 1.4) * 0.04;
      const shellColor = mixHex('#B7B2A8', '#FFE4D7', shellK);
      const ribColor = mixHex('#8B887F', '#E58A7B', shellK);

      ctx.save();
      ctx.translate(x, y);
      ctx.lineJoin = 'round';

      // bottom shell
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.quadraticCurveTo(-size * 0.9, size * 0.62, 0, size * 0.78);
      ctx.quadraticCurveTo(size * 0.9, size * 0.62, size, 0);
      ctx.quadraticCurveTo(0, size * 0.2, -size, 0);
      ctx.closePath();
      ctx.fillStyle = shellColor;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // top shell
      ctx.save();
      ctx.translate(0, -size * 0.06);
      ctx.rotate(-open);
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.quadraticCurveTo(-size * 0.85, -size * 0.78, 0, -size * 0.86);
      ctx.quadraticCurveTo(size * 0.85, -size * 0.78, size, 0);
      ctx.quadraticCurveTo(0, -size * 0.18, -size, 0);
      ctx.closePath();
      ctx.fillStyle = shellColor;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // ribs
      ctx.strokeStyle = ribColor;
      ctx.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.12);
        ctx.lineTo(i * size * 0.27, -size * 0.82);
        ctx.stroke();
      }
      ctx.restore();

      // cracks and pits when the shell is weak
      if (shellK < 0.86) {
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-size * 0.3, -size * 0.2);
        ctx.lineTo(-size * 0.16, -size * 0.46);
        ctx.lineTo(-size * 0.24, -size * 0.6);
        ctx.stroke();
        if (shellK < 0.7) {
          ctx.beginPath();
          ctx.moveTo(size * 0.24, -size * 0.16);
          ctx.lineTo(size * 0.36, -size * 0.42);
          ctx.stroke();
        }
      }
      if (shellK < 0.7) {
        const n = Math.round((0.7 - shellK) * 22) + 2;
        for (let i = 0; i < n; i++) {
          const px = (hash(i + 3) - 0.5) * size * 1.4;
          const py = -size * (0.2 + hash(i + 17) * 0.5);
          fillCircle(ctx, px, py, 1.6 + hash(i + 31) * 1.6, 'rgba(14, 42, 58, 0.55)');
        }
      }
      ctx.restore();
    }

    function draw(frame, params, timeSec) {
      if (!ctx || cssW < 2 || cssH < 2) return;
      const w = cssW;
      const h = cssH;
      const t = reducedMotion ? 0 : timeSec;
      const sun = clamp(params.sun == null ? 100 : params.sun, 60, 140);
      const sunK = (sun - 60) / 80;
      const flow = clamp(params.flow == null ? 70 : params.flow, 0, 100) / 100;
      const turbidity = clamp(params.runoff == null ? 0 : params.runoff, 0, 100) / 100;
      const ssta = params.ssta || 0;
      const zK = clamp(frame.z == null ? 100 : frame.z, 0, 100) / 100;
      const dead = !!frame.dead;
      const turf = clamp((frame.turf == null ? 5 : frame.turf) / 100, 0, 1);
      const shellK = clamp((frame.shell == null ? 100 : frame.shell), 0, 100) / 100;
      const surfaceY = h * 0.17;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* sky */
      const sky = ctx.createLinearGradient(0, 0, 0, surfaceY + 8);
      sky.addColorStop(0, '#8ED2E6');
      sky.addColorStop(1, mixHex('#FFF1C9', '#F4C38A', clamp((ssta - 1) / 3, 0, 1)));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, surfaceY + 12);

      /* sun */
      const sunX = w * 0.82;
      const sunY = h * 0.08;
      const sunR = Math.max(14, Math.min(w, h) * 0.042) + sunK * 5;
      fillCircle(ctx, sunX, sunY, sunR + 9 + sunK * 8, 'rgba(255, 216, 100, 0.32)');
      fillCircle(ctx, sunX, sunY, sunR, '#FFD24A', INK, 2);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 206, 80, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.25;
        const r1 = sunR + 6;
        const r2 = sunR + 12 + sunK * 9;
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(a) * r1, sunY + Math.sin(a) * r1);
        ctx.lineTo(sunX + Math.cos(a) * r2, sunY + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();

      /* a small cloud */
      ctx.save();
      ctx.globalAlpha = 0.75 - sunK * 0.25;
      fillCircle(ctx, w * 0.2, h * 0.075, 15, '#FFF8EA');
      fillCircle(ctx, w * 0.24, h * 0.06, 19, '#FFF8EA');
      fillCircle(ctx, w * 0.28, h * 0.078, 13, '#FFF8EA');
      ctx.restore();

      /* water */
      const waterTop = mixHex('#3EC3BC', '#7FA36A', turbidity * 0.55);
      const waterMid = mixHex('#1B8E9B', '#5B7C58', turbidity * 0.45);
      const waterDeep = mixHex('#0B3A56', '#274A3A', turbidity * 0.4);
      const water = ctx.createLinearGradient(0, surfaceY, 0, h);
      water.addColorStop(0, waterTop);
      water.addColorStop(0.55, waterMid);
      water.addColorStop(1, waterDeep);
      ctx.fillStyle = water;
      ctx.fillRect(0, surfaceY, w, h - surfaceY);

      /* heat tint */
      if (ssta > 1.2) {
        ctx.save();
        const heat = ctx.createLinearGradient(0, surfaceY, 0, h * 0.6);
        heat.addColorStop(0, 'rgba(255, 120, 60, ' + clamp((ssta - 1.2) * 0.05, 0, 0.2) + ')');
        heat.addColorStop(1, 'rgba(255, 120, 60, 0)');
        ctx.fillStyle = heat;
        ctx.fillRect(0, surfaceY, w, h * 0.6 - surfaceY);
        ctx.restore();
      }

      /* light beams */
      const beamAlpha = (0.05 + 0.15 * sunK) * (1 - turbidity * 0.45);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 236, 160, ' + beamAlpha + ')';
      for (let i = 0; i < 5; i++) {
        const bx = w * (0.12 + i * 0.19) + Math.sin(t * 0.4 + i) * 6;
        const broad = w * (0.035 + hash(i + 5) * 0.02);
        const slant = w * 0.09;
        ctx.beginPath();
        ctx.moveTo(bx, surfaceY + 2);
        ctx.lineTo(bx + broad, surfaceY + 2);
        ctx.lineTo(bx + broad - slant, h * 0.95);
        ctx.lineTo(bx - slant - broad * 0.5, h * 0.95);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      /* drifting particles */
      ctx.save();
      for (let i = 0; i < 24; i++) {
        const speed = 5 + flow * 48;
        const px = ((hash(i + 7) * w + t * speed) % (w + 20)) - 10;
        const py = surfaceY + 16 + hash(i + 51) * (h - surfaceY - 40) + Math.sin(t * 0.9 + i) * 4;
        const r = 1.1 + hash(i + 91) * 1.8;
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.14 + hash(i + 111) * 0.16) + ')';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      /* seabed */
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.86);
      ctx.quadraticCurveTo(w * 0.16, h * 0.8, w * 0.32, h * 0.84);
      ctx.quadraticCurveTo(w * 0.48, h * 0.72, w * 0.62, h * 0.8);
      ctx.quadraticCurveTo(w * 0.82, h * 0.84, w, h * 0.79);
      ctx.lineTo(w, h);
      ctx.closePath();
      const sand = ctx.createLinearGradient(0, h * 0.72, 0, h);
      sand.addColorStop(0, '#CDBB90');
      sand.addColorStop(1, '#9FA083');
      ctx.fillStyle = sand;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      /* wave surface */
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = surfaceY + Math.sin(x * 0.022 + t * (0.7 + flow * 2.4)) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      /* reef mound */
      ctx.beginPath();
      ctx.ellipse(w * 0.45, h * 0.79, w * 0.25, h * 0.075, 0, 0, TAU);
      ctx.fillStyle = '#6E7F79';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      /* turf algae on open rock when stressed */
      if (turf > 0.02 && (dead || zK < 0.55)) {
        const n = Math.round(turf * 34);
        ctx.save();
        for (let i = 0; i < n; i++) {
          const ax = w * 0.2 + hash(i + 13) * w * 0.5;
          const ay = h * 0.79 + (hash(i + 29) - 0.35) * h * 0.06;
          fillCircle(ctx, ax, ay, 2 + hash(i + 43) * 3.2, 'rgba(86, 150, 70, 0.72)');
        }
        ctx.restore();
      }

      /* tube coral cluster (left) */
      const tubeColor = coralColor(TEAL_CORAL, zK, dead);
      const tubes = [
        { x: w * 0.225, y: h * 0.78, wd: w * 0.022, ht: h * 0.06 },
        { x: w * 0.245, y: h * 0.775, wd: w * 0.02, ht: h * 0.075 },
        { x: w * 0.263, y: h * 0.78, wd: w * 0.018, ht: h * 0.05 }
      ];
      tubes.forEach(function (tb) {
        fillRoundRect(ctx, tb.x, tb.y - tb.ht, tb.wd, tb.ht, tb.wd * 0.45, tubeColor, INK, 2.2);
        fillCircle(ctx, tb.x + tb.wd / 2, tb.y - tb.ht, tb.wd * 0.32, 'rgba(14, 42, 58, 0.28)');
      });

      /* branching coral */
      const branchColor = coralColor(CORAL, zK, dead);
      const scale = Math.min(w, h) / 760;
      drawBranch(ctx, w * 0.36, h * 0.79, 46 * scale, -Math.PI / 2 - 0.12, 3, branchColor, scale);

      /* brain coral */
      const brainColor = coralColor(BRAIN, zK, dead);
      const bx = w * 0.485;
      const by = h * 0.775;
      const brx = w * 0.075;
      const bry = h * 0.055;
      ctx.beginPath();
      ctx.ellipse(bx, by, brx, bry, 0, Math.PI, TAU);
      ctx.closePath();
      ctx.fillStyle = brainColor;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = dead ? 'rgba(14, 42, 58, 0.35)' : mixHex('#8A5A0E', '#C98A00', zK * 0.7);
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) {
        const yy = by - bry * (0.25 + i * 0.22);
        ctx.beginPath();
        ctx.moveTo(bx - brx * 0.72, yy + 3);
        ctx.bezierCurveTo(bx - brx * 0.3, yy - 5, bx + brx * 0.05, yy + 6, bx + brx * 0.32, yy - 2);
        ctx.bezierCurveTo(bx + brx * 0.48, yy - 5, bx + brx * 0.6, yy + 2, bx + brx * 0.72, yy);
        ctx.stroke();
      }
      ctx.restore();

      /* sea fan (right) */
      const fanColor = coralColor(FAN, zK, dead);
      const fx = w * 0.615;
      const fy = h * 0.785;
      const sway = Math.sin(t * (0.9 + flow * 2.2)) * (0.03 + flow * 0.09);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(sway);
      ctx.lineCap = 'round';
      const fanLen = h * 0.2;
      for (let i = -2; i <= 2; i++) {
        const a = -Math.PI / 2 + i * 0.32;
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * fanLen * (0.88 + (i === 0 ? 0.12 : 0)), Math.sin(a) * fanLen * (0.88 + (i === 0 ? 0.12 : 0)));
        ctx.stroke();
        ctx.strokeStyle = fanColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * fanLen * (0.88 + (i === 0 ? 0.12 : 0)), Math.sin(a) * fanLen * (0.88 + (i === 0 ? 0.12 : 0)));
        ctx.stroke();
      }
      ctx.strokeStyle = fanColor;
      ctx.lineWidth = 1.8;
      for (let r = 0.35; r <= 0.8; r += 0.22) {
        ctx.beginPath();
        ctx.arc(0, 0, fanLen * r, -Math.PI / 2 - 0.7, -Math.PI / 2 + 0.7);
        ctx.stroke();
      }
      ctx.restore();

      /* clam shell */
      drawClam(ctx, w * 0.8, h * 0.82, Math.min(w, h) * 0.075, shellK, t);

      /* fish */
      const fishSpeed = 8 + flow * 34;
      const fish = [
        { base: 0.28, y: h * 0.34, s: 0.9 * scale + 0.25, color: '#FFC83D', phase: 0.4 },
        { base: 0.68, y: h * 0.46, s: 0.8 * scale + 0.2, color: '#FF8A5B', phase: 2.1 },
        { base: 0.5, y: h * 0.56, s: 0.7 * scale + 0.2, color: '#7FE3D8', phase: 4.2 }
      ];
      fish.forEach(function (f, i) {
        const span = w + 160;
        const raw = ((f.base * span + t * fishSpeed * (i % 2 === 0 ? 1 : -1)) % span + span) % span;
        const dir = i % 2 === 0 ? 1 : -1;
        const x = dir === 1 ? raw - 80 : w + 80 - raw;
        drawFish(ctx, x, f.y + Math.sin(t * 0.5 + i) * 6, f.s * (w < 520 ? 0.78 : 1.05), f.color, dir, t, f.phase);
      });

      /* soft vignette */
      const vig = ctx.createLinearGradient(0, h * 0.72, 0, h);
      vig.addColorStop(0, 'rgba(8, 35, 54, 0)');
      vig.addColorStop(1, 'rgba(8, 35, 54, 0.28)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
    }

    return { resize: resize, draw: draw };
  }

  window.ReefScene = { create: create };
})();
