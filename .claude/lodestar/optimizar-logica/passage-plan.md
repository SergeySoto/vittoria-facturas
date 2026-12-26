# Passage plan — optimizar-logica

Stage: Plot
Island phase: Study
Voyage approved: no
Branch: optimizar-logica

## 1. Log

### Heading
> "me gustaria modificar la logica porque creo que podria llegar a ser mucho mas eficiente" — user, chat, 2026-12-11

- Goal (one sentence): Generar cada factura más rápido y con menos recursos, con una lógica separada en piezas
  probadas que no pierdan ni dupliquen números de factura.
- Done when: el PDF sale sin lanzar un segundo Chromium, la lógica de cálculo y plantilla tiene tests que pasan
  con `pnpm test-all`, y la factura impresa es igual a la de hoy (salvo lo que el usuario apruebe cambiar).

### Scope
<!-- no backlog — redundancy not checked -->
| item | in / out | reason |
|---|---|---|
| Generar el PDF con el Chromium de Electron, sin Puppeteer | in | eficiencia: hoy se lanza un navegador entero por factura (main.js:98) |
| Sacar el logo base64 (79 KB) de main.js a un archivo | in | eficiencia/mantenimiento: main.js:142 |
| Lógica pura separada y con tests (`pnpm test`, `pnpm test-all`) | in | red de seguridad para cambiar la lógica; pedido en el setup |
| Contador que solo avanza si la factura se guarda | in | lógica: hoy cancelar quema un número (main.js:82-96) — aceptado por el usuario 2026-12-12 |
| Escritura segura de los JSON de contador y clientes | in | lógica: un cierre a mitad de escritura corrompe el archivo — aceptado por el usuario 2026-12-12 |
| Formulario: cálculo único, render sin `innerHTML +=` en bucle, carta fuera del HTML | in | eficiencia del renderer (index.html:450-518) |
| Escapar datos del usuario en la factura y el buscador | in | correctitud/seguridad, no eficiencia — aceptado por el usuario 2026-12-12 |
| Rediseño visual de la app o de la factura | out | el usuario: "primero la lógica"; cualquier cambio visible pasa por boceto |
| Gestionar la carta desde la app: añadir, modificar, quitar productos (usuario 2026-12-17) | in | "modificar los productos de la propia app en caso de que se quite un plato"; pantalla nueva → boceto antes |
| Comprobar que un producto no existe antes de añadirlo (usuario 2026-12-17) | in | duplicado = mismo nombre ignorando mayúsculas, acentos y espacios |
| Gestionar clientes: editar, borrar; NIF siempre en mayúsculas (usuario 2026-12-17) | in | evita clientes duplicados por NIF escrito distinto; pantalla → boceto |
| Cambiar `src/icon.ico` | out | no-go area |
| Lockfile duplicado (npm + pnpm) | in | quitar Puppeteer cambia dependencias: hay que dejar un solo lockfile coherente |

### Lexicon for this voyage
| term | stack / product | level before | level after |
|---|---|---|---|

### Archipelago map
<!-- Read by scripts/map.py — keep the shape. Sailing order, top to bottom. Block [x] = studied · island [x] = built.
     📍 on ONE line = where we are (⛵ from Sail on).
     Nature, first on each island line: 🏝️ ordinary · 🌋 irreversible · 🏰 security · 🌫️ open questions -->
- [ ] 🏝️ Red de tests · serves the heading by: permite cambiar la lógica sabiendo que la factura sigue saliendo igual
  - [ ] Separar la lógica pura de Electron
  - [ ] Scripts pnpm test / test-all con node:test
  - [ ] Tests de lo que hace hoy (cálculo, IVA, plantilla)
- [ ] 🌋 Numeración y datos · serves the heading by: ningún número de factura perdido ni archivo de datos corrupto
  - [ ] El contador avanza solo si se guarda el PDF
  - [ ] Escritura atómica de los JSON
  - [ ] Compatibilidad con los archivos que ya existen
  - [ ] Elegir el próximo número de factura
- [ ] 🏝️ PDF sin Puppeteer · serves the heading by: quita el segundo navegador, la mayor fuente de lentitud y peso
  - [ ] printToPDF con una ventana oculta de Electron
  - [ ] Logo como archivo, fuera de main.js
  - [ ] Quitar puppeteer y dejar un solo lockfile
