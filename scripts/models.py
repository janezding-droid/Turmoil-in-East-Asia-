import bpy as b, math as m
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'public/assets/models'
for name in ['infantry','sherman','t34','type97','artillery','destroyer','battleship','carrier','fighter','bomber','fort']:
 b.ops.wm.read_factory_settings(use_empty=True)
 palette=[]
 for rgb in [(0.045,.055,.065),(.23,.33,.17),(.47,.58,.32),(.25,.36,.46),(.69,.78,.81),(.96,.7,.22),(.56,.14,.08),(.83,.58,.35)]:
  mat=b.data.materials.new('Enamel');mat.use_nodes=True;mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*rgb,1);mat.diffuse_color=(*rgb,1);palette.append(mat)
 def block(x,y,z,a,d,h,i,ang=0,cyl=False,bev=True):
  if cyl:b.ops.mesh.primitive_cylinder_add(vertices=10,radius=1,depth=2)
  else:b.ops.mesh.primitive_cube_add()
  o=b.context.object;o.location=x,y,z;o.scale=a/2,d/2,h/2;o.rotation_euler=(0,ang,0)
  o.data.materials.append(palette[i]);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
  if bev and not cyl:
   mod=o.modifiers.new('Edges','BEVEL');mod.width=min(a,d,h)*.16;mod.segments=2
 if name=='infantry':
  for x,y in [(0,-1),(-1.45,.8),(1.45,.8)]:
   for f in [-.27,.27]:block(x+f,y,.55,.42,.59,1.1,0,bev=False)
   block(x,y,1.54,1.15,.83,1.22,1);block(x,y,2.36,.77,.73,.72,7,cyl=True);block(x,y,2.79,1.1,1.04,.45,2,cyl=True)
   block(x+.53,y-.42,1.7,.17,.21,2.41,0,.38,bev=False);block(x+.28,y-.44,1.53,.81,.35,.34,2,bev=False)
 elif name in ['sherman','t34','type97']:
  t=['sherman','t34','type97'].index(name);col=[2,1,7][t]
  for f in [-1,1]:
   block(-.6,f,.47,4,.66,.93,0);block(-.55,f,1,4.3,.7,.19,col)
   for j in range(5):
    block(-2.13+.76*j,1.34*f,.45,.57,.11,.57,3,bev=False)
  block(-.5,0,1.22,3.83,1.94,.93-.13*t,col);block(-.33,0,1.97,2.03-.24*t,1.68,.91-.1*t,col,cyl=t!=1)
  block(-.52,0,2.44-.06*t,.68,.74,.23,0,cyl=True)
  block(1.5,0,2,3.4 if t==1 else 2.62,.23,.22,0,-.07);block(-.4,-.84,1.98,.45,.09,.31,5)
  block(-2,0,1.78,.35,1.4,.21,3)
 elif name=='artillery':
  for f in [-1,1]:
   for radius,i in [(1.65,0),(.93,2)]:
    block(0,f*(1.05+i*.09),.83,radius,.37,radius,i)
   block(-1.28,f*.63,.44,2.95,.34,.3,1,-.24)
  block(.18,0,1.5,.25,2.25,1.85,2,-.16);block(.93,0,1.96,4.8,.45,.42,1,-.38);block(3.1,0,2.84,.57,.55,.56,0,-.38)
  block(-.38,0,1.47,.88,.79,.89,1)
 elif name in ['fighter','bomber']:
  block(0,0,.6,5,.78,.86,3);block(.2,0,.6,1.47,6.5,.28,4);block(-1.9,0,.76,.84,2.82,.18,4);block(-2,0,1.11,.88,.16,1.25,6,-.36)
  block(.36,0,1.12,1.29,.65,.61,0);block(2.46,0,.61,.52,.88,.89,5)
  for f in [-1,1]:
   block(.25,2.71*f,.77,.64,.64,.08,6,cyl=True)
   if name=='bomber':block(.68,f*1.55,.55,2.16,.58,.74,3)
   else:block(.49,f*1.73,.47,1.62,.18,.28,0)
 elif name=='fort':
  block(0,0,.36,5,4,.72,3);block(0,0,1,3.7,2.8,1,4)
  for x in [-1.94,1.94]:
   for y in [-1.5,1.5]:block(x,y,1.39,1.11,1.12,1.58,3,cyl=True)
  block(0,0,1.94,1.85,1.65,1.1,3);block(0,0,2.95,.12,.12,1.7,0);block(.56,0,3.43,1,.14,.67,5)
 else:
  block(0,0,.32,7.5,1.59,.62,6);block(0,0,.78,7.9,1.82,.67,3)
  if name=='carrier':
   block(0,0,1.26,8.4,2.7,.32,7);block(0,-.41,1.45,7.98,.096,.07,4)
   for x in [-3,-1,1,3]:block(x,0,1.47,.11,1.36,.07,4,bev=False)
   block(-.5,1.09,1.81,2.5,.58,.99,3);block(-.1,1.09,2.41,.87,.62,.46,4)
  else:
   block(0,0,1.41,3.62,1.36,.63,4);block(.62,0,1.96,1,1.05,.88,3)
   for x in [-1.2,-.5]:block(x,0,2,.43,.71,.86,0,-.12)
   for f in [-1,1]:
    block(f*2.57,0,1.42,.95,1.12,.56,4)
    for y in ([-.2,.2] if name=='battleship' else [0]):block(3.24*f,y,1.65,1.26,.17,.18,0,-f*.17,bev=False)
  block(.5,0 if name!='carrier' else 1.11,2.6,.09,.12,1.67,0);block(.5,0 if name!='carrier' else 1.11,2.94,.98,.12,.1,0)
 for o in list(b.context.scene.objects):
  b.context.view_layer.objects.active=o
  for mod in list(o.modifiers):b.ops.object.modifier_apply(modifier=mod.name)
 b.ops.object.select_all(action='SELECT');b.ops.object.join()
 obj=b.context.object;b.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS');obj.location=(0,0,0)
 obj.data.calc_loop_triangles();print('MODEL',name,len(obj.data.loop_triangles))
 b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_apply=True,export_cameras=False)

