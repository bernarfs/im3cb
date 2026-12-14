# Control de cursos del semestre · IM3CB

1. Abre el proyecto de Apps Script que atiende las calificaciones del portal. Aplica los cambios de `Codigo-calificaciones.gs` a ese proyecto: el bloque `CURSOS_SEMESTRE` y sus dos funciones, y los dos nuevos casos en `doPost`. Conserva las funciones y ajustes que ya estén en producción.
2. En Configuración del proyecto → Propiedades de la secuencia de comandos, agrega `CATALOGO_SEMESTRE_CLAVE`. Usa una clave aleatoria y exclusiva, de 24 a 256 caracteres, y guárdala en tu gestor de contraseñas. No la anotes en el código ni la compartas por chat. No hace falta crear `CATALOGO_SEMESTRE_ESTADO`: el sistema lo crea al guardar.
3. En Implementar → Administrar implementaciones, edita la implementación web vigente y despliega una versión nueva de esa misma implementación para conservar su URL.
4. Publica los archivos del portal desde GitHub Desktop: revisa cambios, crea el commit en `main` y pulsa **Push origin**.
5. En Panel docente → Cursos del semestre, carga la lista, marca los cursos que impartirás, escribe la clave privada y guarda. Abre el portal en otra ventana y revisa que solo figuren esos cursos.

Al instalar por primera vez, los nueve cursos siguen visibles. La selección controla únicamente las tarjetas del catálogo: no modifica accesos directos, asistencia, entregas, materiales ni calificaciones. La demostración pública de humanoides no forma parte de esta lista.

[Actualizar una implementación de Apps Script](https://developers.google.com/apps-script/concepts/deployments)
