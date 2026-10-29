# Chronosvisor: La guerra de las eras — instrucciones para Claude

RTS 3D en español (9 edades, Oscura → Futuro 2100) para macOS y Windows. Repo: github.com/JACKIHHHH/chronosvisor. Versión en el código: **7.0** (mejoras de `docs/ROADMAP-7.0.md` hechas). Publicada en GitHub: 6.8 hasta que se compile y se suba la 7.0.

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
- Determinismo: usa `rnd()` (sembrado), nunca `Math.random()` en la simulación.

## Pruebas (obligatorias antes de dar algo por hecho)
```sh
cd pruebas && for t in test_70 test_70ia test_epocas test_civs test_campana test_v3 test_fuzz test_net test_eras test_mapas test_guardado test_granjas; do node $t.js || echo "FALLA $t"; done
```
Fallos ya conocidos y anteriores a la 7.0: `test_v2.js` (usa `I.placeWall`, que ya no se exporta) y `test_v3.js` («el barco pesquero entrega 0 de pescado»). `test_paso` y `test_atascos` usan `Math.random`: compara varias ejecuciones.
Añade `test_<mejora>.js` por cada mejora nueva (simulación sin render). Para lo visual: `./deploy.sh` relanza la app de Mac con los `web/` actuales; captura con los scripts `pruebas/*shot*.sh`.

## Compilar y publicar
1. Sube `CFBundleShortVersionString`/`CFBundleVersion` en `build.sh` (y la versión de `windows/package.json`).
2. `./build.sh` → `build/Chronosvisor.dmg`; `windows/build_win.sh` → zip en `../versiones/`.
3. Copia el DMG a `../versiones/Chronosvisor-<v>.dmg`.
4. Commit en español describiendo la versión (estilo de los commits 6.x), push y release en GitHub con DMG y zip.
5. Actualiza `README.md` (sección "Qué tiene").
6. Deja la memoria en la bóveda: `~/Movies/claude/md/40 Informática y tecnología/Informes Claude/memoria_<fecha>_chronosvisor-<v>.md` y su línea en `_INDICE.md`.

Servidor online (Cloudflare Worker): `online/` (ver `online/README.md`); si cambia el protocolo de `net.js`, redespliega el Worker y prueba `test_net.js` y `pruebas/mp_online.sh`.
