# Mantenimiento de PACOFLIX

## Desarrollo local

1. Crea un archivo `.env.local` a partir de `.env.example`. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` del entorno que corresponda. Para pruebas de escritura, usa un entorno de prueba.
2. Con Node.js 24, ejecuta `npm ci` y `npm run dev`. Abre la dirección de Vite con la ruta `/pacoflix/`.
3. Ejecuta `npm test` y `npm run build`. Las cuatro pruebas actuales cubren el progreso local. La compilación de Actions usa valores ficticios y no valida la conexión a Supabase.

## Seguridad y publicación

- Revisar RLS con cuentas de usuario y administración y comprobar que el servidor rechaza escrituras sin el rol adecuado.
- Mantener `.env.local` fuera de Git y usar solo la clave publicable en Vite. Nunca usar claves secretas o `service_role` en el cliente.
- Revisar permisos de los vídeos y si quedan enlaces en el historial público. RLS controla las filas de Supabase, pero los permisos del enlace dependen del proveedor de vídeo.
- Comprobar el workflow de Keep Alive y revisar periódicamente dependencias con `npm audit`. Tras actualizar, ejecutar pruebas y compilación.
- Validar inicio de sesión, catálogo, capítulos, reproducción y operaciones de administración. Comprobar capítulos que antes dependían del catálogo de respaldo.
- Antes de activar el despliegue automático, probar la compilación en revisión. Configurar GitHub Pages para recibir `dist/` desde Actions al aprobar el paso a producción. La rama de revisión solo compila y ejecuta pruebas.
- Para una demo enlazada desde el currículum, publicar únicamente `demo/` en un sitio independiente y actualizar el enlace principal del README.

## Próximas mejoras

- Entregar sobres manuales con mensaje personal. Resolver la apertura en una transacción de servidor y comprobar reintentos y clics simultáneos.
- Añadir apertura animada, cromos aleatorios o elegidos, álbum, duplicados, colecciones, rarezas, secretos y avisos Realtime.
- Añadir logros manuales y por acciones verificables. El progreso actual registra la selección del capítulo y vive en el navegador. Medir finalizaciones antes de vincularlas a logros y planificar la sincronización entre dispositivos.
- Ampliar las pruebas, revisar el tamaño del JavaScript inicial y comprobar la interfaz en móvil.
