# Portfolio Manager — especificación maestra para Codex

> **Instrucción de ejecución:** actúa como arquitecto full-stack sénior, ingeniero de datos financieros y responsable de seguridad. Trabaja sobre el workspace actual de VS Code y el repositorio público `Accelada/portfolio-manager`. Este documento es el contrato funcional y técnico del proyecto, no una orden de reescribirlo desde cero.

## 1. Objetivo y reglas de trabajo

Construir una aplicación web personal, autónoma, multibróker y autohospedable para reconstruir, gestionar y analizar inversiones desde la primera operación. El usuario descarga los extractos de su plataforma y los sube a la web; el backend importa, concilia, almacena y calcula; el frontend presenta los resultados. El cálculo financiero no dependerá de ChatGPT, Codex ni de una API de IA.

- Inspecciona primero el repositorio, `AGENTS.md`, dependencias, arquitectura, esquema, tests, cambios locales y funcionalidades existentes. Preserva lo que funciona y no sobrescribas trabajo del usuario. Adapta esta especificación al stack real y documenta desviaciones.
- Divide la ejecución en entregas pequeñas verificables. No te limites a redactar un plan: después del análisis inicial, implementa la primera tarea prioritaria viable, ejecuta pruebas y documenta el estado. No hagas migraciones destructivas ni despliegues remotos sin autorización.
- Usa español (es-ES), EUR por defecto, fechas ISO en almacenamiento y zona horaria configurable (Europe/Madrid por defecto). Conserva siempre divisa y fecha originales.
- No inventes datos, precios, operaciones, compatibilidades ni métricas. No presentes datos de ejemplo como reales. No ejecutes operaciones bursátiles.
- El repositorio es público. Nunca incluyas extractos reales, cifras personales, direcciones de correo del propietario, secretos, sesiones o bases de datos privadas en Git, issues, PR, logs, artefactos CI ni ejemplos. Usa fixtures sintéticos.
- Prioriza precisión financiera, privacidad, reproducibilidad y mantenibilidad antes que diseño ornamental o integración de nuevos brókeres.

## 2. Modelo de despliegue y autenticación (requisito obligatorio)

**Una instalación = un propietario.** No construir un SaaS, ni registro público, gestión de usuarios, equipos, roles comerciales, invitaciones o administración de cuentas de acceso. Cada persona que quiera usar Portfolio Manager obtiene el código de GitHub y despliega su propia instancia, con su propia base de datos, correo permitido, secretos y proveedor de correo. Nunca comparte los datos del propietario de otra instancia. Las cuentas de inversión (cuentas de bróker) sí pueden ser múltiples y no son cuentas de acceso web.

### 2.1 Flujo de acceso por código de correo (OTP)

1. Pantalla pública de acceso: introducir correo electrónico.
2. El servidor comprueba que el correo normalizado corresponde al único propietario configurado (`OWNER_EMAIL` o mecanismo equivalente privado del servidor). No aceptar registros de nuevos usuarios ni permitir cambiar el propietario desde la UI.
3. Si corresponde, emitir un código de un solo uso y enviarlo por correo. Mostrar una respuesta genérica idéntica para cualquier dirección, sin revelar si está autorizada.
4. Mostrar formulario para introducir el código recibido (no obligar a usar magic link). Permitir volver a solicitarlo con tiempo de espera y corregir la dirección.
5. Validar código y correo en servidor, crear sesión autenticada y abrir el dashboard. Consumir el código de forma atómica. Si falla, mostrar error genérico y posibilidad de reintento controlado.
6. Permitir cerrar sesión, revocar sesiones y volver a autenticarse; definir expiración y renovación de sesión. No implementar contraseñas ni páginas de registro.

### 2.2 Seguridad del acceso

