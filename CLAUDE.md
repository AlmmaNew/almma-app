# Normas para Claude en este proyecto

## Base de datos (Supabase)

Arturo no distingue en los avisos de permiso qué consulta lee y cuál escribe, así que un «Permitir» suyo en ese aviso NO vale como visto bueno para cambiar datos.

- **Leer** (solo `select`, sin funciones que escriban): sin preguntar.
- **Cambiar o borrar datos reales, o cambiar la estructura** (tablas, funciones, permisos, funciones del servidor): antes, decirlo en el chat en castellano sencillo, sin SQL: qué se cambia, cuántas filas u órdenes afecta y si se puede deshacer. Terminar con la pregunta y esperar su sí.
- Su sí vale solo para lo que se ha descrito. Si el cambio crece o resulta ser otro, volver a preguntar.
- Antes de un cambio o borrado, contar con un `select` las filas afectadas. Si al hacerlo no coinciden, parar y decirlo.
- Los cambios de estructura se prueban antes en el proyecto de pruebas.

Este archivo está en una web pública: no escribir aquí claves, datos de clientes ni nada privado.
