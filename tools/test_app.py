"""포비 잉글리시 — 로컬 서버 + Playwright 자체 점검 (모바일 390 / 데스크톱 1280)"""
import base64
import json
import urllib.request
import re
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8799
BASE = f"http://127.0.0.1:{PORT}/index.html"

handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
srv = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()

results = []


def check(name, cond, extra=""):
    results.append((bool(cond), name, extra))
    print(("PASS " if cond else "FAIL ") + name + ((" — " + str(extra)) if extra and not cond else ""))


def answer_text(pg):
    """훈련 화면에 뜬 한국어 문장에 해당하는 모범 답안"""
    return pg.evaluate("""() => {
        const t = document.querySelector('.prompt-ko');
        if (!t) return null;
        const q = window.PEData.QUESTS.find(q => q.ko === t.textContent);
        if (q) return q.en[0];
        // 롤플레이/맞춤 문장
        for (const r of window.PEData.QUESTS.filter(x => x.kind === 'roleplay')) {
            for (const turn of r.turns) if (turn.ko === t.textContent) return turn.en[0];
        }
        const st = JSON.parse(localStorage.getItem('pobi-english-state-v1') || '{}');
        const c = (st.custom || []).find(x => x.ko === t.textContent);
        return c ? c.en[0] : null;
    }""")


def words_of(text):
    return [w.strip(".,!?;:") for w in text.split() if w.strip(".,!?;:")]


def build_by_chips(pg, text):
    for w in words_of(text):
        bank = pg.locator("#bank .chip")
        clicked = False
        for i in range(bank.count()):
            c = bank.nth(i)
            if c.inner_text().strip().lower() == w.lower() and "used" not in (c.get_attribute("class") or ""):
                c.click()
                pg.wait_for_timeout(45)
                clicked = True
                break
        if not clicked:
            return False
    return True


def full_shot(pg, path):
    """하단 탭바가 full-page 캡처 중간에 겹치지 않게 잠시 숨긴다"""
    pg.evaluate("() => { const t=document.querySelector('.tabbar'); if (t) t.style.visibility='hidden'; }")
    pg.screenshot(path=path, full_page=True)
    pg.evaluate("() => { const t=document.querySelector('.tabbar'); if (t) t.style.visibility=''; }")


def scroll_train_bottom(pg):
    pg.evaluate("() => { const t = document.querySelector('#train'); if (t) t.scrollTop = t.scrollHeight; }")
    pg.wait_for_timeout(250)


