# Log — optimizar-logica

<!-- One fix per session, newest at the top, rewritten after each block. Read the top entry to resume. -->

## 2026-12-22 — Plot · arquitectura pieza a pieza
- Done: precedente y pipeline cerrados (reformulado por el usuario); piezas 1 (piezas puras), 2 (tests), 3 (almacén) 4 (handler, con nota `pendiente`) 5 (generador PDF), 6 (logo), 7 (formulario) y 8 (pantallas) y 9 (carta inicial): las 9 cerradas.
- Stopped at: lote 2c cerrado (decisiones 1-6 en el plan). Arreglo del contador anual hecho y probado: commit e4ba4ec en `arreglo-contador-anual` y `optimizar-logica`. Falta que el usuario genere e instale el build en Windows.
- Next action: 2d orden de islas, 2f contingencias, restatement de la arquitectura y revisores (2g), una por mensaje.
- Waiting on: que el usuario instale el build de las 20:20 y confirme que arranca. Commit 6ce13a0 (electron-builder 26.18.0 + .gitignore); `optimizar-logica` subida a GitHub; `main` sigue en eb76e10; `.claude/` sin commit (preguntar).
- Inherited red: none (no hay tests ni CI en main)

## 2026-12-17 — Log · survey isla 4 (Formulario eficiente)
- Done: sesión del 12-12 recuperada; alcance de plataforma decidido — camino A (escritorio con Electron, lógica en
  JS puro reutilizable; Android/Chromebook = viaje futuro); researcher lanzado: PWA vs Capacitor vs Electron →
  research/plataformas-pwa-capacitor-electron.md; isla 4 explorada y presentada.
- Stopped at: Log cerrado — 5 islas exploradas, mapa reformulado por el usuario (2 vueltas; aclarado validar en
  la entrada vs escapar en la salida). Stage: Plot.
- Next action: Plot 2a — precedente; luego arquitectura (pipeline) bloque a bloque.
- Waiting on: Plot — NIF: ¿quitar espacios y guiones?; Plot — reglas para cambiar el próximo nº (islas 2, 4).
- Inherited red: none (no hay tests ni CI en main)

## 2026-12-12 — Log · survey isla 2 (Numeración y datos)
- Done: reglas del proyecto (.claude/lodestar.md); rama `optimizar-logica`; código leído entero; heading, scope y
  mapa de 5 islas aceptado (3 puntos propuestos incluidos); isla 1 explorada (IVA congelado tal cual; todo se ejecuta en Windows); survey de la isla 2 presentado.
- Stopped at: isla 2 explorada y cerrada (sesión 2: corrupto → error claro + copia; nº desconocido → nuevo bloque
  'Elegir el próximo número'; archivo real dice 14); researcher entregó research/numeracion-facturas.md.
- Next action: respuestas del usuario sobre la isla 3, luego survey de la isla 4 (Formulario eficiente).
  Survey isla 3 presentado; package-lock.json se borrará (sí del usuario). Nuevo: objetivo Android/Chromebook
  → pregunta de alcance abierta.
- Waiting on: Plot — reglas para cambiar el próximo nº (cross-island 2, 4).
- Inherited red: none (no hay tests ni CI en main)