- [ ] 🏝️ Formulario eficiente · serves the heading by: menos trabajo del navegador por cada clic
  - [ ] La carta como datos, fuera del HTML
  - [ ] Un solo cálculo del pedido, compartido
  - [ ] Render de una vez y eventos delegados
  - [ ] Gestionar la carta desde la app: añadir, modificar, quitar
  - [ ] Sin productos duplicados al añadir
  - [ ] Gestionar clientes: editar, borrar, NIF siempre en mayúsculas
- [ ] 🏰 Escapar datos · serves the heading by: un nombre de cliente con < o & no rompe la factura ni la app
  - [ ] Escapar en la plantilla de la factura 📍
  - [ ] Escapar en el buscador de clientes

### Survey notes
#### Island 1 — Red de tests
- touches: nuevos módulos de lógica pura (p. ej. `src/lib/`), carpeta `test/`, `package.json` (scripts `test`,
  `test-all`); `src/main.js` pasa a importar de esos módulos
- reads: `src/main.js:120-140` (totales, IVA, filas) ✔ · `src/main.js:144-216` (plantilla) ✔ ·
  `src/main.js:7-48` (contador y clientes) ✔ · `src/index.html:476-518` (cálculo del pedido, duplicado) ✔
- feeds: todas las demás islas — 2, 3, 4 y 5 se construyen sobre estos módulos y sus tests
- irreversible: no — solo mueve código y añade tests
- environment: Node solo en Windows (v24.16.0, `C:\Program Files\nodejs`) ✔; pnpm 11.5 de Windows ✔; desde WSL
  se invocan por interop; `node_modules` no está instalado ✔
- concepts to check when studied: función pura vs efecto secundario · test de caracterización · `node:test` y
  `node:assert` · CommonJS vs ES modules (en Node y en el navegador) · dinero con números de coma flotante

#### Island 2 — Numeración y datos
- touches: `src/main.js:7-22` (contador) ✔ · `src/main.js:24-48` (clientes) ✔ · orden de pasos en el handler
  `generar-factura` `src/main.js:80-117` ✔ · los archivos reales `~/.vittoria-facturas.json` (`{nro_factura:n}`)
  y `~/.vittoria-clientes.json` (array de `{nombre,nif,direccion}`) ✔
- reads: los módulos de la isla 1 (contador/clientes ya separados y con tests)
- feeds: isla 3 — el nuevo orden "reservar nº → PDF → confirmar nº" envuelve la generación del PDF
- irreversible: yes — formato y ruta de datos que ya existen en el PC del usuario, y números de factura emitidos
- hallazgos:
  - el contador se guarda antes del diálogo: cancelar o un error del PDF quema el número `src/main.js:82-83,96` ✔
  - un JSON de contador ilegible se traga el error y vuelve a 10 → la siguiente factura sería la nº 11, número
    ya emitido (duplicado) `src/main.js:16-17` ✔
  - un JSON de clientes ilegible devuelve `[]` y el siguiente guardado lo sobrescribe con un solo cliente →
    se pierde la lista entera `src/main.js:32-33,37,47` ✔
  - `writeFileSync` directo: un cierre a mitad de escritura deja el archivo a medias `src/main.js:21,47` ✔
  - sin cerrojo en main: dos peticiones simultáneas leerían el mismo número; hoy lo evita solo el botón
    desactivado del renderer `src/index.html:526` ✔
- concepts to check when studied: escritura atómica (temporal + rename) · leer-modificar-escribir y condición
  de carrera · confirmar solo al final (commit) · fallar en voz alta vs tragarse errores · compatibilidad hacia
  atrás de un formato de datos

#### Island 3 — PDF sin Puppeteer
- touches: handler `generar-factura` `src/main.js:98-102` (puppeteer.launch → newPage → setContent → pdf) ✔ ·
  `src/main.js:2` require ✔ · logo base64 de 79 KB dentro de la plantilla `src/main.js:142,171` (main.js pesa
  86 KB, el 92 % es el logo) ✔ · `package.json` dependencies ✔ · `pnpm-workspace.yaml` allowBuilds puppeteer ✔ ·
  `package-lock.json` (npm, lockfileVersion 3, electron 41.5.0) y `pnpm-lock.yaml` (puppeteer 24.43.1) ✔
