"""Validate the two play-once deliveries and prepare a paired-frame review."""

import json
from pathlib import Path
import sys
from subprocess import check_output, run
from zipfile import ZipFile
from PIL import Image
from io import BytesIO

out = Path(sys.argv[1])
for device, size in [("Desktop", (1920, 1080)), ("Mobile", (1080, 1920))]:
    for suffix in ["", "-Master"]:
        file = out / f"Petrodek-05-{device}{suffix}.mp4"
        details = json.loads(
            check_output(
                ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(file)]
            )
        )["streams"]
        assert len(details) == 1
        track = details[0]
        assert (track["width"], track["height"]) == size
        assert (
            track["r_frame_rate"] == "30/1"
            and int(track["nb_frames"]) == 900
            and float(track["duration"]) == 30
        )
        run(
            [
                "ffmpeg",
                "-nostdin",
                "-v",
                "error",
                "-xerror",
                "-threads",
                "2",
                "-i",
                file,
                "-f",
                "null",
                "-",
            ],
            check=True,
        )
        print(file.name, file.stat().st_size)
    poster = Image.open(out / f"Petrodek-05-{device}.jpg")
    assert poster.size == size
    poster.verify()
with ZipFile(out / "Petrodek-05-Web.zip", "w") as package:
    package.write(Path(__file__).with_name("play-once.html"), "index.html")
    for device in ["Desktop", "Mobile"]:
        for suffix in ["jpg", "mp4"]:
            f = out / f"Petrodek-05-{device}.{suffix}"
            package.write(f, f.name)
if (out / "Petrodek-04-Desktop.mp4").exists():
    # Moving frames selected between the old 15 fps key positions.
    from PIL import ImageDraw, ImageFont

    page = Image.new("RGB", (1480, 1248), "#f0f3f4")
    pen = ImageDraw.Draw(page)
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", 26)
    for col, rev in enumerate(["04", "05"]):
        x = 32 + 720 * col
        pen.text(
            (x, 23),
            f"Draft {rev}   /   " + ("Blended frames" if col == 0 else "Native 30 fps"),
            font=font,
            fill="#153443",
        )
        for row, (frame, label) in enumerate(
            [
                (333, "Rim fasteners"),
                (579, "Gauge pole cover"),
                (777, "Roof leg covers"),
            ]
        ):
            # Match normalized camera positions across the two frame grids.
            n = frame if col == 0 else frame + 1
            raw = check_output(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-ss",
                    str(n / 30),
                    "-i",
                    out / f"Petrodek-{rev}-Desktop.mp4",
                    "-frames:v",
                    "1",
                    "-f",
                    "image2pipe",
                    "-vcodec",
                    "png",
                    "-",
                ]
            )
            im = Image.open(BytesIO(raw))
            y = 74 + row * 391
            pen.text(
                (x, y),
                f"{label}    /    {frame/30:.1f} s",
                font=ImageFont.truetype("DejaVuSans.ttf", 20),
                fill="#275969",
            )
            page.paste(im.crop((612, 375, 1308, 705)), (x, y + 36))
    page.save(out / "Petrodek-05-Detail.png")
