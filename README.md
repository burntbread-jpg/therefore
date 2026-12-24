# THEREFORE · 그러므로

> 인생은 초등학교에서 배운 것의 복습이란다

영화와 영상, 책과 음악에 대한 평론과 그 밖의 생각을 모아 두는 글 아카이브.

ELSEWHERE(다른 곳)와 HERE(여기)에 이은 세 번째 사이트다. 세 이름은 모두 HERE를 품는다.

```
elsewHERE · HERE · tHEREfore
```

| 사이트 | 다루는 것 | 저장소 |
|---|---|---|
| ELSEWHERE | 해외 여행기 | burntbread-jpg/elsewhere (공개) |
| HERE | 국내 장소 지도 | burntbread-jpg/here (비공개) |
| THEREFORE | 평론 · 생각 | burntbread-jpg/therefore (공개) |

## 실행

```bash
pnpm install
pnpm dev       # http://127.0.0.1:4321
pnpm build     # dist/ 에 정적 사이트
pnpm check     # 타입 검사
```

배포 주소: https://therefore-seven.vercel.app (Vercel, `main`에 올리면 자동 배포). 주소를 바꾸면 `astro.config.mjs`의 `site`나 환경 변수 `SITE_URL`을 고친다.

## 글 쓰는 법

`src/content/notes/`에 `.mdx` 파일 하나가 글 한 편이다. 파일 이름이 주소가 된다(`/notes/파일-이름/`).

```mdx
---
title: "글 제목"
date: 2026-11-20
kind: book              # film(영화) video(영상) book(책) music(음악) essay(생각)
work: example-book      # src/content/works.json 의 id. 작품 없이 쓴 글이면 지운다
therefore: "그러므로 …"  # 판결 한 줄. 목록과 3D 카드에 나온다
# revisit: true         # 같은 작품을 다시 보고 쓴 글
# spoiler: true         # 본문 앞에 안내를 붙인다
series: education       # src/content/series.json 의 id. 연재 밖 글이면 이 줄을 지운다
format: essay           # essay(긴 글) 또는 memo(메모)
summary: "목록과 글 머리에 나오는 한두 줄 소개"
# draft: true           # 초안이면 사이트에 나오지 않는다
# place: { name: "교토", lat: 35.01, lng: 135.77 }   # 통합 화면용, 도시·지역 단위
# related: ["https://elsewhere-travel-archive.vercel.app/journal/..."]
---

본문
```

- 평론이면 `src/content/works.json`에 작품을 먼저 적는다. 같은 작품을 다시 다룬 글은 같은 id를 가리키면 `/works/[id]/`에 모인다. 작품이 없거나 글과 작품의 `kind`가 다르면 빌드가 멈춘다.

  ```json
  { "id": "example-book", "kind": "book", "title": "제목", "creator": "저자", "year": 2001, "length": "320쪽" }
  ```

  필수는 `id`, `kind`, `title`, `creator`. 선택은 `original`(원제) `form`(음반·실황 등) `year` `length` `publisher` `translator` `venue` `performed` `url`.
- 평론은 글 머리말의 `stars`(0~3)로 글쓴이의 별점을 단다. 글 끝에 ∴ 모양으로 나온다.
- 영화는 작품에 `poster`(`public/works/<id>/`의 2:3 이미지), `rights`, `ratings`(`imdb`의 `score`·`rank`·`asOf`, `leeDongjin`, `parkPyeongsik`)를 더할 수 있다. 이 평점은 10점 만점. `poster`가 있으면 포스터형 머리로 바뀐다. 본문 사이 장면은 `<Still />`로 넣는다(예: `million-dollar-baby.mdx`).
- 작품이 하나도 없는 동안 빌드 기록에 `The collection "works" does not exist or is empty`가 나오는 것은 정상이다.
- 회차(몇 편)와 글 번호는 날짜 순서로 자동으로 붙는다.
- 연재는 `src/content/series.json`에서 추가·수정한다. 색은 종이 위 대비 4.5:1 이상인 짙은 색만 쓴다.
- 머리말에 `sample: true`를 넣은 글은 예시로 취급해, 실제 글이 하나라도 있으면 사이트에 나오지 않는다(레이아웃 시험용). 처음 넣었던 예시 30편은 2026-11-19에 지웠다.

## 구조

| 경로 | 내용 |
|---|---|
| `/` | 원고지 부제(2D) + 쌓이는 생각(3D, `src/scripts/spiral.js`). 보기 셋: 시간의 나선(기본) · 카드 목록함 · 나선 은하 |
| `/notes/[slug]/` | 글. 같은 연재의 이전·다음 편 |
| `/film/` `/video/` `/books/` `/music/` `/essays/` | 매체별 목록(`src/lib/kinds.ts`) |
| `/works/`, `/works/[id]/` | 작품 목록, 작품 정보와 그 작품에 대한 글 |
| `/series/`, `/series/[id]/` | 연재 목록, 연재 목차 |
| `/archive/` | 달별 전체 글 |
| `/about/` | 소개 |
| `/rss.xml`, `/feed.json` | 구독, 세 사이트 통합 화면용 목록(docs/FAMILY.md) |

## 현재 상태

운영 중. 「육각형론」(연재 `education`)은 내렸고 나중에 다시 올린다. 결정 사항과 남은 질문은 [docs/HANDOFF.md](docs/HANDOFF.md), 시안과 평가는 `drafts/`, `docs/REVIEW-2026-11-19.md`.
