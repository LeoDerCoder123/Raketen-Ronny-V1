/* ==========================================================================
   ecu_highlight.js (v1.3.0) – Schlüsselfertige, auditierte Engine für:
   1. ECU-Generalprobe (M.1–M.4) mit 2 wählbaren Zugängen & Prüf-Profi-Bonus
   2. Interaktive 2.000-m-Probefahrt (Canvas: Arcade-Modus & Prüfstand-Autopilot)
   3. Klare Sprache + Fachbegriff-Glossar + spoilerfreies OBD-Feedback
   4. Strukturiertes 1-Minuten-Debriefing (Plus/Delta + Selbsteinschätzung + Merkblatt)
   5. 6 Werkstatt-Challenges (C1–C6, inkl. kumulativer Zähler für C5/C6)
   6. Zweistufiger Shop (Tier 1 / Tier 2) & deadlock-freie 800+67-Ökonomie (RR-67)

   Fixes in v1.1.0:
   - Sicherer lexikalischer Scope-Zugriff auf S, HINTS, SHOP_ITEMS (statt window.*)
   - Gezielte Live-DOM-Updates für Slider & Zahlenfelder (kein Fokus-/Drag-Verlust)
   - Reiner Dry-Run vor Probefahrt; Logging & Freischaltung erst am Sektor-Prüfpunkt
   - M.1 Selbstcheck ohne Spoiler (dreht Kurbel auf r=2, neutraler Vergleichswert)
   - M.2 Balken-Waage mit konkretem Rückmelde-Feedback (zu wenig / exakt / zu viel)
   - M.3 Term-Baukasten aktualisiert Einsetz-Tester live ohne Fokus-Verlust
   - M.4 Tresor-Sperre: Teil (b) & (c) öffnen erst nach geknacktem 3er-PIN (4-10-20)

   100 % offline-fähig (klassisches Script, kein ES-Modul, kein fetch).
   ========================================================================== */
