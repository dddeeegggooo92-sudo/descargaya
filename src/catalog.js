/** @type {Array<{name:string, category:string, description:string, art:string, price?:string}>} */
export const items = [
  {name:'Plantillas para emprendedores', category:'Negocios', description:'Llevá el registro de ventas, clientes y tareas de tu negocio con plantillas editables.', art:'ventas'},
  {name:'Recetario digital práctico', category:'Cocina', description:'Elegí entre recetas saludables y tradicionales y seguí los pasos desde tu celular.', art:'recetas'},
  {name:'Biblioteca de recursos educativos', category:'Educación', description:'Explorá lecturas y materiales de estudio organizados por tema para tus proyectos.', art:'libros'},
  {name:'Kit de organización digital', category:'Productividad', description:'Planificá tu semana, ordená proyectos y seguí tus metas con planificadores en PDF.', art:'agenda'}
]
export const whatsapp='https://wa.me/542974197182'
export const inquiry=name=>whatsapp+'?text='+encodeURIComponent('¡Hola! Quiero confirmar el precio y la forma de pago para comprar «'+name+'».')
