/* Swimmy Science — shared shell: tabs, storage, Study Map, data export/import */
(function () {
  'use strict';

  const PREFIX = 'swimmyScience.v1.';
  const KEYS = {
    visited: PREFIX + 'visited',
    reefSaves: PREFIX + 'reef.saves',
    reefBests: PREFIX + 'reef.bests',
    waveSaves: PREFIX + 'wave.saves',
    waveBests: PREFIX + 'wave.bests',
    tideSaves: PREFIX + 'tide.saves',
    tideBests: PREFIX + 'tide.bests',
    diveSaves: PREFIX + 'dive.saves',
    diveBests: PREFIX + 'dive.bests',
    toolsBests: PREFIX + 'tools.bests',
    mastery: PREFIX + 'mastery',
    finalCheck: PREFIX + 'finalcheck',
    finalCheckMissed: PREFIX + 'finalcheck.missed',
    mistakes: PREFIX + 'mistakes'
  };
  const TABS = ['reef', 'wave', 'tide', 'dive', 'microscope', 'pangea', 'voyage', 'roots', 'sorter', 'glossary', 'practical', 'finalcheck'];
  const BUILT = ['reef', 'wave', 'tide', 'dive', 'microscope', 'pangea', 'voyage', 'roots', 'sorter', 'glossary', 'practical', 'finalcheck'];
  const TAB_NAMES = {
    reef: 'Reef Lab',
    wave: 'Wave Lab',
    tide: 'Tide Lab',
    dive: 'Dive Lab',
    microscope: 'Microscope Viewer',
    pangea: 'Pangea Puzzle',
    voyage: 'Voyage Map',
    roots: 'Root-Word Builder',
    sorter: 'Plankton & Kelp Sorter',
    glossary: 'Glossary',
    practical: 'Lab Practical',
    finalcheck: 'Final Check'
  };

  const listeners = [];
  let activeTab = 'reef';
  let mapOpen = false;

  function qf(value, digits) {
    let out = Number(value).toFixed(digits == null ? 1 : digits);
    if (/^-0(\.0+)?$/.test(out)) out = out.slice(1);
    return out;
  }

  function lsGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function lsSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function lsRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      // Storage can be blocked. Nothing else to do.
    }
  }

  /* ---------- visited topics (Study Map) ---------- */

  function getVisited() {
    const v = lsGet(KEYS.visited, {});
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  }

  function markVisited(tab, extra) {
    if (TABS.indexOf(tab) === -1) return;
    const v = getVisited();
    const cur = v[tab] && typeof v[tab] === 'object' ? v[tab] : {};
    cur.visited = true;
    if (extra && extra.challenge) cur.challenge = true;
    v[tab] = cur;
    lsSet(KEYS.visited, v);
    updateStudyCount();
    renderStudyMap();
  }

  /* ---------- mastery (Study Map) ---------- */

  function getMastery() {
    const raw = lsGet(KEYS.mastery, {});
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.keys(raw).forEach(function (id) {
      const rec = raw[id];
      if (!rec || typeof rec !== 'object') return;
      const seen = Math.max(0, Math.floor(Number(rec.seen) || 0));
      const correct = Math.min(seen, Math.max(0, Math.floor(Number(rec.correct) || 0)));
      if (seen > 0) out[id] = { seen: seen, correct: correct };
    });
    return out;
  }

  function recordAnswer(lineId, correct) {
    if (typeof lineId !== 'string' || !lineId) return;
    const m = getMastery();
    const cur = m[lineId] || { seen: 0, correct: 0 };
    cur.seen += 1;
    if (correct) cur.correct += 1;
    m[lineId] = cur;
    lsSet(KEYS.mastery, m);
    updateStudyCount();
    if (mapOpen) renderStudyMap();
  }

  function lineMastery(lineId, mastery) {
    const m = mastery || getMastery();
    const rec = m[lineId];
    if (!rec || !rec.seen) return { key: 'new', label: 'Not seen', seen: 0, correct: 0, pct: 0 };
    const pct = Math.round((rec.correct / rec.seen) * 100);
    if (pct < 70) return { key: 'weak', label: 'Needs work', seen: rec.seen, correct: rec.correct, pct: pct };
    return { key: 'strong', label: 'Strong', seen: rec.seen, correct: rec.correct, pct: pct };
  }

  function allTopics() {
    const guide = window.MarineStudyGuide;
    const out = [];
    if (!guide || !Array.isArray(guide.groups)) return out;
    guide.groups.forEach(function (group) {
      (group.items || []).forEach(function (item) { out.push(item); });
    });
    return out;
  }

  function getMissed() {
    const raw = lsGet(KEYS.finalCheckMissed, null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const lines = [];
    if (Array.isArray(raw.lines)) {
      raw.lines.forEach(function (id) {
        if (typeof id === 'string' && lines.indexOf(id) === -1) lines.push(id);
      });
    }
    const topics = [];
    if (Array.isArray(raw.topics)) {
      raw.topics.forEach(function (t) {
        if (!t || typeof t !== 'object') return;
        if (typeof t.tab !== 'string' || TABS.indexOf(t.tab) === -1) return;
        if (typeof t.topic !== 'string' || !t.topic || typeof t.review !== 'string' || !t.review) return;
        const dup = topics.some(function (x) { return x.tab === t.tab && x.topic === t.topic; });
        if (!dup) topics.push({ tab: t.tab, topic: t.topic, review: t.review });
      });
    }
    return { lines: lines, topics: topics };
  }

  function buildStudyNext(missed) {
    const sec = document.createElement('section');
    sec.className = 'study-map-next';
    const kicker = document.createElement('p');
    kicker.className = 'panel-kicker';
    kicker.textContent = 'STUDY NEXT';
    const h = document.createElement('h3');
    h.textContent = 'Missed in your last Final Check';
    const ul = document.createElement('ul');
    ul.className = 'study-map-next-list';
    missed.topics.forEach(function (t) {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'study-map-next-topic';
      name.textContent = t.topic;
      const go = document.createElement('button');
      go.type = 'button';
      go.className = 'study-map-go';
      go.textContent = TAB_NAMES[t.tab] || t.tab;
      go.title = 'Open ' + (TAB_NAMES[t.tab] || t.tab);
      go.addEventListener('click', function () {
        closeStudyMap();
        setTab(t.tab);
      });
      li.appendChild(name);
      li.appendChild(go);
      ul.appendChild(li);
    });
    sec.appendChild(kicker);
    sec.appendChild(h);
    sec.appendChild(ul);
    return sec;
  }

  function buildMasterySummary(mastery) {
    const topics = allTopics();
    let strong = 0;
    let weak = 0;
    let fresh = 0;
    const weakItems = [];
    topics.forEach(function (item) {
      const st = lineMastery(item.id, mastery);
      if (st.key === 'strong') strong += 1;
      else if (st.key === 'weak') { weak += 1; weakItems.push({ item: item, st: st }); }
      else fresh += 1;
    });
    const total = topics.length || 1;
    const sec = document.createElement('section');
    sec.className = 'study-map-mastery';
    sec.setAttribute('aria-labelledby', 'studyMapMasteryTitle');

    const head = document.createElement('div');
    head.className = 'study-map-mastery-head';
    const titleWrap = document.createElement('div');
    const kicker = document.createElement('p');
    kicker.className = 'panel-kicker';
    kicker.textContent = 'MASTERY';
    const h = document.createElement('h3');
    h.id = 'studyMapMasteryTitle';
    h.textContent = 'Your study-guide lines';
    titleWrap.appendChild(kicker);
    titleWrap.appendChild(h);
    head.appendChild(titleWrap);

    const actions = document.createElement('div');
    actions.className = 'study-map-mastery-actions';
    if (weakItems.length) {
      const practiceBtn = document.createElement('button');
      practiceBtn.type = 'button';
      practiceBtn.className = 'study-map-tool-btn';
      practiceBtn.id = 'studyMapPracticeBtn';
      practiceBtn.textContent = 'Practice weak lines';
      practiceBtn.title = 'Practice questions from the lines marked Needs work';
      practiceBtn.addEventListener('click', function () {
        closeStudyMap();
        setTab('finalcheck');
        if (window.SwimmyScience && typeof window.SwimmyScience.openWeakPractice === 'function') {
          window.setTimeout(function () { window.SwimmyScience.openWeakPractice(); }, 60);
        }
      });
      actions.appendChild(practiceBtn);
    }
    const cardsBtn = document.createElement('button');
    cardsBtn.type = 'button';
    cardsBtn.className = 'study-map-tool-btn';
    cardsBtn.id = 'studyMapCardsBtn';
    cardsBtn.textContent = 'Flashcards';
    cardsBtn.title = 'Review weak or missed questions as flashcards';
    cardsBtn.addEventListener('click', function () {
      closeStudyMap();
      setTab('finalcheck');
      if (window.SwimmyScience && typeof window.SwimmyScience.openFlashcards === 'function') {
        window.setTimeout(function () { window.SwimmyScience.openFlashcards(); }, 60);
      }
    });
    const sheetLink = document.createElement('a');
    sheetLink.className = 'study-map-tool-btn';
    sheetLink.href = 'study-sheet.html';
    sheetLink.target = '_blank';
    sheetLink.rel = 'noopener';
    sheetLink.textContent = 'Print study sheet';
    actions.appendChild(cardsBtn);
    actions.appendChild(sheetLink);
    head.appendChild(actions);
    sec.appendChild(head);

    const stats = document.createElement('div');
    stats.className = 'study-map-mastery-stats';
    [['is-strong', strong, 'Strong'], ['is-weak', weak, 'Needs work'], ['is-new', fresh, 'Not seen']].forEach(function (row) {
      const box = document.createElement('div');
      box.className = row[0];
      const b = document.createElement('b');
      b.textContent = String(row[1]);
      const span = document.createElement('span');
      span.textContent = row[2];
      box.appendChild(b);
      box.appendChild(span);
      stats.appendChild(box);
    });
    sec.appendChild(stats);

    const bar = document.createElement('div');
    bar.className = 'study-map-mastery-bar';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Study-guide lines strong');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(topics.length));
    bar.setAttribute('aria-valuenow', String(strong));
    const fill = document.createElement('span');
    fill.style.width = Math.round((strong / total) * 100) + '%';
    bar.appendChild(fill);
    sec.appendChild(bar);

    const note = document.createElement('p');
    note.className = 'study-map-mastery-note';
    if (!strong && !weak) {
      note.textContent = 'Answer questions in Final Check, a tab quiz, the Lab Practical or a lab challenge to start your mastery view. Each line is Not seen, Needs work or Strong.';
    } else if (!weak) {
      note.textContent = 'No weak lines right now. Take a Final Check to keep them strong.';
    } else {
      note.textContent = 'Study the lines marked Needs work, then use Practice weak lines or answer more questions in Final Check, a tab quiz, the Lab Practical or a lab challenge.';
    }
    sec.appendChild(note);

    if (weakItems.length) {
      const weakWrap = document.createElement('div');
      weakWrap.className = 'study-map-weak';
      const wt = document.createElement('p');
      wt.className = 'study-map-weak-title';
      wt.textContent = 'Needs work';
      weakWrap.appendChild(wt);
      const ul = document.createElement('ul');
      weakItems.forEach(function (w) {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.className = 'study-map-weak-topic';
        name.textContent = w.item.text;
        const go = document.createElement('button');
        go.type = 'button';
        go.className = 'study-map-go';
        go.textContent = TAB_NAMES[w.item.tab] || w.item.tab;
        go.title = 'Open ' + (TAB_NAMES[w.item.tab] || w.item.tab);
        go.addEventListener('click', function () {
          closeStudyMap();
          setTab(w.item.tab);
        });
        const count = document.createElement('span');
        count.className = 'study-map-weak-count';
        count.textContent = w.st.correct + ' / ' + w.st.seen;
        li.appendChild(name);
        li.appendChild(go);
        li.appendChild(count);
        ul.appendChild(li);
      });
      weakWrap.appendChild(ul);
      sec.appendChild(weakWrap);
    }
    return sec;
  }

  function updateStudyCount() {
    const el = document.getElementById('studyMapCount');
    if (!el) return;
    const mastery = getMastery();
    const topics = allTopics();
    let strong = 0;
    topics.forEach(function (item) {
      if (lineMastery(item.id, mastery).key === 'strong') strong += 1;
    });
    el.textContent = strong + ' / ' + topics.length + ' lines strong';
  }

  function renderStudyMap() {
    const listEl = document.getElementById('studyMapGroups');
    if (!listEl || !window.MarineStudyGuide) return;
    const mastery = getMastery();
    const missed = getMissed();
    const nextLines = {};
    if (missed) missed.lines.forEach(function (id) { nextLines[id] = true; });
    const frag = document.createDocumentFragment();
    window.MarineStudyGuide.groups.forEach(function (group) {
      const sec = document.createElement('section');
      sec.className = 'study-map-group';

      const h = document.createElement('h3');
      h.textContent = group.name;
      sec.appendChild(h);

      const ul = document.createElement('ul');
      (group.items || []).forEach(function (item) {
        const st = lineMastery(item.id, mastery);
        const isNext = !!(item.id && nextLines[item.id]);
        const li = document.createElement('li');
        li.className = 'study-map-item is-' + st.key + (isNext ? ' is-next' : '');

        const name = document.createElement('span');
        name.className = 'study-map-topic';
        name.textContent = item.text;

        const go = document.createElement('button');
        go.type = 'button';
        go.className = 'study-map-go';
        go.textContent = TAB_NAMES[item.tab] || item.tab;
        go.title = 'Open ' + (TAB_NAMES[item.tab] || item.tab);
        go.addEventListener('click', function () {
          closeStudyMap();
          setTab(item.tab);
        });

        li.appendChild(name);
        li.appendChild(go);
        if (isNext) {
          const tag = document.createElement('span');
          tag.className = 'study-map-next-tag';
          tag.textContent = 'Study next';
          li.appendChild(tag);
        }
        if (st.seen > 0) {
          const count = document.createElement('span');
          count.className = 'study-map-count';
          count.textContent = st.correct + ' / ' + st.seen;
          count.title = st.correct + ' correct out of ' + st.seen + ' answered';
          li.appendChild(count);
        }
        const pill = document.createElement('span');
        pill.className = 'study-map-status is-' + st.key;
        pill.textContent = st.label;
        li.appendChild(pill);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      frag.appendChild(sec);
    });
    listEl.innerHTML = '';
    listEl.appendChild(buildMasterySummary(mastery));
    if (missed && missed.topics.length) listEl.appendChild(buildStudyNext(missed));
    listEl.appendChild(frag);
    updateStudyCount();
  }

  function openStudyMap() {
    const map = document.getElementById('studyMap');
    if (!map) return;
    mapOpen = true;
    map.hidden = false;
    document.body.classList.add('has-overlay');
    renderStudyMap();
    const closeBtn = document.getElementById('studyMapClose');
    if (closeBtn) closeBtn.focus();
  }

  function closeStudyMap() {
    const map = document.getElementById('studyMap');
    if (!map || !mapOpen) return;
    mapOpen = false;
    map.hidden = true;
    document.body.classList.remove('has-overlay');
    const btn = document.getElementById('studyMapBtn');
    if (btn) btn.focus();
  }

  /* ---------- data export / import (all labs) ---------- */

  function exportAll() {
    const out = { app: 'swimmy-science', version: 1, exportedAt: new Date().toISOString(), data: {} };
    Object.keys(KEYS).forEach(function (name) {
      let raw = null;
      try { raw = window.localStorage.getItem(KEYS[name]); } catch (err) { raw = null; }
      if (raw == null) return;
      try { out.data[KEYS[name]] = JSON.parse(raw); } catch (err) { /* skip bad entry */ }
    });
    return out;
  }

  function importAll(obj) {
    if (!obj || typeof obj !== 'object' || obj.app !== 'swimmy-science' || !obj.data || typeof obj.data !== 'object') {
      return { ok: false, error: 'Not a Swimmy Science data file.' };
    }
    const allowed = Object.keys(KEYS).map(function (k) { return KEYS[k]; });
    let count = 0;
    Object.keys(obj.data).forEach(function (key) {
      if (allowed.indexOf(key) === -1) return;
      lsSet(key, obj.data[key]);
      count += 1;
    });
    if (!count) return { ok: false, error: 'No Swimmy Science data found in the file.' };
    return { ok: true, count: count };
  }

  /* ---------- tabs ---------- */

  function tabFromHash() {
    const raw = String(window.location.hash || '').replace(/^#/, '');
    const name = raw.split('&')[0];
    return TABS.indexOf(name) !== -1 ? name : null;
  }

  function setTab(id, opts) {
    if (TABS.indexOf(id) === -1) id = 'reef';
    activeTab = id;
    const panels = document.querySelectorAll('[data-tab-panel]');
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const on = panel.getAttribute('data-tab-panel') === id;
      panel.hidden = !on;
    }
    const buttons = document.querySelectorAll('.tab-btn[data-tab]');
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      const on = btn.getAttribute('data-tab') === id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (!opts || !opts.keepHash) {
      if (tabFromHash() !== id) {
        try { window.history.replaceState(null, '', '#' + id); } catch (err) { window.location.hash = id; }
      }
    }
    listeners.forEach(function (fn) {
      try { fn(id); } catch (err) { console.error(err); }
    });
  }

  function onTabChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  function getActiveTab() {
    return activeTab;
  }

  /* ---------- init ---------- */

  function init() {
    const buttons = document.querySelectorAll('.tab-btn[data-tab]');
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      btn.addEventListener('click', function () {
        setTab(btn.getAttribute('data-tab'));
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    }

    const mapBtn = document.getElementById('studyMapBtn');
    if (mapBtn) mapBtn.addEventListener('click', openStudyMap);
    const closeBtn = document.getElementById('studyMapClose');
    if (closeBtn) closeBtn.addEventListener('click', closeStudyMap);
    const map = document.getElementById('studyMap');
    if (map) {
      map.addEventListener('click', function (ev) {
        if (ev.target === map) closeStudyMap();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && mapOpen) closeStudyMap();
    });
    window.addEventListener('hashchange', function () {
      const next = tabFromHash();
      if (next && next !== activeTab) setTab(next, { keepHash: true });
    });

    renderStudyMap();
    setTab(tabFromHash() || 'reef', { keepHash: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.SwimmyScience = {
    KEYS: KEYS,
    TABS: TABS,
    BUILT: BUILT,
    TAB_NAMES: TAB_NAMES,
    qf: qf,
    lsGet: lsGet,
    lsSet: lsSet,
    lsRemove: lsRemove,
    getVisited: getVisited,
    markVisited: markVisited,
    getMastery: getMastery,
    recordAnswer: recordAnswer,
    lineMastery: lineMastery,
    getMissed: getMissed,
    renderStudyMap: renderStudyMap,
    openStudyMap: openStudyMap,
    closeStudyMap: closeStudyMap,
    exportAll: exportAll,
    importAll: importAll,
    setTab: setTab,
    getActiveTab: getActiveTab,
    onTabChange: onTabChange,
    tabFromHash: tabFromHash
  };
})();