- Preferir un proveedor de autenticación maduro que soporte OTP por email (por ejemplo Supabase Auth si ya se usa) o biblioteca auditada. Verificar sus opciones reales en la versión instalada y configurar envío de código, no enlace, y prohibición de alta automática. Aprovisionar al propietario una sola vez mediante procedimiento administrativo privado; si el proveedor requiere un usuario interno, no exponer gestión de usuarios. Aplicar la allowlist en servidor y, cuando sea posible, también en el proveedor; un usuario creado fuera del flujo no debe poder acceder.
- Si no existe alternativa mantenida y se justifica un OTP propio: generar código con CSPRNG (mínimo 6 dígitos, preferiblemente 8), guardar solo digest protegido mediante HMAC con secreto de servidor y vinculante a desafío/correo/instancia; comparar de forma segura, expirar en 5–10 minutos, invalidar códigos anteriores al reenviar, limitar intentos (p. ej. 5), impedir replay y carreras concurrentes. No guardar ni registrar códigos en claro. Revisar el diseño antes de habilitarlo en producción.
- Limitar peticiones de envío y verificación por IP, correo y desafío con almacenamiento persistente/compartido; cooldown de reenvío (p. ej. 60 s), protección antiabuso y mensajes no enumerables. No enviar correo a direcciones no permitidas. No confiar solo en límites del frontend. Configurar proveedor SMTP/transaccional con remitente verificado y secretos exclusivamente del servidor.
- Sesión mediante cookies `HttpOnly`, `Secure` en producción, `SameSite` apropiado, expiración y revocación. Proteger contra CSRF cuando corresponda; no guardar OTP ni tokens de sesión en localStorage. HTTPS obligatorio en producción.
- Autorización del propietario en **cada** endpoint, server action, descarga, consulta y mutación; middleware y UI por sí solos no bastan. Validar identidad incluso si se accede directamente a APIs. Aplicar RLS si se usa Supabase; evitar claves de servicio en cliente, buckets públicos y cachés compartidas de respuestas privadas (`Cache-Control: private, no-store` para datos sensibles).
- Ningún dato financiero antes del login. Evitar fugas por SSR, HTML estático, rutas de assets, logs, analytics, errores, CDN o prefetch. Cabeceras de seguridad, validación de entradas, sanitización y consultas parametrizadas. No enviar datos financieros a servicios de IA por defecto.
- Documentar que el correo es el factor de acceso: quien controle el buzón podría acceder. Recomendar MFA del proveedor de correo. No implementar bypass de producción. Los tests usarán correo simulado y datos sintéticos.

### 2.3 Instalación independiente

Entregar `.env.example` sin secretos con variables documentadas para propietario, URL base, BD, auth, proveedor de correo y datos de mercado (según stack). Configuración privada del propietario sin exposición `NEXT_PUBLIC_*`. Validar configuración al arrancar y fallar de forma segura si falta. Documentar inicialización, migraciones, aprovisionamiento, SMTP, rotación de secretos, recuperación de acceso, cambio administrativo del correo, copias de seguridad y restauración. Ofrecer despliegue reproducible en servidor propio mediante Docker Compose si encaja, y opción Vercel + BD gestionada si procede. No asumir que se usará un proveedor concreto ni que habrá varios usuarios.

## 3. Arquitectura y reutilización de software abierto

Antes de duplicar trabajo, inspecciona documentación, código, tests, licencia (incluidas dependencias y datos) y actividad de estos proyectos en revisiones identificables:

- Wealthfolio: https://github.com/wealthfolio/wealthfolio — interfaz, modelo de cuentas, importación, valoración y rentabilidad.
- Portfolio Performance: https://github.com/portfolio-performance/portfolio — metodología, TTWROR, IRR, dividendos, eventos corporativos, fiscalidad y tests.
- Ghostfolio: https://github.com/ghostfolio/ghostfolio — arquitectura web, proveedores, persistencia, API y posibles integraciones de IA.
- DGPC: https://github.com/CNugteren/DGPC — interpretación de archivos DEGIRO.
- StockPortfolioTracker: https://github.com/icheered/StockPortfolioTracker — reconstrucción histórica DEGIRO.

