---
sidebar_position: 7
title: "Dashboard de optimización — Borrados vs insertados"
---

# Dashboard de optimización — gráfica «Borrados vs insertados»

En la aplicación **AppBI Data**, la ruta **`/dashboard-optimize`** permite revisar el rendimiento de procedimientos almacenados registrados en el log de auditoría. Una de las vistas es la gráfica de barras agrupadas **«Borrados vs insertados por ejecución»**, útil para contrastar, por cada ejecución, cuántos registros se **eliminaron** frente a cuántos se **insertaron** (por ejemplo tras integraciones o sincronizaciones).

![Borrados vs insertados por ejecución — ejemplo de panel](/img/guias/dashboard-borrados-insertados.png)

## Qué muestra la gráfica

| Elemento | Significado |
|----------|-------------|
| **Eje X (Fecha y hora)** | Momento de cada ejecución (orden cronológico en el rango filtrado). |
| **Eje Y (Cantidad, escala logarítmica)** | Magnitud de borrados e insertados. La escala **log** permite ver en el mismo gráfico valores muy distintos (desde pocos registros hasta picos grandes). |
| **Serie «Borrados»** | Cantidad de registros borrados en esa ejecución. |
| **Serie «Insertados»** | Cantidad de registros insertados en esa ejecución. |

Cuando en un mismo instante las barras roja y verde tienen **altura similar**, suele indicar que el proceso está manteniendo un balance entre lo eliminado y lo cargado en ese ciclo (según la lógica del procedimiento).

## Escala logarítmica

En escala log, el **cero** no es un punto válido del eje. En la implementación del panel, los valores **0** se representan con un valor mínimo visible para que la barra siga siendo distinguible; en el **tooltip** se muestra el valor real (**0** o el número correcto).

## Paleta de colores (identidad CNE / sistema de diseño)

Las barras siguen la paleta definida en el front (`globals.css` y constantes de gráficos), no colores arbitrarios:

| Serie | Rol | Color de referencia |
|-------|-----|---------------------|
| **Borrados** | Énfasis / operación destructiva | Rojo CNE `#CE1126` |
| **Insertados** | Secundario (verde PMO) | `#059669` |

Tooltips y leyenda se alinean con el mismo criterio visual que el resto de la aplicación.

## Cómo acceder

1. Iniciar sesión con un rol que tenga acceso al módulo (p. ej. **admin**, según la configuración de rutas).
2. Abrir **`/dashboard-optimize`** en el entorno correspondiente (p. ej. `http://localhost:3000/dashboard-optimize` en desarrollo).
3. Usar los filtros (procedimiento, fechas, límite) y alternar entre la gráfica de **tendencia de duración** y **Borrados vs insertados** con el carrusel o las flechas laterales.

## Relación con transferencias entre bases

Si documentás flujos como la copia de datos con **`dblink`** entre bases del mismo clúster, esta gráfica **no sustituye** la verificación en SQL, pero ayuda a **monitorear** en el tiempo que los jobs que borran e insertan filas se comportan de forma esperada tras despliegues o cargas masivas.

Ver: [Guía — Transferencia de datos entre bases con `dblink`](./dblink-transferencia-datos.md).
