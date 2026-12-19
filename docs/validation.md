# Verificación del portafolio

## Publicación para postulaciones

- GitHub Actions valida cada cambio de main, publica la exportación en Cloudflare y comprueba la revisión y la navegación públicas. El [historial de ejecuciones](https://github.com/johanescobar-dev/johan-escobar-portfolio/actions) contiene los resultados por commit.
- Se verificó una entrega real desde la web hasta la bandeja de entrada de Gmail sin intervención manual. Formshield había clasificado dos consultas legítimas como spam. Se desactivó ese filtro en el formulario. El Worker conserva la validación de Turnstile y el límite por IP. Conviene revisar periódicamente los mensajes no deseados y el consumo del plan.
- Los dos CV autorizados contienen una página con texto seleccionable y ocho enlaces. Se revisaron la composición y la extracción de texto. Las pruebas de navegador verifican la descarga por idioma y los enlaces de LinkedIn, además de los metadatos sociales.

## Mediciones históricas

Versión [79de452](https://github.com/johanescobar-dev/johan-escobar-portfolio/commit/79de452) publicada en [Cloudflare Workers](https://johan-escobar-portfolio.arangoescobarjohansammir.workers.dev/es/). Fecha de medición 19 de diciembre de 2026 UTC.

## Rendimiento y accesibilidad

Una ejecución móvil de Lighthouse 12.8.2 sobre la portada española pública produjo los siguientes resultados.

| Indicador | Resultado |
| --- | ---: |
| Rendimiento | 99/100 |
| Accesibilidad | 100/100 |
| Buenas prácticas | 100/100 |
| SEO | 100/100 |
| LCP | 2,1 s |
| CLS | 0 |
| Tiempo total de bloqueo | 90 ms |

Los valores son de laboratorio y pueden variar. No hay datos de campo suficientes para afirmar el cumplimiento de Core Web Vitals. El diagnóstico sugiere revisar JavaScript sin usar, compatibilidad heredada y recálculos de diseño. La puntuación automática de accesibilidad no certifica WCAG 2.2 AA. Quedan pendientes lectores de pantalla, navegación con zoom y comprobaciones en dispositivos físicos.

## Comprobaciones

- Prettier, TypeScript estricto, ESLint y compilación de producción completados. Tres pruebas unitarias sobre rutas, origen HTTPS y rechazo de envíos inválidos o sin configurar.
- Cinco pruebas de Playwright en Chromium pasaron en la exportación local y el dominio público. Se incluyeron 375, 768 y 1440 px, menús, navegación entre idiomas, persistencia del tema, catálogo, casos, ruta inexistente, enlace de correo e imagen de demostración.
- En la revisión de navegación con movimiento reducido y modo oscuro a 390 px se comprobó el primer foco en el enlace de salto, apertura con Enter y cierre con Escape. Se inspeccionaron cinco rutas sin desbordamiento horizontal ni errores de consola.
- La raíz redirige a /es/. La publicación usa HTTPS. Sitemap, robots e imagen social respondieron con éxito.
- La firma JE/ y la J plegada conservan su forma en ambas composiciones sin animación. En móvil el gráfico se sitúa bajo el nombre. El primer caso tiene una captura autorizada. Vías Buga y SJ AURUM requieren capturas para completar la revisión visual.

## Alcance pendiente

Quedan pendientes las capturas autorizadas para Vías Buga y SJ AURUM, la revisión con lectores de pantalla y las comprobaciones en dispositivos físicos. Los resultados históricos de Lighthouse corresponden a la revisión indicada al inicio de las mediciones.
