"""Blender 4.3+ timeline builder. No render starts implicitly.
blender -b --python build_blender_timeline.py -- --assets /path/to/glbs --output /path/to/hero.blend
Add --layout-only to save a CAMERA/LIGHT/MARKER rig while model bindings remain pending.
Camera coordinates are Three.js Y-up metres. GLBs use Blender's built-in glTF conversion.
"""
import argparse,json,sys,math
from pathlib import Path
import bpy
from mathutils import Vector

def cubic(points,t):
    a,b,c,d=map(Vector,points);u=1-t
    return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d

def convert(v):return Vector((v[0],-v[2],v[1]))

def build(spec,asset_dir,output,layout_only=False):
    missing=[k for k,v in spec['assets'].items() if not (asset_dir/v['file']).is_file()]
    if missing and not layout_only:raise RuntimeError('Missing reviewed GLBs: '+', '.join(missing)+'. Supply them or use --layout-only; no placeholder meshes will be rendered.')
    if output.exists():raise FileExistsError('Choose a new output path; existing files are preserved: '+str(output))
    scene=bpy.data.scenes.new('Petrodek Hero Rev01');scene['layout_only']=layout_only;scene['missing_assets']=','.join(missing)
    scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
    scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=True
    scene.render.fps=spec['fps'];scene.frame_start=spec['frame_start'];scene.frame_end=spec['frame_end']
    scene.render.resolution_x,scene.render.resolution_y=spec['resolution'];scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=False
    scene.render.filepath=str(output.parent/'frames'/'Petrodek_');scene.view_settings.view_transform='AgX'
    world=bpy.data.worlds.new('Petrodek studio sky');world.use_nodes=True;world.node_tree.nodes['Background'].inputs['Color'].default_value=(.58,.67,.73,1);world.node_tree.nodes['Background'].inputs['Strength'].default_value=.35;scene.world=world
    stage_collections={};bindings={}
    for name,offset in spec['stages'].items():
        col=bpy.data.collections.new('Stage · '+name);scene.collection.children.link(col);stage_collections[name]=col
        sun_data=bpy.data.lights.new(name+' · soft key','AREA');sun_data.energy=4500 if name=='tank' else 700;sun_data.shape='DISK';sun_data.size=25 if name=='tank' else 4
        light=bpy.data.objects.new(sun_data.name,sun_data);col.objects.link(light);light.location=Vector(offset)+Vector((3,-4,15 if name=='tank' else 5));light.rotation_euler=(Vector(offset)-light.location).to_track_quat('-Z','Y').to_euler()
    for key,asset in spec['assets'].items():
        stage=next(s['stage'] for s in spec['shots'] if key in s['assets']);col=stage_collections[stage];offset=Vector(spec['stages'][stage])+convert(asset.get('placement',[0,0,0]))
        root=bpy.data.objects.new('ASSET · '+key,None);root['source_file']=asset['file'];root['production_note']=asset['note'];col.objects.link(root);root.location=offset;bindings[key]=root
        file=asset_dir/asset['file']
        if file.exists():
            before=set(bpy.data.objects)
            # glTF imports into the active window's scene. Move its created objects
            # into this new scene without modifying existing user objects.
            bpy.ops.import_scene.gltf(filepath=str(file))
            imported=set(bpy.data.objects)-before
            for obj in imported:
                for old in list(obj.users_collection):old.objects.unlink(obj)
                col.objects.link(obj)
                if obj.parent not in imported:obj.parent=root
        else:root['binding_status']='MISSING — layout marker only, not geometry'
    # Visibility is keyed at every shot boundary. Dedicated cutaway asset owns the
    # visual aperture; this builder never turns intact rubber transparent.
    for key,root in bindings.items():
        descendants=[root]+list(root.children_recursive)
        for shot in spec['shots']:
            visible=key in shot['assets']
            for obj in descendants:
                obj.hide_render=not visible;obj.hide_viewport=not visible
                for prop in ['hide_render','hide_viewport']:obj.keyframe_insert(data_path=prop,frame=shot['start'])
    for shot in spec['shots']:
        data=bpy.data.cameras.new('CAM '+shot['id']+' · '+shot['title']);data.lens=shot['lens'];data.clip_start=.005;data.clip_end=250
        camera=bpy.data.objects.new(data.name,data);scene.collection.objects.link(camera);camera.rotation_mode='QUATERNION'
        offset=Vector(spec['stages'][shot['stage']]);last=None
        for frame in range(shot['start'],shot['end']+1):
            t=(frame-shot['start'])/(shot['end']-shot['start']);t=t*t*(3-2*t)
            camera.location=offset+convert(cubic(shot['position'],t));target=offset+convert(cubic(shot['target'],t));q=(target-camera.location).to_track_quat('-Z','Y')
            if last is not None and q.dot(last)<0:q.negate()
            camera.rotation_quaternion=q;last=q.copy();camera.keyframe_insert(data_path='location',frame=frame);camera.keyframe_insert(data_path='rotation_quaternion',frame=frame)
        marker=scene.timeline_markers.new(shot['id']+' · '+shot['title'],frame=shot['start']);marker.camera=camera
        if camera.animation_data:
            for fc in camera.animation_data.action.fcurves:
                for point in fc.keyframe_points:point.interpolation='LINEAR'
    text=bpy.data.texts.new('READ ME · Petrodek hero');text.write('40 seconds / 1200 frames / 30 fps. '+('LAYOUT ONLY: missing model bindings are empties. Do not render as final. ' if layout_only else '')+'Read playback-script.md and timeline.json. Review imported origins, materials, stage alignment, lens framing and cutaway geometry before rendering. No product geometry has been fabricated by this rig. Do not interpret the contact pose as engineering certification.')
    if bpy.context.window:bpy.context.window.scene=scene
    scene.camera=next(m.camera for m in scene.timeline_markers if m.frame==1);scene.frame_set(1)
    output.parent.mkdir(parents=True,exist_ok=True);bpy.ops.wm.save_as_mainfile(filepath=str(output))
    report={'scene':scene.name,'frames':[scene.frame_start,scene.frame_end],'fps':scene.render.fps,'shots':len(scene.timeline_markers),'cameras':sum(o.type=='CAMERA' for o in scene.objects),'missing_assets':missing,'layout_only':layout_only,'rendered':False}
    output.with_suffix('.checks.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))

if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    parser=argparse.ArgumentParser();parser.add_argument('--assets',type=Path,required=True);parser.add_argument('--output',type=Path,required=True);parser.add_argument('--layout-only',action='store_true');parser.add_argument('--timeline',type=Path,default=Path(__file__).with_name('timeline.json'));opt=parser.parse_args(args)
    build(json.loads(opt.timeline.read_text()),opt.assets,opt.output,opt.layout_only)
