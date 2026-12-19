# Johan Escobar · Software Developer

Portafolio bilingüe de [Johan Escobar](https://github.com/johanescobar-dev), fundador de [Sammir Technologies](https://sammirtech.com) en Guadalajara de Buga, Colombia.

La identidad Pliegue usa una J trazada en capas, tipografía Archivo y anotaciones en IBM Plex Mono. Cada caso empieza con una pregunta de ingeniería y enlaza su evidencia.

El código original se distribuye bajo MIT. La marca, los textos personales, fotografías, capturas y gráficos de identidad quedan reservados a sus titulares. Las fuentes conservan sus licencias propias.

[Portafolio en español](https://johan-escobar-portfolio.arangoescobarjohansammir.workers.dev/es/) · [English](https://johan-escobar-portfolio.arangoescobarjohansammir.workers.dev/en/) · [Casos de estudio](https://johan-escobar-portfolio.arangoescobarjohansammir.workers.dev/es/proyectos/) · [Integración continua](https://github.com/johanescobar-dev/johan-escobar-portfolio/actions)

![Portada en escritorio](docs/desktop.png)

[Ver captura móvil](docs/mobile.png)

## Desarrollo

Usa Node.js 24 y npm 11. Desde la raíz, ejecuta `npm ci`, después `npx playwright install chromium` y `npm run dev`. Abre http://localhost:3000/es/. Las redirecciones de Cloudflare solo se aplican en el alojamiento.

| Comando | Función |
| --- | --- |
| npm run format | Formatea fuentes, funciones y pruebas |
| npm run check | Prettier, TypeScript, ESLint y Vitest |
| npm run build | Exporta las páginas de producción a out |
| npm run preview | Sirve la exportación local en el puerto 4173 |
| npm run e2e | Playwright inicia la vista previa o usa TEST_URL para comprobar producción |

## Arquitectura y mantenimiento

Para publicar sin editar código sigue la [guía de fichas PDF](fichas/README.md). El comando `npm run fichas` prepara los datos y las descargas antes de dev, check y build. Reinicia el servidor de desarrollo si cambias un PDF. El origen predeterminado está en src/content/origin.json. Si usas NEXT_PUBLIC_SITE_URL, expórtala también en el entorno de compilación para generar los QR.

Next.js App Router prerenderiza cada idioma y proyecto. React gestiona menú, tema y formulario. Tailwind aporta la base de estilos. Los colores, las fuentes y la retícula viven en src/app/site.css. El contenido se sirve incluso si GitHub está fuera de línea.

- En src/content/projects.ts añade un proyecto al esquema validado por Zod. Incluye slug, tecnologías, ruta de evidencia y cuatro textos por idioma (pregunta, resumen, decisión y alcance). Solo añade demo si existe. Revisa los diagramas, la numeración y las pruebas al cambiar los destacados. Para un enlace secundario usa catalog.
- La ruta opcional de src/app/[locale] genera la portada, catálogo y casos. Edita ahí la biografía y formación en ambos idiomas. Para certificaciones incorpora únicamente documentos públicos autorizados. Las habilidades proceden de cada proyecto.
- Para añadir un idioma amplía languages, las traducciones, el mapa de rutas, los enlaces alternativos y las pruebas. El origen canónico se configura en src/content/site.ts mediante NEXT_PUBLIC_SITE_URL, sin barra final.
- [CV en español](public/cv/johan-escobar-es.pdf) · [English résumé](public/cv/johan-escobar-en.pdf) · [LinkedIn](https://www.linkedin.com/in/johan-sammir-arango-escobar-184a2a38b). Al actualizar los PDF autorizados, conserva los nombres de archivo y revisa los enlaces internos en ambos idiomas. Resume.tsx comparte la descarga entre el menú, la presentación y el contacto. El perfil de LinkedIn se configura en src/content/site.ts.
- Mantén los cambios pequeños en feat/, fix/ o docs/ y usa Conventional Commits. Revisa diferencias, secretos, pruebas y licencias antes de abrir una solicitud de cambios.

## Publicación

Cloudflare Workers sirve out con Static Assets y ejecuta functions/worker.ts para el contacto. El proyecto usa workers.dev, sin cambios de DNS. La primera entrega se hizo mediante Wrangler. El flujo .github/workflows/portfolio.yml valida cada solicitud de cambios y main. Para activar el despliegue automático configura en GitHub Actions el secreto CLOUDFLARE_API_TOKEN con permiso para editar scripts de Workers en la cuenta de destino y después la variable CLOUDFLARE_ACCOUNT_ID. Ejecuta el flujo manualmente y comprueba el paso Release validated export. Si falta el identificador o el token, el flujo solo valida. Cada despliegue automático registra el commit en /revision.txt, verifica el valor publicado y ejecuta Playwright contra producción. No conectes un segundo mecanismo de publicación.

Para volver a una versión anterior usa el historial de despliegues del Worker y corrige main antes de publicar de nuevo. Para un dominio propio revisa primero los registros existentes y solicita autorización. Añade el nombre exacto en la sección de dominios personalizados del Worker, actualiza NEXT_PUBLIC_SITE_URL y los dominios permitidos en Turnstile. Comprueba HTTPS, enlaces alternativos, sitemap y formulario. Conserva los registros de correo.

## Contacto y privacidad

1. Crea un widget administrado en [Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile) para el host de producción sin protocolo ni ruta. El cliente indica la acción contact. El servidor comprueba tanto la acción como el host.
2. En Workers & Pages abre johan-escobar-portfolio → Settings → Variables and Secrets. Crea TURNSTILE_SITE_KEY como texto y TURNSTILE_SECRET como secreto.
3. Crea un formulario en [Formspree](https://formspree.io/) con el buzón personal como destinatario verificado. Guarda únicamente el identificador final de https://formspree.io/f/XXXXXXXX como secreto FORMSPREE_FORM_ID del Worker. Guarda y despliega la configuración. El plan gratuito permite 50 envíos mensuales. El proveedor conserva los mensajes en su panel, revisa y elimina periódicamente los que ya no necesites. El correo de contacto se gestiona por separado en src/content/contact.ts. No se requiere dominio propio ni acceso a la infraestructura de Sammir Technologies.
4. Recarga la portada. GET /api/contact solo devuelve la clave pública o null si falta configuración. La presencia del formulario indica que hay configuración, sin garantizar su validez. Ante un fallo sigue disponible el enlace de correo.
5. Envía un mensaje de prueba desde el sitio, confirma su llegada a la bandeja autorizada y comprueba la dirección de respuesta. Si falla, revisa el hostname de Turnstile, el estado del proveedor y los nombres de las variables. Nunca publiques secretos ni cuerpos de mensajes en incidencias.

El Worker limita a cinco intentos válidos por IP cada 60 segundos por ubicación de Cloudflare. No almacena una base de mensajes. Las pruebas de Vitest aíslan las API externas. Las pruebas de navegación no envían correos reales.

Las capturas de portada muestran el portafolio. La imagen de Billar y Tejo procede del panel remoto autorizado en modo demo con datos ficticios. Los diagramas explican procesos y no sustituyen capturas de aplicaciones. Los proyectos externos mantienen sus licencias. Las fuentes se distribuyen con sus licencias en public/fonts.
