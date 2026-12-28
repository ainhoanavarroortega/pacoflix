# PACOFLIX

Plataforma audiovisual personalizada, construida con React, Vite y Supabase. Esta edición de desarrollo conserva la interfaz del Pacoverso y añade una demostración aislada con contenido original ficticio.

## Probar la demo

Abre `demo/index.html` en el navegador (preferiblemente desde un servidor HTTP local). No necesita cuenta, Supabase, npm ni claves. Incluye catálogo, reproductor de un clip original, progreso local y administración simulada. Solo los archivos de `demo/` están preparados para publicarse como demostración independiente. No incluyas el material personal de `public/` en el portfolio sin revisar sus permisos.

## Ejecutar la versión privada

1. Copia tu `.env.local` anterior junto a `package.json`. Usa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (también se acepta la variable antigua `VITE_SUPABASE_ANON_KEY`). Nunca utilices una clave `service_role` o secreta en Vite.
2. En PowerShell ejecuta `npm.cmd ci` y `npm.cmd run dev`. Abre la URL que aparece, incluida la ruta `/pacoflix/`.
3. Inicia sesión con tu correo y contraseña. Comprueba catálogo, capítulos, reproducción y panel de administración sin alterar datos hasta verificar la versión.
4. Ejecuta `npm.cmd test` para las pruebas unitarias y `npm.cmd run build` para la compilación.

## Organización

- `src/components/`: elementos visuales reutilizados de la versión recuperada.
- `src/pages/`: catálogo, visualización y panel privado.
- `src/services/`: acceso a autenticación, catálogo y almacenamiento de progreso.
- `src/hooks/useAuth.js`: sesión y comprobación del perfil autorizado.
- `demo/`: sitio estático independiente, sin credenciales ni enlaces al catálogo original.
- `tests/`: pruebas del tratamiento del progreso.

## Cambios de esta fase

- Se elimina el catálogo local que contenía enlaces reales de vídeo. El catálogo privado se consulta exclusivamente a Supabase; un fallo de conexión ya no muestra datos privados de respaldo. Los capítulos que no tengan URL en la base de datos no se reproducirán. No se han importado ni cambiado registros de producción.
- Se bloquea la interfaz privada hasta confirmar que existe un perfil con rol permitido. La autorización definitiva sigue estando en las políticas RLS del servidor.
- Se centralizan las consultas del panel. Crear un registro no sobrescribe silenciosamente otro registro con el mismo identificador; la importación masiva mantiene su operación de actualización/inserción original.
- Se conservan las claves anteriores de almacenamiento local del progreso privado. El progreso original significa capítulo seleccionado como visto, no reproducción completada; la demo permite marcar/desmarcar y marca al finalizar el clip.
- El reto local CTF no concede permisos reales.
- Se fijan las dependencias a las versiones del lockfile recuperado, sin actualizarlas.

## Seguridad y publicación

No publicar esta carpeta completa todavía. Los enlaces previamente publicados pueden seguir en el historial Git, cachés o copias. Revisar los permisos de Google Drive y retirar el acceso por enlace cuando corresponda; una clave publicable no es un secreto y RLS no protege una URL de terceros una vez compartida. La demo no usa la base de datos. No borres el workflow `supabase-keep-alive.yml` del repositorio original. No se ha modificado GitHub ni Supabase en esta fase.

Pendiente: validar compilación e inicio de sesión real, comprobar escrituras en un entorno de prueba, verificar los capítulos que antes dependían del catálogo de respaldo, revisar dependencias y limpiar el historial público si corresponde. No se ha rediseñado todavía toda la aplicación privada.
