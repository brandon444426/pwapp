const express=require('express')
const cors=require('cors')
const {MongoClient,ObjectId}=require('mongodb')
const webpush=require('web-push')

const uri=process.env.MONGODB_URI||'mongodb://localhost:27017'
const dbName=process.env.DB_NAME||'vnpwa'
const port=process.env.PORT||3000

const seedProductos=[
{nombre:"Malbec Mendoza",anio:2019,tipo:"tinto",region:"Argentina",uva:"Malbec",precio:320,descripcion:"Notas de ciruela y violeta, taninos suaves."},
{nombre:"Tempranillo Rioja Crianza",anio:2018,tipo:"tinto",region:"España",uva:"Tempranillo",precio:450,descripcion:"Rojo rubí, vainilla y especias, crianza equilibrada."},
{nombre:"Cabernet Sauvignon Valle de Guadalupe",anio:2020,tipo:"tinto",region:"México",uva:"Cabernet Sauvignon",precio:380,descripcion:"Fruta negra, cacao y estructura firme."},
{nombre:"Sauvignon Blanc Marlborough",anio:2021,tipo:"blanco",region:"Nueva Zelanda",uva:"Sauvignon Blanc",precio:290,descripcion:"Cítricos y maracuyá, acidez refrescante."},
{nombre:"Chardonnay Napa",anio:2019,tipo:"blanco",region:"Estados Unidos",uva:"Chardonnay",precio:520,descripcion:"Mantequilla y manzana, final largo."},
{nombre:"Albariño Rías Baixas",anio:2020,tipo:"blanco",region:"España",uva:"Albariño",precio:410,descripcion:"Melocotón y salino, cuerpo medio."},
{nombre:"Rosé Provence",anio:2021,tipo:"rosado",region:"Francia",uva:"Cinsault",precio:340,descripcion:"Fresa y flor de azahar, muy fresco."},
{nombre:"Garnacha Rosado Navarra",anio:2020,tipo:"rosado",region:"España",uva:"Garnacha",precio:280,descripcion:"Fruta roja y goloso, fácil de beber."},
{nombre:"Cava Brut Cataluña",anio:2019,tipo:"espumoso",region:"España",uva:"Macabeo",precio:450,descripcion:"Burbuja fina, manzana verde y brioche."},
{nombre:"Prosecco Veneto",anio:2021,tipo:"espumoso",region:"Italia",uva:"Glera",precio:330,descripcion:"Pera y flor blanca, muy vivaz."},
{nombre:"Champagne Brut Reims",anio:2016,tipo:"espumoso",region:"Francia",uva:"Pinot Noir",precio:1200,descripcion:"Complejo y elegante, final persistente."},
{nombre:"Moscato d'Asti",anio:2022,tipo:"espumoso",region:"Italia",uva:"Moscato",precio:370,descripcion:"Aromático y dulce, baja graduación."}
]

function ensureVapid(){
  let publicKey=process.env.VAPID_PUBLIC_KEY
  let privateKey=process.env.VAPID_PRIVATE_KEY
  if(!publicKey||!privateKey){
    const keys=webpush.generateVAPIDKeys()
    publicKey=keys.publicKey
    privateKey=keys.privateKey
    process.env.VAPID_PUBLIC_KEY=publicKey
    process.env.VAPID_PRIVATE_KEY=privateKey
  }
  webpush.setVapidDetails('mailto:admin@local',publicKey,privateKey)
  return {publicKey,privateKey}
}

async function main(){
  const client=new MongoClient(uri)
  await client.connect()
  const db=client.db(dbName)
  const usuarios=db.collection('usuarios')
  const catalogo=db.collection('catalogo')
  const subs=db.collection('suscripciones')

  const vapid=ensureVapid()

  const uCount=await usuarios.countDocuments()
  if(uCount===0){
    await usuarios.insertOne({email:'admin@local',nombre:'Admin',ap_paterno:'',ap_materno:'',password:'admin',role:'admin'})
  }
  const pCount=await catalogo.countDocuments()
  if(pCount===0){
    await catalogo.insertMany(seedProductos)
  }

  const app=express()
  app.use(cors())
  app.use(express.json())
  app.use(express.static(__dirname))

  app.get('/api/push/public-key',(req,res)=>{
    res.send(vapid.publicKey)
  })
  app.post('/api/push/subscribe',async (req,res)=>{
    const sub=req.body
    if(!sub||!sub.endpoint)return res.status(400).json({error:'bad_sub'})
    await subs.updateOne({endpoint:sub.endpoint},{ $set: sub },{ upsert: true })
    res.json({ok:true})
  })

  app.get('/api/products',async(req,res)=>{
    const list=await catalogo.find({}).toArray()
    res.json(list.map(p=>({...p,id:p._id})))
  })
  app.post('/api/products',async(req,res)=>{
    const doc=req.body
    const r=await catalogo.insertOne(doc)
    const saved=await catalogo.findOne({_id:r.insertedId})
    res.json({...saved,id:saved._id})
  })
  app.put('/api/products/:id',async(req,res)=>{
    const id=req.params.id
    const doc=req.body
    await catalogo.updateOne({_id:new ObjectId(id)},{ $set: doc })
    const saved=await catalogo.findOne({_id:new ObjectId(id)})
    res.json({...saved,id:saved._id})
  })
  app.delete('/api/products/:id',async(req,res)=>{
    const id=req.params.id
    await catalogo.deleteOne({_id:new ObjectId(id)})
    res.json({ok:true})
  })

  app.get('/api/users',async(req,res)=>{
    const list=await usuarios.find({}).toArray()
    res.json(list.map(u=>({...u,id:u._id})))
  })
  app.post('/api/users',async(req,res)=>{
    const doc=req.body
    const r=await usuarios.insertOne(doc)
    const saved=await usuarios.findOne({_id:r.insertedId})
    res.json({...saved,id:saved._id})
  })
  app.put('/api/users/:id',async(req,res)=>{
    const id=req.params.id
    const doc=req.body
    await usuarios.updateOne({_id:new ObjectId(id)},{ $set: doc })
    const saved=await usuarios.findOne({_id:new ObjectId(id)})
    res.json({...saved,id:saved._id})
  })
  app.delete('/api/users/:id',async(req,res)=>{
    const id=req.params.id
    await usuarios.deleteOne({_id:new ObjectId(id)})
    res.json({ok:true})
  })

  app.post('/api/auth/login',async(req,res)=>{
    const {email,password}=req.body
    const u=await usuarios.findOne({email,password})
    if(!u)return res.status(401).json({error:'invalid'})
    res.json({id:u._id,email:u.email,role:u.role,nombre:u.nombre})
  })
  app.post('/api/auth/register',async(req,res)=>{
    const {nombre,ap_paterno,ap_materno,email,password}=req.body
    const exists=await usuarios.findOne({email})
    if(exists)return res.status(409).json({error:'exists'})
    const r=await usuarios.insertOne({nombre,ap_paterno,ap_materno,email,password,role:'user'})
    const u=await usuarios.findOne({_id:r.insertedId})
    res.json({id:u._id,email:u.email,role:u.role,nombre:u.nombre})
    const allSubs=await subs.find({}).toArray()
    const payload={title:'Usuario registrado',body:`${u.nombre||''} (${u.email})`}
    for(const s of allSubs){
      try{ await webpush.sendNotification(s,JSON.stringify(payload)) }catch(e){ /* ignore */ }
    }
  })

  app.listen(port,()=>{
    console.log('http://localhost:'+port+'/')
  })
}

main()