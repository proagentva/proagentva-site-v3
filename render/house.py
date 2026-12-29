import bpy, math, sys, random, json
import numpy as np
from mathutils import Vector, Matrix
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
A=dict(a.split('=') for a in argv)
random.seed(4);rng=np.random.default_rng(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=S.collection
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4) for c in v)+(1,)
def mat(name,col='#808080',rough=.6,metal=0,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def nodes(m): return m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def bump(m,h,strength=.5,dist=.02):
    n,l,b=nodes(m);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=strength;bp.inputs['Distance'].default_value=dist;l.new(h,bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
def obj(name,v,f,m,uv=None,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(x) for x in v],[],f)
    if uv is not None:
        u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.asarray(uv,dtype=np.float32).ravel())
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(name,me);C.objects.link(o)
    if m: me.materials.append(m)
    return o
BF=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def box(x0,x1,y0,y1,z0,z1,m,bev=0,name='box'):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    o=obj(name,v,BF,m)
    me=o.data;me.validate();import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    if bev:
        md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=2
    return o
def cyl(p0,p1,r,m,r1=None,n=20):
    p0,p1=Vector(p0),Vector(p1);d=p1-p0;L=d.length;q=d.to_track_quat('Z','Y').to_matrix();r1=r if r1 is None else r1
    v=[];f=[]
    for k,(rr,z) in enumerate(((r,0),(r1,L))):
        for i in range(n):
            a=2*math.pi*i/n;v.append(p0+q@Vector((rr*math.cos(a),rr*math.sin(a),z)))
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]
    return obj('cyl',v,f,m,smooth=False)
# ---------- materials
siding=mat('siding','#B9BCBB',.62)
n,l,b=nodes(siding);g=n.new('ShaderNodeNewGeometry');sp=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Position'],sp.inputs[0])
mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=1/.145;l.new(sp.outputs['Z'],mu.inputs[0]);fr=n.new('ShaderNodeMath');fr.operation='FRACT';l.new(mu.outputs[0],fr.inputs[0])
inv=n.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;l.new(fr.outputs[0],inv.inputs[1]);bump(siding,inv.outputs[0],1.0,.03)
trim=mat('trim','#E6E4DF',.45);door=mat('door','#E2541B',.35,Coat_Weight=.5);conc=mat('conc','#7d7b77',.8);wood=mat('wood','#5b4a3d',.5)
nz=conc.node_tree.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=40;bump(conc,nz.outputs[0],.4,.01)
roof=mat('roof','#33363a',.75)
n,l,b=nodes(roof);uvn=n.new('ShaderNodeUVMap');br=n.new('ShaderNodeTexBrick');l.new(uvn.outputs[0],br.inputs['Vector'])
br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=.32;br.inputs['Row Height'].default_value=.15;br.inputs['Mortar Size'].default_value=.008
br.inputs['Color1'].default_value=lin('#2c2f33');br.inputs['Color2'].default_value=lin('#474b50');br.inputs['Mortar'].default_value=lin('#101113');l.new(br.outputs['Color'],b.inputs['Base Color'])
sx=n.new('ShaderNodeSeparateXYZ');l.new(uvn.outputs[0],sx.inputs[0]);m1=n.new('ShaderNodeMath');m1.operation='MULTIPLY';m1.inputs[1].default_value=1/.15;l.new(sx.outputs['Y'],m1.inputs[0]);f1=n.new('ShaderNodeMath');f1.operation='FRACT';l.new(m1.outputs[0],f1.inputs[0]);bump(roof,f1.outputs[0],.9,-.025)
grassm=mat('grass','#4d6b34',.7,Subsurface_Weight=0.0);soil=mat('soil','#2a3020',.95)
leafm=mat('leaf','#A9512A',.6);hedge=mat('hedge','#39502c',.6);bark=mat('bark','#3d332b',.9);dark=mat('dark','#121315',.7);metal=mat('metal','#1c1d20',.35,.8)
n,l,b=nodes(leafm);oi=n.new('ShaderNodeNewGeometry');cr=n.new('ShaderNodeValToRGB');l.new(oi.outputs['Random Per Island'],cr.inputs[0]);cr.color_ramp.elements[0].color=lin('#7d2f17');cr.color_ramp.elements[1].color=lin('#D98A3A');l.new(cr.outputs[0],b.inputs['Base Color'])
glass=bpy.data.materials.new('glass');glass.use_nodes=True;n=glass.node_tree.nodes;l=glass.node_tree.links;n.remove(n['Principled BSDF'])
tr=n.new('ShaderNodeBsdfTransparent');gl=n.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.03;mx=n.new('ShaderNodeMixShader');fz=n.new('ShaderNodeFresnel');fz.inputs[0].default_value=1.45;l.new(fz.outputs[0],mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(gl.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],n['Material Output'].inputs[0])
wallin=mat('wallin','#D9C3A4',.8);floorin=mat('floorin','#7a5436',.4);curtain=mat('curtain','#EADFCB',.9,Transmission_Weight=0.0)
n,l,b=nodes(curtain);tl=n.new('ShaderNodeBsdfTranslucent');tl.inputs[0].default_value=lin('#F1E2C6');mx=n.new('ShaderNodeMixShader');mx.inputs[0].default_value=.55;l.new(b.outputs[0],mx.inputs[1]);l.new(tl.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],n['Material Output'].inputs[0])
furn=mat('furn','#4a3526',.5);sofa=mat('sofa','#46505a',.9);person=mat('person','#15120f',.9);art=mat('art','#8c5a3c',.6)
street=mat('street','#17181a',.4)
n,l,b=nodes(street);tc=n.new('ShaderNodeNewGeometry');n1=n.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=.38;n1.inputs['Detail'].default_value=5;l.new(tc.outputs['Position'],n1.inputs['Vector']);r1=n.new('ShaderNodeMapRange');r1.inputs[1].default_value=.42;r1.inputs[2].default_value=.60;r1.inputs[3].default_value=.045;r1.inputs[4].default_value=.42;l.new(n1.outputs[0],r1.inputs[0]);l.new(r1.outputs[0],b.inputs['Roughness'])
n2=n.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=95;l.new(tc.outputs['Position'],n2.inputs['Vector']);mm=n.new('ShaderNodeMath');mm.operation='MULTIPLY';l.new(n2.outputs[0],mm.inputs[0]);l.new(r1.outputs[0],mm.inputs[1]);bump(street,mm.outputs[0],.75,.012)
# ---------- walls with openings
def wall(axis,at,u0,u1,z0,z1,holes,m,t=.2,top=None):
    """vertical wall. axis 'y': plane y=at spanning x; axis 'x': plane x=at spanning y. holes (u0,u1,z0,z1)"""
    us=sorted({u0,u1,*[h[0] for h in holes],*[h[1] for h in holes]});zs=sorted({z0,z1,*[h[2] for h in holes],*[h[3] for h in holes]})
    for i in range(len(us)-1):
        for j in range(len(zs)-1):
            a,b2,c,d=us[i],us[i+1],zs[j],zs[j+1]
            if any(h[0]<=a and b2<=h[1] and h[2]<=c and d<=h[3] for h in holes): continue
            if axis=='y': box(a,b2,at,at+t,c,d,m)
            else: box(at,at+t,a,b2,c,d,m)
