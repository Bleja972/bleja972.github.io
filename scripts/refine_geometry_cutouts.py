import base64, io, json, pathlib, subprocess
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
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
    im=im.convert('RGB')
    im=im.resize((im.width*3,im.height*3),Image.Resampling.LANCZOS)
    rgb=np.asarray(im).astype(np.float64)/255
    m=np.asarray(remove(im,session=session,only_mask=True).convert('L')).astype(np.float64)/255
    from pymatting import estimate_alpha_cf, estimate_foreground_ml
    fg=ndi.binary_erosion(m>.80,iterations=3)
    bg=~ndi.binary_dilation(m>.18,iterations=9)
    white=(rgb.min(2)>.96)&(np.ptp(rgb,axis=2)<.04)&(m<.10)
    bg |= ndi.binary_erosion(white,iterations=2)
    if not fg.any() or not bg.any():
        # Thin or transparent objects: derive seeds from contrast with
        # the original neutral white background rather than eroding them.
        contrast=1-rgb.min(2)
        fg=(contrast>.20)&((m>.12)|(contrast>.38))
        bg=(contrast<.035)&(m<.35)
        if not fg.any():
            fg=contrast>max(.025,float(contrast.max())*.65)
        if not bg.any():
            bg=np.zeros(m.shape,dtype=bool)
            bg[[0,-1],:]=True
            bg[:,[0,-1]]=True
        fg &= ~bg
        if not fg.any():
            raise AssertionError('No reliable foreground seeds after contrast recovery')
    trimap=np.full(m.shape,.5,dtype=np.float64)
    trimap[bg]=0
    trimap[fg]=1
    try:
        alpha=np.clip(estimate_alpha_cf(rgb,trimap),0,1)
    except (ValueError, RuntimeError, np.linalg.LinAlgError):
        from pymatting import estimate_alpha_knn
        alpha=np.clip(estimate_alpha_knn(rgb,trimap),0,1)
    alpha[alpha<.025]=0
    alpha[alpha>.975]=1
    clean=np.clip(estimate_foreground_ml(rgb,alpha),0,1)
    rgba=np.dstack((clean,alpha))
    out=Image.fromarray(np.round(rgba*255).astype('uint8'),'RGBA')
    bbox=out.getbbox()
    assert bbox and np.mean(alpha>.5)>.003,'Empty or tiny subject'
    out=out.crop(bbox)
    out.thumbnail((690,690),Image.Resampling.LANCZOS)
    # Sharpen only opaque interior pixels, never the antialiased silhouette.
    a=out.getchannel('A')
    rgb=out.convert('RGB')
    sharp=rgb.filter(ImageFilter.UnsharpMask(radius=1.6,percent=125,threshold=3))
    interior=a.filter(ImageFilter.MinFilter(7)).point(lambda v: 255 if v>245 else 0).filter(ImageFilter.GaussianBlur(1))
    rgb=Image.composite(sharp,rgb,interior)
    out=rgb.convert('RGBA');out.putalpha(a)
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
            raise RuntimeError(f'Détourage à contrôler : {slug} / {item["name"]}') from exc
        assert out.getchannel('A').getextrema()==(0,255)
        buf=io.BytesIO()
        out.save(buf,'WEBP',lossless=True,method=6)
        item['image']='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
        thumb=out.copy();thumb.thumbnail((94,94),Image.Resampling.LANCZOS)
        preview.paste(thumb,((i%8)*100+(100-thumb.width)//2,(i//8)*108+(100-thumb.height)//2),thumb)
        print(slug,item['name'],out.size,flush=True)
    updated=current[:a]+json.dumps(items,ensure_ascii=False,separators=(',',':'))+current[b:]
    # The cyan outline exaggerated residual white edges on black backgrounds.
    updated=updated.replace('drop-shadow(0 5px 8px #000) drop-shadow(0 0 2px #c5f6ff77)','drop-shadow(0 5px 8px #000)')
    p.write_text(updated)
    pathlib.Path('cutout-previews').mkdir(exist_ok=True)
    preview.save(f'cutout-previews/{slug}.png')
