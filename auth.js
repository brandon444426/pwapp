const API_BASE='/api'
const KEY_SESSION='vinateria_session'
function setSession(s){localStorage.setItem(KEY_SESSION,JSON.stringify(s))}
function getSession(){const v=localStorage.getItem(KEY_SESSION);return v?JSON.parse(v):null}
function clearSession(){localStorage.removeItem(KEY_SESSION)}
const userLabel=document.querySelector('#user-label')
const btnAdmin=document.querySelector('#btn-admin')
const btnLogout=document.querySelector('#btn-logout')
function updateSessionUI(){
  const s=getSession()
  if(s){
    userLabel.textContent='Sesión: '+s.username+' ('+s.role+')'
    btnLogout.hidden=false
    btnAdmin.hidden=s.role!=='admin'
  }else{
    userLabel.textContent='Sesión: Invitado'
    btnLogout.hidden=true
    btnAdmin.hidden=true
  }
}
updateSessionUI()
if(btnLogout){btnLogout.addEventListener('click',()=>{clearSession();updateSessionUI()})}
const loginForm=document.querySelector('#login-form')
if(loginForm){
  loginForm.addEventListener('submit',async e=>{
    e.preventDefault()
    const u=document.querySelector('#login-email').value.trim()
    const p=document.querySelector('#login-password').value
    const r=await fetch(API_BASE+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:u,password:p})})
    if(r.ok){
      const s=await r.json()
      setSession(s)
      location.href='index.html'
    }
  })
}
const registerForm=document.querySelector('#register-form')
if(registerForm){
  registerForm.addEventListener('submit',async e=>{
    e.preventDefault()
    const nombre=document.querySelector('#register-nombre').value.trim()
    const ap_paterno=document.querySelector('#register-ap-paterno').value.trim()
    const ap_materno=document.querySelector('#register-ap-materno').value.trim()
    const email=document.querySelector('#register-email').value.trim()
    const password=document.querySelector('#register-password').value
    const r=await fetch(API_BASE+'/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre,ap_paterno,ap_materno,email,password})})
    if(r.ok){
      const s=await r.json()
      setSession(s)
      location.href='index.html'
    }
  })
}