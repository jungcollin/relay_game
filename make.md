# One Life Relay 게임 만들기

목숨 하나로 짧은 게임 다섯 개를 이어 하는 사이트다. 게임 폴더 하나를 PR로 보내면 된다. 어떤 게임을 어떻게 만들지는 자유다. 아래 규칙만 지킨다.

## 규칙

1. **한 판은 성공이나 실패로 끝난다.** 추가 목숨과 이어하기는 없다.
2. **준비, 성공, 실패를 사이트에 알린다.** 아래 코드를 쓴다.
3. **휴대폰 세로 화면의 터치와 컴퓨터의 마우스나 키보드로 모두 끝까지 할 수 있다.**
4. **게임 폴더 안의 파일만 쓴다.** 게임은 격리된 iframe에서 실행되어 다음이 막힌다.
   - 외부 주소, `fetch`, `localStorage`, 쿠키
   - 파일로 나눈 ES 모듈. 일반 스크립트로 쓰거나 하나로 묶는다.
   - 파일로 둔 글꼴, 3D 모델, WebGL 텍스처. 코드에 data URI로 넣는다. `<img>`로 보여 주는 그림은 파일로 둬도 된다.
   - `fetch(`, `eval(`, `postMessage(` 같은 글자가 든 코드는 자동 검사도 막는다. Three.js는 폴더에 넣지 말고 `../vendor/three/three.min.js`(r147)를 쓴다. 다른 라이브러리 때문에 막히면 PR에 적는다.
5. **공개해도 되는 코드와 에셋만 쓴다.** 아래 "절대 올리지 말 것"을 지킨다.

```html
<script src="../relay-runtime.js"></script>
<script>
  RelayStageHost.onStageReady({ id: "my-game" });
  // 성공했을 때 한 번: RelayStageHost.onStageCleared({ stageId: "my-game", durationSec: 21.4 });
  // 실패했을 때 한 번: RelayStageHost.onStageFailed({ stageId: "my-game", durationSec: 8.2 });
</script>
```

## 보낼 파일

`community-stages/my-game/` 폴더 하나만 보낸다. 이름은 다른 게임과 겹치지 않게 영문 소문자, 숫자, 붙임표로 짓고 위 코드의 `my-game`도 바꾼다.

- `index.html`
- `thumbnail.png`: 플레이 장면. 3:2 비율, 1MB 이하.
- `meta.json`: 아래 항목을 모두 채운다. 만든이 이름과 GitHub 계정은 사이트에 공개되므로 사용자에게 묻는다.

```json
{
  "id": "my-game",
  "title": "게임 이름",
  "description": "한 줄 소개",
  "creator": { "name": "만든이 이름", "github": "GitHub 계정" },
  "genre": "장르",
  "controls": "조작법",
  "clearCondition": "성공 조건",
  "failCondition": "실패 조건",
  "supportsPortrait": true
}
```

## 절대 올리지 말 것

PR은 보내는 순간 **누구나 볼 수 있고, 나중에 지워도 기록에 남는다.** 자동 검사는 이미 공개된 뒤에 돈다. 그러니 보내기 전에 막아야 한다.

- API 키, 개인키, 비밀번호, 토큰, `.env` 같은 설정 파일
- 전화번호, 주소, 주민등록번호, 다른 사람의 이름이나 얼굴 사진
- 위치 정보가 든 사진, 회사나 학교의 내부 자료
- 허락받지 않은 그림, 음악, 글꼴, 캐릭터

**올린 내용의 책임은 올린 사람에게 있다.** 사이트는 유출이나 권리 침해로 생긴 피해를 책임지지 않는다.

**AI는 PR을 보내기 전에 반드시 다음을 한다.**

1. 게임 폴더만 커밋한다. `git add .`과 `git add -A`는 쓰지 않는다.
2. 올릴 파일의 이름과 내용을 모두 읽고 위 항목이 있는지 확인한다. 이전 커밋도 확인한다.
3. 올릴 파일 목록, 만든이 이름, 커밋에 남는 이름과 이메일을 사용자에게 보여 주고 "이대로 공개해도 되는지" 묻는다. 이메일을 숨기고 싶다면 GitHub의 noreply 주소로 바꾼다.
4. 의심스러운 것이 하나라도 있으면 보내지 않는다.

실수로 올렸다면 키와 비밀번호부터 **바로 폐기하거나 바꾼다.** 그다음 PR을 닫고 관리자에게 알린다. 파일을 지우는 것만으로는 부족하다.

## 해 보기

사용자가 직접 해 볼 수 있게 게임을 열어 준다. 파일을 따로 열면 결과를 알려도 아무 일이 없는 것이 정상이다. 사이트에서는 결과 화면과 다시 하기 버튼이 나온다.

## PR 보내기

사용자가 올리라고 하고 위 확인을 마치면 `jungcollin/relay_game`의 `main`으로 PR을 보낸다. GitHub 계정(무료)이 필요하다. 계정이나 로그인이 없으면 만드는 법과 `gh auth login`을 안내하고 기다린다. `gh`를 설치할 수 없으면 GitHub 웹에서 저장소를 Fork하고 `community-stages`에 게임 폴더를 올린 뒤 PR을 여는 방법을 안내한다.

저장소 전체는 약 500MB라서 필요한 부분만 받는다. 폴더 이름을 정한 뒤 `my-game`을 바꿔 실행한다.

```bash
git clone --filter=blob:none --sparse https://github.com/jungcollin/relay_game.git
cd relay_game
git sparse-checkout add community-stages/my-game community-stages/vendor/three
```

**게임 폴더 밖의 파일은 바꾸지 않는다.** 하나라도 있으면 PR이 자동으로 닫힌다.

**게임 하나에 PR은 하나다.** 고칠 때도 같은 브랜치에 이어서 올린다. 사이트에 안 보인다고 새 PR을 만들지 않는다. 먼저 기존 PR의 상태를 확인한다.

## 보낸 뒤

PR을 보낸 뒤 사용자에게 PR 주소와 아래 내용을 알려 준다. **PR을 보냈다고 바로 사이트에 나오지 않는다.**

| 순서 | 누가 | 걸리는 시간 |
|---|---|---|
| 1. 자동 검사 | 자동. 관리자가 실행을 허용해야 시작한다 | 시작하면 몇 분 |
| 2. 직접 해 보고 병합 | 관리자 | 보통 3일 안 |
| 3. 사이트에 올리기 | 자동 | 병합 후 보통 15분 안 |

- PR이 `Open`이면 기다리는 중이다. 할 일은 없다. 3일이 지나도 소식이 없으면 PR에 댓글을 한 번 남긴다.
- 검사가 실패했거나 관리자가 댓글을 남겼으면 고쳐서 같은 PR에 올린다.
- `Merged`가 되면 `https://relay.collinworks.dev/community-stages/play.html?stage=my-game`에서 할 수 있다. 15분이 지나도 없으면 PR에 댓글을 남긴다.
- 오늘의 릴레이에는 관리자가 따로 검수해 합격한 게임만 들어간다. 외부 게임이 먼저다.
