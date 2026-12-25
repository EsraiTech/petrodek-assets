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
        file = out / f"Petrodek-07-{device}{suffix}.mp4"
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
            and int(track["nb_frames"]) == 1320
            and float(track["duration"]) == 44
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

        assert digest(0) == digest(1319 / 30), file
        print(file.name, file.stat().st_size, "matching endpoints")
    poster = Image.open(out / f"Petrodek-07-{device}.jpg")
    assert poster.size == size
    poster.verify()
with ZipFile(out / "Petrodek-07-Web.zip", "w") as package:
    package.write(Path(__file__).with_name("play-once.html"), "index.html")
    for device in ["Desktop", "Mobile"]:
        for suffix in ["jpg", "mp4"]:
            f = out / f"Petrodek-07-{device}.{suffix}"
            package.write(f, f.name)

# Review the actual delivery, including both sides of the window reveal.
video = out / "Petrodek-07-Desktop.mp4"
run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-ss",
        "13",
        "-i",
        video,
        "-frames:v",
        "420",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        out / "Petrodek-07-Cutaways.mp4",
    ],
    check=True,
)
sheet = Image.new("RGB", (1600, 1350))
for i, sec in enumerate([13.4, 17.5, 20, 21.8, 22.7, 26.6]):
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
        Image.open(BytesIO(data)).resize((800, 450), Image.Resampling.LANCZOS),
        (800 * (i % 2), 450 * (i // 2)),
    )
sheet.save(out / "Petrodek-07-Review.jpg", quality=94)
