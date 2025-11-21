async function registerSW(){
  if(!('serviceWorker' in navigator))return
  const reg=await navigator.serviceWorker.register('/sw.js')
  try{
    const perm=await Notification.requestPermission()
    if(perm!=='granted')return
    const pubKey=await fetch('/api/push/public-key').then(r=>r.text())
    const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(pubKey)})
    await fetch('/api/push/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(sub)})
  }catch(e){console.error(e)}
}

function urlBase64ToUint8Array(base64String){
  const padding='='.repeat((4-base64String.length%4)%4)
  const base64=(base64String+padding).replace(/-/g,'+').replace(/_/g,'/')
  const rawData=atob(base64)
  const outputArray=new Uint8Array(rawData.length)
  for(let i=0;i<rawData.length;++i){outputArray[i]=rawData.charCodeAt(i)}
  return outputArray
}

registerSW()