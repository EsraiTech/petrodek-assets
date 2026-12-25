"""Encode each orientation, then pull its poster from the held final frame."""

from pathlib import Path
from route import seconds
import subprocess, sys, tempfile, os

out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
vertical = "--portrait" in sys.argv
src = Path("sharp-v" if vertical else "sharp")
prefix = out / ("Petrodek-05-" + ("Mobile" if vertical else "Desktop"))


def photo(i, j):
    return src / f"{i}-{j:03}.jpg"


def ff(*args):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *args], check=True
    )


with tempfile.TemporaryDirectory(dir=src) as temp:
    index = 0
    for i, sec in enumerate(seconds):
        length = sec * 30
        for j in range(length):
            dst = Path(temp) / f"{index:04}.jpg"
            os.link(photo(i, j), dst)
            index += 1
    assert index == 840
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
        "30",
        "-i",
        temp + "/%04d.jpg",
        "-filter_complex_threads",
        "2",
        "-filter_complex",
        "[0:v]format=yuv420p,tpad=stop_mode=clone:stop=60,split=2[master][web]",
        "-map",
        "[master]",
        *opts,
        "-crf",
        "14",
        master,
        "-map",
        "[web]",
        *opts,
        "-crf",
        "20",
        "-maxrate",
        "5500k",
        "-bufsize",
        "9000k",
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