Como referencias funcionales adicionales, revisar Sharesight, getquin, Parqet y DonkyCapital sin copiar código, diseño propietario o recursos protegidos.

Genera `docs/OPEN_SOURCE_RESEARCH.md`: URL, licencia verificada, commit/tag y fecha de consulta, funcionalidades verificadas, algoritmos, calidad de tests, limitaciones, coste de adaptación y compatibilidad con licencia del proyecto. Compara mantener código propio, reutilizar módulos y adaptar/forkear una aplicación. No asumir que una licencia abierta permite incorporar cualquier código sin obligaciones; documentar atribución y condiciones de distribución. No copiar código ni cambiar de stack o licencia hasta justificar la decisión y recibir autorización si implica una modificación arquitectónica importante. Si no hay acceso a Internet, marca la investigación pendiente y continúa con trabajo independiente.

### 3.1 Separación de responsabilidades

Flujo: `CSV/XML/XLSX/PDF → adaptador de origen → normalización y validación → ledger persistente → motor financiero → API → dashboard`.

- Mantener el stack existente. Si todavía no está definido, propuesta inicial: Next.js + TypeScript, Tailwind/shadcn, Recharts, PostgreSQL/Supabase y biblioteca decimal. Python solo si aporta valor comprobable; no mantener dos implementaciones del mismo cálculo.
- Motor financiero puro, independiente de framework, plataforma, UI y base de datos; entradas/salidas tipadas, funciones deterministas y versionadas.
- Adaptadores independientes por plataforma; repositorio de datos y proveedores de mercado desacoplados; servicios de importación, conciliación, valoración y reporting separados. Procesos largos en trabajos persistentes si el alojamiento tiene límites de ejecución; progreso, reintentos y errores recuperables.
- Propuesta de organización (adaptar a la existente): `src/lib/importers/`, `src/lib/finance/`, `src/lib/market-data/`, `src/lib/database/`, `src/lib/auth/`, `src/app/`, `tests/`, `docs/`, `private-data/` (fuera de Git).

## 4. Importación multibróker

### 4.1 Experiencia de usuario

Pantalla con selector de plataforma, selector/creación de **cuenta de inversión**, fecha o periodo de los extractos, instrucciones de exportación específicas, tipos admitidos y zona de arrastrar archivos. Mostrar formatos soportados y estado de integración; permitir validar, previsualizar y confirmar.

Implementar primero DEGIRO. Preparar registro extensible para Interactive Brokers, Trade Republic, Trading 212, MyInvestor, Revolut, Binance y CSV genérico configurable. Mostrar integraciones no verificadas como pendientes, sin parsers ficticios. XML/XLSX/PDF son extensiones futuras por adaptador; no prometer compatibilidad hasta disponer de formato y tests. Un PDF que no pueda interpretarse de forma fiable requiere revisión manual.

### 4.2 Contrato del adaptador

```ts
interface BrokerAdapter {
  platformId: string;
  formatVersion: string;
  detect(files: UploadedFile[]): DetectionResult;
  validate(files: UploadedFile[]): ValidationResult;
  parse(files: UploadedFile[], context: ImportContext): Promise<NormalizedImport>;
}
```

El selector orienta la importación pero no prueba el formato. Verificar cabeceras, estructura, codificación, delimitador, variantes de idioma, separadores decimales, fecha, divisa y tipo de archivo. No confiar en nombres o MIME. Si plataforma elegida y contenido no coinciden, bloquear y explicar. Versionar formatos y adaptadores; conservar campos desconocidos y advertir. Limitar tamaño/número de archivos y recursos; no ejecutar fórmulas, scripts ni macros. Prevenir CSV injection en exportaciones.

### 4.3 DEGIRO (primera integración)

