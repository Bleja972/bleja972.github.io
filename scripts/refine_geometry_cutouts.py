import base64, io, json, pathlib, subprocess
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
from rembg import new_session, remove

ROOT=pathlib.Path('.')
GAMES={
 'formes-autour-de-nous':('a73382f3fd942c1ecf45bf93049a0ead13bcc42e',36),
 'solides-autour-de-nous':('e850ed34715db5aede9767aa51815be1e048fe94',54),
}
session=new_session('isnet-general-use')
def split(s):
    a=s.index('const items=')+len('const items=')
    b=s.index(',kinds=',a)
    return a,b,json.loads(s[a:b])

def cutout(im):
    # Work at higher resolution to keep smooth edges on the small source photos.
    im=im.convert('RGB')
    scale=3
    im=im.resize((im.width*scale,im.height*scale),Image.Resampling.LANCZOS)
    rgb=np.asarray(im).astype(np.float32)/255
    mask=remove(im,session=session,only_mask=True).convert('L')
    m=np.asarray(mask).astype(np.float32)/255
    lo=rgb.min(2); hi=rgb.max(2)
    # Detect neutral background from the exterior, never remove enclosed white detail.
    candidate=(lo>.94)&((hi-lo)<.055)&(m<.65)
    seed=np.zeros(candidate.shape,bool)
    seed[0,:]=candidate[0,:];seed[-1,:]=candidate[-1,:]
    seed[:,0]=candidate[:,0];seed[:,-1]=candidate[:,-1]
    exterior=ndi.binary_propagation(seed,mask=candidate)
    # Preserve holes only when the model also recognises background.
    core=m>.40
    labels,n=ndi.label(core)
    sizes=np.bincount(labels.ravel());sizes[0]=0
    if n:
        keep=np.flatnonzero(sizes>=max(12,sizes.max()*.003))
        core=np.isin(labels,keep)
    support=ndi.binary_dilation(core,iterations=5)
    alpha=np.clip((m-.06)/.88,0,1)
    alpha[~support]=0
    alpha[exterior]=0
    # Keep bright internal features, where enclosed by the subject silhouette.
    interior=ndi.binary_erosion(ndi.binary_fill_holes(core),iterations=4)
    alpha[interior & (m>.15)]=np.maximum(alpha[interior & (m>.15)],.98)
    alpha=np.asarray(Image.fromarray((alpha*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.65))).astype(np.float32)/255
    alpha[alpha<.025]=0
    alpha[alpha>.98]=1
    # Remove white colour contamination on translucent boundary pixels.
    edge=(alpha>.02)&(alpha<.98)
    clean=rgb.copy()
    clean[edge]=np.clip((rgb[edge]-(1-alpha[edge,None]))/np.maximum(alpha[edge,None],.12),0,1)
    # Avoid black or distorted edges: use nearby foreground colours if needed.
    strong=alpha>.97
    if strong.any():
        inds=ndi.distance_transform_edt(~strong,return_distances=False,return_indices=True)
        nearest=rgb[inds[0],inds[1]]
        mix=np.clip((.65-alpha)/.65,0,1)
        clean[edge]=clean[edge]*(1-mix[edge,None])+nearest[edge]*mix[edge,None]
    # Thin, pale or hollow objects can be missed by the semantic model.
    # Recover their real silhouette from the original white-background photograph.
    if np.mean(alpha>.5)<.025:
        contrast=1-lo
        candidate=(lo>.89)&((hi-lo)<.09)
        seed=np.zeros(candidate.shape,bool)
        seed[0,:]=candidate[0,:];seed[-1,:]=candidate[-1,:]
        seed[:,0]=candidate[:,0];seed[:,-1]=candidate[:,-1]
        outside=ndi.binary_propagation(seed,mask=candidate)
        silhouette=~outside
        lab,n=ndi.label(silhouette)
        sizes=np.bincount(lab.ravel());sizes[0]=0
        if n:
            silhouette=np.isin(lab,np.flatnonzero(sizes>=max(16,sizes.max()*.008)))
        # Retain actual interior white details; remove the hole in the set square.
        holes=ndi.binary_fill_holes(silhouette)&~silhouette
        # The source edge mask already retains enclosed areas; open large pure-white holes
        # only for thin subjects, without erasing their colored or gray faces.
        alpha=np.asarray(Image.fromarray((silhouette*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)/255
        clean=rgb.copy()
        edge=(alpha>.02)&(alpha<.98)
        clean[edge]=np.clip((rgb[edge]-(1-alpha[edge,None]))/np.maximum(alpha[edge,None],.15),0,1)
        alpha[alpha<.025]=0
        alpha[alpha>.98]=1
        print('Fallback silhouette: ',round(float(np.mean(alpha>.5)),4),flush=True)
    rgba=np.dstack((clean,alpha))
    out=Image.fromarray(np.round(rgba*255).astype('uint8'),'RGBA')
    bbox=out.getbbox()
    assert bbox and np.mean(alpha>.5)>.003,'Empty or tiny subject'
    out=out.crop(bbox)
    out.thumbnail((690,690),Image.Resampling.LANCZOS)
    padded=Image.new('RGBA',(out.width+24,out.height+24))
    padded.paste(out,(12,12))
    return padded

for slug,(ref,count) in GAMES.items():
    path=f'jeux/{slug}/index.html'
    original=subprocess.check_output(['git','show',f'{ref}:{path}'],text=True)
    _,_,source=split(original)
    p=ROOT/path
    current=p.read_text()
    a,b,items=split(current)
    originals={x['id']:x for x in source}
    assert len(items)==len(originals)==count
    preview=Image.new('RGB',(800,((count+7)//8)*108),(5,8,15))
    for i,item in enumerate(items):
        src=originals[item['id']]['image']
        im=Image.open(io.BytesIO(base64.b64decode(src.split(',',1)[1])))
        try:
            out=cutout(im)
        except AssertionError as exc:
            print('Conservation du détourage précédent:',item['name'],str(exc),flush=True)
            out=Image.open(io.BytesIO(base64.b64decode(item['image'].split(',',1)[1]))).convert('RGBA')
        assert out.getchannel('A').getextrema()==(0,255)
        buf=io.BytesIO()
        out.save(buf,'WEBP',quality=94,method=6,alpha_quality=100)
        item['image']='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
        thumb=out.copy();thumb.thumbnail((94,94),Image.Resampling.LANCZOS)
        preview.paste(thumb,((i%8)*100+(100-thumb.width)//2,(i//8)*108+(100-thumb.height)//2),thumb)
        print(slug,item['name'],out.size,flush=True)
    p.write_text(current[:a]+json.dumps(items,ensure_ascii=False,separators=(',',':'))+current[b:])
    pathlib.Path('cutout-previews').mkdir(exist_ok=True)
    preview.save(f'cutout-previews/{slug}.png')
