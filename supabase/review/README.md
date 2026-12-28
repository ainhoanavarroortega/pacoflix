# Prueba de sobres para administración

El flujo de prueba aparece dentro de Administración. Solo tu cuenta administradora puede enviarse sobres y abrir los suyos, incluso si hay otras cuentas administradoras.

1. Usa una instancia de Supabase de prueba con la tabla `public.profiles` y un perfil con rol `admin`. Configura su URL y clave publicable en `.env.local` y añade `VITE_ENABLE_GIFT_ENVELOPES=true`.
2. Ejecuta `supabase/review/gift_envelopes.sql` únicamente en la base de prueba. El script parte de una base sin la versión anterior de sobres.
3. Ejecuta `npm run dev` y entra con tu cuenta administradora. Abre **Administración**, escribe un mensaje y pulsa **Enviarme el sobre**.
4. En **Mis sobres**, pulsa **Abrir sobre**. Tras recargar, **Ver mensaje** recupera el mensaje de la misma apertura.

Actions prueba el SQL en PostgreSQL desechable y comprueba el aislamiento entre cuentas y las aperturas simultáneas. El sistema permanece fuera de la web publicada mientras esté en revisión.