def run_mobile(browser, errors):
    pg = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                          is_mobile=True, has_touch=True, locale="ko-KR")
    pg.on("console", lambda m: errors.append(("console", m.text)) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(("pageerror", str(e))))
    pg.goto(BASE)
    pg.wait_for_timeout(700)

    check("홈이 그려진다", pg.locator(".hero-title").count() == 1)
    check("3콤보 카드 3개", pg.locator(".quest-card").count() == 3, pg.locator(".quest-card").count())
    check("보너스 카드", pg.locator(".bonus-card").count() == 1)
    check("로드맵 6단계", pg.locator(".rm-item").count() == 6)
    check("씬 SVG 애니메이션", pg.locator("#scr-home svg.scene-svg").count() >= 4)
    check("탭 4개", pg.locator(".tab").count() == 4)

    # ── 부정어 누락 채점 (의미 반전) ─────────────────
    check("부정어 빠지면 오답 처리", pg.evaluate("""() => window.PEApp.grade('Run in the hallway youll trip',
        {en: ["Don't run in the hallway — you'll trip."], pattern: 'dont'}).ok""") is False)
    check("다른 모범 답안이 있으면 정답", pg.evaluate("""() => window.PEApp.grade('Walking feet inside please',
        {en: ["Don't run in the hallway — you'll trip.", 'Walking feet inside, please.'], pattern: 'dont'}).ok""") is True)
    check("부정어를 넣으면 오답 처리", pg.evaluate("""() => window.PEApp.grade("Don't put your shoes on we are leaving now",
        {en: ["Put your shoes on. We're leaving now."], pattern: 'put'}).ok""") is False)
    check("부정어 표시(negFlip)", pg.evaluate("""() => window.PEApp.grade('I go there',
        {en: ['I never go there.'], pattern: 'go_come'}).negFlip""") is True)

    pg.screenshot(path=os.path.join(ROOT, "_shot_home_start.png"))

    # ── 1번 문장: 칩 조립 ─────────────────────────────
    pg.locator(".quest-card").first.click()
    pg.wait_for_timeout(450)
    check("훈련 화면 열림", pg.locator("#train .prompt-ko").count() == 1)
    check("씬 박스 애니메이션", pg.locator(".scene-box svg.scene-svg").count() == 1)
    pg.screenshot(path=os.path.join(ROOT, "_shot_train_mobile.png"))

    a1 = answer_text(pg)
    check("모범 답안 확보", bool(a1), a1)
    ok = build_by_chips(pg, a1)
    check("칩으로 문장 조립", ok and pg.locator("#tray .chip").count() > 0,
          pg.locator("#tray .chip").count())
    check("확인 버튼 활성", pg.locator(".train-actions .btn:not(.icon)").first.is_enabled())

    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(650)
    check("즉시 피드백", pg.locator(".feedback").count() == 1)
    check("모범 답안 2종", pg.locator(".model-en").count() == 2, pg.locator(".model-en").count())
    check("뉘앙스 팁", pg.locator(".tip-box").count() == 1)
    check("코치 한 줄", pg.locator(".coach").count() == 1)
    check("XP 지급", pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).xp") > 0)
    check("SRS 1일 뒤 예약", pg.evaluate("""() => {
        const s = JSON.parse(localStorage.getItem('pobi-english-state-v1')).srs;
        const ids = Object.keys(s);
        return ids.length > 0 && s[ids[0]].due > new Date().toISOString().slice(0,10);
    }"""))

    # ── ⭐ 저장 + ⭕/🔺/❌ 자기 평가 ──────────────────
    def today_plus(n):
        return pg.evaluate("(n) => { const d = new Date(); d.setDate(d.getDate() + n);"
                           " const p = (x) => String(x).padStart(2, '0');"
                           " return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }", n)

    def last_qid():
        return pg.evaluate("() => window.PEApp.state().attempts.slice(-1)[0].q")

    def srs_of(qid):
        return pg.evaluate("(id) => window.PEApp.state().srs[id] || null", qid)

    check("피드백에 ⭐ 저장 버튼", pg.locator(".fb-save").count() == 1)
    check("자기 평가 3버튼", pg.locator(".self-opt").count() == 3)
    qid1 = last_qid()
    pg.locator(".fb-save").click()
    pg.wait_for_timeout(320)
    check("⭐ 저장 → 저장됨 토글", "저장됨" in pg.locator(".fb-save").inner_text(),
          pg.locator(".fb-save").inner_text())
    check("S.saved에 저장됨", pg.evaluate("(id) => !!window.PEApp.state().saved[id]", qid1))

    # 🔺 애매 — box 안 올리고 내일 다시
    pg.locator(".self-opt.t").click()
    pg.wait_for_timeout(360)
    s_t = srs_of(qid1)
    check("🔺 선택 표시", "on" in (pg.locator(".self-opt.t").get_attribute("class") or ""))
    check("🔺 → due 내일", s_t and s_t["due"] == today_plus(1), s_t)
    check("🔺 → box 안 올림", s_t and s_t["box"] == 0, s_t)
    check("🔺 → progress·attempt 기록", pg.evaluate("""(id) => {
        const s = window.PEApp.state();
        const p = s.progress[id] || {};
        const a = s.attempts.filter(x => x.q === id).slice(-1)[0];
        return p.st === 1 && a.self === 't';
    }""", qid1))

    # ❌ 다시 — 바꿔 선택해도 집계가 겹치지 않음
    pg.locator(".self-opt.x").click()
    pg.wait_for_timeout(360)
    check("❌로 바꾸면 집계 이동", pg.evaluate("""(id) => {
        const s = window.PEApp.state();
        const p = s.progress[id] || {};
        const a = s.attempts.filter(x => x.q === id).slice(-1)[0];
        return p.st === 0 && p.sx === 1 && a.self === 'x';
    }""", qid1))

    # ⭕ 확실 — box 상승 + 간격 늘어남
    pg.locator(".self-opt.o").click()
    pg.wait_for_timeout(360)
    s_o = srs_of(qid1)
    check("⭕ → box 상승", s_o and s_o["box"] == 1, s_o)
    check("⭕ → due 3일 뒤", s_o and s_o["due"] == today_plus(3), s_o)
    check("⭕ 집계", pg.evaluate("""(id) => {
        const p = window.PEApp.state().progress[id] || {};
        return p.so === 1 && p.sx === 0 && p.selfLast === 'o';
    }""", qid1))
    pg.evaluate("() => { const t=document.querySelector('#train'); const f=document.querySelector('.feedback'); t.scrollTop = f.offsetTop - 70; }")
    pg.wait_for_timeout(250)
    pg.screenshot(path=os.path.join(ROOT, "_shot_feedback_mobile.png"))
    check("1초 변형 콤보", pg.locator(".variant-opts .chip").count() >= 3)
    scroll_train_bottom(pg)
    pg.locator(".variant-opts .chip").first.click()
    pg.wait_for_timeout(500)
    check("변형 문장 완성", pg.locator(".variant.done").count() == 1)
    check("변형 +5XP", pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).xp") >= 15)

    # 다음 → 완료
    pg.locator(".train-actions .btn:not(.icon)").last.click()
    pg.wait_for_timeout(1400)
    check("세션 종료 후 홈", pg.evaluate("document.querySelector('#train').hidden") is True)
    check("홈 ⭐ 저장한 표현 카드", pg.locator(".saved-card").count() == 1)
    check("홈에 저장 문장", pg.locator(".saved-row").count() >= 1, pg.locator(".saved-row").count())
    check("저장 문장 발음 버튼", pg.locator(".saved-row .speak").count() >= 1)
    check("저장 표현 일괄 복습 버튼", pg.locator("[data-act='startSavedAll']").count() >= 1)

    # ── 2번: 타이핑 모드 + 오답 + 힌트 ────────────────
    pg.locator(".quest-card").nth(1).click()
    pg.wait_for_timeout(400)
    pg.locator("[data-act='mode'][data-v='type']").click()
    pg.wait_for_timeout(250)
    check("타이핑 모드 전환", pg.locator("#typed").is_visible())
    pg.locator("#typed").fill("This is a wrong sentence")
    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(550)
    check("오답 피드백", pg.locator(".verdict.retry").count() == 1)
    check("빠진 단어 안내", pg.locator(".diff-chip").count() > 0)
    pg.locator("[data-act='retry']").click()
    pg.wait_for_timeout(300)
    check("다시 시도 초기화", pg.locator(".feedback").count() == 0)

    pg.locator("[data-act='hint']").click()
    pg.wait_for_timeout(200)
    a2 = answer_text(pg)
    pg.locator("#typed").fill(a2)
    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(550)
    check("정답 인정(타이핑)", pg.locator(".verdict.perfect, .verdict.near").count() == 1)
    pg.locator(".self-opt.t").click()
    pg.wait_for_timeout(360)
    check("맞혔지만 🔺 기록", pg.evaluate("""() => {
        const s = window.PEApp.state();
        const a = s.attempts.slice(-1)[0];
        return a.self === 't' && a.ok === true && (s.progress[a.q] || {}).st === 1;
    }"""))
    pg.locator(".train-actions .btn:not(.icon)").last.click()
    pg.wait_for_timeout(1300)

    # ── 3번: 리스닝 문항 ────────────────────────────
    pg.evaluate("""() => {
        const b = document.createElement('button');
        b.dataset.act = 'start'; b.dataset.qid = 's2-01';
        document.body.appendChild(b); b.click(); b.remove();
    }""")
    pg.wait_for_timeout(450)
    check("리스닝 파트너", pg.locator(".partner").count() == 1)
    check("상대 대사 숨김", "상대 말을 듣고" in pg.locator(".partner .p-line").inner_text())
    pg.locator("[data-act='revealScript']").click()
    pg.wait_for_timeout(200)
    check("스크립트 보기", "can I get this" in pg.locator(".partner .p-line").inner_text())
    a3 = answer_text(pg)
    pg.locator("#bank .chip").first.click()
    pg.wait_for_timeout(150)
    scroll_train_bottom(pg)
    pg.screenshot(path=os.path.join(ROOT, "_shot_listen_mobile.png"))
    pg.locator("[data-act='closeTrain']").click()
    pg.wait_for_timeout(300)

    # ── 4번: 롤플레이 2턴 ───────────────────────────
    pg.evaluate("""() => {
        const b = document.createElement('button');
        b.dataset.act = 'start'; b.dataset.qid = 's6-01';
        document.body.appendChild(b); b.click(); b.remove();
    }""")
    pg.wait_for_timeout(450)
    check("롤플레이 상대 대사", pg.locator(".partner .p-line").count() == 1)
    check("2턴 표시", "1/2" in pg.locator(".scene-label").inner_text())
    a4 = answer_text(pg)
    ok4 = build_by_chips(pg, a4)
    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(600)
    check("롤플레이 1턴 채점", pg.locator(".feedback").count() == 1)
    scroll_train_bottom(pg)
    pg.screenshot(path=os.path.join(ROOT, "_shot_roleplay_mobile.png"))
    pg.locator(".train-actions .btn:not(.icon)").last.click()
    pg.wait_for_timeout(500)
    check("2턴으로 이어짐", "2/2" in pg.locator(".scene-label").inner_text())
    pg.locator("[data-act='closeTrain']").click()
    pg.wait_for_timeout(300)

    # ── 도감 ────────────────────────────────────────
    pg.locator(".tab[data-tab='dict']").click()
    pg.wait_for_timeout(450)
    check("도감 6단계", pg.locator(".stage-hero").count() == 6)
    check("도감 문항 60+", pg.locator("#scr-dict .set-row").count() >= 60,
          pg.locator("#scr-dict .set-row").count())
    check("도감 저장 별 버튼", pg.locator(".set-star").count() >= 50, pg.locator(".set-star").count())
    saved_before = pg.evaluate("() => Object.keys(window.PEApp.state().saved).length")
    pg.locator(".set-star").nth(2).click()
    pg.wait_for_timeout(360)
    check("도감에서 ⭐ 저장",
          pg.evaluate("() => Object.keys(window.PEApp.state().saved).length") == saved_before + 1)
    check("저장 별 켜짐 표시", pg.locator(".set-star.on").count() >= 1)
    pg.locator("[data-act='dictTab'][data-v='saved']").click()
    pg.wait_for_timeout(360)
    check("⭐ 저장 탭 목록", pg.locator("#scr-dict .saved-row").count() == saved_before + 1,
          pg.locator("#scr-dict .saved-row").count())
    pg.screenshot(path=os.path.join(ROOT, "_shot_saved_mobile.png"))
    pg.locator("#scr-dict [data-act='startSavedAll']").click()
    pg.wait_for_timeout(500)
    check("저장 표현 복습 시작", pg.locator("#train .prompt-ko").count() == 1)
    pg.locator("[data-act='closeTrain']").click()
    pg.wait_for_timeout(320)
    pg.locator("[data-act='dictTab'][data-v='stages']").click()
    pg.wait_for_timeout(300)
    pg.locator("[data-act='dictTab'][data-v='patterns']").click()
    pg.wait_for_timeout(300)
    check("패턴 도감 28개", pg.locator(".dict-item").count() == 28, pg.locator(".dict-item").count())
    pg.locator(".dict-head").first.click()
    pg.wait_for_timeout(250)
    check("패턴 펼침", pg.locator(".dict-item.open").count() == 1)
    check("패턴 예문", pg.locator(".dict-item.open .dict-line").count() >= 2)
    full_shot(pg, os.path.join(ROOT, "_shot_dict_mobile.png"))

    # ── 통계 ────────────────────────────────────────
    pg.locator(".tab[data-tab='stats']").click()
    pg.wait_for_timeout(450)
    check("통계 요약", pg.locator("#scr-stats .big-num").count() == 1)
    check("단계별 바 6개", pg.locator(".stage-row").count() == 6)
    check("14일 히트맵", pg.locator(".heat i").count() == 14)
    check("취약 패턴 리스트", pg.locator(".weak-item").count() >= 1)
    check("자기 평가 통계 카드", pg.locator(".self-kpi .kpi").count() == 3)
    check("⭕·🔺·❌ 집계 합", pg.evaluate("""() => {
        const s = window.PEApp.state();
        const n = s.attempts.filter(a => a.self).length;
        const shown = [...document.querySelectorAll('.self-kpi .kpi b')].reduce((a, b) => a + Number(b.textContent), 0);
        return n >= 2 && shown === n;
    }"""))
    check("맞혔지만 다시 볼 문장", pg.locator(".flag-item").count() >= 1)
    rep = pg.locator("#report-box").inner_text()
    check("AI 리포트", "Pobi English 학습 리포트" in rep and "취약 패턴 TOP5" in rep)
    check("리포트 자기 평가", "자기 평가" in rep and "맞혔지만" in rep)
    check("리포트 저장한 표현", "저장한 표현" in rep)
    check("리포트에 오답 포함", "내 답:" in rep)
    full_shot(pg, os.path.join(ROOT, "_shot_stats_mobile.png"))

    # ── 설정 ────────────────────────────────────────
    pg.locator(".tab[data-tab='set']").click()
    pg.wait_for_timeout(400)
    check("설정 화면", pg.locator("#sheet-url").count() == 1)
    check("억양 3종", pg.locator("#accent option").count() == 3)
    pg.locator("#accent").select_option("en-AU")
    pg.wait_for_timeout(250)
    check("억양 저장", "en-AU" in pg.evaluate("localStorage.getItem('pobi-english-state-v1')"))
    pg.locator("#accent").select_option("en-US")
    pg.wait_for_timeout(150)

    with pg.expect_download() as dl:
        pg.locator("[data-act='export']").click()
    d = dl.value
    check("JSON 내보내기", d.suggested_filename.startswith("pobi-english-backup-"), d.suggested_filename)

    # 빈 시트가 로컬을 지우지 않는지 (덮어쓰기 방지)
    def empty_route(route, request):
        m = re.search(r"[?&]callback=([^&]+)", request.url)
        cb = m.group(1) if m else "cb"
        route.fulfill(status=200, content_type="application/javascript",
                      body=cb + "(" + json.dumps({"ok": True, "state": {}, "customQuests": []}) + ");")

    pg.route("https://script.google.com/**", empty_route)
    pg.locator("#sheet-url").fill("https://script.google.com/macros/s/AKfyEMPTY/exec")
    pg.locator("[data-act='connectSheet']").click()
    pg.wait_for_timeout(1200)
    check("빈 원격이 로컬을 덮지 않음",
          pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).attempts.length") >= 2)

    # 백업 가져오기 (합치기)
    before_att = pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).attempts.length")
    pg.on("dialog", lambda d: d.accept())
    pg.set_input_files("#import-file", os.path.join(ROOT, "tools", "fixtures", "import-backup.json"))
    pg.wait_for_timeout(900)
    check("백업 가져오기 병합", pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).attempts.length") > before_att,
          pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).attempts.length"))

    # 리포트 복사
    pg.context.grant_permissions(["clipboard-read", "clipboard-write"])
    pg.locator(".tab[data-tab='stats']").click()
    pg.wait_for_timeout(400)
    pg.locator("[data-act='copyReport']").click()
    pg.wait_for_timeout(400)
    clip = pg.evaluate("navigator.clipboard.readText()")
    check("리포트 클립보드 복사", "Pobi English 학습 리포트" in clip)

    # 3콤보 마무리 → 보너스 해금
    pg.locator(".tab[data-tab='home']").click()
    pg.wait_for_timeout(400)
    pg.locator(".quest-card").nth(2).click()
    pg.wait_for_timeout(450)
    a5 = answer_text(pg)
    build_by_chips(pg, a5)
    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(600)
    pg.locator(".train-actions .btn:not(.icon)").last.click()
    pg.wait_for_timeout(1400)
    check("3콤보 완료", "3 / 3" in pg.locator(".hero-stats").inner_text(),
          pg.locator(".hero-stats").inner_text().replace("\n", " "))
    check("보너스 해금", "locked" not in (pg.locator(".bonus-card").get_attribute("class") or ""))
    pg.locator(".bonus-card").click()
    pg.wait_for_timeout(500)
    check("보너스 롤플레이 진입", pg.locator(".partner .p-line").count() == 1)
    pg.locator("[data-act='closeTrain']").click()
    pg.wait_for_timeout(2600)

    pg.screenshot(path=os.path.join(ROOT, "_preview_mobile.png"))

    # PWA: 매니페스트·아이콘·서비스워커
    for asset in ["manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
                  "icons/icon-maskable-512.png", "sw.js"]:
        code = urllib.request.urlopen(f"http://127.0.0.1:{PORT}/{asset}").status
        check("에셋 " + asset, code == 200, code)
    sw = pg.evaluate("async () => (await navigator.serviceWorker.getRegistrations()).length")
    check("서비스워커 등록", sw >= 1, sw)

    # 오프라인 동작
    pg.context.set_offline(True)
    pg.reload()
    pg.wait_for_timeout(1200)
    check("오프라인에서도 홈", pg.locator(".hero-title").count() == 1)
    check("오프라인에서도 저장 표현 유지", pg.locator(".saved-row").count() >= 1,
          pg.locator(".saved-row").count())
    pg.context.set_offline(False)
    pg.reload()
    pg.wait_for_timeout(800)

    pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
    pg.wait_for_timeout(300)
    pg.screenshot(path=os.path.join(ROOT, "_shot_home_after.png"))
    return pg


