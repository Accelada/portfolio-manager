# Metodología financiera de la demo

La serie mensual, las operaciones y el índice de inflación son sintéticos; no representan datos históricos reales. Los filtros terminan en la última fecha disponible; si el periodo solicitado excede la serie, se muestra el historial disponible. Los indicadores superiores siempre corresponden a todo el historial.

- **Rentabilidad absoluta:** beneficio dividido entre aportaciones netas. Es un ratio simple, no anualizado.
- **XIRR:** rentabilidad anualizada ponderada por dinero que iguala a cero los flujos fechados. Se agrupan flujos simultáneos, se ordenan fechas ISO y se usa ACT/365. La bisección verifica el residuo y amplía la cota hasta una tasa de 1.000.000; si no se encuentra solución o hay más de un cambio de signo devuelve no disponible. Esta regla conservadora rechaza también algunos flujos con solución única. El cálculo usa números binarios y requiere validación y aritmética decimal antes de aplicarse a datos reales.
- **TWR:** encadena retornos entre flujos externos. No se calcula porque faltan valoraciones suficientes.
- **Inflación:** el gráfico expresa cada valor en euros de la última fecha mediante un índice sintético. Cada aportación se ajusta por su propio índice antes de acumularse. No se trata de IPC oficial ni de una rentabilidad real verificada; las tarjetas permanecen nominales.

Dividendos y comisiones son ejemplos independientes y no están conciliados con la serie. No se calculan impuestos, volatilidad ni máxima caída. El peso de la mayor posición mide concentración, no riesgo integral.

El módulo independiente `lib/financial/flows.ts` calcula aportaciones brutas, retiradas y neto con aritmética decimal. Solo calcula beneficio si el llamador acredita historial completo desde patrimonio cero; el ratio absoluto requiere aportaciones netas positivas. La clasificación de `lib/importers/degiro-account.ts` exige descripciones exactas, signos coherentes y EUR para marcar flujos externos. Ambas funciones están probadas de forma aislada y todavía no alimentan el dashboard ni se aplican automáticamente al adaptador.

`lib/financial/fifo.ts` calcula FIFO económico en decimales para una cuenta e instrumento, aplicando importes netos a cierres parciales. No infiere cortos salvo que el llamador los autorice expresamente. Exige orden cronológico del llamador; empates, splits, traspasos, asignación de costes corporativos y FIFO fiscal aún no están resueltos. No está conectado a datos persistidos.
