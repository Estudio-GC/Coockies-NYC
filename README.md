# Cookies NYC: la app fuera de Claude

La app queda publicada gratis en GitHub Pages y guarda los datos en Supabase (base de datos en la nube, plan gratuito). Se usa desde la computadora y el celular con un correo y una contraseña.

- **GitHub** guarda el programa (código). El repositorio es público, pero **no contiene datos** del negocio.
- **Supabase** guarda los datos. Solo pueden verlos los correos que figuran en la tabla `usuarios_permitidos`.

## Paso 1. GitHub (5 minutos)

1. Creá una cuenta en https://github.com (si ya tenés, usala).
2. Conectá GitHub a Claude: https://claude.ai/connect-github
3. Creá un repositorio nuevo en https://github.com/new
   - Nombre: `cookies-nyc`
   - Visibilidad: **Public** (GitHub Pages gratis necesita repositorio público)
   - Sin README ni otros archivos.
4. Avisale a Claude el nombre del repositorio (por ejemplo `tu-usuario/cookies-nyc`). Claude sube los archivos.

## Paso 2. Supabase (10 minutos)

1. Creá una cuenta en https://supabase.com (podés entrar con GitHub).
2. **New project**: nombre `cookies-nyc`, una contraseña de base de datos (guardala) y región **South America (São Paulo)**.
3. Cuando termine de crearse, entrá a **SQL Editor → New query**, pegá todo el contenido de `supabase.sql`, cambiá `TU-CORREO@ejemplo.com` por tu correo y tocá **Run**.
4. **Authentication → Users → Add user → Create new user**: tu correo y una contraseña. Marcá **Auto Confirm User**.
5. **Authentication → Sign In / Providers**: desactivá **Allow new users to sign up**, así nadie más puede crearse una cuenta.
6. **Project Settings → API** (o **Data API / API Keys**): copiá la **Project URL** y la clave **anon** o **publishable**. Pasáselas a Claude (son públicas por diseño; **nunca** pases la clave `service_role` ni `secret`).

## Paso 3. Publicar

Claude completa `config.js` con esos datos y lo sube. Después, en el repositorio de GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**. En uno o dos minutos la app queda en:

`https://TU-USUARIO.github.io/cookies-nyc/`

## Paso 4. Pasar los datos actuales

1. Abrí la dirección anterior e ingresá con tu correo y contraseña.
2. Andá a **Ajustes → Importar respaldo…** y elegí el archivo `datos-iniciales.json`.
3. Verificá que arriba diga **200 clientes · 20 productos**.

Desde ese momento, cargá todo en la versión nueva. La versión dentro de Claude queda como estaba y ya no se actualiza.

## Respaldo

En **Ajustes → Descargar respaldo** bajás un archivo con todos los datos. Conviene hacerlo una vez por semana y guardarlo en Drive. El plan gratuito de Supabase pausa el proyecto si pasa una semana sin uso; se reactiva desde el panel de Supabase con un botón.

## En el celular

Abrí la dirección en Chrome o Safari y elegí **Agregar a pantalla de inicio**: queda como un ícono más.
