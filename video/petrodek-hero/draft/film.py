import numpy as np, moderngl as gl, sys, math
from PIL import Image

ctx = gl.create_standalone_context(backend="egl")
W, H = 1280, 720
p = ctx.program(
    vertex_shader="""#version 330
in vec3 pos,n,c;uniform mat4 mat;out vec3 v,N,C;
void main(){v=pos;N=n;C=c;gl_Position=mat*vec4(pos,1);}
""",
    fragment_shader="""#version 330
in vec3 v,N,C;out vec4 color;uniform vec3 eye;uniform int cut;
void main(){
if(cut==1 && v.z>.42)discard;

if(cut==2 && abs(v.z)>1.5 && v.y>0.1)discard;
vec3 a=normalize(N),b=normalize(eye-v);if(dot(a,b)<0.)a=-a;
vec3 r=reflect(-b,a);float key=max(0.,dot(a,normalize(vec3(-.55,.82,.46))));
float spec=pow(max(0.,dot(r,normalize(vec3(-.5,.5,.75)))),14.)+.45*pow(max(0.,1.-abs(r.y-.35)),12.);
vec3 base=C;if(length(C) > 1.2)base=mix(C,vec3(.64,.71,.76),.58);
vec3 result=base*(vec3(.48,.54,.61)+.19*a.y+vec3(.62,.57,.50)*key)+(.06+.22*base)*spec+.09*pow(1.-max(0.,dot(a,b)),3.);
if(cut==2 && v.y<-.75944)result=mix(result,vec3(.04,.29,.35),.48);
color=vec4(result,1);}
""",
)
q = ctx.program(
    vertex_shader="""#version 330
out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}
""",
    fragment_shader="""#version 330
in vec2 uv;out vec4 col;uniform sampler2D rgb,d;uniform float near;
float Z(vec2 u){return near/(1.000001-texture(d,u).x);}
void main(){vec3 c=texture(rgb,uv).rgb;float z=Z(uv);float ao=0.;
if(texture(d,uv).x>=1.)c=mix(vec3(.34,.45,.51),vec3(.84,.89,.90),uv.y);
else for(int i=0;i<16;i++){float a=float(i)*2.4;float f=2.+float(i)*.95;float h=(z-Z(uv+vec2(cos(a),sin(a))*f/vec2(1280,720)))/z;ao+=smoothstep(.002,.017,h)*(1.-smoothstep(.04,.18,h));}
col=vec4(c*(1.-ao*.044)*(1.-.36*dot(uv-.5,uv-.5)),1);}
""",
)
tex = ctx.texture((W, H), 4)
depth = ctx.depth_texture((W, H))
depth.compare_func = ""
f = ctx.framebuffer([tex], depth)
post = ctx.simple_framebuffer((W, H))
screen = ctx.vertex_array(q, [])
q["d"] = 1


def vec(*x):
    return np.array(x, float)


def unit(x):
    return x / np.linalg.norm(x)


def R(r, y, t=0):
    return vec(-0.97663 * r + 0.21491 * t, y, 0.21491 * r + 0.97663 * t)


DROP = (68 - 40) * 0.112

def shot(i, t):
    mix = lambda a, b: a + (b - a) * t
    if i == 0:
        return R(mix(-5, 10), mix(65, 20), mix(-7, -4)), R(mix(0, 14), 9 - DROP, -1.8), 35
    if i == 1:
        return (
            R(mix(12.5, 14.12), mix(12.36, 10.02) - DROP, mix(-4, -1.8)),
            R(14.85, 9.51 - DROP, mix(-2.3, -1)),
            45,
        )
    if i == 2:
        return (
            R(mix(13.32, 12.15), mix(7.19, 7.47), mix(1.8, 1.65)),
            R(13.75, mix(6.56, 6.75)),
            40,
        )
    if i == 3:
        return (
            R(12.15, mix(7.47, 15.52), 1.65),
            R(13.75, mix(6.75, 13.68)),
            40,
        )
    if i == 4:
        return (
            vec(0.48 - 0.56 * t, 0.33 - 0.55 * t, 2.02),
            vec(-0.09, -0.14 - 0.29 * t, 0.26),
            42,
        )
    if i == 5:
        return (
            vec(0.56 - 0.36 * t, -0.82 - 0.24 * t, 1.86),
            vec(0.065, -1.18 - 0.07 * t, 0),
            40,
        )
    if i == 6:
        return (vec(mix(0.90, 0.18), mix(0.78, 0.40), mix(1.68, 4.49)),
                vec(-0.10, mix(0.34, -0.07), mix(0.88, 1.35)), 33)
    return vec(0.72 - 1.44 * t, 1.28, 3.75), vec(0, 0.93, 0), 40