def window(xc,w,z0,z1,y,cols=2,rows=2,panes=1,cur=True):
    x0,x1=xc-w/2,xc+w/2;tw=.13
    box(x0-tw,x0,y-.05,y+.05,z0-tw*.6,z1+tw,trim,.008);box(x1,x1+tw,y-.05,y+.05,z0-tw*.6,z1+tw,trim,.008)
    box(x0-tw-.05,x1+tw+.05,y-.08,y+.05,z1,z1+tw+.05,trim,.008);box(x0-tw-.05,x1+tw+.05,y-.14,y+.05,z0-tw,z0,trim,.008)
    pw=w/panes
    for p in range(panes):
        a,b2=x0+p*pw,x0+(p+1)*pw
        for (u0,u1) in ((a,a+.05),(b2-.05,b2)): box(u0,u1,y+.03,y+.09,z0,z1,trim)
        for (v0,v1) in ((z0,z0+.06),(z1-.06,z1),((z0+z1)/2-.03,(z0+z1)/2+.03)): box(a,b2,y+.03,y+.09,v0,v1,trim)
        for c in range(1,cols): u=a+pw*c/cols;box(u-.011,u+.011,y+.05,y+.075,(z0+z1)/2,z1,trim)
        zz=(z0+z1)/2;v=zz+(z1-zz)/2;box(a,b2,y+.05,y+.075,v-.011,v+.011,trim)
    obj('gl',[(x0,y+.06,z0),(x1,y+.06,z0),(x1,y+.06,z1),(x0,y+.06,z1)],[(0,1,2,3)],glass)
    if cur:
        for s in(-1,1):
            cw=w*.2;N=36;vs=[];fs=[]
            for i in range(N+1):
                t=i/N;x=(x0-.05+t*cw) if s<0 else (x1+.05-t*cw);yy=y+.3+.035*math.sin(t*math.pi*9)
                vs+=[(x,yy,z0-.25),(x,yy,z1+.12)]
            fs=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(N)];obj('cur',vs,fs,curtain,smooth=True)