def run_extra(browser):
    """#s= 자동 연결 · 시트 customQuests 병합 · 자동 저장 요청"""
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))

    remote_state = {
        "v": 1, "xp": 40, "streak": {"days": 2, "last": "2026-11-26", "best": 2},
        "progress": {"s1-01": {"correct": 1, "wrong": 0, "chip": 1, "last": "2026-11-26"}},
        "attempts": [{"id": "r1", "ts": "2026-11-26T10:00:00Z", "day": "2026-11-26", "q": "s1-01",
                      "stage": 1, "pat": "put", "mode": "chip", "ok": True, "score": 100,
                      "ans": "Put your shoes on", "hint": False}],
        "srs": {}, "daily": {},
        "saved": {"s1-05": "2026-11-26T09:00:00Z"},
        "custom": [
            {"id": "cx-1", "stage": 2, "ko": "오늘은 물만 마시자.",
             "en": ["Let's just have water today.", "Water is fine today."],
             "pattern": "let", "tip": "맞춤 문장 테스트", "emoji": "💧"}
        ],
        "settings": {"accent": "en-US", "mode": "chip"}, "meta": {"created": "2026-11-25"}
    }
    body = "cb(" + json.dumps({"ok": True, "state": remote_state,
                               "customQuests": remote_state["custom"]}) + ");"

    calls = {"load": 0, "save": 0}

    def handle(route, request):
        if request.method == "POST":
            calls["save"] += 1
            route.fulfill(status=200, body="ok")
        else:
            calls["load"] += 1
            cb = "cb"
            m = re.search(r"[?&]callback=([^&]+)", request.url)
            if m:
                cb = m.group(1)
            route.fulfill(status=200, content_type="application/javascript",
                          body=cb + "(" + json.dumps({"ok": True, "state": remote_state,
                                                      "customQuests": remote_state["custom"]}) + ");")

    pg.route("https://script.google.com/**", handle)
    url = "https://script.google.com/macros/s/AKfyTESTDEPLOYMENT/exec"
    token = base64.urlsafe_b64encode(url.encode()).decode().rstrip("=")
    pg.goto(BASE + "#s=" + token)
    pg.wait_for_timeout(1800)

    check("#s= 해시 자동 연결", pg.evaluate("localStorage.getItem('pobi-english-sheet-url')") == url)
    check("시트 자동 불러오기(버튼 없이)", calls["load"] >= 1, calls)
    check("원격 XP 병합", pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).xp") >= 40)
    check("맞춤 퀘스트 수신",
          pg.evaluate("JSON.parse(localStorage.getItem('pobi-english-state-v1')).custom.length") == 1)
    check("시트 저장 목록 병합", pg.evaluate("""() => {
        const s = window.PEApp.state();
        return !!s.saved && !!s.saved['s1-05'];
    }"""))

    pg.locator(".tab[data-tab='dict']").click()
    pg.wait_for_timeout(350)
    pg.locator("[data-act='dictTab'][data-v='custom']").click()
    pg.wait_for_timeout(350)
    check("맞춤 퀘스트 탭", pg.locator("#scr-dict .set-row").count() == 1)
    pg.locator("#scr-dict .set-row").first.click()
    pg.wait_for_timeout(400)
    check("맞춤 퀘스트 출제", pg.locator(".prompt-ko").inner_text() == "오늘은 물만 마시자.")

    # 정답 → 자동 저장(디바운스) 요청
    a = answer_text(pg)
    build_by_chips(pg, a)
    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(2600)
    check("디바운스 자동 저장", calls["save"] >= 1, calls)
    pg.locator("[data-act='closeTrain']").click()
    pg.wait_for_timeout(300)

    check("추가 흐름 에러 0", not errors, errors)
    ctx.close()