- `Account.csv`: movimientos de efectivo, aportaciones, retiradas, dividendos, retenciones, comisiones, AutoFX y traspasos internos.
- `Transactions.csv`: compras/ventas, unidades, precios, moneda, ISIN, mercado, orden y costes.
- `Portfolio.csv`: instantánea de posiciones, valoración y efectivo a fecha indicada; no tratarla como listado de operaciones ni sumar varias instantáneas como patrimonio.
- Aceptar nombres con sufijos de fecha y exportaciones solapadas. Confirmar fecha de valoración; no confundir fecha de descarga y última transacción. Permitir importaciones parciales con advertencia de cobertura; no afirmar conciliación completa si faltan fuentes.
- Cruzar referencias, fechas, importes y cantidades. Una compra presente en Transactions y Account constituye una operación económica con sus asientos, no dos compras. Manejar FX, cash sweeps, efectivo multidivisa, dividendos, retenciones, comisiones, splits, cambios de mercado, cambios de ISIN y otros eventos corporativos. No inventar ratios de splits ni precios ausentes; marcar pendientes de resolver.
- Examinar los CSV privados reales solamente en entorno local autorizado, sin publicar contenido. Crear fixtures sintéticos representativos de sus estructuras y casos límite.

### 4.4 Deduplicación y conciliación

- Hash de archivo y lote; IDs originales fiables cuando existan; claves canónicas por instancia/cuenta/plataforma/tipo/fuente y huella normalizada cuando falten IDs. Considerar colisiones y múltiples operaciones legítimas idénticas: no eliminar registros por coincidencia simple. Mantener multiplicidad, referencias de origen y resolver coincidencias ambiguas mediante revisión.
- Importación repetida o solapada no altera el ledger ni los KPIs. Transacciones de BD, restricciones únicas, protección contra concurrencia, rollback y posibilidad de revertir lote sin borrar eventos compartidos con otros lotes. Previsualización de nuevos, repetidos, modificados, conflictos, inválidos y faltantes.
- Conservar datos originales privados con política de retención; versionar el parser y permitir reprocesar. Registrar la procedencia fila→evento→resultado. Conciliar saldo por moneda, unidades por instrumento y valoración con Portfolio; exponer diferencias y tolerancias configuradas, no compensarlas artificialmente.
- Identificar transferencias entre cuentas propias por evidencias y, si hace falta, confirmación; a nivel consolidado no son aportaciones nuevas, a nivel cuenta sí son entradas/salidas de su perímetro. Traspasos de títulos conservan lotes/coste histórico cuando exista; no simular ventas y recompras.

## 5. Modelo de datos normalizado y persistencia

Tablas/entidades: configuración de instancia, plataformas, cuentas de inversión, instrumentos, identificadores y listings, lotes de importación, archivos y filas originales, eventos económicos, asientos de efectivo, enlaces de conciliación, lotes de coste, acciones corporativas, snapshots, precios históricos, FX, IPC, benchmarks, valoraciones, ejecuciones de cálculo e informes.

Cada evento incluye, cuando corresponda: ID interno, plataforma, cuenta, instrumento, ISIN, ticker/MIC, fecha-hora y fecha de liquidación, tipo, cantidad con signo definido, precio y moneda originales, bruto, comisiones, impuestos, importe neto, FX con orientación explícita, equivalentes EUR, referencia original, fuente, lote, versión de adaptador y estado de validación. Distinguir nulo de cero. Usar Decimal/numeric y redondeo documentado, no floats para importes monetarios. Separar identificador del instrumento de su mercado/divisa; no agrupar todos los derivados por ticker.

Eventos mínimos: BUY, SELL, DEPOSIT, WITHDRAWAL, DIVIDEND, INTEREST, FEE, TAX, FX_CONVERSION, TRANSFER_IN/OUT, SPLIT, CORPORATE_ACTION, ADJUSTMENT. Diferenciar flujos externos de internos y estado conciliado de estimado. Mantener historial inmutable o correcciones auditadas; no sobreescribir originales. Versionar metodología y fuentes; recalcular derivados desde el ledger. Proteger backup y almacenamiento de extractos; exportar los datos del propietario en formato portable.

## 6. Motor financiero: definiciones obligatorias

