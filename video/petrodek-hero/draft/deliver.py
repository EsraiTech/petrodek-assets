"""Encode each orientation, then pull its poster from the held final frame."""

from pathlib import Path
from route import seconds
from PIL import Image, ImageFont, ImageDraw
import subprocess, sys, tempfile
from io import BytesIO

out = Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True, parents=True)
vertical = "--portrait" in sys.argv
src = Path("sharp-v" if vertical else "sharp")
prefix = out / ("Petrodek-09-" + ("Mobile" if vertical else "Desktop"))


def photo(i, j):
    return src / f"{i}-{j:03}.jpg"


def ff(*args):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *args], check=True
    )


def jpeg(image):
    data = BytesIO()
    image.save(data, format="JPEG", quality=97, subsampling=0)
    return data.getvalue()


def frames_for_encoder():
    # Stream the unbranded originals and crops to avoid a second set of stills.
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
                        yield jpeg(crop)
                    index += 1
        length = sec * 30
        for j in range(length):
            dst = photo(i, j)
            yield dst.read_bytes()
            index += 1
    assert index == 1170
    # One second easing back to the opening view, then one second held.
    with Image.open(photo(0, 0)) as opening, Image.open(dst) as closing:
        for frame in range(1, 30):
            t = frame / 30
            yield jpeg(Image.blend(closing, opening, t * t * (3 - 2 * t)))
    yield photo(0, 0).read_bytes()


with tempfile.TemporaryDirectory(dir=src) as temp:
    master = str(prefix) + "-Master.mp4"
    # Brand both masters and web copies at the final display resolution.
    font = Path(__file__).resolve().parent / "fonts/InstrumentSerif-Regular.ttf"
    if not font.is_file():
        raise FileNotFoundError(font)
    # Draw the contour at 4x resolution and punch out the glyph interiors.
    face = ImageFont.truetype(str(font), 56 * 4)
    text = "Petrodek Tanklab"
    label = Image.new("RGBA", (400 * 4, 80 * 4))
    pen = ImageDraw.Draw(label)
    # A fine outside highlight keeps the contour visible over dark steel.
    for width, color in [(9, "#f5fafcaf"), (6, "#142c3aff")]:
        pen.text(
            (10, 10),
            text,
            anchor="lt",
            font=face,
            fill=(0, 0, 0, 0),
            stroke_width=width,
            stroke_fill=color,
        )
    label = label.resize((400, 80), Image.Resampling.LANCZOS)
    label_path = Path(temp) / "outline.png"
    label.save(label_path)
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
    command = [
        "ffmpeg",
        "-nostdin",
        "-y",
        "-loglevel",
        "error",
        "-threads",
        "2",
        "-f",
        "image2pipe",
        "-c:v",
        "mjpeg",
        "-framerate",
        "30",
        "-i",
        "pipe:0",
        "-i",
        label_path,
        "-filter_complex_threads",
        "2",
        "-filter_complex",
        "[0:v]format=yuv420p[base];[base][1:v]overlay=48:42:repeatlast=1,tpad=stop_mode=clone:stop=29,split=2[master][web]",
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
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for data in frames_for_encoder():
            encoder.stdin.write(data)
        encoder.stdin.close()
        if encoder.wait():
            raise subprocess.CalledProcessError(encoder.returncode, command)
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
