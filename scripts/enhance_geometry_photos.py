import base64, io, json, pathlib, subprocess, tempfile
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

GAMES={'formes-autour-de-nous':36,'solides-autour-de-nous':54}
EXE=pathlib.Path('sr-bin/realesrgan-ncnn-vulkan').resolve()
MODELS=EXE.parent/'models'

def split(s):
    a=s.index('const items=')+len('const items=')
    b=s.index(',kinds=',a)
    return a,b,json.loads(s[a:b])

def enhance(im,tmp):
    im=im.convert('RGBA')
    # Preserve the exact silhouette; improve only the photo colours.
    alpha=im.getchannel('A')
    ar=np.array(im)
    opaque=ar[:,:,3]>128
    if not opaque.any():
        raise ValueError('Empty image')
    inds=ndi.distance_transform_edt(~opaque,return_distances=False,return_indices=True)
    rgb=ar[:,:,:3].copy()
    rgb[~opaque]=rgb[inds[0][~opaque],inds[1][~opaque]]
    src=Image.fromarray(rgb)
    # The current cutouts already have an interpolated 3x enlargement.
    # Return to near source scale before neural 4x restoration.
    src.thumbnail((250,250),Image.Resampling.LANCZOS)
    inp=tmp/'in.png';out=tmp/'out.png'
    src.save(inp)
    if out.exists():out.unlink()
    subprocess.run([str(EXE),'-i',str(inp),'-o',str(out),'-m',str(MODELS),'-n','realesrgan-x4plus','-s','4','-g','0','-j','1:2:1','-t','128'],check=True,timeout=180)
    restored=Image.open(out).convert('RGB')
    # Conservative blend with the original to avoid inventing geometric features.
    target=restored.size
    original=Image.fromarray(rgb).resize(target,Image.Resampling.LANCZOS)
    restored=Image.blend(original,restored,.65)
    restored=restored.filter(ImageFilter.UnsharpMask(radius=1.1,percent=55,threshold=3))
    restored.putalpha(alpha.resize(target,Image.Resampling.LANCZOS))
    return restored

with tempfile.TemporaryDirectory() as d:
    tmp=pathlib.Path(d)
    for slug,count in GAMES.items():
        p=pathlib.Path(f'jeux/{slug}/index.html')
        s=p.read_text();a,b,items=split(s)
        assert len(items)==count
        preview=Image.new('RGB',(960,((count+5)//6)*150),(5,8,15))
        for i,item in enumerate(items):
            im=Image.open(io.BytesIO(base64.b64decode(item['image'].split(',',1)[1]))).convert('RGBA')
            result=enhance(im,tmp)
            assert result.getchannel('A').getextrema()==(0,255)
            buf=io.BytesIO();result.save(buf,'WEBP',quality=93,method=6,alpha_quality=100)
            item['image']='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
            thumb=result.copy();thumb.thumbnail((144,144),Image.Resampling.LANCZOS)
            preview.paste(thumb,((i%6)*160+(160-thumb.width)//2,(i//6)*150+(150-thumb.height)//2),thumb)
            print(slug,item['name'],im.size,'->',result.size,flush=True)
        p.write_text(s[:a]+json.dumps(items,ensure_ascii=False,separators=(',',':'))+s[b:])
        pathlib.Path('cutout-previews').mkdir(exist_ok=True)
        preview.save(f'cutout-previews/{slug}.png')
