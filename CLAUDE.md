# Chronosvisor: La guerra de las eras — instrucciones para Claude

RTS 3D en español (9 edades, Oscura → Futuro 2100) para macOS y Windows. Repo: github.com/JACKIHHHH/chronosvisor. Versión en el código: **9.1** (ver `docs/notas-9.1.md`).

## Cómo trabajar
- Responde y comenta en **español**, directo y sin relleno. No pidas permiso para cada paso: trabaja y reporta.
- Antes de afirmar algo del código, **compruébalo** (grep / test). Nada de "debería funcionar".
- Una mejora = un cambio acotado + su prueba en `pruebas/` + entrada en el roadmap marcada `[x]`.
- No reformatees ni "embellezcas" ficheros enteros: `game.js` está escrito compacto a propósito (líneas largas). Edita quirúrgicamente.
- Nunca edites a mano `*_data.js` (`maps_data`, `nature_data`, `chars_data`, `terrain_data`): se regeneran con `tools/`.

## Arquitectura (web/)
| Fichero | Qué hace |
|---|---|
| `game.js` | Simulación determinista: tablas `U` (unidades), `B` (edificios), `TECH`, `RDEF` (recursos), `SIZES`, nombres por edad (`smith:{4:'Fábrica de armamento'…}`), generación de mapa, `astar`/`pathTo`, órdenes (`order`, `issue`), IA. Mapa en casillas `MW×MH`, `T=32` px, máximo `MAXN=144*144`. |
| `render3d.js` | three.js: terreno, instancias GPU, efectos. |
| `art*.js`, `chars.js`, `nature.js` | Modelos procedurales de edificios/unidades por edad, personajes, vegetación. |
| `ui.js` | Interfaz, panel de órdenes (teclas `Q W E R T / A S D F G / Z X C V B`), atajos. |
| `net.js` | Multijugador LAN/online. **Toda orden de jugador pasa por `exec`** para mantener el lockstep: cualquier botón nuevo debe ser una orden de `exec`, nunca mutar el estado desde la UI. |
| `campaign.js`, `conquest.js`, `audio.js` | Campaña, conquista del mundo, audio. |

Claves de la simulación:
- Bloqueo de paso: `G.block[i]`, `passable()`, `freeO()`; agua `G.ter[i]===1`; decorados de ciudad bloquean 2×2 (`G.dmap`). Presupuesto de A* por tick: `G.pb` / `G.nb` en `pathTo` (si se agota, las unidades esperan → atascos).
- Aviones: `U[x].air`, `flyTo`, `airIdle` (aparcan en `airfield` por `u.pad`/`u.slot`, `padPos`).
- Recursos: `mkRes`, `extra('gold'|'stone'…)`, `fish(type,K)`.
- Partidas guardadas: formato `v:3`. Si cambias el estado guardado, sube la versión y mantén la carga de partidas antiguas o avisa claramente.
- 7.0: `G.trT` (casillas con árbol, transitables), `passable()` deja pasar árboles y montañas; mejoras por edades en `TLINES`/`SLINES` con efectos `fx` (ver `fxOf`, `fxC`, `fxS`); `CARRIER_N`, `deckPos`, `doBomb`, `paraDrop`. El protocolo de red es `v:7`: un anfitrión 7.0 rechaza clientes de otra versión.
- 8.0: IA nueva en `aiGrow` (expansión), `aiAir`, `aiRetreat`, `aiTarget`/`aiAlarm`; `G.ai[i].v=7` hace que un jugador use la IA antigua (solo para comparar con `pruebas/duelo.js`). Modos `cfg.win:'hill'|'survival'` → `G.hill`, `G.surv` (la horda es un jugador con `horde:true`, sin base). Veteranía: `u.kl`, `u.vet`, `uMax(e)` (usa siempre `uMax`, no `uMaxHp`, para una unidad concreta). Unidades nuevas sin modelo propio: `U[x].look`. Protocolo de red `v:8`.
- 8.0 render: partículas en GPU (`psAdd`, `puff`, `blast`), entorno PMREM (`buildSky`), oclusión ambiental y gradación por edad en `renderBloom`. Los logros están en `web/logros.js`.
- 8.1: `editor.js` (mapas `{v:1,n,ter,hgt,res,bases,ents,biome,rules}` → `cfg.custom`, `genCustom`, `checkCustom`; escenario propio en `cfg.scnd`). `U.x.low` = vuela bajo (le dispara la infantería de tiro y las torres); `B.x.trap` = mina (`mineTick`, invisible en `isVisible`); `p.hero` = id del héroe vivo; `B.x.airOnly` = solo antiaéreo. En la campaña, `setup[].wave:{guard:s}` retiene a la IA esos segundos. Red `v:9`.
- 8.1 idioma: el código se escribe en español; `idioma.js` traduce el DOM con `idioma_en.js` (`español|inglés`, `{}` = hueco). **Cada texto nuevo de la interfaz necesita su línea**; `test_idioma.js` avisa de los que faltan. Texto fuera del DOM (canvas, voz): `TR(s)`.
- Al añadir un fichero a `web/`, añádelo también a `build.sh`, `deploy.sh` y `windows/build_win.sh`.
- Determinismo: usa `rnd()` (sembrado), nunca `Math.random()` en la simulación.

