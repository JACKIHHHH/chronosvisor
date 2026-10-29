---
description: Implementa la siguiente mejora pendiente de docs/ROADMAP-7.0.md (o la que se indique)
argument-hint: "[id de la mejora, p.ej. M07]"
---
Lee `CLAUDE.md` y `docs/ROADMAP-7.0.md`. Toma la mejora $ARGUMENTS (si no se indica, la primera `[ ]` en orden de fase).

1. Localiza en el código los puntos de anclaje citados y confirma que siguen así.
2. Impleméntala respetando el determinismo y el paso por `exec` del multijugador.
3. Escribe `pruebas/test_<id>.js` que demuestre los criterios de aceptación y ejecuta toda la batería de pruebas.
4. `./deploy.sh` y comprueba visualmente si la mejora tiene parte gráfica.
5. Marca la mejora `[x]` en el roadmap con una línea de lo hecho y cualquier desviación.
6. Resumen final: qué cambió, pruebas pasadas, riesgos.