Calcular por cuenta, plataforma, activo (solo métricas con perímetro económicamente definido) y conjunto consolidado. Los flujos deben clasificarse respecto del perímetro elegido; no promediar porcentajes ni XIRR de cuentas.

| Indicador | Definición / requisito |
|---|---|
| Aportaciones netas | Suma de ingresos externos menos retiradas externas, incluyendo transferencias de títulos valoradas si corresponde al perímetro. |
| Patrimonio | Efectivo convertido a EUR + valor de mercado de posiciones − pasivos si existen. |
| Beneficio económico acumulado | Patrimonio final − patrimonio inicial − aportaciones netas del periodo. Para historial completo desde saldo cero, patrimonio final − aportaciones netas. |
| Rentabilidad absoluta sobre capital neto | Beneficio / capital neto aportado, solo si el denominador tiene sentido y es positivo. Etiquetar como ratio simple, no retorno anualizado. |
| XIRR (MWR) | Resolver VAN=0 con fechas reales, base ACT/365 documentada, signo inversor (aportaciones negativas, retiradas positivas, valor final positivo; valor inicial negativo si periodo parcial). Dividendos internos no son flujos externos. |
| TWR / TTWROR | Encadenar retornos de subperiodos separados por flujos externos, con valoración suficiente y convención explícita de flujos. |
| FIFO realizado | Ingresos netos de venta − coste asignado de lotes más antiguos, incluyendo gastos pertinentes y FX de cada operación. |
| Latente | Valor actual − coste pendiente de los lotes abiertos, con tratamiento documentado de costes. |
| Dividendos y costes | Bruto, retenciones, neto, intereses, costes explícitos, AutoFX e impuestos por separado; no deducir dos veces. |
| Concentración | Pesos por instrumento, sector, país, divisa, clase y bróker, con datos no clasificados visibles. |

XIRR: implementar solver robusto con acotación, tolerancia, residuo, detección de raíces múltiples o inexistentes, y salida no disponible si no hay solución interpretable. No devolver cero como fallback. Fechas inicial/final coherentes y flujos simultáneos agregables. No etiquetar XIRR anualizada como retorno acumulado. Para TWR diario, si se adopta convención TTWROR de entradas al inicio y salidas al final, documentar `r_t = (V_t + CF_out)/(V_prev + CF_in) - 1` y sus limitaciones; con valoración exacta pre/post flujo usar subperiodos exactos. No calcular TWR fiable con solo valor final y aportaciones.

FIFO: gestionar ventas parciales, lotes fraccionados, splits que mantienen coste total, fusiones, traspasos y costes de compra/venta. Asignar gastos proporcionalmente según regla documentada. En EUR, usar FX histórico de cada operación, no el actual. Distinguir valor económico de estimación fiscal. La fiscalidad española requiere revisar normativa vigente (FIFO de valores homogéneos incluso entre brókeres, reglas de recompra, retenciones, traspasos de fondos si aplican); no afirmar que el resultado es declaración fiscal definitiva. No automatizar impuestos sin datos y reglas verificadas.

La conciliación de beneficios debe explicar diferencias: realizado + latente + dividendos/intereses − costes no incluidos − impuestos + otros ajustes legítimos. Un residual sin explicar debe mostrarse, no esconderse bajo una categoría inventada.

## 7. Evolución patrimonial, precios, divisas y eventos

Reconstruir cronológicamente posiciones y saldos por moneda desde la primera operación, incluyendo activos ya vendidos. Valorar diariamente y ofrecer agregaciones semanales/mensuales sin perder fechas de flujos. `V(t) = efectivo_EUR(t) + Σ cantidad_i(t) × precio_i(t) × EUR_por_moneda_i(t) − pasivos(t)`.

