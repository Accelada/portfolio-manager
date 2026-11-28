# Auditoría y hoja de ruta

Referencia: [especificación maestra](PORTFOLIO_MANAGER_CODEX.md). La rama local contiene una demo sin servicios ni persistencia; la especificación y cambios previos de AGENTS.md y next-env.d.ts estaban sin registrar y se han conservado.

| Fase | Estado y siguiente entrega |
| --- | --- |
| 0 | Auditoría inicial y estudio de referencias iniciados; queda investigación detallada por revisión y pruebas. |
| 1 | Incompleta. Existe una política pura de autorización de propietario, aún no conectada. Integrar proveedor OTP, límites compartidos, sesiones revocables, comprobación en servidor y despliegue seguro. |
| 2 | Pendiente. Solo existe selección de nombre de archivo; no hay lectura ni adaptadores. Definir contrato multibróker y validar DEGIRO con fixtures sintéticos. |
| 3 | Parcial. XIRR usa ACT/365, validación, cota ampliable y rechazo conservador de flujos ambiguos; sigue usando floats y necesita validación adicional. Faltan ledger, FIFO, conciliación y decimal. |
| 4–7 | Pendientes: datos históricos con cobertura, TWR, riesgo, IPC por flujo, benchmarks, fiscalidad, seguridad operacional y validación privada. |

La demo ofrece gráficos, filtros, tema, tablas y mensajes de limitaciones, pero no garantiza cálculos ni privacidad de una cartera real. El ajuste de inflación utiliza un índice sintético y ajusta cada aportación ficticia por separado; no sustituye al IPC oficial. Los filtros no recalculan KPI de periodo y se indica explícitamente en el gráfico. La sección multibróker muestra los conectores pendientes y no acepta archivos. No usar datos reales.

Prioridad inmediata: integrar OTP con las restricciones de propietario único; implementar sesiones y autorización en cada acceso y pruebas de abuso antes de habilitar datos privados. Después registro multibróker, DEGIRO, ledger y motor financiero. No se han ejecutado pruebas privadas: faltan archivos.

## Recorrido funcional pendiente

1. Autenticación: aprovisionar el propietario, desactivar alta pública en Neon Auth, limitar solicitudes y verificaciones con almacenamiento compartido, conectar OTP, cierre/revocación y comprobar autorización en todas las rutas y operaciones. La configuración de Neon consultada el 28-11-2026 permite el registro; la función local de sesión aún no protege rutas.
2. Importación: integrar el lector posicional en la interfaz, confirmar fecha de snapshot, normalizar todas las columnas y mostrar errores y advertencias por fila. La lectura local experimental no es una importación persistida.
3. Conciliación y almacenamiento: enlazar órdenes, fills y movimientos sin duplicar, resolver conflictos de multiplicidad y guardar lote, originales y hechos bajo transacción con bloqueo por cuenta. Probar reimportaciones y concurrencia en desarrollo.
4. Motor: conectar cálculos decimales a hechos persistidos, cubrir FIFO, eventos corporativos, saldos por moneda, costes y datos incompletos; conservar el residual sin explicar. Las funciones existentes son aisladas.
5. Dashboard: servir exclusivamente datos autenticados de Neon, con fecha, calidad, filtros y métricas disponibles; no crear historia sin precios y FX verificables.
6. Validación y publicación: prueba integral con proveedor simulado y datos sintéticos, comprobación de seguridad, respaldo/restauración y configuración de alojamiento. No se ha desplegado la aplicación.