- reads: la plantilla HTML de la isla 1 (ya probada); el orden reservar → PDF → confirmar de la isla 2
- feeds: isla 2 (el paso "PDF" que va entre reservar y confirmar); landfall (la factura impresa debe ser igual)
- irreversible: no — dependencias y lockfile se recuperan con git
- hallazgos:
  - cada factura arranca un Chromium entero aparte, además del que ya trae Electron `src/main.js:98` ✔
  - la app instalada (`%LOCALAPPDATA%\Programs\Vittoria Facturas`, 374 MB, app.asar 30 MB) no lleva Chromium
    de Puppeteer dentro ✔; usa la caché `C:\Users\Sergey Soto\.cache\puppeteer` (974 MB) ✔ → en otro PC sin
    esa caché la factura fallaría ≈ (no probado). Quitar Puppeteer libera esos 974 MB y elimina ese riesgo
  - Electron ya puede imprimir a PDF: ventana oculta + `webContents.printToPDF` ≈ (API conocida, se verifica al estudiar)
  - márgenes: Puppeteer usa margen 0 por defecto y la plantilla pone `padding: 40px` `src/main.js:149` ✔;
    printToPDF trae márgenes propios por defecto ≈ → hay que fijarlos para que la factura salga igual
  - dos lockfiles con versiones distintas de Electron (npm 41.5.0 vs package.json ^41.7.1) ✔ — la regla del
    proyecto pide preguntar antes de tocar `package-lock.json`
- concepts to check when studied: proceso principal y renderer · ventana oculta (`show: false`) · `printToPDF` y
  sus márgenes · data URL vs archivo local · dependencia, lockfile y caché de descargas · comparar dos PDFs
  (factura de referencia antes del cambio)

#### Island 4 — Formulario eficiente
- touches: `src/index.html` script `:254-626` ✔ — la carta (≈124 productos, 10 categorías) escrita dentro del
  HTML `:255-402` ✔ · `renderCategoria` `:450-468` ✔ · `actualizarResumen` `:476-493` ✔ · `generarFactura`
  `:495-540` ✔ · `agregarPlatoDelDia` `:405-430` ✔
- reads: los módulos de la isla 1 (cálculo del pedido compartido); el formato de módulo decidido en Plot
- feeds: isla 5 (el buscador de clientes `:577-600` se reescribe aquí o allí); isla 2 si aparece una pantalla
  para elegir el próximo nº (boceto antes)
- irreversible: no — solo el renderer; lo que sale hacia main (`{cliente, nif_cliente, direccion_cliente,
  productos}`) no cambia
- hallazgos:
  - `container.innerHTML += ...` dentro de un bucle: con ~124 productos el navegador reconstruye el bloque entero
    en cada vuelta `:455` ✔ (efecto real pequeño en una lista así ≈ — se mide al estudiar)
  - el recorrido "qué productos hay y cuánto valen" está escrito dos veces, en `actualizarResumen` y en
    `generarFactura` `:478-490` / `:506-519` ✔; difieren: el resumen cuenta un plato del día sin nombre o a 0 €,
    la factura lo descarta ✔ → el total en pantalla puede no coincidir con la factura
  - el id `categoria_indice` se parte con `split('_')` para volver a buscar el producto `:486,516` ✔ — frágil si una
    categoría lleva `_`
  - `actualizarResumen` vuelve a leer del DOM y a hacer `parseFloat` en cada clic `:483` ✔
  - cientos de `onclick="..."` en línea, uno por botón `:462,464,422,424` ✔ → un solo listener delegado
  - tras generar, `location.reload()` rehace toda la página `:536` ✔
  - `window.vittoria.guardarCliente` expuesto en preload pero nunca usado por el renderer `src/preload.js:9` ✔ —
    el cliente se guarda dentro de `generar-factura` `src/main.js:106` ✔
  - `precio.toFixed(2)` muestra con punto en la lista y con coma en el total `:458,492` ✔ (visible → no se toca sin boceto)
- añadido 2026-12-17 — la carta editable: pasa de estar escrita en el HTML a un archivo de datos del usuario
  (como contador y clientes) → escritura segura y copia de la isla 2; carta inicial = la de hoy; una factura ya
  emitida no cambia porque guarda nombre y precio ✔ (`productos` con `descripcion`, `precio_unidad` `index.html:518`)
- base de datos de clientes (pregunta del usuario 2026-12-17): ya existe — `~/.vittoria-clientes.json`
  `src/main.js:24-48` ✔; se guarda sola al generar una factura `src/main.js:104-110` ✔; buscador por nombre o
  NIF `src/index.html:194-206,577-615` ✔; la app instalada (31-05-2026) ya la incluye ✔ pero el archivo no
  existe: no se ha generado ninguna factura desde entonces (contador escrito el 10-05-2026) ✔
  - duplicados: solo por NIF exacto — `12345678a` y `12345678A` serían dos clientes `src/main.js:39` ✔
  - no se pueden editar ni borrar clientes desde la app ✔
  - `onfocus` repetido en el buscador: el segundo (borde rojo) se ignora `src/index.html:199,201` ✔
