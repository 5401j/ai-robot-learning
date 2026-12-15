"""在專案子路徑驗證成品，或以同樣步驟驗證正式網址。"""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfile
from sys import argv
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parent.parent
VIEWS = ("overview", "topics", "threads", "cards", "quiz", "tool", "script")


def check(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 900},
                            color_scheme="dark" if width == 320 else "light",
                            reduced_motion="reduce" if width == 320 else "no-preference")
    errors = []
    external_requests = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda request: external_requests.append(request.url)
            if not request.url.startswith(url) else None)
    try:
        response = page.goto(url)
        assert response.ok
        assert response.body() == (ROOT / "dist" / "index.html").read_bytes()
        page.keyboard.press("Tab")
        expect(page.locator(".skip-link")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("main")).to_be_focused()
        overview = page.get_by_role("tab", name="總覽")
        overview.focus()
        page.keyboard.press("ArrowRight")
        expect(page.get_by_role("tab", name="七大主題")).to_be_focused()
        expect(page.get_by_role("tabpanel", name="七大主題")).to_be_visible()
        for view in VIEWS:
            page.locator(f'#nav [data-view="{view}"]').click()
            expect(page.locator(f"#v-{view}")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (view, width)

        page.evaluate("location.hash = 'local'")
        local = page.get_by_role("region", name="開啟本機版")
        expect(local).to_be_visible()
        link = local.get_by_role("link", name="開啟本機版（新分頁）")
        expect(link).to_have_attribute("href", "http://127.0.0.1:8766/")
        expect(link).to_have_attribute("rel", "noopener noreferrer")
        expect(local.locator("form, input, iframe")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), ("local", width)
        local.get_by_role("link", name="返回公開版").click()
        expect(page.locator("#v-overview")).to_be_visible()

        page.locator('#nav [data-view="overview"]').click()
        page.get_by_role("link", name="閱讀七大主題").click()
        expect(page.locator("#v-topics")).to_be_visible()
        for number in range(1, 8):
            page.locator(f'#topictabs [data-id="t{number}"]').click()
            expect(page.locator("#topicbody h2")).to_be_visible()
            diagram = page.locator("#topic-visual")
            expect(diagram).to_be_visible()
            expect(diagram).to_have_attribute("data-frame", "0")
            initial = diagram.locator(".visual-caption").inner_text()
            diagram.get_by_role("button", name="下一步", exact=True).click()
            expect(diagram).to_have_attribute("data-frame", "1")
            expect(diagram.locator(".visual-caption")).not_to_have_text(initial)
            diagram.get_by_role("button", name="上一步", exact=True).click()
            expect(diagram).to_have_attribute("data-frame", "0")
            expect(page.locator("#topicbody .quote")).to_be_visible()
            sections = page.locator("details.sec > summary")
            for inline in page.locator("details.sec figure[data-frame]").all():
                inline.get_by_role("button", name="下一步").click()
                expect(inline).to_have_attribute("data-frame", "1")
                expect(diagram).to_have_attribute("data-frame", "0")
            if number == 1:
                index = page.locator(".topic-index")
                index.locator("summary").click()
                index.get_by_role("button", name="從文字到注意力").click()
                expect(sections.filter(has_text="從文字到注意力")).to_be_focused()
                expect(page.locator(".attention-mask tr[aria-current=step] th")).to_have_text("位置 2")
                expect(sections.first).to_contain_text("CNN、RNN／LSTM")
                expect(sections.filter(has_text="架構參數會改變什麼")).to_be_visible()
                if width != 320:
                    diagram.get_by_role("button", name="播放示意").click()
                    expect(diagram).to_have_attribute("data-frame", "1")
                    diagram.get_by_role("button", name="暫停播放").click()
                    expect(diagram.get_by_role("button", name="播放示意")).to_be_visible()
                else:
                    assert page.locator(".conv-window").evaluate(
                        "(element) => getComputedStyle(element).transitionDuration") == "0s"
            if number == 2:
                for heading in ("從預訓練到 SFT：模型在學什麼", "LoRA 與 QLoRA：訓練哪些權重，省哪種成本",
                                "微調參數怎麼影響結果", "訓練指標怎麼讀：Loss、Perplexity 與任務表現"):
                    expect(sections.filter(has_text=heading)).to_be_visible()
                expect(page.locator(".loss-chart .loss-track")).to_have_count(4)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (number, width)
            advanced = page.locator("#topicbody details.sec").filter(has_text="工程深入｜")
            expect(advanced).to_have_count(1)
            expect(advanced.locator(".body")).to_be_hidden()
            advanced.locator("summary").click()
            expect(advanced.locator(".body")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (number, width)
        page.locator("#closeall").click()
        expect(page.locator("#topicbody details.sec[open]")).to_have_count(0)
        page.locator("#openall").click()
        expect(page.locator("#topicbody .quote")).to_be_visible()
        page.locator("#prevT").click()
        expect(page.locator("#topicbody h2")).to_contain_text("主題六")
        page.locator("#nextT").click()
        expect(page.locator("#topicbody h2")).to_contain_text("主題七")
        page.locator("#tsearch").fill("虛構")
        expect(page.locator("#topicbody details.sec:visible")).to_have_count(1)
        expect(page.locator("#tstatus")).to_have_text("1 個段落符合")
        page.locator("#markdone").click()
        assert page.reload().ok
        expect(page.locator("#v-topics")).to_be_visible()
        expect(page.locator("#progtxt")).to_have_text("1 / 7")

        page.locator('#nav [data-view="cards"]').click()
        page.locator("#fc").click()
        expect(page.locator("#fc.flipped")).to_be_visible()
        page.locator("#got").click()
        expect(page.locator(".fc-stat")).to_contain_text("已標記會了 1 個")
        page.locator("#again").click()
        page.locator("#csearch").fill("LoRA")
        expect(page.locator("#clist tbody tr")).to_have_count(1)

        page.locator('#nav [data-view="quiz"]').click()
        first = page.locator(".q").first
        first.locator('[data-act="show"]').click()
        first.locator('[data-act="w"]').click()
        page.locator("#qwrong").click()
        expect(page.locator(".q:visible")).to_have_count(1)
        page.locator("#qwrong").click()
        expect(page.locator(".q:visible")).to_have_count(12)

        page.locator('#nav [data-view="tool"]').click()
        for key in ("change", "gap", "safety"):
            value = "do" if key == "gap" else "yes"
            page.locator(f'.opts [data-k="{key}"][data-v="{value}"]').click()
        expect(page.locator("#dres .chip")).to_have_count(3)
        page.locator("#dreset").click()
        expect(page.locator("#dres .result")).to_have_count(0)
        assert not errors, errors
        assert not external_requests, external_requests
    finally:
        page.close()


def run(url):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width in (1280, 375, 320):
            check(browser, url, width)
        browser.close()
    print(f"桌面、375px 與 320px 深色／減少動態效果版面、路由和互動驗證通過：{url}")


if __name__ == "__main__":
    if len(argv) > 1:
        run(argv[1].rstrip("/") + "/")
    else:
        with TemporaryDirectory() as temporary:
            directory = Path(temporary) / "ai-robot-learning"
            directory.mkdir()
            copyfile(ROOT / "dist" / "index.html", directory / "index.html")
            handler = partial(SimpleHTTPRequestHandler, directory=temporary)
            with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
                thread = Thread(target=server.serve_forever, daemon=True)
                thread.start()
                try:
                    run(f"http://127.0.0.1:{server.server_port}/ai-robot-learning/")
                finally:
                    server.shutdown()
                    thread.join()
