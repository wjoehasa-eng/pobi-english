# 포비 잉글리시 — 시트 백엔드 설치

`Code.gs`는 앱의 학습 기록을 **내 비공개 스프레드시트**에 쌓는 Google Apps Script입니다.
앱은 이 웹앱 주소(`…/exec`)로만 기록을 주고받고, 주소는 코드가 아니라 폰 설정에 저장됩니다.

## 1. 스프레드시트 만들기

1. 구글 드라이브에서 새 스프레드시트를 만듭니다. 이름 예: `[비공개] 포비 잉글리시 기록`
2. 주소창의 `https://docs.google.com/spreadsheets/d/<여기가 ID>/edit` 에서 **ID**를 복사합니다.

## 2. 스크립트 붙여넣기

1. 그 스프레드시트에서 **확장 프로그램 → Apps Script**.
2. 기본 `Code.gs` 내용을 지우고 이 폴더의 `Code.gs` 전체를 붙여넣습니다.
3. 맨 위 `var SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';` 에 복사한 ID를 넣습니다.
4. 저장(Ctrl+S). 필요하면 `setup` 함수를 한 번 실행해 시트 4개를 미리 만들어도 됩니다.

## 3. 웹 앱으로 배포

1. 오른쪽 위 **배포 → 새 배포**.
2. 유형 **웹 앱**.
   - 설명: `포비 잉글리시`
   - 다음 사용자로 실행: **나**
   - 액세스 권한: **모든 사용자**
3. **배포** → 권한 승인 → 나오는 **웹 앱 URL**(`https://script.google.com/macros/s/…/exec`) 복사.
4. 코드를 고칠 때마다 **배포 관리 → 편집 → 새 버전**으로 다시 배포해야 반영됩니다.

## 4. 앱과 연결

- 앱 → **설정 → 구글 시트 자동 동기화**에 URL을 붙여넣고 **[연결]**.
- 또는 `…/exec` 주소를 base64url로 감싼 `#s=` 링크를 만들어 두면 새 기기에서 자동 연결됩니다.
  (앱 설정의 `🔗 이 페이지 링크 복사`가 이 링크를 만들어 줍니다.)

## 5. 시트 구성

| 시트 | 열 | 설명 |
| --- | --- | --- |
| `State` | key, value, updatedAt | `state`(전체 JSON), `customQuests`(AI 맞춤 문장 배열) |
| `Attempts` | id, ts, day, questId, stage, pattern, mode, correct, score, answer, hint | 문항별 시도 로그, id 중복 방지 |
| `Stats` | 구분, 이름, 시도, 정답, 정답률, 비고 | 저장할 때마다 전체/단계/패턴 요약 재계산 |
| `Backup` | 시각, JSON, 문장수, 커스텀수 | 하루 1회 백업, 최근 15개 유지 |

## 6. 동작 방식

- `GET ?action=ping` → 연결 확인
- `GET ?action=load` → `{ok, state, customQuests, updatedAt, stats}` (JSONP `callback` 지원)
- `POST {action:"save", state, customQuests}` → 저장 + 시도 로그 append + 통계 재계산 + 백업
- 안전장치
  - 빈 상태(가중치 0)가 기존 기록을 덮어쓰려 하면 거부 (`force:true` 예외).
  - `customQuests`가 비어 오면 기존 목록을 유지.

## 7. AI 맞춤 문장 공급

`State` 시트의 `customQuests` 셀에 아래 형식의 JSON 배열을 넣으면 앱이 자동으로 받아 갑니다.

```json
[
  {
    "id": "cx-01", "stage": 2, "emoji": "🛒", "title": "과자 코너 위기",
    "ko": "오늘은 안 돼. 집에 있어.",
    "en": ["Not today — we have some at home.", "Let's save it for next time, okay?"],
    "pattern": "dont",
    "tip": "Not today로 문을 열어 두면 아이가 덜 울어요.",
    "extra": ["buy", "here"]
  }
]
```

- `pattern`은 앱의 패턴 id(`put`, `get`, `can_could`, `dont`, `has`, `would_like` …) 중 하나.
- `en`은 2개를 권장(첫 번째가 칩 조립 기준).
- 편집기에서 `setCustomQuests([...])`를 실행해도 됩니다.

## 8. 보안

- 웹앱 주소는 비밀번호처럼 다루세요. 공개 저장소·SNS·단체 채팅방에 올리면 누구나 읽고 쓸 수 있습니다.
- 스크립트는 지정한 스프레드시트에만 접근하며, 외부로 파일을 내보내지 않습니다.
- 학습 기록에는 문장과 내가 쓴 답만 저장됩니다. 이름·연락처·위치 정보는 저장하지 마세요.
