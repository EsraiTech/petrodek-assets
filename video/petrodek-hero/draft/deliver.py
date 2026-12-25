"""Encode each orientation, then pull its poster from the held final frame."""

from pathlib import Path
from route import seconds
from PIL import Image
import subprocess, sys, tempfile, os

out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
vertical = "--portrait" in sys.argv
src = Path("sharp-v" if vertical else "sharp")
prefix = out / ("Petrodek-06-" + ("Mobile" if vertical else "Desktop"))


def photo(i, j):
    return src / f"{i}-{j:03}.jpg"


def ff(*args):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *args], check=True
    )


with tempfile.TemporaryDirectory(dir=src) as temp:
    index = 0
    for i, sec in enumerate(seconds):
        if i == 2:
            # Keep original TankLab frames at native resolution on either side.
            for window, frames in enumerate((150, 120, 150)):
                for sample in range(frames):
                    with Image.open(f"cuts/{window}-{sample:03}.jpg") as cut:
                        if vertical:
                            # Protect the lower border of the oblique entry view.
                            v = min(1, max(0, (95 - sample) / 45)) if window == 0 else 0
                            shift = round(72 * v * v * (3 - 2 * v))
                            crop = cut.crop((420, 0, 1500, 1920))
                            if shift:
                                crop = crop.resize(
                                    (1080 + 2 * shift, 1920 + round(shift * 32 / 9)),
                                    Image.Resampling.LANCZOS,
                                ).crop((shift, 0, 1080 + shift, 1920))
                        else:
                            crop = cut.crop((0, 420, 1920, 1500))
                        crop.save(
                            Path(temp) / f"{index:04}.jpg", quality=97, subsampling=0
                        )
                    index += 1
        length = sec * 30
        for j in range(length):
            dst = Path(temp) / f"{index:04}.jpg"
            os.link(photo(i, j), dst)
            index += 1
    assert index == 1260
    master = str(prefix) + "-Master.mp4"
    opts = [
        "-frames:v",
        "1320",
        "-force_key_frames",
        "13,18,22,27",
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
        "43",
        "-i",
        master,
        "-frames:v",
        "1",
        "-q:v",
        "1",
        str(prefix) + ".jpg",
    )
