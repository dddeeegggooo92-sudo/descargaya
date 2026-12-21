import test from 'node:test'
import assert from 'node:assert/strict'
import {generateKeyPair, SignJWT} from 'jose'
import {authorized,valid,onRequest} from '../functions/api/catalog.js'
import {items} from '../src/catalog.js'
const env={ADMIN_EMAIL:'test@example.com',GOOGLE_CLIENT_ID:'client',CATALOG:{}}
const url='https://descargaya.link/api/catalog'
test('Rechaza escritura sin sesión',async()=>{
  const request=new Request(url,{method:'PUT'})
  assert.equal((await onRequest({request,env})).status,403)
})
test('Solo autoriza un token válido, verificado y del administrador',async()=>{
  const {privateKey,publicKey}=await generateKeyPair('RS256')
  for(const change of [{},{email:'other@example.com'},{email_verified:false},{aud:'other'},{exp:1},{iss:'other'}]){
    const jwt=await new SignJWT({email:env.ADMIN_EMAIL,email_verified:true,sub:'123',iss:'https://accounts.google.com',aud:'client',exp:Math.floor(Date.now()/1000)+300,...change})
      .setIssuedAt().setProtectedHeader({alg:'RS256'}).sign(privateKey)
    const request=new Request(url,{headers:{authorization:'Bearer '+jwt}})
    assert.equal(await authorized(request,env,publicKey),!Object.keys(change).length)
  }
})
test('Valida los productos antes de guardar',()=>{
  assert.ok(valid(items))
  for(const bad of [null,{},[{}],[{...items[0],art:'otra'}],[{...items[0],name:' '}],[{...items[0],description:'x'.repeat(401)}]]) assert.ok(!valid(bad))
})
