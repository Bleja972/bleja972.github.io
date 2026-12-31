(()=>{
 if(window.blejaCloudDownload)return
 window.blejaCloudDownload=true
 document.addEventListener('click',async e=>{
  const a=e.composedPath().find(el=>el.matches?.('a[download]'))
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||a.origin!=='https://bleja972-github-io.pages.dev'||!a.pathname.toLowerCase().endsWith('.pdf'))return
  e.preventDefault()
  try{
   const r=await fetch(a.href)
   if(!r.ok||!r.headers.get('content-type')?.includes('application/pdf'))throw Error()
   const b=document.createElement('a')
   b.href=URL.createObjectURL(await r.blob())
   b.download=a.download||decodeURIComponent(a.pathname.split('/').pop())
   document.body.append(b);b.click();b.remove()
   setTimeout(()=>URL.revokeObjectURL(b.href),60000)
  }catch{location.assign(a.href)}
 })
})()