(function () {
  'use strict';

  const ECU_KEYS = ['M.1', 'M.2', 'M.3', 'M.4'];
  const TIER1_IDS = ['pudding', 'neon', 'poster', 'stand', 'chair', 'ledbar'];
  const TIER2_IDS = ['tools', 'fridge', 'buzzer', 'radar', 'wagen', 'plate67'];
  const SHOP_PRICES_V7 = {
    pudding: 20, neon: 25, poster: 30, stand: 35, chair: 40, ledbar: 50,
    tools: 60, fridge: 70, buzzer: 80, radar: 90, wagen: 133, plate67: 167
  };

  // Laufzeit-Zustand (nicht in localStorage)
  let activeModuleId = null;
  let activeClueId = null;
  let activeClueZoomId = null;
  let activeGlossId = null;
  let m1PlugAnim = false;
  let m4VaultJustUnlocked = false;
  let localAudioCtx = null;
  let ecuBriefStep = 0;
  let ecuBriefOpen = false;
  let ecuImpulseShown = {};
  let ecuImpulsePlanOpen = {};
  let ecuImpulseTimer = null;
  let ecuImpulseActiveMid = null;
  let ecuImpulseElapsedMs = 0;
  let ecuImpulseLastTick = 0;
  let obdState = null;       // { code, title, bodyHtml, isSymptomOnly }
  let collisionState = null; // { name, icon, hitHtml }
  let radioMsg = '';
  let lastCheckpointMsg = '';
  let m2ScaleFb = null;      // { cls, text }
  let m3EvalA = 2;
  let m4TestCardId = null;
  let m4SliderR = 72;
  let ecuRaf = null;
  let pendingSubmit = false;
  let driveModalOpen = false;
  let drivePaused = false;
  let driveModalResult = null; // null | 'collision' | 'breakdown' | 'pass' | 'win'
  let justUnlockedModuleId = null;
  let bgTrackImg = null;
  function getBgTrackImg() {
    if (!bgTrackImg) {
      bgTrackImg = new Image();
      bgTrackImg.src = 'bilder/ecu_teststrecke_bg.jpeg';
    }
    return (bgTrackImg && bgTrackImg.complete && bgTrackImg.naturalWidth > 0) ? bgTrackImg : null;
  }
  function isAutopilotUnlocked(st) {
    if (!st || !st.ecu) return false;
    return Number(st.ecu.driveFails || 0) >= 3 || !!st.ecu.autopilotOverride;
  }
  function isPresenterOpen() {
    return typeof presenterOpen !== 'undefined' && presenterOpen === true;
  }
  function isModuleFaultUnlocked(st, mid) {
    if (isPresenterOpen()) return true;
    if (!st || !ECU_KEYS.includes(mid)) return false;
    if (st.done && st.done[mid]) return true;
    return !!(st.ecu && st.ecu.faultTriggered && st.ecu.faultTriggered[mid]);
  }
  const ecuCoolCounts = {};
  let ecuCoolTimer = null;
  let ecuCoolSec = 0;
  let strukDraft = {};
  let m1StrukDraft = { q1: '', q2: '' };
  let m2YDraft = '';
  let fridgeDraft = '';

  function startEcuCooldown(btnId, label, scopeKey) {
    if (window.RetryLock && typeof window.RetryLock.startCooldown === 'function') {
      window.RetryLock.startCooldown(btnId, label, scopeKey);
      return;
    }
    if (ecuCoolTimer) clearInterval(ecuCoolTimer);
    const key = scopeKey || btnId;
    ecuCoolCounts[key] = (ecuCoolCounts[key] || 0) + 1;
    const n = ecuCoolCounts[key];
    ecuCoolSec = n === 1 ? 5 : n === 2 ? 12 : 25;
    const b = document.getElementById(btnId);
    if (!b) return;
    b.disabled = true;
    b.textContent = '⏳ Kurz überlegen (' + ecuCoolSec + 's)';
    ecuCoolTimer = setInterval(() => {
      ecuCoolSec--;
      const btn = document.getElementById(btnId);
      if (!btn || ecuCoolSec <= 0) {
        clearInterval(ecuCoolTimer); ecuCoolTimer = null; ecuCoolSec = 0;
        if (btn) { btn.disabled = false; btn.textContent = label; }
      } else {
        btn.textContent = '⏳ Kurz überlegen (' + ecuCoolSec + 's)';
      }
    }, 1000);
  }

  function isEcuCooldownActive(scopeKey) {
    if (window.RetryLock && typeof window.RetryLock.getCooldownRemaining === 'function') {
      return window.RetryLock.getCooldownRemaining(scopeKey) > 0;
    }
    return false;
  }

  function safeUnitMismatch(raw, unit) {
    if (typeof unitMismatchMsg === 'function') return unitMismatchMsg(String(raw || ''), unit);
    return '';
  }
  const obsSprites = {};
  const TRACK_PX_PER_M = 12.0;
  const ecuDriveKeys = { left: false, right: false, down: false };
  const OBS_RENDER_CFG = {
    oil_bucket: { h: 36, yOff: 5,  hitPx: 14, hitH: 22 },
    cone_pair:  { h: 42, yOff: 4,  hitPx: 13, hitH: 24 },
    puddle:     { h: 18, yOff: 14, hitPx: 18, hitH: 10 },
    cable_ramp: { h: 22, yOff: 8,  hitPx: 15, hitH: 14 },
    crate:      { h: 38, yOff: 5,  hitPx: 15, hitH: 22 },
    pothole:    { h: 20, yOff: 14, hitPx: 18, hitH: 10 },
    overhead:   { h: 42, yOff: 0,  hitPx: 26, hitH: 42, isOverhead: true }
  };

  function getObsSprite(obDef) {
    if (!obDef || !obDef.sprite) return null;
    const key = obDef.id;
    if (!obsSprites[key]) {
      const img = new Image();
      img.src = obDef.sprite;
      obsSprites[key] = img;
    }
    const el = obsSprites[key];
    return (el && el.complete && el.naturalWidth > 0) ? el : null;
  }

  function preloadAllObsSprites() {
    const content = C();
    const list = (content && content.testDriveAtmosphere && content.testDriveAtmosphere.obstacles) || [];
    list.forEach(ob => getObsSprite(ob));
  }

  // Canvas-Testfahrt-Zustand (840 x 260)
  const CV_W = 840;
  const CV_H = 260;
  const GROUND_Y = 204;
  let drive = {
    running: false,
    distM: 0,
    startM: 0,
    targetStopM: 500,
    willFailAtStop: true,
    isVictoryLap: false,
    fromSubmit: false,
    failModuleId: 'M.1',
    speedMps: 155,
    playerY: 0,
    playerVy: 0,
    wheelAngle: 0,
    obstacles: [],
    particles: [],
    popups: [],
    styleStreak: 0,
    lastTs: 0,
    sectorAnnounced: 0
  };

  /* ------------------------------------------------------------------------
     1. SICHERE LEXIKALISCHE SCOPE-GETTER (FÜR TOP-LEVEL LET/CONST IN START.HTML)
     ------------------------------------------------------------------------ */
  function getS() {
    return typeof S !== 'undefined' && S && typeof S === 'object' ? S : null;
  }

  function getHintsObj() {
    return typeof HINTS !== 'undefined' && HINTS && typeof HINTS === 'object' ? HINTS : null;
  }

  function getShopItems() {
    return typeof SHOP_ITEMS !== 'undefined' && Array.isArray(SHOP_ITEMS) ? SHOP_ITEMS : [];
  }

  function C() {
    return window.ECU_CONTENT || null;
  }

  function txt(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    const st = getS();
    return (st && st.plainLang && obj.plain) ? obj.plain : (obj.normal || obj.plain || '');
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safePlay(snd) {
    if (typeof playSound === 'function') {
      try { playSound(snd); } catch (e) {}
    }
  }

  function playWhoosh(kind) {
    const st = getS();
    if (!st || st.muted) return;
    try {
      const ctx = (typeof audioCtx !== 'undefined' && audioCtx) ? audioCtx : (localAudioCtx || (() => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        localAudioCtx = new AC();
        return localAudioCtx;
      })());
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      if (kind === 'jump') {
        o.type = 'sine';
        o.frequency.setValueAtTime(220, now);
        o.frequency.exponentialRampToValueAtTime(480, now + 0.14);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.17);
      } else {
        // Gentle chime-whoosh on cleanly clearing an obstacle
        o.type = 'triangle';
        o.frequency.setValueAtTime(523, now);
        o.frequency.exponentialRampToValueAtTime(880, now + 0.13);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.06, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        o.connect(g); g.connect(ctx.destination);
        o.start(now); o.stop(now + 0.24);
      }
    } catch (e) {}
  }

  function safeSave() {
    if (typeof save === 'function') {
      try { save(); } catch (e) {}
    }
  }

  function safeUpdateTopbar() {
    if (typeof updateTopbar === 'function') {
      try { updateTopbar(); } catch (e) {}
    }
  }

  function safeToast(msg) {
    if (typeof showToast === 'function') {
      try { showToast(msg); } catch (e) {}
    }
  }

  function safeLogAttempt(k, ok, rawVal) {
    if (typeof logAttempt === 'function') {
      try { logAttempt(k, ok, rawVal); } catch (e) {}
    }
  }

  function safeEnsureDiag(k) {
    let d = null;
    if (typeof ensureDiag === 'function') {
      try { d = ensureDiag(k); } catch (e) {}
    }
    if (!d) {
      const st = getS();
      if (st) {
        if (!st.diag || typeof st.diag !== 'object') st.diag = {};
        if (!st.diag[k] || typeof st.diag[k] !== 'object') {
          st.diag[k] = { attempts: 0, wrong: [], maxHint: 0, sec: 0, solved: false, impulseUsed: false, logErrors: 0 };
        }
        d = st.diag[k];
      }
    }
    if (d && typeof d === 'object') {
      if (typeof d.impulseUsed !== 'boolean') d.impulseUsed = false;
      if (typeof d.logErrors !== 'number') d.logErrors = 0;
    }
    return d;
  }

  function safeParseNum(raw) {
    if (typeof parseNum === 'function') return parseNum(String(raw || ''));
    const s = String(raw || '').trim().replace(',', '.');
    return s === '' ? NaN : Number(s);
  }

  function ensureEcuState() {
    const st = getS();
    if (!st) return null;
    if (!st.done || typeof st.done !== 'object') st.done = {};
    if (!st.sub || typeof st.sub !== 'object') st.sub = {};
    if (!st.owned || typeof st.owned !== 'object') st.owned = {};
    if (typeof st.plainLang !== 'boolean') st.plainLang = false;
    if (st.probeMode !== 'arcade' && st.probeMode !== 'autopilot') st.probeMode = 'arcade';
    if (typeof st.earnedCoins !== 'number') st.earnedCoins = Number(st.coins || 0);
    if (typeof st.rr67Bonus !== 'boolean') st.rr67Bonus = false;
    if (!st.challenges || typeof st.challenges !== 'object') st.challenges = {};
    if (!st.cumStats || typeof st.cumStats !== 'object') {
      st.cumStats = { wrenchTens: 0, radarPts: 0 };
    }
    if (!st.fridgeCheck || typeof st.fridgeCheck !== 'object') {
      st.fridgeCheck = { breadSeen: false, noteSeen: false, answered: false, wrongId: '' };
    }
    if (!st.debriefing || typeof st.debriefing !== 'object') {
      st.debriefing = { plus: [], delta: '', custom: '', confidence: 0, saved: false };
    }
    if (!st.ecu || typeof st.ecu !== 'object') st.ecu = {};
    if (!st.ecu.clues) st.ecu.clues = {};
    if (!st.ecu.paths) st.ecu.paths = { 'M.1': 'probier', 'M.2': 'probier', 'M.3': 'probier', 'M.4': 'probier' };
    if (!st.ecu.pathsVisited) st.ecu.pathsVisited = {};
    if (!st.ecu.selfCheck) st.ecu.selfCheck = {};
    if (typeof st.ecu.driveFails !== 'number') st.ecu.driveFails = 0;
    if (typeof st.ecu.autopilotOverride !== 'boolean') st.ecu.autopilotOverride = false;
    if (!isAutopilotUnlocked(st) && st.probeMode === 'autopilot') st.probeMode = 'arcade';
    if (!st.ecu.drafts) st.ecu.drafts = {};
    if (!st.ecu.drafts['M.1']) st.ecu.drafts['M.1'] = { pick: '', crankR: 0, q1: '', q2: '', selfTestRan: false };
    if (!st.ecu.drafts['M.2']) st.ecu.drafts['M.2'] = { xRaw: '', xSolved: false, yPick: '', iRaw: '', sliderX: 7, sliderMoved: false, strukPick: '' };
    if (!st.ecu.drafts['M.3']) st.ecu.drafts['M.3'] = { spots: [], spotSolved: false, coefA: '', sign: '+', constAbs: '', termSolved: false, lenRaw: '', evalMoved: false, strukPick: '' };
    if (!st.ecu.drafts['M.4']) st.ecu.drafts['M.4'] = { pin: ['', '', ''], pinSolved: false, cards: [], cardsSolved: false, dynPick: '', strukPick: '', testedCards: [] };
    if (typeof st.ecu.drafts['M.2'].sliderMoved !== 'boolean') st.ecu.drafts['M.2'].sliderMoved = false;
    if (typeof st.ecu.drafts['M.2'].strukPick !== 'string') st.ecu.drafts['M.2'].strukPick = '';
    if (typeof st.ecu.drafts['M.3'].evalMoved !== 'boolean') st.ecu.drafts['M.3'].evalMoved = false;
    if (typeof st.ecu.drafts['M.3'].strukPick !== 'string') st.ecu.drafts['M.3'].strukPick = '';
    if (typeof st.ecu.drafts['M.4'].strukPick !== 'string') st.ecu.drafts['M.4'].strukPick = '';
    if (!Array.isArray(st.ecu.drafts['M.4'].testedCards)) st.ecu.drafts['M.4'].testedCards = [];
    if (!st.ecu.faultTriggered || typeof st.ecu.faultTriggered !== 'object') {
      st.ecu.faultTriggered = {};
    }
    ECU_KEYS.forEach(mid => {
      const att = (st.diag && st.diag[mid] && Number(st.diag[mid].attempts || 0)) || 0;
      st.ecu.faultTriggered[mid] = !!(st.ecu.faultTriggered[mid] || st.done[mid] || att > 0);
      if (st.diag && st.diag[mid] && typeof st.diag[mid] === 'object') {
        if (typeof st.diag[mid].impulseUsed !== 'boolean') st.diag[mid].impulseUsed = false;
        if (typeof st.diag[mid].logErrors !== 'number') st.diag[mid].logErrors = 0;
      }
    });
    const hasEcuProgress = ECU_KEYS.some(mid =>
      !!st.done[mid]
      || !!st.ecu.faultTriggered[mid]
      || ((st.diag && st.diag[mid] && Number(st.diag[mid].attempts || 0)) > 0)
    ) || Object.keys(st.ecu.clues || {}).length > 0;
    if (hasEcuProgress && !st.sub['brief_ecu']) {
      st.sub['brief_ecu'] = true;
    }
    return st;
  }

  function syncEcuHints() {
    const content = C();
    const st = ensureEcuState();
    const hintsObj = getHintsObj();
    if (!content || !hintsObj) return;
    const src = (st && st.plainLang && content.hintsExportPlain) ? content.hintsExportPlain : content.hintsExport;
    if (!src) return;
    ECU_KEYS.forEach(k => {
      if (src[k]) hintsObj[k] = src[k].slice();
    });
  }

  function applyShopPricesV7() {
    const items = getShopItems();
    items.forEach(it => {
      if (SHOP_PRICES_V7[it.id] !== undefined) {
        it.price = SHOP_PRICES_V7[it.id];
      }
      it.shopTier = TIER1_IDS.includes(it.id) ? 1 : 2;
    });
  }

  function all4ChaptersDone() {
    if (typeof chapterDone === 'function') {
      return [1, 2, 3, 4].every(n => chapterDone(n));
    }
    const st = getS();
    const req = ['1.1','1.2','1.3','1.4','2.1','2.2','3.1','3.2','3.3','4.1','4.2','4.3'];
    return !!(st && st.done && req.every(k => st.done[k]));
  }

  function ecuAllDone() {
    const st = getS();
    return !!(st && st.done && ECU_KEYS.every(k => st.done[k]));
  }

  function firstUnsolvedModule() {
    const st = ensureEcuState();
    for (let i = 0; i < ECU_KEYS.length; i++) {
      if (!st || !st.done[ECU_KEYS[i]]) return ECU_KEYS[i];
    }
    return 'M.4';
  }

  function addEarnedCoins(amount) {
    const st = ensureEcuState();
    if (!st) return;
    st.earnedCoins = (st.earnedCoins || 0) + amount;
  }

  function recordPathUse(mid, pathName) {
    const st = ensureEcuState();
    if (!st) return;
    st.ecu.paths[mid] = pathName;
    if (!st.ecu.pathsVisited[mid]) st.ecu.pathsVisited[mid] = {};
    st.ecu.pathsVisited[mid][pathName] = true;
    const d = safeEnsureDiag(mid);
    if (d) {
      const vis = Object.keys(st.ecu.pathsVisited[mid]);
      d.pathUsed = vis.length >= 2 ? 'beide' : (vis[0] || pathName);
    }
    safeSave();
  }

  function markSelfCheckUsed(mid) {
    const st = ensureEcuState();
    if (!st) return;
    const was = !!st.ecu.selfCheck[mid];
    st.ecu.selfCheck[mid] = true;
    const d = safeEnsureDiag(mid);
    if (d) d.selfCheckUsed = true;
    safeSave();
    if (!was) {
      safeToast('✓ Selbstkontrolle genutzt – Selbsttest-Bonus (+35 Aura) gesichert!');
    }
  }

  function awardEcuModule(mid) {
    const st = ensureEcuState();
    if (!st || st.done[mid]) return false;
    const content = C();
    const coins = (content && content.meta && content.meta.currency && content.meta.currency.rewardPerModule) || 25;
    const baseAura = (content && content.meta && content.meta.currency && content.meta.currency.auraBase && content.meta.currency.auraBase[mid]) || 60;
    const profiAura = st.ecu.selfCheck[mid]
      ? ((content && content.meta && content.meta.currency && content.meta.currency.pruefProfiBonusAura) || 35)
      : 0;
    const totalAura = baseAura + profiAura;

    st.done[mid] = true;
    delete ecuImpulseShown[mid];
    if (ecuImpulseActiveMid === mid) clearEcuImpulseTimer();
    st.coins += coins;
    addEarnedCoins(coins);
    st.aura += totalAura;

    const d = safeEnsureDiag(mid);
    if (d) {
      d.solved = true;
      d.selfCheckUsed = !!st.ecu.selfCheck[mid];
      if (!d.pathUsed) d.pathUsed = st.ecu.paths[mid] || 'probier';
    }
    safeSave();
    safeUpdateTopbar();
    if (typeof closeDrawer === 'function' && typeof activeDrawer !== 'undefined' && activeDrawer === 'hints') {
      closeDrawer();
    }

    safePlay(mid === 'M.4' ? 'fanfare' : 'coin');
    setTimeout(() => safePlay('aura'), 140);
    if (typeof spawnFloatReward === 'function') {
      spawnFloatReward('+' + coins + ' Coins 🪙', '#FEF08A', -68);
      setTimeout(() => spawnFloatReward('+' + totalAura + ' Aura ⚡', '#DCFCE7', 68), 160);
    }
    if (typeof spawnConfetti === 'function') {
      spawnConfetti(mid === 'M.4' ? 60 : 28);
    }
    safeToast('Sektor ' + mid + ' bestanden! +' + coins + ' Coins · +' + totalAura + ' Aura' + (profiAura ? ' (inkl. Selbsttest-Bonus!)' : ''));
    return true;
  }

  /* ------------------------------------------------------------------------
     2. FACHLICHE PRÜFLOGIK FÜR M.1 – M.4 (MIT DRY-RUN-MODUS, ZERO SPOILER)
     ------------------------------------------------------------------------ */
  function evaluateModule(mid, logIfAttempt, dryRun) {
    const st = ensureEcuState();
    const content = C();
    const mod = content && content.modules && content.modules[mid];
    if (!st || !mod) return { ok: false, errorKey: '', obdHtml: 'Modul nicht geladen.' };

    const doLog = !dryRun && !!logIfAttempt;
    const doMutate = !dryRun;
    const dr = st.ecu.drafts[mid];
    const fb = mod.obdFeedback || {};

    if (mid === 'M.1') {
      if (!dr.pick) {
        return { ok: false, empty: true, obdHtml: txt(content.sectors[0].symptomText) };
      }
      const opt = mod.options.find(o => o.id === dr.pick);
      if (opt && opt.correct) {
        if (doLog) safeLogAttempt('M.1', true);
        return { ok: true };
      }
      if (doLog) safeLogAttempt('M.1', false, opt ? opt.label : dr.pick);
      const ek = (opt && opt.errorKey) || 'm1_vao';
      return { ok: false, errorKey: ek, obdHtml: txt(fb[ek]) };
    }

    if (mid === 'M.2') {
      const rawX = String(dr.xRaw || '').trim();
      const rawI = String(dr.iRaw || '').trim();
      if (!dr.xSolved && !rawX && !rawI && !dr.yPick) {
        return { ok: false, empty: true, obdHtml: txt(content.sectors[1].symptomText) };
      }

      const multiNums = rawX.match(/-?\d+(?:[.,]\d+)?/g) || [];
      let xOk = !!dr.xSolved;
      if (!xOk) {
        if (multiNums.length >= 2) {
          if (doLog) safeLogAttempt('M.2', false, 'WWA:' + rawX);
          return { ok: false, errorKey: 'm2_wwa', obdHtml: txt(fb.m2_wwa) };
        }
        const xUnitErr = safeUnitMismatch(rawX, 'V');
        if (xUnitErr) return { ok: false, errorKey: 'm2_xUnit', obdHtml: '<b>OBD E02 (Einheit!):</b> ' + xUnitErr };
        const xVal = safeParseNum(rawX);
        if (Number.isNaN(xVal)) {
          return { ok: false, errorKey: 'm2_xOther', obdHtml: txt(fb.m2_xOther) };
        }
        if (Math.abs(xVal - 10) <= 0.05) {
          xOk = true;
          if (doMutate) {
            dr.xSolved = true;
            safeSave();
          }
        } else {
          if (doLog) safeLogAttempt('M.2', false, 'x=' + rawX);
          let ek = 'm2_xOther';
          if (Math.abs(xVal - 12) <= 0.05) ek = 'm2_x12';
          else if (Math.abs(xVal - 30) <= 0.1) ek = 'm2_x30';
          return { ok: false, errorKey: ek, obdHtml: txt(fb[ek]) };
        }
      }

      if (!dr.yPick) {
        return {
          ok: false,
          errorKey: 'm2_yPending',
          obdHtml: st.plainLang
            ? '<b>Teil (a) stimmt!</b> Entscheide jetzt noch bei <b>(b)</b>, ob der andere Buchstabe y denselben Wert haben darf, und trag bei <b>(c)</b> den Strom in Ampere ein.'
            : '<b>OBD E02:</b> Deine Zellspannung <b>x</b> stimmt schon! Beantworte jetzt noch kurz den Check <b>(b)</b> zum Ausgang <b>y</b> und trag bei <b>(c)</b> den Balancer-Strom in Ampere ein.'
        };
      }
      if (dr.yPick !== 'yes') {
        if (doLog) safeLogAttempt('M.2', false, 'y=nein');
        return { ok: false, errorKey: 'm2_yNo', obdHtml: txt(fb.m2_yNo) };
      }

      const iUnitErr = safeUnitMismatch(rawI, 'A');
      if (iUnitErr) return { ok: false, errorKey: 'm2_iUnit', obdHtml: '<b>OBD E02 (Einheit!):</b> ' + iUnitErr };
      const iVal = safeParseNum(rawI);
      if (Number.isNaN(iVal)) {
        return { ok: false, errorKey: 'm2_iPending', obdHtml: txt(fb.m2_iPending) };
      }
      if (Math.abs(iVal - 0.25) <= 0.005) {
        if (doLog) safeLogAttempt('M.2', true);
        return { ok: true };
      }
      if (doLog) safeLogAttempt('M.2', false, 'I=' + rawI);
      let ekI = 'm2_iOther';
      if (Math.abs(iVal - 250) <= 0.5) ekI = 'm2_i250';
      else if (Math.abs(iVal - 25) <= 0.2) ekI = 'm2_i25_ten';
      else if (Math.abs(iVal - 2.5) <= 0.05) ekI = 'm2_i25';
      else if (Math.abs(iVal - 0.025) <= 0.003) ekI = 'm2_i0025';
      else if (iVal >= 1000) ekI = 'm2_iHuge';
      return { ok: false, errorKey: ekI, obdHtml: txt(fb[ekI]) };
    }

    if (mid === 'M.3') {
      let spotOk = !!dr.spotSolved;
      if (!spotOk) {
        if (isEcuCooldownActive('m3-spots')) {
          return {
            ok: false,
            errorKey: 'm3_spotCooldown',
            obdHtml: st.plainLang
              ? '<b>Kurze Nachdenkpause:</b> Prüfe die 4 Programmzeilen in Ruhe und probiere es gleich noch einmal.'
              : '<b>OBD E03 (Kurze Nachdenkpause):</b> Prüfe beide Klammern in Ruhe weiter – gleich kannst du wieder testen.'
          };
        }
        const sp = dr.spots || [];
        if (sp.length === 0 && !dr.coefA && !dr.constAbs) {
          return { ok: false, empty: true, obdHtml: txt(content.sectors[2].symptomText) };
        }
        if (sp.length === 2 && sp.includes('c2') && sp.includes('c4')) {
          spotOk = true;
          if (doMutate) {
            dr.spotSolved = true;
            safeSave();
          }
        } else {
          if (doLog) safeLogAttempt('M.3', false, 'spots:' + sp.join('+'));
          return { ok: false, errorKey: 'm3_spotWrong', obdHtml: txt(fb.m3_spotWrong) };
        }
      }

      let termOk = !!dr.termSolved;
      if (!termOk) {
        const cA = safeParseNum(dr.coefA);
        const cCabs = safeParseNum(dr.constAbs);
        const sign = dr.sign === '-' ? -1 : 1;
        if (Number.isNaN(cA) || Number.isNaN(cCabs) || cCabs < 0) {
          return { ok: false, errorKey: 'm3_termOther', obdHtml: txt(fb.m3_termOther) };
        }
        const cC = sign * cCabs;
        if (Math.abs(cA - 2) <= 0.01 && Math.abs(cC - 10) <= 0.01) {
          termOk = true;
          if (doMutate) {
            dr.termSolved = true;
            safeSave();
          }
        } else {
          const termStr = cA + 'a' + (cC >= 0 ? '+' + cC : cC);
          if (doLog) safeLogAttempt('M.3', false, termStr);
          let ek = 'm3_termOther';
          if (Math.abs(cA - 2) <= 0.01 && Math.abs(cC - (-2)) <= 0.01) ek = 'm3_2a_m2';
          else if (Math.abs(cA - 2) <= 0.01 && Math.abs(cC - 2) <= 0.01) ek = 'm3_2a_p2';
          else if (Math.abs(cA - 2) <= 0.01 && Math.abs(cC - 6) <= 0.01) ek = 'm3_2a_p6';
          else if (Math.abs(cA - 4) <= 0.01 && Math.abs(cC - 10) <= 0.01) ek = 'm3_4a_p10';
          return { ok: false, errorKey: ek, obdHtml: txt(fb[ek]) };
        }
      }

      const lenRaw = String(dr.lenRaw || '').trim();
      if (!lenRaw) {
        return {
          ok: false,
          errorKey: 'm3_lenPending',
          obdHtml: st.plainLang
            ? '<b>Dein Term aus Schritt 2 stimmt!</b> Rechne jetzt bei Schritt 3 noch die Kabellänge für Emilios gemessenes Rahmenmaß <b>a</b> (siehe Handbuch-Skizze) aus.'
            : '<b>OBD E03:</b> Dein korrigierter Term sitzt! Berechne jetzt bei Schritt 3 noch die echte Kabellänge für Emilios gemessenes Rahmenmaß <b>a</b> (siehe Handbuch-Skizze).'
        };
      }
      const lUnitErr = safeUnitMismatch(lenRaw, 'cm');
      if (lUnitErr) return { ok: false, errorKey: 'm3_lenUnit', obdHtml: '<b>OBD E03 (Einheit!):</b> ' + lUnitErr };
      const lenVal = safeParseNum(lenRaw);
      if (Number.isNaN(lenVal)) {
        return { ok: false, errorKey: 'm3_lenOther', obdHtml: txt(fb.m3_lenOther) };
      }
      if (Math.abs(lenVal - 20) <= 0.05) {
        if (doLog) safeLogAttempt('M.3', true);
        return { ok: true };
      }
      if (doLog) safeLogAttempt('M.3', false, 'L(5)=' + lenRaw);
      let ekL = 'm3_lenOther';
      if (Math.abs(lenVal - 35) <= 0.1 || Math.abs(lenVal - 25) <= 0.1) ekL = 'm3_gek35';
      else if (Math.abs(lenVal - 8) <= 0.1 || Math.abs(lenVal - 12) <= 0.1) ekL = 'm3_lenShort';
      return { ok: false, errorKey: ekL, obdHtml: txt(fb[ekL]) };
    }

    if (mid === 'M.4') {
      let pinOk = !!dr.pinSolved;
      if (!pinOk) {
        const p = dr.pin || ['', '', ''];
        if (!p[0] && !p[1] && !p[2] && (!dr.cards || dr.cards.length === 0)) {
          return { ok: false, empty: true, obdHtml: txt(content.sectors[3].symptomText) };
        }
        const n0 = safeParseNum(p[0]);
        const n1 = safeParseNum(p[1]);
        const n2 = safeParseNum(p[2]);
        if (n0 === 4 && n1 === 10 && n2 === 20) {
          pinOk = true;
          if (doMutate) {
            dr.pinSolved = true;
            safeSave();
          }
        } else {
          if (doLog) safeLogAttempt('M.4', false, 'PIN:' + p.join('-'));
          return { ok: false, errorKey: 'm4_pinWrong', obdHtml: txt(fb.m4_pinWrong) };
        }
      }

      let cardsOk = !!dr.cardsSolved;
      if (!cardsOk) {
        if (isEcuCooldownActive('m4-cards')) {
          return {
            ok: false,
            errorKey: 'm4_cardsCooldown',
            obdHtml: st.plainLang
              ? '<b>Kurze Nachdenkpause:</b> Vergleiche die 6 Formelkarten in Ruhe und prüfe es gleich noch einmal.'
              : '<b>OBD E04 (Kurze Nachdenkpause):</b> Prüfe die Formelkarten in Ruhe weiter – gleich kannst du wieder testen.'
          };
        }
        const picked = dr.cards || [];
        if (picked.length !== 3) {
          return { ok: false, errorKey: 'm4_cardCount', obdHtml: txt(fb.m4_cardCount) };
        }
        const isExact = ['f1', 'f2', 'f3'].every(id => picked.includes(id));
        if (isExact) {
          cardsOk = true;
          if (doMutate) {
            dr.cardsSolved = true;
            safeSave();
          }
        } else {
          if (doLog) safeLogAttempt('M.4', false, 'cards:' + picked.join('+'));
          let ekC = 'm4_nenner';
          if (picked.includes('f4')) ekC = 'm4_nenner';
          else if (picked.includes('f5')) ekC = 'm4_mult';
          else if (picked.includes('f6')) ekC = 'm4_nosqrt';
          return { ok: false, errorKey: ekC, obdHtml: txt(fb[ekC]) };
        }
      }

      if (!dr.dynPick) {
        return {
          ok: false,
          errorKey: 'm4_dynPending',
          obdHtml: st.plainLang
            ? '<b>PIN und Formelkarten stimmen!</b> Beantworte jetzt noch Teil <b>(c)</b> zum Lastregler.'
            : '<b>OBD E04:</b> Meister-PIN und Äquivalenz-Matrix sitzen! Beantworte jetzt noch die letzte Vorhersage <b>(c)</b> am Lastregler.'
        };
      }
      if (dr.dynPick === 'double') {
        if (doLog) safeLogAttempt('M.4', true);
        return { ok: true };
      }
      const dOpt = mod.dynQuestion.options.find(o => o.id === dr.dynPick);
      if (doLog) safeLogAttempt('M.4', false, 'dyn:' + dr.dynPick);
      const ekD = (dOpt && dOpt.errorKey) || 'm4_dynHalf';
      return { ok: false, errorKey: ekD, obdHtml: txt(fb[ekD]) };
    }

    return { ok: false, obdHtml: '' };
  }

  /* ------------------------------------------------------------------------
     3. CANVAS-TESTFAHRT (2.000 M · ARCADE & PRÜFSTAND-AUTOPILOT)
     ------------------------------------------------------------------------ */
  function stopTestDrive() {
    if (ecuRaf) {
      cancelAnimationFrame(ecuRaf);
      ecuRaf = null;
    }
    drive.running = false;
    drivePaused = false;
    ecuDriveKeys.left = false;
    ecuDriveKeys.right = false;
    ecuDriveKeys.down = false;
    const st = getS();
    if (!st || st.view !== 'ecu') {
      clearEcuImpulseTimer();
    }
  }

  function buildTrackObstacles(maxMeter, startMeter) {
    const content = C();
    const pool = (content && content.testDriveAtmosphere && content.testDriveAtmosphere.obstacles) || [];
    if (!pool.length) return [];
    const overheadDef = {
      id: 'overhead',
      name: 'Tiefes Baustellen-Schild',
      icon: '🚧',
      sprite: '',
      color: '#FACC15',
      hitLine: {
        normal: 'Bonk! Tiefes Baustellen-Schild gestreift – mit S / ↓ einfach drunter durchducken (oder doppelt springen)!',
        plain: 'Du hast das hohe Schild gestreift. Drücke S oder Pfeil runter zum Ducken!'
      }
    };
    const minM = (startMeter || 0) + 46;
    const list = [];
    let idx = 0;
    for (let m = minM; m < maxMeter - 92; m += 46) {
      const secIdx = Math.min(4, Math.floor(m / 500) + 1);
      const mod500 = m % 500;
      if (mod500 < 36 || mod500 > 410) continue;
      idx++;
      let pick;
      if (idx % 4 === 3) {
        pick = overheadDef;
      } else {
        const eligible = pool.filter(o => (o.minSector || 1) <= secIdx);
        pick = eligible[(idx + secIdx) % eligible.length] || pool[0];
      }
      list.push({ m: m, def: pick, cleared: false });
    }
    return list;
  }

  function buildTrackCollectibles(maxMeter, startMeter) {
    const list = [];
    let idx = 0;
    for (let m = (startMeter || 0) + 30; m < maxMeter - 75; m += 58) {
      idx++;
      if (idx % 3 === 0) {
        list.push({ m: m, y: 66, kind: 'turbo', taken: false });
      } else {
        list.push({ m: m, y: (idx % 2 === 0 ? 74 : 26), kind: 'star', taken: false });
      }
    }
    return list;
  }

  function ensureDriveModal() {
    let modal = document.getElementById('ecu-drive-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ecu-drive-modal';
      modal.className = 'ecu-drive-modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'ECU-Probefahrt');
      document.body.appendChild(modal);
    }
    return modal;
  }

  function closeDriveModal() {
    stopTestDrive();
    driveModalOpen = false;
    const modal = document.getElementById('ecu-drive-modal');
    if (modal) modal.remove();
    const hadFault = !!(obdState && !obdState.isSymptomOnly) || !!obdState || !!justUnlockedModuleId;
    if (justUnlockedModuleId) {
      const st = ensureEcuState();
      if (st && st.sub) st.sub['brief_ecu'] = true;
      ecuBriefOpen = false;
      justUnlockedModuleId = null;
    }
    renderEcuIntoActiveHost();
    if (hadFault) {
      setTimeout(() => {
        const modEl = document.getElementById('ecu-module-host') || document.getElementById('ecu-obd-box');
        if (modEl) try { modEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      }, 60);
    }
  }

  function renderDriveModal() {
    if (!driveModalOpen) return;
    const st = ensureEcuState();
    const content = C();
    if (!st || !content) return;
    const modal = ensureDriveModal();
    const isAuto = st.probeMode === 'autopilot' && isAutopilotUnlocked(st);
    const curSecIdx = Math.min(4, Math.floor(Math.min(1999, drive.distM) / 500) + 1);
    const curRadio = radioMsg || (isAuto
      ? '📻 Ronnie funkt: „AUTOPILOT AKTIV – ich lenke sicher über alle Hindernisse!“'
      : '📻 Ronnie funkt: „Leertaste, Pfeil hoch oder Tippen zum Springen – gib ihm die Sporen!“');
    const autoUnlocked = isAutopilotUnlocked(st);
    const fails = Number(st.ecu.driveFails || 0);
    const remFails = Math.max(0, 3 - fails);

    let resultHtml = '';
    if (driveModalResult === 'collision' && collisionState) {
      resultHtml = '<div class="ecu-collision-banner" role="alert" style="margin-top:0.65rem;">'
        + '<span class="ecu-collision-tag">ℹ️ Hindernis getroffen · KEIN Rechenfehler (' + fails + '/3 Fahrversuche)</span>'
        + '<div style="display:flex;align-items:center;gap:0.65rem;font-size:0.9rem;font-weight:800;">'
        + (collisionState.sprite ? '<img src="' + escHtml(collisionState.sprite) + '" alt="' + escHtml(collisionState.name) + '" style="width:44px;height:44px;object-fit:contain;flex-shrink:0;" onerror="this.style.display=\'none\'" />' : '<span>' + collisionState.icon + '</span>')
        + '<span>' + collisionState.hitHtml + '</span></div>'
        + (autoUnlocked
            ? '<div style="margin-top:0.45rem;font-size:0.84rem;font-weight:800;color:#1E3A8A;">Du hast es 3× selbst probiert — möchtest du jetzt Ronnie ans Steuer lassen?</div>'
            : '<div class="ecu-collision-foot">Noch <b>' + remFails + '</b> Versuch' + (remFails === 1 ? '' : 'e') + ', dann schaltet sich Ronnies Autopilot automatisch frei.</div>')
        + '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.6rem;">'
        + '<button type="button" class="btn btn-y" onclick="ECUHighlight.retryDrive()">↻ Nochmal fahren</button>'
        + (autoUnlocked
            ? '<button type="button" class="btn btn-b" onclick="ECUHighlight.switchToAutopilotAndRun()">🛡️ Autopilot (Ronnie fährt)</button>'
            : '')
        + '<button type="button" class="btn" onclick="ECUHighlight.closeDriveModal()">Schließen / Zurück</button>'
        + '</div></div>';
    } else if (driveModalResult === 'breakdown' && obdState) {
      const mid = drive.failModuleId;
      const fxLblMap = {
        'M.1': 'Motor dreht hoch · Tempo fällt',
        'M.2': 'Spannungsabfall · BMS-Fehler',
        'M.3': 'Kabel zu kurz · Bremst ab',
        'M.4': 'GESPERRT · Meister-Sperre'
      };
      resultHtml = '<div class="ecu-obd-box" role="status" style="margin-top:0.65rem;">'
        + '<div class="ecu-obd-head"><span>🔍 OBD-FEHLERLESEGERÄT · ECU-DIAGNOSE</span><span class="ecu-obd-code">' + escHtml(obdState.code) + '</span></div>'
        + '<div class="ecu-obd-body"><div style="font-weight:900;margin-bottom:0.25rem;">' + escHtml(obdState.title) + '</div>'
        + '<div class="ecu-fault-badge">' + escHtml(fxLblMap[mid] || 'Diagnose nötig') + '</div>'
        + '<div style="margin-top:0.45rem;">' + obdState.bodyHtml + '</div>'
        + '<div style="margin-top:0.65rem;"><button type="button" class="btn btn-y" onclick="ECUHighlight.closeDriveModal()">Zurück zur Aufgabe &amp; Fehler beheben →</button></div>'
        + '</div></div>';
    } else if (driveModalResult === 'pass' || driveModalResult === 'win') {
      const isWin = driveModalResult === 'win';
      const nextHint = drive.failModuleId === 'M.1'
        ? '500 m sauber überstanden! Hoffentlich hält jetzt alles…'
        : drive.failModuleId === 'M.2'
          ? '1.000 m geknackt! Der Roller zieht stark – weiter!'
          : '1.500 m ohne Probleme! Jetzt sieht’s nach freier Fahrt aus…';
      resultHtml = '<div class="fb fb-ok" style="margin-top:0.65rem;">🏁 <b>' + escHtml(isWin ? (lastCheckpointMsg || 'Ziel erreicht!') : nextHint) + '</b>'
        + '<div style="margin-top:0.55rem;display:flex;gap:0.5rem;flex-wrap:wrap;">'
        + (isWin
            ? '<button type="button" class="btn btn-g" onclick="ECUHighlight.closeDriveModal()">Weiter zum Ergebnis →</button>'
            : '<button type="button" class="btn btn-g" onclick="ECUHighlight.startDrive(false)">🚀 ' + (drive.failModuleId === 'M.3' ? 'Endspurt fahren →' : 'Weiterfahren →') + '</button>'
              + '<button type="button" class="btn" onclick="ECUHighlight.closeDriveModal()">Zur Übersicht</button>')
        + '</div></div>';
    }

    const pauseOverlay = drivePaused
      ? '<div class="ecu-pause-overlay"><div style="font-size:1.3rem;font-weight:900;">⏸️ Fahrt pausiert</div>'
        + '<div style="font-size:0.86rem;font-weight:700;">Das Fenster wurde kurz gewechselt – kein Unfall passiert!</div>'
        + '<button type="button" class="btn btn-y btn-lg" onclick="ECUHighlight.resumeDrive()">▶ Weiterfahren</button></div>'
      : '';

    const showTotal = ecuAllDone();
    const heartsStr = '♥'.repeat(Math.max(0, drive.hearts || 0)) + '♡'.repeat(Math.max(0, 3 - (drive.hearts || 0)));
    modal.innerHTML = '<div class="ecu-drive-modal-card">'
      + '<div class="ecu-drive-modal-head">'
      + '<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">'
      + '<span class="ecu-mode-pill' + (isAuto ? ' is-auto' : '') + '">'
      + (isAuto ? '🛡️ AUTOPILOT AKTIV (Ronnie fährt)' : '🎮 Selbst fahren')
      + '</span>'
      + '<span class="ecu-hud-badge" id="ecu-hud-meter">' + (showTotal ? (Math.round(drive.distM) + ' / 2.000 m') : ('Strecke: ' + Math.round(drive.distM) + ' m')) + '</span>'
      + (!isAuto ? '<span class="ecu-hud-badge" id="ecu-hud-hearts" style="color:#F87171;">' + heartsStr + '</span>' : '')
      + '<span class="ecu-hud-badge" id="ecu-hud-sector">' + (showTotal ? ('Sektor ' + curSecIdx + ' / 4') : 'Testlauf aktiv…') + '</span>'
      + '</div>'
      + '<button type="button" class="btn" onclick="ECUHighlight.closeDriveModal()">✕ Schließen</button>'
      + '</div>'
      + '<div style="font-size:0.78rem;font-weight:700;color:var(--muted);margin-bottom:0.45rem;">'
      + (isAuto
          ? 'Ronnie steuert sicher über alle Hindernisse – achte auf die Testfahrt und die Technik.'
          : '<b>W / Space</b>: Springen &amp; Doppelsprung · <b>S / ↓</b>: Ducken · <b>A / D</b>: Tempo · 3 Herzen (Rempler zählen nicht als Rechenfehler!).')
      + '</div>'
      + '<div class="ecu-canvas-wrap"><canvas id="ecu-canvas" width="' + CV_W + '" height="' + CV_H + '"></canvas>' + pauseOverlay + '</div>'
      + '<div class="ecu-radio-strip"><span class="ecu-radio-led" aria-hidden="true"></span><span id="ecu-radio-text">' + curRadio + '</span></div>'
      + (!driveModalResult && !isAuto
          ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-top:0.55rem;flex-wrap:wrap;">'
            + '<span style="font-size:0.78rem;font-weight:700;color:var(--muted);">Tipp: <code>Escape</code> schließt das Fenster · <b>RONNIE STRONG</b> = Turbo-Schild!</span>'
            + '<div style="display:flex;gap:0.45rem;">'
            + '<button type="button" id="ecu-duck-btn" class="btn btn-b" onpointerdown="ECUHighlight.setDuck(true)" onpointerup="ECUHighlight.setDuck(false)" onpointerleave="ECUHighlight.setDuck(false)" onpointercancel="ECUHighlight.setDuck(false)">⬇️ Ducken (S)</button>'
            + '<button type="button" id="ecu-jump-btn" class="ecu-jump-btn" onpointerdown="ECUHighlight.jump()">⬆️ Springen (Space)</button>'
            + '</div></div>'
          : '')
      + resultHtml
      + '</div>';
  }

  function pauseDriveIfActive() {
    if (driveModalOpen && drive.running && !drivePaused) {
      drivePaused = true;
      ecuDriveKeys.left = false;
      ecuDriveKeys.right = false;
      ecuDriveKeys.down = false;
      if (ecuRaf) { cancelAnimationFrame(ecuRaf); ecuRaf = null; }
      renderDriveModal();
      drawTestDriveCanvas(driveModalResult === 'breakdown');
    }
  }

  function resumeDrive() {
    if (!driveModalOpen || !drive.running || !drivePaused) return;
    drivePaused = false;
    drive.lastTs = performance.now();
    renderDriveModal();
    drawTestDriveCanvas(false);
    ecuRaf = requestAnimationFrame(stepTestDrive);
  }

  function setRadioText(str) {
    radioMsg = str;
    const el = document.getElementById('ecu-radio-text');
    if (el) el.innerHTML = str;
  }

  function startTestDrive(fromModuleSubmit) {
    if (!all4ChaptersDone() && !isPresenterOpen()) return;
    const st = ensureEcuState();
    if (!st) return;
    const alreadyCompletePre = ecuAllDone();
    const firstOpenPre = firstUnsolvedModule();
    if (!alreadyCompletePre && fromModuleSubmit) {
      if (firstOpenPre === 'M.3' && !st.ecu.drafts['M.3'].spotSolved && isEcuCooldownActive('m3-spots')) {
        safeToast('⏳ Kurze Nachdenkpause – prüfe die 2 Fehlerstellen noch einen Moment in Ruhe.');
        return;
      }
      if (firstOpenPre === 'M.4' && st.ecu.drafts['M.4'].pinSolved && !st.ecu.drafts['M.4'].cardsSolved && isEcuCooldownActive('m4-cards')) {
        safeToast('⏳ Kurze Nachdenkpause – prüfe die Formelkarten noch einen Moment in Ruhe.');
        return;
      }
    }
    stopTestDrive();
    collisionState = null;
    lastCheckpointMsg = '';

    const content = C();
    const alreadyComplete = ecuAllDone();
    const firstOpen = firstUnsolvedModule();
    activeModuleId = firstOpen;
    const secIdx = ECU_KEYS.indexOf(firstOpen) + 1;
    const targetM = alreadyComplete ? 2000 : secIdx * 500;
    const startM = alreadyComplete ? 0 : Math.max(0, (secIdx - 1) * 500);
    if (fromModuleSubmit) pendingSubmit = true;
    const effectiveSubmit = !!fromModuleSubmit || pendingSubmit;

    // REINER DRY-RUN vor der Fahrt (kein vorzeitiges Logging & keine Mutation!)
    const dryCheck = alreadyComplete ? { ok: true } : evaluateModule(firstOpen, false, true);
    const isAuto = st.probeMode === 'autopilot' && isAutopilotUnlocked(st);
    if (!isAuto && st.probeMode === 'autopilot') st.probeMode = 'arcade';
    // Bei direkter Wiederholung nach einem Rechenfehler im selben Abschnitt kürzerer Anlauf (~11 s statt ~19 s)!
    const wasMathRetry = !alreadyComplete && !!fromModuleSubmit && !!(obdState && !obdState.isSymptomOnly);
    const effectiveStartM = wasMathRetry ? Math.min(targetM - 280, startM + 190) : startM;

    driveModalOpen = true;
    drivePaused = false;
    driveModalResult = null;
    ecuDriveKeys.left = ecuDriveKeys.right = ecuDriveKeys.down = false;
    drive = {
      running: true,
      distM: effectiveStartM,
      startM: effectiveStartM,
      targetStopM: targetM,
      willFailAtStop: !alreadyComplete && !dryCheck.ok,
      isVictoryLap: alreadyComplete,
      fromSubmit: effectiveSubmit,
      failModuleId: firstOpen,
      speedMps: alreadyComplete ? 75 : (isAuto ? 38 : 27),
      playerX: 150,
      playerY: 0,
      playerVy: 0,
      jumpsLeft: 2,
      coyote: 0.1,
      jumpBuf: 0,
      duck: false,
      hearts: 3,
      invuln: 0,
      turbo: 0,
      shake: 0,
      wheelAngle: 0,
      obstacles: buildTrackObstacles(targetM, effectiveStartM),
      collectibles: buildTrackCollectibles(targetM, effectiveStartM),
      particles: [],
      popups: [],
      styleStreak: 0,
      lastTs: performance.now(),
      sectorAnnounced: Math.floor(effectiveStartM / 500)
    };

    const rl = content && content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines;
    if (isAuto && rl && rl.autopilotActive) {
      radioMsg = txt(rl.autopilotActive);
    } else if (rl && rl.start && rl.start.length) {
      radioMsg = txt(rl.start[Math.floor(Math.random() * rl.start.length)]);
    }

    safePlay('boost');
    obdState = null;
    getBgTrackImg();
    renderDriveModal();
    drawTestDriveCanvas(false);
    drive.lastTs = performance.now();
    ecuRaf = requestAnimationFrame(stepTestDrive);
  }

  function doDriveJump(isAutoJump) {
    const onG = drive.playerY <= 4;
    if (onG || drive.coyote > 0) {
      drive.playerVy = 560;
      drive.coyote = 0;
      drive.jumpsLeft = 1;
      drive.jumpBuf = 0;
      if (!isAutoJump) playWhoosh('jump');
    } else if (drive.jumpsLeft > 0) {
      drive.playerVy = 490;
      drive.jumpsLeft = 0;
      drive.jumpBuf = 0;
      if (!isAutoJump) safePlay('boost');
      for (let k = 0; k < 8; k++) {
        drive.particles.push({
          x: (drive.playerX || 150) - 22,
          y: GROUND_Y - drive.playerY - 12,
          vx: -90 - Math.random() * 120,
          vy: (Math.random() - 0.5) * 110,
          life: 0.38,
          color: k % 2 === 0 ? '#FACC15' : '#EF4444'
        });
      }
    }
  }

  function jumpArcade() {
    const st = getS();
    if (!drive.running || !st || st.probeMode !== 'arcade') return;
    drive.jumpBuf = 0.12;
    doDriveJump(false);
    const btn = document.getElementById('ecu-jump-btn');
    if (btn) {
      btn.classList.add('is-pressed');
      setTimeout(() => btn.classList.remove('is-pressed'), 140);
    }
  }

  function stepTestDrive(now) {
    if (!drive.running || drivePaused) return;
    const st = getS();
    const dt = Math.min(0.05, Math.max(0.001, (now - drive.lastTs) / 1000));
    drive.lastTs = now;

    const isAuto = !!(st && st.probeMode === 'autopilot' && isAutopilotUnlocked(st));
    if (drive.invuln > 0) drive.invuln = Math.max(0, drive.invuln - dt);
    if (drive.turbo > 0) drive.turbo = Math.max(0, drive.turbo - dt);
    if (drive.shake > 0) drive.shake = Math.max(0, drive.shake - dt);

    // Sanftes Ausrollen in den letzten 95 m vor einem Pannen-Kontrollpunkt (kein Aufprall!)
    const throttleMps = !isAuto ? (ecuDriveKeys.right ? 5.5 : ecuDriveKeys.left ? -4.5 : 0) : 0;
    const turboBoost = drive.turbo > 0 ? 8.5 : 0;
    let curSpeed = drive.speedMps + throttleMps + turboBoost;
    const remain = drive.targetStopM - drive.distM;
    if (drive.willFailAtStop && remain < 95 && remain > 0) {
      curSpeed = drive.speedMps * Math.max(0.24, remain / 95);
    }
    drive.distM += curSpeed * dt;
    drive.wheelAngle += dt * (curSpeed * 0.45);

    // Horizontal-Steuerung (A/D)
    if (!isAuto) {
      if (ecuDriveKeys.left) drive.playerX = Math.max(105, (drive.playerX || 150) - 180 * dt);
      if (ecuDriveKeys.right) drive.playerX = Math.min(255, (drive.playerX || 150) + 190 * dt);
    } else {
      drive.playerX = 150;
    }

    // Autopilot: Ronnie springt & duckt sich automatisch elegant!
    if (isAuto) {
      drive.duck = false;
      for (let i = 0; i < drive.obstacles.length; i++) {
        const ob = drive.obstacles[i];
        const dxPx = (ob.m - drive.distM) * TRACK_PX_PER_M;
        if (dxPx > -18 && dxPx < 108) {
          if (ob.def.id === 'overhead') {
            drive.duck = true;
          } else if (drive.playerY <= 4 && dxPx > 24 && dxPx < 92) {
            doDriveJump(true);
          }
        }
      }
    } else {
      drive.duck = !!ecuDriveKeys.down && drive.playerY <= 4;
      if (ecuDriveKeys.down && drive.playerY > 4) {
        drive.playerVy = Math.min(drive.playerVy, -520);
      }
    }

    // Coyote-Time, Jump-Buffer & Sprung-Physik
    if (drive.playerY <= 4) {
      drive.coyote = 0.10;
      drive.jumpsLeft = 2;
      if (drive.jumpBuf > 0) doDriveJump(false);
    } else {
      drive.coyote = Math.max(0, (drive.coyote || 0) - dt);
    }
    if (drive.jumpBuf > 0) drive.jumpBuf = Math.max(0, drive.jumpBuf - dt);

    if (drive.playerY > 0 || drive.playerVy > 0) {
      drive.playerY += drive.playerVy * dt;
      drive.playerVy -= 1350 * dt;
      if (drive.playerY <= 0) {
        drive.playerY = 0;
        drive.playerVy = 0;
        drive.jumpsLeft = 2;
      }
    }

    const px = drive.playerX || 150;
    const content = C();
    const curSecCleared = Math.floor(drive.distM / 500);
    if (curSecCleared > drive.sectorAnnounced && drive.distM < drive.targetStopM - 25) {
      drive.sectorAnnounced = curSecCleared;
      const line = content && content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.sectorClear[String(curSecCleared)];
      if (line) setRadioText(txt(line));
      safePlay('relay');
    }

    // Sammel-Boni (Sterne & RONNIE STRONG Turbo-Dosen)
    if (drive.collectibles && drive.collectibles.length) {
      for (let i = 0; i < drive.collectibles.length; i++) {
        const col = drive.collectibles[i];
        if (col.taken) continue;
        const cx = 150 + (col.m - drive.distM) * TRACK_PX_PER_M;
        const cy = GROUND_Y - col.y;
        const pyCenter = GROUND_Y - drive.playerY - (drive.duck ? 18 : 30);
        if (Math.abs(cx - px) < 28 && Math.abs(cy - pyCenter) < 32) {
          col.taken = true;
          if (col.kind === 'turbo') {
            drive.turbo = 3.0;
            safePlay('fizz');
            drive.popups.push({ x: px + 8, y: GROUND_Y - drive.playerY - 76, text: '⚡ TURBO-SCHILD!', life: 1.1, maxLife: 1.1 });
          } else {
            drive.styleStreak = (drive.styleStreak || 0) + 1;
            playWhoosh('clear');
            drive.popups.push({ x: px + 8, y: GROUND_Y - drive.playerY - 74, text: '+25 Style ★', life: 0.9, maxLife: 0.9 });
          }
        }
      }
    }

    // Hindernis-Kollision in echten Pixeln + 3-Herzen-System (NUR im Selbst-fahren-Modus!)
    if (!isAuto) {
      for (let i = 0; i < drive.obstacles.length; i++) {
        const ob = drive.obstacles[i];
        const ox = 150 + (ob.m - drive.distM) * TRACK_PX_PER_M;
        const dxPx = ox - px;
        const cfg = OBS_RENDER_CFG[ob.def.id] || { h: 36, yOff: 5, hitPx: 14, hitH: 22 };
        const spr = getObsSprite(ob.def);
        const halfSpriteW = spr ? Math.max(12, Math.round(cfg.h * (spr.naturalWidth / spr.naturalHeight) * 0.34)) : cfg.hitPx;
        const hitHalfPx = Math.min(28, halfSpriteW + 8);
        const hitH = cfg.hitH || 20;

        if (Math.abs(dxPx) < hitHalfPx + 36 && drive.playerY > (ob.maxAirY || 0)) {
          ob.maxAirY = drive.playerY;
        }
        let isHit = false;
        if (Math.abs(dxPx) < hitHalfPx) {
          if (cfg.isOverhead) {
            // Tiefes Baustellen-Schild (hängt bei y = GROUND_Y - 78 .. GROUND_Y - 40):
            // Ducken (playerY <= 4 && duck) passt drunter durch; Doppelsprung (playerY >= 78) fliegt drüber!
            isHit = !(drive.duck && drive.playerY <= 4) && drive.playerY < 78;
          } else {
            isHit = drive.playerY < hitH;
          }
        }
        if (isHit && drive.invuln <= 0 && drive.turbo <= 0) {
          drive.hearts = Math.max(0, (drive.hearts || 1) - 1);
          drive.invuln = 1.25;
          drive.shake = 0.25;
          safePlay('err');
          updateTrackHudLive();
          if (drive.hearts <= 0) {
            stopTestDrive();
            st.ecu.driveFails = Number(st.ecu.driveFails || 0) + 1;
            safeSave();
            collisionState = {
              name: ob.def.name,
              icon: ob.def.icon,
              sprite: ob.def.sprite || '',
              hitHtml: txt(ob.def.hitLine)
            };
            driveModalResult = 'collision';
            renderDriveModal();
            drawTestDriveCanvas(false);
            return;
          } else {
            drive.popups.push({ x: px, y: GROUND_Y - drive.playerY - 76, text: '−1 ♥ (' + drive.hearts + ' übrig)', life: 1.0, maxLife: 1.0 });
          }
        }
        if (!ob.cleared && dxPx < -(hitHalfPx + 14)) {
          ob.cleared = true;
          if ((ob.maxAirY || 0) >= hitH || (cfg.isOverhead && drive.duck)) {
            drive.styleStreak = (drive.styleStreak || 0) + 1;
            const sTxt = drive.styleStreak >= 2 ? ('+10 Style · ' + drive.styleStreak + '×') : '+10 Style';
            drive.popups.push({ x: px + 8, y: GROUND_Y - 78, text: sTxt, life: 0.95, maxLife: 0.95 });
            for (let k = 0; k < 7; k++) {
              drive.particles.push({
                x: px,
                y: GROUND_Y - 22 - drive.playerY * 0.4,
                vx: -40 + (Math.random() - 0.5) * 140,
                vy: -70 - Math.random() * 90,
                life: 0.48,
                color: k % 2 === 0 ? '#FACC15' : '#38BDF8'
              });
            }
            playWhoosh('clear');
          }
        }
      }
    }

    if (Math.random() < 0.45) {
      drive.particles.push({
        x: 120,
        y: GROUND_Y - 12 - drive.playerY + (Math.random() - 0.5) * 8,
        vx: -120 - Math.random() * 80,
        vy: -20 + (Math.random() - 0.5) * 35,
        life: 0.35,
        color: Math.random() > 0.4 ? '#38BDF8' : '#FEF08A'
      });
    }
    drive.particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    drive.particles = drive.particles.filter(p => p.life > 0);
    drive.popups.forEach(pp => { pp.y -= 42 * dt; pp.life -= dt; });
    drive.popups = drive.popups.filter(pp => pp.life > 0);

    if (drive.distM >= drive.targetStopM) {
      drive.distM = drive.targetStopM;
      finishTestDriveAtCheckpoint();
      return;
    }

    drawTestDriveCanvas(false);
    updateTrackHudLive();
    ecuRaf = requestAnimationFrame(stepTestDrive);
  }

  function finishTestDriveAtCheckpoint() {
    const st = ensureEcuState();
    const content = C();
    if (!st || !content) return;

    // Ehrenrunde nach Abschluss aller 4 Sektoren: kein erneutes Logging/Rewarding
    if (drive.isVictoryLap || ecuAllDone()) {
      stopTestDrive();
      obdState = null;
      lastCheckpointMsg = txt(content.sectors[3].checkpointText);
      const winLines = content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.finishWin;
      if (winLines && winLines[0]) radioMsg = txt(winLines[0]);
      safePlay('fanfare');
      driveModalResult = 'win';
      renderDriveModal();
      drawTestDriveCanvas(false);
      return;
    }

    const mid = drive.failModuleId;
    const sec = content.sectors.find(s => s.id === mid);
    // Erst JETZT am real erreichten Prüfpunkt loggen und ggf. Teilschritte speichern!
    const finalCheck = evaluateModule(mid, drive.fromSubmit, false);
    pendingSubmit = false;

    if (!finalCheck.ok) {
      stopTestDrive();
      if (!st.ecu.faultTriggered) st.ecu.faultTriggered = {};
      const wasTriggered = !!st.ecu.faultTriggered[mid];
      st.ecu.faultTriggered[mid] = true;
      if (!wasTriggered) justUnlockedModuleId = mid;
      safeSave();
      safePlay((sec && sec.breakdownFx && sec.breakdownFx.sound) || 'err');
      const brLine = content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.breakdown[mid];
      if (brLine) radioMsg = txt(brLine);
      obdState = {
        code: (sec && sec.obdCode) || 'E00',
        title: sec ? txt(sec.symptomTitle) : 'OBD-Diagnose',
        bodyHtml: finalCheck.obdHtml || (sec ? txt(sec.symptomText) : ''),
        isSymptomOnly: !!finalCheck.empty
      };
      driveModalResult = 'breakdown';
      renderDriveModal();
      drawTestDriveCanvas(true);
    } else {
      awardEcuModule(mid);
      obdState = null;
      lastCheckpointMsg = sec ? txt(sec.checkpointText) : 'Sektor bestanden!';
      if (mid === 'M.4') {
        stopTestDrive();
        const winLines = content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.finishWin;
        if (winLines && winLines[0]) radioMsg = txt(winLines[0]);
        driveModalResult = 'win';
        renderDriveModal();
        drawTestDriveCanvas(false);
      } else {
        // NAHTLOS WEITERFAHREN! Nicht bei 500/1000/1500 m anhalten –
        // der Fahrer freut sich kurz, und erst vor dem nächsten Punkt bremst der nächste Fehler!
        const nextMid = firstUnsolvedModule();
        activeModuleId = nextMid;
        activeGlossId = null;
        st.taskKey = nextMid;
        safeSave();
        const cIdx = ECU_KEYS.indexOf(mid) + 1;
        const clLine = content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.sectorClear[String(cIdx)];
        if (clLine) setRadioText(txt(clLine));
        const endLbl = sec ? sec.endM.toLocaleString('de-DE') : String(cIdx * 500);
        drive.popups.push({ x: 158, y: GROUND_Y - 92, text: '✓ ' + endLbl + ' m! Läuft!', life: 1.8, maxLife: 1.8 });
        for (let k = 0; k < 12; k++) {
          drive.particles.push({
            x: 155,
            y: GROUND_Y - 30,
            vx: -60 + (Math.random() - 0.5) * 200,
            vy: -90 - Math.random() * 110,
            life: 0.65,
            color: k % 2 === 0 ? '#22C55E' : '#FACC15'
          });
        }
        const nextIdx = ECU_KEYS.indexOf(nextMid) + 1;
        const nextDry = evaluateModule(nextMid, false, true);
        const isAuto = st.probeMode === 'autopilot' && isAutopilotUnlocked(st);
        drive.startM = drive.distM;
        drive.targetStopM = nextIdx * 500;
        drive.failModuleId = nextMid;
        drive.willFailAtStop = !nextDry.ok;
        drive.fromSubmit = false; // Überraschungs-Fund zählt nie als Rechenfehler
        drive.hearts = Math.min(3, (drive.hearts || 0) + 1);
        drive.obstacles = buildTrackObstacles(drive.targetStopM, drive.distM);
        drive.collectibles = buildTrackCollectibles(drive.targetStopM, drive.distM);
        drive.sectorAnnounced = Math.floor(drive.distM / 500);
        drive.running = true;
        drive.lastTs = performance.now();
        updateTrackHudLive();
        ecuRaf = requestAnimationFrame(stepTestDrive);
      }
    }
  }

  function updateTrackHudLive() {
    const showTotal = ecuAllDone();
    const mEl = document.getElementById('ecu-hud-meter');
    if (mEl) mEl.textContent = showTotal ? (Math.round(drive.distM) + ' / 2.000 m') : ('Strecke: ' + Math.round(drive.distM) + ' m');
    const hEl = document.getElementById('ecu-hud-hearts');
    if (hEl) hEl.textContent = '♥'.repeat(Math.max(0, drive.hearts || 0)) + '♡'.repeat(Math.max(0, 3 - (drive.hearts || 0)));
    const sEl = document.getElementById('ecu-hud-sector');
    if (sEl) {
      const idx = Math.min(4, Math.floor(drive.distM / 500) + 1);
      sEl.textContent = showTotal ? ('Sektor ' + idx + ' / 4') : (drive.turbo > 0 ? '⚡ TURBO!' : 'Testlauf aktiv…');
    }
  }

  function drawTestDriveCanvas(isBreakdown) {
    const cv = document.getElementById('ecu-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const st = getS();

    const bgImg = getBgTrackImg();
    if (bgImg) {
      const tileW = Math.round(GROUND_Y * (bgImg.naturalWidth / bgImg.naturalHeight));
      const bgOff = ((drive.distM * 1.9) % tileW + tileW) % tileW;
      for (let x = -bgOff; x < CV_W + tileW; x += tileW) {
        ctx.drawImage(bgImg, Math.floor(x), 0, tileW + 1, GROUND_Y);
      }
    } else {
      const secIdx = Math.min(3, Math.floor(Math.min(1999, drive.distM) / 500));
      const skyColors = ['#E0F2FE', '#DBEAFE', '#FEF3C7', '#DCFCE7'];
      ctx.fillStyle = skyColors[secIdx] || '#E0F2FE';
      ctx.fillRect(0, 0, CV_W, CV_H);

      const bgOffset = (drive.distM * 1.4) % 280;
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 2;
      for (let x = -bgOffset; x < CV_W + 280; x += 280) {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(x + 20, 88, 120, 116);
        ctx.strokeRect(x + 20, 88, 120, 116);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x + 34, 102, 46, 18);
        ctx.strokeRect(x + 34, 102, 46, 18);
        ctx.fillStyle = '#18181B';
        ctx.font = '900 10px system-ui, sans-serif';
        ctx.fillText('HALLE 4', x + 39, 115);

        ctx.fillStyle = '#86EFAC';
        ctx.beginPath();
        ctx.arc(x + 210, 146, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#78350F';
        ctx.fillRect(x + 205, 172, 10, 32);
        ctx.strokeRect(x + 205, 172, 10, 32);
      }
    }

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, GROUND_Y, CV_W, CV_H - GROUND_Y);
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, GROUND_Y, CV_W, 4);

    const pxPerM = TRACK_PX_PER_M;
    const dashOff = (drive.distM * pxPerM) % 64;
    ctx.fillStyle = '#FEF08A';
    for (let x = -dashOff; x < CV_W + 64; x += 64) {
      ctx.fillRect(x, GROUND_Y + 24, 34, 5);
    }

    // Bei Panne Schild leicht rechts vom Roller halten (sanftes Ausrollen, kein Aufprall!)
    // Überraschungs-Effekt: Vor Abschluss nur bereits erreichte + aktuelle Marke zeichnen!
    const revealAllSigns = ecuAllDone();
    const signShiftM = isBreakdown ? 22 : 0;
    [500, 1000, 1500, 2000].forEach((m, i) => {
      const isVisibleSign = revealAllSigns || (m <= drive.targetStopM);
      if (!isVisibleSign) return;
      const sx = 150 + (m + signShiftM - drive.distM) * pxPerM;
      if (sx > -60 && sx < CV_W + 60) {
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx, GROUND_Y);
        ctx.lineTo(sx, GROUND_Y - 82);
        ctx.stroke();
        const solved = !!(st && st.done && st.done[ECU_KEYS[i]]);
        const isGoal = m === 2000 && revealAllSigns;
        ctx.fillStyle = isGoal ? '#16A34A' : (solved ? '#DCFCE7' : '#FACC15');
        ctx.fillRect(sx - 34, GROUND_Y - 108, 68, 28);
        ctx.strokeRect(sx - 34, GROUND_Y - 108, 68, 28);
        ctx.fillStyle = isGoal ? '#FFFFFF' : '#18181B';
        ctx.font = '900 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isGoal ? 'ZIEL 2km' : (m === 2000 ? 'TOR 2km' : m + ' m'), sx, GROUND_Y - 90);
        ctx.textAlign = 'left';
      }
    });

    // Hindernisse zeichnen (auch im Autopilot sichtbar, damit man Ronnie beim Ausweichen zuschauen kann!)
    drive.obstacles.forEach(ob => {
      const ox = 150 + (ob.m - drive.distM) * pxPerM;
      if (ox > -80 && ox < CV_W + 80) {
        if (ob.def.id === 'overhead') {
          // Tief hängendes gelb-schwarzes Baustellen-Schild zum Ducken!
          ctx.strokeStyle = '#18181B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ox - 26, 0); ctx.lineTo(ox - 26, GROUND_Y - 78);
          ctx.moveTo(ox + 26, 0); ctx.lineTo(ox + 26, GROUND_Y - 78);
          ctx.stroke();
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(ox - 34, GROUND_Y - 78, 68, 38);
          ctx.strokeRect(ox - 34, GROUND_Y - 78, 68, 38);
          ctx.fillStyle = '#18181B';
          ctx.font = '900 10px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('DUCKEN ↓', ox, GROUND_Y - 56);
          ctx.textAlign = 'left';
        } else {
          const spr = getObsSprite(ob.def);
          if (spr) {
            const cfg = OBS_RENDER_CFG[ob.def.id] || { h: 36, yOff: 4 };
            const dh = cfg.h;
            const dw = Math.max(20, Math.round(dh * (spr.naturalWidth / spr.naturalHeight)));
            const dx = Math.round(ox - dw / 2);
            const dy = Math.round(GROUND_Y + cfg.yOff - dh);
            if (ob.def.id !== 'puddle' && ob.def.id !== 'pothole') {
              ctx.fillStyle = 'rgba(24,24,27,0.22)';
              ctx.beginPath();
              ctx.ellipse(ox, GROUND_Y + cfg.yOff - 2, dw * 0.42, 4, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.drawImage(spr, dx, dy, dw, dh);
          } else {
            ctx.fillStyle = ob.def.color || '#EA580C';
            ctx.strokeStyle = '#18181B';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(ox - 16, GROUND_Y - 30, 32, 30, 6);
            else ctx.rect(ox - 16, GROUND_Y - 30, 32, 30);
            ctx.fill();
            ctx.stroke();
            ctx.font = '18px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ob.def.icon || '🚧', ox, GROUND_Y - 9);
            ctx.textAlign = 'left';
          }
        }
      }
    });

    // Sammel-Boni zeichnen (Sterne & RONNIE STRONG Turbo-Dosen)
    if (drive.collectibles && drive.collectibles.length) {
      drive.collectibles.forEach(col => {
        if (col.taken) return;
        const cx = 150 + (col.m - drive.distM) * pxPerM;
        if (cx < -30 || cx > CV_W + 30) return;
        const bob = Math.sin(performance.now() * 0.007 + col.m) * 4;
        const cy = GROUND_Y - col.y + bob;
        ctx.save();
        if (col.kind === 'turbo') {
          ctx.fillStyle = '#2563EB';
          ctx.strokeStyle = '#18181B';
          ctx.lineWidth = 2.2;
          ctx.fillRect(cx - 9, cy - 13, 18, 26);
          ctx.strokeRect(cx - 9, cy - 13, 18, 26);
          ctx.fillStyle = '#FACC15';
          ctx.font = '900 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚡', cx, cy + 5);
        } else {
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#18181B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#18181B';
          ctx.font = '900 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★', cx, cy + 4);
        }
        ctx.restore();
      });
    }

    drive.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life * 2.5);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    const sx = (drive.playerX || 150) + (drive.shake > 0 ? (Math.random() - 0.5) * 8 : 0);
    const sy = GROUND_Y - drive.playerY;
    ctx.save();
    ctx.translate(sx, sy);
    if (drive.invuln > 0 && Math.floor(drive.invuln * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    if (drive.turbo > 0) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, drive.duck ? -22 : -32, 34, drive.duck ? 24 : 34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(24,24,27,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 3 + drive.playerY, Math.max(12, 26 - drive.playerY * 0.2), 5, 0, 0, Math.PI * 2);
    ctx.fill();

    [-16, 18].forEach(wx => {
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(wx, -8, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(wx, -8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-18, -16, 38, 7);
    ctx.strokeRect(-18, -16, 38, 7);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-28, -23, 14, 9);
    ctx.strokeRect(-28, -23, 14, 9);

    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(17, -14);
    ctx.lineTo(13, -46);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(18, -42, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (drive.duck) {
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(-14, -31, 24, 14);
      ctx.strokeRect(-14, -31, 24, 14);
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(10, -33, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(10, -35, 7.5, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(-7, -45, 13, 27);
      ctx.strokeRect(-7, -45, 13, 27);
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(0, -53, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -55, 8.2, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }

    if (isBreakdown) {
      const fxMid = drive.failModuleId || 'M.1';
      if (fxMid === 'M.1') {
        // E01: leichte weiße Rauchwölkchen + orange Warn-LED
        ctx.fillStyle = 'rgba(248,250,252,0.88)';
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.5;
        [[-26, -34, 10], [-36, -47, 12], [-28, -58, 9]].forEach(([rx, ry, rr]) => {
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.fillStyle = '#F97316';
        ctx.fillRect(-16, -78, 122, 20);
        ctx.strokeStyle = '#18181B'; ctx.strokeRect(-16, -78, 122, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 10px ui-monospace, monospace';
        ctx.fillText('E01 · MOTOR DREHT', -10, -64);
      } else if (fxMid === 'M.2') {
        // E02: blaue Strom-Puffs + rotes Akku-Symbol
        ctx.fillStyle = '#38BDF8';
        [[-26, -24, 5], [-34, -36, 4], [-18, -32, 3.5]].forEach(([rx, ry, rr]) => {
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-24, -18); ctx.lineTo(-34, -26); ctx.lineTo(-27, -34); ctx.lineTo(-36, -42); ctx.stroke();
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(-16, -78, 126, 20);
        ctx.strokeStyle = '#18181B'; ctx.strokeRect(-16, -78, 126, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 10px ui-monospace, monospace';
        ctx.fillText('E02 · SPANNUNG ↓↓', -10, -64);
      } else if (fxMid === 'M.3') {
        // E03: graubrauner Bremsstaub an den Reifen + rotes Bremslicht
        ctx.fillStyle = 'rgba(120,113,108,0.72)';
        [[-22, -6, 9], [-34, -9, 11], [-44, -6, 7]].forEach(([rx, ry, rr]) => {
          ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#EF4444';
        ctx.beginPath(); ctx.arc(-28, -19, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EA580C';
        ctx.fillRect(-16, -78, 126, 20);
        ctx.strokeStyle = '#18181B'; ctx.strokeRect(-16, -78, 126, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 10px ui-monospace, monospace';
        ctx.fillText('E03 · BREMST AB!', -10, -64);
      } else {
        // E04: KEIN Rauch! ruhiges blaues Schloss-Symbol „GESPERRT“
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(-16, -78, 118, 20);
        ctx.strokeStyle = '#18181B'; ctx.strokeRect(-16, -78, 118, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 10px ui-monospace, monospace';
        ctx.fillText('🔒 E04 GESPERRT', -10, -64);
      }
    }

    ctx.restore();

    if (drive.popups && drive.popups.length) {
      drive.popups.forEach(pp => {
        const a = Math.max(0, Math.min(1, pp.life / (pp.maxLife || 1)));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = '900 13px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(pp.text).width + 16;
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(pp.x - tw / 2, pp.y - 16, tw, 22, 8);
        else ctx.rect(pp.x - tw / 2, pp.y - 16, tw, 22);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181B';
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      });
    }

    const pct = ecuAllDone()
      ? Math.min(1, Math.max(0, drive.distM / 2000))
      : Math.min(1, Math.max(0, (drive.distM - drive.startM) / Math.max(1, drive.targetStopM - drive.startM)));
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, CV_H - 10, CV_W, 10);
    ctx.fillStyle = isBreakdown ? '#EF4444' : (ecuAllDone() ? '#22C55E' : '#38BDF8');
    ctx.fillRect(0, CV_H - 10, Math.round(CV_W * pct), 10);
  }

  /* ------------------------------------------------------------------------
     4. GEZIELTE LIVE-DOM-UPDATES (KEIN FOKUS- ODER DRAG-VERLUST!)
     ------------------------------------------------------------------------ */
  function updateM2SliderDom() {
    const st = getS();
    if (!st) return;
    const sx = Number(st.ecu.drafts['M.2'].sliderX || 7);
    const sum = sx * 3 + 6;
    const lblX = document.getElementById('ecu-m2-slider-lbl');
    const lblSum = document.getElementById('ecu-m2-sum-lbl');
    const bar = document.getElementById('ecu-m2-scale-bar');
    if (lblX) lblX.textContent = 'Gekoppeltes x = ' + sx + ' V';
    if (lblSum) {
      lblSum.textContent = 'Summe: ' + sx + ' + ' + sx + ' + ' + sx + ' + 6 = ' + sum + ' V (Ziel: 36 V)';
      lblSum.style.color = sum === 36 ? '#15803D' : sum > 36 ? '#DC2626' : '#2563EB';
    }
    if (bar) {
      bar.classList.toggle('is-match', sum === 36);
      bar.classList.toggle('is-over', sum > 36);
    }
    const maxV = 51;
    const xPct = (sx / maxV * 100).toFixed(2);
    ['ecu-m2-x1', 'ecu-m2-x2', 'ecu-m2-x3'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.style.width = xPct + '%';
        el.textContent = 'x=' + sx;
      }
    });
    const diff = 36 - sum;
    const gapEl = document.getElementById('ecu-m2-gap');
    if (gapEl) {
      gapEl.style.display = diff === 0 ? 'none' : 'block';
      gapEl.style.left = ((diff > 0 ? sum : 36) / maxV * 100).toFixed(2) + '%';
      gapEl.style.width = (Math.abs(diff) / maxV * 100).toFixed(2) + '%';
      gapEl.classList.toggle('is-low', diff > 0);
      gapEl.classList.toggle('is-high', diff < 0);
    }
    const badge = document.getElementById('ecu-m2-diff-badge');
    if (badge) {
      badge.textContent = diff === 0 ? '✓ Exakt 36 V!' : diff > 0 ? ('−' + diff + ' V fehlen') : ('+' + (-diff) + ' V zu viel');
      badge.className = 'ecu-diff-badge ' + (diff === 0 ? 'is-ok' : diff > 0 ? 'is-low' : 'is-high');
    }
  }

  function updateM3EvalDom() {
    const st = getS();
    if (!st) return;
    const dr = st.ecu.drafts['M.3'];
    const aNum = Number.isFinite(Number(m3EvalA)) ? Number(m3EvalA) : 2;
    const origVal = 3 * (aNum + 2) - (aNum - 4);
    const kevinVal = 2 * aNum - 2;
    const uCoef = parseFloat(String(dr.coefA || '').replace(',', '.'));
    const uConstAbs = parseFloat(String(dr.constAbs || '').replace(',', '.'));
    const hasUserTerm = !Number.isNaN(uCoef) && !Number.isNaN(uConstAbs) && uConstAbs >= 0;
    const uVal = hasUserTerm ? (uCoef * aNum + (dr.sign === '-' ? -uConstAbs : uConstAbs)) : null;

    const elOrig = document.getElementById('ecu-m3-eval-orig');
    const elKev = document.getElementById('ecu-m3-eval-kevin');
    const elUser = document.getElementById('ecu-m3-eval-user');
    const elCard = document.getElementById('ecu-m3-eval-user-card');
    if (elOrig) elOrig.textContent = String(origVal);
    if (elKev) elKev.textContent = String(kevinVal);
    if (elUser) elUser.textContent = hasUserTerm ? String(uVal) : '—';
    if (elCard) {
      elCard.classList.remove('is-match', 'is-diff');
      if (hasUserTerm) {
        elCard.classList.add(Math.abs(uVal - origVal) < 0.001 ? 'is-match' : 'is-diff');
      }
    }
  }

  function updateM4SliderDom() {
    const el = document.getElementById('ecu-m4-live-readout');
    if (!el) return;
    const pLive = ((36 * 36) / m4SliderR).toFixed(1).replace('.0', '').replace('.', ',');
    el.innerHTML = 'R = ' + m4SliderR + ' Ω  →  P = 1.296 / ' + m4SliderR + ' = <span style="color:#15803D;">' + pLive + ' W</span>';
  }

  /* ------------------------------------------------------------------------
     5. UI-RENDERING: ECU-GENERALPROBE (M.1 – M.4)
     ------------------------------------------------------------------------ */
  function rectOverlapArea(a, b) {
    const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return x * y;
  }

  function adjustFocusTagPositions(stageEl) {
    const stg = stageEl || document.getElementById('ecu-zoom-stage');
    if (!stg) return;
    const boxes = Array.from(stg.querySelectorAll('.ecu-focus-box'));
    if (!boxes.length) return;
    const sr = stg.getBoundingClientRect();
    if (sr.width < 10 || sr.height < 10) return;

    const placedTags = [];
    const baseStates = boxes.map(box => {
      const tag = box.querySelector('.ecu-focus-tag');
      if (!tag) return null;
      return {
        box,
        tag,
        origRight: tag.classList.contains('is-right-aligned')
      };
    }).filter(Boolean);

    const boxRects = boxes.map(b => b.getBoundingClientRect());
    const variants = [
      [],
      ['is-right-aligned'],
      ['is-below'],
      ['is-below', 'is-right-aligned'],
      ['is-inside'],
      ['is-inside', 'is-right-aligned'],
      ['is-inside-bottom'],
      ['is-inside-bottom', 'is-right-aligned']
    ];

    baseStates.forEach((item, idx) => {
      const { tag, origRight } = item;
      const sibRects = boxRects.filter((_, j) => j !== idx);
      let bestClasses = origRight ? ['is-right-aligned'] : [];
      let bestPenalty = Infinity;

      const order = origRight
        ? variants.slice().sort((a, b) => (b.includes('is-right-aligned') ? 1 : 0) - (a.includes('is-right-aligned') ? 1 : 0))
        : variants;

      for (let v = 0; v < order.length; v++) {
        const clsList = order[v];
        tag.classList.remove('is-inside', 'is-below', 'is-inside-bottom', 'is-right-aligned');
        clsList.forEach(c => tag.classList.add(c));
        const tr = tag.getBoundingClientRect();

        const outStage = (tr.left < sr.left - 1 || tr.right > sr.right + 1 || tr.top < sr.top - 1 || tr.bottom > sr.bottom + 1);
        let overlapSib = 0;
        for (let j = 0; j < sibRects.length; j++) {
          overlapSib += rectOverlapArea(tr, sibRects[j]);
        }
        let overlapTag = 0;
        for (let j = 0; j < placedTags.length; j++) {
          overlapTag += rectOverlapArea(tr, placedTags[j]);
        }

        const penalty = (outStage ? 1e6 : 0) + overlapSib * 10 + overlapTag * 20;
        if (penalty === 0) {
          bestClasses = clsList;
          bestPenalty = 0;
          break;
        }
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestClasses = clsList;
        }
      }

      tag.classList.remove('is-inside', 'is-below', 'is-inside-bottom', 'is-right-aligned');
      bestClasses.forEach(c => tag.classList.add(c));
      placedTags.push(tag.getBoundingClientRect());
    });
  }

  function syncZoomStageAspect(img) {
    if (!img) return;
    const s = img.closest ? img.closest('.ecu-zoom-stage') : null;
    if (!s) return;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      s.style.aspectRatio = img.naturalWidth + ' / ' + img.naturalHeight;
    }
    s.classList.add('is-loaded');
    adjustFocusTagPositions(s);
  }

  function hydrateCachedZoomStages() {
    const imgs = document.querySelectorAll('.ecu-zoom-stage .ecu-zoom-img');
    imgs.forEach(img => {
      if (img.complete && img.naturalWidth > 0) syncZoomStageAspect(img);
    });
    const stg = document.getElementById('ecu-zoom-stage');
    if (stg) adjustFocusTagPositions(stg);
  }

  function renderEcuIntoActiveHost() {
    const st = ensureEcuState();
    if (!st) return;
    if (st.view === 'ecu') {
      const app = document.getElementById('app');
      if (app) renderEcuView(app);
    } else if (st.view === 'task' && ECU_KEYS.includes(st.taskKey)) {
      API.open(st.taskKey);
    }
    if (window.RetryLock && typeof window.RetryLock.applyCooldowns === 'function') {
      window.RetryLock.applyCooldowns();
    }
  }

  function getEcuImpulseDelayMs() {
    return (typeof window.__RONNIE_IMPULSE_MS === 'number' && window.__RONNIE_IMPULSE_MS >= 0)
      ? window.__RONNIE_IMPULSE_MS
      : 30000;
  }

  function clearEcuImpulseTimer() {
    if (ecuImpulseTimer) {
      clearInterval(ecuImpulseTimer);
      ecuImpulseTimer = null;
    }
    ecuImpulseActiveMid = null;
    ecuImpulseElapsedMs = 0;
    ecuImpulseLastTick = 0;
  }

  function renderEcuImpulseHtml(mid, st) {
    const plain = !!(st && st.plainLang);
    const nudges = {
      'M.1': {
        normal: 'Orientiere dich zuerst oben an den beiden Bild-Indizien (Typenschild & Notiz): Welche Größe dreht sich häufiger als die andere? Prüfe deine Idee anschließend in einem der beiden Lernwege direkt darunter.',
        plain: 'Schau zuerst oben beide Bilder an. Überlege: Welche Zahl muss größer sein – Motor oder Rad? Teste deine Idee danach direkt in den Lernwegen darunter.'
      },
      'M.2': {
        normal: 'Schau zuerst in die Platinenansicht oben: Wie hängen die gleichen Zell-Symbole und das feste Stützmodul zusammen, und welche Einheit erwartet die ECU beim Balancer-Strom? Die gekoppelte Balken-Waage hilft dir beim Prüfen.',
        plain: 'Schau zuerst oben in die Bilder zur Batterie-Platine und zum Aufkleber. Achte auf gleiche Buchstaben und auf die richtige Einheit für den Strom.'
      },
      'M.3': {
        normal: 'Vergleiche oben zuerst das Werkstatthandbuch mit Kevins ECU-Ausdruck: Schau dir beide Klammern getrennt an (Faktor vor der Klammer und Vorzeichen vor der zweiten Klammer) und prüfe deinen Term mit einer eigenen Testzahl.',
        plain: 'Vergleiche oben das Handbuch mit Kevins Zettel. Prüfe beide Klammern einzeln und teste deinen Term mit einer eigenen Zahl.'
      },
      'M.4': {
        normal: 'Für das erste Schloss brauchst du deine drei gesammelten Kennwerte vom Notiz-Klemmbrett oben. Danach hilft dir beim Prüfen der Formelkarten eine gemeinsame Testprobe statt Raten.',
        plain: 'Für das Schloss brauchst du deine 3 Werte vom Klemmbrett oben. Danach kannst du die Formelkarten mit einem gemeinsamen Zahlen-Beispiel prüfen.'
      }
    };
    const msgObj = nudges[mid] || nudges['M.1'];
    const msg = plain ? msgObj.plain : msgObj.normal;
    const isOpen = !!ecuImpulsePlanOpen[mid];
    const planHtml = '<details id="ecu-impulse-details" class="werkstatt-plan ecu-impulse-plan"' + (isOpen ? ' open' : '') + '>'
      + '<summary><span>📋 ' + (plain ? 'Optionaler Impuls: 4-Schritte-Plan öffnen' : 'Optionaler Impuls: 4-Schritte-Werkstattplan aufklappen') + '</span><span class="wp-arrow">▼</span></summary>'
      + '<div class="werkstatt-plan-body"><div class="wp-steps">'
      + '<div class="wp-step"><b>1. Indizien &amp; Größen</b><span>' + (plain ? 'Beide Hinweise oben im Zoom genau ablesen.' : 'Bild-Indizien oben heranzoomen &amp; Einheiten prüfen.') + '</span></div>'
      + '<div class="wp-step"><b>2. Rechenweg testen</b><span>' + (plain ? 'Einen der beiden Wege darunter kurz ausprobieren.' : 'Einen der beiden Rechenwege direkt darunter nutzen.') + '</span></div>'
      + '<div class="wp-step"><b>3. Sauber eintragen</b><span>' + (plain ? 'Passenden Wert oder Stecker auswählen.' : 'Werte bzw. Codier-Stecker Schritt für Schritt festlegen.') + '</span></div>'
      + '<div class="wp-step"><b>4. Gegenprobe</b><span>' + (plain ? 'Mit einer einfachen Zahl selbst prüfen (+35 Aura).' : 'Vor der Testfahrt selbst prüfen (+35 Aura-Bonus).') + '</span></div>'
      + '</div></div></details>';
    return '<div class="ecu-delayed-impulse" role="status">'
      + '<div class="ecu-delayed-impulse-head">'
      + '<span>💡 Kleiner Werkstatt-Impuls</span>'
      + '<button type="button" class="btn ecu-impulse-btn" onclick="ECUHighlight.openHintsForActive()">💡 Tipps öffnen</button>'
      + '</div>'
      + '<div class="ecu-delayed-impulse-body">' + escHtml(msg) + '</div>'
      + planHtml
      + '</div>';
  }

  function bindEcuImpulseDetails(mid) {
    const det = document.getElementById('ecu-impulse-details');
    if (!det || det.__ecuToggleBound) return;
    det.__ecuToggleBound = true;
    det.addEventListener('toggle', function () {
      ecuImpulsePlanOpen[mid] = det.open;
      if (det.open) {
        const d = safeEnsureDiag(mid);
        if (d) {
          d.impulseUsed = true;
          safeSave();
        }
      }
    });
  }

  function bindEcuImpulseInteractions(card) {
    if (!card || card.__ecuImpulseBound) return;
    card.__ecuImpulseBound = true;
    const onInteract = function (ev) {
      if (ev && ev.target && ev.target.closest && ev.target.closest('#ecu-delayed-impulse-slot')) return;
      if (!ecuImpulseActiveMid || ecuImpulseShown[ecuImpulseActiveMid]) return;
      ecuImpulseElapsedMs = 0;
      ecuImpulseLastTick = Date.now();
    };
    card.addEventListener('input', onInteract);
    card.addEventListener('change', onInteract);
    card.addEventListener('click', onInteract);
  }

  function syncEcuImpulseTimer(mid, st) {
    if (!st || st.view !== 'ecu' || !(st.sub && st.sub['brief_ecu']) || ecuBriefOpen || !ECU_KEYS.includes(mid) || st.done[mid] || !isModuleFaultUnlocked(st, mid)) {
      clearEcuImpulseTimer();
      return;
    }
    const att = (st.diag && st.diag[mid] && Number(st.diag[mid].attempts || 0)) || 0;
    if (att >= 2) {
      ecuImpulseShown[mid] = true;
    }
    if (ecuImpulseShown[mid]) {
      clearEcuImpulseTimer();
      const slot = document.getElementById('ecu-delayed-impulse-slot');
      if (slot) {
        if (!slot.innerHTML) slot.innerHTML = renderEcuImpulseHtml(mid, st);
        bindEcuImpulseDetails(mid);
      }
      return;
    }
    if (ecuImpulseTimer && ecuImpulseActiveMid === mid) {
      return;
    }
    clearEcuImpulseTimer();
    ecuImpulseActiveMid = mid;
    ecuImpulseElapsedMs = 0;
    ecuImpulseLastTick = Date.now();
    const delayMs = getEcuImpulseDelayMs();
    const tickMs = Math.max(25, Math.min(250, Math.floor(delayMs / 6) || 25));
    ecuImpulseTimer = setInterval(function () {
      const curSt = getS();
      const now = Date.now();
      if (!curSt || curSt.view !== 'ecu' || !(curSt.sub && curSt.sub['brief_ecu']) || ecuBriefOpen || !ECU_KEYS.includes(mid) || curSt.done[mid] || !isModuleFaultUnlocked(curSt, mid)) {
        clearEcuImpulseTimer();
        return;
      }
      const isDrawerOpen = (typeof activeDrawer !== 'undefined' && activeDrawer !== null);
      if (driveModalOpen || isDrawerOpen || document.hidden) {
        ecuImpulseLastTick = now;
        return;
      }
      ecuImpulseElapsedMs += Math.max(0, now - ecuImpulseLastTick);
      ecuImpulseLastTick = now;
      if (ecuImpulseElapsedMs >= getEcuImpulseDelayMs()) {
        ecuImpulseShown[mid] = true;
        clearEcuImpulseTimer();
        const slot = document.getElementById('ecu-delayed-impulse-slot');
        if (slot && !slot.innerHTML) {
          slot.innerHTML = renderEcuImpulseHtml(mid, curSt);
          bindEcuImpulseDetails(mid);
        }
      }
    }, tickMs);
  }

  function renderEcuBriefingDeckHtml(content, st) {
    const step = Math.max(0, Math.min(2, Number(ecuBriefStep) || 0));
    const alreadyUnlocked = isModuleFaultUnlocked(st, activeModuleId) || ecuAllDone();
    const bannerFb = '<svg viewBox="0 0 460 150" width="100%"><rect width="460" height="150" rx="8" fill="#FEF9C3" stroke="#18181B" stroke-width="2.5"/><text x="230" y="66" font-size="18" font-weight="900" text-anchor="middle">🛠️ PROBEFAHRT HINTER HALLE 4</text><text x="230" y="96" font-size="12" font-weight="700" fill="#52525B" text-anchor="middle">Testen, ob Kevins Bordcomputer wirklich hält!</text></svg>';

    let cardHtml = '';
    if (step === 0) {
      const d0 = content.briefing.introDialog[0];
      cardHtml = '<h2>' + escHtml(txt(content.briefing.title)) + '</h2>'
        + '<div class="chapter-banner"><div class="chapter-banner-media">'
        + (typeof smartImg === 'function' ? smartImg('ecu_generalprobe_banner', txt(content.briefing.title), bannerFb, 'ratio-16-9') : bannerFb)
        + '</div><div class="chapter-caption">' + escHtml(txt(content.briefing.bannerCaption)) + '</div></div>'
        + (d0
            ? '<div class="ecu-dialog-row is-' + d0.speaker + '" style="margin-top:0.55rem;">'
              + (typeof avatarHtml === 'function' ? avatarHtml(d0.speaker, true) : '')
              + '<div><b>' + (d0.speaker === 'ronnie' ? 'Raketen-Ronnie' : 'Emilio') + ':</b> ' + txt(d0) + '</div></div>'
            : '');
    } else if (step === 1) {
      const dRest = content.briefing.introDialog.slice(1);
      const step2H = (content.briefing.step2Title ? txt(content.briefing.step2Title) : 'So läuft die Probefahrt hinter Halle 4');
      cardHtml = '<h2 style="margin-bottom:0.55rem;">' + escHtml(step2H) + '</h2>'
        + '<div class="ecu-dialog-stack">'
        + dRest.map(d =>
            '<div class="ecu-dialog-row is-' + d.speaker + '">'
            + (typeof avatarHtml === 'function' ? avatarHtml(d.speaker, true) : '')
            + '<div><b>' + (d.speaker === 'ronnie' ? 'Raketen-Ronnie' : 'Emilio') + ':</b> ' + txt(d) + '</div></div>'
          ).join('')
        + '</div>';
    } else {
      cardHtml = '<h2 style="margin-bottom:0.55rem;">' + escHtml(txt(content.briefing.rulesBox.title)) + '</h2>'
        + '<div class="ecu-briefing-grid">'
        + '<div class="ecu-rules-box"><ul>'
        + content.briefing.rulesBox.items.map((it, i) => '<li><span class="ecu-rule-dot">' + (i + 1) + '</span><span>' + txt(it) + '</span></li>').join('')
        + '</ul></div>'
        + '<div class="ecu-partner-box"><b>🤝 ' + escHtml(txt(content.briefing.partnerHint.title)) + '</b><span>' + txt(content.briefing.partnerHint.text) + '</span></div>'
        + '</div>';
    }

    const dotsHtml = [0, 1, 2].map(i =>
      '<span class="ecu-brief-dot' + (i === step ? ' is-active' : (i < step ? ' is-done' : '')) + '"></span>'
    ).join('');

    const navRight = step < 2
      ? '<button type="button" class="btn btn-y ecu-brief-nav-btn" onclick="ECUHighlight.nextBriefStep()">Weiter →</button>'
      : (alreadyUnlocked
          ? '<button type="button" class="btn btn-g ecu-brief-nav-btn" onclick="ECUHighlight.finishBriefing(false)">✓ Weiter zur Aufgabe</button>'
          : '<button type="button" class="btn btn-g ecu-brief-nav-btn" onclick="ECUHighlight.finishBriefing(true)">🚀 Testfahrt starten</button>');

    return '<div class="panel ecu-brief-deck">'
      + '<div class="ecu-brief-top">'
      + '<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">'
      + '<span class="comic-tag" style="margin-bottom:0;">Probefahrt hinter Halle 4</span>'
      + '<span class="ecu-brief-step-pill">Schritt ' + (step + 1) + ' / 3</span>'
      + '</div>'
      + '<button type="button" class="btn ecu-brief-skip" onclick="ECUHighlight.skipBriefing()">Überspringen ✕</button>'
      + '</div>'
      + '<div class="ecu-brief-dots" aria-hidden="true">' + dotsHtml + '</div>'
      + '<div class="ecu-brief-card-body">' + cardHtml + '</div>'
      + '<div class="ecu-brief-footer">'
      + '<div class="ecu-brief-nav">'
      + (step > 0 ? '<button type="button" class="btn ecu-brief-nav-btn" onclick="ECUHighlight.prevBriefStep()">← Zurück</button>' : '<span></span>')
      + navRight
      + '</div>'
      + '</div>'
      + '</div>';
  }

  function renderEcuView(app) {
    const st = ensureEcuState();
    syncEcuHints();
    const content = C();
    if (!content || !st) {
      app.innerHTML = '<div class="panel"><h2>ecu_content.js fehlt</h2><p>Bitte binde <code>ecu_content.js</code> vor <code>ecu_highlight.js</code> ein.</p></div>';
      return;
    }

    if (!activeModuleId || !ECU_KEYS.includes(activeModuleId) || !isModuleFaultUnlocked(st, activeModuleId)) {
      activeModuleId = firstUnsolvedModule();
    }
    st.taskKey = activeModuleId;
    const modUnlocked = isModuleFaultUnlocked(st, activeModuleId);

    const allDone = ecuAllDone();
    const langBtnLbl = st.plainLang ? content.ui.togglePlainLang.labelOn : content.ui.togglePlainLang.labelOff;

    const showBriefDeck = !(st.sub && st.sub['brief_ecu']) || ecuBriefOpen;
    let html = '<div class="ecu-toolbar' + (showBriefDeck ? ' is-brief' : '') + '">'
      + '<div class="ecu-toolbar-group">'
      + '<button type="button" class="btn" onclick="ECUHighlight.exitToHub()">← Zur Garage</button>';
    if (!showBriefDeck) {
      html += '<button type="button" class="btn btn-y" id="ecu-hints-btn" '
        + (modUnlocked ? '' : 'disabled title="Tipps öffnen sich erst nach dem ersten Fehler auf der Teststrecke" ')
        + 'onclick="ECUHighlight.openHintsForActive()">'
        + (modUnlocked ? ((typeof uiIcon === 'function' ? uiIcon('bulb', 16) : '💡') + ' Tipps (' + activeModuleId + ')') : '🔒 Tipps (erst nach Fehler)')
        + '</button>';
    }
    html += '</div>'
      + '<div class="ecu-toolbar-group">'
      + '<button type="button" class="ecu-lang-btn' + (st.plainLang ? ' is-on' : '') + '" title="' + escHtml(content.ui.togglePlainLang.tooltip) + '" onclick="ECUHighlight.togglePlainLang()">' + escHtml(langBtnLbl) + '</button>';
    if (!showBriefDeck) {
      const autoUnl = isAutopilotUnlocked(st);
      const dFails = Number(st.ecu.driveFails || 0);
      html += '<div class="ecu-mode-switch" role="group" aria-label="Probefahrt-Modus">'
          + '<button type="button" class="ecu-mode-btn' + (st.probeMode === 'arcade' ? ' active' : '') + '" onclick="ECUHighlight.setProbeMode(\'arcade\')">🎮 ' + escHtml(content.ui.probeModes.arcade.label) + '</button>'
          + '<button type="button" class="ecu-mode-btn' + (st.probeMode === 'autopilot' && autoUnl ? ' active' : '') + '" '
          + (autoUnl ? '' : 'disabled title="Erst nach 3 fehlgeschlagenen Fahrversuchen freigeschaltet"')
          + ' onclick="ECUHighlight.setProbeMode(\'autopilot\')">'
          + (autoUnl ? '🛡️ ' + escHtml(content.ui.probeModes.autopilot.label) : '🔒 Autopilot (' + dFails + '/3 Versuche)')
          + '</button>'
          + '</div>';
    }
    html += '</div></div>';

    if (showBriefDeck) {
      clearEcuImpulseTimer();
      html += renderEcuBriefingDeckHtml(content, st);
      app.innerHTML = html;
      return;
    }

    // Kompakte 1-Zeilen-Kopfzeile nach abgeschlossenem Briefing
    html += '<div class="ecu-brief-slim-bar">'
      + '<span class="comic-tag" style="margin-bottom:0;">' + (allDone ? 'Probefahrt bestanden (4/4 Störungen behoben)' : 'Probefahrt hinter Halle 4') + '</span>'
      + '<button type="button" class="btn ecu-brief-replay-btn" onclick="ECUHighlight.openBriefing()">📖 Story nochmal ansehen</button>'
      + '</div>';

    // 2.000-m-Teststrecke (kompakter Fortschritts-Streifen; Probefahrt öffnet sich beim Testen)
    html += renderCompactTrackStripHtml(content, st);

    // Klemmbrett: Nur bereits entdeckte Notizen zeigen (verrät vorher nicht, dass es noch 3 Codes / Sektor 4 gibt!)
    const k1Found = !!st.done['M.1'];
    const k2Found = !!st.done['M.2'];
    const k3Found = !!st.done['M.3'];
    if (k1Found || k2Found || k3Found) {
      const chips = [];
      if (k1Found) chips.push('<span class="ecu-pin-chip is-found">✓ K1 = 4 (Übersetzung)</span>');
      if (k2Found) chips.push('<span class="ecu-pin-chip is-found">✓ K2 = 10 (Zellspannung)</span>');
      if (k3Found) chips.push('<span class="ecu-pin-chip is-found">✓ K3 = 20 (Kabellänge)</span>');
      html += '<div class="ecu-clipboard-bar">'
        + '<b>📋 Ronnies Notiz-Klemmbrett:</b>'
        + '<div class="ecu-pin-chips">' + chips.join('') + '</div></div>';
    }

    // Triumph & Rückblick-Einstieg nach M.4
    if (allDone) {
      const winFb = '<svg viewBox="0 0 460 140" width="100%"><rect width="460" height="140" rx="10" fill="#DCFCE7" stroke="#18181B" stroke-width="3"/><text x="230" y="64" font-size="19" font-weight="900" fill="#15803D" text-anchor="middle">🏁 2.000 m BESTANDEN! ABNAHME ERTEILT!</text><text x="230" y="94" font-size="12" font-weight="800" text-anchor="middle">Meister-Shop &amp; 07:25-Uhr-Stresstest sind jetzt frei!</text></svg>';
      html += '<div class="panel" style="background:#F0FDF4;border-color:#15803D;">'
        + '<span class="comic-tag" style="background:#BBF7D0;">' + (st.plainLang ? '✓ Testfahrt bestanden!' : '✓ ECU-Generalprobe bestanden!') + '</span>'
        + '<div class="svg-box">' + (typeof smartImg === 'function' ? smartImg('ecu_abnahme_ziel', 'Emilio überquert die 2.000-m-Ziellinie hinter Halle 4', winFb, 'ratio-16-9') : winFb) + '</div>'
        + '<div class="payoff">' + txt(content.modules['M.4'].successDialog) + '</div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:0.85rem;">'
        + '<button type="button" class="btn btn-y btn-lg" onclick="ECUHighlight.openDebriefing()">📋 ' + (st.plainLang ? 'Rückblick &amp; Merkblatt →' : 'Werkstatt-Rückblick &amp; Merkblatt →') + '</button>'
        + '<button type="button" class="btn btn-g btn-lg" onclick="go(\'task\',\'F.1\')">🚀 ' + (st.plainLang ? 'Weiter zur Schulfahrt (F.1) →' : 'Direkt zum 07:25-Uhr-Ernstfall (F.1) →') + '</button>'
        + '<button type="button" class="btn" onclick="openDrawer(\'shop\')">🛒 Meister-Shop öffnen</button>'
        + '</div></div>';
    }

    html += '<div class="panel" id="ecu-module-host"></div>';
    app.innerHTML = html;

    const modHost = document.getElementById('ecu-module-host');
    if (modHost) renderEcuModuleCard(modHost, activeModuleId);
    hydrateCachedZoomStages();
    drawTestDriveCanvas(!!(obdState && !obdState.isSymptomOnly));
  }

  function renderCompactTrackStripHtml(content, st) {
    const showAll = ecuAllDone();
    // Überraschungs-Prinzip & lineare Sperre: Nur gelöste oder bereits ausgelöste Fehler-Sektoren anzeigen!
    const visibleSectors = content.sectors.filter(sec => showAll || !!st.done[sec.id] || isModuleFaultUnlocked(st, sec.id));
    const pills = visibleSectors.map(sec => {
      const done = !!st.done[sec.id];
      const isCur = activeModuleId === sec.id;
      const isFault = obdState && obdState.code === sec.obdCode && !done;
      const statusIcon = done ? '✓' : isFault ? '⚠ ' + sec.obdCode : '▶';
      return '<button type="button" class="ecu-sector-pill'
        + (isCur ? ' is-active' : '')
        + (done ? ' is-done' : '')
        + (isFault ? ' is-fault' : '') + '"'
        + ' onclick="ECUHighlight.selectModule(\'' + sec.id + '\')">'
        + '<div class="ecu-sector-top"><span>' + sec.id + ' · ' + sec.endM.toLocaleString('de-DE') + ' m</span><span>' + statusIcon + '</span></div>'
        + '<div class="ecu-sector-name">' + escHtml(txt(sec.name)) + '</div>'
        + '</button>';
    }).join('');
    const mysteryPill = !showAll
      ? '<div class="ecu-sector-pill" style="border-style:dashed;opacity:0.62;cursor:default;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;">'
        + '<div class="ecu-sector-top" style="justify-content:center;"><span>Weiterfahrt</span></div>'
        + '<div class="ecu-sector-name">? ? ?</div></div>'
      : '';

    let h = '<div class="ecu-track-panel ecu-track-compact">'
      + '<div class="ecu-sector-strip">' + pills + mysteryPill + '</div>';

    if (lastCheckpointMsg) {
      h += '<div class="fb fb-ok" style="margin-top:0.55rem;">🏁 <b>' + escHtml(lastCheckpointMsg) + '</b></div>';
    }

    if (collisionState) {
      h += '<div class="ecu-collision-banner" role="alert">'
        + '<span class="ecu-collision-tag">ℹ️ Hindernis getroffen · KEIN Rechenfehler</span>'
        + '<div style="display:flex;align-items:center;gap:0.65rem;font-size:0.9rem;font-weight:800;">'
        + (collisionState.sprite ? '<img src="' + escHtml(collisionState.sprite) + '" alt="' + escHtml(collisionState.name) + '" style="width:44px;height:44px;object-fit:contain;flex-shrink:0;" onerror="this.style.display=\'none\'" />' : '<span>' + collisionState.icon + '</span>')
        + '<span>' + collisionState.hitHtml + '</span></div>'
        + '<div class="ecu-collision-foot">' + escHtml(txt(content.testDriveAtmosphere.collisionFooter)) + '</div>'
        + '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.6rem;">'
        + '<button type="button" class="btn btn-y" onclick="ECUHighlight.retryDrive()">↻ ' + escHtml(txt(content.ui.buttons.retryRun)) + '</button>'
        + '</div></div>';
    }

    if (obdState) {
      h += '<div class="ecu-obd-box" id="ecu-obd-box" role="status">'
        + '<div class="ecu-obd-head"><span>🔍 OBD-FEHLERLESEGERÄT · ECU-DIAGNOSE</span><span class="ecu-obd-code">' + escHtml(obdState.code) + '</span></div>'
        + '<div class="ecu-obd-body"><div style="font-weight:900;margin-bottom:0.35rem;">' + escHtml(obdState.title) + '</div>'
        + '<div>' + obdState.bodyHtml + '</div></div></div>';
    }

    h += '</div>';
    return h;
  }

  function computeZoomLayout(cl, viewId) {
    const zData = cl && cl.zoom && Array.isArray(cl.zoom.views) ? cl.zoom.views : [];
    const curId = viewId || (zData[0] ? zData[0].id : 'full');
    const isFull = (curId === 'full' || !zData.length);
    const activeView = isFull ? null : (zData.find(v => v.id === curId) || zData[0]);
    const refView = activeView || zData[0] || null;
    let scale = 1, x0 = 0, y0 = 0;
    if (activeView && Number(activeView.scale) > 1) {
      scale = Number(activeView.scale);
      const span = 100 / scale;
      x0 = Math.max(0, Math.min(100 - span, Number(activeView.cx) - span / 2));
      y0 = Math.max(0, Math.min(100 - span, Number(activeView.cy) - span / 2));
    }
    const boxes = (refView && Array.isArray(refView.boxes)) ? refView.boxes : [];
    const isSpotlight = !isFull && boxes.length === 1;
    const boxesHtml = boxes.map(b => {
      const tagInside = (b.top - y0) < (12 / scale);
      const tagRight = ((b.left - x0) * scale > 56) || ((b.left + b.width - x0) * scale > 92);
      const tagCls = 'ecu-focus-tag' + (tagInside ? ' is-inside' : '') + (tagRight ? ' is-right-aligned' : '');
      const style = 'left:' + b.left + '%;top:' + b.top + '%;width:' + b.width + '%;height:' + b.height + '%;';
      return '<div class="ecu-focus-box' + (isSpotlight ? ' is-spot' : '') + (isFull ? ' is-overview' : '') + '" style="' + style + '">'
        + (b.tag ? '<span class="' + tagCls + '">' + escHtml(b.tag) + '</span>' : '')
        + '</div>';
    }).join('');
    return { zData, curId, isFull, activeView, scale, x0, y0, boxesHtml };
  }

  function renderClueZoomHtml(cl, clueFallback) {
    const lay = computeZoomLayout(cl, activeClueZoomId);
    const barHtml = lay.zData.length
      ? '<div class="ecu-zoom-bar" role="group" aria-label="Bildansicht wählen">'
        + lay.zData.map(v =>
            '<button type="button" class="ecu-zoom-chip' + (!lay.isFull && lay.activeView && lay.activeView.id === v.id ? ' active' : '') + '" data-zoom-id="' + escHtml(v.id) + '" onclick="ECUHighlight.setClueZoom(\'' + escHtml(v.id) + '\')">🔍 ' + escHtml(v.label) + '</button>'
          ).join('')
        + '<button type="button" class="ecu-zoom-chip' + (lay.isFull ? ' active' : '') + '" data-zoom-id="full" onclick="ECUHighlight.setClueZoom(\'full\')">🖼️ Gesamtbild</button>'
        + '</div>'
      : '';

    const imgTag = '<img class="ecu-zoom-img" src="bilder/' + escHtml(cl.img) + '.jpeg" alt="' + escHtml(txt(cl.label)) + '"'
      + ' onload="ECUHighlight._syncZoomStageAspect(this)"'
      + ' onerror="this.style.display=\'none\';var s=this.closest(\'.ecu-zoom-stage\');if(s){s.classList.add(\'is-error\');var fb=s.querySelector(\'.ecu-zoom-fb\');if(fb)fb.style.display=\'flex\';}" />';

    const txStyle = 'transform:scale(' + lay.scale.toFixed(3) + ') translate(' + (-lay.x0).toFixed(3) + '%,' + (-lay.y0).toFixed(3) + '%);--ecu-z:' + lay.scale.toFixed(3) + ';';
    const aspectStyle = 'aspect-ratio:' + escHtml(cl.aspect || '4 / 3') + ';';

    return barHtml
      + '<div id="ecu-zoom-stage" class="ecu-zoom-stage' + (lay.isFull ? ' is-full' : ' is-zoomed') + '" style="' + aspectStyle + '">'
      + '<div id="ecu-zoom-canvas" class="ecu-zoom-canvas" style="' + txStyle + '">'
      + imgTag
      + '<div id="ecu-focus-layer" class="ecu-focus-layer" aria-hidden="true">' + lay.boxesHtml + '</div>'
      + '</div>'
      + '<div class="ecu-zoom-fb">' + clueFallback + '</div>'
      + '<span id="ecu-zoom-pill" class="ecu-zoom-pill' + (lay.isFull ? ' hidden' : '') + '">' + (lay.isFull ? '' : lay.scale.toFixed(1).replace('.', ',') + '× Detail-Zoom') + '</span>'
      + '</div>';
  }

  function renderEcuModuleCard(card, mid) {
    const st = ensureEcuState();
    const content = C();
    const mod = content && content.modules && content.modules[mid];
    if (!st || !mod) return;

    if (!isModuleFaultUnlocked(st, mid)) {
      clearEcuImpulseTimer();
      const secIdx = Math.max(0, ECU_KEYS.indexOf(mid));
      const startM = secIdx * 500;
      const targetM = (secIdx + 1) * 500;
      const pctDone = Math.round((secIdx / ECU_KEYS.length) * 100);
      card.innerHTML = '<div class="ecu-lock-gate-card">'
        + '<div class="ecu-lock-gate-head">'
        + '<span class="comic-tag" style="margin-bottom:0;">🔒 Testfahrt erforderlich</span>'
        + '<span class="ecu-lock-gate-range">Abschnitt: ' + startM.toLocaleString('de-DE') + ' m → ' + targetM.toLocaleString('de-DE') + ' m</span>'
        + '</div>'
        + '<h2 style="margin-bottom:0.4rem;">' + (st.plainLang ? 'Erst Testfahrt starten!' : 'Erst Probefahrt starten, bis ein Fehler auftritt!') + '</h2>'
        + '<div class="speech avatar-bubble" style="margin:0.5rem 0 0.7rem;">'
        + (typeof avatarHtml === 'function' ? avatarHtml('ronnie', true) : '')
        + '<div><b>Raketen-Ronnie:</b> ' + (st.plainLang ? '„Fahre zuerst auf der Teststrecke. Sobald ein Fehler auftritt, öffnet sich hier die Aufgabe.“' : '„Bevor wir auf Verdacht am Bordcomputer schrauben, fahren Emilio und du erstmal die Teststrecke hinter Halle 4 ab. Sobald der Scooter muckt, zeigt das OBD-Gerät den echten Fehler – und genau dann schaltet sich hier die Diagnose frei!“') + '</div>'
        + '</div>'
        + '<div class="ecu-lock-gate-bar" aria-hidden="true"><div class="ecu-lock-gate-fill" style="width:' + Math.max(8, pctDone) + '%;"></div></div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;">'
        + '<button type="button" id="ecu-gate-drive-btn" class="btn btn-g btn-lg" onclick="ECUHighlight.startDrive(false)">🚀 Testfahrt starten (ab ' + startM.toLocaleString('de-DE') + ' m)</button>'
        + '<span style="font-size:0.78rem;font-weight:800;color:var(--muted);">Ziel: Probefahrt fahren, bis die nächste Störung auftritt.</span>'
        + '</div></div>';
      return;
    }

    const done = !!st.done[mid];
    const attCnt = (st.diag && st.diag[mid] && Number(st.diag[mid].attempts || 0)) || 0;
    if (!done && attCnt >= 2) {
      ecuImpulseShown[mid] = true;
    }
    const profiActive = !!st.ecu.selfCheck[mid];
    const curPath = st.ecu.paths[mid] || 'probier';

    const glossIds = mod.glossaryTerms || [];
    const glossBar = glossIds.length
      ? '<details class="ecu-gloss-details"' + (activeGlossId ? ' open' : '') + ' style="margin:0.35rem 0 0.55rem;">'
        + '<summary style="cursor:pointer;font-size:0.78rem;font-weight:900;color:var(--muted);padding:0.2rem 0;">📖 Fachbegriffe kurz erklärt (' + glossIds.length + ')</summary>'
        + '<div class="ecu-glossary-bar" style="margin-top:0.3rem;">'
        + glossIds.map(gid => {
            const g = content.glossary[gid];
            if (!g) return '';
            return '<button type="button" class="ecu-gloss-chip' + (activeGlossId === gid ? ' is-open' : '') + '" onclick="ECUHighlight.toggleGloss(\'' + gid + '\')">' + escHtml(g.term) + ' ?</button>';
          }).join('')
        + '</div>'
        + (activeGlossId && content.glossary[activeGlossId]
          ? '<div class="ecu-gloss-pop"><b>' + escHtml(content.glossary[activeGlossId].term) + ':</b> '
            + escHtml(txt(content.glossary[activeGlossId].short))
            + '<div style="margin-top:0.25rem;font-family:var(--mono);font-size:0.78rem;color:#1E3A8A;">' + escHtml(content.glossary[activeGlossId].example) + '</div></div>'
          : '')
        + '</details>'
      : '';

    const clueFallback = '<svg viewBox="0 0 220 140" width="100%"><rect width="220" height="140" rx="8" fill="#FEF9C3" stroke="#18181B" stroke-width="2.5"/><text x="110" y="74" font-size="14" font-weight="900" text-anchor="middle">🔍 WERKSTATT-INDIZ</text></svg>';
    const cluesHtml = '<div class="ecu-clue-grid">'
      + mod.clues.map(cl => {
          const found = !!st.ecu.clues[cl.id] || done;
          const isOpen = activeClueId === cl.id;
          return '<button type="button" class="ecu-clue-card' + (found ? ' is-found' : '') + (isOpen ? ' is-open' : '') + '" onclick="ECUHighlight.openClue(\'' + cl.id + '\')">'
            + '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">'
            + '<b style="font-size:0.86rem;">' + escHtml(txt(cl.label)) + '</b>'
            + '<span class="ds-chip" style="font-size:0.72rem;">' + (found ? '✓ Geprüft' : '🔍 Öffnen') + '</span>'
            + '</div>'
            + '<div style="font-size:0.79rem;font-weight:800;color:' + (found ? '#15803D' : '#2563EB') + ';">'
            + (found ? escHtml(cl.foundBadge) : escHtml(txt(content.ui.buttons.inspectClue)))
            + '</div></button>';
        }).join('')
      + '</div>';

    const openClueObj = activeClueId ? mod.clues.find(c => c.id === activeClueId) : null;
    const clueDetailHtml = openClueObj
      ? '<div class="ecu-clue-detail">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">'
        + '<b>🔍 Indiz-Inspektion: ' + escHtml(txt(openClueObj.label)) + '</b>'
        + '<button type="button" class="btn ecu-clue-close-btn" style="padding:0.18rem 0.5rem;font-size:0.74rem;" onclick="ECUHighlight.closeClue()">Schließen</button>'
        + '</div>'
        + renderClueZoomHtml(openClueObj, clueFallback)
        + '<div style="margin-top:0.55rem;font-size:0.9rem;line-height:1.55;">' + txt(openClueObj.text) + '</div></div>'
      : '';

    let modBodyHtml = '';
    if (mid === 'M.1') modBodyHtml = renderM1Body(mod, curPath, done, st);
    else if (mid === 'M.2') modBodyHtml = renderM2Body(mod, curPath, done, st);
    else if (mid === 'M.3') modBodyHtml = renderM3Body(mod, curPath, done, st);
    else if (mid === 'M.4') modBodyHtml = renderM4Body(mod, curPath, done, st);

    card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;">'
      + '<span class="comic-tag">' + escHtml(txt(mod.tag)) + '</span>'
      + (profiActive ? '<span class="ecu-pruefprofi-pill">✓ ' + escHtml(txt(content.ui.buttons.selfCheckBonusBadge)) + '</span>' : '')
      + '</div>'
      + '<h2>' + escHtml(txt(mod.title)) + '</h2>'
      + glossBar
      + cluesHtml
      + clueDetailHtml
      + '<div class="speech">' + txt(mod.prompt) + '</div>'
      + modBodyHtml
      + (done
        ? '<div class="fb fb-ok" style="margin-top:0.9rem;">✓ <b>Modul ' + mid + ' gelöst!</b>'
          + (profiActive ? '<div style="font-size:0.82rem;margin-top:0.25rem;">' + escHtml(txt(content.ui.pruefProfiBanner)) + '</div>' : '')
          + '<div class="payoff">' + txt(mod.successDialog) + '</div></div>'
        : '<div style="margin-top:0.95rem;display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;">'
          + '<button type="button" class="btn btn-g btn-lg" onclick="ECUHighlight.startDrive(true)">🚀 ' + escHtml(txt(content.ui.buttons.startTestRun)) + ' (ab ' + (ECU_KEYS.indexOf(mid) * 500) + ' m)</button>'
          + '<span style="font-size:0.78rem;font-weight:700;color:var(--muted);">' + (st.plainLang ? 'Erst selbst prüfen (+35 Aura), dann auf der Teststrecke testen.' : 'Erst selbst prüfen (+35 Aura Selbsttest-Bonus), dann auf der Teststrecke checken!') + '</span>'
          + '</div>'
          + '<div id="ecu-delayed-impulse-slot">' + (ecuImpulseShown[mid] ? renderEcuImpulseHtml(mid, st) : '') + '</div>');

    if (ecuImpulseShown[mid]) bindEcuImpulseDetails(mid);
    bindEcuImpulseInteractions(card);
    syncEcuImpulseTimer(mid, st);
  }

  function renderStrukCheckHtml(mid, pStr, dr) {
    if (!pStr || !pStr.checkQ) return '';
    const q = pStr.checkQ;
    const checkedId = dr.strukPick || '';
    const draftId = strukDraft[mid] || checkedId;
    const checkedObj = q.choices.find(ch => ch.id === checkedId);
    const solvedOk = !!(checkedObj && checkedObj.correct);
    if (solvedOk) {
      return '<div class="fb fb-ok" style="padding:0.42rem 0.65rem;font-size:0.8rem;margin-top:0.45rem;">✓ ' + escHtml(txt(q.feedbackOk)) + '</div>';
    }
    return '<div class="ecu-mini-q ecu-struk-check">'
      + '<div style="font-weight:800;font-size:0.85rem;">' + escHtml(txt(q.q)) + '</div>'
      + '<div class="ecu-mini-choices">'
      + q.choices.map(ch => '<button type="button" class="btn' + (draftId === ch.id ? ' btn-b' : '') + '" onclick="ECUHighlight.structPick(\'' + mid + '\',\'' + ch.id + '\')">' + escHtml(ch.label) + '</button>').join('')
      + '</div>'
      + '<div style="margin-top:0.45rem;"><button type="button" class="btn btn-y" id="btn-struk-' + mid + '" onclick="ECUHighlight.structCheck(\'' + mid + '\')">Kurz-Check prüfen</button></div>'
      + (checkedObj && !checkedObj.correct ? '<div style="margin-top:0.38rem;font-size:0.81rem;font-weight:800;color:#B91C1C;">⚠️ ' + escHtml(txt(q.feedbackWrong)) + '</div>' : '')
      + '</div>';
  }

  function m1PlugSvg(optId, label, isDoneOk) {
    const palette = {
      A: { body: '#EF4444', cap: '#FEE2E2', wire: '#991B1B' },
      B: { body: '#2563EB', cap: '#DBEAFE', wire: '#1E3A8A' },
      C: { body: '#EAB308', cap: '#FEF9C3', wire: '#A16207' },
      D: { body: '#9333EA', cap: '#F3E8FF', wire: '#581C87' }
    };
    const p = isDoneOk
      ? { body: '#16A34A', cap: '#DCFCE7', wire: '#14532D' }
      : (palette[optId] || palette.A);
    return '<svg class="ecu-plug-svg" viewBox="0 0 184 54" width="100%" aria-hidden="true">'
      + '<path d="M 4 21 C 22 21, 22 21, 36 21" stroke="' + p.wire + '" stroke-width="5" fill="none" stroke-linecap="round"/>'
      + '<path d="M 4 33 C 22 33, 22 33, 36 33" stroke="#18181B" stroke-width="4" fill="none" stroke-linecap="round"/>'
      + '<rect x="34" y="13" width="18" height="28" rx="4" fill="#64748B" stroke="#18181B" stroke-width="2.2"/>'
      + '<line x1="40" y1="16" x2="40" y2="38" stroke="#18181B" stroke-width="1.5"/>'
      + '<line x1="46" y1="16" x2="46" y2="38" stroke="#18181B" stroke-width="1.5"/>'
      + '<rect x="50" y="7" width="106" height="40" rx="8" fill="' + p.body + '" stroke="#18181B" stroke-width="2.5"/>'
      + '<rect x="57" y="13" width="92" height="28" rx="5" fill="' + p.cap + '" stroke="#18181B" stroke-width="1.8"/>'
      + '<text x="103" y="32" font-family="ui-monospace,Consolas,monospace" font-size="' + (label.length > 9 ? '11.4' : label.length > 7 ? '13' : '14.5') + '" font-weight="900" fill="#18181B" text-anchor="middle">' + escHtml(label) + '</text>'
      + '<rect x="156" y="14" width="22" height="8" rx="2" fill="#CBD5E1" stroke="#18181B" stroke-width="2"/>'
      + '<rect x="156" y="32" width="22" height="8" rx="2" fill="#CBD5E1" stroke="#18181B" stroke-width="2"/>'
      + '</svg>';
  }

  function getPolaroidBackHtml() {
    const content = C();
    const pb = content && content.shopAndFinale && content.shopAndFinale.polaroidBack1998;
    if (!pb) return '';
    return '<div class="polaroid-back">'
      + '<div style="font-size:0.72rem;font-weight:900;color:#92400E;margin-bottom:0.35rem;">' + escHtml(pb.heading) + '</div>'
      + '<div>' + pb.body + '</div>'
      + '<div style="font-size:0.7rem;font-weight:900;color:#52525B;margin-top:0.5rem;">↻ Umdrehen</div>'
      + '</div>';
  }

  function getRR67BannerData() {
    const content = C();
    const pop = content && content.shopAndFinale && content.shopAndFinale.rr67PremiumPopup;
    if (!pop) return null;
    return { title: pop.title, text: txt(pop) };
  }

  /* ---- M.1 Body (ohne Selbstcheck-Spoiler!) ---- */
  function renderM1Body(mod, curPath, done, st) {
    const dr = st.ecu.drafts['M.1'];
    const pProb = mod.paths.probier;
    const pStr = mod.paths.struktur;

    let pathInner = '';
    if (curPath === 'probier') {
      const r = dr.crankR || 0;
      const m = r * 4;
      const rows = [1, 2, 3].map(rv => {
        const show = r >= rv;
        return '<tr class="' + (r === rv ? 'is-cur' : '') + '"><td>' + rv + '</td><td>' + (show ? (rv * 4) : '?') + '</td></tr>';
      }).join('');
      const selOpt = mod.options.find(o => o.id === dr.pick);
      let selfCheckHtml = '';
      if (dr.selfTestRan && selOpt) {
        // Reines neutrales Rechenergebnis – Lernende vergleichen selbst mit der Kurbel-Tabelle!
        let calcTxt = '';
        if (selOpt.id === 'A') calcTxt = '4 · m = 2  →  m = 0,5';
        else if (selOpt.id === 'B') calcTxt = 'm = 4 · 2  →  m = 8';
        else if (selOpt.id === 'C') calcTxt = 'm = 2 + 4  →  m = 6';
        else calcTxt = '4 · 2 = m + 1  →  m = 7';
        selfCheckHtml = '<div class="ecu-triple-result">🔎 Probe für <b>r = 2</b> mit Stecker „' + escHtml(selOpt.label) + '“: <b>' + escHtml(calcTxt) + '</b> — Vergleiche jetzt selbst mit der Zeile <b>r = 2</b> in deiner Kurbel-Tabelle!</div>';
      }
      pathInner = '<div style="font-size:0.86rem;margin-bottom:0.45rem;">' + txt(pProb.instruction) + '</div>'
        + '<div class="ecu-crank-grid">'
        + '<div class="ecu-crank-box">'
        + '<svg viewBox="0 0 210 92" width="100%" style="max-width:210px;">'
        + '<circle cx="54" cy="46" r="30" fill="#DBEAFE" stroke="#18181B" stroke-width="2.5"/>'
        + '<line x1="54" y1="46" x2="' + (54 + Math.cos(r * 1.4) * 24).toFixed(1) + '" y2="' + (46 + Math.sin(r * 1.4) * 24).toFixed(1) + '" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>'
        + '<text x="54" y="88" font-size="10" font-weight="900" text-anchor="middle">Rad r = ' + r + '</text>'
        + '<line x1="84" y1="30" x2="146" y2="36" stroke="#18181B" stroke-width="2.5" stroke-dasharray="4 3"/>'
        + '<line x1="84" y1="62" x2="146" y2="56" stroke="#18181B" stroke-width="2.5" stroke-dasharray="4 3"/>'
        + '<circle cx="158" cy="46" r="18" fill="#FEF08A" stroke="#18181B" stroke-width="2.5"/>'
        + '<line x1="158" y1="46" x2="' + (158 + Math.cos(m * 1.1) * 14).toFixed(1) + '" y2="' + (46 + Math.sin(m * 1.1) * 14).toFixed(1) + '" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/>'
        + '<text x="158" y="88" font-size="10" font-weight="900" text-anchor="middle">Motor m = ' + m + '</text>'
        + '</svg>'
        + '<div style="display:flex;justify-content:center;gap:0.4rem;margin-top:0.35rem;">'
        + '<button type="button" class="btn btn-y" onclick="ECUHighlight.m1Crank(1)">🔄 Rad +1 drehen</button>'
        + '<button type="button" class="btn" onclick="ECUHighlight.m1Crank(0)">↺ 0</button>'
        + '</div></div>'
        + '<div><table class="ecu-table"><thead><tr><th>Rad (r)</th><th>Motor (m)</th></tr></thead><tbody>' + rows + '</tbody></table>'
        + '<button type="button" class="btn btn-b" style="width:100%;justify-content:center;margin-top:0.5rem;" onclick="ECUHighlight.m1SelfCheck()">' + escHtml(txt(pProb.selfCheckBtnLabel)) + '</button>'
        + '</div></div>'
        + selfCheckHtml;
    } else {
      pathInner = pStr.questions.map(q => {
        const checkedId = dr[q.id] || '';
        const draftId = m1StrukDraft[q.id] || checkedId;
        const checkedObj = q.choices.find(ch => ch.id === checkedId);
        const okQ = !!(checkedObj && checkedObj.correct);
        if (okQ) {
          return '<div class="fb fb-ok" style="padding:0.42rem 0.65rem;font-size:0.8rem;margin-top:0.35rem;">✓ ' + escHtml(txt(q.feedbackOk)) + '</div>';
        }
        return '<div class="ecu-mini-q"><div style="font-weight:800;font-size:0.86rem;">' + escHtml(txt(q.q)) + '</div>'
          + '<div class="ecu-mini-choices">'
          + q.choices.map(ch => '<button type="button" class="btn' + (draftId === ch.id ? ' btn-b' : '') + '" onclick="ECUHighlight.m1StrukPick(\'' + q.id + '\',\'' + ch.id + '\')">' + escHtml(ch.label) + '</button>').join('')
          + '</div>'
          + '<div style="margin-top:0.4rem;"><button type="button" class="btn btn-y" id="btn-m1s-' + q.id + '" onclick="ECUHighlight.m1Struk(\'' + q.id + '\')">Prüfen</button></div>'
          + (checkedObj && !checkedObj.correct ? '<div style="margin-top:0.4rem;font-size:0.82rem;font-weight:800;color:#B91C1C;">⚠️ ' + escHtml(txt(q.feedbackWrong)) + '</div>' : '')
          + '</div>';
      }).join('');
    }

    const tabsHtml = '<div class="ecu-path-wrap">'
      + '<div class="ecu-path-tabs" role="tablist">'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'probier' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.1\',\'probier\')">🔧 ' + escHtml(txt(pProb.tabLabel)) + '</button>'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'struktur' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.1\',\'struktur\')">📐 ' + escHtml(txt(pStr.tabLabel)) + '</button>'
      + '</div><div class="ecu-path-body">' + pathInner + '</div></div>';

    const selPlug = mod.options.find(o => o.id === dr.pick) || null;
    const sockCls = 'ecu-socket-panel' + (done ? ' is-locked' : selPlug ? ' is-seated' : '') + (m1PlugAnim ? ' is-snap' : '');
    const sockColors = { A: '#EF4444', B: '#2563EB', C: '#EAB308', D: '#9333EA' };
    const sockCol = done ? '#16A34A' : (selPlug ? (sockColors[selPlug.id] || '#2563EB') : '#64748B');
    const socketHtml = '<div class="' + sockCls + '">'
      + '<div class="ecu-socket-body">'
      + '<div class="ecu-socket-info">'
      + '<span class="ecu-socket-led" style="background:' + (done ? '#22C55E' : selPlug ? '#FACC15' : '#94A3B8') + ';"></span>'
      + '<span>' + (done ? 'ECU-BUCHSE · VERRIEGELT &amp; OK' : selPlug ? ('ECU-BUCHSE · STECKER ' + selPlug.id + ' EINGESTECKT') : 'ECU-BUCHSE · LEER') + '</span>'
      + '</div>'
      + '<div class="ecu-socket-slot">'
      + '<div class="ecu-socket-pins"><span></span><span></span></div>'
      + (selPlug
          ? '<div class="ecu-socket-plugged' + (m1PlugAnim ? ' is-sliding' : '') + '" style="background:' + sockCol + ';">'
            + '<span class="ecu-socket-plugged-lbl">' + escHtml(selPlug.label) + '</span>'
            + '</div>'
          : '<span class="ecu-socket-empty-lbl">← Stecker unten wählen</span>')
      + '</div>'
      + '</div></div>';
    if (m1PlugAnim) m1PlugAnim = false;

    const plugsHtml = '<div style="font-weight:900;font-size:0.86rem;margin-top:0.75rem;">Stecke den passenden Codier-Stecker in die ECU:</div>'
      + socketHtml
      + '<div class="choice-grid">'
      + mod.options.map(o => {
          const sel = dr.pick === o.id;
          const isOkDone = done && o.correct;
          return '<button type="button" class="choice ecu-plug-btn' + (sel ? ' sel' : '') + (isOkDone ? ' ok' : '') + '" ' + (done ? 'disabled' : '') + ' onclick="ECUHighlight.m1Pick(\'' + o.id + '\')">'
            + '<span style="font-size:0.72rem;font-weight:900;color:var(--muted);">Codier-Stecker ' + o.id + (sel && !isOkDone ? ' · gesteckt' : '') + '</span>'
            + m1PlugSvg(o.id, o.label, isOkDone)
            + '</button>';
        }).join('')
      + '</div>';

    return tabsHtml + plugsHtml;
  }

  /* ---- M.2 Body (Live-Slider DOM-Update + konkretes Waage-Feedback!) ---- */
  function renderM2Body(mod, curPath, done, st) {
    const dr = st.ecu.drafts['M.2'];
    const pProb = mod.paths.probier;
    const pStr = mod.paths.struktur;
    const partAOk = !!dr.xSolved || done;

    let pathInner = '';
    if (curPath === 'probier') {
      const sx = Number(dr.sliderX || 7);
      const sum = sx * 3 + 6;
      const barCls = sum === 36 ? ' is-match' : (sum > 36 ? ' is-over' : '');
      pathInner = '<div style="font-size:0.86rem;">' + txt(pProb.instruction) + '</div>'
        + '<div class="ecu-scale-box">'
        + '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.3rem;font-family:var(--mono);font-size:0.86rem;font-weight:900;">'
        + '<span id="ecu-m2-slider-lbl">Gekoppeltes x = ' + sx + ' V</span>'
        + '<span id="ecu-m2-sum-lbl" style="color:' + (sum === 36 ? '#15803D' : sum > 36 ? '#DC2626' : '#2563EB') + ';">Summe: ' + sx + ' + ' + sx + ' + ' + sx + ' + 6 = ' + sum + ' V (Ziel: 36 V)</span>'
        + '</div>'
        + (function () {
            const maxV = 51;
            const xPct = (sx / maxV * 100).toFixed(2);
            const fPct = (6 / maxV * 100).toFixed(2);
            const refPct = (36 / maxV * 100).toFixed(2);
            const diff = 36 - sum;
            const gapW = (Math.abs(diff) / maxV * 100).toFixed(2);
            const gapL = ((diff > 0 ? sum : 36) / maxV * 100).toFixed(2);
            const diffTxt = diff === 0 ? '✓ Exakt 36 V!' : diff > 0 ? ('−' + diff + ' V fehlen') : ('+' + (-diff) + ' V zu viel');
            const diffCls = diff === 0 ? 'is-ok' : diff > 0 ? 'is-low' : 'is-high';
            return '<div id="ecu-m2-scale-bar" class="ecu-scale-bar' + barCls + ' is-ruler">'
              + '<div class="ecu-scale-track">'
              + '<div id="ecu-m2-x1" class="ecu-scale-x" style="width:' + xPct + '%;">x=' + sx + '</div>'
              + '<div id="ecu-m2-x2" class="ecu-scale-x" style="width:' + xPct + '%;">x=' + sx + '</div>'
              + '<div id="ecu-m2-x3" class="ecu-scale-x" style="width:' + xPct + '%;">x=' + sx + '</div>'
              + '<div class="ecu-scale-fixed" style="width:' + fPct + '%;">+6</div>'
              + '</div>'
              + '<div id="ecu-m2-gap" class="ecu-scale-gap ' + diffCls + '" style="left:' + gapL + '%;width:' + gapW + '%;' + (diff === 0 ? 'display:none;' : '') + '"></div>'
              + '<div class="ecu-scale-ref-line" style="left:' + refPct + '%;"><span>36 V Ziel</span></div>'
              + '</div>'
              + '<div class="ecu-scale-ruler-meta">'
              + '<span>0 V</span>'
              + '<span id="ecu-m2-diff-badge" class="ecu-diff-badge ' + diffCls + '">' + diffTxt + '</span>'
              + '<span>51 V</span>'
              + '</div>';
          })()
        + '<input type="range" min="4" max="15" step="1" value="' + sx + '" style="width:100%;" aria-label="Schieberegler Zellspannung x" oninput="ECUHighlight.m2Slider(this.value)" />'
        + '<div style="margin-top:0.45rem;display:flex;justify-content:flex-end;">'
        + '<button type="button" class="btn btn-b" onclick="ECUHighlight.m2SelfCheck()">' + escHtml(txt(pProb.selfCheckBtnLabel)) + '</button>'
        + '</div>'
        + '<div id="ecu-m2-scale-fb">' + (m2ScaleFb ? '<div class="ecu-triple-result ' + m2ScaleFb.cls + '">' + escHtml(m2ScaleFb.text) + '</div>' : '') + '</div>'
        + '</div>';
    } else {
      pathInner = '<div class="ecu-step-list">'
        + pStr.steps.map(stItem => '<div class="ecu-step-row"><span class="ecu-step-tag">' + escHtml(stItem.lbl) + '</span><span>' + escHtml(stItem.math) + '</span></div>').join('')
        + '</div>' + renderStrukCheckHtml('M.2', pStr, dr);
    }

    const tabsHtml = '<div class="ecu-path-wrap">'
      + '<div class="ecu-path-tabs" role="tablist">'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'probier' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.2\',\'probier\')">⚖️ ' + escHtml(txt(pProb.tabLabel)) + '</button>'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'struktur' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.2\',\'struktur\')">📐 ' + escHtml(txt(pStr.tabLabel)) + '</button>'
      + '</div><div class="ecu-path-body">' + pathInner + '</div></div>';

    let inputsHtml = '<div style="margin-top:0.75rem;">';
    if (partAOk) {
      inputsHtml += '<div class="fb fb-ok" style="padding:0.45rem 0.7rem;font-size:0.84rem;margin:0;">✓ <b>(a)</b> Einheitliche Zellspannung gelöst: <b>x = 10 V</b> (10 + 10 + 10 + 6 = 36 V)</div>';
    } else {
      inputsHtml += '<div style="font-weight:900;font-size:0.88rem;">(a) Einheitliche Zellspannung <b>x</b> laut Zellenblock (in V):</div>'
        + '<div class="input-row"><label><b>x =</b></label>'
        + '<input type="text" inputmode="decimal" aria-label="Zellspannung x in Volt" id="ecu-m2-x" value="' + escHtml(dr.xRaw) + '" placeholder="Zahl in V" oninput="ECUHighlight.m2Input(\'xRaw\', this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.m2CheckPartA()" />'
        + '<span class="unit">V</span>'
        + '<button type="button" class="btn btn-y" onclick="ECUHighlight.m2CheckPartA()">Teil (a) prüfen</button>'
        + '</div>';
    }

    const partBOk = (partAOk && dr.yPick === 'yes') || done;
    if (partBOk) {
      inputsHtml += '<div class="fb fb-ok" style="padding:0.45rem 0.7rem;font-size:0.84rem;margin-top:0.55rem;">✓ <b>(b)</b> Verschiedene Buchstaben dürfen denselben Wert haben (y = 10 V erlaubt).</div>';
    } else if (partAOk) {
      const curPick = m2YDraft || dr.yPick || '';
      inputsHtml += '<div style="margin-top:0.8rem;padding-top:0.75rem;border-top:2px solid var(--ink);">'
        + '<div style="font-weight:800;font-size:0.88rem;"><b>(b)</b> ' + txt(mod.partBPrompt) + '</div>'
        + '<div class="choice-grid one-col">'
        + mod.partBOptions.map(o => '<button type="button" class="choice' + (curPick === o.id ? ' sel' : '') + '" onclick="ECUHighlight.m2PickY(\'' + o.id + '\')">' + escHtml(txt(o.label)) + '</button>').join('')
        + '</div>'
        + '<button type="button" class="btn btn-y" id="btn-m2b" style="margin-top:0.45rem;" onclick="ECUHighlight.m2CheckPartB()">Teil (b) prüfen</button>'
        + '</div>';
    } else {
      inputsHtml += '<div class="ecu-locked-substep">🔒 Teil (b) zum Nebenausgang <b>y</b> schaltet sich direkt frei, sobald du Teil (a) gelöst hast.</div>';
    }

    if (partBOk) {
      inputsHtml += '<div style="margin-top:0.8rem;padding-top:0.75rem;border-top:2px solid var(--ink);">'
        + '<div style="font-weight:900;font-size:0.88rem;">(c) Balancer-Strom laut Platinen-Aufkleber in Ampere (A):</div>'
        + '<div class="input-row"><label><b>I<sub>bal</sub> =</b></label>'
        + '<input type="text" inputmode="decimal" aria-label="Balancer-Strom I_bal in Ampere" id="ecu-m2-i" value="' + escHtml(done ? '0,25' : dr.iRaw) + '" placeholder="Zahl in A" ' + (done ? 'disabled' : '') + ' oninput="ECUHighlight.m2Input(\'iRaw\', this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.startDrive(true)" />'
        + '<span class="unit">A</span></div></div></div>';
    } else {
      inputsHtml += '<div class="ecu-locked-substep">🔒 Teil (c) zum Balancer-Strom <b>I<sub>bal</sub></b> schaltet sich direkt frei, sobald Teil (a) und (b) richtig beantwortet sind.</div></div>';
    }

    return tabsHtml + inputsHtml;
  }

  /* ---- M.3 Body (Live-DOM-Update im Einsetz-Tester ohne Fokus-Verlust!) ---- */
  function renderM3Body(mod, curPath, done, st) {
    const dr = st.ecu.drafts['M.3'];
    const pProb = mod.paths.probier;
    const pStr = mod.paths.struktur;
    const spotDone = !!dr.spotSolved || done;
    const termDone = !!dr.termSolved || done;

    const aNum = Number.isFinite(Number(m3EvalA)) ? Number(m3EvalA) : 2;
    const origVal = 3 * (aNum + 2) - (aNum - 4);
    const kevinVal = 2 * aNum - 2;
    const uCoef = parseFloat(String(dr.coefA || '').replace(',', '.'));
    const uConstAbs = parseFloat(String(dr.constAbs || '').replace(',', '.'));
    const hasUserTerm = !Number.isNaN(uCoef) && !Number.isNaN(uConstAbs) && uConstAbs >= 0;
    const uVal = hasUserTerm ? (uCoef * aNum + (dr.sign === '-' ? -uConstAbs : uConstAbs)) : null;

    let pathInner = '';
    if (curPath === 'probier') {
      pathInner = '<div style="font-size:0.86rem;">' + txt(pProb.instruction) + '</div>'
        + '<div class="input-row" style="margin:0.5rem 0;">'
        + '<label><b>Probezahl a =</b></label>'
        + '<input type="number" inputmode="decimal" aria-label="Probezahl a für Einsetz-Tester" id="ecu-m3-eval-a" style="width:86px;min-width:86px;" value="' + aNum + '" oninput="ECUHighlight.m3SetEvalA(this.value)" />'
        + '<button type="button" class="btn btn-b" onclick="ECUHighlight.m3SelfCheck()">' + escHtml(txt(pProb.selfCheckBtnLabel)) + '</button>'
        + '</div>'
        + '<div class="ecu-eval-grid">'
        + '<div class="ecu-eval-card"><div style="font-size:0.74rem;font-weight:800;">Original 3·(a+2) − (a−4)</div><div id="ecu-m3-eval-orig" class="ecu-eval-val">' + origVal + '</div></div>'
        + '<div class="ecu-eval-card is-diff"><div style="font-size:0.74rem;font-weight:800;">Kevin (2a − 2)</div><div id="ecu-m3-eval-kevin" class="ecu-eval-val">' + kevinVal + '</div></div>'
        + '<div id="ecu-m3-eval-user-card" class="ecu-eval-card ' + (hasUserTerm ? (Math.abs(uVal - origVal) < 0.001 ? 'is-match' : 'is-diff') : '') + '"><div style="font-size:0.74rem;font-weight:800;">Dein Term</div><div id="ecu-m3-eval-user" class="ecu-eval-val">' + (hasUserTerm ? uVal : '—') + '</div></div>'
        + '</div>';
    } else {
      pathInner = '<div class="ecu-step-list">'
        + pStr.steps.map(stItem => '<div class="ecu-step-row"><span class="ecu-step-tag">' + escHtml(stItem.lbl) + '</span><span>' + escHtml(stItem.math) + '</span></div>').join('')
        + '</div>' + renderStrukCheckHtml('M.3', pStr, dr);
    }

    const tabsHtml = '<div class="ecu-path-wrap">'
      + '<div class="ecu-path-tabs" role="tablist">'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'probier' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.3\',\'probier\')">🧪 ' + escHtml(txt(pProb.tabLabel)) + '</button>'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'struktur' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.3\',\'struktur\')">📐 ' + escHtml(txt(pStr.tabLabel)) + '</button>'
      + '</div><div class="ecu-path-body">' + pathInner + '</div></div>';

    let stepsHtml = '<div style="margin-top:0.75rem;">';
    if (spotDone) {
      stepsHtml += '<div class="fb fb-ok" style="padding:0.45rem 0.7rem;font-size:0.84rem;margin:0;">✓ <b>(1)</b> Beide Fehlerstellen in Kevins Zeile gefunden!</div>';
    } else {
      stepsHtml += '<div style="font-weight:900;font-size:0.88rem;">(1) Markiere die 2 falschen Bausteine in Kevins aufgelöster Zeile:</div>'
        + '<div class="ecu-spot-row">'
        + mod.spotChips.map(ch => {
            const picked = (dr.spots || []).includes(ch.id);
            let cls = 'ecu-spot-chip' + (picked ? ' is-picked' : '');
            return '<button type="button" class="' + cls + '" onclick="ECUHighlight.m3ToggleSpot(\'' + ch.id + '\')">' + escHtml(ch.text) + '</button>';
          }).join('')
        + '<button type="button" class="btn btn-y" id="btn-m3-spots" style="margin-left:auto;" onclick="ECUHighlight.m3CheckSpots()">2 Stellen prüfen</button>'
        + '</div>';
    }

    if (spotDone) {
      const m3ArcsSvg = '<div class="ecu-m3-arcs-box">'
        + '<div class="ecu-m3-arcs-title">✨ So lösen sich die Klammern sauber auf:</div>'
        + '<svg viewBox="0 0 540 132" width="100%" style="max-width:540px;display:block;margin:0 auto;" aria-label="Distributivgesetz-Bögen und Vorzeichen-Flip">'
        + '<defs>'
        + '<marker id="m3ArrB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9z" fill="#2563EB"/></marker>'
        + '<marker id="m3ArrR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9z" fill="#DC2626"/></marker>'
        + '</defs>'
        // Bögen Distributivgesetz: 3 -> a und 3 -> +2
        + '<path class="ecu-arc-draw" d="M 74 44 Q 108 8 140 42" fill="none" stroke="#2563EB" stroke-width="2.6" marker-end="url(#m3ArrB)"/>'
        + '<path class="ecu-arc-draw d2" d="M 74 44 Q 146 -4 216 42" fill="none" stroke="#2563EB" stroke-width="2.6" marker-end="url(#m3ArrB)"/>'
        + '<text x="110" y="18" font-size="10.5" font-weight="900" fill="#1D4ED8" text-anchor="middle">× 3</text>'
        + '<text x="190" y="18" font-size="10.5" font-weight="900" fill="#1D4ED8" text-anchor="middle">× 3</text>'
        // Bögen Minus-Klammer: - -> a und - -> -4
        + '<path class="ecu-arc-draw d3" d="M 310 44 Q 344 8 376 42" fill="none" stroke="#DC2626" stroke-width="2.6" marker-end="url(#m3ArrR)"/>'
        + '<path class="ecu-arc-draw d4" d="M 310 44 Q 384 -4 456 42" fill="none" stroke="#DC2626" stroke-width="2.6" marker-end="url(#m3ArrR)"/>'
        + '<text x="388" y="16" font-size="10" font-weight="900" fill="#B91C1C" text-anchor="middle">Vorzeichen umdrehen!</text>'
        // Ausgangs-Zeile
        + '<text x="74" y="64" font-family="ui-monospace,Consolas,monospace" font-size="21" font-weight="900" fill="#1D4ED8" text-anchor="middle">3</text>'
        + '<text x="104" y="64" font-family="ui-monospace,Consolas,monospace" font-size="19" font-weight="900" fill="#52525B" text-anchor="middle">·(</text>'
        + '<text x="142" y="64" font-family="ui-monospace,Consolas,monospace" font-size="21" font-weight="900" fill="#18181B" text-anchor="middle">a</text>'
        + '<text x="214" y="64" font-family="ui-monospace,Consolas,monospace" font-size="21" font-weight="900" fill="#18181B" text-anchor="middle">+ 2</text>'
        + '<text x="266" y="64" font-family="ui-monospace,Consolas,monospace" font-size="19" font-weight="900" fill="#52525B" text-anchor="middle">)</text>'
        + '<text x="310" y="64" font-family="ui-monospace,Consolas,monospace" font-size="23" font-weight="900" fill="#DC2626" text-anchor="middle">−</text>'
        + '<text x="342" y="64" font-family="ui-monospace,Consolas,monospace" font-size="19" font-weight="900" fill="#52525B" text-anchor="middle">(</text>'
        + '<text x="378" y="64" font-family="ui-monospace,Consolas,monospace" font-size="21" font-weight="900" fill="#18181B" text-anchor="middle">a</text>'
        + '<text x="454" y="64" font-family="ui-monospace,Consolas,monospace" font-size="21" font-weight="900" fill="#18181B" text-anchor="middle">− 4</text>'
        + '<text x="498" y="64" font-family="ui-monospace,Consolas,monospace" font-size="19" font-weight="900" fill="#52525B" text-anchor="middle">)</text>'
        // Ergebnis-Bausteine unten (animiertes Flip-Einblenden)
        + '<g class="ecu-m3-res-fade">'
        + '<rect x="110" y="86" width="66" height="32" rx="8" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/>'
        + '<text x="143" y="108" font-family="ui-monospace,Consolas,monospace" font-size="17" font-weight="900" fill="#1E3A8A" text-anchor="middle">3a</text>'
        + '<rect x="184" y="86" width="66" height="32" rx="8" fill="#DCFCE7" stroke="#15803D" stroke-width="2.4"/>'
        + '<text x="217" y="108" font-family="ui-monospace,Consolas,monospace" font-size="17" font-weight="900" fill="#14532D" text-anchor="middle">+ 6</text>'
        + '<rect x="344" y="86" width="66" height="32" rx="8" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>'
        + '<text x="377" y="108" font-family="ui-monospace,Consolas,monospace" font-size="17" font-weight="900" fill="#991B1B" text-anchor="middle">− a</text>'
        + '<rect x="422" y="86" width="66" height="32" rx="8" fill="#DCFCE7" stroke="#15803D" stroke-width="2.4"/>'
        + '<text x="455" y="108" font-family="ui-monospace,Consolas,monospace" font-size="17" font-weight="900" fill="#14532D" text-anchor="middle">+ 4</text>'
        + '</g>'
        + '</svg>'
        + '<div class="ecu-m3-arcs-foot">'
        + mod.spotChips.filter(c => c.wrong).map(c => '✓ ' + escHtml(c.reasonAfterSolve)).join(' &nbsp;·&nbsp; ')
        + '</div></div>';
      stepsHtml += m3ArcsSvg;
    }

    if (termDone) {
      stepsHtml += '<div class="fb fb-ok" style="padding:0.45rem 0.7rem;font-size:0.84rem;margin-top:0.55rem;">✓ <b>(2)</b> Vereinfachter Term: <b>L(a) = 2a + 10</b></div>';
    } else if (spotDone) {
      stepsHtml += '<div style="margin-top:0.7rem;font-weight:900;font-size:0.88rem;">(2) Vereinfachten Term zusammenbauen:</div>'
        + '<div class="ecu-term-builder">'
        + '<span>L(a) =</span>'
        + '<input type="text" inputmode="decimal" aria-label="Faktor vor a" id="ecu-m3-coef" value="' + escHtml(dr.coefA) + '" placeholder="?" oninput="ECUHighlight.m3Input(\'coefA\', this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.m3CheckTerm()" />'
        + '<span>· a</span>'
        + '<div class="ecu-sign-group">'
        + '<button type="button" id="ecu-m3-sign-plus" class="ecu-sign-btn' + (dr.sign !== '-' ? ' active' : '') + '" onclick="ECUHighlight.m3SetSign(\'+\')">+</button>'
        + '<button type="button" id="ecu-m3-sign-minus" class="ecu-sign-btn' + (dr.sign === '-' ? ' active' : '') + '" onclick="ECUHighlight.m3SetSign(\'-\')">−</button>'
        + '</div>'
        + '<input type="text" inputmode="decimal" aria-label="Zahlenwert ohne a" id="ecu-m3-const" value="' + escHtml(dr.constAbs) + '" placeholder="?" oninput="ECUHighlight.m3Input(\'constAbs\', this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.m3CheckTerm()" />'
        + '<button type="button" class="btn btn-y" onclick="ECUHighlight.m3CheckTerm()">Term prüfen</button>'
        + '</div>';
    } else {
      stepsHtml += '<div class="ecu-locked-substep">🔒 Schritt (2) zum vereinfachten Term öffnet sich, sobald du die 2 Fehlerstellen gefunden hast.</div>';
    }

    if (termDone) {
      stepsHtml += '<div style="margin-top:0.8rem;padding-top:0.75rem;border-top:2px solid var(--ink);">'
        + '<div style="font-weight:900;font-size:0.88rem;">(3) Echte Sensorkabel-Länge für Emilios gemessenes Rahmenmaß <b>a</b> (siehe Handbuch-Skizze):</div>'
        + '<div class="input-row"><label><b>L(a) =</b></label>'
        + '<input type="text" inputmode="decimal" aria-label="Sensorkabel-Länge L(a) in cm" id="ecu-m3-len" value="' + escHtml(done ? '20' : dr.lenRaw) + '" placeholder="Zahl in cm" ' + (done ? 'disabled' : '') + ' oninput="ECUHighlight.m3Input(\'lenRaw\', this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.startDrive(true)" />'
        + '<span class="unit">cm</span></div></div>';
    } else {
      stepsHtml += '<div class="ecu-locked-substep">🔒 Schritt (3) zur Kabellänge <b>L(a)</b> schaltet sich direkt frei, sobald dein vereinfachter Term in Schritt (2) stimmt.</div>';
    }

    stepsHtml += '</div>';
    return tabsHtml + stepsHtml;
  }

  /* ---- M.4 Body (Echter Tresor-Effekt: Teil (b) & (c) erst nach PIN!) ---- */
  function renderM4Body(mod, curPath, done, st) {
    const dr = st.ecu.drafts['M.4'];
    const pProb = mod.paths.probier;
    const pStr = mod.paths.struktur;
    const pinDone = !!dr.pinSolved || done;
    const cardsDone = !!dr.cardsSolved || done;

    function evalTriple(cid) {
      const map = {
        f1: 'P = U² / R  →  links: 18  |  rechts: 6² / 2 = 36 / 2 = 18',
        f2: 'R = U² / P  →  links: 2   |  rechts: 6² / 18 = 36 / 18 = 2',
        f3: 'U = √(P · R)  →  links: 6  |  rechts: √(18 · 2) = √36 = 6',
        f4: 'R = P / U²  →  links: 2   |  rechts: 18 / 36 = 0,5',
        f5: 'R = P · U²  →  links: 2   |  rechts: 18 · 36 = 648',
        f6: 'U = P / R   →  links: 6   |  rechts: 18 / 2 = 9'
      };
      return map[cid] || null;
    }

    let pathInner = '';
    if (curPath === 'probier') {
      const tr = m4TestCardId ? evalTriple(m4TestCardId) : null;
      pathInner = '<div style="font-size:0.86rem;">' + txt(pProb.instruction) + '</div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.5rem;">'
        + mod.formulaCards.map(fc => '<button type="button" class="btn' + (m4TestCardId === fc.id ? ' btn-b' : '') + '" style="font-family:var(--mono);font-size:0.78rem;" onclick="ECUHighlight.m4TestCard(\'' + fc.id + '\')">Test: ' + escHtml(fc.math) + '</button>').join('')
        + '</div>'
        + (tr ? '<div class="ecu-triple-result">🔎 Probe (U=6, R=2, P=18): <b>' + escHtml(tr) + '</b> — Vergleiche selbst: Stimmen links und rechts überein?</div>' : '');
    } else {
      pathInner = '<div class="ecu-step-list">'
        + pStr.steps.map(stItem => '<div class="ecu-step-row"><span class="ecu-step-tag">' + escHtml(stItem.lbl) + '</span><span>' + escHtml(stItem.math) + '</span></div>').join('')
        + '</div>' + renderStrukCheckHtml('M.4', pStr, dr);
    }

    const tabsHtml = '<div class="ecu-path-wrap">'
      + '<div class="ecu-path-tabs" role="tablist">'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'probier' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.4\',\'probier\')">🧪 ' + escHtml(txt(pProb.tabLabel)) + '</button>'
      + '<button type="button" class="ecu-path-tab' + (curPath === 'struktur' ? ' active' : '') + '" onclick="ECUHighlight.setPath(\'M.4\',\'struktur\')">⚖️ ' + escHtml(txt(pStr.tabLabel)) + '</button>'
      + '</div><div class="ecu-path-body">' + pathInner + '</div></div>';

    const p = dr.pin || ['', '', ''];
    let h = '<div style="margin-top:0.75rem;">';
    if (pinDone) {
      h += '<div class="fb fb-ok" style="padding:0.45rem 0.7rem;font-size:0.84rem;margin:0 0 0.65rem;">✓ <b>(a)</b> Tresor-PIN <b>4−10−20</b> entsperrt!</div>';
    } else {
      h += '<div style="font-weight:900;font-size:0.88rem;">(a) 3-fach-Diagnose-PIN vom Werkstatt-Klemmbrett (K1 − K2 − K3):</div>'
        + '<div class="ecu-pin-row">'
        + '<input type="text" inputmode="numeric" aria-label="Tresor-PIN Kennwert K1" class="ecu-pin-input" value="' + escHtml(p[0]) + '" placeholder="K1" oninput="ECUHighlight.m4Pin(0, this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.m4CheckPin()" />'
        + '<b>−</b>'
        + '<input type="text" inputmode="numeric" aria-label="Tresor-PIN Kennwert K2" class="ecu-pin-input" value="' + escHtml(p[1]) + '" placeholder="K2" oninput="ECUHighlight.m4Pin(1, this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.m4CheckPin()" />'
        + '<b>−</b>'
        + '<input type="text" inputmode="numeric" aria-label="Tresor-PIN Kennwert K3" class="ecu-pin-input" value="' + escHtml(p[2]) + '" placeholder="K3" oninput="ECUHighlight.m4Pin(2, this.value)" onkeydown="if(event.key===\'Enter\') ECUHighlight.m4CheckPin()" />'
        + '<button type="button" class="btn btn-y" onclick="ECUHighlight.m4CheckPin()">PIN entsperren</button>'
        + '</div>';
    }

    if (!pinDone) {
      h += '<div class="ecu-vault-box is-locked">'
        + '<div class="ecu-vault-bolt" aria-hidden="true"><span></span><span></span></div>'
        + '<div class="ecu-vault-icon" aria-hidden="true">🔒</div>'
        + '<div class="ecu-vault-title">ECU-Tresor verriegelt</div>'
        + '<div class="ecu-vault-desc">Gib oben deinen 3er-PIN (<b>K1 − K2 − K3</b>) vom Werkstatt-Klemmbrett ein, um die 6 Formelkarten, die Prüfbox und den Lastregler aufzuschließen!</div>'
        + '</div></div>';
      return h;
    }

    const vaultRevealCls = m4VaultJustUnlocked ? 'ecu-vault-reveal is-just-unlocked' : 'ecu-vault-reveal';
    const vaultBanner = m4VaultJustUnlocked
      ? '<div class="ecu-vault-open-banner"><span class="ecu-vault-open-bolt"></span><span>🔓 <b>Tresor-Riegel offen!</b> PIN 4−10−20 akzeptiert – Äquivalenz-Matrix freigeschaltet!</span></div>'
      : '';
    if (m4VaultJustUnlocked) m4VaultJustUnlocked = false;

    h += '<div class="' + vaultRevealCls + '">' + vaultBanner + tabsHtml;
    if (cardsDone) {
      h += '<div class="fb fb-ok" style="padding:0.45rem 0.7rem;font-size:0.84rem;margin:0.65rem 0 0;">✓ <b>(b)</b> Alle 3 gleichwertigen Formeln erkannt!</div>';
    } else {
      h += '<div style="margin-top:0.85rem;padding-top:0.75rem;border-top:2px solid var(--ink);">'
        + '<div style="font-weight:900;font-size:0.88rem;">(b) Äquivalenz-Matrix – markiere genau die <b>3 gleichwertigen</b> Formeln (' + ((dr.cards || []).length) + ' / 3 gewählt):</div>'
        + '<div class="ecu-formula-grid">'
        + mod.formulaCards.map(fc => {
            const picked = (dr.cards || []).includes(fc.id);
            const cls = 'ecu-formula-card' + (picked ? ' is-picked' : '');
            return '<button type="button" class="' + cls + '" onclick="ECUHighlight.m4ToggleCard(\'' + fc.id + '\')">'
              + '<span>' + escHtml(fc.math) + '</span>'
              + '<span style="font-size:0.7rem;color:var(--muted);">' + (picked ? '✓ Gewählt' : 'Auswählen') + '</span>'
              + '</button>';
          }).join('')
        + '</div>'
        + '<button type="button" class="btn btn-y" id="btn-m4-cards" onclick="ECUHighlight.m4CheckCards()">3 Karten prüfen</button>'
        + '</div>';
    }

    if (cardsDone) {
      h += '<div style="margin-top:0.85rem;padding-top:0.75rem;border-top:2px solid var(--ink);">'
        + '<div style="font-weight:800;font-size:0.88rem;"><b>(c)</b> ' + txt(mod.dynQuestion.prompt) + '</div>'
        + '<div class="choice-grid">'
        + mod.dynQuestion.options.map(o => '<button type="button" class="choice' + (dr.dynPick === o.id ? ' sel' : '') + (done && o.correct ? ' ok' : '') + '" ' + (done ? 'disabled' : '') + ' onclick="ECUHighlight.m4PickDyn(\'' + o.id + '\')">' + escHtml(txt(o.label)) + '</button>').join('')
        + '</div></div>';
    } else {
      h += '<div class="ecu-locked-substep">🔒 Teil (c) zum Lastregler schaltet sich direkt frei, sobald du alle 3 äquivalenten Formelkarten in Teil (b) gefunden hast.</div>';
    }

    if (done) {
      const pLive = ((36 * 36) / m4SliderR).toFixed(1).replace('.0', '').replace('.', ',');
      h += '<div class="ecu-scale-box" style="margin-top:0.6rem;background:#F0FDF4;">'
        + '<div style="font-size:0.82rem;font-weight:900;">🎛️ Live-Lastregler (U = 36 V fest · P = U² / R):</div>'
        + '<div id="ecu-m4-live-readout" style="font-family:var(--mono);font-size:0.88rem;font-weight:900;margin:0.3rem 0;">R = ' + m4SliderR + ' Ω  →  P = 1.296 / ' + m4SliderR + ' = <span style="color:#15803D;">' + pLive + ' W</span></div>'
        + '<input type="range" min="18" max="72" step="18" value="' + m4SliderR + '" style="width:100%;" aria-label="Live-Lastregler Widerstand R in Ohm" oninput="ECUHighlight.m4SlideR(this.value)" />'
        + '</div>';
    }

    h += '</div></div>';
    return h;
  }

  /* ------------------------------------------------------------------------
     6. DEBRIEFING (WERKSTATT-ABNAHMEPROTOKOLL) & DRUCK-MERKBLATT
     ------------------------------------------------------------------------ */
  function renderDebriefing(app) {
    const st = ensureEcuState();
    const content = C();
    if (!st || !content || !content.debriefing) return;
    const db = content.debriefing;
    const df = st.debriefing;

    let html = '<div class="ecu-toolbar">'
      + '<button type="button" class="btn" onclick="ECUHighlight.exitToHub()">← Zur Garage</button>'
      + '<button type="button" class="ecu-lang-btn' + (st.plainLang ? ' is-on' : '') + '" onclick="ECUHighlight.togglePlainLang()">'
      + escHtml(st.plainLang ? content.ui.togglePlainLang.labelOn : content.ui.togglePlainLang.labelOff) + '</button>'
      + '</div>'
      + '<div class="panel">'
      + '<span class="comic-tag">Werkstatt-Rückblick · Plus / Delta &amp; Persönliches Merkblatt</span>'
      + '<h2>' + escHtml(txt(db.title)) + '</h2>'
      + '<div class="chapter-banner" style="margin:0.65rem 0 0.85rem;"><div class="chapter-banner-media">'
      + (typeof smartImg === 'function' ? smartImg('ecu_debrief_banner', 'Emilio und Raketen-Ronnie beim Abnahmeprotokoll in Halle 4', '<svg viewBox="0 0 460 120" width="100%"><rect width="460" height="120" rx="8" fill="#DCFCE7" stroke="#18181B" stroke-width="2.5"/><text x="230" y="66" font-size="16" font-weight="900" fill="#15803D" text-anchor="middle">📋 ABNAHMEPROTOKOLL · HALLE 4</text></svg>', 'ratio-16-9') : '')
      + '</div></div>'
      + '<div class="ecu-dialog-row is-ronnie" style="margin-bottom:0.85rem;">'
      + (typeof avatarHtml === 'function' ? avatarHtml('ronnie', true) : '')
      + '<div><b>Raketen-Ronnie:</b> ' + escHtml(txt(db.intro)) + '</div></div>'

      + '<div class="ecu-debrief-section"><div style="font-weight:900;font-size:0.9rem;">' + escHtml(txt(db.plusQuestion)) + '</div>'
      + '<div class="ecu-plus-grid">'
      + db.plusOptions.map(o => {
          const sel = (df.plus || []).includes(o.id);
          return '<button type="button" class="ecu-check-tile' + (sel ? ' is-sel' : '') + '" onclick="ECUHighlight.toggleDebriefPlus(\'' + o.id + '\')">'
            + '<span>' + (sel ? '☑️' : '⬜') + '</span><span>' + escHtml(txt(o)) + '</span></button>';
        }).join('')
      + '</div></div>'

      + '<div class="ecu-debrief-section"><div style="font-weight:900;font-size:0.9rem;">' + escHtml(txt(db.deltaQuestion)) + '</div>'
      + '<div class="choice-grid one-col" style="margin:0.5rem 0;">'
      + db.deltaOptions.map(o => '<button type="button" class="ecu-check-tile' + (df.delta === o.id ? ' is-sel' : '') + '" onclick="ECUHighlight.setDebriefDelta(\'' + o.id + '\')">'
          + '<span>' + (df.delta === o.id ? '🎯' : '○') + '</span><span>' + escHtml(txt(o)) + '</span></button>').join('')
      + '</div>'
      + '<input type="text" aria-label="Eigener kurzer Merksatz" style="width:100%;margin-top:0.4rem;" value="' + escHtml(df.custom || '') + '" placeholder="' + escHtml(txt(db.deltaCustomPlaceholder)) + '" oninput="ECUHighlight.setDebriefCustom(this.value)" />'
      + '</div>'

      + '<div class="ecu-debrief-section"><div style="font-weight:900;font-size:0.9rem;">' + escHtml(txt(db.confidenceQuestion)) + '</div>'
      + '<div class="ecu-conf-row">'
      + db.confidenceScale.map(c => '<button type="button" class="ecu-conf-btn' + (df.confidence === c.val ? ' is-sel' : '') + '" onclick="ECUHighlight.setDebriefConf(' + c.val + ')">' + escHtml(c.label) + '</button>').join('')
      + '</div></div>'

      + '<button type="button" class="btn btn-g btn-lg" onclick="ECUHighlight.saveDebriefing()">✓ ' + escHtml(txt(db.saveBtn)) + '</button>';

    if (df.saved) {
      html += '<div class="ecu-cheatsheet">'
        + '<h3>📌 ' + escHtml(db.cheatSheetTitle) + '</h3>'
        + '<div class="ecu-cheatsheet-grid">'
        + db.cheatSheetRules.map(r => '<div class="ecu-cheat-rule"><b>' + r.num + '. ' + escHtml(r.title) + '</b><div style="margin-top:0.2rem;">' + escHtml(r.text) + '</div></div>').join('')
        + '</div>'
        + '<div style="display:flex;flex-wrap:wrap;gap:0.55rem;margin-top:0.85rem;">'
        + '<button type="button" class="btn btn-g" onclick="go(\'task\',\'F.1\')">🚀 Weiter zum 07:25-Uhr-Stresstest (F.1) →</button>'
        + '<button type="button" class="btn btn-y" onclick="openDrawer(\'shop\')">🛒 Meister-Shop ansehen</button>'
        + '<button type="button" class="btn" onclick="ECUHighlight.exitToHub()">🏠 Zur Garage</button>'
        + '</div></div>';
    }

    html += '</div>';
    app.innerHTML = html;
  }

  function getCheatSheetPrintHtml() {
    const content = C();
    const st = getS();
    if (!content || !content.debriefing) return '';
    const db = content.debriefing;
    const df = (st && st.debriefing) || {};
    const deltaObj = db.deltaOptions.find(o => o.id === df.delta);
    const noteLine = (df.custom && df.custom.trim()) ? df.custom.trim() : (deltaObj ? deltaObj.normal : '');
    return '<div class="ecu-cheatsheet-print">'
      + '<div style="font-weight:900;font-size:10pt;">📌 ' + escHtml(db.cheatSheetTitle) + '</div>'
      + '<div class="ecu-cheatsheet-print-grid">'
      + db.cheatSheetRules.map(r => '<div><b>' + r.num + '. ' + escHtml(r.title) + '</b><br/>' + escHtml(r.text) + '</div>').join('')
      + '</div>'
      + (noteLine ? '<div style="margin-top:6px;font-size:8.5pt;font-weight:800;">🎯 Mein persönlicher Fokus: ' + escHtml(noteLine) + '</div>' : '')
      + '</div>';
  }

  /* ------------------------------------------------------------------------
     7. DIE 6 WERKSTATT-CHALLENGES (C1–C6) & KUMULATIVE ZÄHLER
     ------------------------------------------------------------------------ */
  function completeChallenge(cid, customMsg) {
    const st = ensureEcuState();
    const content = C();
    if (!st || !content || !content.challenges || st.challenges[cid]) return false;
    const def = content.challenges.list.find(x => x.id === cid);
    if (!def) return false;

    st.challenges[cid] = true;
    st.coins += def.coins;
    addEarnedCoins(def.coins);
    st.aura += def.aura;
    safeSave();
    safeUpdateTopbar();

    safePlay('fanfare');
    if (typeof spawnFloatReward === 'function') {
      spawnFloatReward('Challenge ' + cid + ': +' + def.coins + ' Coins 🪙', '#FEF08A', 0);
    }
    if (typeof spawnConfetti === 'function') spawnConfetti(32);
    safeToast(customMsg || ('🏆 Challenge ' + cid + ' („' + def.title + '“) geschafft! +' + def.coins + ' Coins · +' + def.aura + ' Aura'));
    return true;
  }

  function checkChallengeC1(ohmVal) {
    const st = ensureEcuState();
    const content = C();
    const def = content && content.challenges.list.find(x => x.id === 'C1');
    if (!st || !def) return { ok: false, msg: '' };
    if (!st.owned || !st.owned.wagen) return { ok: false, msg: '' };
    if (window.RetryLock && window.RetryLock.getRemaining('c1_wagen') > 0) return { ok: false, msg: '' };
    const valStr = typeof fmtOhm === 'function' ? fmtOhm(ohmVal) : (ohmVal + ' Ω');
    if (st.challenges.C1) {
      return { ok: true, msg: '✓ Challenge C1 (Farbcode-Meister) ist bereits abgeschlossen!' };
    }
    if (ohmVal === def.rejectedDefaultOhm) {
      safePlay('err');
      return { ok: false, msg: def.feedbackDefault };
    }
    if (def.acceptedOhms.includes(ohmVal)) {
      const msg = def.feedbackOk.replace('{val}', valStr);
      completeChallenge('C1', msg);
      return { ok: true, msg: msg };
    }
    safePlay('err');
    return { ok: false, msg: def.feedbackWrong.replace('{val}', valStr) };
  }

  function checkChallengeC2() {
    const st = ensureEcuState();
    if (st && st.safetyDone && st.highscores && st.highscores.scope >= 1) {
      return completeChallenge('C2');
    }
    return false;
  }

  function checkChallengeC3() {
    const st = ensureEcuState();
    if (st && st.kevinFile && st.kevinFile.done) {
      return completeChallenge('C3');
    }
    return false;
  }

  function recordFridgeInspect(what) {
    const st = ensureEcuState();
    if (!st) return;
    if (what === 'bread') st.fridgeCheck.breadSeen = true;
    if (what === 'note') st.fridgeCheck.noteSeen = true;
    safeSave();
  }

  function answerFridgeChallenge() {
    const st = ensureEcuState();
    const content = C();
    const def = content && content.challenges.list.find(x => x.id === 'C4');
    if (!st || !def || !def.fridgeQuestion) return;
    if (!st.owned || !st.owned.fridge || !(st.fridgeCheck && st.fridgeCheck.noteSeen)) return;
    if (window.RetryLock && window.RetryLock.getRemaining('c4_fridge') > 0) return;
    const optId = fridgeDraft;
    if (!optId) { safeToast('Wähle erst eine Antwort aus!'); return; }
    const opt = def.fridgeQuestion.options.find(o => o.id === optId);
    if (!opt) return;
    if (opt.correct) {
      st.fridgeCheck.answered = true;
      st.fridgeCheck.wrongId = '';
      fridgeDraft = '';
      safeSave();
      if (st.fridgeCheck.breadSeen) {
        completeChallenge('C4', def.fridgeQuestion.feedbackOk);
      } else {
        safePlay('ok');
        safeToast('✓ Fehler am Zettel entlarvt! Schau dir jetzt noch kurz das Dienstags-Pausenbrot an für +15 Coins (C4).');
      }
      if (typeof renderDrawer === 'function') renderDrawer();
    } else {
      st.fridgeCheck.wrongId = optId;
      fridgeDraft = '';
      safePlay('err');
      safeSave();
      if (window.RetryLock) window.RetryLock.set('c4_fridge', 120, def.fridgeQuestion.feedbackWrong);
      if (typeof renderDrawer === 'function') renderDrawer();
    }
  }

  function checkFridgeChallengeAfterBread() {
    const st = ensureEcuState();
    if (st && st.fridgeCheck.breadSeen && st.fridgeCheck.noteSeen && st.fridgeCheck.answered && !st.challenges.C4) {
      const content = C();
      const def = content && content.challenges.list.find(x => x.id === 'C4');
      completeChallenge('C4', def && def.fridgeQuestion ? def.fridgeQuestion.feedbackOk : undefined);
    }
  }

  function renderFridgeNoteChallengeHtml() {
    const st = ensureEcuState();
    const content = C();
    const def = content && content.challenges.list.find(x => x.id === 'C4');
    if (!st || !def || !def.fridgeQuestion) return '';
    const fq = def.fridgeQuestion;
    const fc = st.fridgeCheck;

    if (fc.answered) {
      return '<div class="hint-coach" style="margin:0;text-align:left;background:#DCFCE7;border-color:#15803D;">'
        + (typeof avatarHtml === 'function' ? avatarHtml('emilio', true) : '')
        + '<div>' + escHtml(fq.feedbackOk)
        + (!fc.breadSeen ? '<div style="margin-top:0.25rem;color:#1E3A8A;">Hinweis: Klick jetzt noch kurz auf das <b>Dienstags-Pausenbrot</b>, um Challenge C4 abzuschließen!</div>' : '')
        + '</div></div>';
    }

    const lockInfo = (window.RetryLock && !fc.answered) ? window.RetryLock.getInfo('c4_fridge') : null;
    const locked = !!lockInfo;
    if (locked && window.RetryLock) setTimeout(window.RetryLock.ensureTicker, 0);
    const errText = (fc.wrongId || locked) ? ((lockInfo && lockInfo.wrongMsg) || fq.feedbackWrong) : '';
    return '<div class="ecu-debrief-section" style="margin:0;text-align:left;background:#FEF9C3;">'
      + '<div style="font-weight:900;font-size:0.83rem;margin-bottom:0.4rem;">🔍 Challenge C4: ' + escHtml(txt(fq.prompt)) + '</div>'
      + '<div style="display:grid;gap:0.35rem;">'
      + fq.options.map(o => '<button type="button" class="kevin-opt' + (!locked && fridgeDraft === o.id ? ' sel' : '') + '" ' + (locked ? 'disabled' : '') + ' onclick="ECUHighlight.pickFridgeC4(\'' + o.id + '\')">' + escHtml(o.label) + '</button>').join('')
      + '</div>'
      + (!locked ? '<div style="margin-top:0.45rem;"><button type="button" class="btn btn-y" id="btn-fridge-c4" onclick="ECUHighlight.answerFridgeC4()">Antwort prüfen</button></div>' : '')
      + (errText ? '<div style="margin-top:0.4rem;font-size:0.78rem;font-weight:800;color:#B91C1C;">' + escHtml(errText) + '</div>' : '')
      + (locked && window.RetryLock ? window.RetryLock.bannerHtml('c4_fridge') : '')
      + '</div>';
  }

  function recordWrenchTenHit() {
    const st = ensureEcuState();
    if (!st) return;
    if (!st.owned || !st.owned.tools) return;
    st.cumStats.wrenchTens = (st.cumStats.wrenchTens || 0) + 1;
    safeSave();
    if (st.cumStats.wrenchTens >= 12 && !st.challenges.C5) {
      completeChallenge('C5');
    }
  }

  function recordRadarPoints(pts) {
    const st = ensureEcuState();
    if (!st) return;
    if (!st.owned || !st.owned.radar) return;
    const gain = Math.max(0, Math.round(Number(pts || 0)));
    if (gain <= 0) return;
    st.cumStats.radarPts = (st.cumStats.radarPts || 0) + gain;
    safeSave();
    if (st.cumStats.radarPts >= 100 && !st.challenges.C6) {
      completeChallenge('C6');
    }
  }

  function challengesDoneCount() {
    const st = ensureEcuState();
    if (!st) return 0;
    return ['C1','C2','C3','C4','C5','C6'].filter(id => !!st.challenges[id]).length;
  }

  function renderChallengesDrawer(box) {
    const st = ensureEcuState();
    const content = C();
    if (!st || !content || !content.challenges) return;
    const ch = content.challenges;
    const doneCnt = challengesDoneCount();
    const earnedChCoins = ch.list.reduce((a, x) => a + (st.challenges[x.id] ? x.coins : 0), 0);

    let h = '<div class="drawer-head"><h3>🏆 ' + escHtml(ch.drawerTitle) + '</h3><button class="btn" aria-label="Schließen" onclick="closeDrawer()">✕</button></div>'
      + '<div class="hint-coach" style="background:#FEF9C3;">' + (typeof avatarHtml === 'function' ? avatarHtml('ronnie', true) : '')
      + '<div>' + txt(ch.drawerIntro) + '<div style="margin-top:0.25rem;font-family:var(--mono);font-size:0.78rem;">Fortschritt: <b>' + doneCnt + ' / 6</b> · Verdient: <b>' + earnedChCoins + ' / 120 Coins</b></div></div></div>'
      + '<div class="ecu-ch-list">';

    ch.list.forEach(item => {
      const done = !!st.challenges[item.id];
      const needItem = item.requiredItem && !st.owned[item.requiredItem];
      let progHtml = '';
      if (item.id === 'C5') {
        const cur = Math.min(12, st.cumStats.wrenchTens || 0);
        progHtml = '<div style="font-size:0.74rem;font-weight:800;margin-top:0.35rem;">Gesamt gefunden: ' + cur + ' / 12 Zehner-Schlüssel</div>'
          + '<div class="ecu-ch-prog"><div class="ecu-ch-prog-fill" style="width:' + Math.round((cur / 12) * 100) + '%;"></div></div>';
      } else if (item.id === 'C6') {
        const cur = Math.min(100, st.cumStats.radarPts || 0);
        progHtml = '<div style="font-size:0.74rem;font-weight:800;margin-top:0.35rem;">Gesammelte Tarn-Punkte: ' + cur + ' / 100</div>'
          + '<div class="ecu-ch-prog"><div class="ecu-ch-prog-fill" style="width:' + Math.round(cur) + '%;"></div></div>';
      }

      h += '<div class="ecu-ch-card' + (done ? ' is-done' : (needItem ? ' is-locked' : '')) + '">'
        + '<div class="ecu-ch-head">'
        + '<b style="font-size:0.88rem;">' + escHtml(item.id + ' · ' + item.title) + '</b>'
        + '<span class="ecu-ch-reward">' + (done ? '✓ +' + item.coins + ' Coins' : '+' + item.coins + ' Coins') + '</span>'
        + '</div>'
        + '<div style="font-size:0.8rem;line-height:1.45;">' + txt(item.desc) + '</div>'
        + (needItem && !done ? '<div class="ecu-lock-pill">🔒 Erst das passende Item im Meister-Shop kaufen</div>' : '')
        + progHtml
        + '</div>';
    });

    h += '</div>';
    box.innerHTML = h;
  }

  /* ------------------------------------------------------------------------
     8. ZWEISTUFIGER SHOP (TIER 1 / TIER 2) & RR-67 MEISTER-PRÄMIE (+67 COINS)
     ------------------------------------------------------------------------ */
  function isShopItemLocked(id) {
    const st = ensureEcuState();
    const content = C();
    if (!st) return { locked: true, reason: '' };
    if (TIER1_IDS.includes(id)) return { locked: false, reason: '' };
    if (!st.done['M.4']) {
      return {
        locked: true,
        reason: content ? txt(content.shopAndFinale.tier2LockedBanner) : 'Erst nach der Probefahrt hinter Halle 4 frei!'
      };
    }
    if (id === 'plate67') {
      const others = getShopItems().filter(x => x.id !== 'plate67');
      const allOthersOwned = others.length === 11 && others.every(x => st.owned[x.id]);
      if (!allOthersOwned) {
        return {
          locked: true,
          reason: content ? txt(content.shopAndFinale.plate67LockedReason) : 'Erst kaufbar bei 11/12 Werkstatt-Items!'
        };
      }
    }
    return { locked: false, reason: '' };
  }

  function hasAffordableUnlockedItem() {
    const st = ensureEcuState();
    if (!st) return false;
    return getShopItems().some(it => !st.owned[it.id] && !isShopItemLocked(it.id).locked && st.coins >= it.price);
  }

  function checkAndGrantRR67Premium() {
    const st = ensureEcuState();
    if (!st || st.rr67Bonus) return false;
    const items = getShopItems();
    const allOwned = items.length === 12 && items.every(x => st.owned[x.id]);
    if (allOwned && st.coins === 0) {
      st.rr67Bonus = true;
      st.coins += 67;
      st.sixSevenBadge = true;
      if (typeof unlockSticker === 'function') unlockSticker('sixseven');
      safeSave();
      safeUpdateTopbar();
      safePlay('fanfare');
      if (typeof spawnConfetti === 'function') spawnConfetti(80);
      if (typeof spawnFloatReward === 'function') spawnFloatReward('+67 RR-67 Prämie 🏆', '#FEF08A', 0);
      const _rr = getRR67BannerData();
      safeToast(_rr ? _rr.title : '🏆 GEHEIME RR-67 MEISTER-PRÄMIE (+67 Coins) & Six-Seven-Legende freigeschaltet!');
      return true;
    }
    return false;
  }

  function renderShopDrawerTiered(box) {
    const st = ensureEcuState();
    if (!st) return;
    applyShopPricesV7();
    const content = C();
    const sf = content && content.shopAndFinale;
    const items = getShopItems();
    const ownedCnt = items.filter(x => st.owned[x.id]).length;
    const tier2Open = !!st.done['M.4'];

    function cardHtml(it) {
      const own = !!st.owned[it.id];
      const lk = own ? { locked: false, reason: '' } : isShopItemLocked(it.id);
      const canBuy = !own && !lk.locked && st.coins >= it.price;
      return '<div class="shop-card tier-' + it.tier + (own ? ' owned' : '') + (lk.locked ? ' is-tier-locked' : '') + '">'
        + '<div class="shop-thumb"><img src="bilder/items/' + it.id + '.png" alt="' + escHtml(it.name) + '" /></div>'
        + '<div style="min-width:0;">'
        + '<span class="rarity-pill rarity-' + it.tier + '">' + escHtml(it.tierLbl) + '</span>'
        + '<div style="font-weight:900;font-size:0.86rem;line-height:1.25;margin-bottom:0.35rem;">' + escHtml(it.name) + '</div>'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;flex-wrap:wrap;">'
        + '<span style="display:inline-flex;align-items:center;gap:0.28rem;font-size:0.75rem;font-weight:800;color:var(--muted);">'
        + (typeof uiIcon === 'function' ? uiIcon('bolt', 13) : '⚡') + ' +' + it.aura + ' Aura · '
        + (typeof uiIcon === 'function' ? uiIcon('coin', 13) : '🪙') + ' ' + it.price + '</span>'
        + (own ? '' : (lk.locked
            ? '<span class="ecu-lock-pill">🔒 Gesperrt</span>'
            : '<button class="btn btn-y" style="padding:0.28rem 0.65rem;font-size:0.78rem;" ' + (canBuy ? '' : 'disabled') + ' onclick="buyItem(\'' + it.id + '\')">Kaufen</button>'))
        + '</div>'
        + (lk.locked && it.id === 'plate67' && tier2Open ? '<div style="font-size:0.72rem;font-weight:800;color:#52525B;margin-top:0.25rem;">Erst bei 11/12 Items kaufbar!</div>' : '')
        + '</div>'
        + (own ? '<div class="shop-stamp">GEKAUFT</div>' : '')
        + '</div>';
    }

    const t1 = items.filter(x => TIER1_IDS.includes(x.id));
    const t2 = items.filter(x => TIER2_IDS.includes(x.id));

    box.innerHTML = '<div class="drawer-head"><h3>' + (typeof uiIcon === 'function' ? uiIcon('shop', 21) : '🛒') + ' Garage-Shop (' + st.coins + ' Coins)</h3><button class="btn" aria-label="Schließen" onclick="closeDrawer()">✕</button></div>'
      + '<div class="hint-coach" style="background:#EFF6FF;">' + (typeof avatarHtml === 'function' ? avatarHtml('emilio', true) : '')
      + '<div><b>Sammelkarten-Katalog (' + ownedCnt + ' / 12):</b> 800 reguläre Coins = alle 12 Teile. Bei 100 % wartet die geheime <b>RR-67-Prämie (+67 Coins)</b>!</div></div>'
      + '<div class="ecu-tier-head">' + escHtml(sf ? sf.tier1Header : 'Bereich 1 · Werkstatt-Basics (200 Coins)') + '</div>'
      + '<div class="shop-grid">' + t1.map(cardHtml).join('') + '</div>'
      + '<div class="ecu-tier-head">' + escHtml(sf ? sf.tier2Header : 'Bereich 2 · Meister-Ausrüstung (600 Coins)') + '</div>'
      + (!tier2Open ? '<div class="ecu-tier-lock-banner">' + (sf ? txt(sf.tier2LockedBanner) : 'Erst nach der Probefahrt hinter Halle 4 frei!') + '</div>' : '')
      + '<div class="shop-grid">' + t2.map(cardHtml).join('') + '</div>';
  }

  /* ------------------------------------------------------------------------
     9. PUBLIC API (window.ECUHighlight)
     ------------------------------------------------------------------------ */
  const API = {
    ECU_KEYS: ECU_KEYS,
    TIER1_IDS: TIER1_IDS,
    TIER2_IDS: TIER2_IDS,
    SHOP_PRICES_V7: SHOP_PRICES_V7,

    init: function () {
      ensureEcuState();
      applyShopPricesV7();
      syncEcuHints();
      preloadAllObsSprites();
    },

    ensureState: ensureEcuState,
    syncHints: syncEcuHints,
    all4ChaptersDone: all4ChaptersDone,
    allDone: ecuAllDone,
    challengesDoneCount: challengesDoneCount,
    hasAffordableUnlockedItem: hasAffordableUnlockedItem,

    open: function (optModId) {
      if (!all4ChaptersDone() && !isPresenterOpen()) { safeToast('Löse zuerst alle 4 Systeme in der Garage!'); return; }
      const st = ensureEcuState();
      if (!st) return;
      syncEcuHints();
      stopTestDrive();
      const firstOpen = firstUnsolvedModule();
      let targetMid = (optModId && ECU_KEYS.includes(optModId)) ? optModId : firstOpen;
      if (!isModuleFaultUnlocked(st, targetMid)) {
        if (optModId && optModId !== firstOpen) {
          safeToast('Erst Probefahrt fahren, bis der nächste Fehler auftritt!');
        }
        targetMid = firstOpen;
      }
      activeModuleId = targetMid;
      obdState = null;
      collisionState = null;
      lastCheckpointMsg = '';
      m2ScaleFb = null;
      st.view = 'ecu';
      st.taskKey = activeModuleId;
      if (!st.sub['brief_ecu']) {
        ecuBriefStep = 0;
        ecuBriefOpen = false;
      }
      safeSave();
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    isModuleFaultUnlocked: function (mid) {
      return isModuleFaultUnlocked(ensureEcuState(), mid);
    },
    _syncZoomStageAspect: syncZoomStageAspect,

    openDebriefing: function () {
      const st = ensureEcuState();
      if (!st) return;
      clearEcuImpulseTimer();
      stopTestDrive();
      st.view = 'debrief';
      safeSave();
      if (typeof render === 'function') render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    exitToHub: function () {
      clearEcuImpulseTimer();
      stopTestDrive();
      if (typeof go === 'function') go('hub');
    },

    renderView: renderEcuView,
    renderDebriefing: renderDebriefing,
    renderChallengesDrawer: renderChallengesDrawer,
    renderShopDrawerTiered: renderShopDrawerTiered,
    renderFridgeNoteChallengeHtml: renderFridgeNoteChallengeHtml,
    getCheatSheetPrintHtml: getCheatSheetPrintHtml,
    getPolaroidBackHtml: getPolaroidBackHtml,
    getRR67BannerData: getRR67BannerData,

    structPick: function (mid, cid) {
      strukDraft[mid] = cid;
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    structCheck: function (mid) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      if (isEcuCooldownActive('struk-' + mid)) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, mid) && !isPresenterOpen())) return;
      const content = C();
      const mod = content && content.modules && content.modules[mid];
      const q = mod && mod.paths && mod.paths.struktur && mod.paths.struktur.checkQ;
      if (!q) return;
      const cid = strukDraft[mid];
      if (!cid) { safeToast('Wähle erst eine Antwort aus!'); return; }
      recordPathUse(mid, 'struktur');
      st.ecu.drafts[mid].strukPick = cid;
      const ch = q.choices.find(x => x.id === cid);
      if (ch && ch.correct) {
        markSelfCheckUsed(mid);
        safePlay('ok');
        safeSave();
        renderEcuIntoActiveHost();
      } else {
        strukDraft[mid] = '';
        safePlay('err');
        safeSave();
        renderEcuIntoActiveHost();
        startEcuCooldown('btn-struk-' + mid, 'Kurz-Check prüfen', 'struk-' + mid);
      }
    },
    pickFridgeC4: function (optId) {
      if (window.RetryLock && window.RetryLock.getRemaining('c4_fridge') > 0) return;
      fridgeDraft = optId;
      safePlay('click');
      if (typeof renderDrawer === 'function') renderDrawer();
    },
    isShopItemLocked: isShopItemLocked,
    checkAndGrantRR67Premium: checkAndGrantRR67Premium,
    checkChallengeC1: checkChallengeC1,
    checkChallengeC2: checkChallengeC2,
    checkChallengeC3: checkChallengeC3,
    recordFridgeInspect: recordFridgeInspect,
    checkFridgeChallengeAfterBread: checkFridgeChallengeAfterBread,
    answerFridgeC4: answerFridgeChallenge,
    recordWrenchTenHit: recordWrenchTenHit,
    recordRadarPoints: recordRadarPoints,
    stopTestDrive: stopTestDrive,

    resetRuntime: function () {
      stopTestDrive();
      driveModalOpen = false;
      drivePaused = false;
      driveModalResult = null;
      justUnlockedModuleId = null;
      const _m = document.getElementById('ecu-drive-modal');
      if (_m) _m.remove();
      activeModuleId = null;
      activeClueId = null;
      activeClueZoomId = null;
      activeGlossId = null;
      m1PlugAnim = false;
      m4VaultJustUnlocked = false;
      ecuBriefStep = 0;
      ecuBriefOpen = false;
      ecuImpulseShown = {};
      ecuImpulsePlanOpen = {};
      clearEcuImpulseTimer();
      obdState = null;
      collisionState = null;
      radioMsg = '';
      lastCheckpointMsg = '';
      m2ScaleFb = null;
      m3EvalA = 2;
      m4TestCardId = null;
      m4SliderR = 72;
      pendingSubmit = false;
      Object.keys(ecuCoolCounts).forEach(k => delete ecuCoolCounts[k]);
      strukDraft = {};
      m1StrukDraft = { q1: '', q2: '' };
      m2YDraft = '';
      fridgeDraft = '';
      if (ecuCoolTimer) { clearInterval(ecuCoolTimer); ecuCoolTimer = null; ecuCoolSec = 0; }
      drive.distM = 0;
      drive.startM = 0;
      drive.obstacles = [];
      drive.particles = [];
      drive.popups = [];
      drive.styleStreak = 0;
      ensureEcuState();
      applyShopPricesV7();
      syncEcuHints();
    },

    openHintsForActive: function () {
      const st = ensureEcuState();
      if (!isModuleFaultUnlocked(st, activeModuleId)) {
        safeToast('Tipps öffnen sich erst, sobald der Fehler auf der Teststrecke aufgetreten ist!');
        return;
      }
      syncEcuHints();
      if (st) st.taskKey = activeModuleId;
      if (typeof openDrawer === 'function') openDrawer('hints');
    },

    togglePlainLang: function () {
      const st = ensureEcuState();
      if (!st) return;
      st.plainLang = !st.plainLang;
      syncEcuHints();
      safeSave();
      safePlay('click');
      if (typeof render === 'function') render();
      if (typeof renderDrawer === 'function' && typeof activeDrawer !== 'undefined' && activeDrawer) renderDrawer();
    },

    setProbeMode: function (mode) {
      const st = ensureEcuState();
      if (!st || (mode !== 'arcade' && mode !== 'autopilot')) return;
      if (mode === 'autopilot' && !isAutopilotUnlocked(st)) {
        safeToast('Autopilot schaltet sich erst nach 3 fehlgeschlagenen Fahrversuchen frei (' + Number(st.ecu.driveFails || 0) + '/3).');
        return;
      }
      st.probeMode = mode;
      collisionState = null;
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    switchToAutopilotAndRun: function () {
      const st = ensureEcuState();
      if (!st || !isAutopilotUnlocked(st)) return;
      st.probeMode = 'autopilot';
      collisionState = null;
      safeSave();
      startTestDrive(pendingSubmit);
    },

    toggleAutopilotOverride: function () {
      if (!isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st) return;
      st.ecu.autopilotOverride = !st.ecu.autopilotOverride;
      if (!isAutopilotUnlocked(st) && st.probeMode === 'autopilot') st.probeMode = 'arcade';
      safeSave();
      safeToast(st.ecu.autopilotOverride ? '🎓 Dozenten-Freigabe: Autopilot sofort nutzbar!' : 'Autopilot folgt wieder der 3-Versuche-Regel.');
      renderEcuIntoActiveHost();
    },

    closeDriveModal: closeDriveModal,
    resumeDrive: resumeDrive,

    toggleBriefing: function () {
      const st = ensureEcuState();
      if (!st) return;
      if (!(st.sub && st.sub['brief_ecu']) || ecuBriefOpen) {
        st.sub['brief_ecu'] = true;
        ecuBriefOpen = false;
        ecuBriefStep = 0;
      } else {
        ecuBriefOpen = true;
        ecuBriefStep = 0;
      }
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    openBriefing: function () {
      ecuBriefOpen = true;
      ecuBriefStep = 0;
      clearEcuImpulseTimer();
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    nextBriefStep: function () {
      ecuBriefStep = Math.min(2, (Number(ecuBriefStep) || 0) + 1);
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    prevBriefStep: function () {
      ecuBriefStep = Math.max(0, (Number(ecuBriefStep) || 0) - 1);
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    skipBriefing: function () {
      const st = ensureEcuState();
      if (st && st.sub) st.sub['brief_ecu'] = true;
      ecuBriefOpen = false;
      ecuBriefStep = 0;
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    finishBriefing: function (startDriveToo) {
      const st = ensureEcuState();
      if (st && st.sub) st.sub['brief_ecu'] = true;
      ecuBriefOpen = false;
      ecuBriefStep = 0;
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
      if (startDriveToo && st && !isModuleFaultUnlocked(st, activeModuleId)) {
        startTestDrive(false);
      }
    },

    selectModule: function (mid) {
      const st = ensureEcuState();
      if (!st || !ECU_KEYS.includes(mid)) return;
      if (!isModuleFaultUnlocked(st, mid)) {
        safeToast('Erst Probefahrt fahren, bis der nächste Fehler auftritt!');
        activeModuleId = firstUnsolvedModule();
        renderEcuIntoActiveHost();
        return;
      }
      clearEcuImpulseTimer();
      stopTestDrive();
      if (typeof clearHintTimerOnly === 'function') clearHintTimerOnly();
      pendingSubmit = false;
      activeModuleId = mid;
      st.taskKey = mid;
      activeClueId = null;
      activeClueZoomId = null;
      activeGlossId = null;
      obdState = null;
      collisionState = null;
      m2ScaleFb = null;
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    openClue: function (cid) {
      const st = ensureEcuState();
      if (!st || !isModuleFaultUnlocked(st, activeModuleId)) return;
      st.ecu.clues[cid] = true;
      if (activeClueId === cid) {
        activeClueId = null;
        activeClueZoomId = null;
      } else {
        activeClueId = cid;
        if (st.sub) st.sub['brief_ecu'] = true;
        ecuBriefOpen = false;
        const content = C();
        const mod = content && content.modules && content.modules[activeModuleId];
        const cl = mod && mod.clues && mod.clues.find(x => x.id === cid);
        activeClueZoomId = (cl && cl.zoom && cl.zoom.views && cl.zoom.views[0]) ? cl.zoom.views[0].id : 'full';
      }
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    setClueZoom: function (viewId) {
      activeClueZoomId = viewId || 'full';
      safePlay('click');
      const stageEl = document.getElementById('ecu-zoom-stage');
      const canvasEl = document.getElementById('ecu-zoom-canvas');
      const focusEl = document.getElementById('ecu-focus-layer');
      const pillEl = document.getElementById('ecu-zoom-pill');
      const content = C();
      const mod = content && content.modules && content.modules[activeModuleId];
      const cl = mod && mod.clues && mod.clues.find(x => x.id === activeClueId);
      if (stageEl && canvasEl && focusEl && cl) {
        const lay = computeZoomLayout(cl, activeClueZoomId);
        const prevTransform = window.getComputedStyle(canvasEl).transform;
        const targetTransform = 'scale(' + lay.scale.toFixed(3) + ') translate(' + (-lay.x0).toFixed(3) + '%,' + (-lay.y0).toFixed(3) + '%)';

        stageEl.classList.toggle('is-full', lay.isFull);
        stageEl.classList.toggle('is-zoomed', !lay.isFull);

        canvasEl.style.transition = 'none';
        canvasEl.style.transform = targetTransform;
        canvasEl.style.setProperty('--ecu-z', lay.scale.toFixed(3));
        focusEl.innerHTML = lay.boxesHtml;
        void canvasEl.offsetWidth;
        adjustFocusTagPositions(stageEl);

        if (canvasEl.__ecuTagTransEnd) {
          canvasEl.removeEventListener('transitionend', canvasEl.__ecuTagTransEnd);
          canvasEl.__ecuTagTransEnd = null;
        }
        if (prevTransform && prevTransform !== 'none' && prevTransform !== targetTransform) {
          canvasEl.style.transform = prevTransform;
          void canvasEl.offsetWidth;
          canvasEl.style.transition = '';
          canvasEl.style.transform = targetTransform;
          canvasEl.__ecuTagTransEnd = function (ev) {
            if (ev && ev.propertyName && ev.propertyName !== 'transform') return;
            canvasEl.removeEventListener('transitionend', canvasEl.__ecuTagTransEnd);
            canvasEl.__ecuTagTransEnd = null;
            adjustFocusTagPositions(stageEl);
          };
          canvasEl.addEventListener('transitionend', canvasEl.__ecuTagTransEnd);
        } else {
          canvasEl.style.transition = '';
        }

        if (pillEl) {
          pillEl.classList.toggle('hidden', lay.isFull);
          pillEl.textContent = lay.isFull ? '' : (lay.scale.toFixed(1).replace('.', ',') + '× Detail-Zoom');
        }
        document.querySelectorAll('.ecu-zoom-chip').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-zoom-id') === lay.curId);
        });
        return;
      }
      renderEcuIntoActiveHost();
    },

    closeClue: function () {
      activeClueId = null;
      activeClueZoomId = null;
      renderEcuIntoActiveHost();
    },

    toggleGloss: function (gid) {
      activeGlossId = (activeGlossId === gid) ? null : gid;
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    setPath: function (mid, pathName) {
      recordPathUse(mid, pathName);
      safePlay('click');
      renderEcuIntoActiveHost();
    },

    startDrive: startTestDrive,
    retryDrive: function () { startTestDrive(pendingSubmit); },
    submitDirect: function () {
      if (!isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st) return;
      stopTestDrive();
      collisionState = null;
      pendingSubmit = false;
      const mid = activeModuleId || firstUnsolvedModule();
      if (st.done[mid]) {
        safeToast('Modul ' + mid + ' ist bereits gelöst!');
        return;
      }
      const content = C();
      const sec = content && content.sectors && content.sectors.find(s => s.id === mid);
      const res = evaluateModule(mid, true, false);
      if (!res.ok) {
        safePlay((sec && sec.breakdownFx && sec.breakdownFx.sound) || 'err');
        const brLine = content && content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.breakdown[mid];
        if (brLine) setRadioText(txt(brLine));
        obdState = {
          code: (sec && sec.obdCode) || 'E00',
          title: sec ? txt(sec.symptomTitle) : 'OBD-Diagnose',
          bodyHtml: res.obdHtml || (sec ? txt(sec.symptomText) : ''),
          isSymptomOnly: !!res.empty
        };
        drawTestDriveCanvas(true);
        renderEcuIntoActiveHost();
      } else {
        awardEcuModule(mid);
        obdState = null;
        drive.distM = (ECU_KEYS.indexOf(mid) + 1) * 500;
        lastCheckpointMsg = sec ? txt(sec.checkpointText) : 'Sektor bestanden!';
        if (mid === 'M.4') {
          const winLines = content && content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.finishWin;
          if (winLines && winLines[0]) setRadioText(txt(winLines[0]));
        } else {
          activeModuleId = firstUnsolvedModule();
          const cIdx = ECU_KEYS.indexOf(mid) + 1;
          const clLine = content && content.testDriveAtmosphere && content.testDriveAtmosphere.radioLines.sectorClear[String(cIdx)];
          if (clLine) setRadioText(txt(clLine));
        }
        drawTestDriveCanvas(false);
        renderEcuIntoActiveHost();
      }
    },
    jump: jumpArcade,
    setDuck: function (down) { ecuDriveKeys.down = !!down; },

    // --- M.1 Handler ---
    m1Pick: function (optId) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.1') && !isPresenterOpen())) return;
      st.ecu.drafts['M.1'].pick = optId;
      st.ecu.drafts['M.1'].selfTestRan = false;
      m1PlugAnim = true;
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    m1Crank: function (delta) {
      const st = ensureEcuState();
      if (!st) return;
      recordPathUse('M.1', 'probier');
      const cur = st.ecu.drafts['M.1'].crankR || 0;
      st.ecu.drafts['M.1'].crankR = delta === 0 ? 0 : Math.min(3, cur + 1);
      safeSave();
      safePlay('ratchet');
      renderEcuIntoActiveHost();
    },
    m1SelfCheck: function () {
      const st = ensureEcuState();
      if (!st) return;
      const dr = st.ecu.drafts['M.1'];
      if (!dr.pick) {
        safeToast('Wähle unten zuerst einen Codier-Stecker zum Testen!');
        return;
      }
      if (Number(dr.crankR || 0) < 2) {
        safeToast('Dreh die Handkurbel zuerst mindestens bis r = 2, um deinen Stecker selbst zu vergleichen!');
        return;
      }
      recordPathUse('M.1', 'probier');
      markSelfCheckUsed('M.1');
      dr.selfTestRan = true;
      safeSave();
      safePlay('relay');
      renderEcuIntoActiveHost();
    },
    m1StrukPick: function (qid, cid) {
      m1StrukDraft[qid] = cid;
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    m1Struk: function (qid) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      if (isEcuCooldownActive('m1s-' + qid)) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.1') && !isPresenterOpen())) return;
      const content = C();
      const mod = content && content.modules && content.modules['M.1'];
      const q = mod && mod.paths && mod.paths.struktur && mod.paths.struktur.questions && mod.paths.struktur.questions.find(x => x.id === qid);
      if (!q) return;
      const cid = m1StrukDraft[qid];
      if (!cid) { safeToast('Wähle erst eine Antwort aus!'); return; }
      recordPathUse('M.1', 'struktur');
      st.ecu.drafts['M.1'][qid] = cid;
      const ch = q.choices.find(x => x.id === cid);
      if (ch && ch.correct) {
        safePlay('ok');
        if (st.ecu.drafts['M.1'].q1 === 'm' && st.ecu.drafts['M.1'].q2 === 'mul4') {
          markSelfCheckUsed('M.1');
        }
        safeSave();
        renderEcuIntoActiveHost();
      } else {
        m1StrukDraft[qid] = '';
        safePlay('err');
        safeSave();
        renderEcuIntoActiveHost();
        startEcuCooldown('btn-m1s-' + qid, 'Prüfen', 'm1s-' + qid);
      }
    },

    // --- M.2 Handler (Live-DOM ohne Drag-Abbruch + konkretes Feedback) ---
    m2Slider: function (val) {
      const st = ensureEcuState();
      if (!st) return;
      recordPathUse('M.2', 'probier');
      st.ecu.drafts['M.2'].sliderX = Number(val);
      st.ecu.drafts['M.2'].sliderMoved = true;
      m2ScaleFb = null;
      const fbBox = document.getElementById('ecu-m2-scale-fb');
      if (fbBox) fbBox.innerHTML = '';
      safeSave();
      updateM2SliderDom();
    },
    m2SelfCheck: function () {
      const st = ensureEcuState();
      if (!st) return;
      recordPathUse('M.2', 'probier');
      const sx = Number(st.ecu.drafts['M.2'].sliderX || 7);
      if (!st.ecu.drafts['M.2'].sliderMoved) {
        safeToast('Beweg den Schieberegler zuerst, um deinen Wert zu testen!');
        return;
      }
      const sum = sx * 3 + 6;
      if (sum === 36) {
        markSelfCheckUsed('M.2');
        m2ScaleFb = { cls: 'is-true', text: '✓ Gegenprobe passt: ' + sx + ' + ' + sx + ' + ' + sx + ' + 6 = 36 V (exakt im Ziel! Trage diesen Wert jetzt in Teil (a) ein.)' };
        safePlay('ok');
      } else if (sum < 36) {
        m2ScaleFb = { cls: 'is-false', text: 'Noch zu wenig (' + sum + ' V statt 36 V – es fehlen noch ' + (36 - sum) + ' V). Schiebe den x-Regler weiter nach rechts!' };
        safePlay('err');
      } else {
        m2ScaleFb = { cls: 'is-false', text: 'Zu hoch (' + sum + ' V statt 36 V – das sind ' + (sum - 36) + ' V zu viel). Schiebe den x-Regler wieder etwas nach links!' };
        safePlay('err');
      }
      const fbBox = document.getElementById('ecu-m2-scale-fb');
      if (fbBox) {
        fbBox.innerHTML = '<div class="ecu-triple-result ' + m2ScaleFb.cls + '">' + escHtml(m2ScaleFb.text) + '</div>';
      } else {
        renderEcuIntoActiveHost();
      }
    },
    m2Input: function (field, val) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.2') && !isPresenterOpen())) return;
      st.ecu.drafts['M.2'][field] = val;
      safeSave();
    },
    m2CheckPartA: function () {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.2') && !isPresenterOpen())) return;
      const dr = st.ecu.drafts['M.2'];
      const res = evaluateModule('M.2', true, false);
      if (dr.xSolved) {
        obdState = null;
        safePlay('ok');
        safeToast('✓ Teil (a) sitzt! Teil (b) zum Ausgang y ist jetzt entsperrt.');
      } else {
        safePlay('err');
        obdState = { code: 'E02', title: 'OBD E02 · Teil (a) prüfen', bodyHtml: res.obdHtml };
      }
      renderEcuIntoActiveHost();
    },
    m2PickY: function (optId) {
      m2YDraft = optId;
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    m2CheckPartB: function () {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      if (isEcuCooldownActive('m2b')) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.2') && !isPresenterOpen())) return;
      const optId = m2YDraft;
      if (!optId) { safeToast('Wähle erst eine Antwort für Teil (b) aus!'); return; }
      if (optId === 'yes') {
        st.ecu.drafts['M.2'].yPick = 'yes';
        m2YDraft = '';
        obdState = null;
        safePlay('ok');
        safeToast('✓ Genau! Verschiedene Buchstaben dürfen denselben Wert haben — Teil (c) ist frei.');
        safeSave();
        renderEcuIntoActiveHost();
      } else {
        m2YDraft = '';
        const content = C();
        safeLogAttempt('M.2', false, 'y=' + optId);
        safePlay('err');
        obdState = { code: 'E02', title: 'OBD E02 · Teil (b) prüfen', bodyHtml: txt(content.modules['M.2'].obdFeedback.m2_yNo) };
        safeSave();
        renderEcuIntoActiveHost();
        startEcuCooldown('btn-m2b', 'Teil (b) prüfen', 'm2b');
      }
    },

    // --- M.3 Handler (Live-DOM im Einsetz-Tester ohne Fokus-Verlust) ---
    m3SetEvalA: function (val) {
      m3EvalA = Number(val);
      const st = ensureEcuState();
      if (st) st.ecu.drafts['M.3'].evalMoved = true;
      recordPathUse('M.3', 'probier');
      updateM3EvalDom();
    },
    m3SelfCheck: function () {
      const st = ensureEcuState();
      if (!st) return;
      const dr = st.ecu.drafts['M.3'];
      const hasTerm = String(dr.coefA || '').trim() !== '' && String(dr.constAbs || '').trim() !== '';
      if (!hasTerm) {
        safeToast('Gib zuerst deinen eigenen Term in Schritt (2) ein, um ihn mit dem Originalterm zu vergleichen!');
        return;
      }
      recordPathUse('M.3', 'probier');
      markSelfCheckUsed('M.3');
      safePlay('relay');
      renderEcuIntoActiveHost();
    },
    m3ToggleSpot: function (cid) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      if (isEcuCooldownActive('m3-spots')) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.3') && !isPresenterOpen())) return;
      const sp = st.ecu.drafts['M.3'].spots || [];
      if (sp.includes(cid)) {
        st.ecu.drafts['M.3'].spots = sp.filter(x => x !== cid);
      } else if (sp.length < 2) {
        sp.push(cid);
        st.ecu.drafts['M.3'].spots = sp;
      }
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    m3CheckSpots: function () {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.3') && !isPresenterOpen())) return;
      if (isEcuCooldownActive('m3-spots')) return;
      const dr = st.ecu.drafts['M.3'];
      const sp = dr.spots || [];
      if (sp.length !== 2) {
        safeToast('Wähle genau 2 Bausteine aus!');
        return;
      }
      if (sp.includes('c2') && sp.includes('c4')) {
        dr.spotSolved = true;
        obdState = null;
        safePlay('ok');
        safeSave();
        renderEcuIntoActiveHost();
      } else {
        safeLogAttempt('M.3', false, 'spots:' + sp.join('+'));
        safePlay('err');
        const content = C();
        obdState = { code: 'E03', title: 'OBD E03 · Fehlersuche', bodyHtml: txt(content.modules['M.3'].obdFeedback.m3_spotWrong) };
        safeSave();
        renderEcuIntoActiveHost();
        startEcuCooldown('btn-m3-spots', '2 Stellen prüfen', 'm3-spots');
      }
    },
    m3Input: function (field, val) {
      const st = ensureEcuState();
      if (!st) return;
      const sVal = String(val).trim();
      if (field === 'constAbs' && (sVal.startsWith('-') || sVal.startsWith('−'))) {
        safeToast('Wähle das Vorzeichen über + / − und gib hier nur die positive Zahl ein.');
      }
      st.ecu.drafts['M.3'][field] = val;
      safeSave();
      if (field === 'coefA' || field === 'constAbs') {
        updateM3EvalDom();
      }
    },
    m3SetSign: function (s) {
      const st = ensureEcuState();
      if (!st) return;
      st.ecu.drafts['M.3'].sign = s === '-' ? '-' : '+';
      safeSave();
      safePlay('click');
      const bp = document.getElementById('ecu-m3-sign-plus');
      const bm = document.getElementById('ecu-m3-sign-minus');
      if (bp && bm) {
        bp.classList.toggle('active', st.ecu.drafts['M.3'].sign !== '-');
        bm.classList.toggle('active', st.ecu.drafts['M.3'].sign === '-');
        updateM3EvalDom();
      } else {
        renderEcuIntoActiveHost();
      }
    },
    m3CheckTerm: function () {
      const st = ensureEcuState();
      if (!st) return;
      const dr = st.ecu.drafts['M.3'];
      if (!dr.spotSolved) {
        safeToast('Markiere oben zuerst die 2 Fehlerstellen in Schritt (1)!');
        return;
      }
      const res = evaluateModule('M.3', true, false);
      if (dr.termSolved) {
        obdState = null;
        safePlay('ok');
        safeToast('✓ Term sitzt! Schritt (3) zur Kabellänge ist jetzt frei.');
      } else {
        safePlay('err');
        obdState = { code: 'E03', title: 'OBD E03 · Klammerterm prüfen', bodyHtml: res.obdHtml };
      }
      renderEcuIntoActiveHost();
    },

    // --- M.4 Handler ---
    m4TestCard: function (cid) {
      const st = ensureEcuState();
      if (!st || (!st.ecu.drafts['M.4'].pinSolved && !st.done['M.4'])) return;
      m4TestCardId = cid;
      recordPathUse('M.4', 'probier');
      const dr = st.ecu.drafts['M.4'];
      if (!Array.isArray(dr.testedCards)) dr.testedCards = [];
      if (!dr.testedCards.includes(cid)) dr.testedCards.push(cid);
      const hasRight = dr.testedCards.some(id => ['f1', 'f2', 'f3'].includes(id));
      const hasWrong = dr.testedCards.some(id => !['f1', 'f2', 'f3'].includes(id));
      if (hasRight && hasWrong) markSelfCheckUsed('M.4');
      else if (!st.ecu.selfCheck['M.4']) safeToast('Teste mindestens 1 passende und 1 unpassende Formelkarte für den Selbsttest-Bonus!');
      safePlay('relay');
      safeSave();
      renderEcuIntoActiveHost();
    },
    m4Pin: function (idx, val) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.4') && !isPresenterOpen())) return;
      if (!Array.isArray(st.ecu.drafts['M.4'].pin)) st.ecu.drafts['M.4'].pin = ['', '', ''];
      st.ecu.drafts['M.4'].pin[idx] = val;
      safeSave();
    },
    m4CheckPin: function () {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.4') && !isPresenterOpen())) return;
      const dr = st.ecu.drafts['M.4'];
      const res = evaluateModule('M.4', true, false);
      if (dr.pinSolved) {
        obdState = null;
        m4VaultJustUnlocked = true;
        safePlay('stamp');
        setTimeout(() => safePlay('ok'), 120);
        safeToast('🔓 ECU-Tresor entsperrt! Äquivalenz-Matrix und Lastregler sind jetzt offen.');
      } else {
        safePlay('err');
        obdState = { code: 'E04', title: 'OBD E04 · Meister-PIN prüfen', bodyHtml: res.obdHtml };
      }
      renderEcuIntoActiveHost();
    },
    m4ToggleCard: function (cid) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      if (isEcuCooldownActive('m4-cards')) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.4') && !isPresenterOpen())) return;
      const arr = st.ecu.drafts['M.4'].cards || [];
      if (arr.includes(cid)) {
        st.ecu.drafts['M.4'].cards = arr.filter(x => x !== cid);
      } else if (arr.length < 3) {
        arr.push(cid);
        st.ecu.drafts['M.4'].cards = arr;
      }
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    m4CheckCards: function () {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.4') && !isPresenterOpen())) return;
      if (isEcuCooldownActive('m4-cards')) return;
      const dr = st.ecu.drafts['M.4'];
      if (!dr.pinSolved) {
        safeToast('Entsperre oben zuerst den 3er-PIN in Teil (a)!');
        return;
      }
      if ((dr.cards || []).length !== 3) {
        safeToast('Markiere genau 3 Formelkarten!');
        return;
      }
      const res = evaluateModule('M.4', true, false);
      if (dr.cardsSolved) {
        obdState = null;
        safePlay('ok');
        safeToast('✓ Alle 3 äquivalenten Formeln erkannt!');
        renderEcuIntoActiveHost();
      } else {
        safePlay('err');
        obdState = { code: 'E04', title: 'OBD E04 · Äquivalenz-Matrix', bodyHtml: res.obdHtml };
        safeSave();
        renderEcuIntoActiveHost();
        startEcuCooldown('btn-m4-cards', '3 Karten prüfen', 'm4-cards');
      }
    },
    m4PickDyn: function (optId) {
      if (!all4ChaptersDone() && !isPresenterOpen()) return;
      const st = ensureEcuState();
      if (!st || (!isModuleFaultUnlocked(st, 'M.4') && !isPresenterOpen())) return;
      st.ecu.drafts['M.4'].dynPick = optId;
      safeSave();
      safePlay('click');
      renderEcuIntoActiveHost();
    },
    m4SlideR: function (val) {
      m4SliderR = Number(val) || 72;
      updateM4SliderDom();
    },

    // --- Debriefing Handler ---
    toggleDebriefPlus: function (id) {
      const st = ensureEcuState();
      if (!st) return;
      const arr = st.debriefing.plus || [];
      st.debriefing.plus = arr.includes(id) ? arr.filter(x => x !== id) : arr.concat([id]);
      safeSave();
      safePlay('click');
      if (typeof render === 'function') render();
    },
    setDebriefDelta: function (id) {
      const st = ensureEcuState();
      if (!st) return;
      st.debriefing.delta = id;
      safeSave();
      safePlay('click');
      if (typeof render === 'function') render();
    },
    setDebriefCustom: function (val) {
      const st = ensureEcuState();
      if (!st) return;
      st.debriefing.custom = val;
      safeSave();
    },
    setDebriefConf: function (val) {
      const st = ensureEcuState();
      if (!st) return;
      st.debriefing.confidence = Number(val);
      safeSave();
      safePlay('click');
      if (typeof render === 'function') render();
    },
    saveDebriefing: function () {
      const st = ensureEcuState();
      if (!st) return;
      if (!st.debriefing.delta && !st.debriefing.custom) {
        safeToast('Wähle bitte noch deine Regel #1 (Delta) aus!');
        return;
      }
      st.debriefing.saved = true;
      safeSave();
      safePlay('fanfare');
      if (typeof spawnConfetti === 'function') spawnConfetti(36);
      const content = C();
      safeToast(content && content.debriefing ? content.debriefing.savedToast : 'Abnahmeprotokoll gespeichert!');
      if (typeof render === 'function') render();
    },

    // --- Dozenten-Modus (Alt+Shift+M) Helfer ---
    presenterUnlockEcu: function () {
      const st = ensureEcuState();
      if (!st) return;
      ['1.1','1.2','1.3','1.4','2.1','2.2','3.1','3.2','3.3','4.1','4.2','4.3'].forEach(k => { st.done[k] = true; });
      st.coins = Math.max(st.coins, 200);
      st.earnedCoins = Math.max(st.earnedCoins || 0, 200);
      safeSave();
      API.open('M.1');
      safeToast('🎓 Demo: 4 Pflichtbereiche fertig – ECU-Generalprobe (M.1–M.4) gestartet!');
    },
    presenterComplete100And67: function () {
      const st = ensureEcuState();
      if (!st) return;
      applyShopPricesV7();
      ['1.1','1.2','1.3','1.4','2.1','2.2','3.1','3.2','3.3','4.1','4.2','4.3',
       'M.1','M.2','M.3','M.4','F.1','F.2','E.1','E.2','E.3','E.4','E.5'].forEach(k => { st.done[k] = true; });
      ['C1','C2','C3','C4','C5','C6'].forEach(c => { st.challenges[c] = true; });
      st.transfers = { T1: true, T2: true, T3: true, T4: true, T5: true };
      st.kevinFile = { solved: { k1: true, k2: true, k3: true, k4: true }, done: true, auraGranted: true };
      if (!st.ecu) st.ecu = {};
      st.ecu.faultTriggered = { 'M.1': true, 'M.2': true, 'M.3': true, 'M.4': true };
      if (!st.stickers) st.stickers = {};
      st.stickers.detective = true;
      getShopItems().forEach(it => { st.owned[it.id] = true; });
      st.coins = 67;
      st.earnedCoins = 800;
      st.rr67Bonus = true;
      st.sixSevenBadge = true;
      st.safetyDone = true;
      st.aura = 3250;
      if (typeof unlockSticker === 'function') {
        unlockSticker('sixseven');
        unlockSticker('safety');
        unlockSticker('detective');
      }
      safeSave();
      if (typeof go === 'function') go('hub');
      if (typeof spawnConfetti === 'function') spawnConfetti(70);
      safeToast('🎓 Demo: 23/23 Aufgaben, 6/6 Challenges, 12/12 Shop & exakt 67 Rest-Coins!');
    }
  };

  window.addEventListener('keydown', function (e) {
    const st = getS();
    if (driveModalOpen && e.key === 'Escape') {
      e.preventDefault();
      closeDriveModal();
      return;
    }
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (driveModalOpen && e.code === 'Space' && tag !== 'button' && tag !== 'input' && tag !== 'select' && tag !== 'textarea') {
      e.preventDefault();
    }
    if (!driveModalOpen || !drive.running || drivePaused || !st || st.probeMode !== 'arcade') return;
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      if (!e.repeat) jumpArcade();
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      ecuDriveKeys.down = true;
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      ecuDriveKeys.left = true;
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      ecuDriveKeys.right = true;
    }
  });

  window.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') ecuDriveKeys.down = false;
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') ecuDriveKeys.left = false;
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') ecuDriveKeys.right = false;
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseDriveIfActive();
  });
  window.addEventListener('blur', function () {
    pauseDriveIfActive();
  });
  window.addEventListener('resize', function () {
    const stg = document.getElementById('ecu-zoom-stage');
    if (stg) adjustFocusTagPositions(stg);
  });

  window.ECUHighlight = API;
})();
