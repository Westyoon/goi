#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if ! xcrun --find xcodebuild >/dev/null 2>&1 || ! xcodebuild -version; then
  echo 'Xcode 설치 후 Settings → Locations에서 Command Line Tools를 선택해 주세요.'
  exit 1
fi
build="$(mktemp -d "${TMPDIR:-/tmp}/GoiCheck.XXXXXXXX")"
echo "빌드 위치 $build"
for scheme in GoiMac GoiPhone; do
  if [[ "$scheme" = GoiMac ]]; then
    target='platform=macOS'
    folder=Debug
  else
    target='generic/platform=iOS Simulator'
    folder=Debug-iphonesimulator
  fi
  xcodebuild -quiet -project Goi.xcodeproj -scheme "$scheme" -configuration Debug -destination "$target" -derivedDataPath "$build/$scheme" CODE_SIGNING_ALLOWED=NO build
  app="$build/$scheme/Build/Products/$folder/$scheme.app"
  [[ -d "$app" ]]
  find "$app" -name "${scheme}Widget.appex" -print | grep -q appex
  echo "$scheme 앱과 위젯 빌드 확인 완료"
done
echo '서명 없는 빌드 검사입니다. 기기 설치와 배포에는 Xcode에서 서명하세요.'
