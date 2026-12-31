import os,hashlib,time,concurrent.futures,urllib.parse,subprocess,json
from pathlib import Path
cdn='https://bleja972-github-io.pages.dev/'
def verify(item):
 p,h=item
 u=cdn+urllib.parse.quote(p)
 for i in range(4):
  f='/tmp/header-'+h+'-'+str(hash(p))
  r=subprocess.run(['curl','-fsS','--max-time','38','-D',f,u+('' if i==0 else '?v='+h)],capture_output=True)
  data=r.stdout
  headers=Path(f).read_text().lower() if Path(f).exists() else ''
  if not r.returncode and hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==h and 'access-control-allow-origin: *' in headers and ('application/pdf' if p.endswith('.pdf') else 'image/') in headers:return True
  time.sleep(2**i)
 print('Failed',p,len(data),headers[:380],flush=True)
 return False
if __name__=='__main__':
 files=json.load(open('transfer-check.json'))
 with concurrent.futures.ThreadPoolExecutor(12) as pool:
  n=0
  for i,ok in enumerate(pool.map(verify,files.items()),1):
   n+=ok
   if i%400==0:print(n,i,flush=True)
 print(n,len(files))
 assert n==len(files)
