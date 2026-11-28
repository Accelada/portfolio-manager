# Investigación inicial de proyectos abiertos

Consulta: 2026-11-28. Revisión preliminar de los README y metadatos públicos; no se han identificado hashes de commit ni auditado en profundidad código, dependencias, datos o calidad de tests. Estas verificaciones siguen pendientes antes de reutilizar componentes. Los enlaces apuntan a ramas cambiantes.

| Proyecto | Licencia declarada | Función observada y valoración preliminar |
| --- | --- | --- |
| [Wealthfolio](https://github.com/wealthfolio/wealthfolio) | AGPL-3.0 | Local, múltiples cuentas, importación y retornos ponderados por tiempo y dinero. Tests pendientes; adaptación alta por arquitectura distinta. |
| [Portfolio Performance](https://github.com/portfolio-performance/portfolio) | EPL-1.0 | Aplicación Java con módulos de pruebas e importadores. Algoritmos y cobertura aún sin inspeccionar; adaptación alta. |
| [Ghostfolio](https://github.com/ghostfolio/ghostfolio) | AGPL-3.0 | Web Angular/NestJS/Prisma con autohospedaje y carpeta de tests de importación. Adaptación alta. |
| [DGPC](https://github.com/CNugteren/DGPC) | MIT | Analiza CSV DEGIRO; advierte que hace simplificaciones y no interpreta todos los CSV. Contiene tests, calidad sin evaluar. Adaptación media/alta desde Python. |
| [StockPortfolioTracker](https://github.com/icheered/StockPortfolioTracker) | GPL-3.0 | Servicio Python con CSV DEGIRO e historial; requiere RethinkDB. Tests sin verificar; adaptación alta. |

Actividad, commits, licencias de dependencias y fuentes de precios, algoritmos y referencias comerciales Sharesight, getquin, Parqet y DonkyCapital requieren revisión adicional. Esto no certifica compatibilidad de licencias. `package.json` declara ISC, pero no hay archivo LICENSE; confirmar intención del propietario antes de definir o modificar la licencia.

**Decisión provisional:** mantener el stack y desarrollar componentes propios contrastados con metodología y fixtures sintéticos. Reutilizar módulos requiere evaluar obligaciones y atribución; AGPL/GPL pueden imponer condiciones de distribución y servicio, y MIT exige conservar avisos. Adaptar o bifurcar aplicaciones supondría cambios de arquitectura y costes elevados, pendientes de evaluación y autorización. No se ha copiado código externo.
