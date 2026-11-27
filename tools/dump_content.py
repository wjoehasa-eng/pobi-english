import os, threading, json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = ThreadingHTTPServer(("127.0.0.1", 8793), partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto("http://127.0.0.1:8793/index.html")
    pg.wait_for_timeout(500)
    data = pg.evaluate("""() => window.PEData.QUESTS.map(q => ({
        id: q.id, stage: q.stage, kind: q.kind || 'write', title: q.title, ko: q.ko,
        en: q.en || null,
        turns: q.turns ? q.turns.map(t => ({them: t.them, ko: t.ko, en: t.en})) : null,
        listen: q.listen || null, pattern: q.pattern, tip: q.tip,
        variant: q.variant || null
    }))""")
    with open(os.path.join(ROOT, "tools", "content_dump.txt"), "w", encoding="utf-8") as f:
        for q in data:
            f.write(f"[{q['id']}] stage{q['stage']} {q['kind']} {q['title']} | pat={q['pattern']}\n")
            f.write(f"   KO: {q['ko']}\n")
            if q["en"]:
                for e in q["en"]:
                    f.write(f"   EN: {e}\n")
            if q["listen"]:
                f.write(f"   LISTEN: {q['listen']['en']} / {q['listen']['ko']}\n")
            for t in (q["turns"] or []):
                f.write(f"   THEM: {t['them']}\n   KO: {t['ko']}\n   EN: {t['en']}\n")
            f.write(f"   TIP: {q['tip']}\n")
            if q["variant"]:
                f.write(f"   VAR: {q['variant']['line']} {q['variant']['options']}\n")
    print("saved", len(data))
    b.close()
srv.shutdown()