WH=5.8
# window definitions: x centre, width, z0, z1
wl=(-3.05,2.1,1.35,2.95);u1=(-3.55,1.15,3.95,5.35);u2=(-1.25,1.15,3.95,5.35);gr=(2.9,2.7,1.15,2.85);gu=(2.9,1.9,3.85,5.3)
H=lambda w:(w[0]-w[1]/2,w[0]+w[1]/2,w[2],w[3])
dr=(-.72,.32,.45,2.65)
wall('y',0,-5,.8,0,WH,[H(wl),H(u1),H(u2),dr],siding)
wall('x',-5,0,8,0,WH,[],siding);wall('x',4.8,-1.2,8,0,WH,[],siding);wall('x',.8,-1.2,0,0,WH,[],siding);box(-5,5,7.8,8,0,WH,siding)
wall('y',-1.2,.8,5,0,WH,[H(gr),H(gu)],siding)
# gable triangle on cross gable
pk=WH+2.15
obj('gab',[(.8,-1.2,WH),(5,-1.2,WH),(2.9,-1.2,pk)],[(0,1,2)],siding)
# side gable triangles
for x in(-5,5): obj('gs',[(x,0,WH),(x,8,WH),(x,4,WH+2.9)],[(0,1,2)],siding)
def slope(p0,p1,p2,p3,th=.14,m=None):
    """roof quad p0->p1 along eave, p3->p2 along ridge"""
    P=[Vector(p) for p in(p0,p1,p2,p3)];nrm=(P[1]-P[0]).cross(P[3]-P[0]).normalized()
    if nrm.z<0:nrm=-nrm
    e=(P[1]-P[0]).normalized();up=(P[3]-P[0]);up=(up-e*up.dot(e)).normalized();
    top=[p+nrm*th for p in P];uv=[((p-P[0]).dot(e),(p-P[0]).dot(up)) for p in P]
    obj('roof',top,[(0,1,2,3)],roof,uv);v=P+top
    obj('roofe',v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(3,2,1,0)],trim)
ov=.45;k=2.9/4
slope((-5-ov,-ov,WH-ov*k),(5+ov,-ov,WH-ov*k),(5+ov,4,WH+2.9),(-5-ov,4,WH+2.9));slope((5+ov,8+ov,WH-ov*k),(-5-ov,8+ov,WH-ov*k),(-5-ov,4,WH+2.9),(5+ov,4,WH+2.9))
kk=2.15/2.1;yb=3.0
slope((.8-ov,yb,WH-ov*kk),(.8-ov,-1.2-ov,WH-ov*kk),(2.9,-1.2-ov,pk),(2.9,yb,pk));slope((5+ov,-1.2-ov,WH-ov*kk),(5+ov,yb,WH-ov*kk),(2.9,yb,pk),(2.9,-1.2-ov,pk))
# attic window (round-ish) + gable trim
for a in range(24):
    t0=2*math.pi*a/24;t1=2*math.pi*(a+1)/24
    cyl((2.9+.33*math.cos(t0),-1.23,6.72+.33*math.sin(t0)),(2.9+.33*math.cos(t1),-1.23,6.72+.33*math.sin(t1)),.05,trim,n=8)
obj('at',[(2.9+.33*math.cos(2*math.pi*a/24),-1.215,6.72+.33*math.sin(2*math.pi*a/24)) for a in range(24)],[tuple(range(24))],dark)
# corner boards, frieze
for x,y in((-5,0),(.8,-1.2),(4.86,-1.2)): box(x-.03,x+.15,y-.035,y+.1,0,WH,trim,.006)
box(-5.03,.8,-.05,.02,WH-.28,WH,trim);box(.77,5.03,-1.25,-1.18,WH-.12,WH+.08,trim);box(-5.05,5.05,-.04,.02,0,.35,conc);box(.75,5.05,-1.24,-1.18,0,.35,conc)
box(3.2,4.1,4.2,5.1,7.2,9.9,mat('brick','#6b4337',.85));box(3.12,4.18,4.12,5.18,9.8,9.98,conc)
window(*wl,0,2,2,2);window(*u1,0);window(*u2,0);window(*gr,-1.2,2,2,3);window(*gu,-1.2,2,2,2)
# ---------- porch
py=-2.35;box(-5.1,.75,py,0,.28,.45,wood);box(-5.1,.75,py-.02,py+.02,0,.42,trim)
for i in range(58): x=-5.08+i*.1; box(x,x+.004,py,0,.449,.4515,dark)
slope((-5.35,py-.3,2.98),(.8,py-.3,2.98),(.8,0,3.55),(-5.35,0,3.55),.12);box(-5.15,.75,py-.05,py+.13,2.78,3.02,trim,.01);box(-5.1,.75,py,0,2.94,2.97,trim)
posts=[-4.95,-3.1,-1.05,.55]
for x in posts:
    box(x-.09,x+.09,py,py+.18,.45,2.8,trim,.01);box(x-.15,x+.15,py-.06,py+.24,.45,.75,trim,.012);box(x-.14,x+.14,py-.05,py+.23,2.66,2.8,trim,.01)
