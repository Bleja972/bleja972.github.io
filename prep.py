from migrate import *
def process(p,t,s):
 if p.endswith('.xml') and p not in ('sitemap-images.xml','sitemap-pdf.xml'):
  return re.sub(r'  <url>\s*<loc>[^<]+\.pdf</loc>.*?</url>\s*\n', '',t,flags=re.S)
 return rewrite(p,t,s)
def digest(v):
 return hashlib.sha1(b'blob '+str(len(v)).encode()+b'\0'+v).hexdigest()
if __name__=='__main__':
 s=json.load(open('transfer-check.json'))
 out=json.load(open('transfer-map.json'))
 for p,h in s.items():
  f=Path(p)
  assert digest(f.read_bytes())==h,p
  f.unlink()
 for p,h in out.items():
  f=Path(p)
  if p=='assets/cloud-files.json':v=json.dumps(sorted(s),ensure_ascii=False,separators=(',',':'))
  elif p=='assets/cloud-download.js':v=Path('download.js').read_text()
  elif p=='404.html':v=Path('old.html').read_text()
  else:v=process(p,f.read_bytes().decode(),s)
  assert digest(v.encode())==h,p
  f.write_bytes(v.encode())
 print(len(s),len(out),flush=True)
