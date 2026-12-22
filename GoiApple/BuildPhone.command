#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
temp=$(mktemp -d "${TMPDIR:-/tmp}/goi.XXXXXXXX")
trap 'rm -rf "$temp"' EXIT
mkdir -p Output
xcodebuild -project Goi.xcodeproj -scheme GoiPhone -configuration Release -destination 'generic/platform=iOS' -derivedDataPath "$temp/build" CODE_SIGNING_ALLOWED=NO build
app="$temp/build/Build/Products/Release-iphoneos/GoiPhone.app"
test -d "$app/PlugIns/GoiPhoneWidget.appex"
mkdir "$temp/Payload"
ditto "$app" "$temp/Payload/GoiPhone.app"
ditto -c -k --keepParent "$temp/Payload" "Output/Goi-iPhone-UNSIGNED.ipa"
unzip -tq Output/Goi-iPhone-UNSIGNED.ipa
echo 'Unsigned device build only. Apple provisioning and signing required before installation.'
