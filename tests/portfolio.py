"""Run with Playwright for Python and a locally installed Chrome or Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


def check(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.set_default_timeout(12000)
    page.goto(url)
    page.evaluate("document.fonts.ready")
    assert page.evaluate("Array.from(document.images).every(img => img.naturalWidth > 0)")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.get_attribute("#motion", "aria-label") == "Play animation"
    page.click("#motion")
    assert page.get_attribute("#motion", "aria-label") == "Pause animation"
    page.click("#motion")
    page.click("#theme")
    assert page.get_attribute("html", "data-theme") == "dark"
    page.click("#theme")

    linkedin = "https://www.linkedin.com/in/aravind-nurandayyanmath"
    for section in ["#about", "footer"]:
        assert page.locator(f'{section} a[href="{linkedin}"]').is_visible()
    assert page.locator("#experience details[open]").count() == 1
    page.click("#next-layer")
    assert page.inner_text("#layer-name") == "React"
    page.click("#previous-layer")
    assert page.inner_text("#layer-name") == "Payroll portal"
    page.click('[data-layer="2"] text')
    assert page.inner_text("#layer-name") == "Spring Boot"
    with page.expect_download() as result:
        page.click(".tools a[download]")
    assert result.value.suggested_filename == "Aravind-Nurandayyanmath.pdf"
    assert result.value.path().read_bytes().startswith(b"%PDF")
    if page.is_visible("#menu"):
        page.click("#menu")
        page.keyboard.press("Escape")
        assert not page.is_visible("#nav")
        page.click("#menu")
    page.click('#nav a[href="#experience"]')
    page.click(".jobs details:nth-child(2) summary")
    page.click(".jobs a[href='#demo-payroll']")
    page.wait_for_url("**/#demo-payroll")
    assert page.is_visible("#amount")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#payroll summary")
    assert page.is_visible("#payroll details p")
    page.click("#payroll summary")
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
    page.click(".project-nav a[href='#demo-catalog']")
    page.wait_for_selector("#query")
    assert page.locator("article:visible").count() == 1
    for query, count in [("Blue PRESS", 2), ("r. vale", 2), ("2024", 2), ("sea & sky", 1)]:
        page.fill("#query", query)
        assert page.locator("#books details").count() == count
    page.click("#books summary")
    assert "2024-02-29" in page.inner_text("#books")
    page.fill("#query", "missing book")
    assert "No matches" in page.inner_text("#books")
    page.click("#clear")
    assert page.locator("#books details").count() == 5
    page.click(".project-nav a[href='#demo-ml']")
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
    for project, control in [("payroll", "#amount"), ("catalog", "#query"), ("ml", "#vision")]:
        page.goto(url + "#demo-" + project)
        page.wait_for_selector(control)
        assert page.is_visible("#" + project)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.get_attribute(".project-nav [aria-current]", "href") == "#demo-" + project
    page.goto(url + "#about")
    assert page.is_visible("#about")
    assert not errors, errors


if __name__ == "__main__":
    docs = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(docs))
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
