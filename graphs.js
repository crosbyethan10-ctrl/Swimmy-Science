/* Swimmy Science — Reef Lab timeline graph */
(function () {
  'use strict';

  const P = window.ReefModel;
  if (!P) return;

  const COLORS = {
    z: '#FF5E3A',
    calc: '#17A6A0',
    dhw: '#C98A00',
    prev: '#9AA3A8',
    ink: '#0E2A3A',
    ink2: '#244556',
    muted: '#5C6F79',
    grid: 'rgba(14, 42, 58, 0.10)',
    axis: 'rgba(14, 42, 58, 0.35)',
    bleach: 'rgba(200, 50, 31, 0.5)'
  };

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

  function fmt(value, digits) {
    let out = Number(value).toFixed(digits == null ? 1 : digits);
    if (/^-0(\.0+)?$/.test(out)) out = out.slice(1);
    return out;
  }

  function niceMax(value) {
    if (!(value > 0)) return 10;
    if (value <= 10) return 10;
    if (value <= 12) return 12;
    if (value <= 16) return 16;
    if (value <= 20) return 20;
    if (value <= 30) return 30;
    return 40;
  }

  function create(canvas, opts) {
    const ctx = canvas.getContext('2d');
    const onCursor = opts && typeof opts.onCursor === 'function' ? opts.onCursor : function () {};
    const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let cssW = 1;
    let cssH = 1;
    let dpr = 1;
    let sim = null;
    let prev = null;
    let playDay = 0;
    let cursorDay = null;
    let cursorSource = null;

    const layout = { x0: 46, y0: 18, plotW: 10, plotH: 10, rightMax: 10, w: 1, h: 1 };

    if (!ctx) {
      return {
        draw: function () {},
        setData: function () {},
        setPlayDay: function () {},
        clearCursor: function () {},
        dayAtClientX: function () { return 0; }
      };
    }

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
      const ro = new ResizeObserver(function () { resize(); draw(); });
      ro.observe(canvas.parentElement);
    }
    window.addEventListener('resize', function () { resize(); draw(); });
    resize();

    function xForDay(day) {
      return layout.x0 + P.clamp(day / P.DAYS, 0, 1) * layout.plotW;
    }

    function yForZ(value) {
      return layout.y0 + layout.plotH - P.clamp(value, 0, 100) / 100 * layout.plotH;
    }

    function yForDhw(value) {
      return layout.y0 + layout.plotH - P.clamp(value, 0, layout.rightMax) / layout.rightMax * layout.plotH;
    }

    function drawSeries(samples, key, yFn, color, width, dashed) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = xForDay(samples[i].day);
        const y = yFn(samples[i][key]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash(dashed);
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      if (!ctx) return;
      resize();
      const w = cssW;
      const h = cssH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      layout.w = w;
      layout.h = h;
      layout.x0 = w < 520 ? 38 : 46;
      const padRight = w < 520 ? 38 : 46;
      layout.y0 = 16;
      const padBottom = 28;
      layout.plotW = Math.max(10, w - layout.x0 - padRight);
      layout.plotH = Math.max(10, h - layout.y0 - padBottom);

      const peak = sim ? Math.max(sim.peakDhw, prev ? prev.peakDhw : 0) : 0;
      layout.rightMax = niceMax(Math.max(10, peak));

      const x1 = layout.x0 + layout.plotW;
      const y1 = layout.y0 + layout.plotH;

      // plot background
      fillRound(layout.x0, layout.y0, layout.plotW, layout.plotH, 8, 'rgba(255, 253, 246, 0.6)');

      if (!sim) {
        ctx.fillStyle = COLORS.muted;
        ctx.font = '500 12px "DM Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Run the summer to draw the timeline.', layout.x0 + layout.plotW / 2, layout.y0 + layout.plotH / 2 - 6);
        ctx.font = '400 10.5px "Space Grotesk", Arial, sans-serif';
        ctx.fillText('Zooxanthellae, calcification and heat stress will appear here.', layout.x0 + layout.plotW / 2, layout.y0 + layout.plotH / 2 + 13);
        ctx.textAlign = 'left';
        canvas.setAttribute('aria-valuemax', '0');
        canvas.setAttribute('aria-valuenow', '0');
        return;
      }

      // horizontal grid + left labels (0..100%)
      ctx.font = '500 9.5px "DM Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      ctx.lineWidth = 1;
      for (let v = 0; v <= 100; v += 25) {
        const y = yForZ(v);
        ctx.strokeStyle = COLORS.grid;
        ctx.beginPath();
        ctx.moveTo(layout.x0, y);
        ctx.lineTo(x1, y);
        ctx.stroke();
        ctx.fillStyle = COLORS.muted;
        ctx.fillText(String(v), layout.x0 - 6, y);
      }

      // right labels (DHW)
      ctx.textAlign = 'left';
      const rSteps = 2;
      for (let i = 0; i <= rSteps; i++) {
        const v = layout.rightMax * i / rSteps;
        const y = yForDhw(v);
        ctx.fillStyle = COLORS.muted;
        ctx.fillText(fmt(v, v % 1 === 0 ? 0 : 1), x1 + 7, y);
      }

      // axis titles
      ctx.font = '500 8.5px "DM Mono", ui-monospace, monospace';
      ctx.fillStyle = COLORS.muted;
      ctx.textAlign = 'left';
      ctx.fillText('%', 6, layout.y0 - 4);
      ctx.fillText('WEEK', 6, y1 + 20);

      // vertical grid + week labels
      ctx.textAlign = 'center';
      for (let wk = 0; wk <= P.WEEKS; wk++) {
        const x = xForDay(wk * 7);
        ctx.strokeStyle = COLORS.grid;
        ctx.beginPath();
        ctx.moveTo(x, layout.y0);
        ctx.lineTo(x, y1);
        ctx.stroke();
        ctx.fillStyle = COLORS.muted;
        ctx.fillText(String(wk), x, y1 + 14);
      }
      ctx.textAlign = 'right';
      ctx.fillText('DHW', w - 6, y1 + 20);

      // bleaching threshold line at 50%
      ctx.save();
      ctx.strokeStyle = COLORS.bleach;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(layout.x0, yForZ(50));
      ctx.lineTo(x1, yForZ(50));
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(200, 50, 31, 0.85)';
      ctx.font = '500 8.5px "DM Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('BLEACHED', x1 - 5, yForZ(50) - 7);

      // previous run (faint dashed)
      if (prev) {
        drawSeries(prev.samples, 'z', yForZ, COLORS.prev, 1.6, [4, 4]);
        drawSeries(prev.samples, 'calc', yForZ, COLORS.prev, 1.4, [4, 4]);
      }

      // area under zooxanthellae
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xForDay(0), y1);
      for (let i = 0; i < sim.samples.length; i++) {
        ctx.lineTo(xForDay(sim.samples[i].day), yForZ(sim.samples[i].z));
      }
      ctx.lineTo(xForDay(P.DAYS), y1);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, layout.y0, 0, y1);
      grad.addColorStop(0, 'rgba(255, 94, 58, 0.22)');
      grad.addColorStop(1, 'rgba(255, 94, 58, 0.03)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      // series lines
      drawSeries(sim.samples, 'dhw', yForDhw, COLORS.dhw, 2.2, null);
      drawSeries(sim.samples, 'calc', yForZ, COLORS.calc, 2.2, null);
      drawSeries(sim.samples, 'z', yForZ, COLORS.z, 2.8, null);

      // playhead
      if (playDay > 0.01) {
        const px = xForDay(playDay);
        ctx.save();
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, layout.y0);
        ctx.lineTo(px, y1);
        ctx.stroke();
        const s = P.sampleAt(sim, playDay);
        dot(px, yForZ(s.z), 4.5, COLORS.z);
        ctx.restore();
      }

      // cursor
      if (cursorDay != null) {
        const cx = xForDay(cursorDay);
        const sample = P.sampleAt(sim, cursorDay);
        ctx.save();
        ctx.strokeStyle = 'rgba(14, 42, 58, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, layout.y0);
        ctx.lineTo(cx, y1);
        ctx.stroke();
        dot(cx, yForZ(sample.z), 4, COLORS.z);
        dot(cx, yForZ(sample.calc), 3.6, COLORS.calc);
        dot(cx, yForDhw(sample.dhw), 3.6, COLORS.dhw);
        ctx.restore();
      }
    }

    function fillRound(x, y, w, h, r, fill) {
      roundRectPath(ctx, x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function dot(x, y, r, color) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#FFFDF6';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function emitCursor() {
      const day = cursorDay;
      if (day == null) {
        canvas.setAttribute('aria-valuenow', '0');
        canvas.setAttribute('aria-valuetext', 'No week selected.');
        onCursor(null);
        return;
      }
      const sample = P.sampleAt(sim, day);
      const week = day / 7;
      canvas.setAttribute('aria-valuenow', fmt(week, 2));
      canvas.setAttribute('aria-valuetext', 'Week ' + fmt(week, 2) + ', zooxanthellae ' + fmt(sample.z, 0) + ' percent, heat stress ' + fmt(sample.dhw, 1) + ' DHW.');
      onCursor(day);
    }

    function dayAtClientX(clientX) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return 0;
      const x = clientX - rect.left;
      const ratio = P.clamp((x - layout.x0) / layout.plotW, 0, 1);
      return ratio * P.DAYS;
    }

    canvas.addEventListener('pointermove', function (ev) {
      if (!sim) return;
      cursorDay = dayAtClientX(ev.clientX);
      cursorSource = 'pointer';
      emitCursor();
      draw();
    });

    canvas.addEventListener('pointerdown', function (ev) {
      if (!sim) return;
      cursorDay = dayAtClientX(ev.clientX);
      cursorSource = 'pointer';
      emitCursor();
      draw();
    });

    canvas.addEventListener('pointerleave', function () {
      if (cursorSource !== 'pointer') return;
      cursorDay = null;
      cursorSource = null;
      emitCursor();
      draw();
    });

    canvas.addEventListener('keydown', function (ev) {
      if (!sim) return;
      const step = P.DAYS / 32;
      let next = cursorDay == null ? playDay || P.DAYS : cursorDay;
      let handled = true;
      if (ev.key === 'ArrowLeft') next -= step;
      else if (ev.key === 'ArrowRight') next += step;
      else if (ev.key === 'PageUp') next -= 7;
      else if (ev.key === 'PageDown') next += 7;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = P.DAYS;
      else if (ev.key === 'Escape') {
        cursorDay = null;
        cursorSource = null;
        emitCursor();
        draw();
        return;
      } else {
        handled = false;
      }
      if (!handled) return;
      ev.preventDefault();
      cursorDay = P.clamp(next, 0, P.DAYS);
      cursorSource = 'key';
      emitCursor();
      draw();
    });

    function setData(nextSim, nextPrev) {
      sim = nextSim || null;
      prev = nextPrev || null;
      if (!sim) {
        cursorDay = null;
        cursorSource = null;
        onCursor(null);
      }
      draw();
    }

    function setPlayDay(day) {
      playDay = day;
      if (!sim) return;
      // Keep pointer cursor fresh while the run advances.
      if (cursorDay != null) emitCursor();
    }

    function clearCursor() {
      cursorDay = null;
      cursorSource = null;
      emitCursor();
      draw();
    }

    return {
      draw: draw,
      setData: setData,
      setPlayDay: setPlayDay,
      clearCursor: clearCursor,
      dayAtClientX: dayAtClientX
    };
  }

  window.ReefGraph = { create: create };
})();
