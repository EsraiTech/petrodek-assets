"""Encode each orientation, then pull its poster from the held final frame."""

from pathlib import Path
from route import seconds
from PIL import Image
import subprocess, sys, tempfile, os

out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
vertical = "--portrait" in sys.argv
src = Path("sharp-v" if vertical else "sharp")
prefix = out / ("Petrodek-08-" + ("Mobile" if vertical else "Desktop"))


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
    assert index == 1170
    # One second easing back to the opening view, then one second held.
    with Image.open(photo(0, 0)) as opening, Image.open(dst) as closing:
        for frame in range(1, 30):
            t = frame / 30
            Image.blend(closing, opening, t * t * (3 - 2 * t)).save(
                Path(temp) / f"{index+frame-1:04}.jpg", quality=97, subsampling=0
            )
    os.link(photo(0, 0), Path(temp) / "1199.jpg")
    master = str(prefix) + "-Master.mp4"
    # Brand both masters and web copies at the final display resolution.
    label = (
        "drawtext=fontfile=/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf:"
        "text=tanklab:fontcolor=white:fontsize=48:x=48:y=42:"
        "borderw=2:bordercolor=0x102a39@0.52:shadowx=1:shadowy=2:shadowcolor=black@0.38"
    )
    opts = [
        "-frames:v",
        "1229",
        "-force_key_frames",
        "6,10,15,19,24",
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
        f"[0:v]format=yuv420p,{label},tpad=stop_mode=clone:stop=29,split=2[master][web]",
        "-map",
        "[master]",
        *opts,
        "-crf",
        "14",
        Path(temp) / "master.mp4",
        "-map",
        "[web]",
        *opts,
        "-crf",
        "20",
        "-maxrate",
        "5500k",
        "-bufsize",
        "9000k",
        Path(temp) / "web.mp4",
    )
    # Copy the first IDR packet to the end. Re-encoding identical inputs
    # independently would allow the rate controller to change fine edges.
    listing = Path(temp) / "repeat.ffconcat"
    for name, target in [("master", master), ("web", str(prefix) + ".mp4")]:
        listing.write_text(f"file {name}.mp4\n" * 2)
        ff(
            "-f",
            "concat",
            "-i",
            listing,
            "-frames:v",
            "1230",
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            target,
        )
    ff(
        "-threads",
        "2",
        "-ss",
        "0",
        "-i",
        master,
        "-frames:v",
        "1",
        "-q:v",
        "1",
        str(prefix) + ".jpg",
    )