- Definir interfaz `MarketDataProvider` intercambiable; mapear ISIN/listing a símbolo de proveedor verificable. Investigar cobertura de activos históricos, excluidos de cotización, divisas, licencias, límites, costes, retención/caché y uso en web. No depender de scraping frágil ni asumir disponibilidad gratuita.
- Precios históricos de cierre sin ajustes incompatibles con el ledger; si el precio viene ajustado por splits, armonizar unidades y eventos exactamente una vez. No usar series total-return junto con dividendos contabilizados en efectivo para valorar posiciones reales. Distinguir series de valoración de benchmarks de retorno total.
- FX: BCE u otra fuente documentada; convención EUR por unidad de moneda, invertir cuando corresponda; priorizar FX efectivo del bróker para transacciones y tasas de mercado para valoración. Gestionar días sin publicación con política de último dato válido, fecha y antigüedad visibles.
- Calendario de negociación, festivos, zonas horarias, datos obsoletos, correcciones y eventos corporativos. Nunca rellenar activos sin cotización con cero ni extrapolar arbitrariamente. Cualquier arrastre de cierre anterior debe ser explícito y acotado. Marcar puntos incompletos, cobertura y fuente; no encadenar métricas fiables sobre intervalos inválidos.
- Caché y actualización incremental; reintentos y rate limits. Permitir corrección manual trazable de símbolo/precio cuando sea imprescindible. Registrar instantánea, proveedor, fecha de descarga y versión del cálculo.
- Conciliar último valor calculado con snapshot DEGIRO; distinguir diferencias de horario/cotización/divisa de errores reales. No unir gráficamente patrimonio histórico ausente con una curva inventada.

## 8. Inflación, benchmarks y riesgo

### 8.1 Inflación española

Obtener IPC general nacional mensual del INE (o fuente oficial equivalente), documentando serie, base, fecha, revisiones y cobertura. Usar índices coherentes, no sumar tasas interanuales. Permitir elegir fecha/base de poder adquisitivo común (p. ej. último mes publicado), etiquetarla y no inventar meses aún no publicados. Para cualquier valor/flujo fechado `x_t`, expresar `x_real = x_t × IPC_base / IPC_t`. Para aportaciones acumuladas reales, ajustar cada flujo por separado antes de sumar; no deflactar el total acumulado como si se hubiera aportado el último día.

XIRR real: recalcular XIRR con cada flujo y valor terminal expresados en poder adquisitivo de una misma base. No restar sin más una tasa de inflación anual a XIRR nominal. Si se calcula TWR real, deflactar retornos por periodos coherentes y documentar resolución mensual. Informar fecha de IPC frente a fecha de cartera y marcar aproximaciones. Selector independiente para mostrar/ocultar patrimonio y aportaciones ajustados por IPC, sin destruir las series nominales.

### 8.2 Benchmark comparable

MSCI World y S&P 500 como referencias iniciales, con opción de índice global adicional. Seleccionar series de retorno total en EUR o ETF representativo con metodología, divisa, gastos y dividendos claramente especificados; no mezclar price return con total return. Simular exactamente las mismas aportaciones y retiradas en las mismas fechas, invirtiendo/desinvirtiendo unidades del benchmark con convención documentada para días no hábiles; señalar déficits/retiradas inviables. Comparar valor final, beneficio, XIRR y TWR en periodos idénticos, nominales y reales cuando proceda. Separar rendimiento del índice del de la simulación con flujos. No inventar benchmark sin datos licenciados y cobertura suficiente.

### 8.3 Riesgo y decisiones

Volatilidad anualizada a partir de retornos ajustados por flujos, no variaciones brutas del patrimonio; frecuencia y factor de anualización explícitos. Drawdown y máximo drawdown sobre índice de retorno encadenado (también puede mostrarse drawdown patrimonial, etiquetado distinto); periodos de recuperación, concentración top 1/3/5, exposición de divisa y sector, contribución de activos, escenarios de caídas y rebalanceo. Correlación y Sharpe solo con series suficientes y supuestos documentados. Evaluar compras/ventas cerradas y abiertas, rotación, coste de oportunidad, dividendos, efecto de comisiones y comparativas contrafactuales con sus limitaciones; evitar sesgo retrospectivo y afirmaciones causales injustificadas. No presentar escenarios como previsiones garantizadas.

## 9. Interfaz, informes y uso diario