def rail(x0,x1,y):
    box(x0,x1,y,y+.07,1.25,1.31,trim,.01);box(x0,x1,y+.01,y+.06,.6,.65,trim)
    N=int((x1-x0)/.125)
    for i in range(1,N): x=x0+(x1-x0)*i/N;box(x-.016,x+.016,y+.02,y+.052,.65,1.25,trim)
rail(-4.86,-3.19,py+.05);rail(-3.01,-1.14,py+.05)
for i in range(3): box(-1.0,.5,py-.32*(i+1),py-.32*i,0,.45-.15*(i+0)-.0-.0 if False else .30-.15*i+.0 if i<2 else .02,conc,.01)
box(-1.0,.5,py-.32,py,0,.30,conc,.01);box(-1.0,.5,py-.64,py-.32,0,.15,conc,.01)
# door
box(dr[0],dr[1],.06,.12,.45,2.25,door,.01)
for zz in((.62,1.12),(1.24,1.62)):
    for (a,b2) in((-.6,-.25),(-.15,.2)): box(a,b2,.035,.07,zz[0],zz[1],door,.02)
obj('dl',[(-.6,.05,1.74),(.2,.05,1.74),(.2,.05,2.12),(-.6,.05,2.12)],[(0,1,2,3)],glass);box(dr[0],dr[1],.0,.12,2.25,2.33,trim)
for (a,b2) in((dr[0]-.14,dr[0]),(dr[1],dr[1]+.14)): box(a,b2,-.05,.05,.45,2.7,trim,.01)
box(dr[0]-.2,dr[1]+.2,-.08,.05,2.65,2.85,trim,.01);cyl((.2,-.02,1.35),(.2,.06,1.35),.035,mat('brass','#c79a4b',.25,1))
# house number
def text(s,loc,size,m,rot=(math.pi/2,0,0),ext=.012,align='CENTER'):
    cu=bpy.data.curves.new('t','FONT');cu.body=s;cu.size=size;cu.extrude=ext;cu.align_x=align;cu.align_y='CENTER';cu.materials.append(m)
    f='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
    try: cu.font=bpy.data.fonts.load(f)
    except Exception: pass
    o=bpy.data.objects.new('t',cu);o.location=loc;o.rotation_euler=rot;C.objects.link(o);return o
text('128',(.56,-.03,1.95),.2,metal)
# garage wing
gx0,gx1,gy=5,10.6,.9
gd=(5.55,10.05,.05,2.35)
wall('y',gy,gx0,gx1,0,3.05,[gd],siding);wall('x',gx1-.2,gy,7,0,3.05,[],siding)
gp=3.05+1.75
obj('gg',[(gx0,gy,3.05),(gx1,gy,3.05),((gx0+gx1)/2,gy,gp)],[(0,1,2)],siding);mxg=(gx0+gx1)/2;kg=1.75/2.8
slope((gx0-.0,7,3.05),(gx0-.0,gy-ov,3.05),(mxg,gy-ov,gp),(mxg,7,gp));slope((gx1+ov,gy-ov,3.05-ov*kg),(gx1+ov,7,3.05-ov*kg),(mxg,7,gp),(mxg,gy-ov,gp))
gdm=mat('gdoor','#D9D7D1',.5);box(gd[0],gd[1],gy+.1,gy+.16,.05,1.82,gdm)
for r in range(3):
    for c in range(8):
        w=(gd[1]-gd[0])/8;box(gd[0]+c*w+.05,gd[0]+(c+1)*w-.05,gy+.07,gy+.11,.1+r*.575,.1+r*.575+.47,gdm,.02)
for c in range(9): w=(gd[1]-gd[0])/8;box(gd[0]+c*w-.03,gd[0]+c*w+.03,gy+.08,gy+.16,1.8,2.35,gdm)
box(gd[0],gd[1],gy+.08,gy+.16,2.27,2.35,gdm);obj('ggl',[(gd[0],gy+.12,1.82),(gd[1],gy+.12,1.82),(gd[1],gy+.12,2.3),(gd[0],gy+.12,2.3)],[(0,1,2,3)],glass)
for (a,b2) in((gd[0]-.14,gd[0]),(gd[1],gd[1]+.14)): box(a,b2,gy-.04,gy+.05,0,2.5,trim,.01)
box(gd[0]-.18,gd[1]+.18,gy-.06,gy+.05,2.35,2.55,trim,.01);box(gx1-.13,gx1+.03,gy-.035,gy+.1,0,3.05,trim)
def lantern(x,y,z,glow):
    box(x-.1,x+.1,y-.23,y-.03,z+.12,z+.17,metal,.01);box(x-.08,x+.08,y-.21,y-.05,z-.2,z-.16,metal);box(x-.03,x+.03,y-.1,y,z+.05,z+.12,metal)
    for sx in(-.07,.07):
        for sy in(-.2,-.06): box(x+sx-.008,x+sx+.008,y+sy-.008,y+sy+.008,z-.16,z+.12,metal)
