import { test,expect } from '@playwright/test'
const base=process.env.SITE_URL||'http://127.0.0.1:8788'
test.use({channel:'msedge',reducedMotion:'reduce'})
test('Editor con servicios simulados',async({page})=>{
  test.skip(!!process.env.SITE_URL)
  let saved
  await page.route('**/api/catalog',route=>{
    if(route.request().method()==='PUT') saved=route.request().postDataJSON()
    return route.fulfill({json:{clientId:'local',items:[]}})
  })
  await page.route('https://accounts.google.com/gsi/client',route=>route.fulfill({
    contentType:'application/javascript',
    body:'window.google={accounts:{id:{initialize({callback}){callback({credential:"local"})},renderButton(){},disableAutoSelect(){}}}}'
  }))
  await page.goto(base+'/admin')
  await page.locator('#add').click()
  await page.getByLabel('Nombre').fill('Prueba')
  await page.getByLabel('Categoría').fill('Diseño')
  await page.getByLabel('Descripción').fill('Plantillas')
  await page.getByLabel('Precio con moneda').fill('USD 15')
  await page.getByLabel('Portada').selectOption('agenda')
  await page.getByText('Publicar cambios').click()
  await expect(page.locator('#result')).toContainText('publicado')
  expect(saved).toEqual([{name:'Prueba',category:'Diseño',description:'Plantillas',art:'agenda',price:'USD 15'}])
  page.on('dialog',d=>d.accept())
  await page.getByText('Quitar producto').click()
  await expect(page.locator('fieldset')).toHaveCount(0)
})
test('La portada conserva el diseño sin hojas de estilo externas',async({page})=>{
  await page.route('**/*',route=>route.request().resourceType()==='stylesheet' ? route.abort() : route.continue())
  await page.goto(base)
  await expect(page.locator('.hero')).toHaveCSS('display','grid')
  await expect(page.locator('.formats .wrap')).toHaveCSS('display','grid')
  await expect(page.locator('#toggle')).toBeHidden()
})
test('Catálogo, navegación y acceso',async({page,request})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const width of [1440,1024,820,390,320]){
    await page.setViewportSize({width,height:900})
    await page.goto(base)
    await page.getByRole('button',{name:'Cocina'}).click()
    await expect(page.locator('.product:visible')).toHaveCount(1)
    await expect(page.locator('.product:visible a')).toHaveAttribute('href',/Recetario/)
    await page.getByRole('button',{name:'Todos'}).click()
    await expect(page.locator('.product:visible')).toHaveCount(4)
    if(width<=820) await page.locator('#toggle').click()
    await page.locator('nav a').first().click()
    await page.locator('summary').first().click()
    await expect(page.locator('details[open]')).toHaveCount(1)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    if([1440,390].includes(width)){
      await page.goto(base+'/#inicio')
      await page.screenshot({path:'test-results/'+width+'.png'})
    }
  }
  for(const path of ['/privacidad.html','/terminos.html','/reembolsos.html','/admin']){
    await page.goto(base+path)
    await expect(page.locator('main h1')).toBeVisible()
  }
  expect(errors).toEqual([])
  expect((await request.get(base+'/api/catalog')).status()).toBe(200)
  if(!process.env.SITE_URL) expect((await request.put(base+'/api/catalog',{data:[]})).status()).toBe(403)
})