Diseño financiero limpio, responsive, accesible (teclado, foco, contraste, etiquetas, no depender solo del color), español y modo claro/oscuro. Navegación: Resumen, Evolución, Cartera, Operaciones, Dividendos, Riesgo, Fiscalidad, Informes/Análisis, Importación y Configuración de la instalación/cuentas de inversión (sin gestión de usuarios web).

- Dashboard: patrimonio, liquidez, aportaciones brutas/netas, retiradas, beneficio realizado/latente/total, comisiones, dividendos, XIRR nominal/real, TWR, cobertura y fecha de actualización. No mostrar números ficticios fuera de demo explícita.
- Gráfico principal: patrimonio y aportaciones acumuladas, toggles independientes de IPC y benchmark, tooltip con datos y fuente, rangos 1M/3M/6M/YTD/1A/3A/5A/MAX. Los periodos deben recalcular correctamente los KPIs; distinguir aportaciones acumuladas desde origen de flujos del periodo.
- Filtro global de plataforma/cuenta (todas por defecto), actualizar KPIs/tablas/gráficos coherentemente. Distribución por activo y otras dimensiones, posiciones y coste FIFO, operaciones cerradas, exposición y riesgo. Búsqueda/ordenación de operaciones y trazabilidad hasta extractos.
- Informes versionados con KPIs, evolución, distribución, rentabilidad por activo, operaciones cerradas, comisiones, riesgos, oportunidades y escenarios; comparación contra informe anterior y referencia inicial. Exportación privada CSV/JSON/HTML; PDF opcional. Indicadores de calidad: verificado, estimado, incompleto o no disponible, con advertencias accionables.
- Importación con previsualización, estado/progreso, historial, errores de fila, conciliación y confirmación. Si el propietario vuelve a subir todo su historial, actualizar sin duplicados. Tras confirmar, regenerar cálculos y mostrar cambios respecto a la importación anterior.
- IA opcional y posterior: análisis cualitativo, investigación con fuentes/fechas, interpretación, escenarios, nunca fuente de verdad de números. Consentimiento/configuración explícita antes de enviar información privada a terceros, minimizar datos, claves en servidor, costes independientes; aplicación plenamente funcional sin IA.

## 10. Validación y referencia privada

Existe un informe financiero previo elaborado con tres extractos reales de DEGIRO, una serie mensual CSV, un JSON analítico y un HTML. Son material de validación **privado**, no recursos del repositorio. El propietario podrá colocarlos en una carpeta externa o `private-data/` ignorada por Git. No buscar ni descargar esos datos de terceros. No dar por correctos los resultados anteriores sin conciliación: contrastar importes, fechas, signos, XIRR, splits, costes y dividendos; documentar cualquier diferencia justificada. La curva de patrimonio histórico no estaba completa en el informe inicial; no usar curvas ilustrativas como referencia de verdad.

Crear comando de regresión local que reciba rutas de Account/Transactions/Portfolio y un fichero privado de resultados esperados; emitir diferencias y tolerancias explícitas. La suite pública usa exclusivamente fixtures sintéticos, sin valores reales incrustados. Si faltan archivos privados, indicar test no ejecutado, no afirmar que pasó.

Pruebas mínimas:

