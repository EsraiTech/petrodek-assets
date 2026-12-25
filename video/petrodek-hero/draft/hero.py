"""Play-once exterior to roof edit. Run in a separate --hero export folder."""

import sys
import numpy as np
import moderngl as gl
from PIL import Image
from route import vec, norm, view, path, smooth, seconds

ctx = gl.create_standalone_context(backend="egl")
portrait = "--portrait" in sys.argv
test = len(sys.argv) == 1 or sys.argv[1] == "test"
W, H = (640, 360) if test else (1920, 1080)
if portrait:
    W, H = H, W
sun = norm(vec(0.46, 1, 0.35))
light = np.diag([1 / 20, 1 / 20, -1 / 32, 1]) @ view(
    vec(0, 6, 0) + sun * 0.01, vec(0, 6, 0)
)
shadow = ctx.depth_texture((4096, 4096))
shadow.compare_func = "<="
sf = ctx.framebuffer(depth_attachment=shadow)
sp = ctx.program(
    vertex_shader="""#version 330
uniform mat4 light;in vec3 pos;void main(){gl_Position=light*vec4(pos,1);}""",
    fragment_shader="""#version 330
void main(){}""",
)
p = ctx.program(
    vertex_shader="""#version 330
uniform mat4 vp;in vec3 pos,n,c;out vec3 V,N,C;
void main(){V=pos;N=n;C=c;gl_Position=vp*vec4(pos,1);}""",
    fragment_shader="""#version 330
in vec3 V,N,C;out vec4 frag;uniform vec3 eye,sun;uniform mat4 light;uniform sampler2DShadow sm;
void main(){
 vec3 b=normalize(eye-V),a=normalize(N);if(dot(a,b)<0.)a=-a;
 vec3 loc=(light*vec4(V+.009*a,1)).xyz*.5+.5;
 float direct=texture(sm,loc-vec3(0,0,.0001));
 if(V.y<0.)direct=1.;
 vec3 r=reflect(-b,a);float key=max(0.,dot(a,sun));
 float spec=pow(max(0.,dot(r,sun)),24.)*direct+.44*pow(max(0.,1.-abs(r.y-.28)),10.);
 vec3 base=length(C)>1.2?mix(C,vec3(.66,.72,.77),.52):C;
 vec3 diffuse=vec3(.48,.56,.64)+.14*a.y+vec3(.50,.43,.33)*key*direct;
 frag=vec4(base*diffuse+(.065+.27*base)*spec+.09*pow(1.-max(0.,dot(a,b)),3.),1);
}""",
)
for pr in [sp, p]:
    pr["light"].write(light.T.astype("f").tobytes())
p["sun"] = tuple(sun)
p["sm"] = 0
fb = ctx.simple_framebuffer((W, H))
meshes = {}
sf.use()
sf.clear()
ctx.enable(gl.DEPTH_TEST)
for name in ["overview", "gauge", "seal-detail"]:
    a = np.fromfile(name + ".bin", "f").reshape(-1, 3, 9)
    if name == "overview":
        # Surround the foundation with a matte apron in the exterior shot.
        corners = (
            [(-500, -500), (-500, 500), (500, 500), (500, -500)]
            if portrait
            else [(-90, -90), (-90, 90), (90, 90), (90, -90)]
        )
        floor = np.array(
            [[x, -0.02, z, 0, 1, 0, 0.49, 0.49, 0.46] for x, z in corners], dtype="f"
        )
        a = np.concatenate([a, floor[[[0, 1, 2], [0, 2, 3]]]])
    buf = ctx.buffer(a)
    ctx.vertex_array(sp, [(buf, "3f 24x", "pos")]).render()
    meshes[name] = ctx.vertex_array(p, [(buf, "3f 3f 3f", "pos", "n", "c")])
    if name == "overview":
        x, y, z = a[:, 0, :3].T
        close = a[
            ((x < -9) & (z > -4) & (z < 11) & (y > 5))
            | (np.ptp(a[:, :, :3], axis=1).max(1) > 1)
        ]
        meshes["close"] = ctx.vertex_array(
            p, [(ctx.buffer(close), "3f 3f 3f", "pos", "n", "c")]
        )
fb.use()
shadow.use(0)


def draw(i, t):
    eye, target, lens = path(i, t)
    # Give the portrait frame extra height and keep the tank in shot.
    if portrait:
        lens *= [1.54 - 0.14 * smooth((t - 0.52) * 2.1), 1.54, 1.02, 1.54, 1.52, 1.12][
            i
        ]
    f = lens / 18
    m = np.array(
        [
            [f, 0, 0, 0],
            [0, f * W / H, 0, 0],
            [0, 0, -1.0002 if portrait else -1.002, -0.32],
            [0, 0, -1, 0],
        ]
    ) @ view(eye, target)
    p["vp"].write(m.T.astype("f").tobytes())
    p["eye"] = tuple(eye)
    fb.clear(0.68, 0.80, 0.87)
    close = i in [1, 2, 3]
    meshes["close" if close else "overview"].render()
    meshes["gauge"].render()
    if close:
        meshes["seal-detail"].render()
    return Image.frombytes("RGB", (W, H), fb.read()).transpose(
        Image.Transpose.FLIP_TOP_BOTTOM
    )


for i, sec in enumerate(seconds):
    if not test and str(i) not in sys.argv[1]:
        continue
    count = 5 if test else sec * 15
    for j in range(count):
        im = draw(i, j / (count - 1))
        im.save(
            (("test" if test else "take") + ("-v" if portrait else ""))
            + f"/{i}-{j:03}.jpg",
            quality=94,
            subsampling=0,
        )
    print(i, flush=True)
