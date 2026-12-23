# Chronosvisor 8.1 — qué cambia

Segunda tanda del 23-12-2026. Todo lo marcado está hecho y probado.

## Editor de mapas y escenarios
- [x] Pinta tierra, agua, vados y montañas; sube, baja, suaviza o allana el relieve; coloca bosque, bayas, oro, piedra y peces.
- [x] Hasta 8 reinos, tropas y edificios ya colocados, cuatro simetrías, deshacer y rehacer.
- [x] Punto de partida: en blanco o cualquiera de los 13 mapas. «Repartir recursos» da lo mismo a cada reino.
- [x] Escenarios: partida normal, derrotar a todos, resistir oleadas, causar bajas o levantar una maravilla, con civilización y equipo de cada reino, época inicial y texto de presentación.
- [x] Revisión automática (reinos sin recursos, separados por agua…).
- [x] Hasta 40 mapas guardados, usables también en «Jugar», y **código de texto para compartirlos**.
- Los mapas propios no se pueden usar todavía en multijugador.

## Campaña
- [x] Nueve misiones nuevas en tres capítulos que se abren por separado: **Vikingos** (Lindisfarne 793, París 845, el gran ejército 866), **Nazaríes** (la Alhambra, Moclín 1280, la Axarquía 1483) y **Mongoles** (1206, Samarcanda 1220, Mohi 1241).

## Unidades y edificios
- [x] **Héroes**: uno por civilización, en el castillo. Las tropas a menos de seis casillas atacan un 15 % más.
- [x] **Helicópteros** desde la Edad Atómica: cazan blindados y artillería, pero vuelan bajo y les alcanza la infantería con armas de fuego.
- [x] **Minas terrestres**: el enemigo no las ve.
- [x] **Batería antiaérea** fija.
- [x] **Muros reforzados** (mejora de la herrería) y botón para convertir una empalizada en muralla.
- [x] Página «Defensas» en el panel de los aldeanos.
- [x] La IA usa héroes, helicópteros y baterías antiaéreas.

## Pulido
- [x] **Juego en inglés**: Opciones → Idioma. Las voces grabadas solo están en español; en inglés habla la voz del sistema.
- [x] Mongoles suavizados: del 67 % de victorias al 42 % (84 partidas de IA contra IA).
- [x] Dibujado más ligero en batallas grandes: sombras con menos muestras y geometría simplificada, y suavizado de bordes 2× en pantallas Retina. Medido en el Mac con Electron: aldea 65 → 83 fps, batalla de 200 unidades 44 → 50 (y con más resolución), mapa gigante 67 → 87.
- [x] Iconos de unidades más grandes y menú que se adapta a pantallas pequeñas.

## Pruebas
`pruebas/test_81.js` (novedades) y `pruebas/test_idioma.js` (textos sin traducir). Protocolo de red 9.

## Versión para iPad (23-12-2026)
- [x] App web instalable desde Safari, con todo el juego guardado para jugar sin conexión.
- [x] Controles táctiles: tocar, doble toque, mantener, cuadro, pellizco, giro, colocar edificios y trazar muros.
- [x] Interfaz adaptada (horizontal, vertical e iPad mini), tutorial y ayudas con textos táctiles, en español e inglés.
- [ ] Probarla en un iPad de verdad: solo se ha probado con WebKit en el Mac simulando la pantalla táctil.