- Parsers: idiomas, formatos, fechas, cantidades, negativos, divisas, campos vacíos, líneas inválidas, archivo equivocado, periodos solapados y reimportación idempotente; dos operaciones idénticas legítimas no se pierden.
- Ledger: compra/venta parcial, FIFO, split, dividendos y retenciones, AutoFX y comisiones, cash sweep, traspasos y transferencias de títulos, compras en moneda extranjera, snapshots, conciliación y rollback.
- Finanzas: casos calculados a mano, XIRR con flujos irregulares y sin raíz válida, TWR con entradas/salidas, IPC con bases coherentes, benchmark con flujos, drawdown ajustado, ausencia de precios, cobertura y redondeos. Dos adaptadores con operaciones equivalentes deben producir resultados equivalentes; usar un adaptador sintético de prueba, no anunciar otro bróker soportado.
- Auth: envío exclusivamente al propietario, respuestas no enumerables, OTP correcto/incorrecto/expirado/reutilizado, reenvío, límites, revocación, protección de endpoints y descargas, sesión inválida, acceso por usuario no autorizado, CSRF cuando aplique, ausencia de secretos/datos privados en build o logs.
- E2E: login con proveedor simulado → importación → previsualización → confirmación → dashboard actualizado → segunda importación sin duplicados → filtros y toggles → logout y bloqueo de acceso.
- Ejecutar scripts reales de lint, typecheck, unit/integration/E2E y build según stack; indicar exactamente comandos, resultados, bloqueos y cobertura pendiente. No afirmar ejecución si no se realizó.

## 11. Documentación y entregables

Crear o actualizar de forma coherente con el código:

- `AGENTS.md`: instrucciones permanentes, privacidad, reglas financieras, comandos de test y prioridades; referenciar este documento sin duplicarlo innecesariamente.
- `README.md`: instalación local y self-hosting, setup inicial de propietario y correo, importación, configuración y límites, backup y actualización.
- `docs/PRODUCT.md`, `docs/ARCHITECTURE.md`, `docs/DATA_SCHEMA.md`, `docs/FINANCIAL_METHODOLOGY.md`, `docs/OPEN_SOURCE_RESEARCH.md`, `docs/ROADMAP.md`, `docs/CHANGELOG.md` y documentación de seguridad/despliegue.
- `.env.example`, `.gitignore`, migraciones reproducibles, fixtures sintéticos y scripts de tests. Ignorar `private-data/`, extractos, DB dumps, backups y archivos secretos; verificar que no estén ya versionados. No ignorar fixtures sintéticos necesarios.
- Definir licencia del proyecto solo tras decisión del propietario; distinguir repositorio público de permiso legal para reutilizar código. Si la licencia está sin definir, documentar la decisión pendiente.

## 12. Orden de implementación y criterios de aceptación

| Fase | Entrega verificable |
|---|---|
| 0 | Auditoría del workspace y análisis de reutilización; plan de cambios compatible con código actual. |
| 1 | Acceso OTP de propietario único, configuración de instancia, protección real de rutas/API y procedimiento de despliegue privado. |
| 2 | Adaptador DEGIRO, registro multibróker, selector, previsualización, persistencia y deduplicación. |
| 3 | Ledger conciliado y motor financiero básico (patrimonio, efectivo, aportaciones, XIRR, FIFO, dividendos y gastos) con tests. |
| 4 | Precios/FX, reconstrucción histórica, cobertura, TWR y riesgo; dashboard con series auténticas. |
| 5 | IPC, XIRR real, benchmarks con flujos, filtros y reportes comparativos. |
| 6 | Fiscalidad avanzada, escenarios, proveedores adicionales verificados y asistente IA opcional. |
| 7 | Endurecimiento, backup/restauración, documentación de self-hosting y validación privada completa. |

Si hay funcionalidades avanzadas existentes, no eliminarlas: integrar incrementalmente. No desplegar una instancia con datos reales hasta pasar pruebas de autenticación y autorización. Una primera versión útil debe permitir al único propietario autenticarse por código, cargar los tres CSV, detectar duplicados, conciliar saldos, calcular KPIs verificables y consultar el dashboard sin recurrir a IA.

**Inicio de la tarea Codex:** revisa el workspace actual, identifica qué fases están completas, registra la auditoría y las decisiones en documentación, y continúa con la primera fase incompleta de mayor prioridad que sea viable sin destruir trabajo existente. Si una decisión implica cambiar stack, reutilizar código con obligaciones de licencia, contratar servicios o publicar datos, detente únicamente para esa decisión y avanza en tareas independientes. Al terminar, resume archivos modificados, pruebas ejecutadas, resultados, riesgos y siguiente tarea concreta; no hagas commit/push o despliegue por defecto sin indicación del propietario.
