const seedProductos=[
{id:1,nombre:"Malbec Mendoza",anio:2019,tipo:"tinto",region:"Argentina",uva:"Malbec",precio:320,descripcion:"Notas de ciruela y violeta, taninos suaves."},
{id:2,nombre:"Tempranillo Rioja Crianza",anio:2018,tipo:"tinto",region:"España",uva:"Tempranillo",precio:450,descripcion:"Rojo rubí, vainilla y especias, crianza equilibrada."},
{id:3,nombre:"Cabernet Sauvignon Valle de Guadalupe",anio:2020,tipo:"tinto",region:"México",uva:"Cabernet Sauvignon",precio:380,descripcion:"Fruta negra, cacao y estructura firme."},
{id:4,nombre:"Sauvignon Blanc Marlborough",anio:2021,tipo:"blanco",region:"Nueva Zelanda",uva:"Sauvignon Blanc",precio:290,descripcion:"Cítricos y maracuyá, acidez refrescante."},
{id:5,nombre:"Chardonnay Napa",anio:2019,tipo:"blanco",region:"Estados Unidos",uva:"Chardonnay",precio:520,descripcion:"Mantequilla y manzana, final largo."},
{id:6,nombre:"Albariño Rías Baixas",anio:2020,tipo:"blanco",region:"España",uva:"Albariño",precio:410,descripcion:"Melocotón y salino, cuerpo medio."},
{id:7,nombre:"Rosé Provence",anio:2021,tipo:"rosado",region:"Francia",uva:"Cinsault",precio:340,descripcion:"Fresa y flor de azahar, muy fresco."},
{id:8,nombre:"Garnacha Rosado Navarra",anio:2020,tipo:"rosado",region:"España",uva:"Garnacha",precio:280,descripcion:"Fruta roja y goloso, fácil de beber."},
{id:9,nombre:"Cava Brut Cataluña",anio:2019,tipo:"espumoso",region:"España",uva:"Macabeo",precio:450,descripcion:"Burbuja fina, manzana verde y brioche."},
{id:10,nombre:"Prosecco Veneto",anio:2021,tipo:"espumoso",region:"Italia",uva:"Glera",precio:330,descripcion:"Pera y flor blanca, muy vivaz."},
{id:11,nombre:"Champagne Brut Reims",anio:2016,tipo:"espumoso",region:"Francia",uva:"Pinot Noir",precio:1200,descripcion:"Complejo y elegante, final persistente."},
{id:12,nombre:"Moscato d'Asti",anio:2022,tipo:"espumoso",region:"Italia",uva:"Moscato",precio:370,descripcion:"Aromático y dulce, baja graduación."}
]

const $=s=>document.querySelector(s)
const grid=$('#grid')
const type=$('#type')
const sort=$('#sort')

const formato=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'})
const API_BASE='/api'

const KEY_SESSION='vinateria_session'

async function fetchUsers(){
  const r=await fetch(API_BASE+'/users')
  return await r.json()
}
async function saveUser(u){
  if(u.id){
    const r=await fetch(API_BASE+'/users/'+u.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)})
    return await r.json()
  }else{
    const r=await fetch(API_BASE+'/users',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)})
    return await r.json()
  }
}
async function deleteUser(id){
  await fetch(API_BASE+'/users/'+id,{method:'DELETE'})
}
async function cargarProductos(){
  const r=await fetch(API_BASE+'/products')
  productos=await r.json()
}
async function saveProduct(p){
  if(p.id){
    const r=await fetch(API_BASE+'/products/'+p.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)})
    return await r.json()
  }else{
    const r=await fetch(API_BASE+'/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)})
    return await r.json()
  }
}
async function deleteProduct(id){
  await fetch(API_BASE+'/products/'+id,{method:'DELETE'})
}
function getSession(){
  const v=localStorage.getItem(KEY_SESSION)
  return v?JSON.parse(v):null
}
function setSession(s){
  localStorage.setItem(KEY_SESSION,JSON.stringify(s))
}
function clearSession(){
  localStorage.removeItem(KEY_SESSION)
}

let productos=[]

function colorPorTipo(t){
  if(t==='tinto')return '#8a1622'
  if(t==='blanco')return '#d9a441'
  if(t==='rosado')return '#ff6f91'
  if(t==='espumoso')return '#9ec94d'
  return '#a8a8b8'
}