- concepts to check when studied: DOM y reflow · `innerHTML` vs `createElement`/`DocumentFragment` · delegación de
  eventos · estado como fuente única (datos → pantalla, no al revés) · datos vs presentación (la carta como JSON) ·
  cargar un módulo en el renderer (`<script type="module">`) · medir antes de optimizar (DevTools Performance)

#### Island 5 — Escapar datos
- touches: plantilla de la factura `src/main.js:120-216` ✔ — `${cliente}`, `${nif_cliente}`, `${direccion_cliente}`
  y `${p.descripcion}` se meten en el HTML tal cual ✔ · buscador `src/index.html:592-597` ✔ — `${c.nombre}`,
  `${c.nif}`, `${c.direccion}` dentro de `innerHTML` ✔ · `renderCategoria` `:455-460` mete `${p.nombre}` de la carta,
  que ahora será editable por el usuario ✔
- reads: la plantilla ya separada y con tests (isla 1); el render nuevo del formulario (isla 4)
- feeds: landfall — la factura impresa debe salir igual con nombres normales
- irreversible: no — solo cambia cómo se pinta el texto
- hallazgos:
  - **el buscador de clientes está roto hoy**: `onclick="seleccionarCliente(${JSON.stringify(JSON.stringify(c))})"`
    mete comillas dobles dentro de un atributo entre comillas dobles → el atributo queda
    `seleccionarCliente(` y elegir un cliente no rellena nada `src/index.html:593` ✔ (simulado con un parser HTML;
    no probado en la app ≈)
  - un nombre con `&`, `<` o `>` (p. ej. "Pérez & Hijos", "<Bar>") sale mal o desaparece en la factura PDF ✔
  - la ventana del PDF (Puppeteer hoy, ventana oculta mañana) carga ese HTML: hoy no ejecuta nada peligroso porque
    los datos los escribe el propio usuario ≈; con la carta editable el riesgo crece poco, pero el texto debe
    salir siempre como texto
  - el renderer tiene `contextIsolation: true` y `nodeIntegration: false` `src/main.js:65-66` ✔ — un script
    colado no llega a Node
- concepts to check when studied: escapar HTML (`& < > " '`) · `textContent` vs `innerHTML` · contexto del dato
  (texto, atributo, JS) · XSS y por qué importa en Electron · `contextIsolation` · un test que pruebe el escapado

