# Formulario David

Proyecto base de Next.js creado en esta carpeta con TypeScript, App Router y ESLint.

## Envio del formulario por correo

El formulario de participacion envia cada comentario por SMTP usando la cuenta `correo@leycrisisclimaticave.org` y reenvia el contenido a `Leycontralacrisisclimatica@gmail.com`, con copia a `Davidvetancourt@gmail.com` y `joshuamoises1995@gmail.com`, desde una ruta del servidor en Next.js.

Variables necesarias en `.env.local`:

```env
SMTP_HOST=mail.privateemail.com
SMTP_PORT=587
SMTP_USER=correo@leycrisisclimaticave.org
SMTP_PASS=tu_password
SMTP_FROM=correo@leycrisisclimaticave.org
SMTP_TO=Leycontralacrisisclimatica@gmail.com
SMTP_CC=Davidvetancourt@gmail.com,joshuamoises1995@gmail.com
```

Tambien se incluye un archivo `.env.example` con el formato esperado.

## Scripts

- `npm run dev`: inicia el servidor de desarrollo.
- `npm run build`: genera la build de producción.
- `npm run start`: sirve la build de producción.
- `npm run start:standalone`: arranca la build portable generada en `.next/standalone`.
- `npm run lint`: ejecuta ESLint.

## Deploy al servidor

La build de despliegue directo se genera en modo `standalone`.

Despues de ejecutar `npm run build`, sube al servidor estos elementos:

- `.next/standalone/`
- `.next/static/`
- `public/`

En el servidor, coloca `.next/static` dentro de la carpeta `.next` junto al contenido de `standalone`, copia `public`, configura las variables de entorno SMTP y arranca con:

```bash
node server.js
```