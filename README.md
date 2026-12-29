# Sergio Rodríguez Martínez · Portfolio

Portfolio en español con recursos estáticos y una API de citas en Cloudflare Workers. Para probar la agenda hace falta Wrangler.

## Contenido

- `index.html` contiene proyectos, perfil y contacto. Los filtros de `assets/portfolio.js` usan los temas de `data-tags`. Sin JavaScript se muestran todos los proyectos.
- La captura de Gantry procede de [su repositorio](https://github.com/seryio2004/gantry/blob/main/docs/load.png).
- La agenda sigue disponible en `/reserva/`, fuera del sitemap. Los enlaces antiguos de cancelación se redirigen allí.
- `assets/booking.js` consulta la disponibilidad y confirma o cancela llamadas. El enlace de cancelación es privado. La web no envía correos ni mensajes de confirmación.
- `assets/ascii.js` dibuja los modelos ASCII en 3D. Arrastra para girar el modelo de «Sobre mí» y usa «Anterior» y «Siguiente» para cambiarlo. La animación se puede pausar y respeta la preferencia de movimiento reducido. Sin JavaScript se muestra `assets/sampler-3d.webp`.
- `cv/index.html` es el CV imprimible. Para actualizar `cv/sergio-rodriguez.pdf`, imprime en A4 al 100 % sin encabezados ni pies de página.
- `portfolio.css` usa Geist y Geist Mono alojadas localmente bajo la licencia de `assets/OFL.txt`. El render del sampler usa la base y la tapa STL publicadas en Continuous Disintegration. Las capturas son de Bassdojo y SynthDojo.

Los tráileres de `assets/trailers/` se cargan al pulsar el botón del proyecto. Usa el mismo identificador en `data-video`, el nombre del MP4 y la lista de archivos de `build.mjs`. Incluye `video` en los temas del proyecto para que aparezca en el filtro de tráileres. `worker/range.mjs` sirve los vídeos por partes (206), algo que Safari necesita para reproducirlos.

## Agenda

Entra en https://srm.continuousdisintegration.com/agenda/ con la contraseña de gestión. La agenda se actualiza cada minuto mientras está abierta. Los avisos del navegador necesitan permiso y que la pestaña siga activa. Cada cita permite llamar y descargar el evento en formato ICS. Si cancelas una cita, avisa tú al cliente. Los calendarios externos y los festivos no se sincronizan. Bloquea los huecos ocupados en el panel.

El Worker utiliza un Durable Object SQLite con una fila única por hora y una por teléfono. Publica las próximas cuatro semanas de lunes a viernes de 16:00 a 20:00 en Europe/Madrid. Limpia registros pasados con una alarma horaria. El límite de intentos por ruta usa una clave derivada de la IP y caduca a los 15 minutos. El formulario no verifica la titularidad del teléfono.

El secreto de Worker `ADMIN_HASH` es el SHA-256 hexadecimal de `"Bearer " + encodeURIComponent(contraseña.trim())`. Se conserva entre despliegues. Para rotarlo, utiliza una contraseña aleatoria larga y actualiza el secreto en Cloudflare. No guardes la contraseña ni el hash en el repositorio.

Pruebas locales con Node 22 y Wrangler 4:

```sh
node --test worker/schedule.test.mjs
node build.mjs
npx wrangler@4.170.0 dev --local --port 9197 --var ADMIN_HASH:$(printf 'Bearer local-test-only' | sha256sum | cut -d' ' -f1)
```

En otra terminal, ejecuta `node worker/local-test.mjs` contra la instancia local. Usa datos sintéticos, comprueba la concurrencia y cancela la reserva creada.

## Publicación

El dominio es https://srm.continuousdisintegration.com/. El Worker `srm-labs-portfolio` es independiente del blog. Su única ruta es el subdominio exacto indicado en `wrangler.jsonc`.

Desde la raíz, con Node.js 22.12 o posterior y una sesión de Wrangler con acceso a la cuenta y la zona correspondientes, ejecuta:

```sh
node build.mjs
npx wrangler@4.170.0 deploy --dry-run
npx wrangler@4.170.0 deploy
```

El primer paso comprueba los enlaces locales y copia solo los archivos públicos a `dist/`. Si la carpeta contiene archivos ajenos al listado, detiene el proceso. Publica siempre desde esa carpeta mediante la configuración del proyecto. Los originales de `marca/`, las credenciales y los archivos del repositorio quedan fuera de la web.

Tras desplegar, revisa la portada, `/cv/`, `/cv/sergio-rodriguez.pdf` y `/sitemap.xml`. Comprueba que una dirección inexistente devuelve el estado 404 y que el dominio principal sigue sirviendo el blog.

### Despliegue automático

[GitHub Actions](.github/workflows/deploy.yml) comprueba cada push a `main` y publica el Worker en el entorno `production` si pasan las pruebas. También se puede ejecutar manualmente desde Actions. Configura `SRM_TOKEN` como secreto del repositorio o de ese entorno. Si Wrangler necesita identificar la cuenta, admite `CLOUDFLARE_ACCOUNT_ID` como secreto o variable. La contraseña de agenda se mantiene en el Worker.
