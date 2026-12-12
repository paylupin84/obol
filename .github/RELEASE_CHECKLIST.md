# 릴리즈 올릴 때 확인할 것

## 1. `pobcalc_pack.zip` 도 같이 첨부하기

`Obol.exe` 안의 `pobcalc` 모듈은 PoB 계산 팩(정밀 계산)을 아래 주소에서 직접 받습니다.

    https://github.com/paylupin84/obol/releases/download/v0.9.8/pobcalc_pack.zip

- 팩 내용은 `v0.9.8` 에 붙은 것이 최종본이라 버전마다 바뀌지 않습니다. 그래서 앱은 `releases/latest` 가 아니라 **`v0.9.8` 주소를 고정으로** 봅니다.
- **`v0.9.8` 릴리즈와 그 첨부 파일(`Obol.exe`, `pobcalc_pack.zip`)은 지우지 마세요.** 지우면 정밀 계산을 처음 쓰는 사람에게 404 가 납니다.
- 바깥에서 `releases/latest/download/pobcalc_pack.zip` 로 받는 경우에도 404 가 나지 않도록, 새 릴리즈를 올릴 때 같은 파일을 같이 첨부합니다.

```bash
# v0.9.8 에서 한 번 받아 두고, 새 태그에 그대로 올린다
gh release download v0.9.8 -R paylupin84/obol -p pobcalc_pack.zip --clobber -D /tmp
gh release upload v0.9.17 /tmp/pobcalc_pack.zip -R paylupin84/obol
```

## 2. 다운로드 주소 확인

```bash
curl -sIL https://github.com/paylupin84/obol/releases/latest/download/Obol.exe | head -1
curl -sIL https://github.com/paylupin84/obol/releases/latest/download/pobcalc_pack.zip | head -1
curl -sIL https://github.com/paylupin84/obol/releases/download/v0.9.8/pobcalc_pack.zip | head -1
```

셋 다 `HTTP/2 200` (또는 자산 주소로 넘어가는 `302`) 이어야 합니다.

## 3. 랜딩 페이지(`docs/index.html`)에 적는 것

- `og:image`·`og:url` 은 `https://paylupin84.github.io/obol/...` 처럼 **전체 주소**로 적습니다. 상대 경로면 카톡·디스코드 공유 미리보기가 깨집니다.
- 파비콘은 `docs/icon.png` (= 앱 아이콘) 를 씁니다.
