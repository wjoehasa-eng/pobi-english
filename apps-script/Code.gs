/**
 * 포비 잉글리시 (Pobi English) — 구글 시트 백엔드 (Google Apps Script)
 * ──────────────────────────────────────────────────────────────
 * 학습 기록(전체 JSON)은 State 시트에, 문장별 시도 로그는 Attempts 시트에,
 * 영역·패턴 요약은 Stats 시트에 저장합니다. AI(피클)가 이 시트를 읽어
 * 약점을 분석하고 customQuests 를 공급하면 앱이 자동으로 불러갑니다.
 *
 * [설치 순서]
 * 1. 구글 드라이브에 새 스프레드시트를 만들고 이름을 정합니다(예: 포비 잉글리시 학습기록).
 *    주소의 /d/<ID>/ 부분이 SPREADSHEET_ID 입니다.
 * 2. 아래 SPREADSHEET_ID 에 그 값을 넣습니다.
 * 3. 확장 프로그램 → Apps Script 에 이 파일 전체를 붙여넣고 저장합니다.
 * 4. 오른쪽 위 [배포] → [새 배포] → 유형 '웹 앱'
 *      - 설명: 포비 잉글리시
 *      - 다음 사용자로 실행: 나
 *      - 액세스 권한: 모든 사용자
 *    → 배포 후 나오는 웹 앱 URL(…/exec)을 앱의 설정 → 구글 시트 자동 동기화에 붙여넣습니다.
 * 5. 처음 한 번은 앱에서 [연결]을 누르면 시트 3개가 자동으로 만들어집니다.
 *
 * [보안]
 * - 이 스크립트는 지정한 비공개 스프레드시트에만 접근합니다.
 * - 웹 앱 주소는 열쇠와 같습니다. 공개 저장소·SNS·채팅방에 올리지 마세요.
 * - 시트에는 학습 문장과 내가 쓴 답만 저장됩니다. 이름·연락처·위치 정보는 저장하지 않습니다.
 */

/* ── 설정 ─────────────────────────────────────────────── */
var SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
var SH_STATE = 'State';
var SH_ATT = 'Attempts';
var SH_STATS = 'Stats';
var SH_BACKUP = 'Backup';
var TZ = 'Asia/Seoul';

var H_STATE = ['key', 'value', 'updatedAt'];
var H_ATT = ['id', 'ts', 'day', 'questId', 'stage', 'pattern', 'mode', 'correct', 'score', 'answer', 'hint'];
var H_STATS = ['구분', '이름', '시도', '정답', '정답률', '비고'];

/* ── 진입점 ───────────────────────────────────────────── */
function doGet(e) {
  var p = (e && e.parameter) || {};
  /* JSONP: 브라우저 앱은 <script> 태그로 load/stats 를 부르고 callback= 을 붙입니다.
     null 로 넘기면 래퍼 없이 JSON 이 와서 앱이 "불러오기 실패"로 떨어집니다. */
  return handle_(p, p.callback);
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  var body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: '요청 본문(JSON)을 읽지 못했습니다.' }, p.callback);
  }
  for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k) && !(k in body)) body[k] = p[k];
  return handle_(body, p.callback);
}

function handle_(req, callback) {
  var action = String((req && req.action) || 'ping');
  try {
    if (action === 'ping') return json_(ping_(), callback);
    if (action === 'load') return json_(load_(), callback);
    if (action === 'save') return json_(save_(req), callback);
    if (action === 'stats') return json_({ ok: true, stats: readStats_() }, callback);
    return json_({ ok: false, error: '알 수 없는 action: ' + action }, callback);
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) }, callback);
  }
}

/* ── 응답 ─────────────────────────────────────────────── */
function json_(obj, callback) {
  var text = JSON.stringify(obj);
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + text + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}

function ping_() {
  return { ok: true, app: 'pobi-english', version: 1, time: nowStr_(), spreadsheet: !!ss_() };
}

/* ── 시트 준비 ────────────────────────────────────────── */
function ss_() {
  try { return SpreadsheetApp.openById(SPREADSHEET_ID); } catch (e) { return null; }
}

function sheet_(name, headers) {
  var ss = ss_();
  if (!ss) throw new Error('SPREADSHEET_ID 를 확인해 주세요.');
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#E8F1FF');
    sh.setFrozenRows(1);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
  }
  return sh;
}

