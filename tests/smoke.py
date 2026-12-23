"""Plays the game in a real browser and checks the main rules.

    pip install playwright && playwright install chromium
    python tests/smoke.py
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).resolve().parent.parent / "index.html").as_uri()
SPOT = """i => {
  const r = document.querySelector(`.pc[data-i="${i}"] rect:last-child`).getBoundingClientRect();
  const m = document.getElementById('stage').getScreenCTM(), p = cut(4).list[i];
  return [r.x + r.width / 2, r.y + r.height / 2, m.e + m.a * (30 + p.cx), m.f + m.d * (30 + p.cy)];
}"""


def play(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(PAGE, wait_until="domcontentloaded")
    assert page.locator(".pic").count() == page.evaluate("PICS.length"), "a picture is missing from the list"
    assert page.evaluate("document.documentElement.scrollWidth") <= width, "the page scrolls sideways"

    # every picture draws, at every size
    for size in page.evaluate("Object.keys(GRID)"):
        page.click(f'#sizes button:text-is("{size}")')
        page.locator(".pic").first.click()
        assert page.locator(".pc").count() == int(size)
        page.click("#back")
    for name in page.evaluate("PICS.map(p => p.id)"):
        page.click(f'.pic[data-id="{name}"]')
        page.click("#back")

    # look, burst, then play with 4 pieces
    page.click('#sizes button:text-is("4")')
    page.locator(".pic").first.click()
    assert page.is_visible("#look") and page.is_disabled("#mix") and page.is_disabled("#help")
    page.click("#now")
    page.wait_for_selector("#mix:enabled")
    page.wait_for_timeout(500)

    # a piece in the wrong place goes back to the tray
    x, y, _, _ = page.evaluate(SPOT, 0)
    wrong = page.evaluate(SPOT, 3)
    page.mouse.move(x, y); page.mouse.down(); page.mouse.move(wrong[2], wrong[3], steps=4); page.mouse.up()
    assert page.locator(".set").count() == 0, "a piece stuck in the wrong place"

    order = "[...document.querySelectorAll('.pc')].map(e => e.style.transform).join()"
    page.wait_for_timeout(500)
    before = page.evaluate(order)
    page.click("#mix")
    assert page.evaluate(order) != before, "Shuffle did nothing"
    page.wait_for_timeout(500)

    page.click("#help")
    assert page.is_visible("#hint-pic")
    page.click("#one")
    assert page.locator(".set").count() == 1, "Help did not place a piece"

    for i in range(4):
        if page.locator(f'.pc[data-i="{i}"]:not(.set)').count():
            x, y, tx, ty = page.evaluate(SPOT, i)
            page.mouse.move(x, y); page.mouse.down(); page.mouse.move(tx + 10, ty - 8, steps=4); page.mouse.up()
            page.wait_for_timeout(450)
    page.wait_for_selector("#end:visible")
    assert "Your time" in page.inner_text("#took")
    page.click("#back")
    assert page.locator(".star").count() == 1, "the finished picture has no star"
    assert not errors, errors


with sync_playwright() as p:
    browser = p.chromium.launch()
    for w, h in [(1240, 800), (390, 780), (360, 640), (780, 390)]:
        play(browser, w, h)
        print(f"ok {w}x{h}")
    browser.close()
