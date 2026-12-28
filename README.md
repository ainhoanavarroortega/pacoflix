# PACOFLIX

**Una plataforma audiovisual personalizada que creé como regalo para Paco.**

PACOFLIX reúne sus temporadas y capítulos en un catálogo propio. Diseñé dos experiencias: la de quien entra a elegir un capítulo y continuar donde lo dejó, y la de quien usa el panel para mantener el catálogo al día.

## Prueba la demo en tu navegador

La demo incluye una serie de ciencia ficción ficticia y un clip de muestra. No necesitas cuenta, instalar programas ni usar la terminal.

1. [Descarga la versión de revisión en ZIP](https://github.com/ainhoanavarroortega/pacoflix/archive/refs/heads/revision/app-privada.zip).
2. Descomprime el ZIP. En Windows, haz clic derecho sobre el archivo y elige **Extraer todo**.
3. En la carpeta extraída, abre **demo** y haz doble clic en **index.html**. Puede aparecer como **index** con el icono del navegador.
4. Pulsa **Explorar catálogo**, abre una temporada y elige un capítulo. Pulsa ▶ en el reproductor para ver el clip.
5. Pulsa **Marcar como visto** para ver cómo cambia el progreso de la temporada. Vuelve al inicio y usa **Continuar viendo** para retomar el capítulo.
6. Si quieres probar la otra parte del proyecto, abre **Administración**. Crea una temporada, selecciónala en el formulario de capítulos y guarda un capítulo de prueba. Puedes borrar tus cambios con **Restablecer demo**.

Los cambios de la demo se guardan en tu navegador y no afectan al catálogo privado.

## Qué construí

| Experiencia | Qué permite |
| --- | --- |
| Catálogo y reproductor | Explorar temporadas, elegir capítulos y consultar el progreso. |
| Panel de administración | Gestionar temporadas y capítulos. La aplicación privada permite también importar capítulos en bloque. |
| Acceso privado | Iniciar sesión con Supabase y acceder al panel según el rol del perfil. |
| Demo de portfolio | Probar el catálogo, la reproducción y el panel con datos ficticios. |

La aplicación privada usa **React, Vite, Bootstrap y Supabase**. GitHub Actions ejecuta las pruebas de progreso y comprueba la compilación en la rama de revisión.

[Notas técnicas y seguimiento del proyecto](MANTENIMIENTO.md)
