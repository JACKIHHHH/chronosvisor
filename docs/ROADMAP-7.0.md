# Chronosvisor 7.0 — hoja de ruta de mejoras

Origen: lista de Jack (29-10-2026). Índices de edad del código: 0 Oscura · 1 Feudal · 2 Castillos · 3 Imperial · 4 Industrial · 5 Mundial · 6 Atómica · 7 Información · 8 Futuro.
Regla común: toda orden nueva va por `exec` (multijugador), con atajo de teclado configurable y su `pruebas/test_<id>.js`.

## Fase 1 — Controles rápidos

### [x] M01 · Botón «Eliminar unidad» (suicidar)
- **Hecho (7.0):** El motor ya tenía la orden `del`; ahora el botón se llama «Eliminar (autodestruir)», se confirma con un segundo clic (o Supr dos veces) y avisa de cuántas unidades se eliminan.
- Botón en el panel de órdenes y tecla `Supr` para las unidades/edificios propios seleccionados. Con muchas unidades (>5) pide confirmación en la propia UI (sin `alert`).
- Orden `exec` `{t:'del', ids:[...]}`; la unidad muere con su animación normal y libera población. Edificios: se destruyen sin reembolso.
- Acepta: la población baja al instante; funciona en red (test_net); no se pueden borrar unidades ajenas.

### [x] M02 · Seleccionar militares por tipo
- **Hecho (7.0):** Barra «ejército por tipo» en el panel izquierdo (7 tipos con su número; Mayús+clic centra). Doble clic: mismo tipo en pantalla (ya existía); triple clic: en todo el mapa.
- Barra con botones: Infantería · Arqueros/fusileros · Caballería/blindados · Asedio/artillería · Aviones · Barcos · Todo el ejército (ya existe en `M`). Muestra cuántos hay de cada uno.
- Doble clic en una unidad = todas las de ese tipo en pantalla; `Ctrl`+doble clic = en todo el mapa.
- Clasificación por `U[x].cls` (+ `air`, `naval`).
- Acepta: cada botón selecciona solo ese tipo y excluye aldeanos.

### [x] M03 · Botón «Volver a la base» para aviones
- **Hecho (7.0):** Orden `rtb` (botón en la casilla G). Mientras vuelven no atacan; al aterrizar recuperan la defensa automática.
- Orden `{t:'rtb'}`: cancela la orden actual y lanza `airIdle` (aterrizan en su `pad`, o en el aeródromo/portaaviones propio más cercano). Tecla por defecto `B` en aviones.
- Acepta: los aviones aterrizan (`u.landed`) aunque haya enemigos a la vista; no se lanzan de nuevo al ataque automático hasta recibir otra orden.

## Fase 2 — Economía y recursos

### [x] M04 · Más oro y piedra por todo el mapa
- **Hecho (7.0):** Mapas generados: 9 minas de oro y 11 de piedra extra por cada 88×88 (antes 5 y 5); mapas reales: 8 grupos en colinas (antes 5) y mínimo 4 extra de cada. Medido: oro ×1,6–1,8, piedra ×1,5–1,8. No se añadió el selector «Normal/Abundantes».
- Subir número y tamaño de `extra('gold')` / `extra('stone')` y añadir minas lejanas repartidas (no solo cerca de las bases), también en mapas reales y en «Islas».
- Opción de partida «Recursos: Normal / Abundantes».
- Acepta: test_mapas cuenta ≥ ×1,6 de minas en todos los mapas con «Abundantes» y ninguna mina sobre agua o bloqueada.

### [x] M05 · Muchos más bancos de peces, en el mar y en la orilla
- **Hecho (7.0):** Bancos de mar ×2,2–4,5 (también en Arabia y Bosque si tienen agua). Nuevo recurso `shorefish` (175 de comida), 26 por cada 88×88 y 3 junto a cada base; lo pescan los aldeanos desde tierra. Las barcas de pesca no lo usan.
- `fish(type,K)`: densidad ×2–3 en el mar.
- Nuevo recurso `shorefish` («Peces de orilla»): en casillas de agua pegadas a la costa; los **aldeanos** pescan desde tierra y entregan en centro urbano, almacén o muelle. Las barcas de pesca también pueden usarlo.
- Acepta: un aldeano con orden sobre pez de orilla recolecta comida y la entrega; no queda atascado.

