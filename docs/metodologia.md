# Metodolog?a financiera

La serie mensual y el ?ndice de inflaci?n son sint?ticos; no representan precios ni inflaci?n hist?ricos reales. Los filtros terminan en la ?ltima fecha disponible de la serie, no en el d?a actual. Si el periodo solicitado excede los datos disponibles se muestra el historial disponible.

- **Rentabilidad absoluta:** (valor actual ? aportaciones netas) / aportaciones netas. No est? anualizada.
- **XIRR:** tasa anualizada ponderada por dinero que iguala a cero el valor actual de los flujos fechados. Las aportaciones son negativas y el valor final positivo. La implementaci?n usa bisecci?n en el intervalo ?99,99 % a 1000 %; devuelve no disponible si no encuentra soluci?n en ese intervalo. Flujos con m?ltiples cambios de signo pueden tener varias soluciones.
- **TWR:** encadena rentabilidades de subperiodos entre flujos externos y elimina el efecto de su calendario. No se calcula: faltan valoraciones inmediatamente antes de cada flujo.
- **Ajuste por inflaci?n:** el gr?fico expresa cada punto y su aportaci?n acumulada mediante el ?ndice sint?tico del ?ltimo mes dividido por el ?ndice de ese punto. Es una aproximaci?n ilustrativa; no reconstruye cada aportaci?n en euros constantes ni calcula rentabilidad real. Las tarjetas permanecen nominales.

Dividendos y comisiones son ejemplos ilustrativos independientes, no un desglose reconciliado de la serie. No se calculan impuestos, volatilidad ni m?xima ca?da sin informaci?n suficiente. El peso de la mayor posici?n es una medida de concentraci?n, no una evaluaci?n integral del riesgo.