### Open questions
| question | who can answer | what it blocks | islands |
|---|---|---|---|
| ¿Qué formato de módulo comparten main y renderer: CommonJS, ES modules, o un archivo cargado por `<script>`? ¿Carga Electron `type="module"` desde `file://`? | researcher → research/modulos-electron.md: ES module `.mjs` sin top-level await; Electron 41.7.1 = Node 24.15 (`require(esm)` estable); `type="module"` en file:// funciona ≈ (leído del código fuente, no probado) | dónde vive el cálculo del pedido — Plot lo decide; verificar el renderer con una prueba real | 1, 4 — cross-island |
| ¿El IVA se calcula bien hoy? base = total/1.10 redondeada, cuota = total − base, todo en float | usuario 2026-12-12: no lo tiene claro → se congela el cálculo actual tal cual en los tests | — resuelta | 1, 3 |
| ¿Los tests se lanzan desde Windows (PowerShell) o desde WSL? | usuario 2026-12-12: todo en Windows (tests, start, build, install). Claude los invoca desde WSL con `pnpm`/`node.exe` de Windows por interop | — resuelta | 1 |
| ¿Desde dónde arranca y empaqueta la app (`pnpm start`, `pnpm build`)? Un `pnpm install` desde WSL en /mnt/c baja el Electron de Linux y rompe el arranque en Windows | usuario 2026-12-12: desde Windows. Nunca `pnpm install` con un Node de Linux | — resuelta | 1, 3 |
| ¿Exige la normativa española numeración correlativa sin huecos? ¿Qué hacer con un número anulado? | researcher → research/numeracion-facturas.md: correlativa por serie (RD 1619/2012 art. 6.1.a); nada regula un nº reservado y no emitido → asignar el nº solo al emitir | — resuelta: confirma el punto 'contador avanza solo si se guarda' | 2 |
| Si un archivo de datos está corrupto: ¿parar con un error claro, o seguir? ¿Guardar copia de seguridad? | usuario 2026-12-12: parar con un error claro y guardar siempre una copia de seguridad | — resuelta | 2 |
| ¿Cuál es el último nº de factura emitido? ¿Hay ya huecos por cancelaciones pasadas? | usuario 2026-12-12: no lo recuerda. Archivo real `C:\Users\Sergey Soto\.vittoria-facturas.json` = `{"nro_factura":14}` (mayo 2026) ✔ → el 14 fue emitido o quemado por un cancelar; no hay PDFs `factura_*.pdf` en el perfil ✔; no existe `.vittoria-clientes.json` ✔ | — resuelta: lo cubre el bloque 'Elegir el próximo número' | 2 |
| ¿Se borra `package-lock.json` y queda solo `pnpm-lock.yaml`? | usuario 2026-12-12: sí, se borra (en su waypoint de la isla 3; está en git, se puede recuperar) | — resuelta | 3 |
| ¿Cómo sacamos una factura de referencia (PDF de hoy) sin gastar un número real? | Propuesta 2026-12-20 (confirmar en el lote 2c): script en la isla 1, con la plantilla actual y Puppeteer, datos inventados, nº 9999 y fecha fija; no lee ni escribe el contador. Se repite en la isla 3 con printToPDF y se comparan | comprobar que la factura sale igual | 1, 3 — cross-island |
| ¿Usas la app instalada o `pnpm start`? ¿Se instala en algún otro PC? | usuario | prioridad del riesgo "otro PC sin caché" | 3 |
| Objetivo de plataforma (usuario 2026-12-12): "un programa de escritorio o una app que funcione en android o en chromebook". Electron no corre en Android. ¿Entra en este viaje o es un ticket futuro? | usuario 2026-12-17: camino A — este viaje termina en escritorio (Electron: `printToPDF`, archivos JSON), pero la lógica (cálculo, plantilla, numeración, escapado) queda en JS puro sin Node/Electron, reutilizable. Android/Chromebook = viaje futuro. Researcher → research/plataformas-pwa-capacitor-electron.md: una PWA cubre Windows, Android y Chromebook con el mismo JS; Electron solo Windows (Chromebook solo vía Linux); Capacitor v9 Android/Chromebook, no Windows; toda opción necesita exportar copia visible | — resuelta; Plot fija la regla 'lógica sin Node' | 1, 2, 3 — cross-island |
| ¿Cuándo y cuántas veces puede el usuario cambiar el próximo nº? ¿Se permite bajar a un nº ya emitido? Pide guardar qué números se emitieron (cambia el formato del JSON) | usuario propone: cambiarlo la primera vez, o más si es lógico; Plot decide las reglas | formato del contador; pantalla nueva (boceto antes) | 2, 4 — cross-island |
| El resumen cuenta platos del día sin nombre o a 0 €; la factura los descarta. ¿Cuál es el comportamiento correcto? | usuario 2026-12-17: (b) el formulario avisa y no deja generar hasta corregirlo | — resuelta | 1, 4 — cross-island |
| Eliminar producto y no duplicar al añadir (usuario 2026-12-17): ¿carta o pedido? ¿qué es duplicado? | usuario 2026-12-17: la carta, editable desde la app (añadir/modificar/quitar). Duplicado = mismo nombre ignorando mayúsculas, acentos y espacios. Aviso plato del día = producto de la carta: no elegido | — resuelta; Plot: la carta se guarda con la escritura segura de la isla 2 | 2, 4 — cross-island |
| ¿Quiere el usuario gestionar también los clientes (editar/borrar), y evitar duplicados por NIF con distinto formato? | usuario 2026-12-17: sí, bloque 'Gestionar clientes'; el NIF siempre en mayúsculas | — resuelta; espacios y guiones también se quitan (2026-12-20) | 2, 4 |

**Restated by the user:** (2026-12-17, 1.ª vuelta) "la 1 es el esqueleto, donde se rellenan los datos de la factura, la 2 son los datos de enumeracion de la factura, 3 es donde se genera el pdf, 4 es donde se permite editar el archivo, eliminar clientes o productos, y 5 parsea el nombre de los clientes." — corregido: 1 = red de tests (no el formulario); 5 = escapar, no parsear; 2 incluye guardado seguro de todos los datos. Faltan: orden y qué islas pueden romper otras.
2.ª vuelta: "la 1 deberia ir primero porque es un exqueleto. Debe realizar test y es donde se apoyan las demas islas. La 1 podria hacer que todo falle por ser la base [...] el orden es 1 que son los test, 2 son los calculos de enumeracion y datos de clientes y cartas, 3 donde se genera el pdf, 4 donde se rellena el formulario en pdf y 5 donde se gestionan caracteres como texto plano." — orden ✔, isla 1 como base ✔; falta: la 2 es irreversible (números emitidos); 4 = formulario de la app, no del PDF.

