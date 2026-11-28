# Copias y restauración

Antes de almacenar información real, definir copias cifradas independientes de Neon, su retención, ubicación privada y control de acceso. Incluir esquema, hechos, archivos originales, historial de migraciones y configuraciones necesarias; no incluir secretos en el repositorio. Ensayar restauración con `pg_restore` en una base aislada y comprobar integridad y reconciliación antes de considerar recuperable la copia. Los comandos exactos y la exportación completa están pendientes de implementación y pruebas. La retención de Neon no sustituye una copia independiente.
