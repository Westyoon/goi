# 古李 일력 배포 전 안내

2026년 12월 22일 기준 · Apple 시험판 0.1.0 · Windows 0.2.6 · Android 0.2.4

**친구에게 지금 바로 공유할 때는 [웹 일력](https://westyoon.github.io/goi/) 링크가 가장 간단합니다.** [기보 없는 일력](https://westyoon.github.io/goi/?mode=card)도 있습니다. [apple-build 브랜치](https://github.com/Westyoon/goi/tree/apple-build/GoiApple)는 Xcode 소스이고, [Actions](https://github.com/Westyoon/goi/actions)에서 성공한 빌드를 열면 아래 두 시험 파일을 받을 수 있습니다. GitHub 로그인과 다운로드 후 ZIP 압축 해제가 필요할 수 있습니다. 자동 빌드 산출물은 14일 동안 보관합니다.

### 내려받은 파일 사용법

- **Mac · Goi-Mac-test.dmg** — 디스크 이미지를 열고 GoiMac을 Applications 폴더에 끌어다 놓습니다. 앱을 한 번 실행한 뒤 바탕화면의 위젯 편집에서 古李를 찾습니다. Apple Silicon과 Intel을 위한 시험 빌드입니다. 임시 서명만 적용되므로 Gatekeeper가 실행을 차단하거나 위젯이 등록되지 않을 수 있습니다. 그때는 아래 Xcode에서 본인 팀으로 서명해 실행합니다. 일반 공개 배포에는 개발자 서명과 공증이 필요합니다.
- **iPhone · Goi-iPhone-UNSIGNED.ipa** — 기기용 컴파일 결과를 담은 미서명 패키지입니다. 이 파일을 iPhone에 보내서 열어도 설치되지 않습니다. 개인 기기에서 시험하려면 아래 절차로 소스에서 앱과 확장 모두에 서명합니다. 다른 사람에게 배포할 때는 TestFlight가 편리합니다.
- **다시 빌드하기** — 프로젝트 폴더에서 Mac은 `bash BuildMac.command`, iPhone은 `bash BuildPhone.command`를 실행합니다. 결과는 Output 폴더에 저장됩니다. 이 스크립트는 개발자 계정의 인증서나 키를 사용하지 않습니다.

## 1. Mac에서 Apple 초안 실행하기

1. 소스 ZIP 압축을 풀고 GoiApple 폴더를 찾습니다. Mac에 정식 Xcode 16 이상을 설치합니다. 처음 실행해 초기 설정과 iOS 시뮬레이터 설치를 마칩니다.
2. 터미널에서 압축을 푼 GoiApple 폴더로 이동해 `bash CheckBuild.command`를 실행하면 두 앱과 위젯이 서명 없이 빌드되는지 점검합니다. 코드를 외부에 올리거나 설치하지 않습니다. 이 단계는 선택 사항입니다.
3. `Goi.xcodeproj`를 엽니다. Mac은 **GoiMac → My Mac**, iPhone은 **GoiPhone → iPhone 시뮬레이터**를 선택한 뒤 ⌘R을 누릅니다. 이 프로젝트의 최소 지원 버전은 macOS 14와 iOS 17입니다.
4. 실제 기기에 설치하려면 Xcode 설정의 Accounts에서 Apple 계정을 추가합니다. 프로젝트의 각 앱과 해당 Widget 타깃에서 Signing & Capabilities의 Team을 같은 계정으로 선택하고 자동 서명을 켭니다. iPhone이 요청하면 컴퓨터 신뢰와 개발자 모드를 확인합니다.
5. 식별자가 이미 사용 중이면 프로젝트 수준의 Build Settings에서 `GOI_BASE_ID`를 본인 고유 값으로 바꿉니다. 앱과 확장에 붙는 `.mac`, `.ios`, `.widget`은 유지합니다. 첫 공개 후 식별자를 변경하면 이전 설치의 업데이트가 끊길 수 있습니다.
6. 앱을 한 번 실행한 뒤 iPhone 홈 화면을 길게 눌러 위젯을 추가하거나 Mac 바탕화면의 ‘위젯 편집’에서 **古李**를 찾습니다. Mac에서는 로컬 Mac 위젯을 선택합니다.

## 2. 동작과 검사 항목

- 앱은 한국 시간 기준으로 오늘을 엽니다. 날짜 선택이나 좌우 화살표로 이동합니다. 월력과 기보는 기존 웹페이지에서 열립니다. 기본 화면은 한국어이며 중국어 원문을 함께 표시합니다.
- 위젯은 소형·중형·대형으로 구성했습니다. 위젯 본문을 누르면 해당 날짜와 순번의 웹 일력이 열립니다. 여러 기록이 있는 날은 순번 버튼으로 넘깁니다. 같은 기기의 같은 종류 위젯은 선택한 순번을 공유합니다. Apple 위젯은 자동 순환하지 않습니다.
- 일자별 일정을 미리 생성하며 실제 갱신 시각은 운영체제가 조정합니다. 앱과 위젯은 별도로 공개 events.json을 읽으므로 갱신 직후에는 표시가 다를 수 있습니다. 네트워크가 끊기면 캐시나 내장 기록 92건을 사용합니다.
- 2027년 1월 26일은 원문과 번역, 4월 27일은 세 기록과 10번기 4국, 11월 24일은 같은 날짜의 서로 다른 화자, 12월 22일은 두 줄 번역을 확인합니다. 기록이 없는 날은 날짜만 보입니다.
- 위젯에서 여러 기록을 시험하려면 별도 테스트용 시뮬레이터나 개발 빌드로 확인합니다. 위젯 미리보기는 1월 26일 예시입니다. 기기 시간이나 보안 설정을 바꾸지 않아도 앱의 날짜 선택기로 다른 날을 볼 수 있습니다.
- 실기기에서는 작은 화면의 긴 문장, 글꼴 누락, 고대비·색조 모드, 한국 자정 전환, 오프라인 시작, 웹 연결과 페이지 순서를 점검합니다. 빌드 성공만으로 실제 기기에서 실행과 위젯 표시가 보장되지는 않습니다. 실제 기기에서의 검증은 별도로 필요합니다.

## 3. 다른 사람에게 배포하기

| 대상 | 배포 전 확인 |
| --- | --- |
| iPhone | 무료 Personal Team은 개인 기기 시험용이고 서명 유효기간이 짧습니다. 타인에게는 Apple Developer Program 가입 후 Xcode의 Product → Archive → Distribute App으로 업로드하고 TestFlight 또는 App Store를 이용합니다. 외부 테스트에는 베타 심사가 필요할 수 있습니다. |
| Mac | Mac App Store 심사를 거치거나, 외부 배포라면 Developer ID Application으로 앱과 포함된 확장을 서명하고 Hardened Runtime 및 공증을 확인합니다. 공증 결과를 첨부한 뒤 다른 Mac에서 내려받아 실행해 봅니다. 서명 없는 검사 빌드를 그대로 공유하지 마세요. |
| Windows | 현재 ZIP은 자체 서명 시험판입니다. ‘알 수 없는 게시자’ 경고가 남을 수 있습니다. 인증서를 임의로 신뢰하도록 요구하지 마세요. 자동 시작은 기본으로 켜지며 우클릭으로 해제할 수 있습니다. Microsoft Store 등록·심사 완료 여부는 별도로 확인합니다. |
| 갤럭시 | 현재 APK는 테스트 키로 서명한 직접 설치용입니다. 업데이트는 동일한 패키지명과 서명 키, 더 높은 버전 코드가 필요합니다. 정식 배포 전에 별도 릴리스 키 관리와 기존 사용자 이전 방법을 정합니다. Play 배포 시 최신 대상 API와 AAB 제출 요건을 확인합니다. |
| 웹 | GitHub Pages의 공개 파일과 커밋 기록에 개인정보·서명 키·비밀번호가 없는지 확인합니다. 새 버전의 한글판과 중문판에서 월력·일력·기보를 확인합니다. |

## 4. 공개 직전 확인 목록

- [ ] 앱 이름, 소개, 스크린샷에 비공식 팬 아카이브임을 명시합니다. 두 기사나 대회 주최 측이 만든 공식 앱으로 오해할 표현은 피합니다.
- [ ] 서적·인터뷰 번역, 웨이보, 기보 데이터와 이미지의 사용 및 재배포 조건을 확인합니다. 출처 표기만으로 허락이 생기지는 않습니다. 허락이 불분명한 자료는 공개 전에 제외하거나 허락을 받습니다.
- [ ] 동봉 글꼴의 라이선스와 저작권 고지를 유지합니다. 새 기록을 넣으면 서브셋 글꼴에 새 글자가 포함되는지 확인합니다.
- [ ] 앱이 GitHub Pages로 보내는 요청과 로컬 저장 항목을 개인정보 처리방침에 설명합니다. 지원 URL과 문의처를 준비합니다. Apple의 개인정보 표시와 위젯의 PrivacyInfo.xcprivacy가 최종 코드 및 실제 데이터 처리와 일치하는지 점검합니다.
- [ ] 개인 키, 인증서 내보내기 파일, 프로비저닝 프로파일, 계정 정보, 신분증은 저장소와 배포 ZIP에서 제외합니다. 배포용 키는 안전한 별도 위치에 백업합니다.
- [ ] 앱과 위젯의 버전 및 빌드 번호를 함께 올립니다. 웹 데이터 변경 후 오프라인용 Resources/events.json도 갱신해 다음 버전에 포함합니다. 공개 전 새 설치와 기존 버전 업데이트를 모두 시험합니다.

## 공식 안내

[Apple 개발자 멤버십](https://developer.apple.com/kr/support/compare-memberships/) · [Xcode 배포](https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases/) · [Mac 외부 배포](https://developer.apple.com/macos/distribution/) · [WidgetKit](https://developer.apple.com/documentation/widgetkit/keeping-a-widget-up-to-date) · [Apple 개인정보 API](https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitypereasons) · [Android 앱 서명](https://developer.android.com/studio/publish/app-signing?hl=ko) · [Microsoft Store](https://learn.microsoft.com/windows/apps/publish/)
