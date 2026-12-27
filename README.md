# One Life Relay

목숨 하나로 오늘의 다섯 게임을 이어 달리는 무료 웹게임입니다. 매일 모두에게 같은 코스가 주어지고, 한 번 실패하면 처음부터 다시 시작합니다.

**[지금 해 보기](https://relay.collinworks.dev)** · [게임 만들기](https://relay.collinworks.dev/make.html)

![오늘의 다섯 게임이 나란히 보이는 홈 화면](./docs/home.webp)

## 게임 만들기

쓰시는 AI 코딩 도구에 이 문장을 붙여 넣으세요. 어떤 게임을 만들지는 자유입니다.

```text
https://relay.collinworks.dev/make.md 를 읽고 나와 함께 게임을 만들어 줘.
```

직접 만드셔도 됩니다. 지켜야 할 규칙과 보내는 방법은 [make.md](./make.md)에 있습니다. 검수에 합격한 게임은 운영자가 만든 게임보다 먼저 오늘의 릴레이에 들어갑니다.

**PR은 보내는 순간 공개됩니다.** 키, 비밀번호, 개인정보, 허락받지 않은 그림과 음악은 올리지 마세요.

## 내 컴퓨터에서 실행하기

Node.js 22 이상과 Python 3이 필요합니다. 사이트는 빌드 없이 열립니다.

```bash
npm ci
npm start        # http://127.0.0.1:4173
npm test
```

## 구조

| 위치 | 내용 |
|---|---|
| `index.html`, `game.js`, `styles.css` | 홈과 릴레이 진행 |
| `app/` | 화면 부품(`ui`), 편성과 진행 규칙(`domain`), 저장과 통신(`infrastructure`) |
| `community-stages/<게임>/` | 게임 하나에 폴더 하나 |
| `community-stages/sdk/`, `vendor/` | 게임이 함께 쓰는 코드와 Three.js |
| `content/` | 게임 목록, 릴레이 편성, 분류 |
| `assets/media/` | 홈과 목록에 쓰는 게임 그림과 영상 |
| `relay-tools/` | 검사와 배포 도구, 테스트 |

좋아요와 댓글을 저장하는 서버는 이 저장소에 없습니다.

## 문서

- [제품](./docs/PRODUCT.md): 무엇을 왜 만드는지, 릴레이를 어떻게 편성하는지
- [디자인](./docs/DESIGN.md): 화면과 문구의 기준
- [보안](./docs/SECURITY.md): 게임을 격리하는 방법, PR 검토, 취약점 신고

## 라이선스

코드는 [MIT License](./LICENSE)입니다. 폴더에 별도 라이선스 파일이 있으면 그쪽을 따릅니다.
