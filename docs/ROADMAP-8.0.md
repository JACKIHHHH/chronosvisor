# Chronosvisor 8.0 — qué cambia

Revisión completa del juego (23-12-2026). Todo lo marcado está hecho y probado.

## Gráficos
- [x] **Luz ambiental por imagen**: un cielo de entorno ilumina la escena y se refleja en metal, cristal y agua (`buildSky`).
- [x] **Sombreado de contacto** (oclusión ambiental) en calidad media y alta; se puede quitar en Opciones.
- [x] **Partículas en la GPU**: humo, polvo, fuego y chispas suaves en un solo dibujado (antes, una esfera facetada por bocanada). Explosiones con destello, bola de fuego, chispas, humo y polvo; incendios y derrumbes nuevos.
- [x] **Color por edad**: cálido en la antigüedad, sobrio en las guerras mundiales, limpio en el futuro.
- [x] Copas de los árboles sin motas negras, pinos menos invasivos y hierba más fina.
- [x] **Zócalo en los edificios**: en las cuestas el terreno ya no se come la base.
- [x] Temblor de cámara en las explosiones grandes (opcional).

## Inteligencia artificial
- [x] Funda un segundo y un tercer centro urbano junto a minas lejanas.
- [x] Se retira a reagruparse si va claramente perdiendo.
- [x] Bombarderos en grupo contra lo más valioso y peor defendido, con cazas de escolta; portaaviones en mapas navales.
- [x] Reacciona cuando un rival está a punto de ganar por maravilla o reliquias.
- [x] En mapas de islas ya no se queda sin muelle.
- Medido con `duelo.js` (misma civilización, dificultad Difícil, inicio en las edades Oscura, Imperial y Mundial): 30 victorias, 12 derrotas y 2 empates contra la IA de la 7.0.
- Se probó que las tropas eligieran objetivo por ventaja y vida restante; empeoraba los resultados y se descartó.
- El nivel Fácil no cambia.

## Contenido
- [x] Civilizaciones **vikingos** (berserker), **nazaríes** (jinete zenete) y **mongoles** (mangudai), con unidad propia en las eras modernas.
- [x] Modo **Rey de la colina**: cinco minutos en total dominando la zona central.
- [x] Modo **Supervivencia**: tú y tus aliados contra 25 oleadas; también en red.
- [x] **Veteranía**: rangos a las 3, 8 y 16 bajas (+10 % de vida y +8 % de ataque cada uno).
- [x] **24 logros** y perfil con estadísticas.

## Comodidad
- [x] Preparación de partida en una sola pantalla con **vista previa del mapa** y botón «Otro mapa».
- [x] **Producción continua** (clic derecho en la unidad) y barra con todo lo que se está produciendo.
- [x] **Explorar solo** (`G`), **ir al último aviso** (`Tab`) y **girar la cámara** (botón central, Re Pág y Av Pág).
- [x] La ayuda de cada unidad dice contra qué es fuerte. Ventana de Controles propia, también desde la pausa.
- [x] Sonido en estéreo según el lado de la pantalla y compresor para que las batallas no saturen.

## Correcciones
- [x] El acorazado y la artillería única hacían siempre el daño de un mangonel; ahora hacen el suyo.
- [x] Si te eliminaban con un aliado vivo, la partida podía darse por ganada.
- [x] Un bombardero alcanzado de vuelta a la base se daba la vuelta para atacar.
- [x] En red se comprueba la versión en los dos sentidos (protocolo 8).

## Pruebas
`pruebas/test_80.js` (novedades), `pruebas/test_mapas.js` (39 combinaciones de mapa y tamaño) y `pruebas/duelo.js` (IA contra IA).

## Pendiente
- Editor de escenarios, versión en inglés, voces propias y prueba en un PC con Windows real.
