/* Swimmy Science — Dive Lab canvas scene
 * Two stages: density dive (water column + probe) and currents (coast map + cross-section).
 */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const INK = '#0E2A3A';
  const M = window.DiveModel;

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

  function fillRound(ctx, x, y, w, h, r, fill, stroke, lw) {
    roundRectPath(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function label(ctx, text, x, y, opts) {
    const o = opts || {};
    ctx.save();
    ctx.font = (o.weight || 500) + ' ' + (o.size || 10) + 'px "DM Mono", ui-monospace, monospace';
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'middle';
    if (o.bg) {
      const m = ctx.measureText(text);
      const tw = m.width + 12;
      const th = (o.size || 10) + 9;
      let bx = x - 6;
      if (o.align === 'center') bx = x - tw / 2;
      else if (o.align === 'right') bx = x - tw + 6;
      const by = y - th / 2;
      fillRound(ctx, bx, by, tw, th, 6, o.bg, o.border || null, 1.4);
    }
    ctx.fillStyle = o.color || '#FFF8EA';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function arrow(ctx, x1, y1, x2, y2, color, width, head) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    const hd = head || 9;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - ux * hd * 0.7, y2 - uy * hd * 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * hd - uy * hd * 0.55, y2 - uy * hd + ux * hd * 0.55);
    ctx.lineTo(x2 - ux * hd + uy * hd * 0.55, y2 - uy * hd - ux * hd * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function waveLine(ctx, x0, x1, y, amp, freq, phase, color, width) {
    ctx.save();
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 6) {
      const yy = y + Math.sin(x * freq + phase) * amp;
      if (x === x0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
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
      const ro = new ResizeObserver(function () { resize(); });
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);
    resize();

    /* ============================ density dive ============================ */

    function drawDensity(v, t) {
      const w = cssW;
      const h = cssH;
      const floor = Math.max(20, v.floor || 250);
      const skyH = h * 0.095;
      const surfaceY = skyH;
      const bedY = h * 0.89;
      const depthSpan = Math.max(1, bedY - surfaceY);

      function yAt(depth) {
        return surfaceY + clamp(depth / floor, 0, 1) * depthSpan;
      }

      // sky
      const sky = ctx.createLinearGradient(0, 0, 0, skyH + 8);
      sky.addColorStop(0, '#8ED2E6');
      sky.addColorStop(1, '#FFF1C9');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, skyH + 10);

      // sun
      const sunX = w * 0.82;
      const sunY = skyH * 0.46;
      circle(ctx, sunX, sunY, 14, '#FFD24A', INK, 2);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 206, 80, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + t * 0.15;
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(a) * 18, sunY + Math.sin(a) * 18);
        ctx.lineTo(sunX + Math.cos(a) * 24, sunY + Math.sin(a) * 24);
        ctx.stroke();
      }
      ctx.restore();

      // water gradient depends on surface temperature
      const tempK = clamp(((v.temp == null ? 20 : v.temp) - 4) / 26, 0, 1);
      const topCol = mixHex('#1E7E9E', '#39C3B8', tempK);
      const midCol = mixHex('#0E4B70', '#178798', tempK);
      const water = ctx.createLinearGradient(0, surfaceY, 0, h);
      water.addColorStop(0, topCol);
      water.addColorStop(0.45, midCol);
      water.addColorStop(1, '#061B2E');
      ctx.fillStyle = water;
      ctx.fillRect(0, surfaceY, w, h - surfaceY);

      // depth zones (sunlight 0-200, twilight 200-1000, midnight 1000+)
      function band(d0, d1, color) {
        const a = yAt(Math.min(d0, floor));
        const b = yAt(Math.min(d1, floor));
        if (b > a + 1) {
          ctx.fillStyle = color;
          ctx.fillRect(0, a, w, b - a);
        }
      }
      band(200, 1000, 'rgba(4, 18, 36, 0.20)');
      band(1000, 100000, 'rgba(2, 10, 24, 0.34)');

      // zone labels
      const zones = [
        { name: 'SUNLIGHT ZONE · 0–200 m', d0: 0, d1: 200 },
        { name: 'TWILIGHT ZONE · 200–1000 m', d0: 200, d1: 1000 },
        { name: 'MIDNIGHT ZONE · 1000 m+', d0: 1000, d1: 99999 }
      ];
      const zoneLabelYs = [];
      zones.forEach(function (z) {
        const a = yAt(Math.max(0, Math.min(z.d0, floor)));
        const b = yAt(Math.min(z.d1, floor));
        if (b - a > 26) {
          zoneLabelYs.push(a + 13);
          label(ctx, z.name, w - 10, a + 13, { align: 'right', size: 9, color: 'rgba(255,248,234,0.72)' });
        }
      });

      // light beams near the surface
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const bx = w * (0.1 + i * 0.2);
        const broad = w * 0.055;
        const slant = w * 0.07;
        const grad = ctx.createLinearGradient(0, surfaceY, 0, surfaceY + depthSpan * 0.42);
        grad.addColorStop(0, 'rgba(255, 236, 160, 0.20)');
        grad.addColorStop(1, 'rgba(255, 236, 160, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, surfaceY + 2);
        ctx.lineTo(bx + broad, surfaceY + 2);
        ctx.lineTo(bx + broad - slant, surfaceY + depthSpan * 0.45);
        ctx.lineTo(bx - slant - broad * 0.4, surfaceY + depthSpan * 0.45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // thermocline band
      const thermo = v.thermo == null ? 60 : v.thermo;
      const thermoTop = Math.min(thermo, floor);
      const thermoBottom = Math.min(thermo + (M ? M.THERMO_WIDTH : 60), floor);
      if (thermoBottom > surfaceY && thermoTop < floor) {
        const y1 = yAt(thermoTop);
        const y2 = yAt(thermoBottom);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 200, 61, 0.16)';
        ctx.fillRect(0, y1, w, Math.max(4, y2 - y1));
        waveLine(ctx, 0, w, y1, 4, 0.03, t * 1.2, 'rgba(255, 214, 90, 0.95)', 3);
        waveLine(ctx, 0, w, y2, 4, 0.03, t * 1.2 + 1.4, 'rgba(255, 214, 90, 0.75)', 2);
        if (y2 - y1 > 22) {
          const midY = (y1 + y2) / 2;
          label(ctx, 'THERMOCLINE · ' + Math.round(thermoTop) + '–' + Math.round(thermoBottom) + ' m', w * 0.5, midY, {
            align: 'center', size: 9.5, color: '#FFF3C4', bg: 'rgba(8, 35, 54, 0.55)'
          });
          label(ctx, (v.temp == null ? 20 : v.temp) + ' °C', 10, y1 - 10, { size: 9.5, color: 'rgba(255,248,234,0.85)' });
          label(ctx, '4 °C', 10, y2 + 9, { size: 9.5, color: 'rgba(255,248,234,0.85)' });
        }
        ctx.restore();
      }

      // drifting particles
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const px = ((hash(i + 5) * w + t * 8) % (w + 20)) - 10;
        const py = surfaceY + 12 + hash(i + 29) * (bedY - surfaceY - 10) + Math.sin(t * 0.8 + i) * 3;
        circle(ctx, px, py, 1.1 + hash(i + 53) * 1.6, 'rgba(255,255,255,' + (0.10 + hash(i + 71) * 0.14) + ')');
      }
      ctx.restore();

      // sea floor
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, bedY + 4);
      ctx.quadraticCurveTo(w * 0.2, bedY - 6, w * 0.42, bedY + 2);
      ctx.quadraticCurveTo(w * 0.68, bedY + 8, w * 0.86, bedY - 3);
      ctx.lineTo(w, bedY + 4);
      ctx.lineTo(w, h);
      ctx.closePath();
      const sand = ctx.createLinearGradient(0, bedY, 0, h);
      sand.addColorStop(0, '#B7A57C');
      sand.addColorStop(1, '#6F7C72');
      ctx.fillStyle = sand;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      label(ctx, 'SEA FLOOR · ' + Math.round(floor) + ' m', 10, h - 64, { size: 9.5, color: '#FFF8EA', bg: 'rgba(8, 35, 54, 0.55)' });

      // probe position
      const depth = clamp(v.depth == null ? 0 : v.depth, 0, floor);
      const bob = (depth < 0.5 && (v.v || 0) === 0) ? Math.sin(t * 1.8) * 3 : 0;
      const px = w * 0.44;
      const py = yAt(depth) - 26 + bob;
      const scale = clamp(Math.min(w, h) / 560, 0.7, 1.3);
      const tilt = clamp((v.v || 0) * 0.004, -0.22, 0.22);

      // cable from surface to probe
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, surfaceY - 2);
      ctx.lineTo(px, Math.max(surfaceY + 2, py - 8));
      ctx.stroke();
      ctx.restore();

      // probe
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);
      ctx.lineJoin = 'round';

      // sonar/light cone
      const cone = ctx.createLinearGradient(0, 26, 0, 110);
      cone.addColorStop(0, 'rgba(255, 224, 120, 0.28)');
      cone.addColorStop(1, 'rgba(255, 224, 120, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(-12, 30);
      ctx.lineTo(12, 30);
      ctx.lineTo(42, 112);
      ctx.lineTo(-42, 112);
      ctx.closePath();
      ctx.fill();

      // fins
      ctx.fillStyle = '#E5461F';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-18, 6);
      ctx.lineTo(-30, 20);
      ctx.lineTo(-18, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18, 6);
      ctx.lineTo(30, 20);
      ctx.lineTo(18, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // body
      fillRound(ctx, -20, -30, 40, 58, 16, '#FFC83D', INK, 2.4);
      // top cap
      fillRound(ctx, -14, -38, 28, 12, 6, '#FF5E3A', INK, 2.2);
      // porthole
      circle(ctx, 0, -8, 12, '#BFEFF0', INK, 2.2);
      circle(ctx, 0, -8, 7, '#17A6A0', INK, 1.6);
      circle(ctx, -3, -11, 2.4, 'rgba(255,255,255,0.85)');
      // panel lights
      circle(ctx, -9, 12, 2.6, '#FF5E3A', INK, 1.2);
      circle(ctx, 0, 12, 2.6, '#7FE3D8', INK, 1.2);
      circle(ctx, 9, 12, 2.6, '#FFF8EA', INK, 1.2);

      // ballast block under probe (size shows ballast)
      const ballast = clamp(v.ballast == null ? 0.65 : v.ballast, 0, 1.2);
      const bw = 16 + ballast * 26;
      fillRound(ctx, -bw / 2, 27, bw, 10, 4, '#244556', INK, 2);
      ctx.restore();

      // depth tag near probe
      const tagText = depth.toFixed(1) + ' m · ' + (v.pressureAtm == null ? 1 : v.pressureAtm).toFixed(1) + ' atm';
      const tagY = Math.max(surfaceY + 16, Math.min(bedY - 16, yAt(depth)));
      const tagX = px + 46 * scale;
      let tagCenterY = tagY - 30;
      if (w < 520) {
        for (let zi = 0; zi < zoneLabelYs.length; zi++) {
          if (Math.abs(tagCenterY - zoneLabelYs[zi]) < 20) tagCenterY = zoneLabelYs[zi] + 24;
        }
        tagCenterY = Math.min(bedY - 22, Math.max(surfaceY + 46, tagCenterY));
      }
      label(ctx, tagText, tagX, tagCenterY, { align: 'left', size: 10, color: '#FFF8EA', bg: 'rgba(8, 35, 54, 0.86)', border: 'rgba(255,248,234,0.4)' });

      // outcome markers
      if (v.outcome === 'floor' && depth >= floor - 0.5) {
        label(ctx, 'ON THE FLOOR', px, py - 70 * scale, { align: 'center', size: 9.5, color: '#0E2A3A', bg: '#FFC83D', border: INK });
      } else if (v.outcome === 'hover') {
        label(ctx, 'HOLDING DEPTH', px, py - 70 * scale, { align: 'center', size: 9.5, color: '#0E2A3A', bg: '#FFC83D', border: INK });
      }

      // surface wave line
      waveLine(ctx, 0, w, surfaceY, 3, 0.025, t * 1.2, 'rgba(255,248,234,0.85)', 2.6);

      // subtle vignette
      const vig = ctx.createLinearGradient(0, h * 0.7, 0, h);
      vig.addColorStop(0, 'rgba(4, 20, 34, 0)');
      vig.addColorStop(1, 'rgba(4, 20, 34, 0.28)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
    }

    /* ============================== currents ============================== */

    function drawCurrents(v, t) {
      const w = cssW;
      const h = cssH;
      const wind = clamp(v.wind == null ? 12 : v.wind, 0, 30);
      const hemisphere = v.hemisphere === 'south' ? 'south' : 'north';
      const coast = v.coast === 'east' ? 'east' : 'west';
      const toward = v.toward === 'north' ? 'north' : 'south';
      const upwell = M ? M.computeCurrentsIdeal({ wind: wind, hemisphere: hemisphere, coast: coast, toward: toward }) : null;
      const cx = upwell ? upwell.cx : 0.7;
      const cy = upwell ? upwell.cy : -0.7;
      const up = clamp(v.upwell == null ? 0 : v.upwell, 0, 100);
      const down = clamp(v.downwell == null ? 0 : v.downwell, 0, 100);
      const bloom = clamp(v.bloom == null ? 0 : v.bloom, 0, 100);
      const sst = v.sst == null ? (M ? M.START_SST : 26) : v.sst;
      const turn = hemisphere === 'south' ? 'left' : 'right';

      const mapH = h * 0.5;

      /* ---------- top: coast map ---------- */
      const sea = ctx.createLinearGradient(0, 0, 0, mapH);
      sea.addColorStop(0, '#2CAFC1');
      sea.addColorStop(1, '#147A99');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, w, mapH);

      // subtle map grid
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += w / 10) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, mapH);
        ctx.stroke();
      }
      for (let gy = 0; gy < mapH; gy += mapH / 5) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();

      // land on right for a west coast, on left for an east coast
      const landW = w * (coast === 'west' ? 0.76 : 0.24);
      ctx.save();
      ctx.beginPath();
      if (coast === 'west') {
        ctx.moveTo(w, 0);
        ctx.lineTo(landW + 24, 0);
        ctx.bezierCurveTo(landW - 12, mapH * 0.2, landW + 26, mapH * 0.42, landW - 6, mapH * 0.62);
        ctx.bezierCurveTo(landW - 22, mapH * 0.8, landW + 12, mapH * 0.92, landW - 16, mapH);
        ctx.lineTo(w, mapH);
        ctx.closePath();
      } else {
        ctx.moveTo(0, 0);
        ctx.lineTo(landW - 24, 0);
        ctx.bezierCurveTo(landW + 12, mapH * 0.2, landW - 26, mapH * 0.42, landW + 6, mapH * 0.62);
        ctx.bezierCurveTo(landW + 22, mapH * 0.8, landW - 12, mapH * 0.92, landW + 16, mapH);
        ctx.lineTo(0, mapH);
        ctx.closePath();
      }
      const land = ctx.createLinearGradient(0, 0, 0, mapH);
      land.addColorStop(0, '#9BCB7A');
      land.addColorStop(1, '#6EA765');
      ctx.fillStyle = land;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
      const compact = w < 520;
      label(ctx, 'COAST · LAND', coast === 'west' ? w - 12 : 12, 54, { align: coast === 'west' ? 'right' : 'left', size: 9, color: INK });

      // compass
      const compX = w - 28;
      const compY = mapH - 28;
      circle(ctx, compX, compY, 17, 'rgba(255,253,246,0.88)', INK, 1.8);
      ctx.save();
      ctx.fillStyle = '#E5461F';
      ctx.beginPath();
      ctx.moveTo(compX, compY - 12);
      ctx.lineTo(compX - 5, compY + 2);
      ctx.lineTo(compX + 5, compY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      label(ctx, 'N', compX, compY - 20, { align: 'center', size: 8, color: '#FFF8EA' });

      // wind arrows in the ocean part
      const seaRight = coast === 'west' ? landW - 34 : w - 10;
      const seaLeft = coast === 'west' ? 10 : landW + 34;
      const seaMid = (seaLeft + seaRight) / 2;
      const wy = toward === 'north' ? -1 : 1;
      const windLen = compact ? 14 + wind * 1.3 : 22 + wind * 2.1;
      const arrowMidY = compact ? mapH * 0.63 : mapH * 0.52;
      for (let i = 0; i < 3; i++) {
        const ax = seaLeft + (seaRight - seaLeft) * (0.16 + i * 0.18);
        const ay = arrowMidY;
        const pulse = wind > 0 ? Math.sin(t * 2 + i) * 2 : 0;
        // ink underlay for readability
        arrow(ctx, ax, ay - wy * windLen / 2 + pulse, ax, ay + wy * windLen / 2 + pulse, 'rgba(14,42,58,0.55)', 6, 12);
        arrow(ctx, ax, ay - wy * windLen / 2 + pulse, ax, ay + wy * windLen / 2 + pulse, '#FFF8EA', 3.2, 11);
      }

      // surface current arrows (rotated 45 degrees)
      const curLen = compact
        ? 14 + clamp(v.surfaceCurrent == null ? 0.03 * wind : v.surfaceCurrent, 0, 1) * 40
        : 22 + clamp(v.surfaceCurrent == null ? 0.03 * wind : v.surfaceCurrent, 0, 1) * 60;
      // draw a few arrows across the sea showing Ekman transport direction
      for (let i = 0; i < 3; i++) {
        const bx = seaLeft + (seaRight - seaLeft) * (0.24 + i * 0.24);
        const by = compact ? mapH * 0.70 : mapH * 0.78;
        const ex = bx + cx * curLen * 0.6;
        const ey = by - cy * curLen * 0.6;
        arrow(ctx, bx, by, ex, ey, INK, 5.5, 11);
        arrow(ctx, bx, by, ex, ey, '#FF5E3A', 3.2, 10);
      }
      label(ctx, 'SURFACE CURRENT · 45° ' + turn.toUpperCase() + ' OF WIND', seaMid, compact ? mapH * 0.83 : mapH * 0.92, {
        align: 'center', size: 9, color: '#FFF8EA', bg: 'rgba(8, 35, 54, 0.72)'
      });

      // Ekman spiral inset
      const spR = compact ? 22 : 30;
      const spX = coast === 'west' ? Math.max(46, seaLeft + 46) : Math.min(w - 46, seaRight - 46);
      const spY = compact ? 86 : mapH * 0.3;
      ctx.save();
      circle(ctx, spX, spY, spR + 12, 'rgba(8, 35, 54, 0.62)', 'rgba(255,248,234,0.45)', 1.4);
      ctx.restore();
      label(ctx, 'EKMAN SPIRAL', spX, spY - spR - (compact ? 8 : 2), { align: 'center', size: 8, color: '#FFF8EA' });
      const windLabelX = compact ? clamp((spX + spR + seaRight) / 2, 70, w - 70) : seaMid;
      label(ctx, 'WIND ' + wind + ' m/s ' + toward, windLabelX, compact ? 74 : 58, { align: 'center', size: 9.5, color: INK, bg: 'rgba(255,253,246,0.86)', border: INK });
      const dirSign = hemisphere === 'south' ? -1 : 1; // right turn = clockwise on screen
      for (let i = 0; i < 4; i++) {
        const ang = (toward === 'north' ? -Math.PI / 2 : Math.PI / 2) + dirSign * (Math.PI / 4) * (0.5 + i * 0.5);
        const len = spR * (1 - i * 0.16);
        const ox = spX + Math.cos(ang + dirSign * 0.2) * 4;
        const oy = spY + Math.sin(ang + dirSign * 0.2) * 4;
        const alpha = 1 - i * 0.16;
        ctx.save();
        ctx.globalAlpha = alpha;
        arrow(ctx, spX, spY, spX + Math.cos(ang) * len, spY + Math.sin(ang) * len, i === 0 ? '#FFC83D' : '#7FE3D8', 2.6, 8);
        ctx.restore();
      }

      // map caption
      label(ctx, hemisphere === 'north' ? 'NORTHERN HEMISPHERE' : 'SOUTHERN HEMISPHERE', 12, compact ? mapH - 13 : mapH - 14, {
        size: 9, color: '#FFF8EA', bg: 'rgba(8, 35, 54, 0.72)'
      });

      /* ---------- bottom: water cross-section ---------- */
      const secY = mapH + 6;
      const secH = h - secY;
      const surfY = secY + secH * 0.16;
      const botY = h;

      const water = ctx.createLinearGradient(0, surfY, 0, botY);
      water.addColorStop(0, mixHex('#167E9B', '#3CC4BC', clamp((sst - 18) / 12, 0, 1)));
      water.addColorStop(0.5, '#0E4B70');
      water.addColorStop(1, '#061B2E');
      ctx.fillStyle = water;
      ctx.fillRect(0, secY, w, secH);
      // thin sky above surface
      const sky = ctx.createLinearGradient(0, secY, 0, surfY);
      sky.addColorStop(0, '#8ED2E6');
      sky.addColorStop(1, '#FFF1C9');
      ctx.fillStyle = sky;
      ctx.fillRect(0, secY, w, surfY - secY);
      circle(ctx, w * 0.14, secY + (surfY - secY) * 0.5, 11, '#FFD24A', INK, 1.8);

      // cold deep layer
      const coldY = surfY + (botY - surfY) * 0.55;
      ctx.fillStyle = 'rgba(2, 14, 30, 0.34)';
      ctx.fillRect(0, coldY, w, botY - coldY);
      waveLine(ctx, 0, w, coldY, 4, 0.028, t * 0.9, 'rgba(255, 214, 90, 0.55)', 2);
      label(ctx, 'THERMOCLINE', 10, coldY - 12, { size: 8.5, color: 'rgba(255, 248, 234, 0.8)' });

      // coast cliff in the cross-section (same side as the map)
      const cliffW = w * 0.13;
      const cliffX = coast === 'west' ? w - cliffW : 0;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cliffX, surfY - 2);
      ctx.lineTo(cliffX + cliffW * 0.7, surfY - 2);
      ctx.lineTo(cliffX + cliffW * 0.7, surfY + (botY - surfY) * 0.22);
      ctx.lineTo(cliffX + cliffW, surfY + (botY - surfY) * 0.5);
      ctx.lineTo(cliffX + cliffW, botY);
      ctx.lineTo(cliffX, botY);
      ctx.closePath();
      ctx.fillStyle = '#6F8F72';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
      label(ctx, 'COAST', cliffX + cliffW / 2, surfY + 12, { align: 'center', size: 8.5, color: '#FFF8EA', bg: 'rgba(14,42,58,0.6)' });

      // surface line
      waveLine(ctx, 0, w, surfY, 3, 0.03, t * 1.4, 'rgba(255, 248, 234, 0.85)', 2.6);

      // cold water layer label
      label(ctx, 'COLD DEEP WATER · 4 °C', coast === 'west' ? 10 : w - 10, botY - 64, {
        align: coast === 'west' ? 'left' : 'right', size: 9, color: 'rgba(255,248,234,0.92)', bg: 'rgba(8, 35, 54, 0.45)'
      });

      // SST and bloom readouts
      label(ctx, 'SST ' + sst.toFixed(1) + ' °C', 12, surfY + 18, { size: 10, color: '#FFF8EA', bg: 'rgba(8, 35, 54, 0.78)', border: 'rgba(255,248,234,0.35)' });
      if (bloom > 2) {
        label(ctx, 'BLOOM ' + bloom.toFixed(0) + '%', coast === 'west' ? cliffX - 12 : cliffX + cliffW + 12, surfY + 18, {
          align: coast === 'west' ? 'right' : 'left', size: 10, color: '#0E2A3A', bg: '#C7F064', border: INK
        });
      }

      // plankton bloom dots near the surface (more with bloom)
      const dotCount = Math.round((bloom / 100) * 46);
      ctx.save();
      for (let i = 0; i < dotCount; i++) {
        const px = hash(i + 11) * (w - cliffW - 10) + (coast === 'west' ? 5 : cliffW + 5);
        const py = surfY + 26 + hash(i + 37) * (botY - surfY) * 0.34 + Math.sin(t * 1.6 + i) * 4;
        circle(ctx, px, py, 1.6 + hash(i + 59) * 2, 'rgba(199, 240, 100, 0.85)');
      }
      ctx.restore();

      // upwelling / downwelling arrows
      const nearCoastX = coast === 'west' ? cliffX - 26 : cliffX + cliffW + 26;
      const dirIn = coast === 'west' ? -1 : 1;
      if (up > 4) {
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.65 * (up / 100);
        for (let i = 0; i < 3; i++) {
          const ax = nearCoastX + dirIn * (18 + i * 26);
          const ay0 = coldY + 26 + i * 10;
          const ay1 = surfY + 44;
          const wob = Math.sin(t * 2 + i) * 3;
          arrow(ctx, ax + wob, ay0, ax, ay1, INK, 6, 13);
          arrow(ctx, ax + wob, ay0, ax, ay1, '#7FE3D8', 3.2, 11);
        }
        ctx.restore();
        label(ctx, 'COLD NUTRIENTS RISE', coast === 'west' ? w - 12 : 12, coldY - 28, {
          align: coast === 'west' ? 'right' : 'left', size: 9.5, color: '#0E2A3A', bg: '#7FE3D8', border: INK
        });
      } else if (down > 4) {
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.65 * (down / 100);
        for (let i = 0; i < 3; i++) {
          const ax = nearCoastX + dirIn * (26 + i * 24);
          const ay1 = coldY + 34 + i * 10;
          const ay0 = surfY + 44;
          const wob = Math.sin(t * 2 + i) * 3;
          arrow(ctx, ax, ay0, ax + wob, ay1, INK, 6, 13);
          arrow(ctx, ax, ay0, ax + wob, ay1, '#FFC83D', 3.2, 11);
        }
        ctx.restore();
        label(ctx, 'WARM WATER SINKS', coast === 'west' ? w - 12 : 12, coldY - 28, {
          align: coast === 'west' ? 'right' : 'left', size: 9.5, color: '#0E2A3A', bg: '#FFC83D', border: INK
        });
      }
    }

    function draw(view, timeSec) {
      if (!ctx || cssW < 2 || cssH < 2 || !view) return;
      const t = reducedMotion ? 0 : (timeSec || 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      if (view.stage === 'currents') drawCurrents(view, t);
      else drawDensity(view, t);
    }

    return { resize: resize, draw: draw };
  }

  window.DiveScene = { create: create };
})();