function botellaSVG(tipo){
  const c=colorPorTipo(tipo)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 24 24"><g fill="none" stroke="#2a2a35" stroke-width="1"><rect x="9" y="1" width="6" height="5" rx="1" fill="#333"/><path d="M11 6h2v3" stroke="#444"/><path d="M9 9h6v10c0 2-1.5 4-3 4s-3-2-3-4z" fill="#1f1f26"/><rect x="9.5" y="11" width="5" height="7" rx="2" fill="${c}"/></g></svg>`
}

function tarjetaHTML(p){
  const img=`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(botellaSVG(p.tipo))}`
  return `<article class="card" data-id="${p.id}">
    <div class="card-media"><img alt="Botella ${p.tipo}" src="${img}"></div>
    <div class="card-body">
      <h3 class="card-title">${p.nombre}</h3>
      <p class="card-meta">${p.tipo.charAt(0).toUpperCase()+p.tipo.slice(1)} · ${p.region} · ${p.anio}</p>
      <p class="card-price">${formato.format(p.precio)}</p>
    </div>
    <div class="card-actions"></div>
  </article>`
}

function filtrarOrdenar(){
  const t=type.value
  const s=sort.value
  let lista=productos.filter(p=>{
    const pasaTipo=(t==='todos'||p.tipo===t)
    return pasaTipo
  })
  lista.sort((a,b)=>s==='precio-asc'?a.precio-b.precio:b.precio-a.precio)
  return lista
}

function render(){
  const lista=filtrarOrdenar()
  grid.innerHTML=lista.map(tarjetaHTML).join('')
}

const userLabel=$('#user-label')
const btnLogin=$('#btn-login')
const btnRegister=$('#btn-register')
const btnAdmin=$('#btn-admin')
const btnLogout=$('#btn-logout')
const adminPanel=$('#admin-panel')
const adminUsuarios=$('#admin-usuarios')
const adminProductos=$('#admin-productos')

function updateSessionUI(){
  const s=getSession()
  if(s){
    const ident=s.email||s.username
    userLabel.textContent='Sesión: '+ident+' ('+s.role+')'
    btnLogin.hidden=true
    btnRegister.hidden=true
    btnLogout.hidden=false
    btnAdmin.hidden=s.role!=='admin'?true:false
  }else{
    userLabel.textContent='Sesión: Invitado'
    btnLogin.hidden=false
    btnRegister.hidden=false
    btnLogout.hidden=true
    btnAdmin.hidden=true
    adminPanel.hidden=true
  }
}

if(btnLogin)btnLogin.addEventListener('click',()=>{})
if(btnRegister)btnRegister.addEventListener('click',()=>{})
btnLogout.addEventListener('click',()=>{
  clearSession()
  updateSessionUI()
})
btnAdmin.addEventListener('click',()=>{
  adminPanel.hidden=!adminPanel.hidden
})


const usersForm=$('#users-form')
const usersCancel=$('#users-cancel')
const usersList=$('#users-list')

