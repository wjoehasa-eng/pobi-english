"""포비 잉글리시 — 움직이는 미리보기 GIF 생성 (홈 → 훈련 → 피드백/축하)"""
import io
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = ThreadingHTTPServer(("127.0.0.1", 8786), partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

frames = []


def grab(pg, n=1, gap=160):
    for _ in range(n):
        buf = pg.screenshot()
        frames.append(Image.open(io.BytesIO(buf)).convert("RGB"))
        pg.wait_for_timeout(gap)


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 780}, device_scale_factor=2)
    pg.goto("http://127.0.0.1:8786/index.html")
    pg.wait_for_timeout(900)

    grab(pg, 5, 200)                     # 홈: 포비·불꽃 모션

    pg.locator(".quest-card").first.click()
    pg.wait_for_timeout(500)
    grab(pg, 6, 200)                     # 훈련: 씬 애니메이션

    answer = pg.evaluate("""() => {
        const t = document.querySelector('.prompt-ko').textContent;
        const q = window.PEData.QUESTS.find(q => q.ko === t);
        return q.en[0];
    }""")
    for w in [x.strip(".,!?;:") for x in answer.split()][:6]:
        bank = pg.locator("#bank .chip")
        for i in range(bank.count()):
            c = bank.nth(i)
            if c.inner_text().strip().lower() == w.lower() and "used" not in (c.get_attribute("class") or ""):
                c.click()
                pg.wait_for_timeout(120)
                grab(pg, 1, 0)
                break

    pg.wait_for_timeout(150)
    grab(pg, 1, 0)
    pg.locator(".train-actions .btn:not(.icon)").first.click()
    pg.wait_for_timeout(120)
    grab(pg, 10, 130)                    # 정답 배지 + 폭죽

    b.close()
srv.shutdown()

# GIF (폭 320, 12fps 정도)
W = 320
out = []
for im in frames:
    h = int(im.height * W / im.width)
    out.append(im.resize((W, h), Image.LANCZOS).convert("P", palette=Image.ADAPTIVE, colors=128))
path = os.path.join(ROOT, "_preview_animation.gif")
out[0].save(path, save_all=True, append_images=out[1:], duration=110, loop=0, optimize=True, disposal=2)
print("frames:", len(out), "size:", round(os.path.getsize(path) / 1024), "KB")
