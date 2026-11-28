# CHAR-POP

SillyTavern 확장입니다.

원본 저장소: https://github.com/foreverharibo-boop/CHAR-POP

## 1.0.1 — 터치·마우스 함께 사용

터치 지원 기기에서도 마우스로 캐릭터 목록을 열고 캐릭터를 선택할 수 있습니다. 터치 탭의 중복 실행을 방지하며 스크롤 동작은 유지합니다.

### 입력 회귀 테스트

```sh
npm install --no-save playwright jquery
npx playwright install chromium
node --test tests/input.test.cjs
```

기존 Chromium 또는 jQuery를 사용하려면 `CHROMIUM_PATH`, `JQUERY_PATH` 환경 변수로 경로를 지정할 수 있습니다.

## 라이센스 · 원작자 표시와 공개 포크 부탁

이 프로젝트의 자체 코드와 문서는 [GNU AGPLv3 (AGPL-3.0-only)](LICENSE)에 따라 제공합니다.

1. 원본 또는 수정본을 재배포할 때에는 저작권·출처 고지에 원작자 담은 (foreverharibo-boop), 원본 코드·프로젝트 이름 `CHAR-POP`, [원본 GitHub 저장소](https://github.com/foreverharibo-boop/CHAR-POP)를 유지해 주세요. 기존 고지와 라이센스는 보존해야 하며, 자세한 출처 정보는 [NOTICE](NOTICE)에 있습니다. 이름 변경은 가능하고, 수정 사실과 관련 날짜는 AGPL에 따라 표시합니다.
2. 수정한 버전은 가능하면 원본과 연결된 GitHub 공개 포크로 올리고, 완성된 소스를 공개 상태로 유지해 주시기를 간절히 부탁드립니다. 이는 강제 의무나 추가 이용 조건이 아닙니다. 개인 수정본의 공개나 모든 개발 기록의 업로드를 요구하지 않으며, AGPL 자체의 소스 제공 의무는 그대로 적용됩니다.

외부 라이브러리·글꼴 등은 각각의 원래 라이센스를 따릅니다. 과거에 적법하게 부여된 이용허락은 소급하여 취소되지 않습니다. 구체적인 권리·의무는 [LICENSE](LICENSE)를 확인해 주세요.

