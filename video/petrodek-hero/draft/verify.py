"""Validate the two play-once deliveries and prepare a cutaway review."""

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
        file = out / f"Petrodek-09-{device}{suffix}.mp4"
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
            and int(track["nb_frames"]) == 1230
            and float(track["duration"]) == 41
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

        def digest(time):
            return check_output(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-ss",
                    str(time),
                    "-i",
                    file,
                    "-frames:v",
                    "1",
                    "-f",
                    "md5",
                    "-",
                ]
            )

        assert digest(0) == digest(1229 / 30), file
        print(file.name, file.stat().st_size, "matching endpoints")
    poster = Image.open(out / f"Petrodek-09-{device}.jpg")
    assert poster.size == size
    poster.verify()
with ZipFile(out / "Petrodek-09-Web.zip", "w") as package:
    package.write(Path(__file__).with_name("play-once.html"), "index.html")
    for device in ["Desktop", "Mobile"]:
        for suffix in ["jpg", "mp4"]:
            f = out / f"Petrodek-09-{device}.{suffix}"
            package.write(f, f.name)

# Review the actual delivery, including both sides of the window reveal.
video = out / "Petrodek-09-Desktop.mp4"
run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-ss",
        "10",
        "-i",
        video,
        "-frames:v",
        "420",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        out / "Petrodek-09-Cutaways.mp4",
    ],
    check=True,
)
run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-i",
        video,
        "-frames:v",
        "180",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        out / "Petrodek-09-Opening.mp4",
    ],
    check=True,
)
sheet = Image.new("RGB", (1920, 1080))
for i, sec in enumerate([0, 2, 4, 6.6, 14.5, 18.8, 23.6, 28, 40.8]):
    data = check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-ss",
            str(sec),
            "-i",
            video,
            "-frames:v",
            "1",
            "-f",
            "image2pipe",
            "-vcodec",
            "png",
            "-",
        ]
    )
    sheet.paste(
        Image.open(BytesIO(data)).resize((640, 360), Image.Resampling.LANCZOS),
        (640 * (i % 3), 360 * (i // 3)),
    )
sheet.save(out / "Petrodek-09-Review.jpg", quality=94)
