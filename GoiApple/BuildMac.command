#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
temp=$(mktemp -d "${TMPDIR:-/tmp}/goi.XXXXXXXX")
trap 'rm -rf "$temp"' EXIT
mkdir -p "$temp/volume" Output
xcodebuild -project Goi.xcodeproj -scheme GoiMac -configuration Release -destination 'generic/platform=macOS' -derivedDataPath "$temp/build" ARCHS="arm64 x86_64" ONLY_ACTIVE_ARCH=NO CODE_SIGNING_ALLOWED=NO build
app="$temp/volume/GoiMac.app"
ditto "$temp/build/Build/Products/Release/GoiMac.app" "$app"
ext="$app/Contents/PlugIns/GoiMacWidget.appex"
test -d "$ext"
for item in "$ext" "$app"; do
  codesign --force --sign - --entitlements Shared/Mac.entitlements --timestamp=none "$item"
  codesign --verify --strict --verbose "$item"
done
lipo "$app/Contents/MacOS/GoiMac" -archs
lipo "$app/Contents/MacOS/GoiMac" -verify_arch arm64 x86_64
ln -s /Applications "$temp/volume/Applications"
hdiutil create -volname 'Goi Calendar' -srcfolder "$temp/volume" -format UDZO -ov 'Output/Goi-Mac-test.dmg'
hdiutil verify 'Output/Goi-Mac-test.dmg'
echo "Mac test image: $PWD/Output/Goi-Mac-test.dmg"