def run_small(browser):
    pg = browser.new_page(viewport={"width": 360, "height": 740}, is_mobile=True, has_touch=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE)
    pg.wait_for_timeout(700)
    overflow = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check("360px 가로 넘침 없음", overflow <= 0, overflow)
    pg.locator(".quest-card").first.click()
    pg.wait_for_timeout(400)
    ov2 = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check("훈련 화면 가로 넘침 없음", ov2 <= 0, ov2)
    pg.screenshot(path=os.path.join(ROOT, "_shot_small360.png"))
    check("360px 에러 0", not errs, errs)
    pg.close()


def run_desktop(browser):
    pg = browser.new_page(viewport={"width": 1280, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE)
    pg.wait_for_timeout(800)
    check("데스크톱 홈", pg.locator(".hero-title").count() == 1)
    check("데스크톱 컬럼 폭", pg.evaluate("document.querySelector('.app').getBoundingClientRect().width") <= 560)
    pg.screenshot(path=os.path.join(ROOT, "_preview_desktop.png"))
    check("데스크톱 에러 0", not errs, errs)
    pg.close()


def run_priority(browser):
    """🔺·❌로 표시한 문장이 복습 덱에서 먼저 나오는지"""
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("""(() => {
        const d = new Date(), p = (x) => String(x).padStart(2, '0');
        const key = (x) => x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
        const today = key(d);
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yest = key(y);
        const st = {
            v: 1, xp: 12, streak: { days: 2, last: today, best: 2 },
            progress: {
                's1-03': { correct: 1, wrong: 0, chip: 0, last: yest, st: 1, selfLast: 't' },
                's1-05': { correct: 1, wrong: 0, chip: 0, last: yest }
            },
            attempts: [],
            srs: {
                's1-03': { box: 1, due: today, last: yest },
                's1-05': { box: 1, due: today, last: yest }
            },
            saved: {}, daily: {}, custom: [],
            settings: { accent: 'en-US', mode: 'chip' }, meta: { created: yest }
        };
        localStorage.setItem('pobi-english-state-v1', JSON.stringify(st));
    })();
    """)
    pg.goto(BASE)
    pg.wait_for_timeout(900)
    plan_warm = pg.evaluate("() => document.querySelector('.quest-card') && document.querySelector('.quest-card').dataset.qid")
    check("몸풀기에 🔺 문장 우선", plan_warm == "s1-03", plan_warm)
    pg.locator("[data-act='startReview']").click()
    pg.wait_for_timeout(450)
    first = pg.evaluate("() => { const t = document.querySelector('#train .prompt-ko'); return t ? t.textContent : null; }")
    ko = pg.evaluate("() => (window.PEData.QUESTS.find(q => q.id === 's1-03') || {}).ko")
    check("복습 덱에서 🔺 문장 먼저", first == ko, f"{first} / {ko}")
    pg.locator("[data-act='closeTrain']").click()
    pg.wait_for_timeout(300)
    check("우선순위 흐름 에러 0", not errs, errs)
    ctx.close()


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []
    run_mobile(browser, errors)
    run_extra(browser)
    run_priority(browser)
    run_small(browser)
    run_desktop(browser)
    check("모바일 콘솔/페이지 에러 0", not errors, errors)
    browser.close()

srv.shutdown()

fails = [r for r in results if not r[0]]
print("\n=== %d/%d passed ===" % (len(results) - len(fails), len(results)))
for f in fails:
    print("FAILED:", f[1], f[2])
sys.exit(1 if fails else 0)