## Pruebas (obligatorias antes de dar algo por hecho)
```sh
cd pruebas && for t in test_81 test_idioma test_80 test_70 test_70ia test_epocas test_civs test_campana test_v3 test_fuzz test_net test_eras test_mapas test_guardado test_granjas; do node $t.js || echo "FALLA $t"; done
```
Fallos ya conocidos y anteriores a la 7.0: `test_v2.js` (usa `I.placeWall`, que ya no se exporta). `test_paso` y `test_atascos` usan `Math.random`: compara varias ejecuciones.
`duelo.js` enfrenta IA contra IA (`v`: 8.0 contra 7.0; `c`: equilibrio entre civilizaciones).
Añade `test_<mejora>.js` por cada mejora nueva (simulación sin render). Para lo visual: `./deploy.sh` relanza la app de Mac con los `web/` actuales; captura con los scripts `pruebas/*shot*.sh`.

## Compilar y publicar
1. Sube `CFBundleShortVersionString`/`CFBundleVersion` en `build.sh` (y la versión de `windows/package.json`).
2. `./build.sh` → `build/Chronosvisor.dmg`; `windows/build_win.sh` → zip en `../versiones/`.
3. Copia el DMG a `../versiones/Chronosvisor-<v>.dmg`.
4. Commit en español describiendo la versión (estilo de los commits 6.x), push y release en GitHub con DMG y zip.
5. Actualiza `README.md` (sección "Qué tiene").
6. Deja la memoria en la bóveda: `~/Movies/claude/md/40 Informática y tecnología/Informes Claude/memoria_<fecha>_chronosvisor-<v>.md` y su línea en `_INDICE.md`.

Servidor online (Cloudflare Worker): `online/` (ver `online/README.md`); si cambia el protocolo de `net.js`, redespliega el Worker y prueba `test_net.js` y `pruebas/mp_online.sh`.