def frame(i, t):
    eye, at, lens = shot(i, t)
    z = unit(eye - at)
    x = unit(np.cross([0, 1, 0], z))
    y = np.cross(z, x)
    M = np.eye(4)
    M[:3, :3] = [x, y, z]
    M[:3, 3] = -M[:3, :3] @ eye
    near = 0.16
    F = lens / 18
    P = np.array(
        [[F, 0, 0, 0], [0, F * W / H, 0, 0], [0, 0, -1.0002, -2 * near], [0, 0, -1, 0]]
    )
    p["mat"].write((P @ M).T.astype("f").tobytes())
    p["eye"] = tuple(eye)
    p["cut"] = {4: 1, 5: 1, 6: 2}.get(i, 0)
    f.use()
    f.clear()
    ctx.enable(gl.DEPTH_TEST)
    for v in va:
        v.render()
    post.use()
    ctx.disable(gl.DEPTH_TEST)
    tex.use(0)
    depth.use(1)
    q["near"] = near
    screen.render(vertices=3)
    return Image.frombytes("RGB", (W, H), post.read()).transpose(
        Image.Transpose.FLIP_TOP_BOTTOM
    )


preview = len(sys.argv) == 1
if preview:
    sheet = Image.new("RGB", (1152, 8 * 216))
for i, files in enumerate(
    ["wide gauge", "near seal-detail gauge", "near seal-detail gauge", "near seal-detail gauge", "shoe shunt", "shoe shunt", "foam sec", "legs"]
):
    if not preview and str(i) not in sys.argv[1]:
        continue
    va = []
    for name in files.split():
        a = np.fromfile(name + ".bin", "f").reshape(-1, 3, 9)
        if name == "shoe":
            # Continue the section's shell and lower deck past the shunt contact and mounting bracket.
            x, y, z = a[:, :, :3].transpose(2, 0, 1)
            y[(x < -0.279) & (y < -1.178)] = -1.70
            x[(x > 0.452) & (y < -0.9)] = 0.80
        if name == "shunt":
            a[:, :, 2] += 0.31
        if name == "foam":
            # The shared JT02 set replaces exposed primary-only fasteners.
            # Resolve the coincident casing and foam cut faces for the camera.
            cap = (a[:, :, 2].min(axis=1) > 1.4999) & (a[:, 0, 6] > 0.99)
            a[cap, :, 2] += 0.0001
            shell = a[:, :, 0].max(axis=1) < -0.2799
            a[shell, :, 1] = np.where(a[shell, :, 1] > 0.24, 0.76, a[shell, :, 1])
            a = a[shell | (a[:, :, 1].max(axis=1) <= 0.131401)]
        if name == "sec":
            # Develop the tank sector onto the straight Octacore review section.
            # Keep the 50 mm rim flange centred at x=35 mm along its length.
            x, y, z, nx, ny, nz = a.transpose(2, 0, 1)[:6]
            angle = np.arctan2(z, 14.72 - x)
            x[:] = 14.72 - np.hypot(14.72 - x, z)
            z[:] = 14.71 * angle + 0.115
            nx[:], nz[:] = (nx*np.cos(angle) - nz*np.sin(angle),
                            nx*np.sin(angle) + nz*np.cos(angle))
            # Gasket underside at the top of the 2E flat.
            y += 0.1314 - 0.126
        if name == "near":
            X, Y, Z = a[:, 0, :3].T
            a = a[
                (np.ptp(a[:, :, :3], axis=1).max(1) > 1)
                | ((Z > -4) & (Z < 11) & (X < -9) & (Y > 5.0))
            ]
        va.append(ctx.vertex_array(p, [(ctx.buffer(a), "3f 3f 3f", "pos", "n", "c")]))
    count = 3 if preview else [90, 75, 60, 75, 45, 45, 105, 105][i]
    for j in range(count):
        t = j / (count - 1)
        t = min(1, t * 1.13) if i == 7 else t
        im = frame(i, t * t * (3 - 2 * t))
        if preview:
            sheet.paste(im.resize((384, 216)), (384 * j, 216 * i))
        else:
            im.save("frames/%d-%03d.jpg" % (i, j), quality=94, subsampling=0)
    for v in va:
        v.release()
    print(i, flush=True)
if preview:
    sheet.save("/tmp/sheet.jpg", quality=93)
