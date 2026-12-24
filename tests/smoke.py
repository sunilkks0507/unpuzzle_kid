"""Plays the game in a real browser and checks the main rules.

    pip install playwright && playwright install chromium
    python tests/smoke.py
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).resolve().parent.parent / "index.html").as_uri()
SPOT = """([i, slot]) => {
  const r = document.querySelector(`.pc[data-i="${i}"] rect:last-child`).getBoundingClientRect();
  const m = document.getElementById('stage').getScreenCTM(), n = document.querySelectorAll('.pc').length, p = cut(n).list[slot];
  return [r.x + r.width / 2, r.y + r.height / 2, m.e + m.a * (30 + p.cx), m.f + m.d * (30 + p.cy)];
}"""
PICTURES_OK = """() => PICTURES.filter(p => {
  const s = p.draw(), x = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + s + '</svg>', 'image/svg+xml');
  return x.querySelector('parsererror') || /NaN|undefined/.test(s) || !p.name || !p.fact;
}).map(p => p.id)"""
TRAY = "[...document.querySelectorAll('.pc:not(.set)')].filter(e => e.style.display !== 'none')"


def drag(page, piece, slot):
    x, y, tx, ty = page.evaluate(SPOT, [piece, slot])
    page.mouse.move(x, y); page.mouse.down(); page.mouse.move(tx + 3, ty - 3, steps=4); page.mouse.up()
    page.wait_for_timeout(450)


def begin(page, level, pieces, picture):
    page.click(f'[data-level="{level}"]')
    page.click(f'[data-n="{pieces}"]')
    page.click(f'[data-id="{picture}"]')
    assert page.is_visible("#look") and page.is_disabled("#mix") and page.is_disabled("#help")
    page.wait_for_timeout(700)
    page.click("#now")
    page.wait_for_selector("#mix:enabled")
    page.wait_for_timeout(500)


def open_page(browser, width, height, errors):
    page = browser.new_page(viewport={"width": width, "height": height})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(PAGE, wait_until="domcontentloaded")
    return page


def check_pictures(browser):
    errors = []
    page = open_page(browser, 1240, 800, errors)
    assert page.evaluate(PICTURES_OK) == [], "these pictures are broken"
    assert page.evaluate("new Set(PICTURES.map(p => p.id)).size === PICTURES.length"), "two pictures share an id"
    for level in ["easy", "medium", "hard"]:
        page.click(f'[data-level="{level}"]')
        page.click('[data-age="all"]')
        assert page.locator(".pic").count() == 50, f"{level} should have 50 pictures"
        assert page.locator("#lists section").count() == 4, f"{level} should cover all four age groups"
        for age in ["6-8", "9-12", "13-16", "17-20"]:
            page.click(f'[data-age="{age}"]')
            assert page.locator("#lists section").count() == 1 and page.locator(".pic").count() > 0
        page.click('[data-age="all"]')
    assert not errors, errors


def check_alike(browser):
    """Two pieces that look the same can go in either place."""
    errors = []
    page = open_page(browser, 1240, 800, errors)
    page.evaluate("PICTURES.find(p => p.id === 'farm').draw = () => '<rect width=\"600\" height=\"450\" fill=\"#8cf\"/>'")
    begin(page, "medium", 16, "farm")
    drag(page, 5, 10)
    drag(page, 10, 5)
    assert page.locator(".set").count() == 2, "look-alike pieces should trade places"
    drag(page, 0, 3)
    assert page.locator(".set").count() == 2, "a piece of another shape was accepted"
    assert not errors, errors


def play(browser, width, height):
    errors = []
    page = open_page(browser, width, height, errors)
    for level in ["easy", "medium", "hard"]:
        page.click(f'[data-level="{level}"]')
        assert page.evaluate("document.documentElement.scrollWidth") <= width, "the page scrolls sideways"

    # a short puzzle by hand
    begin(page, "easy", 4, "cat")
    drag(page, 0, 3)
    assert page.locator(".set").count() == 0, "a piece stuck in the wrong place"
    order = "[...document.querySelectorAll('.pc')].map(e => e.style.transform).join()"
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
            drag(page, i, i)
    page.wait_for_selector("#end:visible")
    assert "Your time" in page.inner_text("#took")
    page.click("#back")
    assert page.locator(".star").count() == 1, "the finished picture has no star"

    # the longest puzzle: the tray shows 24 pieces and fills up again
    begin(page, "hard", 80, "quilt")
    assert page.evaluate(TRAY + ".length") == 24
    first = page.evaluate(TRAY + "[0].dataset.i")
    drag(page, int(first), int(first))
    assert page.locator(".set").count() == 1 and page.evaluate(TRAY + ".length") == 24, "the tray did not fill up again"
    page.click("#mix")
    for _ in range(79):
        page.click("#help")
        page.click("#one")
    page.wait_for_selector("#end:visible")
    assert not errors, errors
    page.close()


with sync_playwright() as p:
    browser = p.chromium.launch()
    check_pictures(browser)
    print("ok pictures")
    check_alike(browser)
    print("ok look-alike pieces")
    for w, h in [(1240, 800), (390, 780), (360, 640), (780, 390)]:
        play(browser, w, h)
        print(f"ok {w}x{h}")
    browser.close()