async function renderUsers(){
  const users=await fetchUsers()
  const rows=users.map(u=>`<tr>
    <td>${u.id}</td>
    <td>${u.nombre||''} ${u.ap_paterno||''} ${u.ap_materno||''}</td>
    <td>${u.email||''}</td>
    <td>${u.role}</td>
    <td class="row-actions">
      <button class="btn btn-secondary" data-edit-user="${u.id}">Editar</button>
      <button class="btn" data-delete-user="${u.id}">Eliminar</button>
    </td>
  </tr>`).join('')
  usersList.innerHTML=`<table><thead><tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
}

usersForm.addEventListener('submit',async e=>{
  e.preventDefault()
  const idVal=$('#user-id').value
  const nombre=$('#user-nombre').value.trim()
  const ap_paterno=$('#user-ap-paterno').value.trim()
  const ap_materno=$('#user-ap-materno').value.trim()
  const email=$('#user-email').value.trim()
  const password=$('#user-password').value
  const role=$('#user-role').value
  const payload=idVal?{id:idVal,nombre,ap_paterno,ap_materno,email,password,role}:{nombre,ap_paterno,ap_materno,email,password,role}
  await saveUser(payload)
  $('#user-id').value=''
  $('#user-nombre').value=''
  $('#user-ap-paterno').value=''
  $('#user-ap-materno').value=''
  $('#user-email').value=''
  $('#user-password').value=''
  $('#user-role').value='user'
  await renderUsers()
  updateSessionUI()
})

usersCancel.addEventListener('click',()=>{
  $('#user-id').value=''
  $('#user-nombre').value=''
  $('#user-ap-paterno').value=''
  $('#user-ap-materno').value=''
  $('#user-email').value=''
  $('#user-password').value=''
  $('#user-role').value='user'
})

usersList.addEventListener('click',async e=>{
  const edit=e.target.closest('[data-edit-user]')
  const del=e.target.closest('[data-delete-user]')
  if(edit){
    const id=edit.getAttribute('data-edit-user')
    const u=(await fetchUsers()).find(x=>String(x.id)===String(id))
    if(u){
      $('#user-id').value=u.id
      $('#user-nombre').value=u.nombre||''
      $('#user-ap-paterno').value=u.ap_paterno||''
      $('#user-ap-materno').value=u.ap_materno||''
      $('#user-email').value=u.email||''
      $('#user-password').value=u.password||''
      $('#user-role').value=u.role
    }
  }
  if(del){
    const id=del.getAttribute('data-delete-user')
    await deleteUser(id)
    const s=getSession()
    if(s&&String(s.id)===String(id)){
      clearSession()
    }
    await renderUsers()
    updateSessionUI()
  }
})

const productsForm=$('#products-form')
const productsCancel=$('#products-cancel')
const productsList=$('#products-list')

function renderProductsAdmin(){
  const rows=productos.map(p=>`<tr>
    <td>${p.id}</td>
    <td>${p.nombre}</td>
    <td>${p.tipo}</td>
    <td>${formato.format(p.precio)}</td>
    <td class="row-actions">
      <button class="btn btn-secondary" data-edit-product="${p.id}">Editar</button>
      <button class="btn" data-delete-product="${p.id}">Eliminar</button>
    </td>
  </tr>`).join('')
  productsList.innerHTML=`<table><thead><tr><th>ID</th><th>Nombre</th><th>Tipo</th><th>Precio</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
}

productsForm.addEventListener('submit',async e=>{
  e.preventDefault()
  const idVal=$('#product-id').value
  const nombre=$('#product-nombre').value.trim()
  const anio=parseInt($('#product-anio').value,10)
  const tipo=$('#product-tipo').value
  const region=$('#product-region').value.trim()
  const uva=$('#product-uva').value.trim()
  const precio=parseFloat($('#product-precio').value)
  const descripcion=$('#product-descripcion').value.trim()
  const payload=idVal?{id:idVal,nombre,anio,tipo,region,uva,precio,descripcion}:{nombre,anio,tipo,region,uva,precio,descripcion}
  await saveProduct(payload)
  await cargarProductos()
  $('#product-id').value=''
  $('#product-nombre').value=''
  $('#product-anio').value=''
  $('#product-tipo').value='tinto'
  $('#product-region').value=''
  $('#product-uva').value=''
  $('#product-precio').value=''
  $('#product-descripcion').value=''
  renderProductsAdmin()
  render()
})

productsCancel.addEventListener('click',()=>{
  $('#product-id').value=''
  $('#product-nombre').value=''
  $('#product-anio').value=''
  $('#product-tipo').value='tinto'
  $('#product-region').value=''
  $('#product-uva').value=''
  $('#product-precio').value=''
  $('#product-descripcion').value=''
})

productsList.addEventListener('click',async e=>{
  const edit=e.target.closest('[data-edit-product]')
  const del=e.target.closest('[data-delete-product]')
  if(edit){
    const id=edit.getAttribute('data-edit-product')
    const p=productos.find(x=>String(x.id)===String(id))
    if(p){
      $('#product-id').value=p.id
      $('#product-nombre').value=p.nombre
      $('#product-anio').value=p.anio
      $('#product-tipo').value=p.tipo
      $('#product-region').value=p.region
      $('#product-uva').value=p.uva
      $('#product-precio').value=p.precio
      $('#product-descripcion').value=p.descripcion
    }
  }
  if(del){
    const id=del.getAttribute('data-delete-product')
    await deleteProduct(id)
    await cargarProductos()
    renderProductsAdmin()
    render()
  }
})

document.querySelectorAll('[data-admin-tab]').forEach(b=>{
  b.addEventListener('click',()=>{
    const t=b.getAttribute('data-admin-tab')
    adminUsuarios.hidden=t!=='usuarios'
    adminProductos.hidden=t!=='productos'
  })
})

type.addEventListener('change',render)
sort.addEventListener('change',render)

updateSessionUI()
renderUsers()
cargarProductos().then(()=>{
  renderProductsAdmin()
  render()
})