## 2. Plot

### Precedent
- Lo más parecido: la base de clientes — datos en `~/.vittoria-clientes.json` → funciones `leerClientes`/
  `guardarCliente` en main `src/main.js:24-48` ✔ → canal IPC `leer-clientes` `src/main.js:51` ✔ → puente
  `window.vittoria` `src/preload.js:3-10` ✔ → buscador en el renderer `src/index.html:571-615` ✔
- Convenciones a copiar: nombres en español y camelCase (`leerContador`, `generarHTMLFactura`) ✔ · canales IPC en
  kebab-case (`generar-factura`) ✔ · un solo puente `window.vittoria` con `contextIsolation` ✔ · secciones
  `// ─── TÍTULO ───` en main.js ✔ · respuesta IPC `{ ok, mensaje }` `src/main.js:115` ≈
- Sin precedente: no hay tests, ni módulos, ni carpeta `lib/` ✔ → se inventa en la isla 1

### Architecture
#### Pipeline
```
 DATOS GUARDADOS (archivos JSON del usuario)        PROCESO PRINCIPAL (main)                 USUARIO
 ┌──────────────────────┐
 │ carta.json   (nuevo) │──leer──┐
 │ clientes.json        │──leer──┼─► IPC ─► FORMULARIO (renderer) ◄────────── elige productos,
 └──────────────────────┘        │          · pinta carta y buscador          cliente, platos
        ▲   ▲                    │          · calcularPedido() → resumen      del día
        │   │  guardar seguro    │          · valida (plato sin nombre/0 €)
        │   │  (+ copia)         │                 │ {cliente, productos}
        │   │                    │                 ▼ IPC generar-factura
        │   │                    │       main: valida + calcularPedido() (misma pieza)
        │   │                    │             │
 ┌──────┴───┴───────────┐        │             ▼
 │ facturas.json (nº)   │◄─leer──┴── 1 reservar nº  (aún no se guarda)
 └──────────────────────┘                      ▼
        ▲                          2 plantilla(pedido, nº, fecha) → HTML escapado
        │                                      ▼
        │                          3 ventana oculta + printToPDF → PDF en memoria
        │                                      ▼
        │                          4 diálogo "Guardar" ── cancelar ─► nada cambia ─► "Cancelado"
        │                                      ▼
        ├──── nota pendiente: N ── 5a apuntar la nota (si falla: parar, nº libre)
        │                                      ▼
        │                          5b escribir PDF en disco (si falla: borrar la nota, nº libre)
        └──── confirmar nº ─────── 6 nº + cliente se guardan (escritura segura) ─► "Factura nº N" ─► USUARIO
```
Piezas puras (JS sin Node ni Electron, con tests, reutilizables en Android): calcularPedido · plantilla ·
escapar · normalizar nombre/NIF · reglas de numeración. Piezas de Electron: leer/guardar archivos, ventana
oculta, diálogo.

**Pipeline restated by the user (2026-12-17):** "Se reserva al principio pero no se usa al final por si durante todo el proceso de creacion hay un fallo ese numero no se desperdicia. Y se usa la misma funcion para que no haya diferencias en el calculo." ✔
#### Blocks
| block | new / modified | role | reads | feeds | why this shape |
|---|---|---|---|---|---|
| piezas puras `src/lib/` (pedido, plantilla, escapar, normalizar, numeración) | nuevo | toda la lógica de negocio, sin Node ni Electron | datos del pedido, carta, clientes, contador | renderer y main | una sola versión de cada regla, testeable sin abrir la app, reutilizable en Android (camino A) |
| tests `test/` + scripts `pnpm test`, `pnpm test-all` | nuevo | demostrar que la factura sale igual y que las reglas se cumplen | piezas puras | todas las islas | `node:test` viene con Node 24: nada que instalar ≈ |
| almacén de datos (main) | nuevo | leer y guardar los JSON: escritura segura, copia de seguridad, error claro si está dañado | archivos del usuario | contador, clientes, carta | hoy cada archivo tiene su propio `writeFileSync` sin protección `src/main.js:21,47` ✔ |
| handler `generar-factura` | modificado | orden: validar → calcular nº → PDF en memoria → diálogo → nota `pendiente` → escribir PDF → confirmar nº y cliente; una factura a la vez | pedido del renderer, almacén | generador PDF, almacén | hoy guarda el nº antes del diálogo `src/main.js:82-83` ✔ |
| generador PDF | nuevo (sustituye Puppeteer) | HTML → PDF con una ventana oculta de Electron | plantilla | handler | Electron ya lleva Chromium; Puppeteer lanza otro `src/main.js:98` ✔ |
| logo | nuevo archivo | imagen fuera del código | — | plantilla | 79 KB de base64 dentro de main.js `src/main.js:142` ✔ |
| formulario `index.html` | modificado | pintar de una vez, eventos delegados, validar antes de enviar | carta, clientes, piezas puras | handler | doble cálculo y `innerHTML +=` `src/index.html:455,478,506` ✔ |
| pantallas carta y clientes | nuevo | añadir/modificar/quitar productos; editar/borrar clientes | almacén vía IPC | carta.json, clientes.json | pedido del usuario 2026-12-17; boceto antes |
| carta inicial | nuevo dato | la carta de hoy como primer carta.json | `src/index.html:255-402` | almacén | el primer arranque no puede dejar la carta vacía |

