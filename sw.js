const CACHE_NAME='vinateria-cache-v1'
const ASSETS=[
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/login.html',
  '/register.html',
  '/auth.js',
  '/manifest.json'
]

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)))
})

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))))
  )
})

self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET')return
  event.respondWith(
    caches.match(req).then(res=>res||fetch(req).then(r=>{
      const copy=r.clone()
      caches.open(CACHE_NAME).then(cache=>cache.put(req,copy))
      return r
    }).catch(()=>caches.match('/index.html')))
  )
})

self.addEventListener('push',event=>{
  let data={title:'Notificación',body:'',icon:undefined}
  try{ if(event.data){ data=event.data.json() } }catch(e){}
  event.waitUntil(self.registration.showNotification(data.title||'Aviso',{body:data.body||'',icon:data.icon}))
})