# ---------- rooms
def room(x0,x1,y0,y1,z0,z1,wm=wallin):
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    obj('rw',v,[(3,2,6,7),(0,3,7,4),(2,1,5,6),(4,7,6,5)],wm);obj('rf',v,[(0,1,2,3)],floorin)
room(-4.78,-1.2,.21,4,.46,3.2);room(-1.2,.8,.21,4,.46,3.2);room(1.0,4.78,-.98,3.5,.46,3.2);room(-4.78,.6,.21,4,3.4,5.7,mat('w2','#CDB596',.8));room(1.0,4.78,-.98,3.5,3.4,5.7,mat('w3','#D8BE9A',.8));room(5.2,10.4,1.1,6.8,0,3.0,mat('w4','#b8ae9f',.8))
# furniture
box(-4.6,-3.0,3.5,3.95,.46,2.6,furn)
for i in range(4):
    zz=.75+i*.45;box(-4.55,-3.05,3.44,3.5,zz,zz+.02,wallin)
    for j in range(13): x=-4.5+j*.11; box(x,x+.075,3.40,3.48,zz+.02,zz+.02+random.uniform(.2,.34),mat('bk',random.choice(['#8c3b2a','#2f4a5c','#c9a86a','#55613d','#7a6a5a','#d7cdbb']),.7))
box(-2.6,-1.6,3.93,3.97,1.7,2.5,art,.01);box(1.5,2.9,3.44,3.48,1.6,2.5,art,.01);box(3.4,4.4,2.9,3.4,.46,2.4,furn);box(1.5,3.4,1.2,2.0,.46,1.2,sofa,.08);box(1.5,3.4,1.9,2.15,.46,1.6,sofa,.08)
box(-4.6,-2.6,2.4,3.9,3.4,4.1,sofa,.08);box(-1.6,-.6,3.93,3.97,4.4,5.2,art);box(1.4,3.6,1.6,3.4,3.4,4.05,sofa,.08);box(3.9,4.4,2.8,3.2,3.4,4.2,furn)
# pendant over kitchen table & lamp shades (visible bulbs assigned to groups below)
box(-3.6,-2.4,1.0,1.8,1.15,1.2,furn,.01)
for x in(-3.5,-2.5):
    for y in(1.1,1.7): box(x-.03,x+.03,y-.03,y+.03,.46,1.15,furn)
# seller: a person on the phone, standing by the window
def blob(p,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=p);o=bpy.context.object;o.scale=s;o.data.materials.append(m);o.data.shade_smooth();return o
px,pyy=-2.72,.85
skin=mat('skin','#8a5a41',.6);shirt=mat('shirt','#39424d',.9)
blob((px,pyy,2.33),.125,skin,(.88,1,1.14));blob((px,pyy+.02,2.40),.132,person,(.92,1.02,.98));cyl((px,pyy,2.05),(px,pyy,2.25),.055,skin)
tor=blob((px,pyy,1.72),.25,shirt,(.92,.6,1.5));cyl((px,pyy,.5),(px,pyy,1.45),.17,person)
cyl((px+.2,pyy,1.98),(px+.33,pyy-.05,1.68),.06,shirt);cyl((px+.33,pyy-.05,1.68),(px+.16,pyy-.08,2.2),.045,shirt);blob((px+.15,pyy-.08,2.25),.05,skin);box(px+.115,px+.135,pyy-.12,pyy-.02,2.2,2.38,metal)
cyl((px-.2,pyy,1.98),(px-.27,pyy-.03,1.6),.06,shirt);cyl((px-.27,pyy-.03,1.6),(px-.1,pyy-.2,1.45),.045,shirt)
# ---------- ground
obj('lawn',[(-40,-7.2,-.02),(40,-7.2,-.02),(40,30,-.02),(-40,30,-.02)],[(0,1,2,3)],soil)
box(-40,40,-8.7,-7.2,-.12,.0,conc);
for i in range(-26,27): box(i*1.5-.008,i*1.5+.008,-8.7,-7.2,-.001,.002,dark)
box(-40,40,-9.55,-8.7,-.12,-.02,soil);box(-40,40,-9.75,-9.55,-.2,.0,conc,.03)
obj('st',[(-60,-40,-.16),(60,-40,-.16),(60,-9.7,-.16),(-60,-9.7,-.16)],[(0,1,2,3)],street)
box(-.95,.45,-7.25,py-.6,-.03,.012,conc,.01)
for i in range(4): box(-.95,.45,-3.9-i*1.05,-3.88-i*1.05,.005,.0135,dark)
box(5.4,10.2,-9.7,gy,-.03,.012,conc,.01);
for y in(-1.5,-4.3): box(5.4,10.2,y,y+.02,.005,.0135,dark)
def blades(n,xr,yr,ex,h=(.05,.13)):
    x=rng.uniform(*xr,n);y=rng.uniform(*yr,n);ok=np.ones(n,bool)
    for e in ex: ok&=~((x>e[0])&(x<e[1])&(y>e[2])&(y<e[3]))
    x,y=x[ok],y[ok];n=len(x);a=rng.uniform(0,math.pi,n);hh=rng.uniform(*h,n);w=.006;dx,dy=np.cos(a)*w,np.sin(a)*w;lx,ly=rng.normal(0,.03,n),rng.normal(0,.03,n)
    V=np.empty((n*3,3),np.float32);V[0::3]=np.c_[x-dx,y-dy,np.zeros(n)-.02];V[1::3]=np.c_[x+dx,y+dy,np.zeros(n)-.02];V[2::3]=np.c_[x+lx,y+ly,hh]
    me=bpy.data.meshes.new('gr');me.vertices.add(n*3);me.vertices.foreach_set('co',V.ravel());me.loops.add(n*3);me.loops.foreach_set('vertex_index',np.arange(n*3));me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(n)*3);me.update();me.materials.append(grassm);o=bpy.data.objects.new('gr',me);C.objects.link(o)
