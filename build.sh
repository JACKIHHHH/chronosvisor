#!/bin/zsh
# Compila Imperia.app (universal) y genera Imperia.dmg
set -e
cd "$(dirname "$0")"
APP=build/Chronosvisor.app
rm -rf build
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web" build/AppIcon.iconset

echo "› Compilando binario"
FW=(-framework Cocoa -framework WebKit -framework Network -framework AVFoundation)
swiftc -O -swift-version 5 -target arm64-apple-macos13 main.swift -o build/imperia-arm64 $FW 2>&1 | grep -v "warning:" || true
swiftc -O -swift-version 5 -target x86_64-apple-macos13 main.swift -o build/imperia-x86 $FW 2>&1 | grep -v "warning:" || true
lipo -create build/imperia-arm64 build/imperia-x86 -output "$APP/Contents/MacOS/Chronosvisor"

echo "› Copiando juego"
mkdir -p "$APP/Contents/Resources/web/voces" "$APP/Contents/Resources/web/musica" "$APP/Contents/Resources/web/sfx"; cp -R web/voces/ "$APP/Contents/Resources/web/voces/" 2>/dev/null || true; cp -R web/musica/ "$APP/Contents/Resources/web/musica/" 2>/dev/null || true; cp -R web/sfx/ "$APP/Contents/Resources/web/sfx/" 2>/dev/null || true
cp web/index.html web/three.min.js web/game.js web/materiales_data.js web/mesa_data.js web/mesa.js web/adorno.js web/art.js web/art_eras.js web/art_units.js web/chars_data.js web/chars.js web/maps_data.js web/nature_data.js web/nature.js web/terrain_data.js web/render3d.js web/audio.js web/net.js web/ui.js web/campaign.js web/editor.js web/idioma.js web/idioma_en.js web/conquest.js web/logros.js web/carta.js web/cartas_data.js "$APP/Contents/Resources/web/"

cp -R web/menu web/fuentes "$APP/Contents/Resources/web/"

echo "› Icono"
swift icon.swift build/icon_1024.png >/dev/null
for s in 16 32 128 256 512; do
  sips -z $s $s build/icon_1024.png --out build/AppIcon.iconset/icon_${s}x${s}.png >/dev/null
  d=$((s*2)); sips -z $d $d build/icon_1024.png --out build/AppIcon.iconset/icon_${s}x${s}@2x.png >/dev/null
done
iconutil -c icns build/AppIcon.iconset -o "$APP/Contents/Resources/AppIcon.icns"

cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
 <key>CFBundleName</key><string>Chronosvisor</string>
 <key>CFBundleDisplayName</key><string>Chronosvisor</string>
 <key>CFBundleExecutable</key><string>Chronosvisor</string>
 <key>CFBundleIdentifier</key><string>es.jack.imperia</string>
 <key>CFBundleIconFile</key><string>AppIcon</string>
 <key>CFBundlePackageType</key><string>APPL</string>
 <key>CFBundleShortVersionString</key><string>8.4.1</string>
 <key>CFBundleVersion</key><string>15</string>
 <key>CFBundleDevelopmentRegion</key><string>es</string>
 <key>LSMinimumSystemVersion</key><string>13.0</string>
 <key>LSApplicationCategoryType</key><string>public.app-category.strategy-games</string>
 <key>NSHighResolutionCapable</key><true/>
 <key>NSLocalNetworkUsageDescription</key><string>Chronosvisor usa la red local para las partidas multijugador en LAN.</string>
 <key>NSBonjourServices</key><array><string>_imperia._tcp</string></array>
 <key>NSHumanReadableCopyright</key><string>Chronosvisor: La guerra de las eras · estrategia en tiempo real</string>
</dict></plist>
PLIST

echo "› Firmando (ad-hoc)"
codesign --force --deep --sign - "$APP"

echo "› Creando DMG"
mkdir -p build/dmg
cp -R "$APP" build/dmg/
ln -s /Applications build/dmg/Aplicaciones
hdiutil create -volname "Chronosvisor" -srcfolder build/dmg -ov -format UDZO build/Chronosvisor.dmg >/dev/null
rm -rf build/dmg build/imperia-* build/AppIcon.iconset
ls -lh build/Chronosvisor.dmg
lipo -archs "$APP/Contents/MacOS/Chronosvisor"
