# Prueba de sobres

El flujo está disponible solo en el servidor local de Vite cuando se configura `VITE_ENABLE_GIFT_ENVELOPES=true`. Para probarlo con dos cuentas, configura una instancia de Supabase de prueba con la tabla `public.profiles` y perfiles con roles `admin` y `user`. Usa su URL y clave publicable en `.env.local`.

1. Ejecuta `supabase/review/gift_envelopes.sql` únicamente en la base de prueba.
2. Inicia Vite con `npm run dev`. En una sesión de administración, abre **Administración** desde el móvil y envía un sobre a un perfil de prueba.
3. En otro navegador con el perfil destinatario, entra en **Mis sobres** y pulsa **Abrir sobre**. Tras recargar, **Ver mensaje** recupera el mensaje de la misma apertura.
4. Si necesitas comprobar el permiso de destinatario, repite el paso anterior con un perfil distinto y verifica que su bandeja no contiene el sobre.

Actions prueba el SQL en PostgreSQL desechable con perfiles ficticios. El script de revisión se convertirá en una migración cuando se prepare la salida del sistema completo.
