/* Pobi English — 앱 로직 (프레임워크 없음, 오프라인 PWA) */
(function () {
  'use strict';

  var D = window.PEData;
  var SC = window.PEScenes;
  var APP_VERSION = '1.1.0';

  /* ── 작은 도구들 ─────────────────────────────────────── */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function shiftDay(key, n) {
    var p = key.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + n);
    return dayKey(d);
  }
  function daysBetween(a, b) {
    var pa = a.split('-').map(Number), pb = b.split('-').map(Number);
    return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }
  function nowISO() { return new Date().toISOString(); }
  function uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function seeded(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5; var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((rnd || Math.random)() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ── 상태 ────────────────────────────────────────────── */
  var LS_STATE = 'pobi-english-state-v1';
  var LS_SHEET = 'pobi-english-sheet-url';
  var LS_BACKUP = 'pobi-english-last-backup';

  function blankState() {
    return {
      v: 1,
      xp: 0,
      streak: { days: 0, last: '', best: 0 },
      progress: {},
      attempts: [],
      srs: {},
      saved: {},
      daily: {},
      custom: [],
      settings: { accent: 'en-US', mode: 'chip' },
      meta: { created: dayKey(), updated: nowISO(), version: APP_VERSION }
    };
  }

  var S = blankState();
  var sheetCfg = { url: '', lastSync: '', status: 'off', pendingAt: '', saveAt: '' };
  var view = { tab: 'home', dictTab: 'stages', stageFilter: 0, session: null };

  function loadLocal() {
    try {
      var raw = localStorage.getItem(LS_STATE);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          S = mergeStates(blankState(), o, false);
          S.attempts = (S.attempts || []).slice(-3000);
        }
      }
    } catch (e) { console.warn('저장된 기록을 읽지 못했습니다.', e); }
    /* 기록이 아직 없어도 시트 주소는 읽습니다(새 기기에서 링크로 열었을 때 바로 불러오도록). */
    try {
      var u = localStorage.getItem(LS_SHEET);
      if (u) sheetCfg.url = u;
    } catch (e) {}
  }

  var saveTimer = null;
  function save() {
    S.meta.updated = nowISO();
    try { localStorage.setItem(LS_STATE, JSON.stringify(S)); } catch (e) { console.warn('저장 실패', e); }
    scheduleSync();
  }

  /* ── 병합 (빈 값 덮어쓰기 방지의 핵심) ───────────────── */
  function stateWeight(st) {
    if (!st) return 0;
    var p = Object.keys(st.progress || {}).length;
    var a = (st.attempts || []).length;
    var c = (st.custom || []).length;
    var v = Object.keys(st.saved || {}).length;
    return a + p * 3 + c * 5 + v * 2 + (st.xp ? 1 : 0);
  }
  function mergeStates(base, incoming, keepLocalSettings) {
    var out = JSON.parse(JSON.stringify(base || blankState()));
    if (!incoming || typeof incoming !== 'object') return out;
    out.v = 1;
    out.xp = Math.max(out.xp || 0, incoming.xp || 0);
    out.progress = out.progress || {};
    var ip = incoming.progress || {};
    Object.keys(ip).forEach(function (id) {
      var a = out.progress[id], b = ip[id];
      if (!a) { out.progress[id] = b; return; }
      out.progress[id] = {
        correct: Math.max(a.correct || 0, b.correct || 0),
        wrong: Math.max(a.wrong || 0, b.wrong || 0),
        chip: Math.max(a.chip || 0, b.chip || 0),
        so: Math.max(a.so || 0, b.so || 0),
        st: Math.max(a.st || 0, b.st || 0),
        sx: Math.max(a.sx || 0, b.sx || 0),
        selfLast: ((b.last || '') > (a.last || '') ? (b.selfLast || a.selfLast) : (a.selfLast || b.selfLast)) || '',
        last: (a.last || '') > (b.last || '') ? a.last : b.last
      };
    });
    out.srs = out.srs || {};
    var isrs = incoming.srs || {};
    Object.keys(isrs).forEach(function (id) {
      var a = out.srs[id], b = isrs[id];
      if (!a) out.srs[id] = b;
      else out.srs[id] = ((b.box || 0) > (a.box || 0) || (b.due || '') > (a.due || '')) ? b : a;
    });
    /* ⭐ 저장한 표현 — 양쪽 합집합 (먼저 저장한 시각 유지) */
    out.saved = out.saved || {};
    var isv = incoming.saved || {};
    Object.keys(isv).forEach(function (id) {
      var a = out.saved[id], b = isv[id];
      if (!a || (b && String(b) < String(a))) out.saved[id] = b;
    });
    var map = {};
    (out.attempts || []).concat(incoming.attempts || []).forEach(function (x) {
      if (!x || !x.id) return;
      map[x.id] = x;
    });
    out.attempts = Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return (a.ts || '') < (b.ts || '') ? -1 : 1; }).slice(-3000);
    var idl = incoming.daily || {};
    out.daily = out.daily || {};
    Object.keys(idl).forEach(function (d) {
      var a = out.daily[d] || { done: [], bonus: false };
      var merged = {};
      (a.done || []).concat(idl[d].done || []).forEach(function (q) { merged[q] = 1; });
      out.daily[d] = { done: Object.keys(merged), bonus: !!(a.bonus || idl[d].bonus),
        plan: a.plan || idl[d].plan || null };
    });
    var sa = out.streak || { days: 0, last: '', best: 0 };
    var sb = incoming.streak || { days: 0, last: '', best: 0 };
    out.streak = { days: (sa.last || '') >= (sb.last || '') ? sa.days : sb.days,
      last: (sa.last || '') >= (sb.last || '') ? sa.last : sb.last,
      best: Math.max(sa.best || 0, sb.best || 0, sa.days || 0, sb.days || 0) };
    var ca = out.custom || [], cb = incoming.custom || [];
    out.custom = cb.length ? cb : ca; /* 시트가 비면 로컬 유지 — 빈 값 덮어쓰기 금지 */
    out.settings = keepLocalSettings ? (out.settings || {}) :
      Object.assign({}, out.settings || {}, incoming.settings || {});
    out.meta = out.meta || {};
    out.meta.created = (out.meta.created && incoming.meta && incoming.meta.created)
      ? (out.meta.created < incoming.meta.created ? out.meta.created : incoming.meta.created)
      : (out.meta.created || (incoming.meta && incoming.meta.created) || dayKey());
    out.meta.updated = nowISO();
    return out;
  }

  /* ── 커리큘럼 · 퀘스트 ──────────────────────────────── */
  var PAT = {};
  D.PATTERNS.forEach(function (p) { PAT[p.id] = p; });
  var STAGE = {};
  D.STAGES.forEach(function (s) { STAGE[s.n] = s; });

  var PAT_KEYS = {
    put: ['put'], get: ['get'], take: ['take'], let: ['let'], keep: ['keep'], make: ['make'],
    turn: ['turn'], give: ['give', 'share'], go_come: ['go', 'come'], wait_hold: ['wait', 'hold', 'stay'],
    can_could: ['can', 'could'], do_you: ['do', 'does'], time_to: ['time'],
    dont: ["don't", 'no', 'not'], would_like: ["i'd", "i'll", "we'll", 'like'],
    will: ["i'll", "won't", "we'll", 'will'], how_about: ['how'], because: ['because', 'so', 'or'],
    how_feel: ['how', 'what'], tag: ["isn't", "don't", "aren't", "doesn't"],
    where_is: ['where', 'there'], has: ['has', 'have', 'is '], working: ['working', 'work'],
    should: ['should'], praise: ['you', 'proud', 'good', 'well done'],
    sorry_thanks: ['sorry', 'thanks'], intro: ["i'm", 'we ', 'my '], order: ['please']
  };

  function allQuests() {
    var custom = (S.custom || []).filter(function (q) { return q && q.en && q.en.length && q.ko; })
      .map(function (q, i) {
        return Object.assign({ custom: true, stage: Number(q.stage) || 1, emoji: q.emoji || '✨',
          scene: q.scene || STAGE[Number(q.stage) || 1].scene, level: q.level || 'core',
          title: q.title || '맞춤 퀘스트', id: q.id || ('c-' + i), extra: q.extra || [] }, q);
      });
    return D.QUESTS.concat(custom);
  }
  function questById(id) {
    var s = allQuests();
    for (var i = 0; i < s.length; i++) if (s[i].id === id) return s[i];
    return null;
  }
  function questsOfStage(n) {
    return allQuests().filter(function (q) { return q.stage === n; });
  }
  function attemptsOfStage(n) {
    return S.attempts.filter(function (a) { return a.stage === n; });
  }

  /* ── ⭐ 저장한 표현 ────────────────────────────────── */
  function isSaved(id) { return !!(S.saved && S.saved[id]); }
  function toggleSave(id) {
    if (!id) return;
    S.saved = S.saved || {};
    var on;
    if (S.saved[id]) { delete S.saved[id]; on = false; }
    else { S.saved[id] = nowISO(); on = true; }
    save();
    rerender();
    toast(on ? '⭐ 저장했어요 · 홈에서 모아 봐요' : '저장을 해제했어요');
  }
  /* 저장 id → 문장(롤플레이 턴 `s6-01#2` 포함) */
  function savedItem(id) {
    var h = id.indexOf('#');
    if (h > 0) {
      var base = questById(id.slice(0, h));
      var t = base && (base.turns || [])[Number(id.slice(h + 1)) - 1];
      if (!t) return null;
      var merged = Object.assign({}, base, t, { id: id, kind: 'turn', listen: null });
      delete merged.turns;
      return { id: id, q: merged, partner: { en: t.them, ko: t.themKo, role: 'roleplay' } };
    }
    var q = questById(id);
    if (!q) return null;
    return { id: id, q: q, partner: q.listen ? { en: q.listen.en, ko: q.listen.ko, role: 'listen' } : null };
  }
  function savedList() {
    return Object.keys(S.saved || {}).map(function (id) {
      var it = savedItem(id);
      if (it) it.ts = S.saved[id];
      return it;
    }).filter(Boolean).sort(function (a, b) { return String(b.ts) > String(a.ts) ? 1 : -1; });
  }
  function savedItems() {
    return savedList().map(function (s) {
      return { q: s.q, partner: s.partner, turnIndex: 0, turnCount: 1 };
    });
  }
  function startSaved(only) {
    var its = only ? [savedItem(only)].filter(Boolean).map(function (s) {
      return { q: s.q, partner: s.partner, turnIndex: 0, turnCount: 1 };
    }) : savedItems();
    if (!its.length) { toast('저장한 표현이 없어요'); return; }
    startSession(its, '⭐ 저장한 표현');
  }

  /* ── 자기 평가 집계 ─────────────────────────────────── */
  function selfTally() {
    var o = 0, t = 0, x = 0, flagged = {};
    S.attempts.forEach(function (a) {
      if (a.self === 'o') o++;
      else if (a.self === 't') t++;
      else if (a.self === 'x') x++;
      if (a.self && (a.self === 't' || a.self === 'x') && a.ok) flagged[a.q] = a;
    });
    return { o: o, t: t, x: x, total: o + t + x,
      flagged: Object.keys(flagged).map(function (k) { return flagged[k]; }) };
  }
  function itemKo(id) {
    var it = savedItem(id);
    return it ? it.q.ko : id;
  }
  function patLabel(id) {
    var p = PAT[id];
    return p ? p.head.replace(/ ~\?/g, '') : (id || '기타');
  }
  /* 숙달도 = 그 단계 문장 중 '한 번이라도 제대로 말한' 비율 (커버리지 + 정확도) */
  function stageUnits(n) {
    var units = [];
    questsOfStage(n).forEach(function (q) {
      if (q.kind === 'roleplay') {
        (q.turns || []).forEach(function (t, i) { units.push(q.id + '#' + (i + 1)); });
      } else {
        units.push(q.id);
      }
    });
    return units;
  }
  function mastery(n) {
    var units = stageUnits(n);
    if (!units.length) return 0;
    var ok = units.filter(function (id) {
      var p = S.progress[id];
      return p && p.correct > 0;
    }).length;
    return Math.round((ok / units.length) * 100);
  }
  function currentStage() {
    for (var n = 1; n <= 6; n++) {
      var at = attemptsOfStage(n);
      var m = mastery(n);
      var left = stageUnits(n).filter(function (id) { return !S.progress[id]; }).length;
      if (at.length < 6) return n;
      if (m >= 80) continue;
      if (left === 0 && m >= 60) continue; /* 다 훑었고 60% 이상이면 다음 단계로 */
      return n;
    }
    return 6;
  }
  function levelInfo() {
    var xp = S.xp || 0;
    var lv = 1 + Math.floor(xp / 120);
    var inLv = xp % 120;
    return { lv: lv, inLv: inLv, need: 120, pct: Math.round((inLv / 120) * 100) };
  }
  function overallAccuracy() {
    var a = S.attempts;
    if (!a.length) return 0;
    return Math.round((a.filter(function (x) { return x.ok; }).length / a.length) * 100);
  }

  /* ── 오늘의 플랜 ────────────────────────────────────── */
  function dailyPlan() {
    var date = dayKey();
    if (!S.daily[date]) S.daily[date] = { done: [], bonus: false };
    var done = S.daily[date].done || [];
    var doneSet = {}; done.forEach(function (d) { doneSet[d] = 1; });

    /* 오늘의 플랜은 하루 동안 고정 (훈련 후에도 카드가 바뀌지 않도록) */
    var saved = S.daily[date].plan;
    if (saved && saved.warm && saved.core && saved.apply) {
      var rq = { warm: questById(saved.warm), core: questById(saved.core), apply: questById(saved.apply), bonus: questById(saved.bonus) };
      if (rq.warm && rq.core && rq.apply) {
        return { stage: rq.core.stage, warm: rq.warm, core: rq.core, apply: rq.apply, bonus: rq.bonus, done: doneSet };
      }
    }

    var rnd = seeded(date + '|pobi');
    var st = currentStage();
    var all = allQuests();
    var used = {}, usedScenes = {};
    function pick(list) {
      var c = list.filter(function (q) { return !used[q.id]; });
      if (!c.length) return null;
      var fresh = c.filter(function (q) { return !usedScenes[q.scene || '']; });
      var pool = fresh.length ? fresh : c;
      var q = pool[Math.floor(rnd() * pool.length)];
      used[q.id] = 1;
      usedScenes[q.scene || ''] = 1;
      return q;
    }
    function unattempted(list) {
      return list.filter(function (q) { return !S.progress[q.id]; });
    }
    var stageQs = all.filter(function (q) { return q.stage === st && q.kind !== 'roleplay'; });
    var seenQs = all.filter(function (q) {
      var p = S.progress[q.id];
      return q.kind !== 'roleplay' && p && (p.wrong > 0 || p.st > 0 || p.sx > 0 ||
        (p.correct > 0 && p.last && p.last < shiftDay(date, -1)));
    });
    /* 🔺 애매 · ❌ 다시로 표시한 문장은 몸풀기에 먼저 */
    var flagged = seenQs.filter(function (q) {
      var p = S.progress[q.id];
      return p && (p.st > 0 || p.sx > 0);
    });

    var warm = pick(flagged) ||
      pick(seenQs.filter(function (q) { return q.stage <= st; })) ||
      pick(unattempted(stageQs.filter(function (q) { return q.level === 'warm'; }))) ||
      pick(unattempted(stageQs)) ||
      pick(stageQs);
    var core = pick(unattempted(stageQs.filter(function (q) { return q.level === 'core'; }))) ||
      pick(unattempted(stageQs)) ||
      pick(unattempted(all.filter(function (q) { return q.stage <= st; }))) ||
      pick(stageQs);
    var apply = pick(unattempted(stageQs.filter(function (q) { return q.level === 'apply'; }))) ||
      pick(unattempted(stageQs)) ||
      pick(unattempted(all.filter(function (q) { return q.stage <= st; }))) ||
      pick(stageQs);
    var bonus = pick(all.filter(function (q) { return q.kind === 'roleplay'; }));

    S.daily[date].plan = { warm: warm && warm.id, core: core && core.id,
      apply: apply && apply.id, bonus: bonus && bonus.id };
    saveLocalOnly();

    return { stage: st, warm: warm, core: core, apply: apply, bonus: bonus, done: doneSet };
  }

  /* ── SRS ─────────────────────────────────────────────── */
  var SRS_DAYS = [1, 3, 7, 14];
  function srsUpdate(qid, ok) {
    if (qid.indexOf('#') >= 0) return; /* 롤플레이 턴은 한 문장만 복습하면 어색해서 제외 */
    var e = S.srs[qid] || { box: 0, due: dayKey(), last: '' };
    if (ok) {
      e.box = Math.min(3, (e.box || 0) + 1);
      e.due = shiftDay(dayKey(), SRS_DAYS[Math.min(e.box, 3)]);
    } else {
      e.box = 0;
      e.due = shiftDay(dayKey(), 1);
    }
    e.last = dayKey();
    S.srs[qid] = e;
  }
  /* 자기 평가가 채점 결과의 복습 일정을 덮는다.
     ⭕ = 정답처럼 box 상승 / 🔺 = box 그대로 + 내일 / ❌ = box 0 + 내일 */
  function srsAssess(qid, self, prevBox) {
    if (qid.indexOf('#') >= 0) return;
    var e = S.srs[qid] || { box: 0, due: dayKey(), last: '' };
    var box = Number(prevBox) || 0;
    if (self === 'o') {
      box = Math.min(3, box + 1);
      e.due = shiftDay(dayKey(), SRS_DAYS[box]);
    } else if (self === 't') {
      box = Math.min(3, box);
      e.due = shiftDay(dayKey(), 1);
    } else {
      box = 0;
      e.due = shiftDay(dayKey(), 1);
    }
    e.box = box;
    e.last = dayKey();
    S.srs[qid] = e;
  }
  function selfPriority(id) {
    var p = S.progress[id];
    if (!p) return 2;
    if (p.st > 0 || p.sx > 0) return 0;   /* 🔺·❌ 는 복습 먼저 */
    if (p.wrong > 0) return 1;
    return 2;
  }
  function dueReviews(limit) {
    var t = dayKey(), out = [];
    var doneToday = (S.daily[t] && S.daily[t].done) || [];
    Object.keys(S.srs).forEach(function (id) {
      var e = S.srs[id];
      if (!e || !e.due || e.due > t) return;
      if (doneToday.indexOf(id) >= 0) return;
      var q = questById(id);
      if (q) out.push(q);
    });
    out.sort(function (a, b) {
      return selfPriority(a.id) - selfPriority(b.id) ||
        String(S.srs[a.id].due).localeCompare(String(S.srs[b.id].due));
    });
    return out.slice(0, limit || 6);
  }

  /* ── 발음 ────────────────────────────────────────────── */
  var VOICE = { 'en-US': 'US', 'en-AU': 'AU', 'en-GB': 'UK' };
  function speak(text, lang) {
    if (!('speechSynthesis' in window)) { toast('이 기기에선 발음 듣기를 지원하지 않아요'); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = lang || S.settings.accent || 'en-US';
      u.rate = 0.9; u.pitch = 1.03;
      var vs = window.speechSynthesis.getVoices() || [];
      var v = vs.filter(function (x) { return x.lang.replace('_', '-') === u.lang; })[0];
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('발음 재생을 시작하지 못했어요'); }
  }

  /* ── 토스트 · 축하 ───────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function confetti(n) {
    var box = document.createElement('div');
    box.className = 'confetti';
    var colors = ['#3182F6', '#FFC24B', '#00B76A', '#F04452', '#7C5CFC', '#5AA0FF'];
    for (var i = 0; i < (n || 16); i++) {
      var s = document.createElement('i');
      s.style.left = (8 + Math.random() * 84) + '%';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
      s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      s.style.animationDelay = (Math.random() * 0.22) + 's';
      s.style.width = s.style.height = (6 + Math.random() * 6) + 'px';
      if (Math.random() > 0.6) s.style.borderRadius = '50%';
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 1800);
  }
  function celebrate(text) {
    confetti(18);
    var el = document.createElement('div');
    el.className = 'celebrate';
    el.innerHTML = '<div class="cel-art">' + SC.get('pobi') + '</div>' +
      '<div class="cel-text">' + esc(text) + '</div>';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1500);
  }

  /* ── 채점 ────────────────────────────────────────────── */
  var CONTRACT = { "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
    "he's": 'he is', "she's": 'she is', "it's": 'it is', "isn't": 'is not', "aren't": 'are not',
    "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "won't": 'will not',
    "can't": 'can not', "cannot": 'can not', "i'd": 'i would', "i'll": 'i will',
    "we'll": 'we will', "let's": 'let us', "haven't": 'have not', "hasn't": 'has not',
    "couldn't": 'could not', "wouldn't": 'would not', "that's": 'that is', "there's": 'there is' };
  function normalize(s) {
    var t = String(s || '').toLowerCase().replace(/[\u2018\u2019]/g, "'");
    t = t.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
    Object.keys(CONTRACT).forEach(function (k) {
      t = t.replace(new RegExp('\\b' + k.replace("'", "'") + '\\b', 'g'), CONTRACT[k]);
    });
    return t.split(' ').filter(Boolean);
  }
  function lev(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    var prev = [], cur, i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function simWords(a, b) {
    if (!a.length) return 0;
    var d = lev(a, b);
    return Math.max(0, 1 - d / Math.max(a.length, b.length));
  }
  /* 부정어 — 뜻을 반대로 뒤집는 단어. 빠뜨리면 유사도가 높아도 다른 문장이 됩니다. */
  var NEG_WORDS = { not: 1, no: 1, never: 1, nothing: 1, nobody: 1, none: 1, neither: 1, nor: 1 };
  function negCount(words) {
    var n = 0;
    (words || []).forEach(function (w) {
      if (NEG_WORDS[w] || /n't$/.test(w)) n++;
    });
    return n;
  }
  function grade(answer, q) {
    var models = q.en || [];
    var a = normalize(answer);
    var negA = negCount(a);
    var best = 0, bestModel = models[0] || '', ok = false, exact = false, flipSeen = false;
    models.forEach(function (m) {
      var mw = normalize(m);
      var s = simWords(a, mw);
      var flip = (negCount(mw) > 0) !== (negA > 0);
      if (flip) flipSeen = true;
      if (!flip) {
        if (mw.join(' ') === a.join(' ')) exact = true;
        /* 78% 이상이어도 부정어가 빠져 뜻이 반대면 정답으로 보지 않음 */
        if (exact || s >= 0.78) ok = true;
      }
      if (s > best) { best = s; bestModel = m; }
    });
    var keys = PAT_KEYS[q.pattern] || [String((PAT[q.pattern] || {}).head || '').toLowerCase()];
    var joined = ' ' + a.join(' ') + ' ';
    var hit = keys.some(function (k) {
      var kk = normalize(k).join(' ');
      return kk && joined.indexOf(' ' + kk + ' ') >= 0;
    });
    var missing = normalize(bestModel).filter(function (w) { return a.indexOf(w) < 0; }).slice(0, 4);
    return { sim: Math.round(best * 100), exact: exact, ok: ok, missing: missing, patternHit: hit,
      model: bestModel, negFlip: !ok && flipSeen };
  }
  function coachLine(res, hintUsed) {
    if (res.negFlip) return 'not 하나로 뜻이 반대로 바뀌었어요. 모범 답안의 부정어를 그대로 넣어 다시 말해 볼까요?';
    if (res.ok && res.exact) {
      return hintUsed ? '힌트를 써서 완성했어요. 다음엔 힌트 없이 한 번 더!' : '완벽해요. 오늘 아이한테 이 문장 그대로 써 보세요.';
    }
    if (res.ok) return '거의 다 왔어요. 모범 답안에서 단어 하나만 바꿔 보면 딱이에요.';
    if (res.sim >= 50) return '절반은 맞았어요. 빠진 단어를 넣어 한 번만 더 말해 볼까요?';
    return '괜찮아요, 지금이 배우는 순간이에요. 아래 문장을 소리 내어 읽어 보면 바로 남아요.';
  }

  /* ── 홈 렌더 ─────────────────────────────────────────── */
  function sceneThumb(key, tint, emoji) {
    return '<div class="quest-thumb" style="background:' + tint + '">' + SC.get(key) +
      '<span class="thumb-emoji">' + esc(emoji || '') + '</span></div>';
  }
  function stepLabel(lv) {
    return lv === 'warm' ? '몸풀기' : lv === 'apply' ? '응용' : lv === 'bonus' ? '보너스' : '핵심';
  }
  function streakLabel() {
    var d = S.streak.days || 0;
    return d > 0 ? d + '일' : '첫날';
  }
  function savedRowHTML(it, withRemove) {
    var q = it.q;
    var en = (q.en || [])[0] || '';
    return '<div class="saved-row">' +
      '<button class="saved-main" data-act="startSaved" data-sid="' + esc(it.id) + '">' +
        '<div class="saved-ko ellipsis">' + esc(q.ko || '') + '</div>' +
        '<div class="saved-en ellipsis">' + esc(en) + '</div>' +
      '</button>' +
      '<button class="speak" data-act="speak" data-text="' + esc(en) + '" title="발음 듣기">🔊</button>' +
      (withRemove ? '<button class="saved-x" data-act="toggleSave" data-qid="' + esc(it.id) + '" title="저장 해제">✕</button>' : '') +
      '</div>';
  }

  function renderHome() {
    var plan = dailyPlan();
    var lv = levelInfo();
    var doneCount = 0;
    [plan.warm, plan.core, plan.apply].forEach(function (q) { if (q && plan.done[q.id]) doneCount++; });
    var due = dueReviews(6);
    var st = STAGE[plan.stage];

    var host = $('#scr-home');
    var html = '';

    html += '<div class="card hero">' +
      '<div class="hero-glow"></div>' +
      '<div class="hero-top">' +
        '<div class="hero-copy">' +
          '<div class="hero-kicker">오늘도 3분이면 충분해요</div>' +
          '<div class="hero-title">해외 육아,<br><em>오늘 3문장</em>부터</div>' +
          '<div class="hero-sub">' + esc(st.emoji + ' ' + st.name) + ' · ' + esc(st.tagline) + '</div>' +
        '</div>' +
        '<div class="hero-art">' + SC.get('pobi') + '</div>' +
      '</div>' +
      '<div class="xp-wrap">' +
        '<div class="xp-meta"><span>Lv.' + lv.lv + ' · ' + (S.xp || 0) + ' XP</span>' +
        '<span>' + (lv.need - lv.inLv) + ' XP 남음 · 🔥 ' + streakLabel() + '</span></div>' +
        '<div class="bar"><i style="width:' + lv.pct + '%"></i></div>' +
      '</div>' +
      '<div class="hero-stats">' +
        '<div class="stat-chip"><b>' + doneCount + ' / 3</b><span>오늘 콤보</span></div>' +
        '<div class="stat-chip"><b>' + overallAccuracy() + '%</b><span>정답률</span></div>' +
        '<div class="stat-chip"><b>' + (S.attempts.length) + '</b><span>훈련 문장</span></div>' +
      '</div>' +
      '</div>';

    /* 3콤보 */
    html += '<div class="section"><div class="section-head">' +
      '<div class="section-title">오늘의 3콤보</div>' +
      '<div class="section-sub">' + (doneCount === 3 ? '완료! 🎉' : doneCount + '/3 완료') + '</div></div>';

    [['warm', plan.warm], ['core', plan.core], ['apply', plan.apply]].forEach(function (pair) {
      var lv2 = pair[0], q = pair[1];
      if (!q) return;
      var s = STAGE[q.stage];
      var isDone = !!plan.done[q.id];
      html += '<button class="quest-card" data-act="start" data-qid="' + esc(q.id) + '">' +
        sceneThumb(q.scene || s.scene, s.tint, q.emoji) +
        '<div class="quest-body">' +
          '<div class="quest-step"><span class="step-badge ' + lv2 + '">' + stepLabel(lv2) + '</span>' +
          (q.kind === 'listen' || q.listen ? '<span class="chip-mini">👂 리스닝</span>' : '') +
          (q.custom ? '<span class="chip-mini">✨ 맞춤</span>' : '') + '</div>' +
          '<div class="quest-title ellipsis">' + esc(q.title) + '</div>' +
          '<div class="quest-ko ellipsis">' + esc(q.ko) + '</div>' +
        '</div>' +
        '<div class="quest-state' + (isDone ? ' done' : '') + '">' + (isDone ? '✓' : '›') + '</div>' +
        '</button>';
    });

    /* 보너스 */
    var allThree = doneCount === 3;
    var bonusDone = !!(S.daily[dayKey()] && S.daily[dayKey()].bonus);
    if (plan.bonus) {
      html += '<button class="bonus-card' + (allThree ? '' : ' locked') + '" data-act="' + (allThree ? 'startBonus' : 'toastLocked') + '">' +
        '<div class="bonus-icon">⚡</div>' +
        '<div class="grow"><div class="bonus-title">보너스 1문장 · ' + esc(plan.bonus.title) + '</div>' +
        '<div class="bonus-sub">' + (bonusDone ? '완료했어요 · 내일 또 만나요' : allThree ? '두 마디 주고받는 롤플레이 2턴' : '3콤보를 마치면 열려요') + '</div></div>' +
        '<div class="quest-state' + (bonusDone ? ' done' : '') + '">' + (bonusDone ? '✓' : '🔒') + '</div>' +
        '</button>';
    }

    /* 복습 */
    html += '<div class="section">';
    if (due.length) {
      html += '<button class="review-card" data-act="startReview">' +
        '<div class="ring"><svg width="46" height="46"><circle cx="23" cy="23" r="19" stroke="#EEF0F3" stroke-width="5" fill="none"/>' +
        '<circle cx="23" cy="23" r="19" stroke="#7C5CFC" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="' +
        (119 * Math.min(1, due.length / 6)).toFixed(0) + ' 119"/></svg><b>' + due.length + '</b></div>' +
        '<div class="grow"><div class="bonus-title">🔁 오늘 복습 ' + due.length + '문장</div>' +
        '<div class="bonus-sub">1·3·7·14일 간격으로 다시 만나요</div></div>' +
        '<div class="quest-state">›</div></button>';
    } else {
      html += '<div class="card" style="display:flex;align-items:center;gap:12px;padding:16px 18px">' +
        '<div style="font-size:22px">🌙</div><div class="grow">' +
        '<div class="bonus-title">오늘 복습은 없어요</div>' +
        '<div class="bonus-sub">훈련한 문장은 1·3·7·14일 뒤에 다시 나와요</div></div></div>';
    }
    html += '</div>';

    /* ⭐ 저장한 표현 */
    var sv = savedList();
    html += '<div class="section"><div class="section-head">' +
      '<div class="section-title">⭐ 저장한 표현</div>' +
      '<div class="section-sub" data-act="goSaved" style="color:var(--blue);font-weight:800">' +
      (sv.length ? '모두 보기 (' + sv.length + ') ›' : '도감 ›') + '</div></div>';
    if (sv.length) {
      html += '<div class="card saved-card">' + sv.slice(0, 3).map(function (it) { return savedRowHTML(it, false); }).join('') +
        (sv.length > 3 ? '<button class="saved-more" data-act="goSaved">+ ' + (sv.length - 3) + '개 더 보기</button>' : '') +
        '<button class="btn sm soft" style="margin-top:10px" data-act="startSavedAll">▶ 저장한 표현 복습하기</button>' +
        '</div>';
    } else {
      html += '<div class="card"><div class="empty" style="padding:10px 0">' +
        '<span class="e-ico">⭐</span>아직 저장한 표현이 없어요.<br>' +
        '문장을 푼 뒤 <b>⭐ 저장</b>을 누르면 여기에 모여요.</div></div>';
    }
    html += '</div>';

    /* 로드맵 */
    html += '<div class="section"><div class="section-head"><div class="section-title">6개월 로드맵</div>' +
      '<div class="section-sub" data-act="goDict" style="color:var(--blue);font-weight:800">도감 보기 ›</div></div>' +
      '<div class="card roadmap"><div class="rm-list">';
    D.STAGES.forEach(function (s) {
      var m = mastery(s.n);
      var at = attemptsOfStage(s.n).length;
      html += '<button class="rm-item" data-act="openStage" data-stage="' + s.n + '">' +
        '<div class="rm-dot" style="background:' + s.tint + '">' + s.emoji + '</div>' +
        '<div class="grow"><div class="rm-name">' + s.n + '단계 · ' + esc(s.name) + '</div>' +
        '<div class="rm-sub">' + s.month + '개월차 · ' + at + '문장 훈련</div></div>' +
        '<div class="rm-bar"><div class="bar" style="height:6px"><i style="width:' + m + '%;background:' + s.color + '"></i></div></div>' +
        '<div class="rm-pct">' + (at ? m + '%' : '–') + '</div></button>';
    });
    html += '</div></div></div>';

    host.innerHTML = html;
  }

  /* ── 도감 렌더 ───────────────────────────────────────── */
  function starBtn(id) {
    var on = isSaved(id);
    return '<button class="set-star' + (on ? ' on' : '') + '" data-act="toggleSave" data-qid="' + esc(id) + '" ' +
      'title="' + (on ? '저장 해제' : '저장') + '" aria-label="' + (on ? '저장 해제' : '문장 저장') + '">' +
      (on ? '★' : '☆') + '</button>';
  }
  function renderDict() {
    var host = $('#scr-dict');
    var html = '<div class="seg seg4">' +
      '<button data-act="dictTab" data-v="stages" class="' + (view.dictTab === 'stages' ? 'on' : '') + '">로드맵</button>' +
      '<button data-act="dictTab" data-v="patterns" class="' + (view.dictTab === 'patterns' ? 'on' : '') + '">패턴</button>' +
      '<button data-act="dictTab" data-v="custom" class="' + (view.dictTab === 'custom' ? 'on' : '') + '">맞춤' + (S.custom.length ? ' ' + S.custom.length : '') + '</button>' +
      '<button data-act="dictTab" data-v="saved" class="' + (view.dictTab === 'saved' ? 'on' : '') + '">⭐ 저장' + (savedList().length ? ' ' + savedList().length : '') + '</button>' +
      '</div>';

    if (view.dictTab === 'stages') {
      D.STAGES.forEach(function (s) {
        var qs = questsOfStage(s.n);
        var m = mastery(s.n);
        html += '<div class="card stage-hero" style="background:' + s.tint + '">' +
          '<div class="sh-copy"><h3>' + s.emoji + ' ' + s.n + '단계 · ' + esc(s.name) + '</h3>' +
          '<p>' + esc(s.tagline) + '</p>' +
          '<div style="margin-top:8px;display:flex;gap:6px;align-items:center">' +
          '<span class="chip-mini">' + s.month + '개월차</span>' +
          '<span class="chip-mini">' + qs.length + '문항</span>' +
          '<span class="chip-mini">숙달 ' + (attemptsOfStage(s.n).length ? m + '%' : '–') + '</span></div></div>' +
          '<div class="sh-art">' + SC.get(s.scene) + '</div>' +
          '</div>';
        html += '<div class="card" style="padding:6px 14px">';
        if (!qs.length) html += '<div class="empty">아직 문장이 없어요</div>';
        qs.slice(0, 40).forEach(function (q) {
          if (q.kind === 'roleplay') {
            var n = (q.turns || []).length;
            html += '<button class="set-row" data-act="start" data-qid="' + esc(q.id) + '">' +
              '<div class="set-ico">' + q.emoji + '</div><div class="grow">' +
              '<div class="set-title">' + esc(q.title) + '</div>' +
              '<div class="set-desc">' + esc(q.ko) + ' · ' + n + '턴</div></div>' +
              '<span class="chev">›</span></button>';
          } else {
            html += '<div class="set-row">' +
              '<button class="set-main" data-act="start" data-qid="' + esc(q.id) + '">' +
              '<div class="set-ico">' + q.emoji + '</div><div class="grow">' +
              '<div class="set-title">' + esc(q.ko) + '</div>' +
              '<div class="set-desc ellipsis">' + esc((q.en || [])[0] || '') + '</div></div>' +
              '<span class="chev">›</span></button>' + starBtn(q.id) + '</div>';
          }
        });
        html += '</div>';
      });
    }

    if (view.dictTab === 'patterns') {
      html += '<div class="card" style="padding:14px 16px;margin-bottom:12px">' +
        '<div class="small bold">동사 11개 · 표현 17개, 모두 28개 패턴</div>' +
        '<div class="tiny muted" style="margin-top:3px">문장을 통째로 외우기보다, 동사 하나에 붙는 방향어를 익히면 응용이 빨라져요.</div></div>';
      D.PATTERNS.forEach(function (p) {
        html += '<div class="dict-item" data-pat="' + p.id + '">' +
          '<button class="dict-head" data-act="togglePat" data-pat="' + p.id + '">' +
          '<span class="dict-verb">' + esc(p.head) + '</span>' +
          '<span class="grow dict-title">' + esc(p.ko) + '</span>' +
          '<span class="chev">▾</span></button>' +
          '<div class="dict-body">' +
          p.lines.map(function (l) {
            return '<div class="dict-line"><div class="row" style="gap:8px">' +
              '<div class="grow"><div class="dict-en">' + esc(l.en) + '</div>' +
              '<div class="dict-ko">' + esc(l.ko) + '</div></div>' +
              '<button class="speak" data-act="speak" data-text="' + esc(l.en) + '">🔊</button></div></div>';
          }).join('') +
          '<div class="dict-tip">' + esc(p.tip) + '</div></div></div>';
      });
    }

    if (view.dictTab === 'custom') {
      var cs = allQuests().filter(function (q) { return q.custom; });
      if (!cs.length) {
        html += '<div class="card"><div class="empty"><span class="e-ico">✨</span>' +
          '아직 맞춤 퀘스트가 없어요.<br>시트의 customQuests에 약점 보완 문장을 넣으면<br>여기와 오늘의 콤보에 자동으로 섞여 나와요.</div></div>';
      } else {
        html += '<div class="card" style="padding:6px 14px">';
        cs.forEach(function (q) {
          html += '<div class="set-row">' +
            '<button class="set-main" data-act="start" data-qid="' + esc(q.id) + '">' +
            '<div class="set-ico">' + (q.emoji || '✨') + '</div><div class="grow">' +
            '<div class="set-title">' + esc(q.ko) + '</div>' +
            '<div class="set-desc ellipsis">' + esc((q.en || [])[0] || '') + '</div></div>' +
            '<span class="chev">›</span></button>' + starBtn(q.id) + '</div>';
        });
        html += '</div>';
      }
      html += '<div class="card" style="margin-top:10px"><div class="small muted">' +
        '시트의 State 탭에 <b>customQuests</b> 열(JSON 배열)을 넣으면 앱이 자동으로 불러와 기본 71문항과 함께 출제해요.' +
        '</div></div>';
    }

    if (view.dictTab === 'saved') {
      var svl = savedList();
      if (!svl.length) {
        html += '<div class="card"><div class="empty"><span class="e-ico">⭐</span>' +
          '아직 저장한 표현이 없어요.<br>문장을 푼 뒤 피드백 화면의 <b>⭐ 저장</b>을 누르면<br>여기와 홈에 모입니다.</div></div>';
      } else {
        html += '<div class="card" style="padding:14px 16px">' +
          '<div class="row" style="justify-content:space-between"><div class="small bold">⭐ ' + svl.length + '문장</div>' +
          '<div class="tiny muted">발음 듣고 바로 다시 풀기</div></div>' +
          '<button class="btn sm" style="margin-top:10px" data-act="startSavedAll">▶ 저장한 표현 모두 복습</button>' +
          '</div>';
        html += '<div class="card" style="padding:4px 14px">' +
          svl.map(function (it) { return savedRowHTML(it, true); }).join('') + '</div>';
      }
    }

    host.innerHTML = html;
  }

  /* ── 통계 렌더 ───────────────────────────────────────── */
  function reportText() {
    var lv = levelInfo();
    var lines = [];
    lines.push('[Pobi English 학습 리포트] ' + dayKey());
    lines.push('Lv.' + lv.lv + ' · ' + S.xp + ' XP · 연속 ' + (S.streak.days || 0) + '일');
    lines.push('총 시도 ' + S.attempts.length + ' · 정답 ' + S.attempts.filter(function (a) { return a.ok; }).length +
      ' (' + overallAccuracy() + '%)');
    lines.push('');
    lines.push('■ 단계별 숙달도');
    D.STAGES.forEach(function (s) {
      var at = attemptsOfStage(s.n).length;
      lines.push(' ' + s.n + '. ' + s.name + ': ' + (at ? mastery(s.n) + '% (' + at + '회)' : '기록 없음'));
    });
    var chip = S.attempts.filter(function (a) { return a.mode === 'chip'; }).length;
    lines.push('');
    lines.push('■ 칩 의존도: ' + (S.attempts.length ? Math.round(chip / S.attempts.length * 100) : 0) + '% (칩 ' + chip + ' / 타이핑 ' + (S.attempts.length - chip) + ')');
    lines.push('');
    lines.push('■ 취약 패턴 TOP5');
    var weak = weakPatterns(5);
    if (!weak.length) lines.push(' 아직 데이터가 적어요.');
    weak.forEach(function (w, i) {
      lines.push(' ' + (i + 1) + '. ' + w.label + ' — ' + w.pct + '% (' + w.n + '회)');
    });
    lines.push('');
    var tall = selfTally();
    lines.push('■ 자기 평가: ⭕ 확실 ' + tall.o + ' · 🔺 애매 ' + tall.t + ' · ❌ 다시 ' + tall.x);
    if (tall.flagged.length) {
      lines.push('  맞혔지만 🔺/❌로 표시한 문장 — 복습 우선 순위');
      tall.flagged.slice(-8).forEach(function (a) {
        lines.push('  - [' + patLabel(a.pat) + '] ' + itemKo(a.q) +
          ' (' + (a.self === 't' ? '🔺' : '❌') + ') 내 답: "' + (a.ans || '') + '"');
      });
    }
    lines.push('');
    lines.push('■ 최근 오답');
    var wrong = S.attempts.filter(function (a) { return !a.ok; }).slice(-8).reverse();
    if (!wrong.length) lines.push(' 없음 🎉');
    wrong.forEach(function (a) {
      var q = questById(a.q);
      lines.push(' - ' + (q ? q.ko : '롤플레이 ' + a.q) + ' → 내 답: "' + (a.ans || '') + '"');
    });
    lines.push('');
    var svr = savedList();
    lines.push('■ ⭐ 저장한 표현: ' + svr.length + '개');
    if (!svr.length) lines.push(' 없음');
    svr.slice(0, 8).forEach(function (s) {
      lines.push(' - ' + s.q.ko + ' → "' + ((s.q.en || [])[0] || '') + '"');
    });
    lines.push('');
    lines.push('※ 위 데이터를 보고 약점 보완 customQuests(JSON)를 만들어 달라고 요청하면, 시트에 넣어 앱에 바로 반영할 수 있어요.');
    return lines.join('\n');
  }
  function weakPatterns(limit) {
    var map = {};
    S.attempts.forEach(function (a) {
      if (!a.pat) return;
      var m = map[a.pat] || (map[a.pat] = { n: 0, ok: 0 });
      m.n++; if (a.ok) m.ok++;
    });
    return Object.keys(map).map(function (k) {
      var p = PAT[k];
      return { id: k, label: p ? p.head + ' (' + p.ko + ')' : k, n: map[k].n,
        pct: Math.round(map[k].ok / map[k].n * 100) };
    }).filter(function (w) { return w.n >= 1 && w.pct < 80; })
      .sort(function (a, b) { return a.pct - b.pct || b.n - a.n; }).slice(0, limit);
  }

  function patternStats(limit) {
    var map = {};
    S.attempts.forEach(function (a) {
      if (!a.pat) return;
      var m = map[a.pat] || (map[a.pat] = { n: 0, ok: 0 });
      m.n++; if (a.ok) m.ok++;
    });
    return Object.keys(map).map(function (k) {
      var p = PAT[k];
      return { id: k, short: p ? p.head.replace(/ ~\?/g, '').replace(/\s*\/\s*/g, ' / ') : k,
        n: map[k].n, pct: Math.round(map[k].ok / map[k].n * 100) };
    }).sort(function (a, b) { return b.n - a.n || a.pct - b.pct; }).slice(0, limit);
  }

  function renderStats() {
    var host = $('#scr-stats');
    var chip = S.attempts.filter(function (a) { return a.mode === 'chip'; }).length;
    var chipPct = S.attempts.length ? Math.round(chip / S.attempts.length * 100) : 0;
    var html = '';

    html += '<div class="card">' +
      '<div class="small muted bold">전체 정답률</div>' +
      '<div class="big-num" style="margin-top:4px">' + overallAccuracy() + '<small>%</small></div>' +
      '<div class="kpi-row">' +
      '<div class="kpi"><b>' + S.attempts.length + '</b><span>시도</span></div>' +
      '<div class="kpi"><b>' + S.attempts.filter(function (a) { return a.ok; }).length + '</b><span>정답</span></div>' +
      '<div class="kpi"><b>' + (S.streak.best || 0) + '일</b><span>최고 연속</span></div>' +
      '<div class="kpi"><b>' + (S.xp || 0) + '</b><span>XP</span></div>' +
      '</div></div>';

    html += '<div class="section"><div class="section-head"><div class="section-title">단계별 숙달도</div>' +
      '<div class="section-sub">Stage 1~6</div></div><div class="card">';
    D.STAGES.forEach(function (s) {
      var at = attemptsOfStage(s.n).length;
      var m = mastery(s.n);
      html += '<div class="mastery-row stage-row"><div class="mastery-name">' + s.emoji + ' ' + esc(s.name) + '</div>' +
        '<div class="mastery-bar"><i style="width:' + m + '%;background:' + s.color + '"></i></div>' +
        '<div class="mastery-pct">' + (at ? m + '%' : '–') + '</div></div>';
    });
    html += '</div></div>';

    html += '<div class="section"><div class="section-head"><div class="section-title">훈련 습관</div></div>' +
      '<div class="card">' +
      '<div class="row" style="justify-content:space-between"><div class="small bold">🧩 칩 의존도</div>' +
      '<div class="small bold" style="color:' + (chipPct > 60 ? 'var(--yellow)' : 'var(--green)') + '">' + chipPct + '%</div></div>' +
      '<div class="bar" style="margin-top:8px"><i style="width:' + chipPct + '%;background:' + (chipPct > 60 ? 'var(--yellow)' : 'var(--green)') + '"></i></div>' +
      '<div class="tiny muted" style="margin-top:8px">' + (chipPct > 60 ? '칩에 익숙해졌어요. 타이핑 모드로 한 단계 더!' : '직접 타이핑하는 비율이 좋아요. 실전에 가까워지고 있어요.') + '</div>' +
      '<div class="tiny bold" style="margin:16px 0 0">최근 14일</div>' +
      '<div class="heat">' + heatmap14() + '</div>' +
      '<div class="heat-legend"><span>적음</span><i style="background:#EDF0F3"></i><i style="background:#D6E6FF"></i><i style="background:#A9CCFF"></i><i style="background:#6FA8FF"></i><i style="background:#3182F6"></i><span>많음</span></div>' +
      '</div></div>';

    var weak = weakPatterns(5);
    html += '<div class="section"><div class="section-head"><div class="section-title">취약 패턴 TOP 5</div>' +
      '<div class="section-sub">AI 코칭 대상</div></div><div class="card">';
    if (!weak.length) {
      html += '<div class="empty"><span class="e-ico">🌱</span>' +
        (S.attempts.length ? '지금은 눈에 띄는 약점이 없어요. 좋아요!' : '3문장만 훈련하면 약점이 보이기 시작해요') + '</div>';
    } else {
      weak.forEach(function (w, i) {
        html += '<div class="weak-item"><div class="weak-rank">' + (i + 1) + '</div>' +
          '<div class="grow"><div class="weak-name">' + esc(w.label) + '</div>' +
          '<div class="weak-sub">' + w.n + '회 시도</div></div>' +
          '<div class="weak-pct">' + w.pct + '%</div></div>';
      });
    }
    html += '</div></div>';

    /* 자기 평가 */
    var tall = selfTally();
    html += '<div class="section"><div class="section-head"><div class="section-title">자기 평가</div>' +
      '<div class="section-sub">' + (tall.total ? tall.total + '회 기록' : '⭕ 🔺 ❌') + '</div></div>' +
      '<div class="card"><div class="kpi-row self-kpi">' +
      '<div class="kpi"><b class="c-o">' + tall.o + '</b><span>⭕ 확실</span></div>' +
      '<div class="kpi"><b class="c-t">' + tall.t + '</b><span>🔺 애매</span></div>' +
      '<div class="kpi"><b class="c-x">' + tall.x + '</b><span>❌ 다시</span></div>' +
      '</div>';
    if (!tall.total) {
      html += '<div class="tiny muted" style="margin-top:10px;line-height:1.5">문장을 푼 뒤 피드백 화면에서 ⭕/🔺/❌ 중 하나를 누르면 여기에 쌓여요. 🔺·❌는 복습과 몸풀기에 먼저 나옵니다.</div>';
    } else if (tall.flagged.length) {
      html += '<div class="tiny bold" style="margin:14px 0 0">맞혔지만 한 번 더 볼 문장 ' + tall.flagged.length + '개</div>';
      tall.flagged.slice(0, 5).forEach(function (a) {
        html += '<div class="flag-item"><span class="flag-badge ' + a.self + '">' + (a.self === 't' ? '🔺' : '❌') + '</span>' +
          '<div class="grow"><div class="flag-ko ellipsis">' + esc(itemKo(a.q)) + '</div>' +
          '<div class="flag-sub">' + esc(patLabel(a.pat)) + ' 패턴</div></div></div>';
      });
    } else {
      html += '<div class="tiny muted" style="margin-top:10px">맞힌 문장에 🔺·❌가 없어요. 좋아요!</div>';
    }
    html += '</div></div>';

    /* 패턴별 정답률 */
    var pats = patternStats(8);
    if (pats.length) {
      html += '<div class="section"><div class="section-head"><div class="section-title">패턴별 정답률</div>' +
        '<div class="section-sub">많이 쓴 순</div></div><div class="card">';
      pats.forEach(function (w) {
        html += '<div class="mastery-row"><div class="mastery-name">' + esc(w.short) + '</div>' +
          '<div class="mastery-bar"><i style="width:' + w.pct + '%;background:' +
          (w.pct >= 80 ? 'var(--green)' : w.pct >= 50 ? 'var(--blue)' : 'var(--yellow)') + '"></i></div>' +
          '<div class="mastery-pct">' + w.pct + '%</div></div>';
      });
      html += '</div></div>';
    }

    html += '<div class="section"><div class="section-head"><div class="section-title">AI 코칭 리포트</div>' +
      '<div class="section-sub">채팅에 붙여넣기</div></div><div class="card">' +
      '<div class="report-box" id="report-box">' + esc(reportText()) + '</div>' +
      '<button class="btn soft" style="margin-top:12px" data-act="copyReport">📋 리포트 복사하기</button>' +
      '<div class="tiny muted" style="margin-top:10px;line-height:1.5">복사한 리포트를 피클 채팅에 붙여넣으면 약점에 맞는 맞춤 문장을 만들어 시트에 넣어 줄 수 있어요.</div>' +
      '</div></div>';

    host.innerHTML = html;
  }
  function heatmap14() {
    var out = '';
    for (var i = 13; i >= 0; i--) {
      var d = shiftDay(dayKey(), -i);
      var n = S.attempts.filter(function (a) { return (a.day || (a.ts || '').slice(0, 10)) === d; }).length;
      var lv = n === 0 ? '' : n < 3 ? 'l1' : n < 6 ? 'l2' : n < 10 ? 'l3' : 'l4';
      out += '<i class="' + lv + '" title="' + d + ' · ' + n + '문장"></i>';
    }
    return out;
  }

  /* ── 설정 렌더 ───────────────────────────────────────── */
  function renderSettings() {
    var host = $('#scr-set');
    var linked = !!sheetCfg.url;
    var html = '';

    html += '<div class="card set-card">' +
      '<div class="set-row"><div class="set-ico">☁️</div><div class="grow">' +
      '<div class="set-title">구글 시트 자동 동기화</div>' +
      '<div class="set-desc">' + (linked
        ? (sheetCfg.status === 'on' ? (sheetCfg.saveAt ? '연결됨 · 시트 저장 확인됨 ' + esc(sheetCfg.saveAt) : '연결됨 · 마지막 동기화 ' + esc(sheetCfg.lastSync || '–'))
          : sheetCfg.status === 'saving' ? '연결됨 · 시트에 저장하는 중…'
          : sheetCfg.status === 'local' ? '기기에만 저장됨 · 시트 저장을 확인하지 못했어요'
          : '연결됨 · 동기화 대기')
        : '웹앱 주소를 넣으면 자동으로 불러오고 저장해요') + '</div></div>' +
      '<div class="set-value">' + (linked ? 'ON' : 'OFF') + '</div></div>' +
      '<div style="padding:0 0 16px">' +
      '<input class="input" id="sheet-url" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(sheetCfg.url) + '">' +
      '<div class="btn-row" style="margin-top:8px">' +
      '<button class="btn sm soft grow" data-act="connectSheet">연결</button>' +
      '<button class="btn sm ghost grow" data-act="syncNow">지금 동기화</button>' +
      '</div>' +
      '<button class="btn sm ghost" style="margin-top:8px" data-act="copyLink">🔗 이 페이지 링크 복사</button>' +
      (linked && sheetCfg.status === 'local' ? '<button class="btn sm soft" style="margin-top:8px" data-act="retrySheet">↻ 시트에 다시 보내기</button>' : '') +
      '</div></div>';

    html += '<div class="card set-card" style="margin-top:10px">' +
      '<div class="set-row"><div class="set-ico">🔊</div><div class="grow">' +
      '<div class="set-title">발음 억양</div><div class="set-desc">모범 답안을 읽어 줄 때</div></div>' +
      '<select class="input" id="accent" data-act="accent" style="width:104px;height:38px;padding:0 8px">' +
      '<option value="en-US"' + (S.settings.accent === 'en-US' ? ' selected' : '') + '>🇺🇸 미국</option>' +
      '<option value="en-AU"' + (S.settings.accent === 'en-AU' ? ' selected' : '') + '>🇦🇺 호주</option>' +
      '<option value="en-GB"' + (S.settings.accent === 'en-GB' ? ' selected' : '') + '>🇬🇧 영국</option>' +
      '</select></div>' +
      '<div class="set-row"><div class="set-ico">⌨️</div><div class="grow">' +
      '<div class="set-title">기본 입력 방식</div><div class="set-desc">훈련을 시작할 때</div></div>' +
      '<select class="input" id="defmode" data-act="defmode" style="width:104px;height:38px;padding:0 8px">' +
      '<option value="chip"' + (S.settings.mode === 'chip' ? ' selected' : '') + '>🧩 칩</option>' +
      '<option value="type"' + (S.settings.mode === 'type' ? ' selected' : '') + '>⌨️ 타이핑</option>' +
      '</select></div></div>';

    html += '<div class="card set-card" style="margin-top:10px">' +
      '<button class="set-row" data-act="export">' +
      '<div class="set-ico">📤</div><div class="grow"><div class="set-title">JSON 백업 내보내기</div>' +
      '<div class="set-desc">' + (localStorage.getItem(LS_BACKUP) ? '마지막 백업 ' + esc(localStorage.getItem(LS_BACKUP)) : '폰에 파일로 저장해 두세요') + '</div></div>' +
      '<span class="chev">›</span></button>' +
      '<button class="set-row" data-act="import">' +
      '<div class="set-ico">📥</div><div class="grow"><div class="set-title">백업 가져오기</div>' +
      '<div class="set-desc">기록은 합쳐지고, 빈 값으로 덮어쓰지 않아요</div></div>' +
      '<span class="chev">›</span></button>' +
      '<button class="set-row" data-act="reset">' +
      '<div class="set-ico">🧹</div><div class="grow"><div class="set-title">기록 초기화</div>' +
      '<div class="set-desc">내보내기로 백업한 뒤에만 실행하세요</div></div>' +
      '<span class="chev">›</span></button>' +
      '</div>';

    html += '<div class="card" style="margin-top:10px">' +
      '<div class="small bold">🔒 개인정보</div>' +
      '<div class="tiny muted" style="margin-top:6px;line-height:1.6">' +
      '학습 기록은 이 기기(브라우저 저장소)에만 있고, 시트를 연결하면 내 비공개 시트로만 전송돼요. 앱 코드에는 이름·연락처·시트 주소가 들어 있지 않습니다.' +
      '</div>' +
      '<div class="tiny muted" style="margin-top:10px">v' + APP_VERSION + ' · 오프라인 PWA · 홈 화면에 추가해 두면 더 빨라요</div>' +
      '</div>' +
      '<div style="text-align:center;padding:18px 0 6px;font-size:11px;color:#B0B8C1">Pobi English — 해외 육아 6개월 영작 훈련</div>';

    host.innerHTML = html;
  }

  /* ── 훈련 세션 ───────────────────────────────────────── */
  function buildItems(q) {
    if (q.kind === 'roleplay') {
      return (q.turns || []).map(function (t, i) {
        var merged = Object.assign({}, q, t, {
          id: q.id + '#' + (i + 1), kind: 'turn', scene: q.scene, emoji: q.emoji,
          title: q.title, stage: q.stage, level: q.level, listen: null
        });
        delete merged.turns;
        return { q: merged, partner: { en: t.them, ko: t.themKo, role: 'roleplay' }, turnIndex: i, turnCount: q.turns.length };
      });
    }
    return [{ q: q, partner: q.listen ? { en: q.listen.en, ko: q.listen.ko, role: 'listen' } : null, turnIndex: 0, turnCount: 1 }];
  }

  function startSession(items, label) {
    if (!items || !items.length) { toast('훈련할 문장이 없어요'); return; }
    view.session = {
      label: label || '오늘의 훈련', items: items, i: 0, correctStreak: 0, correctCount: 0,
      startedAt: nowISO(), done: false
    };
    prepItem();
    renderTrain();
  }
  function prepItem() {
    var ses = view.session;
    var item = ses.items[ses.i];
    var q = item.q;
    var base = String((q.en || [])[0] || '').replace(/[.!?]+$/, '');
    var words = base.split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); });
    var chips = words.map(function (w) {
      return { id: uid(), w: w.replace(/^["']|["']$/g, '').replace(/[.,!?;:]+$/, '') };
    });
    (q.extra || []).forEach(function (w) { chips.push({ id: uid(), w: w }); });
    ses.chips = shuffle(chips, seeded(q.id + '|' + ses.i)).map(function (c) { c.used = false; return c; });
    ses.placed = [];
    ses.typed = '';
    ses.mode = S.settings.mode === 'type' ? 'type' : 'chip';
    ses.feedback = null;
    ses.attId = null;
    ses.self = null;
    ses.prevBox = 0;
    ses.hintUsed = false;
    ses.variantDone = false;
    ses.revealScript = false;
    ses.bankShown = false;
    ses.autoSpoke = false;
  }

  function renderTrain() {
    var el = $('#train');
    var ses = view.session;
    if (!ses || ses.done) { el.hidden = true; return; }
    el.hidden = false;

    var item = ses.items[ses.i];
    var q = item.q;
    var st = STAGE[q.stage] || STAGE[1];
    var pct = Math.round((ses.i / ses.items.length) * 100);

    var html = '<div class="train-inner">' +
      '<div class="train-top">' +
      '<button class="train-close" data-act="closeTrain">✕</button>' +
      '<div class="train-progress"><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="train-count">' + (ses.i + 1) + '/' + ses.items.length + '</div>' +
      '</div><div class="train-body">';

    html += '<div class="scene-box" style="background:' + st.tint + '">' + SC.get(q.scene || st.scene) +
      '<div class="scene-label">' + q.emoji + ' ' + esc(q.title) +
      (item.turnCount > 1 ? ' · ' + (item.turnIndex + 1) + '/' + item.turnCount + '턴' : '') + '</div></div>';

    if (item.partner) html += partnerHTML(item.partner, ses);
    else if (q.custom) html += '<div class="partner"><div class="avatar">✨</div><div class="grow">' +
      '<div class="p-line">맞춤 퀘스트</div><div class="p-ko">AI가 약점을 보고 보낸 문장이에요</div></div></div>';

    html += '<div class="prompt-label">' + (q.listen || item.partner ? '이렇게 받아쳐 보세요' : '이 문장을 영어로') + '</div>' +
      '<div class="prompt-ko">' + esc(q.ko) + '</div>';

    var pat = PAT[q.pattern];
    html += '<div class="prompt-hint">' +
      (pat ? '<span class="chip-mini" style="background:' + st.tint + ';color:' + st.color + '">' + esc(pat.head) + ' 패턴</span>' : '') +
      '<button class="chip-mini" data-act="hint">💡 힌트</button>' +
      '<div class="grow"></div>' +
      '<button class="chip-mini" data-act="accentQuick" title="발음 억양 바꾸기">' + (VOICE[S.settings.accent] || 'US') + '</button>' +
      '</div>';

    if (ses.hintUsed) {
      var first = String((q.en || [''])[0]).split(/\s+/).slice(0, 2).join(' ');
      html += '<div class="hint-box">💡 <b>“' + esc(first) + '”</b>로 시작해요' +
        '<span> · ' + (ses.mode === 'chip' ? '나머지 칩을 이어 붙여 보세요' : '나머지를 직접 써 보세요') + '</span></div>';
    }

    html += '<div class="seg mode-seg">' +
      '<button data-act="mode" data-v="chip" class="' + (ses.mode === 'chip' ? 'on' : '') + '">🧩 단어 칩</button>' +
      '<button data-act="mode" data-v="type" class="' + (ses.mode === 'type' ? 'on' : '') + '">⌨️ 직접 영작</button>' +
      '</div>';

    /* 칩 모드 */
    html += '<div id="chip-area"' + (ses.mode === 'chip' ? '' : ' hidden') + '>' +
      '<div class="answer-tray' + (ses.placed.length ? '' : ' empty') + '" id="tray">' + trayHTML(ses) + '</div>' +
      '<div class="chips" id="bank">' + bankHTML(ses) + '</div>' +
      '</div>';

    /* 타이핑 모드 */
    html += '<div class="typing-wrap' + (ses.mode === 'type' ? ' on' : '') + '">' +
      '<textarea class="typing-input" id="typed" rows="3" placeholder="영어로 입력해 보세요" spellcheck="false" autocomplete="off">' + esc(ses.typed) + '</textarea>' +
      '<div class="typing-tip">대소문자·마침표는 채점에 영향 없어요. 단어만 맞으면 돼요.</div>' +
      '</div>';

    if (ses.feedback) html += feedbackHTML(ses, item);
    html += '</div>'; /* train-body */

    /* 하단 버튼 */
    var canCheck = ses.mode === 'chip' ? ses.placed.length > 0 : ses.typed.trim().length > 0;
    if (!ses.feedback) {
      html += '<div class="train-actions">' +
        '<button class="btn icon" data-act="speakModels" title="모범 답안 듣기">🔊</button>' +
        '<button class="btn" data-act="check" ' + (canCheck ? '' : 'disabled') + '>확인</button>' +
        '</div>';
    } else {
      html += '<div class="train-actions">' +
        '<button class="btn ghost" data-act="retry">다시 해보기</button>' +
        '<button class="btn" data-act="next">' + (ses.i + 1 >= ses.items.length ? '완료' : '다음 문장 →') + '</button>' +
        '</div>';
    }
    html += '</div>';
    el.innerHTML = html;
    ses.bankShown = true;

    if (ses.mode === 'type') {
      var ta = $('#typed');
      if (ta && !ses.feedback) {
        ta.focus({ preventScroll: true });
      }
    }
  }

  function partnerHTML(p, ses) {
    if (p.role === 'listen') {
      return '<div class="partner"><div class="avatar">👂</div><div class="grow">' +
        '<div class="p-line">' + (ses.revealScript ? esc(p.en) : '상대 말을 듣고 받아쳐 보세요') + '</div>' +
        '<div class="p-ko">' + esc(p.ko || '') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px">' +
        '<button class="chip-mini" data-act="playPartner">▶ 상대 말 듣기</button>' +
        '<button class="chip-mini" data-act="revealScript">' + (ses.revealScript ? '가리기' : '스크립트 보기') + '</button>' +
        '</div></div></div>';
    }
    return '<div class="partner"><div class="avatar">🙂</div><div class="grow">' +
      '<div class="p-line">“' + esc(p.en) + '”</div>' +
      '<div class="p-ko">' + esc(p.ko || '') + '</div></div>' +
      '<button class="play-btn" data-act="playPartner">▶</button></div>';
  }

  function trayHTML(ses) {
    if (!ses.placed.length) return '<span class="placeholder">단어 칩을 눌러 문장을 만들어 보세요</span>';
    return ses.placed.map(function (id, idx) {
      var c = ses.chips.filter(function (x) { return x.id === id; })[0];
      if (!c) return '';
      return '<button class="chip" data-act="unplace" data-idx="' + idx + '">' + esc(c.w) + '</button>';
    }).join('');
  }
  function bankHTML(ses) {
    return ses.chips.map(function (c, idx) {
      return '<button class="chip' + (c.used ? ' used' : '') + '" data-act="place" data-id="' + c.id + '" ' +
        'style="' + (ses.bankShown ? 'animation:none;' : 'animation-delay:' + Math.min(idx * 22, 220) + 'ms') + '">' + esc(c.w) + '</button>';
    }).join('');
  }

  function selfNote(v) {
    if (v === 'o') return '⭕ 확실해 — 다음 복습은 더 뒤로 미뤄요 (박스 상승)';
    if (v === 't') return '🔺 애매해 — 내일 다시 만나고, 복습·몸풀기에 먼저 나와요';
    if (v === 'x') return '❌ 다시 — 내일 집중 복습하고 취약 패턴에 반영해요';
    return '탭 한 번이면 복습 일정에 바로 반영돼요';
  }
  function feedbackHTML(ses, item) {
    var f = ses.feedback;
    var q = item.q;
    var cls = f.exact ? 'perfect' : f.ok ? 'near' : 'retry';
    var ico = f.exact ? '🎯' : f.ok ? '👍' : '💪';
    var title = f.exact ? '완벽해요!' : f.ok ? '거의 다 왔어요!' : '한 번 더 해 볼까요?';
    var sub = f.exact ? '원어민이 그대로 쓰는 문장이에요' : f.ok ? '단어 하나만 다듬으면 딱이에요' : '모범 답안을 보고 다시 말해 봐요';
    var models = q.en || [];
    var saved = isSaved(q.id);
    var body = '<div class="feedback">' +
      '<div class="verdict ' + cls + '"><div class="v-ico">' + ico + '</div>' +
      '<div class="grow"><div class="v-title">' + title + '</div><div class="v-sub">' + sub + '</div></div>' +
      (f.exact ? '<div class="chip-mini" style="background:#fff;color:var(--blue)">+' + f.xp + ' XP</div>' : '') +
      '</div>';

    body += '<div class="fb-tools">' +
      '<button class="fb-save' + (saved ? ' on' : '') + '" data-act="toggleSave" data-qid="' + esc(q.id) + '">' +
      (saved ? '⭐ 저장됨' : '☆ 저장') + '</button>' +
      '<span class="tiny muted">' + (saved ? '홈 · 도감의 ⭐ 저장한 표현에 담겨 있어요' : '다시 보고 싶은 문장은 저장해 두세요') + '</span>' +
      '</div>';

    body += '<div class="score-line"><div class="bar"><i style="width:' + f.sim + '%;background:' +
      (f.ok ? 'var(--green)' : 'var(--yellow)') + '"></i></div><b>' + f.sim + '%</b></div>';

    body += '<div class="diff-row">' +
      (f.negFlip ? '<span class="diff-chip">⚠️ not(부정어)이 빠져 뜻이 반대예요</span>' : '') +
      '<span class="diff-chip ' + (f.patternHit ? 'ok' : '') + '">' + (f.patternHit ? '✅ 핵심 패턴 살렸어요' : '⚠️ 핵심 패턴이 빠졌어요') + '</span>' +
      (f.missing.length ? f.missing.map(function (w) { return '<span class="diff-chip">+ ' + esc(w) + '</span>'; }).join('') : '') +
      '</div>';

    /* 자기 평가 ⭕ 🔺 ❌ */
    body += '<div class="self-box">' +
      '<div class="self-head">이번 문장, 얼마나 확실했나요?</div>' +
      '<div class="self-opts">' +
      [['o', '⭕ 확실해'], ['t', '🔺 애매해'], ['x', '❌ 다시']].map(function (p) {
        return '<button class="self-opt ' + p[0] + (ses.self === p[0] ? ' on' : '') + '" ' +
          'data-act="selfAssess" data-v="' + p[0] + '">' + p[1] + '</button>';
      }).join('') +
      '</div>' +
      '<div class="self-note">' + esc(selfNote(ses.self)) + '</div>' +
      '</div>';

    body += '<div class="card" style="margin-top:12px;padding:4px 14px">' +
      models.map(function (m, i) {
        return '<div class="dict-line"><div class="row" style="gap:8px">' +
          '<div class="grow"><div class="model-top"><span class="model-tag' + (i ? ' alt' : '') + '">' +
          (i ? '다른 표현' : '모범 답안') + '</span></div>' +
          '<div class="model-en">' + esc(m) + '</div></div>' +
          '<button class="speak" data-act="speak" data-text="' + esc(m) + '">🔊</button></div></div>';
      }).join('') + '</div>';

    body += '<div class="tip-box"><b>뉘앙스 팁</b><br>' + esc(q.tip || '') + '</div>';
    body += '<div class="coach"><div class="c-ico">🐣</div><div class="c-text">' + esc(f.coach) + '</div></div>';

    if (f.ok && q.variant) {
      if (!ses.variantDone) {
        body += '<div class="variant"><div class="variant-head">⚡ 1초 변형 콤보 <span style="font-weight:700;color:#B98A2E">+5 XP</span></div>' +
          '<div class="variant-line">' + esc(q.variant.line).replace(/__/g, '<u>?</u>') + '</div>' +
          '<div class="variant-note">' + esc(q.variant.note || '단어 하나만 바꿔 말해 보세요') + '</div>' +
          '<div class="variant-opts">' + q.variant.options.map(function (o) {
            return '<button class="chip" data-act="variant" data-opt="' + esc(o) + '">' + esc(o) + '</button>';
          }).join('') + '</div></div>';
      } else {
        body += '<div class="variant done"><div class="variant-head">⚡ 1초 변형 완료</div>' +
          '<div class="variant-line">' + esc(ses.variantSentence || '') + '</div>' +
          '<div class="variant-note">한 단어만 바꿔도 새 문장이 돼요. 오늘 아이한테 써 보세요!</div></div>';
      }
    }
    body += '</div>';
    return body;
  }

  /* ── 세션 진행 ───────────────────────────────────────── */
  function currentItem() {
    var ses = view.session;
    return ses ? ses.items[ses.i] : null;
  }
  function refreshAnswerArea() {
    var ses = view.session;
    if (!ses) return;
    var tray = $('#tray'), bank = $('#bank');
    if (tray) {
      tray.innerHTML = trayHTML(ses);
      tray.classList.toggle('empty', !ses.placed.length);
    }
    if (bank) bank.innerHTML = bankHTML(ses);
    var btn = $('#train .train-actions .btn:not(.icon)');
    if (btn) {
      var can = ses.mode === 'chip' ? ses.placed.length > 0 : String(ses.typed || '').trim().length > 0;
      btn.disabled = !can;
    }
  }

  function currentAnswer() {
    var ses = view.session;
    if (!ses) return '';
    if (ses.mode === 'chip') {
      return ses.placed.map(function (id) {
        var c = ses.chips.filter(function (x) { return x.id === id; })[0];
        return c ? c.w : '';
      }).join(' ').trim();
    }
    return (ses.typed || '').trim();
  }

  function doCheck() {
    var ses = view.session;
    if (!ses || ses.feedback) return;
    var item = currentItem();
    var q = item.q;
    var answer = currentAnswer();
    if (!answer) { toast('먼저 문장을 만들어 보세요'); return; }

    var res = grade(answer, q);
    var prevXp = S.xp;
    var xp = res.exact ? (ses.hintUsed ? 6 : 10) : res.ok ? (ses.hintUsed ? 4 : 7) : 0;

    res.coach = coachLine(res, ses.hintUsed);
    res.xp = xp;
    res.answer = answer;
    ses.feedback = res;
    ses.lastAnswer = answer;

    /* 기록 */
    var qid = q.id;
    var today = dayKey();
    if (!S.daily[today]) S.daily[today] = { done: [], bonus: false };
    if (!S.daily[today].done) S.daily[today].done = [];
    if (S.daily[today].done.indexOf(qid) < 0) S.daily[today].done.push(qid);

    var p = S.progress[qid] || { correct: 0, wrong: 0, chip: 0, last: '' };
    if (res.ok) p.correct++; else p.wrong++;
    if (ses.mode === 'chip') p.chip++;
    p.last = today;
    S.progress[qid] = p;

    var attId = uid();
    ses.attId = attId;
    ses.self = null;
    ses.prevBox = (S.srs[qid] && S.srs[qid].box) || 0;
    S.attempts.push({
      id: attId, ts: nowISO(), day: today, q: qid, stage: q.stage, pat: q.pattern || '',
      mode: ses.mode, ok: res.ok, score: res.sim, ans: answer.slice(0, 160), hint: !!ses.hintUsed
    });
    S.attempts = S.attempts.slice(-3000);
    srsUpdate(qid, res.ok);

    if (res.ok) {
      S.xp += xp;
      ses.correctCount++;
      ses.correctStreak++;
      updateStreak();
    } else {
      ses.correctStreak = 0;
    }
    if (ses.correctStreak === 3) setTimeout(function () { celebrate('3연속 정답! 🔥'); }, 260);

    var newLv = levelInfo().lv, oldLv = 1 + Math.floor(prevXp / 120);
    if (newLv > oldLv) setTimeout(function () { celebrate('Lv.' + newLv + ' 달성! 🎉'); }, 420);
    else if (res.exact) confetti(12);

    save();
    renderTrain();
    var fb = $('.feedback');
    if (fb) setTimeout(function () { fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
  }

  /* 자기 평가 선택 — 재선택하면 복습 일정과 집계를 다시 계산 */
  function setSelf(v) {
    var ses = view.session;
    if (!ses || !ses.feedback || !ses.attId) return;
    if (ses.self === v) return;
    var qid = currentItem().q.id;
    var prev = ses.self;
    var p = S.progress[qid] || { correct: 0, wrong: 0, chip: 0, last: dayKey() };
    if (prev) p['s' + prev] = Math.max(0, (p['s' + prev] || 0) - 1);
    p['s' + v] = (p['s' + v] || 0) + 1;
    p.selfLast = v;
    p.last = p.last || dayKey();
    S.progress[qid] = p;
    ses.self = v;
    S.attempts.forEach(function (a) { if (a.id === ses.attId) a.self = v; });
    srsAssess(qid, v, ses.prevBox);
    save();
    var sc = $('#train') ? $('#train').scrollTop : 0;
    renderTrain();
    if ($('#train')) $('#train').scrollTop = sc;
    toast(v === 'o' ? '⭕ 확실 — 다음 복습은 더 뒤로' :
      v === 't' ? '🔺 애매 — 내일 다시 만나요' : '❌ 다시 — 내일 집중 복습');
  }

  function updateStreak() {
    var today = dayKey();
    var s = S.streak || { days: 0, last: '', best: 0 };
    if (s.last === today) return;
    var yesterday = shiftDay(today, -1);
    s.days = s.last === yesterday ? (s.days || 0) + 1 : 1;
    s.last = today;
    s.best = Math.max(s.best || 0, s.days);
    S.streak = s;
  }

  function nextItem() {
    var ses = view.session;
    if (!ses) return;
    if (ses.i + 1 >= ses.items.length) { finishSession(); return; }
    ses.i++;
    prepItem();
    renderTrain();
    window.scrollTo({ top: 0 });
    $('#train').scrollTop = 0;
  }

  function finishSession() {
    var ses = view.session;
    if (!ses) return;
    ses.done = true;
    var isBonus = ses.label.indexOf('보너스') >= 0;
    if (isBonus) {
      var t = dayKey();
      if (!S.daily[t]) S.daily[t] = { done: [], bonus: false };
      S.daily[t].bonus = true;
    }
    save();
    celebrate(ses.correctCount === ses.items.length ? '모두 정답! 🎉' : '오늘 훈련 완료! 👏');
    setTimeout(function () {
      view.session = null;
      var el = $('#train');
      if (el) el.hidden = true;
      renderAll();
      toast(ses.label + ' 완료 · ' + ses.correctCount + '/' + ses.items.length + ' 정답');
    }, 700);
  }

  /* ── 시트 동기화 ────────────────────────────────────── */
  function b64url(s) {
    return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64url(s) {
    try {
      var t = s.replace(/-/g, '+').replace(/_/g, '/');
      while (t.length % 4) t += '=';
      return decodeURIComponent(escape(atob(t)));
    } catch (e) { return ''; }
  }
  function jsonp(url, params) {
    return new Promise(function (resolve, reject) {
      var cb = 'pobiCb' + Date.now().toString(36);
      var qs = Object.keys(params || {}).map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
      }).join('&');
      var s = document.createElement('script');
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; cleanup(); reject(new Error('timeout')); } }, 12000);
      function cleanup() {
        clearTimeout(timer);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      window[cb] = function (data) { if (done) return; done = true; cleanup(); resolve(data); };
      s.onerror = function () { if (done) return; done = true; cleanup(); reject(new Error('network')); };
      s.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + (qs ? qs + '&' : '') + 'callback=' + cb;
      document.body.appendChild(s);
    });
  }

  function pullSheet(silent) {
    if (!sheetCfg.url) return Promise.resolve(false);
    return jsonp(sheetCfg.url, { action: 'load' }).then(function (res) {
      if (!res || res.ok === false) throw new Error((res && res.error) || 'load failed');
      var remote = res.state;
      if (typeof remote === 'string') { try { remote = JSON.parse(remote); } catch (e) { remote = null; } }
      if (remote && typeof remote === 'object') {
        if (stateWeight(remote) === 0 && stateWeight(S) > 0) {
          /* 원격이 비어 있음 — 로컬을 덮지 않음 */
        } else {
          var mySettings = S.settings;
          var myCreated = (S.meta && S.meta.created) || dayKey();
          S = mergeStates(remote, S, true);
          S.settings = mySettings;                       /* 기기 설정은 내 것 유지 */
          S.meta.created = myCreated;
        }
      }
      if (Array.isArray(res.customQuests) && res.customQuests.length) S.custom = res.customQuests;
      sheetCfg.status = 'on';
      sheetCfg.lastSync = new Date().toTimeString().slice(0, 5);
      saveLocalOnly();
      renderAll();
      if (!silent) toast('시트에서 불러왔어요');
      return true;
    }).catch(function (e) {
      sheetCfg.status = 'off';
      if (!silent) toast('불러오기 실패 — 주소를 확인해 주세요');
      console.warn('sheet load', e);
      return false;
    });
  }

  var syncTimer = null;
  function scheduleSync() {
    if (!sheetCfg.url) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { pushSheet(true); }, 1600);
  }
  function pushSheet(silent) {
    if (!sheetCfg.url) { if (!silent) toast('먼저 시트를 연결해 주세요'); return; }
    var sentAt = (S.meta && S.meta.updated) || nowISO();
    sheetCfg.pendingAt = sentAt;
    var payload = {
      action: 'save',
      state: S,
      customQuests: S.custom || [],
      client: 'pwa',
      version: APP_VERSION
    };
    sheetCfg.status = 'saving';
    if (view.tab === 'set') renderSettings();
    fetch(sheetCfg.url, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () {
      /* no-cors POST 는 성공·실패를 알려 주지 않으므로, 보낸 뒤 action=load 로 실제 반영을 확인합니다. */
      verifySheetSave(sentAt, silent);
    }).catch(function (e) {
      sheetCfg.status = 'local';
      saveLocalOnly();
      if (view.tab === 'set') renderSettings();
      if (!silent) toast('저장 실패 — 네트워크를 확인해 주세요');
      console.warn('sheet save', e);
    });
  }

  /** 시트에 보낸 상태가 반영됐는지 확인합니다.
   *  action=load로 받은 state.meta.updated 가 보낸 시각 이상이면 확인된 것으로 봅니다. */
  function verifySheetSave(sentAt, silent) {
    if (!sheetCfg.url) return;
    var tries = 0;
    function attempt() {
      jsonp(sheetCfg.url, { action: 'load' }).then(function (res) {
        var remote = res && res.state;
        if (typeof remote === 'string') { try { remote = JSON.parse(remote); } catch (e) { remote = null; } }
        var at = remote && remote.meta && remote.meta.updated;
        if (at && String(at) >= String(sentAt)) {
          sheetCfg.status = 'on';
          sheetCfg.lastSync = new Date().toTimeString().slice(0, 5);
          sheetCfg.saveAt = sheetCfg.lastSync;
          sheetCfg.pendingAt = '';
          saveLocalOnly();
          if (view.tab === 'set') renderSettings();
          if (!silent) toast('시트 저장 확인됨');
          return;
        }
        retry();
      }).catch(retry);
    }
    function retry() {
      tries++;
      if (tries >= 2) {
        sheetCfg.status = 'local';
        saveLocalOnly();
        if (view.tab === 'set') renderSettings();
        toast('기기에만 저장됨 — 시트 저장을 확인하지 못했어요');
        return;
      }
      setTimeout(attempt, tries ? 1500 : 800);
    }
    attempt();
  }

  function saveLocalOnly() {
    try { localStorage.setItem(LS_STATE, JSON.stringify(S)); } catch (e) {}
  }

  /* ── 내보내기 / 가져오기 ─────────────────────────────── */
  function exportJSON() {
    var data = JSON.stringify({ app: 'pobi-english', version: APP_VERSION, exportedAt: nowISO(), state: S }, null, 2);
    var blob = new Blob([data], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pobi-english-backup-' + dayKey() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    localStorage.setItem(LS_BACKUP, new Date().toLocaleString('ko-KR'));
    toast('백업 파일을 내려받았어요');
    renderSettings();
  }
  function importJSON(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var o = JSON.parse(String(reader.result));
        var st = o && o.state ? o.state : o;
        if (!st || typeof st !== 'object' || (!st.progress && !st.attempts)) throw new Error('형식');
        if (!confirm('백업을 가져올까요?\n지금 기록과 합쳐지고, 빈 값으로 덮어쓰지 않아요.')) return;
        S = mergeStates(S, st, true);
        save();
        renderAll();
        toast('백업을 합쳤어요');
      } catch (e) { alert('백업 파일을 읽지 못했어요. Pobi English에서 내보낸 JSON인지 확인해 주세요.'); }
    };
    reader.readAsText(file);
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(okMsg); } catch (e) { alert(text); }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }).catch(fallback);
    } else fallback();
  }

  /* ── 렌더 라우터 ─────────────────────────────────────── */
  function rerender() {
    var y = window.scrollY;
    if (view.session && !view.session.done) {
      var sc = $('#train') ? $('#train').scrollTop : 0;
      renderTrain();
      if ($('#train')) $('#train').scrollTop = sc;
      return;
    }
    if (view.tab === 'home') renderHome();
    else if (view.tab === 'dict') renderDict();
    else if (view.tab === 'stats') renderStats();
    else if (view.tab === 'set') renderSettings();
    updateHeader();
    window.scrollTo(0, y);
  }
  function renderAll() {
    $$('.screen').forEach(function (s) { s.hidden = true; });
    var scr = $('#scr-' + view.tab);
    if (scr) scr.hidden = false;
    $$('.tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === view.tab); });
    if (view.tab === 'home') renderHome();
    if (view.tab === 'dict') renderDict();
    if (view.tab === 'stats') renderStats();
    if (view.tab === 'set') renderSettings();
    updateHeader();
    window.scrollTo({ top: 0 });
  }
  function updateHeader() {
    var el = $('#hdr-streak');
    if (el) el.innerHTML = '<span class="hot">🔥</span>' + streakLabel();
  }

  /* ── 이벤트 ─────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.dataset.act;
    var ses = view.session;

    switch (act) {
      case 'tab':
        view.tab = t.dataset.tab;
        renderAll();
        break;
      case 'goDict':
        view.tab = 'dict'; renderAll();
        break;
      case 'start': {
        var q = questById(t.dataset.qid);
        if (q) startSession(buildItems(q), q.kind === 'roleplay' ? '보너스 롤플레이' : '훈련');
        break;
      }
      case 'startBonus': {
        var b = dailyPlan().bonus;
        if (b) startSession(buildItems(b), '보너스 롤플레이');
        break;
      }
      case 'toastLocked':
        toast('3콤보를 먼저 마치면 보너스가 열려요');
        break;
      case 'startReview': {
        var due = dueReviews(6);
        if (!due.length) { toast('오늘 복습할 문장이 없어요'); break; }
        var items = [];
        due.forEach(function (q) { items = items.concat(buildItems(q)); });
        startSession(items, '오늘 복습');
        break;
      }
      case 'closeTrain':
        view.session = null;
        $('#train').hidden = true;
        renderAll();
        break;
      case 'mode':
        if (!ses || ses.feedback) break;
        ses.mode = t.dataset.v;
        if (ses.mode === 'type' && ses.placed.length && !ses.typed) {
          ses.typed = ses.placed.map(function (id) {
            var c = ses.chips.filter(function (x) { return x.id === id; })[0];
            return c ? c.w : '';
          }).join(' ');
        }
        renderTrain();
        break;
      case 'place': {
        if (!ses || ses.feedback) break;
        var chip = ses.chips.filter(function (x) { return x.id === t.dataset.id; })[0];
        if (!chip || chip.used) break;
        chip.used = true;
        ses.placed.push(chip.id);
        refreshAnswerArea();
        break;
      }
      case 'unplace': {
        if (!ses || ses.feedback) break;
        var idx = Number(t.dataset.idx);
        var id = ses.placed.splice(idx, 1)[0];
        var c2 = ses.chips.filter(function (x) { return x.id === id; })[0];
        if (c2) c2.used = false;
        refreshAnswerArea();
        break;
      }
      case 'hint': {
        if (!ses || ses.feedback) break;
        if (!ses.hintUsed) {
          ses.hintUsed = true;
          renderTrain();
        }
        break;
      }
      case 'check':
        doCheck();
        break;
      case 'retry': {
        if (!ses) break;
        ses.feedback = null;
        ses.variantDone = false;
        renderTrain();
        toast('내가 쓴 문장을 고쳐서 다시 확인해 보세요');
        break;
      }
      case 'next':
        nextItem();
        break;
      case 'selfAssess':
        setSelf(t.dataset.v);
        break;
      case 'toggleSave':
        toggleSave(t.dataset.qid);
        break;
      case 'startSaved':
        startSaved(t.dataset.sid);
        break;
      case 'startSavedAll':
        startSaved(null);
        break;
      case 'goSaved':
        view.tab = 'dict';
        view.dictTab = 'saved';
        renderAll();
        break;
      case 'variant': {
        if (!ses) break;
        var opt = t.dataset.opt;
        var q3 = currentItem().q;
        ses.variantDone = true;
        ses.variantSentence = q3.variant.line.replace(/__/g, opt);
        S.xp += 5;
        S.attempts.push({ id: uid(), ts: nowISO(), day: dayKey(), q: q3.id, stage: q3.stage,
          pat: q3.pattern || '', mode: 'variant', ok: true, score: 100, ans: ses.variantSentence, hint: false });
        updateStreak();
        save();
        confetti(10);
        speak(ses.variantSentence);
        renderTrain();
        toast('변형 문장 완성 +5 XP');
        break;
      }
      case 'speak':
        speak(t.dataset.text);
        break;
      case 'speakModels': {
        if (!ses) break;
        var mm = currentItem().q.en || [];
        speak(mm[0]);
        break;
      }
      case 'playPartner': {
        if (!ses) break;
        var pt = currentItem().partner;
        if (pt) speak(pt.en);
        break;
      }
      case 'revealScript':
        if (ses) { ses.revealScript = !ses.revealScript; renderTrain(); }
        break;
      case 'accentQuick': {
        var order = ['en-US', 'en-AU', 'en-GB'];
        var i2 = order.indexOf(S.settings.accent);
        S.settings.accent = order[(i2 + 1) % order.length];
        save();
        if (ses) renderTrain();
        toast((VOICE[S.settings.accent]) + ' 억양으로 설정했어요');
        break;
      }
      case 'dictTab':
        view.dictTab = t.dataset.v;
        renderDict();
        break;
      case 'togglePat': {
        var item = t.closest('.dict-item');
        if (item) item.classList.toggle('open');
        break;
      }
      case 'openStage':
        view.dictTab = 'stages';
        view.tab = 'dict';
        renderAll();
        setTimeout(function () {
          var heads = $$('#scr-dict .stage-hero');
          var idx = Number(t.dataset.stage) - 1;
          if (heads[idx]) heads[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
        break;
      case 'copyReport':
        copyText(reportText(), '리포트를 복사했어요. 채팅에 붙여넣으세요');
        break;
      case 'connectSheet': {
        var input = $('#sheet-url');
        var url = (input && input.value || '').trim();
        if (!url) { toast('웹앱 주소를 넣어 주세요'); break; }
        if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(url) && !/^https:\/\//.test(url)) {
          toast('https:// 주소를 넣어 주세요'); break;
        }
        sheetCfg.url = url;
        try { localStorage.setItem(LS_SHEET, url); } catch (e) {}
        toast('연결 중…');
        pullSheet(false).then(function (ok) {
          if (ok) { pushSheet(true); renderSettings(); }
        });
        break;
      }
      case 'syncNow':
        if (!sheetCfg.url) { toast('먼저 시트를 연결해 주세요'); break; }
        pullSheet(false).then(function () { pushSheet(false); });
        break;
      case 'retrySheet':
        if (!sheetCfg.url) { toast('먼저 시트를 연결해 주세요'); break; }
        pushSheet(false);
        break;
      case 'copyLink':
        if (!sheetCfg.url) { toast('시트를 먼저 연결하면 링크가 만들어져요'); break; }
        copyText(location.origin + location.pathname + '#s=' + b64url(sheetCfg.url), '이 페이지 링크를 복사했어요');
        break;
      case 'export':
        exportJSON();
        break;
      case 'import': {
        var fi = $('#import-file');
        if (fi) fi.click();
        break;
      }
      case 'reset':
        if (confirm('학습 기록을 모두 지울까요?\n되돌릴 수 없어요. 먼저 JSON 백업을 권해요.')) {
          if (confirm('정말 초기화할까요? 시트에 저장된 기록은 그대로 남아요.')) {
            S = blankState();
            save();
            renderAll();
            toast('초기화했어요');
          }
        }
        break;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'typed' && view.session) {
      view.session.typed = e.target.value;
      var btn = $('.train-actions .btn:not(.icon):not(.ghost)');
      if (btn) btn.disabled = !e.target.value.trim();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'accent') {
      S.settings.accent = e.target.value;
      save(); toast('억양을 바꿨어요');
    }
    if (e.target.id === 'defmode') {
      S.settings.mode = e.target.value;
      save(); toast('기본 입력 방식을 바꿨어요');
    }
    if (e.target.id === 'import-file' && e.target.files && e.target.files[0]) {
      importJSON(e.target.files[0]);
      e.target.value = '';
    }
  });

  /* ── 시작 ────────────────────────────────────────────── */
  function boot() {
    loadLocal();

    /* #s= 링크 자동 연결 (버튼 없이 즉시) */
    var hash = location.hash || '';
    var m = hash.match(/[#&]s=([A-Za-z0-9\-_]+)/);
    if (m) {
      var url = fromB64url(m[1]);
      if (url) {
        sheetCfg.url = url;
        try { localStorage.setItem(LS_SHEET, url); } catch (e) {}
      }
    }

    renderAll();

    /* 새 기기·재방문 모두 자동 불러오기 */
    if (sheetCfg.url) {
      pullSheet(true).then(function (ok) {
        if (ok && !m) toast('시트에서 최신 기록을 불러왔어요');
      });
    }

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }

    /* 파일 선택 input (설정 화면 밖에 숨겨 둠) */
    var fi = document.createElement('input');
    fi.type = 'file';
    fi.accept = 'application/json,.json';
    fi.id = 'import-file';
    fi.style.display = 'none';
    document.body.appendChild(fi);
  }

  window.PEApp = { report: reportText, state: function () { return S; }, grade: grade };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
