# PRIMER PESO

### Del primer precio al primer cobro claro.

PRIMER PESO acompaña a personas que empiezan a vender: ayuda a convertir una idea en una oferta, entender sus números y seguir el estado de un pedido. Esta muestra técnica presenta una pequeña selección de su lógica y pruebas.

**[Abrir la demo de PRIMER PESO →](https://moenchi.studio/primerpeso/)**

## Para conocer y verificar el proyecto

- **[Ver la presentación y el video](https://moenchi.studio/primer-peso/presentacion/#video)** · Demostración del recorrido y del cobro CoDi.
- **[Abrir el producto](https://moenchi.studio/primerpeso/)** · Calcula una oferta, crea un pedido y conoce a Momo.
- **[Explorar el código y las pruebas](#qué-contiene-esta-muestra)** · Selección pública del proyecto.
- **[Consultar las reglas oficiales y los criterios de evaluación](https://hackatonmexico.com/reglas)**.

### Cómo se relaciona con los criterios

| Criterio oficial | Dónde encontrar evidencia y alcance |
| --- | --- |
| CoDi y API de pey · 30% | [Video de la presentación](https://moenchi.studio/primer-peso/presentacion/#video) y [producto](https://moenchi.studio/primerpeso/): flujo de QR de prueba por $0.01 MXN. El centavo no liquida el pedido completo. |
| Impacto y relevancia · 25% | El producto acompaña a personas que empiezan a vender: precio, costos y seguimiento del pedido. Es el problema que busca atender, no una cifra de impacto medida. |
| Ejecución técnica · 15% | [Cálculo en centavos](public/activation-economics.js), [estados de pago](public/bank-status.js) y [pruebas sintéticas](test/). El servidor de pagos no está en esta selección. |
| Experiencia y diseño · 15% | [Presentación y video](https://moenchi.studio/primer-peso/presentacion/) muestran el recorrido; [producto](https://moenchi.studio/primerpeso/) permite explorarlo. |
| Originalidad · 15% | Momo acompaña la definición de una oferta y conecta esa conversación con un pedido y una prueba CoDi. |

**Actualización menor de documentación · 16 de diciembre de 2026:** se añadieron enlaces y un mapa de lectura de materiales existentes. No se modificó el código ni la funcionalidad del producto. Según las reglas, el Jurado evalúa la versión entregada al cierre; esta actualización no acredita funcionalidades adicionales.

---

## El recorrido

```text
Una idea → Precio y costos → Pedido claro → Prueba CoDi vía pey → Estado del pedido
                      ↑                                      ↓
               cálculo en centavos                 consulta y confirmación
```

Momo acompaña la conversación. La aplicación calcula y presenta información del pedido; el flujo de prueba CoDi usa la API de pey desde el servidor. La demo es un servicio independiente de este repositorio.

## Una decisión de diseño: que el centavo sea claro

La demo incluye un flujo técnico de prueba por **$0.01 MXN**. El importe completo de la oferta y ese centavo son conceptos distintos: la confirmación de la prueba no paga la oferta ni representa una venta comercial. Generar o compartir un QR no significa que se haya recibido dinero.

La interfaz distingue, entre otros estados, un QR activo, un QR vencido, una confirmación y un movimiento que requiere revisión. Un QR de invitación puede abrir una vista de pedido; por sí solo no es un QR bancario.

## Cómo cuidamos el flujo de cobro

En el servicio desplegado, la integración de prueba mantiene el manejo del cobro separado de la conversación. El servidor valida la firma HMAC-SHA256 de notificaciones, utiliza claves de idempotencia para identificar solicitudes repetidas y dispone de lógica de conciliación ante estados inciertos. La confirmación depende de información verificada del proveedor, no de una captura ni de una respuesta del asistente.

Estas son características de la implementación del servicio, cuyo código bancario no forma parte de esta muestra. Las pruebas incluidas aquí **no verifican ese servicio ni acreditan que una notificación bancaria concreta haya sido recibida**.

## Qué contiene esta muestra

| Archivo | Qué muestra |
| --- | --- |
| `public/activation-economics.js` | Cálculo y validación de precio, costo y cantidad en centavos. |
| `public/bank-status.js` | Presentación de estados y resumen de eventos de pago. |
| `test/activation-economics.test.js` | Pruebas del cálculo y la validación con datos de ejemplo. |
| `test/bank-status.test.js` | Pruebas de estados y deduplicación con eventos sintéticos. |

Estos archivos muestran lógica seleccionada del producto, con pruebas. **No contienen el servidor completo, las instrucciones privadas de Momo, credenciales, bases de datos ni el historial completo del proyecto.** La muestra no genera cobros ni se conecta a servicios externos. La lógica de presentación de estados no verifica por sí sola una operación bancaria.

## Ejecutar las pruebas

Se necesita Node.js 24. Los archivos de esta muestra usan módulos integrados de Node; no es necesario instalar paquetes ni proporcionar claves.

```sh
npm test
```

Ejemplo: 6 unidades a $90 MXN suman $540; con $60 de costo directo por unidad, el costo directo es $360 y la diferencia es $180 **antes de otros gastos e impuestos**. No se presenta como ganancia neta.

Las pruebas usan datos sintéticos. Comprueban los casos incluidos en esta selección; no demuestran por sí solas la recepción real de un webhook, el funcionamiento de la API de pey o el comportamiento de la demo completa.

## Cómo se relaciona con la demo

El producto desplegado integra la API de pey para un flujo de prueba CoDi. El servidor conserva las credenciales y gestiona el estado de las solicitudes. Momo utiliza un servicio de IA para asistir en la conversación y no confirma pagos bancarios. El proyecto conserva componentes y materiales privados que no se incluyen en esta selección.

Esta muestra es una selección preparada para explicar decisiones técnicas; no pretende ser el código completo ni una réplica ejecutable del servicio publicado. El uso de los nombres pey y CoDi describe la integración y no implica respaldo oficial.

## Procedencia

Esta muestra se preparó a partir de la implementación de PRIMER PESO y contiene pruebas adicionales específicas para el material publicado. El equipo conserva por separado la historia del proyecto y la información necesaria para distinguir componentes anteriores, trabajo realizado durante el Hackatón y servicios de terceros. La declaración completa corresponde a la entrega del proyecto.
