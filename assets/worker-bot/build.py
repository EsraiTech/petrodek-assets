"""Build an offline viewer using the Three.js r170 distribution in TankLab."""

from pathlib import Path
from base64 import b64encode
import sys, json

vendor = Path(sys.argv[1])
out = Path(sys.argv[2])
files = {
    "three": vendor / "three.module.js",
    "controls": vendor / "OrbitControls.js",
    "exporter": vendor / "GLTFExporter.js",
    "bot": Path("bot.js"),
}
imports = {
    key: "data:text/javascript;base64," + b64encode(file.read_bytes()).decode()
    for key, file in files.items()
}
inline = (
    '<script type="importmap">'
    + json.dumps({"imports": imports})
    + '</script><script type="module">'
    + Path("viewer.js").read_text()
    + "</script>"
)
inline += "<!--" + (vendor / "LICENSE").read_text() + "-->"
out.write_text(Path("index.html").read_text().replace("<!--MODULES-->", inline))