### [x] M06 · Mejoras del almacén por edades (extracción más rápida)
- **Hecho (7.0):** 14 mejoras de almacén en tres líneas (madera 2,3,4,6,8 · oro 2,4,5,7 · piedra/metal 2,3,5,6,8). Ver M12.
Hoy solo hay `axe` y `pick` (Feudal). Añadir en `TECH` (`at:'store'`, nombres de época):
| Edad | Madera | Oro | Piedra/metal |
|---|---|---|---|
| Castillos (2) | Sierra de arco +20 % | Pozo de mina de oro +15 % | Pozo de cantera +15 % |
| Imperial (3) | Sierra de dos hombres +15 % | — | — |
| Industrial (4) | Sierra de vapor +25 % | Dinamita +25 % (oro y metal) | — |
| Atómica (6) | Motosierra +20 % | Maquinaria pesada +20 % | — |
| Futuro (8) | Cosechadora robótica +25 % | Minería automatizada +25 % | — |
- Cada una requiere la anterior de su línea. También en la IA (que las investigue).
- Acepta: test de ritmo de recolección antes/después de cada mejora.

## Fase 3 — Movimiento fluido (la más delicada)

### [x] M07 · Tránsito fluido: pasar bajo los árboles y menos atascos
- **Hecho (7.0):** Árboles y montañas (`ter 3`) transitables con coste en A* (1,35 y 2,6) y velocidad (montaña ×0,6, bosque ×0,9 salvo aldeanos); siguen sin poderse edificar. Recalculo de ruta tras tres atascos seguidos; tropas propias que caminan juntas se empujan menos. test_atascos: laterales 509→336, quietos 99→89.
Diagnóstico a confirmar: los árboles (recurso y vegetación) y los decorados de ciudad marcan `G.block`; el relieve corta pasos; el presupuesto de A* por tick (`G.pb`, `G.nb`) deja unidades esperando ruta; y no hay evitación local entre unidades.
- Árboles **no bloqueantes para el paso** (siguen siendo recurso): las unidades caminan por debajo de la copa. Opción: en bosque denso, coste de ruta ×1,5 en vez de bloqueo.
- Relieve: pendiente como **coste** de A*, bloqueo solo en acantilados reales.
- Decorados de ciudad (viviendas que crecen): no bloquean, o se apartan de calles y accesos.
- Presupuesto de rutas: compartir ruta para grupos (una ruta + formación), cola por prioridad y caché de rutas.
- Evitación local (separación/«steering») y desatasco: si una unidad lleva >2 s sin avanzar (`stallCheck`), recalcular o empujar.
- Acepta: prueba de estrés con 200 unidades cruzando bosque y puente → ≥ 95 % llegan en un tiempo razonable; FPS sin bajar > 10 %; test_fuzz y test_net verdes (determinismo).

## Fase 4 — Mapas más grandes

### [x] M08 · Mapa más grande
- **Hecho (7.0):** Tamaños «Enorme» (160) y «Gigante» (200; 208 con 8 jugadores). MAXN=208². 8 jugadores en Gigante: 60 s simulados en 0,24 s. Mapas reales se remuestrean al tamaño (no se regeneraron datos).
- Hoy `SIZES` = 72/96/120 y `MAXN=144*144`. Añadir «Enorme» (160) y «Gigante» (200) → subir `MAXN` a 208×208 y revisar arrays tipados, niebla, minimapa, A* (`maxN`) y el render por trozos.
- Mapas reales: generar a mayor resolución en `tools/build_maps.mjs`.
- Acepta: partida de 8 jugadores en «Gigante» a ≥ 45 FPS en el Mac; guardar/cargar y online funcionan.

## Fase 5 — Aire y mar

### [x] M09 · Bombardero de dos pasadas
- **Hecho (7.0):** Bomba guiada por pasada: 50 % de la vida máxima en la 1.ª y el resto en la 2.ª (centro urbano, castillo y maravilla: 25 % por pasada). Después vuelve solo a la base.
- El bombardero hace como máximo **dos pasadas** sobre el objetivo; en la segunda lo **destruye** (unidad o edificio: daño restante completo). Luego vuelve a la base sin orden.
- Confirmado por Jack (29-10-2026): el objetivo queda destruido en dos pasadas como máximo.
- Acepta: test que un bombardero mata a un objetivo de cualquier vida en ≤ 2 pasadas, salvo derribo por cazas/antiaéreos.

