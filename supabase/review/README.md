# Prueba de sobres para administración

En **Mis sobres**, pulsa **Enviar sobre**, busca tu nombre, selecciona el perfil marcado como **(tú)** y escribe un mensaje. Vuelve a **Mis sobres** y pulsa **Abrir sobre**. Los sobres que se abren por primera vez reciben un cromo aleatorio. **Ver contenido** recupera el mismo cromo y mensaje tras recargar. Los sobres abiertos antes de añadir los cromos conservan su mensaje.

El selector incluye todos los perfiles. Durante esta etapa, solo las cuentas con rol `admin` pueden acceder a la bandeja y abrir sus propios sobres. Los sobres destinados a usuarios normales quedan pendientes sin mostrarse.

Actions prueba el SQL en PostgreSQL desechable y comprueba los destinatarios, los permisos del servidor y las aperturas simultáneas. Para una prueba local aislada, aplica primero `gift_envelopes.sql` y luego `gift_envelope_cards.sql` a una base de prueba limpia que tenga `public.profiles`. Configura su URL y clave publicable en `.env.local`.