/* ── State 읽기/쓰기 ──────────────────────────────────── */
function readState_() {
  var sh = sheet_(SH_STATE, H_STATE);
  var last = sh.getLastRow();
  if (last < 2) return { state: null, customQuests: [], updatedAt: '' };
  var values = sh.getRange(2, 1, last - 1, 3).getValues();
  var out = { state: null, customQuests: [], updatedAt: '' };
  values.forEach(function (row) {
    var key = String(row[0] || '');
    var val = row[1];
    if (key === 'state') {
      try { out.state = typeof val === 'string' ? JSON.parse(val) : val; } catch (e) { out.state = null; }
    }
    if (key === 'customQuests') {
      try { out.customQuests = typeof val === 'string' ? JSON.parse(val) : (val || []); } catch (e) { out.customQuests = []; }
    }
    if (key === 'updatedAt') out.updatedAt = String(val || '');
  });
  if (!out.customQuests.length && out.state && out.state.custom) out.customQuests = out.state.custom;
  return out;
}

function writeState_(state, customQuests) {
  var sh = sheet_(SH_STATE, H_STATE);
  var now = nowStr_();
  setKey_(sh, 'state', JSON.stringify(state), now);
  setKey_(sh, 'customQuests', JSON.stringify(customQuests || []), now);
  setKey_(sh, 'updatedAt', now, now);
  setKey_(sh, 'version', '1', now);
}

function setKey_(sh, key, value, now) {
  var last = sh.getLastRow();
  var row = 0;
  if (last >= 2) {
    var keys = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i][0]) === key) { row = i + 2; break; }
    }
  }
  if (row) {
    sh.getRange(row, 2, 1, 2).setValues([[value, now]]);
  } else {
    sh.appendRow([key, value, now]);
  }
}

/* 무게: 빈 상태로 기존 기록을 덮어쓰는 사고를 막는 기준 */
function weight_(st) {
  if (!st || typeof st !== 'object') return 0;
  var p = st.progress ? Object.keys(st.progress).length : 0;
  var a = st.attempts && st.attempts.length ? st.attempts.length : 0;
  var c = st.custom && st.custom.length ? st.custom.length : 0;
  var v = st.saved ? Object.keys(st.saved).length : 0;
  return a + p * 3 + c * 5 + v * 2 + (st.xp ? 1 : 0);
}

function load_() {
  var s = readState_();
  return {
    ok: true,
    app: 'pobi-english',
    updatedAt: s.updatedAt,
    state: s.state,
    customQuests: s.customQuests,
    stats: readStats_().slice(0, 8)
  };
}

function save_(req) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var incoming = req.state;
    if (typeof incoming === 'string') {
      try { incoming = JSON.parse(incoming); } catch (e) { incoming = null; }
    }
    if (!incoming || typeof incoming !== 'object') {
      return { ok: false, error: 'state 가 없습니다.' };
    }

    var prev = readState_();

    /* 안전장치 1: 빈 상태가 기존 기록을 지우지 못하게 */
    if (weight_(prev.state) > 0 && weight_(incoming) === 0 && req.force !== true) {
      return { ok: false, error: '빈 상태로 덮어쓰기를 차단했습니다.' };
    }

    /* 안전장치 2: customQuests 가 비어 오면 기존 목록 유지 */
    var incomingCustom = req.customQuests || incoming.custom || [];
    if ((!incomingCustom || !incomingCustom.length) && prev.customQuests.length) {
      incomingCustom = prev.customQuests;
    }
    incoming.custom = incomingCustom;

    /* 백업 (하루 1회, 최근 15개 유지) */
    backup_(incoming);

    writeState_(incoming, incomingCustom);
    appendAttempts_(incoming.attempts || []);
    rebuildStats_();

    return {
      ok: true,
      savedAt: nowStr_(),
      attempts: (incoming.attempts || []).length,
      customQuests: incomingCustom.length,
      weight: weight_(incoming)
    };
  } finally {
    lock.releaseLock();
  }
}

/* ── Attempts ─────────────────────────────────────────── */
function appendAttempts_(attempts) {
  var sh = sheet_(SH_ATT, H_ATT);
  if (!attempts.length) return;
  var last = sh.getLastRow();
  var existing = {};
  if (last >= 2) {
    var ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) existing[String(ids[i][0])] = 1;
  }
  var rows = [];
  attempts.forEach(function (a) {
    if (!a || !a.id || existing[a.id]) return;
    existing[a.id] = 1;
    rows.push([
      a.id, a.ts || '', a.day || (a.ts ? String(a.ts).slice(0, 10) : ''),
      a.q || '', a.stage || '', a.pat || '', a.mode || '',
      a.ok ? 1 : 0, a.score == null ? '' : a.score, a.ans || '', a.hint ? 1 : 0
    ]);
  });
  if (rows.length) {
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, H_ATT.length).setValues(rows);
  }
}

