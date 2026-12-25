"""Encode each orientation, then pull its poster from the held final frame."""

from pathlib import Path
from PIL import Image
from route import seconds
import subprocess, sys, tempfile, os

out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
vertical = "--portrait" in sys.argv
src = Path("take-v" if vertical else "take")
prefix = out / ("Petrodek-04-" + ("Mobile" if vertical else "Desktop"))


def photo(i, j):
    return src / f"{i}-{j:03}.jpg"


def ff(*args):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *args], check=True
    )


with tempfile.TemporaryDirectory(dir=src) as temp:
    index = 0
    for i, sec in enumerate(seconds):
        length = sec * 15
        fade = [5, 4, 0, 5, 5, 0][i]
        for j in range(length):
            dst = Path(temp) / f"{index:04}.jpg"
            if fade and j >= length - fade:
                u = (j + 1 - length + fade) / (fade + 1)
                with Image.open(photo(i, j)) as a, Image.open(photo(i + 1, 0)) as b:
                    Image.blend(a, b, u * u * (3 - 2 * u)).save(
                        dst, quality=96, subsampling=0
                    )
            else:
                os.link(photo(i, j), dst)
            index += 1
    assert index == 420
    master = str(prefix) + "-Master.mp4"
    opts = [
        "-frames:v",
        "900",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "2",
        "-preset",
        "veryfast",
        "-movflags",
        "+faststart",
    ]
    ff(
        "-threads",
        "2",
        "-framerate",
        "15",
        "-i",
        temp + "/%04d.jpg",
        "-filter_complex_threads",
        "2",
        "-filter_complex",
        "[0:v]format=yuv420p,tpad=stop_mode=clone:stop_duration=2.1,framerate=fps=30:interp_start=0:interp_end=255:flags=0,split=2[master][web]",
        "-map",
        "[master]",
        *opts,
        "-crf",
        "16",
        master,
        "-map",
        "[web]",
        *opts,
        "-b:v",
        "925k",
        "-maxrate",
        "1550k",
        "-bufsize",
        "2400k",
        str(prefix) + ".mp4",
    )
    ff(
        "-threads",
        "2",
        "-ss",
        "29",
        "-i",
        master,
        "-frames:v",
        "1",
        "-q:v",
        "1",
        str(prefix) + ".jpg",
    )
