import { defineCollection, reference, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { KIND_IDS } from './lib/kinds';

// 시리즈(연재). 색은 카드의 색인 탭과 범례에 쓰인다. 작은 글자에 쓰이므로 종이 위 대비 4.5:1 이상인 색만.
const series = defineCollection({
  loader: file('./src/content/series.json'),
  schema: z.object({
    name: z.string(),
    topic: z.string().optional(),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    description: z.string().optional(),
    order: z.number().int(),
    sample: z.boolean().default(false),
  }),
});

// 작품 기록. 평론의 대상 하나가 항목 하나다. 같은 작품을 다시 본 글은 모두 이 항목을 가리킨다.
// 확인한 정보만 적는다. 모르는 항목은 비워 두면 화면에 나오지 않는다.
const works = defineCollection({
  loader: file('./src/content/works.json'),
  schema: z.object({
    id: z.string().optional(), // 파일 로더가 넘겨주는 값. 아래 strict()가 오타를 잡으려면 여기 있어야 한다
    kind: z.enum(KIND_IDS).exclude(['essay']),
    title: z.string(),
    original: z.string().optional(),   // 원제
    creator: z.string(),               // 감독 · 채널 · 저자 · 연주자
    form: z.string().optional(),       // 음반, 실황, 다큐멘터리 등
    year: z.number().int().optional(),
    length: z.string().optional(),     // "132분", "320쪽"
    publisher: z.string().optional(),  // 배급 · 출판사 · 음반사
    translator: z.string().optional(),
    venue: z.string().optional(),      // 실황 공연장
    performed: z.string().optional(),  // 실황 날짜
    program: z.array(z.string()).optional(), // 실황 곡목. 작곡가마다 한 줄
    url: z.string().url().optional(),
    youtube: z.string().regex(/^[\w-]{11}$/).optional(), // 유튜브 영상 id. 글 맨 위에 플레이어가 나온다
    poster: z.string().startsWith('/works/').optional(), // public/ 아래 2:3 포스터, 또는 정사각형 사진(posterAlt와 함께)
    posterAlt: z.string().optional(),                    // 포스터가 아니라 사진일 때의 설명
    posterCredit: z.string().optional(),                 // 이미지 아래에 적는 출처
    rights: z.string().optional(),                       // 포스터·스틸의 권리자
    // 영어 화면에서 바꿔 쓸 값. 영어 번역이 있는 평론이면 꼭 채운다.
    en: z.object({
      title: z.string(), creator: z.string(), original: z.string().optional(), form: z.string().optional(), length: z.string().optional(),
      publisher: z.string().optional(), translator: z.string().optional(), venue: z.string().optional(), performed: z.string().optional(),
      program: z.array(z.string()).optional(), posterAlt: z.string().optional(), posterCredit: z.string().optional(),
    }).strict().optional(),
    // 영화만. 모두 10점 만점. 검색으로 확인된 것만 적고, 이 세 가지 말고는 붙이지 않는다.
    ratings: z.object({
      imdb: z.object({ score: z.number().min(0).max(10), rank: z.number().int().min(1).max(250).optional(), asOf: z.string() }).optional(),
      leeDongjin: z.number().min(0).max(10).optional(),
      parkPyeongsik: z.number().min(0).max(10).optional(),
    }).strict().optional(),
  }).strict(),
});

// 글. 주소는 파일 이름(/notes/[파일 이름]/)이고, 시리즈를 바꿔도 주소는 그대로다.
// 회차(몇 편)는 같은 시리즈 안의 날짜 순서로 자동 계산한다(src/lib/notes.ts).
const notes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),               // 처음 쓴 날. 순서와 번호가 여기서 나온다
    revised: z.coerce.date().optional(), // 옛 글을 다시 다듬어 올린 날
    kind: z.enum(KIND_IDS).default('essay'),
    work: reference('works').optional(), // 평론이면 작품 기록의 id
    therefore: z.string().optional(),    // '그러므로'로 시작하는 판결 한 줄. 목록과 3D 카드에 나온다
    revisit: z.boolean().default(false), // 같은 작품을 다시 보고 쓴 글
    spoiler: z.boolean().default(false),
    stars: z.number().min(0).max(3).multipleOf(0.5).optional(), // THEREFORE 별점(별 셋 만점, 반 개까지, 모든 매체 공통). 글 끝에 ∴ 모양으로 나온다. 0은 '별 없음'
    series: reference('series').optional(),
    format: z.enum(['essay', 'memo']).default('essay'),
    summary: z.string().optional(),
    draft: z.boolean().default(false),
    sample: z.boolean().default(false),
    // 세 사이트 통합 화면용(docs/FAMILY.md). 위치는 도시·지역 단위로만.
    place: z.object({ name: z.string(), lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
    related: z.array(z.string().url()).default([]),
  }).strict(),
});

// 영어 번역. 파일 이름이 한국어 글과 같아야 한다. 날짜·매체·별·작품은 한국어 글에서 가져온다(docs/STYLE.md 9절).
const notesEn = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/notes-en' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    therefore: z.string().startsWith('Therefore').optional(),
    draft: z.boolean().default(false),
  }).strict(),
});

export const collections = { series, works, notes, notesEn };
