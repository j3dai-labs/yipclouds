"""Smoke test in Chromium and WebKit at 390, 820 and 1440 px: sideways scroll, broken images,
script and console errors, layout shift, menu (open, close on link tap, scroll, Escape and tap
outside), Home scrolls to top, anchors, equal photo frames, and full-page screenshots."""
import asyncio, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE", "http://localhost:4329/")
OUT = "/tmp/yip-shots"; os.makedirs(OUT, exist_ok=True)
problems, notes = [], []
CLS = """new Promise(r=>{let v=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)v+=e.value}).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(v),1500)})"""
ANCHORS = ["about", "work", "background", "partners", "writings", "media", "awards", "contact"]
OPEN = "document.getElementById('menu-toggle').checked"

async def run(engine):
    global problems
    b = await engine.launch()
    for w in (390, 820, 1440):
        page = await b.new_page(viewport={"width": w, "height": 900})
        # Cookie choice made up front (Reject), so the banner does not cover the UI under test; scripts/test-consent.py covers the banner.
        await page.add_init_script("try{localStorage.setItem('j3d_consent',JSON.stringify({analytics:false,t:Date.now()}))}catch(e){}")
        errs = []
        page.on("pageerror", lambda e: errs.append("pageerror " + str(e)[:160]))
        page.on("console", lambda m: errs.append("console " + m.text[:160]) if m.type == "error" else None)
        page.on("requestfailed", lambda r: errs.append("requestfailed " + r.url[-80:]) if not r.url.startswith("http") or "localhost" in r.url else None)
        for path in ("", "404.html"):
            errs.clear()
            await page.goto(BASE + path, wait_until="networkidle")
            tag = f"{engine.name} {w} /{path}"
            sw = await page.evaluate("document.documentElement.scrollWidth")
            if sw > w + 1: problems.append(f"{tag}: sideways scroll {sw}px")
            await page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await page.wait_for_timeout(500)
            await page.evaluate("window.scrollTo(0, 0)")
            broken = await page.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src'))")
            problems += [f"{tag}: broken image {x}" for x in broken]
            if engine.name == "chromium":
                await page.goto(BASE + path, wait_until="networkidle")
                cls = await page.evaluate(CLS)
                notes.append(f"{tag}: CLS {cls:.4f}")
                if cls > 0.01: problems.append(f"{tag}: CLS {cls:.4f}")
            problems += [f"{tag}: {e}" for e in errs]
            if path != "": continue
            await page.screenshot(path=f"{OUT}/{engine.name}-{w}.png", full_page=True)
            missing = await page.evaluate("ids=>ids.filter(i=>!document.getElementById(i))", ANCHORS)
            problems += [f"{tag}: missing section #{i}" for i in missing]
            ids = await page.evaluate("[...document.querySelectorAll('a[href*=\"#\"]')].map(a=>a.getAttribute('href').split('#')[1]).filter(i=>i&&!document.getElementById(i))")
            problems += [f"{tag}: anchor without target #{i}" for i in ids]
            if await page.evaluate("document.querySelectorAll('h1').length") != 1: problems.append(f"{tag}: h1 count")
            hs = await page.evaluate("[...document.querySelectorAll('.gallery .frame')].map(f=>{const r=f.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round(r.top+scrollY)]})")
            if len(hs) != 2 or len({(x, y) for x, y, _ in hs}) != 1: problems.append(f"{tag}: photo frames differ {hs}")
            if w > 700 and len({t for *_, t in hs}) != 1: problems.append(f"{tag}: photos not in one row {hs}")
            notes.append(f"{tag}: photo frames {hs[0][:2]}")
            # Home goes back to the top
            await page.evaluate("window.scrollTo(0, 3000)"); await page.wait_for_timeout(300)
            await page.click("a.home"); await page.wait_for_timeout(1500)
            if await page.evaluate("scrollY") > 2: problems.append(f"{tag}: Home does not return to top")
            if w < 960:
                await page.click(".burger-btn")
                if not await page.is_visible("#main-menu a[href$='#awards']"): problems.append(f"{tag}: mobile menu does not open")
                await page.click("#main-menu a[href$='#awards']"); await page.wait_for_timeout(1800)
                top = await page.evaluate("document.getElementById('awards').getBoundingClientRect().top")
                if not (-2 <= top < 140): problems.append(f"{tag}: anchor scroll lands at {top:.0f}px")
                if await page.evaluate(OPEN): problems.append(f"{tag}: menu stays open after link tap")
                await page.click(".burger-btn"); await page.keyboard.press("Escape")
                if await page.evaluate(OPEN): problems.append(f"{tag}: Escape does not close menu")
                await page.click(".burger-btn"); await page.mouse.wheel(0, 400); await page.wait_for_timeout(600)
                if await page.evaluate(OPEN): problems.append(f"{tag}: scroll does not close menu")
                await page.click(".burger-btn"); await page.mouse.click(w // 2, 850); await page.wait_for_timeout(200)
                if await page.evaluate(OPEN): problems.append(f"{tag}: tap outside does not close menu")
            else:
                for a in ANCHORS:
                    if a == "partners": continue
                    if not await page.locator(f"#main-menu a[href$='#{a}']").count() and a != "contact": problems.append(f"{tag}: no nav link #{a}")
                await page.click("#main-menu a[href$='#writings']"); await page.wait_for_timeout(1800)
                top = await page.evaluate("document.getElementById('writings').getBoundingClientRect().top")
                if not (-2 <= top < 140): problems.append(f"{tag}: anchor scroll lands at {top:.0f}px")
            sw = await page.evaluate("document.documentElement.scrollWidth")
            if sw > w + 1: problems.append(f"{tag}: sideways scroll after interaction {sw}px")
        await page.close()
    await b.close()

async def main():
    async with async_playwright() as p:
        for e in (p.chromium, p.webkit): await run(e)
asyncio.run(main())
print("\n".join(notes))
print("\n".join(problems) or "no problems")
sys.exit(1 if problems else 0)
