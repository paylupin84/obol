# Obol (오볼)

> **Korean (Kakao Games) and Global servers (price check).** Obol is a price-check / stash / crafting helper for Path of Exile 2. Choose the server in Settings → Game server and restart. Global (pathofexile.com) support is new and not yet verified against every English-client item text; stash, sales and My shop work with Kakao accounts only. Obol's own screens can be shown in English, Japanese or Chinese (Settings → Language); item, skill and area names appear with the game's English names. Translations are AI-made and not reviewed by native speakers.
>
> **한국어 외 안내 / Other languages:** [English · 日本語 · 中文 landing page](https://paylupin84.github.io/obol/) (language links at the top).
>
> 日本語: カカオゲームズ版 Path of Exile 2 向けの相場チェッカーです(相場検索は韓国・グローバルサーバー対応。グローバルは初版)。画面は英語・日本語・中国語でも表示できます(AI 翻訳で、ネイティブの確認は受けていません)。
>
> 中文:面向 Kakao Games(韩服)的 Path of Exile 2 价格查询工具(价格查询支持韩服和国际服,国际服为首个版本)。界面可显示为英语、日语或中文(AI 翻译,未经母语者审校)。

Path of Exile 2 **시세 · 보관함 · 제작 · 빌드 비교** 도구입니다. 카카오게임즈(한국) 서버 사용자를 기준으로 만들었고, 글로벌(pathofexile.com) 서버 시세 조회도 됩니다. 화면은 한글 외에 English·日本語·中文으로도 볼 수 있습니다(설정 → 언어).

![Obol 홈 화면](docs/home.png)

## 다운로드

**https://paylupin84.github.io/obol** 에서 버튼 하나로 받을 수 있습니다. 설치는 필요 없습니다(파이썬도 필요 없음).

직접 받기: [Obol.exe](https://github.com/paylupin84/obol/releases/latest/download/Obol.exe) · [최신 버전 페이지](https://github.com/paylupin84/obol/releases/latest)

## 모바일 버전

폰 브라우저에서 바로 쓰는 **오볼 폰**: https://paylupin84.github.io/obol/phone/ (설치 필요 없음, 한국어 화면, 홈 화면에 추가하면 앱처럼 열립니다).
- 시세: poe.ninja 화폐류 가격 1~9위와 검색(그림 포함). 시세는 만든 시각 기준이라 시간이 지나면 낡을 수 있고, 화면에 '몇 시간 전 기준'이 표시됩니다.
- 캐릭터 보기: poe.ninja 캐릭터 화면의 "Path of Building 가져오기 코드"를 복사해 붙여넣으면 장비·스킬·스탯을 한글 위주로 보여 줍니다(폰 안에서 풀며 서버로 보내지 않습니다).
- 비공식 팬 도구이며 GGG·카카오게임즈와 무관합니다. 이름·옵션·그림 목록은 poe2db.tw(CC BY-NC-SA 3.0)와 거래소 한글 문구를 씁니다. 한글 이름은 자동 수집이라 틀릴 수 있습니다.

## 할 수 있는 것

| 단축키 | 기능 |
|---|---|
| `Alt+D` | **시세 조회** — 게임에서 아이템에 마우스를 올리고 누르면 옵션 수치 근처의 비슷한 매물 가격을 보여 줍니다. 줄에 마우스를 올리면 그 매물의 옵션이 보입니다. |
| `Alt+S` / `Alt+Q` | 이름으로 시세 검색 / 마지막 결과 다시 보기 |
| `Alt+T` | 시세 조회 + 같은 검색을 거래소 사이트에서 열기 |
| `Alt+W` | 마우스 밑 아이템을 poe2db 에서 열기 |
| `Alt+M` / `Alt+N` | **보관함 현황**(내 매물의 총 가치·변동) / **판매 현황** |
| `Alt+C` | **가상 제작** — 접두·접미 모드를 가중치대로 뽑는 시뮬레이터(투구·장비·반지·주얼 등). 만든 아이템과 비슷한 매물 시세도 봅니다. |
| `Alt+B` | **빌드 연구소** — 유명한 빌드(PoB 코드, pobb.in 링크)를 가져와 내 빌드와 견주고, 옵션마다 '맞춘다 / 포기'를 고르고, 비슷한 매물 시세나 가상 제작으로 이어 갑니다. |
| `Alt+F` | **필터 커스텀** — 루트 필터에 강조·소리를 추가 |
| `F5` | 게임 안에서 채팅 명령 `/은신처` (설정에서 바꿀 수 있음, 게임 창이 맨 앞일 때만) |

0.9.17 에서 추가·고침: **설정의 시즌(리그) 드롭다운**(재시작 없이 그 시즌 시세로), 가상 제작의 **반복 실행**(성공 확률·기대 비용)·유동체·분열 목표 판정·복사한 아이템 불러오기, 지역 퀘스트 **구역 미니맵 도식**, 1.0 시즌에 poe.ninja 기준 화폐가 엑잘티드로 바뀌어 시세가 틀리던 것 바로잡음. 0.9.16 에서 추가: **단축키 직접 바꾸기**(설정 화면)와 **완전 종료**(허브 맨 위 버튼 또는 Ctrl+Alt+F11, 게임 감시기까지 종료). 0.9.15 에서 추가·고침: **모바일 버전 링크**(Obol 창 아래, 폰 브라우저에서 시세·캐릭터 보기), 작은 표시줄의 처음 위치와 저장 수정, 영어·일본어·중국어 화면에서 글자가 잘리던 곳 수정, 빌드 연구소에서 막힌 poe.ninja 캐릭터 링크 대신 PoB 코드 안내. 0.9.14 에서 추가: **PC 탭**에 임시 파일 청소·시작 프로그램 끄기/켜기·PC 점검·게임용 설정(되돌리기 가능)과 하루 한 번 익명 사용 통계(설정에서 끌 수 있음). 0.9.13 에서 추가: 글로벌 서버(pathofexile.com) 시세 조회, 업데이트 확인 버튼. 0.9.12 에서 고침: 시세 창의 '상세 검색' 버튼이 눌러도 열리지 않던 문제. 0.9.11 에서 추가: **English·日本語·中文 표시**(설정 탭에서 언어 선택, 게임 이름은 영어 원문 유지, AI 번역이라 원어민 검수 전). 0.9.10 에서 추가: 목표 빌드 장비의 **착용 가능 레벨 안내**(마을에 돌아올 때), 업데이트 후 처음 켜면 뜨는 **새로워진 점 안내**, poe2tools.net 과 대조한 퀘스트 안내 갱신. 0.9.9 에서 추가: 둥근 모양으로 새로 만든 화면(그림 띠·오브 동전 버튼), 살아 있는 홈(시세 즐겨찾기·상승/하락), **마을·지역 퀘스트 안내**, **PC 상태·메모리 정리·작은 표시줄**. 0.9.8 에서 추가: 장비·주얼을 끼웠을 때 DPS·방어 변화를 PoB 계산 엔진으로 보여 주는 **정밀 계산**(PoB 설치 불필요), 비슷한 매물로 **적정가 추천**(추천일 뿐, 등록가 기준), 죽었을 때 **원인 추정**, 게임 종료 요약.

그 밖에 스킨 4종 + 직접 만드는 스킨, 게임을 켜면 자동 실행(설정에서 끌 수 있음), 도구 안 **불편사항** 탭이 있습니다.

![스킨 고르기](docs/skins.png)

## 처음 켤 때 알아 둘 것

- 게임이 관리자 권한으로 실행되기 때문에 Obol 도 **관리자 권한 허용 창**이 뜹니다. '예' 를 눌러 주세요.
- 서명되지 않은 프로그램이라 윈도가 "알 수 없는 게시자" 경고를 보여 줄 수 있습니다. '추가 정보 → 실행' 으로 열 수 있습니다.
- 보관함·판매 현황을 쓰려면 **설정 탭에서 내 계정 이름**(예: `이름#1234`)을 한 번 입력하세요.
- 판매 기록 읽기는 이 PC의 크롬으로 내 계정에 로그인해서 **내 기록만** 읽습니다. 아이디·비밀번호는 저장하지 않습니다.
- 처음 켜면 윈도 시작 항목에 '게임 감시기'가 등록되어, POE2 를 켜면 Obol 이 자동으로 켜집니다. 설정 탭에서 끌 수 있습니다.
- 도구는 게임 화면을 읽거나 마우스를 조작하지 않고, 게임 메모리를 건드리지 않습니다. 단축키 `F5` 같은 채팅 명령은 **키 한 번에 명령 한 줄**만 보냅니다. 시세는 카카오 거래소 공개 검색과 poe.ninja 를 사용합니다.

## 불편사항 · 건의

도구 안의 **불편사항** 탭에서 보내 주세요(신규 업데이트 요청 / 작동의 문제 / 설명의 부재 / 기타). 모아서 2주마다 가능한 것부터 고칩니다. 계정 이름 같은 개인 정보는 보내지 않으며, 적지 마세요.

몇 명이 쓰는지 세기 위해 하루 한 번 익명 사용 통계(무작위 번호·도구 버전·언어만, IP 저장 안 함, 90일 뒤 삭제)를 보냅니다. 설정 탭의 '익명 사용 통계 보내기'에서 끌 수 있습니다.

## 후원

도구 오른쪽 아래의 **☕ 따뜻한 커피 한 잔**을 누르면 카카오페이 QR 이 열립니다. 후원은 자유이고, 모든 기능은 그대로 무료입니다.

## 출처와 면책

- Obol 은 비공식 팬 도구이며 Grinding Gear Games, 카카오게임즈와 관계가 없습니다.
- 제작 시뮬레이터의 접두·접미 데이터: [poe2db.tw](https://poe2db.tw) (CC BY-NC-SA 3.0)
- 화폐 시세: [poe.ninja](https://poe.ninja)
- 화면의 그림 띠 이미지: AI(Google Flow)로 제작
- 정밀 계산: [Path of Building Community (PoE2)](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2)의 계산 모듈(MIT), 한글→영어 변환: [seominugi/poe-kr-en-dictionary](https://github.com/seominugi/poe-kr-en-dictionary)(MIT)