**Restated by the user (bloque a bloque):**
- 1/9 piezas puras (2026-12-18): explicado por Claude a petición del usuario; comprobación: la fecha de la plantilla "deberia recibirla como dato" ✔ (el porqué no lo dijo; lo explicó Claude)
- 2/9 tests (2026-12-18): si se escriben después de mover el código, "algo podria fallar y no sabriamos en donde" ✔ (Claude añadió: el test daría por bueno el fallo ya introducido)
- 3/9 almacén de datos (2026-12-20): contador dañado con .bak → "deberia parar y preguntar por que. luego usar el .bak" ✔. Claude añadió: el .bak va un guardado por detrás, así que su nº no se usa tal cual; la app lo enseña y el usuario confirma el próximo nº mirando su última factura (enlaza con 'Elegir el próximo número')
- 4/9 handler generar-factura (2026-12-20): PDF emitido y fallo al guardar el contador → "el contador deberia sumarse + 1 por la ultima factura emitida" ✔. Aceptado: nota `pendiente` antes de escribir el PDF
- 5/9 generador PDF (2026-12-20): el usuario situó el PDF de referencia dentro del flujo de una factura (antes de calcular el nº) — acertado: no depende del contador; aclarado por Claude: es una prueba única del viaje, en la isla 1, antes de tocar la plantilla y de quitar Puppeteer
- 6/9 logo (2026-12-20): no lo sabía; explicado por Claude (main abre `logo.jpg` y lo pasa a la plantilla como dato). Comprobado con otro caso, la carta: "una funcion abriria el archivo y la pieza recibiria los precios" ✔
- 7/9 formulario (2026-12-20): confundía carta y pedido; aclarado por Claude. Aceptó identificador único por producto y opción A. Creía que el id cambia al añadir productos → corregido: es fijo y no se reutiliza. Preguntó cuándo se daría el caso: raro (editar la carta con un pedido a medias)
- 8/9 pantallas carta y clientes (2026-12-20): sin objeciones; NIF: "tambien quitamos los espacios y lo guiones" ✔
- 9/9 carta inicial (2026-12-20): tras instalar una versión nueva, "que coja la informacion de la carta mas actualizada" ✔ — precisado por Claude: manda siempre la del usuario si existe, no la de fecha más reciente. Carta de hoy: 124 productos, 10 categorías, sin duplicados ni precios a 0 ✔

### Threat model
| island | holds against | does not hold against (why) | guarantees |
|---|---|---|---|
| 5 — Escapar datos (aceptado por el usuario 2026-12-20) | texto con caracteres especiales o código escrito en el formulario, la carta o los clientes; lo mismo dentro de un JSON editado a mano o copiado de otro PC | quien ya usa la sesión de Windows del usuario: puede cambiar archivos y PDFs sin pasar por la app; programas maliciosos en el PC | 1. todo texto sale en la factura y en la app tal como se escribió; 2. ningún dato se ejecuta como código, ni en la app ni en la ventana del PDF; 3. la factura no carga nada de internet |

