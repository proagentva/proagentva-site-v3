import OpenEXR,numpy as np,json,sys,os
from PIL import Image
pre=sys.argv[1];O='/home/claude/proagentva-site-v3/public/scene/';J=['base','call','porch','main','up1','up2','garage','base-sign'];N=['base','call','porch','main','up1','up2','garage','sold']
enc=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-9),1/2.4)-.055)
def film(c):
    c=c*1.95;return np.clip(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.02,0,1)**(1/2.2)
rng=np.random.default_rng(1);meta={};tot=0
for cam,focus,curb in (('l',(.66,.58),.80),('p',(.5,0),.515)):
    P={};sc=[]
    for j,n in zip(J,N):
        f=OpenEXR.File(f'out/{pre}{cam}_{j}.exr');ch=f.channels();a=ch['RGB'].pixels if 'RGB' in ch else ch['RGBA'].pixels[...,:3];a=np.nan_to_num(np.asarray(a,np.float32));a=np.maximum(a,0);P[n]=a
        s=float(np.clip(np.percentile(a.max(-1),99.93),.02,2.2));sc.append(round(s,4));e=enc(np.clip(a/s,0,1))*255+rng.uniform(-.5,.5,a.shape)
        im=Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8));fn=f'{O}{cam}-{n}.webp';im.save(fn,quality=84 if n in('base','sold') else 76,method=6);tot+=os.path.getsize(fn)
    h,w=P['base'].shape[:2];meta[cam]=dict(size=[w,h],scale=sc,focus=focus,curb=curb)
    for name,c in (('ringing',P['base']+P['call']),('sold-poster',P['sold']),('lit',sum(P[k] for k in N[:7]))): Image.fromarray((film(c)*255).astype(np.uint8)).save(f'{O}{cam}-{name}.webp',quality=80,method=6)
json.dump(meta,open('/home/claude/proagentva-site-v3/src/scene-meta.json','w'),indent=1);print(tot,meta)
