# Esquema multibróker

Las migraciones SQL son aditivas y se versionan en `migrations/`. La aplicación comparte tablas para todas las plataformas; el nombre del bróker se obtiene mediante cuenta y plataforma, o la vista `transactions_with_platform`. DEGIRO se registra como no disponible hasta verificar su adaptador. Las migraciones 001 y 002 se aplicaron a la rama `production` de Neon el 28 de noviembre de 2026, con autorización del propietario.

```mermaid
erDiagram
  platforms ||--o{ investment_accounts : agrupa
  investment_accounts ||--o{ import_batches : importa
  import_batches ||--o{ import_files : contiene
  import_files ||--o{ import_rows : contiene
  investment_accounts ||--o{ transactions : registra
  instruments ||--o{ transactions : identifica
  instruments ||--o{ instrument_listings : cotiza
  transactions ||--o{ transaction_sources : documenta
  import_rows ||--o{ transaction_sources : origina
  investment_accounts ||--o{ cash_movements : registra
  investment_accounts ||--o{ portfolio_snapshots : conserva
  portfolio_snapshots ||--o{ position_snapshots : contiene
  calculation_runs ||--o{ portfolio_valuations : genera
  calculation_runs ||--o{ performance_metrics : genera
```

Cantidades e importes usan `numeric`; movimientos de efectivo usan signo positivo para entradas y negativo para salidas. La tasa FX indica unidades de destino por unidad de origen; `fx_to_eur` expresa euros por unidad de la divisa original. Un nulo indica información desconocida, no cero. Fechas sin hora usan `date`; solo instantes conocidos usan `timestamptz`.

Las claves de deduplicación son opcionales: no se inventan si no existe una identidad fiable. Los enlaces a filas preservan procedencia múltiple. Los datos derivados se asocian a ejecuciones; la publicación atómica de una ejecución completa requiere servicio transaccional y validación de estado, aún pendientes. Los costes de ejecución y de movimientos representan fuentes distintas que deben conciliarse, no sumarse automáticamente. No existe aún importador ni acceso seguro a datos reales.

Para migrar, usar `DATABASE_URL_DIRECT` con conexión directa al entorno autorizado y ejecutar `npm run db:migrate`; el script registra hashes y ejecuta las migraciones pendientes en una transacción. Probar primero en una rama de desarrollo aislada. No aplicar a producción sin autorización expresa. El rol de aplicación debe tener privilegios mínimos distintos de los del rol de migración.
