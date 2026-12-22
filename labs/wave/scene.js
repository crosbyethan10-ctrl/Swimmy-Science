/* Swimmy Science — Wave Lab canvas scene */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const INK = '#0E2A3A';
  const TANK_LENGTH = 600;

  function clamp(value, lo, hi) {
    return Math.min(hi, Math.max(lo, value));
  }

  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
    const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
    const k = clamp(t, 0, 1);
    return 'rgb(' + Math.round(ar + (br - ar) * k) + ',' + Math.round(ag + (bg - ag) * k) + ',' + Math.round(ab + (bb - ab) * k) + ')';
  }

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function fillCircle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let cssW = 1200;
    let cssH = 760;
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

    function drawPaddle(ctx, x, yWater, t, phaseOffset, label) {
      const bob = Math.sin(t * 2.2 + phaseOffset) * 10;
      const topY = yWater - 46;
      const boardH = 76;
      // rod
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 9, topY - 26);
      ctx.lineTo(x + 9, topY + 2);
      ctx.stroke();
      // board
      ctx.fillStyle = '#FFC83D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, topY + bob * 0.3, 18, boardH, 6) : ctx.rect(x, topY + bob * 0.3, 18, boardH);
      ctx.fill();
      ctx.stroke();
      // motion arrows
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 30, topY + 10 + bob * 0.3);
      ctx.lineTo(x + 30, topY + 36 + bob * 0.3);
      ctx.stroke();
    }

    function drawDimension(ctx, x1, x2, y, label) {
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.fillStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      // arrow heads
      ctx.beginPath();
      ctx.moveTo(x1 + 7, y - 5);
      ctx.lineTo(x1, y);
      ctx.lineTo(x1 + 7, y + 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2 - 7, y - 5);
      ctx.lineTo(x2, y);
      ctx.lineTo(x2 - 7, y + 5);
      ctx.stroke();
      // ticks
      ctx.beginPath();
      ctx.moveTo(x1, y - 7);
      ctx.lineTo(x1, y + 7);
      ctx.moveTo(x2, y - 7);
      ctx.lineTo(x2, y + 7);
      ctx.stroke();
      // label pill
      const text = label;
      ctx.font = '500 11px "DM Mono", ui-monospace, monospace';
      const tw = ctx.measureText(text).width;
      const mx = (x1 + x2) / 2;
      ctx.fillStyle = '#FFFDF6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      const pw = tw + 14;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(mx - pw / 2, y - 20, pw, 18, 6) : ctx.rect(mx - pw / 2, y - 20, pw, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, mx, y - 11);
      ctx.restore();
    }

    function draw(frame, params, timeSec) {
      if (!ctx || cssW < 2 || cssH < 2) return;
      const w = cssW;
      const h = cssH;
      const t = reducedMotion ? 0 : timeSec;

      const slope = clamp(params.slope == null ? 4 : params.slope, 1, 20);
      const frequency = clamp(params.frequency == null ? 0.1 : params.frequency, 0.04, 0.3);
      const wavelengthM = params.wavelength || 156;
      const heightM = params.height == null ? 1.6 : params.height;
      const paddles = params.paddles || 'one';
      const slopeK = clamp((slope - 1) / 17, 0, 1);

      const shelfY = h * 0.42;
      const deepSeabedY = h * 0.9;
      const shoreX = w * (0.7 + 0.08 * slopeK);
      const beachTopY = Math.max(h * 0.1, shelfY - Math.tan(clamp(slope * 1.7, 1, 42) * Math.PI / 180) * (w - shoreX));
      const waterLineY = shelfY;

      // wave scale: map tank length to shoreX pixels
      const pxPerM = shoreX / TANK_LENGTH;
      const lambdaPx = clamp(wavelengthM * pxPerM, 24, shoreX * 0.95);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* sky */
      const sky = ctx.createLinearGradient(0, 0, 0, shelfY + 20);
      sky.addColorStop(0, '#7FC9E6');
      sky.addColorStop(0.7, '#BFE6E8');
      sky.addColorStop(1, '#FFEFC4');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, shelfY + 24);

      /* sun */
      const sunX = w * 0.84;
      const sunY = h * 0.12;
      const sunR = Math.max(16, Math.min(w, h) * 0.045);
      fillCircle(ctx, sunX, sunY, sunR + 10, 'rgba(255, 216, 100, 0.35)');
      fillCircle(ctx, sunX, sunY, sunR, '#FFD24A', INK, 2);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 206, 80, 0.9)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(a) * (sunR + 5), sunY + Math.sin(a) * (sunR + 5));
        ctx.lineTo(sunX + Math.cos(a) * (sunR + 12), sunY + Math.sin(a) * (sunR + 12));
        ctx.stroke();
      }
      ctx.restore();

      /* cloud */
      ctx.save();
      ctx.globalAlpha = 0.85;
      fillCircle(ctx, w * 0.2 + Math.sin(t * 0.05) * 8, h * 0.11, 15, '#FFF8EA');
      fillCircle(ctx, w * 0.24 + Math.sin(t * 0.05) * 8, h * 0.09, 19, '#FFF8EA');
      fillCircle(ctx, w * 0.28 + Math.sin(t * 0.05) * 8, h * 0.115, 13, '#FFF8EA');
      ctx.restore();

      /* sand + seabed */
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, deepSeabedY);
      ctx.quadraticCurveTo(shoreX * 0.55, deepSeabedY + 4, shoreX, shelfY + 14);
      ctx.lineTo(w, beachTopY);
      ctx.lineTo(w, h);
      ctx.closePath();
      const sand = ctx.createLinearGradient(0, shelfY, 0, h);
      sand.addColorStop(0, '#E8D2A2');
      sand.addColorStop(1, '#B99C6B');
      ctx.fillStyle = sand;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // sand speckles
      ctx.save();
      for (let i = 0; i < 26; i++) {
        const sx = w * 0.62 + hash(i + 3) * w * 0.38;
        const lineY = sx < shoreX ? shelfY + 14 : shelfY + 14 - ((sx - shoreX) / (w - shoreX)) * (shelfY + 14 - beachTopY);
        const sy = lineY + 12 + hash(i + 71) * (h - lineY - 18);
        if (sy < h - 4) fillCircle(ctx, sx, sy, 1.3 + hash(i + 41) * 1.4, 'rgba(120, 90, 45, 0.35)');
      }
      ctx.restore();

      /* wave function */
      const heightForWave = frame && frame.heightNow != null ? frame.heightNow : heightM;
      const ampPx = clamp(heightForWave * h * 0.026, 4, h * 0.115);
      const k = TAU / lambdaPx;
      const simTime = frame && frame.simTime != null ? frame.simTime : null;

      // In the ready state the profile stays still so the part labels stay steady.
      const phase = simTime != null ? TAU * frequency * simTime : 0.9;
      function surfaceY(x) {
        return waterLineY + ampPx * Math.sin(k * x - phase);
      }

      /* water */
      ctx.beginPath();
      ctx.moveTo(0, surfaceY(0));
      for (let x = 6; x <= shoreX; x += 6) {
        ctx.lineTo(x, surfaceY(x));
      }
      ctx.lineTo(shoreX, shelfY + 14);
      ctx.quadraticCurveTo(shoreX * 0.55, deepSeabedY + 4, 0, deepSeabedY);
      ctx.closePath();
      const water = ctx.createLinearGradient(0, waterLineY - 40, 0, h);
      water.addColorStop(0, '#3FBEC0');
      water.addColorStop(0.45, '#1B8E9B');
      water.addColorStop(1, '#0B3A56');
      ctx.fillStyle = water;
      ctx.fill();

      /* wave surface stroke */
      ctx.beginPath();
      for (let x = 0; x <= shoreX; x += 5) {
        const y = surfaceY(x);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#FFF8EA';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      /* still-water mid line */
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(0, waterLineY);
      ctx.lineTo(shoreX, waterLineY);
      ctx.stroke();
      ctx.restore();

      /* wave part labels */
      if (frame && frame.showLabels) {
        // first crest to the right of x = w * 0.16
        const baseX = w * 0.16;
        let crestX = (Math.PI / 2 + phase) / k;
        while (crestX < baseX) crestX += lambdaPx;
        const troughX = crestX + lambdaPx / 2;
        const crestY = waterLineY - ampPx;
        const troughY = waterLineY + ampPx;
        const secondCrestX = crestX + lambdaPx;
        if (secondCrestX < shoreX - 12) {
          drawDimension(ctx, crestX, secondCrestX, Math.max(30, crestY - 16), 'wavelength λ = ' + Math.round(wavelengthM) + ' m');
        }
        // amplitude arrow
        ctx.save();
        ctx.strokeStyle = '#FF5E3A';
        ctx.fillStyle = '#FF5E3A';
        ctx.lineWidth = 2;
        const ax = Math.min(shoreX - 14, crestX);
        ctx.beginPath();
        ctx.moveTo(ax, waterLineY);
        ctx.lineTo(ax, crestY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax - 5, crestY + 7);
        ctx.lineTo(ax, crestY);
        ctx.lineTo(ax + 5, crestY + 7);
        ctx.stroke();
        ctx.font = '500 10.5px "DM Mono", ui-monospace, monospace';
        const aText = 'amplitude ' + (heightM / 2).toFixed(2) + ' m';
        const tw = ctx.measureText(aText).width;
        ctx.fillStyle = '#FFFDF6';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(ax + 6, (waterLineY + crestY) / 2 - 10, tw + 12, 18, 6) : ctx.rect(ax + 6, (waterLineY + crestY) / 2 - 10, tw + 12, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#E5461F';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(aText, ax + 12, (waterLineY + crestY) / 2 - 1);
        ctx.restore();

        // crest / trough tags
        const tag = function (x, y, text, above) {
          ctx.save();
          ctx.font = '600 10.5px "Space Grotesk", Arial, sans-serif';
          const tw = ctx.measureText(text).width + 14;
          const bx = x - tw / 2;
          const by = above ? y - 26 : y + 8;
          ctx.fillStyle = above ? '#0E2A3A' : '#FFFDF6';
          ctx.strokeStyle = '#0E2A3A';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(bx, by, tw, 18, 6) : ctx.rect(bx, by, tw, 18);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = above ? '#FFF8EA' : '#0E2A3A';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, x, by + 9.5);
          ctx.restore();
        };
        if (crestX < shoreX - 40) tag(clamp(crestX, 34, shoreX - 34), crestY, 'crest', true);
        if (troughX < shoreX - 40) tag(clamp(troughX, 34, shoreX - 34), troughY, 'trough', false);
      }

      /* paddles */
      const paddleCount = paddles === 'one' ? 1 : 2;
      drawPaddle(ctx, 20, waterLineY, t, 0);
      if (paddleCount === 2) {
        drawPaddle(ctx, 56, waterLineY, t, paddles === 'destructive' ? Math.PI : 0);
      }
      ctx.save();
      ctx.font = '600 9.5px "DM Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(14, 42, 58, 0.78)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const pLabel = paddles === 'one' ? 'ONE PADDLE' : paddles === 'constructive' ? 'TWO PADDLES · IN STEP' : 'TWO PADDLES · OUT OF STEP';
      ctx.fillText(pLabel, 16, waterLineY - 84);
      ctx.restore();

      /* breaking wave and foam */
      if (frame && frame.progress >= 0) {
        const progress = clamp(frame.progress, 0, 1);
        const breakP = frame.breakProgress == null ? 1 : clamp(frame.breakProgress, 0, 1);
        const frontX = progress * shoreX;
        const broken = !!frame.broken;
        const type = frame.breakerType || 'spilling';

        // wave front foam while travelling
        if (!broken && progress < 1) {
          ctx.save();
          fillCircle(ctx, frontX, surfaceY(Math.min(frontX, shoreX - 2)), 5 + ampPx * 0.14, 'rgba(255, 248, 234, 0.85)', INK, 1.4);
          ctx.restore();
        }

        if (broken) {
          const bx = Math.max(60, Math.min(shoreX - 6, breakP * shoreX));
          ctx.save();
          if (type === 'plunging') {
            // curling lip
            const lipR = 18 + ampPx * 0.55;
            ctx.fillStyle = 'rgba(255, 248, 234, 0.92)';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(bx, waterLineY - 2, lipR, Math.PI * 1.05, Math.PI * 0.15, false);
            ctx.quadraticCurveTo(bx + lipR * 0.3, waterLineY + 4, bx - lipR * 0.2, waterLineY + lipR * 0.45);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // foam at the base
            for (let i = 0; i < 6; i++) {
              fillCircle(ctx, bx + i * 9, waterLineY + 8 + Math.sin(t * 4 + i) * 3, 5 + hash(i + 5) * 5, 'rgba(255, 248, 234, 0.85)');
            }
          } else if (type === 'surging') {
            // surging sheet up the steep beach
            fillCircle(ctx, bx + 8, waterLineY - 2, 15 + ampPx * 0.3, 'rgba(255, 248, 234, 0.88)', INK, 1.6);
            fillCircle(ctx, bx + 24, waterLineY + 4, 11 + ampPx * 0.2, 'rgba(255, 248, 234, 0.8)');
          } else if (type === 'spilling') {
            // spilling foam along the crest
            for (let i = 0; i < 10; i++) {
              const fx = bx - i * 10;
              if (fx < 10) continue;
              fillCircle(ctx, fx, surfaceY(fx) - 3 + Math.sin(t * 4 + i) * 2, 3 + hash(i + 9) * 4, 'rgba(255, 248, 234, 0.9)');
            }
          }
          // whitewater toward the shoreline after breaking
          if (progress > breakP + 0.02) {
            const wash = clamp((progress - breakP) / Math.max(0.08, 1 - breakP), 0, 1);
            for (let i = 0; i < 14; i++) {
              const fx = bx + i * (shoreX - bx) / 14;
              fillCircle(ctx, fx, surfaceY(fx) + (hash(i + 23) - 0.5) * 8, 4 + hash(i + 33) * 5, 'rgba(255, 248, 234, ' + (0.5 + wash * 0.35) + ')');
            }
          }
          ctx.restore();
        }

        // swash on the beach at the end
        if (frame.swash > 0) {
          const sw = clamp(frame.swash, 0, 1);
          const beachRun = (w - shoreX) * 0.55 * sw;
          const swashY = shelfY - Math.tan(clamp(slope * 1.7, 1, 42) * Math.PI / 180) * beachRun;
          ctx.save();
          ctx.fillStyle = 'rgba(255, 248, 234, 0.82)';
          ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shoreX, shelfY + 4);
          ctx.quadraticCurveTo(shoreX + beachRun * 0.6, shelfY - 6, shoreX + beachRun, swashY);
          ctx.quadraticCurveTo(shoreX + beachRun * 0.4, swashY + 14 + sw * 14, shoreX - 2, shelfY + 20);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          for (let i = 0; i < 6; i++) {
            fillCircle(ctx, shoreX + beachRun * (0.25 + i * 0.13), swashY + 8 + Math.sin(t * 3 + i) * 3, 4 + hash(i + 61) * 4, 'rgba(255, 253, 246, 0.9)');
          }
          ctx.restore();
        }

        // interference hint on scene
        if (frame.interferenceLabel) {
          ctx.save();
          ctx.font = '600 10.5px "DM Mono", ui-monospace, monospace';
          const text = frame.interferenceLabel;
          const tw = ctx.measureText(text).width + 18;
          const bx = Math.max(12, w * 0.5 - tw / 2);
          ctx.fillStyle = '#FFFDF6';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(bx, 14, tw, 24, 8) : ctx.rect(bx, 14, tw, 24);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, bx + tw / 2, 26.5);
          ctx.restore();
        }
      }

      /* soft bottom vignette */
      const vig = ctx.createLinearGradient(0, h * 0.74, 0, h);
      vig.addColorStop(0, 'rgba(8, 35, 54, 0)');
      vig.addColorStop(1, 'rgba(8, 35, 54, 0.25)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
    }

    return { resize: resize, draw: draw };
  }

  window.WaveScene = { create: create };
})();
