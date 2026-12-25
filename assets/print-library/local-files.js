let database
export function file(action,key,value){
 database??=new Promise((resolve,reject)=>{
  const req=indexedDB.open('bleja-worksheets',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>resolve(req.result)
 })
 return database.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('files',action==='get'?'readonly':'readwrite')
  const store=tx.objectStore('files')
  const req=action==='put'?store.put(value,key):store[action](key)
  tx.oncomplete=()=>resolve(req.result)
  tx.onabort=()=>reject(tx.error)
 }))
}
