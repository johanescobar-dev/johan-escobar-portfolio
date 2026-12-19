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

Next.js App Router prerenderiza cada idioma y proyecto. React gestiona menú, tema y formulario. Tailwind aporta la base de estilos. Los colores, las fuentes y la retícula viven en src/app/site.css. El contenido se sirve incluso si GitHub está fuera de línea.

- En src/content/projects.ts añade un proyecto al esquema validado por Zod. Incluye slug, tecnologías, ruta de evidencia y cuatro textos por idioma (pregunta, resumen, decisión y alcance). Solo añade demo si existe. Revisa los diagramas, la numeración y las pruebas al cambiar los destacados. Para un enlace secundario usa catalog.
- La ruta opcional de src/app/[locale] genera la portada, catálogo y casos. Edita ahí la biografía y formación en ambos idiomas. Para certificaciones incorpora únicamente documentos públicos autorizados. Las habilidades proceden de cada proyecto.
- Para añadir un idioma amplía languages, las traducciones, el mapa de rutas, los enlaces alternativos y las pruebas. El origen canónico se configura en src/content/site.ts mediante NEXT_PUBLIC_SITE_URL, sin barra final.
- No hay CV publicado. Antes de enlazarlo, revisar los datos privados y guardar el PDF autorizado en public/cv con idioma en el nombre. Añadir la descarga al menú, presentación y contacto. Verificar el PDF en móvil.
- Mantén los cambios pequeños en feat/, fix/ o docs/ y usa Conventional Commits. Revisa diferencias, secretos, pruebas y licencias antes de abrir una solicitud de cambios.

## Publicación

Cloudflare Workers sirve out con Static Assets y ejecuta functions/worker.ts para el contacto. El proyecto usa workers.dev, sin cambios de DNS. La primera entrega se hizo mediante Wrangler. El flujo .github/workflows/portfolio.yml valida cada solicitud de cambios y main. Para activar el despliegue automático configura en GitHub Actions el secreto CLOUDFLARE_API_TOKEN con permiso para editar scripts de Workers en la cuenta de destino y después la variable CLOUDFLARE_ACCOUNT_ID. Ejecuta el flujo manualmente y comprueba el paso Release validated export. Sin el identificador el flujo solo valida. No conectes un segundo mecanismo de publicación.

Para volver a una versión anterior usa el historial de despliegues del Worker y corrige main antes de publicar de nuevo. Para un dominio propio revisa primero los registros existentes y solicita autorización. Añade el nombre exacto en la sección de dominios personalizados del Worker, actualiza NEXT_PUBLIC_SITE_URL y los dominios permitidos en Turnstile. Comprueba HTTPS, enlaces alternativos, sitemap y formulario. Conserva los registros de correo.

## Contacto y privacidad

El formulario permanece oculto sin NEXT_PUBLIC_TURNSTILE_KEY. Configura TURNSTILE_SECRET, RESEND_KEY, MAIL_FROM y MAIL_TO como secretos del Worker. Verifica el remitente en Resend, limita las solicitudes por IP para /api/contact, autoriza el host en Turnstile y añade la clave pública como variable de compilación. Comprueba el estado de error y la llegada de un envío autorizado al buzón. Nunca guardes claves en Git. La aceptación de la API no garantiza recepción.

Las capturas de portada muestran el portafolio. La imagen de Billar y Tejo procede del panel remoto autorizado en modo demo con datos ficticios. Los diagramas explican procesos y no sustituyen capturas de aplicaciones. Los proyectos externos mantienen sus licencias. Las fuentes se distribuyen con sus licencias en public/fonts.