### [x] M10 · Aviones de transporte con paracaidistas (tanques incluidos)
- **Hecho (7.0):** Unidad `airlift` del aeródromo (Edad Mundial; 4 modelos por edad). 12 plazas, caballería/vehículos/asedio ocupan 4. Clic derecho en el mapa o botón «Lanzar en paracaídas»; caen en casillas libres de tierra (orilla más cercana si es agua) con paracaídas visible. Derribado: mueren los de dentro. La IA difícil y muy difícil lo usa (`aiAirlift`, prueba `test_70ia.js`).
- Nueva unidad del aeródromo desde la Edad Mundial (5): «Avión de transporte» (luego versiones por edad). Capacidad 10 de infantería; los vehículos ocupan plazas (tanque = 4).
- Orden «Lanzar en paracaídas» sobre un punto: suelta la carga en pasada; caída con paracaídas animada (tanques con plataforma y varios paracaídas); aterrizan dispersos en casillas transitables (nunca en agua ni dentro de edificios; si cae al agua, se desplaza a la orilla más cercana).
- Vulnerable a antiaéreos y cazas; si cae, mueren los que lleva.
- La IA lo usa en nivel difícil.
- Acepta: test de embarque, lanzamiento y aterrizaje en casilla válida; red sincronizada.

### [x] M11 · Portaaviones con sus aviones
- **Hecho (7.0):** Unidad `carrier` del puerto (Edad Mundial; 4 modelos). Fabrica cazas y bombarderos (máx. 6), que despegan y aterrizan en su cubierta y viajan con él. Antiaéreo propio. Hundido: se hunden los posados; los que vuelan buscan otra base o caen tras 60 s sin combustible. La IA todavía no lo usa.
- Barco del puerto desde la Edad Mundial (5); evoluciona por edad (como los demás barcos).
- Fabrica sus propios aviones (cazas y bombarderos embarcados) en su cola, hasta 6–8; los aviones usan el portaaviones como `pad` (despegan, aterrizan y se mueven con él).
- Si se hunde, los aviones en el aire buscan otro portaaviones/aeródromo o caen al acabar el combustible.
- Acepta: test de producción en el portaaviones, aterrizaje sobre él en movimiento y comportamiento al hundirse.

## Fase 6 — Mejoras en todas las edades

### [x] M12 · Árbol de mejoras completo por edades
- **Hecho (7.0):** 102 mejoras nuevas en líneas por edificio (Herrería/Fábrica de armamento ×3 líneas, cuartel, galería, establo, asedio, puerto, monasterio, mercado, castillo, centro urbano, almacén, aeródromo). Efectos acumulables (`fx`) en ataque, armadura, alcance, vida, velocidad, recolección, curación, comercio y edificios. El panel solo enseña el siguiente nivel de cada línea; el árbol (K) muestra todas. Empezar en edad avanzada trae las de edades anteriores. IA difícil: todas; IA normal: economía y herrería.
Hoy las mejoras de herrería (`forge`, `fletch`, `mail`, `masonry`, `barding`) y de unidades (`u_*`) acaban en Feudal/Castillos; la Fábrica de armamento (Industrial/Atómica) y el Laboratorio de armamento no tienen evoluciones nuevas.
- Herrería → Fábrica de armamento → Laboratorio: por cada edad 3–8, una mejora de **ataque cuerpo a cuerpo/blindados**, **ataque a distancia/munición** y **blindaje**, con nombres de época (p. ej. Atómica: «Munición perforante», «Blindaje compuesto», «Óptica nocturna»).
- Cuarteles, campo de tiro, establo/fábrica de vehículos, artillería, aeródromo y puerto: mejora de unidad por edad (`u_*`) y una mejora de línea (velocidad, alcance, visión).
- Monasterio/hospital, mercado/lonja/bolsa, centro urbano y defensas: al menos una mejora por edad.
- Regla: **ningún edificio se queda sin nada que investigar en ninguna edad**. Test que lo verifique recorriendo `B` × edades.
- La IA debe investigarlas (por personalidad).

## Cierre de versión
- [ ] Batería de pruebas completa en verde + pruebas nuevas.
- [ ] Balance: partidas IA vs IA en cada nivel.
- [ ] README «Qué tiene», versión 7.0 en `build.sh` y Windows, DMG + zip en `../versiones`, release en GitHub.
- [ ] Memoria en la bóveda (`Informes Claude/memoria_<fecha>_chronosvisor-7.0.md`).
