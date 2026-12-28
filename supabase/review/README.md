# Prueba de sobres para administración

En **Administración**, abre **Enviar sobre**, busca tu nombre, selecciona el perfil marcado como **(tú)** y escribe un mensaje. Después abre el sobre desde **Mis sobres**. Al recargar, **Ver mensaje** recupera el mensaje de la misma apertura.

El selector incluye todos los perfiles. Durante esta etapa, solo las cuentas con rol `admin` pueden acceder a la bandeja y solo al abrir sus propios sobres. Los sobres destinados a usuarios normales quedan pendientes sin mostrarse.

Actions prueba el SQL en PostgreSQL desechable y comprueba el buscador de destinatarios, los permisos del servidor y las aperturas simultáneas. Para una prueba local aislada, aplica `gift_envelopes.sql` a una base de prueba limpia que tenga `public.profiles` y configura su URL y clave publicable en `.env.local`.
