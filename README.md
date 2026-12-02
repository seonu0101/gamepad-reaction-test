# Gamepad Reaction Test

게임패드(컨트롤러)로 반응속도를 테스트하는 도구 두 가지.

- **바로 테스트:** https://seonu0101.github.io/gamepad-reaction-test/
- **유저스크립트 설치 (Tampermonkey 필요):** https://github.com/seonu0101/gamepad-reaction-test/raw/main/humanbenchmark-gamepad.user.js

## 1. `humanbenchmark-gamepad.user.js` — humanbenchmark용 유저스크립트

[humanbenchmark.com/tests/reactiontime](https://humanbenchmark.com/tests/reactiontime)을 컨트롤러로 진행할 수 있게 해 줍니다.

- 아무 버튼(트리거는 절반 이상 당김) = 화면 클릭
- 점수 화면에서 누르면 "Try again"
- 버튼을 누르고 있어도 한 번만 입력됨 (떼야 다음 입력)
- 초록 화면 동안 버튼 상태를 계속 확인해서, 스크립트가 더하는 지연은 1 ms 미만
- 오른쪽 아래에 연결된 컨트롤러 이름 표시

### 설치 (Chrome)
1. Tampermonkey 확장 설치
2. `chrome://extensions` → Tampermonkey 세부정보 → **사용자 스크립트 허용** 켜기
3. Tampermonkey → 새 스크립트 만들기 → 파일 내용 붙여넣고 저장
4. 사이트에서 패드 버튼을 한 번 눌러 인식시킨 뒤 시작

### 측정 정확도
가짜 패드로 초록 화면 이후 정해둔 시간에 버튼을 누르게 해서 실제 사이트에서 검증:

| 목표 | 사이트 표시 |
|---|---|
| 150 ms | 153 |
| 200 ms | 203 |
| 300 ms | 302 |
| 400 ms | 401 |

+1~3 ms는 사이트가 화면이 그려지기 전에 시작 시각을 기록하고 ms 단위로 재기 때문입니다 (마우스 클릭도 동일).
패드·모니터 자체의 지연은 측정값에 포함됩니다.

## 2. `index.html` — 독립 실행 페이지

인터넷 없이 브라우저에서 바로 여는 반응속도 테스트.
시도 횟수(3/5/10/20) 선택, 진동 피드백, 키보드·마우스 입력 옵션.
