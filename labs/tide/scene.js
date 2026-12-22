/* Swimmy Science — Tide Lab canvas scene: a bay between a rocky shore and a grunion beach */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const INK = '#0E2A3A';

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
    const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
    const k = clamp(t, 0, 1);
    return 'rgb(' + Math.round(ar + (br - ar) * k) + ',' + Math.round(ag + (bg - ag) * k) + ',' + Math.round(ab + (bb - ab) * k) + ')';
  }

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke, lw) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  /** Moon disc drawn strip by strip so the lit side faces the Sun. */
  function drawMoon(ctx, cx, cy, r, phaseIndex) {
    const theta = TAU * (phaseIndex / 8);
    const cosT = Math.cos(theta);
    const waxing = Math.sin(theta) >= 0; // lit side: right while waxing
    ctx.save();
    // glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 3.2);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.35)');
    glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 3.2, 0, TAU);
    ctx.fill();
    // dark disc
    circle(ctx, cx, cy, r, '#233452', INK, 2.5);
    // lit strips
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1, 0, TAU);
    ctx.clip();
    ctx.fillStyle = '#FFF1C4';
    const step = 2;
    for (let y = -r; y <= r; y += step) {
      const halfW = Math.sqrt(Math.max(0, r * r - y * y));
      let x0;
      let x1;
      if (cosT >= 0) {
        // crescent: lit sliver on the lit side
        x0 = halfW * cosT;
        x1 = halfW;
      } else {
        // gibbous: lit from terminator to the lit edge
        x0 = -halfW * (-cosT);
        x1 = halfW;
      }
      if (!waxing) {
        const nx0 = -x1;
        const nx1 = -x0;
        x0 = nx0;
        x1 = nx1;
      }
      ctx.fillRect(cx + x0, cy + y, Math.max(0.6, x1 - x0), step + 0.4);
    }
    // soft craters on the lit part
    ctx.globalAlpha = 0.22;
    circle(ctx, cx - r * 0.2, cy - r * 0.18, r * 0.16, '#B79B62');
    circle(ctx, cx + r * 0.18, cy + r * 0.22, r * 0.2, '#B79B62');
    circle(ctx, cx + r * 0.3, cy - r * 0.3, r * 0.1, '#B79B62');
    ctx.restore();
    ctx.restore();
  }

  function drawFish(ctx, x, y, s, wiggle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wiggle);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3.2, 0, 0, TAU);
    ctx.fillStyle = '#E9F4F4';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-13, -3.4);
    ctx.lineTo(-13, 3.4);
    ctx.closePath();
    ctx.fillStyle = '#BFE3E3';
    ctx.fill();
    ctx.stroke();
    circle(ctx, 5.5, -0.6, 0.9, INK);
    ctx.restore();
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let cssW = 1000;
    let cssH = 700;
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
      new ResizeObserver(resize).observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);
    resize();

    function draw(frame, params, timeSec) {
      if (!ctx || cssW < 2 || cssH < 2) return;
      const w = cssW;
      const h = cssH;
      const t = reducedMotion ? 0 : timeSec;
      const horizonY = h * 0.46;
      const meanY = horizonY + (h - horizonY) * 0.48;
      const halfSpring = Math.max(0.6, params.springHalf || 1.7);
      const ampPx = (h - horizonY) * 0.29;
      const level = frame.level == null ? 0 : frame.level;
      const waterY = meanY - (level / halfSpring) * ampPx;
      const phaseIndex = frame.phaseIndex == null ? 0 : frame.phaseIndex;
      const theta = TAU * (phaseIndex / 8);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* ---------- twilight sky ---------- */
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#0F1B42');
      sky.addColorStop(0.55, '#2A3F71');
      sky.addColorStop(0.82, '#A65E74');
      sky.addColorStop(1, '#F29A68');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY + 2);

      /* stars */
      ctx.save();
      for (let i = 0; i < 34; i++) {
        const sx = hash(i + 3) * w;
        const sy = hash(i + 47) * horizonY * 0.72;
        const tw = 0.55 + 0.45 * Math.sin(t * 1.3 + i * 1.7);
        circle(ctx, sx, sy, 0.8 + hash(i + 91) * 1.3, 'rgba(255, 246, 220, ' + (0.35 + 0.55 * tw) + ')');
      }
      ctx.restore();

      /* sun low on the right horizon */
      const sunX = w * 0.86;
      const sunY = horizonY - h * 0.05;
      const sunR = Math.max(16, Math.min(w, h) * 0.062);
      const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 4);
      sunGlow.addColorStop(0, 'rgba(255, 196, 110, 0.65)');
      sunGlow.addColorStop(1, 'rgba(255, 196, 110, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 4, 0, TAU);
      ctx.fill();
      circle(ctx, sunX, sunY, sunR, '#FFC85A', INK, 2.4);
      /* moon on an arc: new near the Sun, first quarter high, full opposite */
      const moonR = Math.max(15, Math.min(w, h) * 0.056);
      const baseArcY = horizonY - h * 0.05;
      const arcPeak = Math.min(h * 0.38, Math.max(20, baseArcY - moonR - 24));
      const arcX = w * 0.5 + Math.cos(theta) * w * 0.25;
      const arcY = baseArcY - Math.max(0, Math.sin(theta)) * arcPeak;
      drawMoon(ctx, arcX, arcY, moonR, phaseIndex);
      ctx.fillStyle = 'rgba(255, 246, 220, 0.95)';
      ctx.font = '600 9px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      const sunLabelX = Math.abs(arcY - sunY) < moonR + sunR + 8 ? Math.min(sunX - sunR - 7, arcX - moonR - 8) : sunX - sunR - 7;
      ctx.fillText('SUN', sunLabelX, sunY - 1);
      ctx.fillStyle = 'rgba(255, 241, 196, 0.95)';
      ctx.textAlign = 'center';
      ctx.fillText('MOON', arcX, arcY - moonR - 9);

      /* ---------- far water + headland ---------- */
      const far = ctx.createLinearGradient(0, horizonY, 0, h);
      far.addColorStop(0, '#2C5F7E');
      far.addColorStop(1, '#0C2C44');
      ctx.fillStyle = far;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      ctx.beginPath();
      ctx.moveTo(w * 0.42, horizonY + 1);
      ctx.quadraticCurveTo(w * 0.52, horizonY - h * 0.075, w * 0.62, horizonY + 1);
      ctx.closePath();
      ctx.fillStyle = '#1B3350';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 206, 150, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      /* ---------- rocky shore on the left (drawn before water overlay) ---------- */
      const rockTopY = meanY - ampPx * 0.95;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, rockTopY + h * 0.06);
      ctx.quadraticCurveTo(w * 0.07, rockTopY - h * 0.06, w * 0.15, rockTopY + h * 0.005);
      ctx.quadraticCurveTo(w * 0.21, rockTopY + h * 0.05, w * 0.27, meanY - ampPx * 0.1);
      ctx.quadraticCurveTo(w * 0.33, meanY + ampPx * 0.55, w * 0.37, h);
      ctx.closePath();
      const rockGrad = ctx.createLinearGradient(0, rockTopY, 0, h);
      rockGrad.addColorStop(0, '#6B7C8C');
      rockGrad.addColorStop(1, '#3B4D5E');
      ctx.fillStyle = rockGrad;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // rock lines / tide pool shelf
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w * 0.05, rockTopY + h * 0.08);
      ctx.quadraticCurveTo(w * 0.12, rockTopY + h * 0.04, w * 0.19, rockTopY + h * 0.09);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.03, rockTopY + h * 0.16);
      ctx.quadraticCurveTo(w * 0.1, rockTopY + h * 0.14, w * 0.16, rockTopY + h * 0.2);
      ctx.stroke();

      // barnacle band (high on the rock)
      const barnY = rockTopY + h * 0.05;
      for (let i = 0; i < 12; i++) {
        const bx = w * (0.02 + i * 0.011) + hash(i + 5) * w * 0.012;
        const by = barnY + Math.sin(i * 1.4) * h * 0.014 + hash(i + 17) * h * 0.012;
        circle(ctx, bx, by, 2 + hash(i + 29) * 1.8, '#EDE3C8', INK, 1.2);
        circle(ctx, bx, by, 0.7 + hash(i + 31) * 0.5, INK);
      }
      // anemones (middle of the rock)
      for (let i = 0; i < 4; i++) {
        const ax = w * (0.045 + i * 0.022);
        const ay = rockTopY + h * 0.115 + (i % 2) * h * 0.018;
        ctx.strokeStyle = '#FF8AA8';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + k * 2.6, ay - 7 - (k === 0 ? 2 : 0));
          ctx.stroke();
        }
        circle(ctx, ax, ay, 3.2, '#FFC0D0', INK, 1.4);
      }
      // starfish (low on the rock, exposed at low tide)
      const sfx = w * 0.135;
      const sfy = rockTopY + h * 0.2;
      ctx.save();
      ctx.translate(sfx, sfy);
      ctx.rotate(0.35);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? 10 : 4.2;
        const a = (i / 10) * TAU - Math.PI / 2;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#FF7A5C';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      /* ---------- sandy beach on the right ---------- */
      const beachTop = meanY - ampPx * 0.35;
      ctx.beginPath();
      ctx.moveTo(w * 0.6, h);
      ctx.quadraticCurveTo(w * 0.72, meanY + ampPx * 0.4, w * 0.78, beachTop);
      ctx.quadraticCurveTo(w * 0.88, beachTop - h * 0.02, w, meanY - ampPx * 0.55);
      ctx.lineTo(w, h);
      ctx.closePath();
      const sand = ctx.createLinearGradient(0, beachTop, 0, h);
      sand.addColorStop(0, '#E4CD9C');
      sand.addColorStop(1, '#B99A6A');
      ctx.fillStyle = sand;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // grunion run on spring high tides at night
      const spawn = !!frame.spawn;
      if (spawn) {
        const gx0 = w * 0.74;
        const gy0 = waterY + 6;
        for (let i = 0; i < 5; i++) {
          const fx = gx0 + i * w * 0.035 + Math.sin(t * 5 + i) * 2;
          const fy = Math.min(beachTop + h * 0.06, gy0 + i * 2.4 + Math.sin(t * 4 + i * 1.9) * 1.8);
          drawFish(ctx, fx, fy, Math.min(w, h) * 0.0032, Math.sin(t * 6 + i) * 0.5);
        }
        ctx.fillStyle = 'rgba(255, 250, 220, 0.9)';
        ctx.font = '600 9px "DM Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GRUNION SPAWN!', w * 0.83, Math.max(h * 0.06, waterY - 18));
      }


      /* ---------- translucent water over the shore and beach ---------- */
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= w; x += 6) {
        const wy = waterY + Math.sin(x * 0.024 + t * 1.6) * 2.6 + Math.sin(x * 0.05 - t * 1.1) * 1.2;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      const wg = ctx.createLinearGradient(0, waterY, 0, h);
      wg.addColorStop(0, 'rgba(46, 170, 186, 0.72)');
      wg.addColorStop(0.45, 'rgba(22, 116, 148, 0.78)');
      wg.addColorStop(1, 'rgba(9, 48, 76, 0.86)');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.restore();

      // moon reflection on the water
      ctx.save();
      ctx.globalAlpha = 0.4;
      const refX = clamp(arcX, w * 0.08, w * 0.92);
      for (let i = 0; i < 5; i++) {
        const ry = waterY + 8 + i * 9;
        const rw = 26 - i * 3 + Math.sin(t * 2 + i) * 5;
        ctx.strokeStyle = '#FFF1C4';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(refX - rw, ry);
        ctx.lineTo(refX + rw, ry);
        ctx.stroke();
      }
      ctx.restore();

      // bright surface line + foam
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const wy = waterY + Math.sin(x * 0.024 + t * 1.6) * 2.6 + Math.sin(x * 0.05 - t * 1.1) * 1.2;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = 'rgba(240, 252, 250, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      /* ---------- tide staff on the right ---------- */
      const staffX = w * 0.955;
      const staffTop = meanY - ampPx * 1.12;
      const staffBot = meanY + ampPx * 1.12;
      roundRect(ctx, staffX - 7, staffTop, 14, staffBot - staffTop, 5, '#FFFDF6', INK, 2);
      ctx.strokeStyle = INK;
      ctx.fillStyle = INK;
      ctx.font = '500 8.5px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.lineWidth = 1.6;
      for (let v = -3.5; v <= 3.5; v += 0.5) {
        if (Math.abs(v) > halfSpring + 0.05) continue;
        const y = meanY - (v / halfSpring) * ampPx;
        const major = Math.abs(v % 1) < 0.01;
        ctx.beginPath();
        ctx.moveTo(staffX - 7, y);
        ctx.lineTo(staffX - 7 + (major ? 9 : 5), y);
        ctx.stroke();
        if (major) ctx.fillText((v > 0 ? '+' : '') + v.toFixed(0), staffX - 19, y + 3);
      }
      const markY = clamp(waterY, staffTop - 6, staffBot + 6);
      ctx.fillStyle = '#FF5E3A';
      ctx.beginPath();
      ctx.moveTo(staffX - 16, markY);
      ctx.lineTo(staffX - 26, markY - 6);
      ctx.lineTo(staffX - 26, markY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 253, 246, 0.95)';
      ctx.font = '600 9px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('TIDE STAFF', w - 4, staffTop - 8);

      /* ---------- labels ---------- */
      ctx.font = '600 9.5px "DM Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(255, 241, 196, 0.95)';
      ctx.textAlign = 'left';
      ctx.fillText('ROCKY SHORE', w * 0.02, Math.max(14, rockTopY - h * 0.015));
      ctx.fillStyle = 'rgba(255, 246, 220, 0.9)';
      ctx.textAlign = 'center';
      ctx.fillText('BAY', w * 0.43, horizonY + h * 0.16);
      if (!spawn) {
        const gbY = Math.min(h - 18, beachTop + h * 0.13);
        const gbText = 'GRUNION BEACH';
        const gbW = ctx.measureText(gbText).width + 12;
        const gbX = Math.max(8 + gbW / 2, Math.min(w * 0.86, staffX - 14 - gbW / 2));
        roundRect(ctx, gbX - gbW / 2, gbY - 9, gbW, 18, 7, 'rgba(255, 253, 246, 0.88)', 'rgba(14, 42, 58, 0.55)', 1.2);
        ctx.fillStyle = 'rgba(14, 42, 58, 0.85)';
        ctx.fillText(gbText, gbX, gbY + 0.5);
      }
    }

    return { resize: resize, draw: draw };
  }

  window.TideScene = { create: create };
})();
