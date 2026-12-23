import {createRemoteJWKSet, jwtVerify} from 'jose'
import {items} from '../../src/catalog.js'

const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})

export async function authorized(request,env,jwks=keys){
  const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
  if(!env.GOOGLE_CLIENT_ID || !env.ADMIN_EMAIL || !token) return false
  try{
    const {payload}=await jwtVerify(token,jwks,{
      algorithms:['RS256'],issuer:['https://accounts.google.com','accounts.google.com'],
      audience:env.GOOGLE_CLIENT_ID,requiredClaims:['exp','sub','iat'],maxTokenAge:'1h'
    })
    return payload.email_verified===true && payload.email===env.ADMIN_EMAIL
  }catch{return false}
}

export function valid(products){
  return Array.isArray(products) && products.length<=100 && products.every(p=>
    p && Object.keys(p).every(key=>['name','category','art','description','price'].includes(key)) &&
    (p.price===undefined || (typeof p.price==='string' && p.price.length<=32)) &&
    ['ventas','agenda','recetas','libros'].includes(p.art) &&
    [['name',90],['category',30],['description',400]].every(([key,len])=>
      typeof p[key]==='string' && p[key].trim() && p[key].length<=len))
}

export async function onRequest({request,env}){
  const {method}=request
  if(!env.CATALOG) return reply({},503)
  if(method==='GET' && !request.headers.has('Authorization')){
    return reply({items:await env.CATALOG.get('products','json')??items,clientId:env.GOOGLE_CLIENT_ID||null})
  }
  if(!await authorized(request,env)) return reply({},403)
  if(method==='GET') return reply({items:await env.CATALOG.get('products','json')??items})
  if(method!=='PUT') return reply({},405)
  if(request.headers.get('Origin')!==new URL(request.url).origin) return reply({},403)
  if(!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({},415)
  const products=await request.json().catch(()=>null)
  if(!valid(products)) return reply({},400)
  await env.CATALOG.put('products',JSON.stringify(products))
  return reply({ok:true})
}
