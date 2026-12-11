"""Consent and analytics test (Chromium). Needs the built site served at BASE.
Checks: Consent Mode default 'denied' is the first dataLayer entry; no Google request
before a choice; Reject keeps Google off; Accept loads gtag.js once and sends the
page_view config with page_location; events only after consent; choice remembered;
footer Cookie settings reopens the banner; Global Privacy Control skips the banner.
Google is stubbed, nothing leaves the machine. Same file on all three sites."""
import asyncio, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE", "http://localhost:4321/")
GA = "G-W18JEVSYFS"
problems = []

def check(ok, msg):
    if not ok: problems.append(msg)

async def fresh(b, gpc=False):
    ctx = await b.new_context()
    if gpc: await ctx.add_init_script("Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true})")
    hits = []
    async def stub(route):
        hits.append(route.request.url); await route.fulfill(status=200, content_type="text/javascript", body="")
    await ctx.route("**/*googletagmanager.com/**", stub)
    await ctx.route("**/*google-analytics.com/**", stub)
    return ctx, await ctx.new_page(), hits

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        # 1. First visit: defaults denied, banner shown, nothing loaded.
        ctx, pg, hits = await fresh(b)
        await pg.goto(BASE, wait_until="networkidle")
        first = await pg.evaluate("Array.from(window.dataLayer[0]||[])")
        check(first[:2] == ["consent", "default"] and first[2].get("analytics_storage") == "denied" and first[2].get("ad_storage") == "denied", f"first dataLayer entry is not consent default denied: {first}")
        check(await pg.is_visible("#cc"), "banner not shown on first visit")
        check(not hits, f"Google requested before a choice: {hits}")
        # 2. Reject: banner closes, nothing loads, events dropped.
        await pg.click("#cc [data-cc=reject]")
        await pg.evaluate("j3dTrack('join_click',{})")
        await pg.wait_for_timeout(300)
        check(not await pg.is_visible("#cc"), "banner stays open after Reject")
        check(not hits, f"Google requested after Reject: {hits}")
        check(not await pg.evaluate("window.dataLayer.some(e=>e[0]==='event')"), "event queued after Reject")
        await pg.reload(wait_until="networkidle")
        check(not await pg.is_visible("#cc"), "banner shown again after Reject was saved")
        # 3. Footer Cookie settings reopens with preferences, Save with analytics on.
        await pg.click("[data-open-cookie-settings] >> nth=0")
        check(await pg.is_visible("#cc-prefs"), "Cookie settings does not open preferences")
        await pg.check("#cc-prefs input[name=analytics]")
        await pg.click("#cc [data-cc=save]")
        await pg.wait_for_timeout(400)
        check(any("gtag/js?id=" + GA in h for h in hits), "gtag.js not loaded after saving analytics on")
        await ctx.close()
        # 4. Accept on a fresh visit: update granted, gtag.js once, config with page_location, events flow.
        ctx, pg, hits = await fresh(b)
        await pg.goto(BASE, wait_until="networkidle")
        await pg.click("#cc [data-cc=accept]")
        await pg.wait_for_timeout(400)
        dl = await pg.evaluate("window.dataLayer.map(e=>Array.from(e))")
        upd = [e for e in dl if e[:2] == ["consent", "update"]]
        cfg = [e for e in dl if e[:2] == ["config", GA]]
        check(upd and upd[-1][2].get("analytics_storage") == "granted", "no consent update granted after Accept")
        check(len(cfg) == 1 and cfg[0][2].get("page_location", "").startswith(BASE[:-1]), f"config with page_location missing: {cfg}")
        check(dl.index(upd[-1]) < dl.index(cfg[0]) if upd and cfg else False, "config sent before consent update")
        check(sum("gtag/js" in h for h in hits) == 1, f"gtag.js loads {sum('gtag/js' in h for h in hits)} times")
        await pg.evaluate("j3dTrack('talk_to_team_click',{})")
        check(await pg.evaluate("window.dataLayer.some(e=>e[0]==='event'&&e[1]==='talk_to_team_click')"), "event not sent after Accept")
        await pg.reload(wait_until="networkidle")
        check(not await pg.is_visible("#cc"), "banner shown again after Accept was saved")
        check(await pg.evaluate("JSON.parse(localStorage.getItem('j3d_consent')).analytics===true"), "choice not stored in j3d_consent")
        check(any("gtag/js" in h for h in hits[1:]), "gtag.js not loaded on return visit after Accept")
        await ctx.close()
        # 5. Global Privacy Control: no banner, nothing loads.
        ctx, pg, hits = await fresh(b, gpc=True)
        await pg.goto(BASE, wait_until="networkidle")
        check(not await pg.is_visible("#cc"), "banner shown despite Global Privacy Control")
        check(not hits, f"Google requested despite Global Privacy Control: {hits}")
        await ctx.close()
        await b.close()
    for p in problems: print("PROBLEM", p)
    print("consent OK" if not problems else f"{len(problems)} consent problems")
    sys.exit(1 if problems else 0)

asyncio.run(main())
