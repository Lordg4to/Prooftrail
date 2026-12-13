![Prooftrail · Tu ruta de aprendizaje personalizada](docs/cover.svg)

# Prooftrail

**[Abrir el proyecto](#abrir-el-proyecto)** · **[Editar la web](#editar-la-web)** · **[Resolver un reto](#resolver-un-reto)** · **[Modelo y datos](#modelo-y-datos)** · **[Pruebas](#pruebas)**

Prooftrail convierte la experiencia que escribes en tu CV en una ruta de práctica para análisis de datos, de producto o de negocios. Pico puede recomendarte un ejercicio según tu tiempo y darte pistas mientras lo resuelves. La página se abre en inglés la primera vez. Usa el botón del globo en la barra superior para cambiar al español o volver al inglés. El navegador recuerda tu elección si el almacenamiento local está disponible.

## Abrir el proyecto

Extrae el ZIP completo. Los archivos de la carpeta `web` funcionan juntos. Abre [web/index.html](web/index.html) en Chrome o Edge para ver la página. El primer uso empieza con el CV vacío y cero retos completados. Puedes practicar sin cuenta, sin conexión y sin instalar paquetes.

| Si utilizas | Abre | Para trabajar |
| --- | --- | --- |
| Visual Studio Code | [Prooftrail.code-workspace](Prooftrail.code-workspace) | Abre **Ejecutar y depurar**, elige Microsoft Edge o Google Chrome y pulsa **F5**. |
| Visual Studio en Windows | [Prooftrail.sln](Prooftrail.sln) | Despliega la carpeta **web** en el Explorador de soluciones. Para ver la página, abre `web/index.html` desde el Explorador de archivos de Windows con tu navegador. |
| Otro editor | La carpeta **Prooftrail** | Edita los archivos de **web**, guarda y actualiza el navegador. |

La solución de Visual Studio agrupa los archivos como elementos de solución. La web utiliza HTML, CSS y JavaScript directamente. No requiere compilar un proyecto .NET. También puedes usar **Archivo → Abrir → Carpeta**.

<details>
<summary><strong>Usar el servidor local y mantener el avance al editar</strong></summary>

Con Node.js 18 o posterior, abre una terminal en la carpeta que contiene `package.json` y ejecuta

```sh
npm start
```

Visita [http://127.0.0.1:8080](http://127.0.0.1:8080) y conserva la terminal abierta. Para detener el servidor pulsa **Ctrl+C**. Los cambios se ven al actualizar la pestaña. No necesitas ejecutar `npm install`.

El navegador guarda el avance por ubicación. Usar siempre la misma dirección y el mismo perfil de navegador ayuda a recuperar tus resultados. La apertura directa como archivo y el servidor local pueden tener historiales distintos.

</details>

## Editar la web

| Qué quieres cambiar | Archivo fuente |
| --- | --- |
| Estructura de la página y carga de recursos | [index.html](web/index.html) |
| Colores, tipografía y adaptación a pantallas pequeñas | [style.css](web/style.css) · [experience.css](web/experience.css) |
| Pantallas, textos en ambos idiomas y perfil | [app.js](web/app.js) |
| Mapa y prioridades | [trail.js](web/trail.js) |
| Recomendaciones, ejercicios y calificación | [engine.js](web/engine.js) |
| Respuestas de Pico, pistas y recorrido | [pico.js](web/pico.js) · [guide.js](web/guide.js) |
| Logotipo, ilustraciones y fuentes | [assets](web/assets/) |
| Clasificador ya entrenado | [classifier.js](web/classifier.js) |
| Entrenamiento y evaluación | [train.py](ml/train.py) · [evaluate.cjs](ml/evaluate.cjs) |

**Para cambiar un texto**, abre `web/app.js`, busca «Tu ruta de aprendizaje» y edita la frase en español. Guarda con **Ctrl+S** y actualiza la página con **Ctrl+R**. Los textos de las pantallas se generan desde JavaScript.

## Resolver un reto

El directorio contiene los clientes `C11`, `C12` y `C13`. Conserva todos los pedidos de la tabla izquierda. ¿Qué cruce permite detectar los que no tienen cliente y cuánto suman sus importes?

| Pedido | 101 | 102 | 103 | 104 | 105 | 106 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cliente | C11 | C14 | C12 | C15 | C12 | C12 |
| Importe | 85 | 65 | 60 | 20 | 40 | 50 |

Despliega tu respuesta para comprobarla.

<details>
<summary><strong>A · INNER JOIN y 85</strong></summary>

El importe es correcto. Un `INNER JOIN` descarta precisamente los pedidos que buscas.

</details>

<details>
<summary><strong>B · LEFT JOIN y 65</strong></summary>

El cruce es correcto. Revisa el cliente del pedido 104.

</details>

<details>
<summary><strong>C · LEFT JOIN y 85</strong></summary>

Acertaste ambas partes. Faltan los clientes C14 y C15. Los pedidos 102 y 104 suman 65 + 20 = 85.

</details>

Este caso usa la semilla 42 de [las pruebas de SQL](tests/core.test.cjs). En la página, cada ejercicio nuevo genera sus propios datos. Al reintentar se conservan los mismos importes.

## Modelo y datos

El modelo local combina TF-IDF y regresión logística para clasificar frases en ocho habilidades y una categoría adicional. El planificador utiliza el puesto, las menciones y los reintentos. Solo un método y un resultado numérico correctos añaden una evidencia. Pico selecciona respuestas y pistas preescritas según la consulta y el ejercicio.

| Evaluación con 54 frases sintéticas | Aciertos | Exactitud | F1 macro |
| --- | ---: | ---: | ---: |
| Palabras clave | 30/54 | 55,6 % | 0,613 |
| Clasificador con reglas de descarte | 49/54 | 90,7 % | 0,909 |

Consulta las [188 frases de entrenamiento](ml/corpus.txt), el [conjunto de evaluación](ml/challenge.txt) y los [resultados con errores](ml/results.json). Estas métricas describen esa colección sintética. El desempeño con CV reales puede ser diferente.

<details>
<summary><strong>Reentrenamiento opcional en Windows</strong></summary>

La página incluye los pesos entrenados. Si quieres reconstruirlos, trabaja en una copia del proyecto con Python 3.11 o 3.12. El entrenamiento sustituye `web/classifier.js` y `ml/parity.json`.

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r ml\requirements.txt
.\.venv\Scripts\python.exe ml\train.py
npm run evaluate
npm test
```

Si usas Python 3.12, sustituye `-3.11` por `-3.12`.

</details>

<details>
<summary><strong>Privacidad y control del avance</strong></summary>

El CV y los resultados quedan en el almacenamiento local del navegador cuando está disponible. Evita incluir datos sensibles en equipos compartidos. El informe de evidencias permite guardar resultados como JSON o imprimirlos sin adjuntar el texto del CV. Al confirmar **Borrar datos** se elimina el avance local. El informe es un registro de práctica y carece de validez de certificación.

</details>

## Pruebas

Ejecuta estos comandos desde la carpeta del proyecto con Node.js 18 o posterior.

| Comando | Resultado |
| --- | --- |
| `npm test` | Ejecuta las pruebas del clasificador, los ejercicios, el planificador, Pico, el mapa y la integración de los recursos. |
| `npm run evaluate` | Calcula la exactitud, el F1 macro y los errores con las frases reservadas. |
| `npm run offline` | Genera `Prooftrail_App.html` con imágenes, fuentes, estilos, lógica y modelo integrados. |

Edita los archivos originales de la carpeta `web`. Si generas una copia portátil, vuelve a ejecutar `npm run offline` para incorporar tus últimos cambios.

El proyecto se desarrolló con asistencia de IA en el diseño, código, ilustraciones, datos sintéticos, documentación y pruebas. La fuente DM Sans conserva su [licencia SIL Open Font License](web/assets/OFL.txt).

[Volver al inicio](#prooftrail)