ex=[(-.95,.45,-7.3,0),(5.4,10.2,-9.7,1),(-5.1,.8,-2.4,9),(.75,5.1,-1.25,9),(5,10.6,.9,9)]
blades(230000,(-15,15),(-7.2,1.5),ex);blades(45000,(-15,15),(-9.55,-8.7),ex,(.04,.1));blades(60000,(-24,24),(-7.2,8),ex+[(-15,15,-7.2,1.5)])
# leaves scattered on lawn, path and street
def leaves(P,size,m,flat=False,name='lv'):
    n=len(P);T=np.linspace(0,2*math.pi,7)[:-1];sh=np.array([1,.55,.85,.55,.95,.5]);V=np.empty((n,6,3),np.float32)
    N=rng.normal(size=(n,3));
    if flat: N=N*.18+np.array([0,0,1])
    N/=np.linalg.norm(N,axis=1)[:,None];U=np.cross(N,rng.normal(size=(n,3)));U/=np.linalg.norm(U,axis=1)[:,None];W=np.cross(N,U);s=size*rng.uniform(.7,1.3,n)
    for i in range(6): V[:,i]=P+(U*math.cos(T[i])+W*math.sin(T[i]))*(s*sh[i])[:,None]
    me=bpy.data.meshes.new(name);me.vertices.add(n*6);me.vertices.foreach_set('co',V.ravel());me.loops.add(n*6);me.loops.foreach_set('vertex_index',np.arange(n*6));me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(n)*6);me.update();me.materials.append(m);o=bpy.data.objects.new(name,me);C.objects.link(o)
n=1500;P=np.c_[rng.normal(-9,4.6,n),rng.uniform(-9.5,-1.5,n),np.full(n,.09)];P[(P[:,1]<-7.2)&(P[:,1]>-8.7),2]=.012;P=P[~((P[:,0]>-5.2)&(P[:,1]>-2.6))];leaves(P,.055,leafm,True)
n=160;leaves(np.c_[rng.normal(-5,6,n),rng.uniform(-12.5,-9.8,n),np.full(n,-.15)],.055,leafm,True)
# ---------- trees
def tree(base,h,crown,nleaf,seed):
    r=random.Random(seed);tips=[]
    def br(p,d,L,rad,lv):
        q=p+d*L;cyl(p,q,rad,bark,rad*.68,n=10 if lv<2 else 6)
        if lv>=4 or rad<.012: tips.append(q);return
        for i in range(3 if lv<2 else 2+(r.random()<.5)):
            a=r.uniform(0,2*math.pi);t=r.uniform(.35,.8)
            side=d.orthogonal().normalized();side.rotate(Matrix.Rotation(a,3,d));nd=(d*math.cos(t)+side*math.sin(t)+Vector((0,0,.18))).normalized();br(q,nd,L*r.uniform(.62,.82),rad*.62,lv+1)
        if lv>=2: tips.append(q)
    br(Vector(base),Vector((r.uniform(-.05,.05),r.uniform(-.05,.05),1)).normalized(),h*.3,h*.026,0)
    T=np.array([tuple(t) for t in tips]);P=T[rng.integers(0,len(T),nleaf)]+rng.normal(0,crown,(nleaf,3));leaves(P,.052,leafm)
tree((-13.4,-3.4,0),9.6,.34,int(A.get('leaf',120000)),3);tree((13.4,3.2,0),8.2,.42,60000,8);tree((-9.5,11,0),9.0,.5,50000,12)
def bush(x,y,r,n=2600,m=hedge):
    d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];P=d*r*rng.uniform(.72,1.05,n)[:,None]*np.array([1.1,.85,.9]);P[:,2]=np.abs(P[:,2])+.02;leaves(P+np.array([x,y,0]),.045,m)