/* ── Stats ────────────────────────────────────────────── */
function rebuildStats_() {
  var att = sheet_(SH_ATT, H_ATT);
  var last = att.getLastRow();
  var sh = sheet_(SH_STATS, H_STATS);
  if (last < 2) { return; }
  var rows = att.getRange(2, 1, last - 1, H_ATT.length).getValues();

  var byStage = {}, byPat = {}, total = 0, correct = 0;
  rows.forEach(function (r) {
    var stage = r[4], pat = r[5], ok = Number(r[7]) === 1;
    total++; if (ok) correct++;
    if (stage !== '' && stage != null) {
      var s = byStage[stage] || (byStage[stage] = { n: 0, ok: 0 });
      s.n++; if (ok) s.ok++;
    }
    if (pat) {
      var p = byPat[pat] || (byPat[pat] = { n: 0, ok: 0 });
      p.n++; if (ok) p.ok++;
    }
  });

  var out = [['전체', '모든 문장', total, correct, total ? Math.round(correct / total * 100) : 0, '']];
  Object.keys(byStage).sort().forEach(function (k) {
    var s = byStage[k];
    out.push(['단계', 'Stage ' + k, s.n, s.ok, Math.round(s.ok / s.n * 100), '']);
  });
  Object.keys(byPat).sort(function (a, b) { return byPat[a].ok / byPat[a].n - byPat[b].ok / byPat[b].n; })
    .forEach(function (k) {
      var p = byPat[k];
      out.push(['패턴', k, p.n, p.ok, Math.round(p.ok / p.n * 100), '']);
    });

  sh.clear();
  sh.getRange(1, 1, 1, H_STATS.length).setValues([H_STATS]).setFontWeight('bold').setBackground('#E8F1FF');
  sh.getRange(2, 1, out.length, H_STATS.length).setValues(out);
  sh.setFrozenRows(1);
}

function readStats_() {
  try {
    var sh = ss_() && ss_().getSheetByName(SH_STATS);
    if (!sh) return [];
    var last = sh.getLastRow();
    if (last < 2) return [];
    var vals = sh.getRange(2, 1, last - 1, H_STATS.length).getValues();
    return vals.map(function (r) {
      return { group: r[0], name: r[1], n: r[2], ok: r[3], pct: r[4] };
    });
  } catch (e) { return []; }
}

/* ── 백업 ─────────────────────────────────────────────── */
function backup_(state) {
  try {
    var sh = sheet_(SH_BACKUP, ['시각', 'JSON', '문장수', '커스텀수']);
    var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    var last = sh.getLastRow();
    if (last >= 2) {
      var lastRow = sh.getRange(last, 1, 1, 1).getValue();
      if (String(lastRow).indexOf(today) === 0) {
        /* 오늘 백업이 이미 있으면 최신으로 갱신 */
        sh.getRange(last, 2, 1, 3).setValues([[JSON.stringify(state), (state.attempts || []).length, (state.custom || []).length]]);
        return;
      }
    }
    sh.appendRow([nowStr_(), JSON.stringify(state), (state.attempts || []).length, (state.custom || []).length]);
    var rows = sh.getLastRow();
    if (rows > 16) sh.deleteRows(2, rows - 16);
  } catch (e) {
    /* 백업 실패가 저장을 막지 않게 */
  }
}

/* ── 유틸 ─────────────────────────────────────────────── */
function nowStr_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');
}

/* ── 시트 초기화 도우미 (편집기에서 수동 실행) ─────────── */
function setup() {
  sheet_(SH_STATE, H_STATE);
  sheet_(SH_ATT, H_ATT);
  sheet_(SH_STATS, H_STATS);
  sheet_(SH_BACKUP, ['시각', 'JSON', '문장수', '커스텀수']);
  Logger.log('시트 준비 완료: ' + nowStr_());
}

/* ── AI가 customQuests를 넣을 때 쓰는 도우미 ───────────
 * 편집기에서 setCustomQuests([...]) 처럼 실행하거나,
 * 시트의 State 탭 customQuests 셀에 JSON 배열을 직접 붙여넣어도 됩니다.
 * 형식: { id, stage(1~6), ko, en:[모범답안1, 모범답안2], pattern, tip, extra:[] } */
function setCustomQuests(list) {
  var cur = readState_();
  var st = cur.state || { v: 1, xp: 0, progress: {}, attempts: [], srs: {}, daily: {}, custom: [] };
  st.custom = list || [];
  writeState_(st, st.custom);
  return { ok: true, count: st.custom.length };
}