Web del juego: rama `gh-pages` (https://jackihhhh.github.io/chronosvisor/). Al publicar una versión, actualiza en su `index.html` los enlaces de descarga, los tamaños y el número de versión.

## iPad (app web, carpeta `ipad/`)
- `python3 ipad/build_ipad.py <destino>/jugar` copia `web/` y añade manifiesto, iconos, `pwa.js` y el service worker con la lista de archivos y su huella. Se publica en la rama `gh-pages`, carpeta `jugar/`. **Tras cambiar algo en `web/` hay que regenerarla y publicarla**; el iPad se actualiza solo.
- `TACT` (ui.js) y `TA` (audio.js) detectan pantalla táctil; la clase `body.touch` cambia la interfaz. Capa táctil en ui.js, sección «pantalla táctil»; pellizco del editor en editor.js.
- `L.touch` (idioma.js) cambia «clic» por «toca» al vuelo con la tabla `TOC`. El tutorial tiene textos propios (`tt`).
- iOS ignora `volume` y solo deja sonar audio desbloqueado con un toque: `mk/free/setV/getV` en audio.js reutilizan una reserva de elementos con su `GainNode`. No usar `new Audio` directamente.
- En pantalla táctil las partidas van a IndexedDB (localStorage se queda corto en Safari).
- Prueba: `SRV=<pid del servidor> node pruebas/ipad.js http://127.0.0.1:8931/jugar/ <capturas>` con Playwright WebKit en el Mac.

## Aspecto de los menús (8.2)
- Una hoja lisa de tinta (`#10222d`) a la izquierda y el juego detrás; acento ocre de carta náutica (`#dfc88f`), anotaciones en magenta (`#a92873`). Letras: Forum para títulos y Archivo para el resto (`web/fuentes/`). **Sin** degradados, cristal, brillos, rótulos en mayúsculas espaciadas, iconos decorativos ni ilustraciones generadas.
- El fondo del menú son capturas del propio motor, una por edad (`web/menu/0..8.webp`).
- Campaña: `carta.js` dibuja la carta de cada misión (nombres y movimientos en `N`); la costa sale de `cartas_data.js`, generado con `tools/gen_cartas.py`. Una misión nueva necesita su entrada en los dos sitios.
- Textos de misión: dos párrafos cortos, con un dato concreto y comprobado en el primero y la orden en el segundo. Nada de frases de tráiler.

## Gráficos (8.3)
- `materiales_data.js` (generado con `tools/pack_materiales.py`, texturas CC0 de Poly Haven): color, relieve y rugosidad. `ART.foto(material,clave)` los aplica sobre los materiales de `art.js` y `art_eras.js`; `SEL` fija repetición y color medio.
- `ART.patina` añade manchas, desgaste y humedad en el zócalo con ruido 3D compartido (`ART.ruido3`, textura de 32³: no calcular ruido por píxel, cuesta fps).
- `ART.listo()` espera a que las imágenes estén descodificadas; `ui.js` lo aguarda antes de dibujar los iconos (se guardan una sola vez y saldrían negros).
- Terreno y agua: sombreadores en `buildTerrain`. Las capas se mezclan por su relieve; la orilla se moja; la espuma y las olas salen de la textura `wn`.
- `fogify` lleva también las sombras de nubes (`uCK`). Las tropas (`chars.js`) tienen tela con relieve por derivadas.
- Comparar siempre rendimiento antes y después (aldea, batalla de 200 y mapa gigante). La 8.3 cuesta un 10 % respecto a la 8.2.

## Menú (8.4; sustituye a lo que se diga antes sobre paneles lisos y fotos de fondo)
- Decisión de Jack (24-12-2026): **la portada usa la ilustración original** (`web/menu/portada.jpg`), aunque más abajo o en notas antiguas se diga que no haya arte generado en los menús. El título va dentro del marco dibujado (posición calculada con `--ih`) y las opciones abajo, sobre el humo, para no tapar la escena. Probadas y retiradas: la mesa 3D (commit f69e6c9) y la aldea de las nueve edades (de7a576).
- **Las pantallas interiores siguen siendo hojas de carta náutica.** No volver a paneles lisos con pastillas de texto.
- `adorno.js`: papel (`--papel`), escudos de las ocho civilizaciones. Las pantallas son `.box` y `#mSetup`: tinta `#1a2a33`, papel `#e8e6db`, tierra `#dcc48c`, magenta `#a02a6e` y borde graduado con `border-image`.
- `menu/mapas.webp`: miniaturas de los 13 mapas, una debajo de otra, en el orden de `MAPS`. Si se añade un mapa hay que rehacerla y ajustar los porcentajes del CSS.
- Elegir con imagen cuando se pueda (escudo, mapa, edificio) y con regla de casillas cuando no.
- Al quitar objetos de una escena hay que llamar a `geometry.dispose()`: las que están en caché se vuelven a subir solas. Hasta la 8.4 cada partida dejaba decenas en la GPU (comprobar con `R._renderer().info.memory` tras varias partidas).
- Repeticiones: `MISMAS` (game.js) lista las versiones con las mismas reglas. Si cambia la simulación, dejar solo la versión nueva; si no cambia, añadirla.

## Personas y caballos (9.1)

- `tools/bake_chars.mjs` (lee `tools/chars_config.mjs`) genera `web/chars_data.js`. Edades 0-5: cuerpo base vestido por código; 6-8 y el mech, modelos con utilería como antes. Necesita `assets_src/` (no está en git, solo en el Mac) y `tools/node_modules`.
- `tools/vestir.mjs` = ropa (`capa` infla la piel y hereda pesos, `falda`, `torno`), cascos `TOC` y prendas `R`; `tools/armas.mjs` = armas y escudos; `tools/caballo.mjs` = arneses y gualdrapas.
- Medidas en metros en la pose en cruz (hombros y = 1,43). Todos comparten la misma caja al hornear; si se cambia, cambia para todos (comparten animaciones).
- Posturas propias (`keys` en `chars_config.mjs`): direcciones de brazo y pierna por tiempo; `golpe` acelera.
- Clase de material en `aPart` (bits altos) y color de civilización con alfa 40. `CH.piezas(civ)` elige casco y escudo.
- Ritmo rápido: `cfg.ritmo==='rapido'`, constantes en `RAP` (game.js). Informe: `web/informe.js`.