for x,r in((1.25,.42),(2.05,.5),(2.95,.44),(3.8,.52),(4.6,.42)): bush(x,-1.75,r)
for x,r in((-4.7,.42),(-3.9,.47),(-3.05,.42),(-2.2,.46),(-1.45,.36)): bush(x,py-.55,r)
# ---------- background
for i in range(26):
    x=-34+i*2.7+random.uniform(-1,1);y=random.uniform(17,26);r=random.uniform(2,3.6);n=1400;d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None];leaves(d*r*rng.uniform(.6,1.05,n)[:,None]*np.array([1,1,1.35])+np.array([x,y,r*1.3+1]),.3,dark,name='bgt')
box(-60,60,15.5,16.3,0,2.6,dark);n=60000;leaves(np.c_[rng.uniform(-45,45,n),rng.uniform(15,16.6,n),rng.uniform(0,3.1,n)],.12,dark)
def far(x,y,w):
    box(x,x+w,y,y+6,0,4.6,siding);v=[(x-.3,y-.3,4.5),(x+w+.3,y-.3,4.5),(x+w+.3,y+3,7),(x-.3,y+3,7)];slope(*v)
far(-31,6,8);far(17.5,5,9)
# ---------- yard sign
sx,sy=.35,-6.7
SG=[]
SG+=[box(sx-.05,sx+.05,sy-.05,sy+.05,0,1.95,trim,.01),box(sx-.02,sx+1.22,sy-.04,sy+.04,1.72,1.8,trim,.01),blob((sx,sy,2.0),.07,trim)]
pan=mat('panel','#F3F1EC',.4);SG.append(box(sx+.14,sx+1.12,sy-.022,sy+.022,.86,1.56,pan,.01));sold=mat('sold','#D2431A',.45)
SG.append(box(sx+.14,sx+1.12,sy-.03,sy-.02,.94,1.34,sold));SG.append(text('SOLD',(sx+.63,sy-.034,1.135),.335,pan,ext=.004));SG.append(text('128 MAPLE ST',(sx+.63,sy-.028,1.455),.105,metal,ext=.003))
for x in(.3,.96): SG.append(cyl((sx+x,sy,1.55),(sx+x,sy,1.73),.006,metal,n=8))
bpy.context.view_layer.update();_T=Matrix.Translation((sx,sy,0))@Matrix.Scale(1.28,4)@Matrix.Translation((-sx,-sy,0))
for o in SG: o.matrix_world=_T@o.matrix_world
# mailbox
box(4.52,4.60,-9.2,-9.12,0,1.05,wood);box(4.42,4.70,-9.38,-8.9,1.05,1.27,metal,.05)
# ---------- lights, by group
G={}
def L(group,o): G.setdefault(group,[]).append(o)
def area(group,loc,size,power,col,rot=(0,0,0),sy_=None,spread=None):
    d=bpy.data.lights.new('a','AREA');d.energy=power;d.color=lin(col)[:3];d.size=size
    if sy_: d.shape='RECTANGLE';d.size_y=sy_
    if spread: d.spread=spread
    o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=rot;C.objects.link(o);L(group,o);return o
def point(group,loc,power,col,r=.05):
    d=bpy.data.lights.new('p','POINT');d.energy=power;d.color=lin(col)[:3];d.shadow_soft_size=r;o=bpy.data.objects.new('p',d);o.location=loc;C.objects.link(o);L(group,o);return o
def emis(group,o,col,s):
    m=bpy.data.materials.new('em');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=lin(col);b.inputs['Emission Strength'].default_value=s;b.inputs['Base Color'].default_value=(.02,.02,.02,1);o.data.materials.clear();o.data.materials.append(m);G.setdefault('em_'+group,[]).append((m,s));return o
WARM='#FFC183';WARM2='#FFB267'
def lamp(group,x,y,z,power,r=.16,h=.2):
    s=cyl((x,y,z),(x,y,z+h),r,None,r*.72);s.data.materials.append(curtain);emis(group,s,'#FFD9A6',5);s.visible_shadow=False;point(group,(x,y,z+h*.5),power,WARM,.06)
