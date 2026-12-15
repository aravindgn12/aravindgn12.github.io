"""Run with Playwright for Python and a locally installed Chrome or Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

from version_assets import SITE, versioned


def check(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.set_default_timeout(12000)
    page.goto(url)
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.get_attribute("#animation", "aria-label") == "Play waves"
    page.click("#animation")
    assert page.get_attribute("#animation", "aria-label") == "Pause waves"
    page.click("#animation")
    page.click("#theme")
    assert page.get_attribute("html", "data-theme") == "light"
    page.click("#theme")
    assert page.get_attribute("html", "data-theme") == "dark"

    linkedin = "https://www.linkedin.com/in/aravind-nurandayyanmath"
    for section in ["#about", "footer"]:
        assert page.locator(f'{section} a[href="{linkedin}"]').is_visible()
    assert page.locator("#experience .job:visible").count() == 2
    assert page.locator("#skills dl dt").count() == 5
    assert page.locator("#work article:visible").count() == 3
    with page.expect_download() as result:
        page.click(".tools a[download]")
    assert result.value.suggested_filename == "Aravind-Nurandayyanmath.pdf"
    assert result.value.path().read_bytes().startswith(b"%PDF")
    if page.is_visible("#menu"):
        page.click("#menu")
        assert page.locator("#nav a:focus").count() == 1
        page.keyboard.press("Escape")
        assert not page.is_visible("#nav")
        page.click("#menu")
    page.click('#nav a[href="#experience"]')
    page.wait_for_url("**/#experience")
    page.click('.hero a[href="#work"]')
    page.wait_for_url("**/#work")
    page.locator("#payroll .visual").focus()
    page.keyboard.press("Enter")
    page.wait_for_selector("#preview img")
    page.wait_for_function("document.querySelector('#preview img').naturalWidth === 1280")
    page.click('.views [data-view=demo]')
    page.click("#approve")
    page.click('.views [data-view=architecture]')
    assert page.get_attribute("#motion", "aria-label") == "Play animation"
    page.click("#motion")
    assert page.get_attribute("#motion", "aria-label") == "Pause animation"
    assert page.locator(".traffic").first.evaluate("el => getComputedStyle(el).animationPlayState") == "running"
    page.click("#motion")
    assert page.locator(".traffic").first.evaluate("el => getComputedStyle(el).animationPlayState") == "paused"
    page.click("#next-layer")
    assert page.inner_text("#layer-name") == "React"
    page.click("#previous-layer")
    assert page.inner_text("#layer-name") == "Payroll portal"
    page.click('[data-layer="2"] text')
    assert page.inner_text("#layer-name") == "Spring Boot"
    page.click('.views [data-view=demo]')
    assert "1 of 2" in page.inner_text("#paystate")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for amount, votes in [(1, 1), (1000000, 1), (1000001, 2), (2499999, 2), (2500000, 3)]:
        page.fill("#amount", str(amount))
        assert page.locator("#steps span").count() == votes
        for index in range(votes):
            assert "Pending" in page.inner_text("#paystate")
            page.click("#approve")
        assert page.inner_text("#paystate") == "Approved"
        assert page.is_disabled("#approve") and page.is_disabled("#reject")
    for bad in ["0", "", "1.2", str(1_000_000_000)]:
        page.fill("#amount", bad)
        assert page.is_disabled("#approve") and page.is_disabled("#reject")
    page.click("#reset")
    page.click("#approve")
    page.click("#reject")
    assert page.inner_text("#paystate") == "Rejected"
    page.click("[data-amount='1000000']")
    assert "0 of 1" in page.inner_text("#paystate")
    page.keyboard.press("Escape")
    page.wait_for_selector("#viewer", state="hidden")
    assert page.url == url + "#work"
    assert page.locator("#payroll .visual:focus").count() == 1
    page.click("#catalog .visual")
    page.wait_for_function("document.querySelector('#preview img').naturalWidth === 1280")
    assert "catalog.png" in page.get_attribute("#original", "href")
    assert not page.is_visible('.views [data-view=architecture]')
    page.click('.views [data-view=demo]')
    page.wait_for_selector("#query")
    for query, count in [("Blue PRESS", 2), ("r. vale", 2), ("2024", 2), ("sea & sky", 1)]:
        page.fill("#query", query)
        assert page.locator("#books details").count() == count
    page.click("#books summary")
    assert "2024-02-29" in page.inner_text("#books")
    page.fill("#query", "missing book")
    assert "No matches" in page.inner_text("#books")
    page.click("#clear")
    assert page.locator("#books details").count() == 5
    page.go_back()
    page.wait_for_selector("#viewer", state="hidden")
    page.click("#ml .story .button")
    page.wait_for_selector("#vision")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for remaining in [4, 3, 2, 1, 0]:
        assert page.locator(".masked").count() == remaining
        page.click("#lesson button:last-child")
    assert page.locator(".masked").count() == 4
    page.click("#vision")
    assert "brain-tumor-classification" in page.get_attribute("#source", "href")
    page.click("#lesson button:last-child")
    page.click("#lesson button:last-child")
    assert page.locator(".tokens span").count() == 4
    page.click("#lesson button:first-child")
    assert "EfficientNetB3" in page.inner_text("#lesson")
    page.click("#dismiss")
    page.wait_for_selector("#viewer", state="hidden")
    for route, control in [("demo-payroll", "#amount"), ("demo-catalog", "#query"),
                           ("demo-ml", "#vision"), ("architecture-payroll", "#next-layer"),
                           ("preview-payroll", "#preview img"), ("preview-catalog", "#preview img")]:
        page.goto(url + "#" + route)
        page.wait_for_selector(control)
        assert page.is_visible("#viewer")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.get_attribute(".views [aria-current]", "href") == "#" + route
        page.click("#dismiss")
        page.wait_for_selector("#viewer", state="hidden")
        assert page.url == url + "#work"
    page.goto(url + "#about")
    assert page.is_visible("#about")
    assert not errors, errors


if __name__ == "__main__":
    html = (SITE / "index.html").read_text()
    assert html == versioned(html), "Run python3 tests/version_assets.py"
    handler = partial(SimpleHTTPRequestHandler, directory=str(SITE))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
        try:
            for width in (1440, 390, 320):
                page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce", color_scheme="light")
                check(page, f"http://127.0.0.1:{server.server_port}/")
                page.close()
                print(f"Passed at {width}px")
        finally:
            browser.close()
            server.shutdown()
