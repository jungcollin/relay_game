# One Life Relay

운영자 PR은 게임을 포함해 `docs/SECURITY.md`의 관리자 PR 절차를 따른다. 공개 승인 후 `preflight/` 작업 브랜치에서 `npm run check:pr`가 통과한 커밋으로만 PR을 연다.

게임을 만들거나 올리는 요청이면 `make.md`만 읽고 따른다. 거기 없는 것은 제한이 아니다. 아래는 사이트를 고칠 때만 적용한다.

- 화면을 고치기 전에 `docs/DESIGN.md`를, 편성을 고치기 전에 `docs/PRODUCT.md`를, 워크플로나 iframe을 고치기 전에 `docs/SECURITY.md`를 읽는다.
- 화면을 바꾸면 `npm start`를 켜고 `npm run check:site`를 실행한다. 나머지는 `npm test`로 확인한다.
- `community-stages/registry.js`와 `content/catalog.json`은 직접 고치지 않는다. `npm run sync`로 만든다.
- 관리자도 `main`에 직접 푸시하지 않는다. 작업 브랜치로 PR을 열고 `docs/SECURITY.md`의 관리자 PR 절차를 따른다.
- 실행 허용, 승인, 병합을 자동으로 하는 코드를 만들지 않는다.
