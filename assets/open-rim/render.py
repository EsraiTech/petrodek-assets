"""Render directly from an unmodified TankLab dist using local Chromium WebGL."""

from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import sys, base64

root = Path(sys.argv[1]).resolve()
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)


def local(route):
    path = urlsplit(route.request.url).path
    if path == "/dome.js":
        return route.fulfill(
            path=Path(__file__).with_name("dome.js"), content_type="text/javascript"
        )
    if path == "/":
        return route.fulfill(
            content_type="text/html",
            body='<script type="importmap">{"imports":{"three":"/vendor/three.module.js"}}</script>',
        )
    file = (root / path.lstrip("/")).resolve()
    if file.is_relative_to(root) and file.suffix == ".js":
        return route.fulfill(path=file, content_type="text/javascript")
    route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--enable-unsafe-swiftshader", "--no-sandbox", "--disable-dev-shm-usage"],
    )
    page = browser.new_page()
    page.route("**/*", local)
    page.on("console", lambda msg: print(msg.text[:250], flush=True))
    page.goto("http://localhost/")
    dome = "--dome" in sys.argv[4:]
    upright = dome or "--upright" in sys.argv[4:]
    sdfr = upright or "--sdfr" in sys.argv[4:]
    page.evaluate(
        Path(__file__).with_name("scene.js").read_text(),
        {"scale": int(sys.argv[3]), "sdfr": sdfr, "upright": upright, "dome": dome},
    )
    if dome:
        views = {
            3: "Dome-Access",
            4: "Rolling-Ladder-Entry",
            5: "Dome-Stair",
            6: "Junction",
            7: "Landing-Plan",
        }
        if "--entry-only" in sys.argv:
            views = {4: views[4]}
        elif "--junction-only" in sys.argv:
            views = {i: views[i] for i in (6, 7)}
    elif upright:
        views = {3: "Petrodek-Upright-SDFR"}
    elif sdfr:
        views = {0: "01-Overhead-SDFR", 1: "02-Aerial-SDFR"}
    else:
        views = {0: "01-Overhead", 1: "02-Aerial", 2: "03-Open-Rim"}
    for i, name in views.items():
        data = page.evaluate("i=>window.capture(i)", i)
        (out / (name + ".png")).write_bytes(base64.b64decode(data.split(",")[1]))
        print(name, flush=True)
    browser.close()
