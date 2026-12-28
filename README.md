# PACOFLIX

**Una plataforma audiovisual personalizada que creé como regalo para Paco.**

PACOFLIX reúne sus temporadas y capítulos en un catálogo propio. Diseñé dos experiencias: la de quien entra a elegir un capítulo y continuar donde lo dejó, y la de quien usa el panel para mantener el catálogo al día.

## Prueba la demo en tu navegador

La demo incluye una serie de ciencia ficción ficticia y un clip de muestra. No necesitas cuenta, instalar programas ni usar la terminal.

[**Abrir la demo de PACOFLIX**](https://ainhoanavarroortega.github.io/pacoflix/demo/)

![Pantalla de inicio de la demo de PACOFLIX](docs/demo-inicio.png)

1. Pulsa **Explorar catálogo**, abre una temporada y elige un capítulo.
2. Pulsa ▶ en el reproductor para ver el clip.
3. Pulsa **Marcar como visto** para ver cómo cambia el progreso. Desde el inicio, **Continuar viendo** te lleva al último capítulo seleccionado.
4. Si quieres probar el panel, abre **Administración**, crea una temporada y añade un capítulo. Puedes deshacer los cambios con **Restablecer demo**.


Los cambios de la demo se guardan en tu navegador y no afectan al catálogo privado.

![Catálogo ficticio de la demo](docs/demo-catalogo.png)

## Qué construí

| Experiencia | Qué permite |
| --- | --- |
| Catálogo y reproductor | Explorar temporadas, elegir capítulos y consultar el progreso. |
| Panel de administración | Gestionar temporadas y capítulos. La aplicación privada permite también importar capítulos en bloque. |
| Acceso privado | Iniciar sesión con Supabase y acceder al panel según el rol del perfil. |
| Demo de portfolio | Probar el catálogo, la reproducción y el panel con datos ficticios. |

La aplicación privada usa **React, Vite, Bootstrap y Supabase**. GitHub Actions ejecuta las pruebas de progreso y comprueba la compilación en la rama de revisión.

[Notas técnicas y seguimiento del proyecto](MANTENIMIENTO.md)