lamp('call',-3.0,1.4,2.55,95,.2,.2);cyl((-3.0,1.4,2.75),(-3.0,1.4,3.2),.008,metal,n=6);area('call',(-3,2.6,3.15),1.6,60,WARM)
lamp('up1',-1.9,3.2,4.35,60);area('up1',(-2.4,1.8,5.65),2.2,95,WARM2)
lamp('up2',4.1,3.0,4.25,55);area('up2',(2.9,1.2,5.65),2.0,95,WARM)
lamp('main',3.9,3.1,2.45,60);area('main',(2.9,1.1,3.15),2.2,130,WARM2);area('main',(-.2,1.6,3.1),1.0,45,WARM)
for x in(gd[0]-.32,gd[1]+.32): lantern(x,gy,2.0,emis('garage',box(0,0,0,0,0,0,None) if False else box(x-.05,x+.05,gy-.18,gy-.08,1.86,2.1,None),'#FFC98A',22));point('garage',(x,gy-.32,2.0),26,WARM,.06)
area('garage',(7.8,3,2.9),2.5,70,WARM)
lantern(-1.02,0,2.15,emis('porch',box(-1.07,-.97,-.18,-.08,2.0,2.25,None),'#FFD09A',26));point('porch',(-1.02,-.34,2.12),34,WARM,.06)
o=emis('porch',cyl((-2.9,-1.2,2.86),(-2.9,-1.2,2.94),.13,None),'#FFD09A',9);point('porch',(-2.9,-1.2,2.75),30,WARM,.1)
d=bpy.data.lights.new('s','SPOT');d.energy=330;d.color=lin('#FFF0DC')[:3];d.spot_size=.5;d.spot_blend=.8;d.shadow_soft_size=.04;o=bpy.data.objects.new('s',d);o.visible_camera=False;o.location=(sx+.8,sy-2.4,4.2);o.rotation_euler=(Vector((sx+.8,sy,1.55))-Vector(o.location)).to_track_quat('-Z','Y').to_euler();C.objects.link(o);L('sign',o)
# moon and sky = base
d=bpy.data.lights.new('m','SUN');d.energy=.34;d.color=lin('#9FB9E8')[:3];d.angle=.02;o=bpy.data.objects.new('m',d);o.rotation_euler=(math.radians(52),math.radians(-18),math.radians(-38));C.objects.link(o);L('base',o)
area('base',(-19,-10,7.5),1.0,260,'#FFB06A',(math.radians(35),math.radians(-35),0))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;wn=w.node_tree.nodes;wl2=w.node_tree.links;bg=wn['Background'];tcw=wn.new('ShaderNodeTexCoord');sz=wn.new('ShaderNodeSeparateXYZ');cr=wn.new('ShaderNodeValToRGB');wl2.new(tcw.outputs['Generated'],sz.inputs[0]);wl2.new(sz.outputs['Z'],cr.inputs[0]);wl2.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].position=.0;e[0].color=lin('#3a3f4c');e[1].position=.5;e[1].color=lin('#0d1017');x=e.new(.16);x.color=lin('#232935')
BGS=.8
# ---------- cameras
def cam(name,loc,tgt,lens,shift=(0,0)):
    c=bpy.data.cameras.new(name);c.lens=lens;c.sensor_width=36;c.shift_x,c.shift_y=shift;o=bpy.data.objects.new(name,c);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();C.objects.link(o);return o
CAM={'l':cam('l',(-8.6,-22.0,1.75),(-4.9,0,3.35),28.5),'p':cam('p',(-6.4,-22.0,1.75),(.35,0,-.75),32)}
SIZE={'l':(1920,1080),'p':(1080,1920)}
R=S.render;R.engine='CYCLES';cy=S.cycles;cy.samples=int(A.get('spp',64));cy.use_adaptive_sampling=True;cy.adaptive_threshold=float(A.get('thr',.03));cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=7;cy.diffuse_bounces=4;cy.glossy_bounces=4;cy.transmission_bounces=4;cy.transparent_max_bounces=12;cy.sample_clamp_indirect=4;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.use_light_tree=True
R.threads_mode='AUTO';S.view_settings.view_transform='Standard';S.view_settings.look='None';R.use_persistent_data=True
sc=float(A.get('scale',1));allg=['base','call','porch','main','up1','up2','garage','sign']
def only(on):
    for o in SG: o.hide_render='sign' not in on
    for g,os in G.items():
        if g.startswith('em_'):
            for m,s in os: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=s if g[3:] in on else 0
        else:
            for o in os: o.hide_render=g not in on
    bg.inputs[1].default_value=BGS if 'base' in on else 0
import time
for c in A.get('cams','l').split(','):
    S.camera=CAM[c];R.resolution_x,R.resolution_y=SIZE[c];R.resolution_percentage=int(100*sc)
    for job in A.get('jobs','all').split(','):
        on=allg if job=='all' else job.split('+');only(on);t=time.time()
        ex=A.get('fmt','png');R.image_settings.file_format='OPEN_EXR' if ex=='exr' else 'PNG'
        if ex=='exr': R.image_settings.color_depth='16'
        R.filepath=f"/home/claude/scene/out/{A.get('pre','')}{c}_{job.replace('+','-')}.{ex}";bpy.ops.render.render(write_still=True);print('DONE',R.filepath,round(time.time()-t,1),flush=True)