### Decisions that cross islands
| # | decision | options | chosen | why |
|---|---|---|---|---|
| 1 | Corte entre escribir el PDF y guardar el contador (irreversible: nº duplicado) | sin protección / nota `pendiente` | nota `pendiente`: `{nro_factura:14, pendiente:15}` antes del PDF; al confirmar `{nro_factura:15}`. Si queda una nota, antes de la siguiente factura la app para y pregunta si se emitió (sí → 16; no → reutiliza 15) | usuario 2026-12-20: sí. `{"nro_factura":14}` sigue siendo válido. Islas 2, 3 |
| 2 | Cómo se identifica un producto (formato de carta.json) | posición `categoria_indice` / id propio fijo | id propio: se asigna al crear el producto, no cambia al añadir, editar o quitar otros, y no se reutiliza | usuario 2026-12-20: sí. Con la carta editable, la posición puede apuntar a otro producto `src/index.html:453,486`. Islas 2, 4 |
| 3 | Quitar de la carta un producto que está en el pedido a medias | A quitarlo del pedido y avisar / B mantenerlo / C impedirlo | A | usuario 2026-12-20. Isla 4 |
| 4 | Formato del NIF guardado | solo mayúsculas / además sin espacios ni guiones | mayúsculas, sin espacios ni guiones: `12345678-a` → `12345678A` | usuario 2026-12-20. Islas 2, 4 |
| 5 | Numeración anual (usuario 2026-12-22: "todos los años empieza desde la factura 1") | contador único / contador por año | contador por año: `{año, nro_factura, emitidas, pendiente?}`; al cambiar de año se empieza en 1; la regla de no repetir es dentro de cada año. se imprime `año-nº` (`2027-1`), usuario 2026-12-22. Hasta ahora las facturas se hacían a mano | hoy la app nunca reinicia; `leerContador` devuelve 10 si el nº es 0 o no hay archivo `src/main.js:14-17` ✔ → la primera factura posible es la 11 |
| 6 | Confirmadas por el usuario 2026-12-22: versión en carta.json · cambiar el próximo nº con confirmación, sin repetir y con aviso de huecos · primera vez: confirmar el próximo nº · piezas compartidas en `.mjs` (probar en la isla 1) · factura de referencia nº 9999 sin contador | | | |

### No-go areas
- `src/icon.ico`

### Contingencies
| risk | how we notice | what we do |
|---|---|---|

## 3. Sail

### Course changes
| date | change | why |
|---|---|---|

### Going back
| date | from | to | reason | outcome |
|---|---|---|---|---|

### Sighted islands
- Arreglo fuera del viaje (2026-12-22, rama `arreglo-contador-anual` desde main, pedido por el usuario): contador por año `{nro_factura, año}` (archivo antiguo sin año → año de su modificación), nº impreso y nombre del PDF `año-nº`. Commit e4ba4ec (también en `optimizar-logica`, fast-forward). La isla 2 parte de este formato. Sigue sin arreglar: cancelar quema el nº; contador dañado → 10
- Build roto con pnpm (2026-12-22): electron-builder 26.8.1 dejaba fuera 12 dependencias de Puppeteer (`ms`, `once`, `socks`…) → la app instalada no arrancaba. Arreglado subiendo electron-builder a 26.18.0 (0 faltan, comprobado extrayendo app.asar). Isla 3: repetir esa comprobación del asar tras quitar Puppeteer. No hay `.gitignore` (`dist/`, `node_modules/` sin ignorar)
- Chrome de Puppeteer roto (2026-12-26): en la caché, Chrome 148 se quedó a medio extraer desde el 31-05 (zip descargado, sin chrome.exe) → "Could not find Chrome" en la app; la extracción de Puppeteer vuelve a fallar en el mismo punto (tras D3DCompiler_47.dll). Arreglado extrayendo el zip con tar.exe de Windows; PDF de prueba OK. Dos intentos del usuario gastaron los nº 2026-15 y 2026-16 sin PDF (contador → 16). Confirma el riesgo de la isla 3 y el bug de la isla 2
- Usuario 2026-12-26: las facturas de 2026 (hasta la 2026-17) son solo pruebas; la app se usará de verdad desde el 1-1-2027 → la primera real será la 2027-1 (el contador se reinicia solo por el año). Etiquetas de totales cambiadas a petición del usuario: "Importe neto" y "IVA 10%"
- VeriFactu (RD 1007/2023): desde el 6 oct 2028 cada factura emitida necesita registro encadenado y QR, también con software propio — research/numeracion-facturas.md. Fuera de este viaje: futuro ticket
- `guardar-cliente` IPC expuesto en preload.js:9 pero no usado por el renderer
- `onfocus` duplicado en index.html:199 y :201 (el segundo se ignora)
