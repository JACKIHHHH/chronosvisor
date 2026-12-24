#!/bin/zsh
cd "$(dirname "$0")"
cp web/index.html web/game.js web/materiales_data.js web/mesa_data.js web/mesa.js web/adorno.js web/art.js web/art_eras.js web/art_units.js web/chars_data.js web/chars.js web/maps_data.js web/nature_data.js web/nature.js web/terrain_data.js web/render3d.js web/audio.js web/net.js web/ui.js web/campaign.js web/editor.js web/idioma.js web/idioma_en.js web/conquest.js web/logros.js web/carta.js web/cartas_data.js build/Chronosvisor.app/Contents/Resources/web/
cp -R web/menu web/fuentes build/Chronosvisor.app/Contents/Resources/web/
codesign --force --deep --sign - build/Chronosvisor.app 2>/dev/null
pkill -f build/Chronosvisor.app/Contents/MacOS/Chronosvisor; sleep 1
(nohup build/Chronosvisor.app/Contents/MacOS/Chronosvisor > build/log.txt 2>&1 &)
