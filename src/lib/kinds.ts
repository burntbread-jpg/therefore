// 매체 다섯. 색은 카드의 색인 탭과 범례에 쓰인다(종이 위 대비 4.5:1 이상).
export const KIND_IDS = ['film', 'video', 'book', 'music', 'essay'] as const;
export type KindId = (typeof KIND_IDS)[number];
export interface Kind { id: KindId; name: string; en: string; path: string; color: string; creator: string; again: string; lede: string }
export const KINDS: Kind[] = [
  { id: 'film', name: '영화', en: 'FILM', path: '/film/', color: '#24231F', creator: '감독', again: '다시 봄', lede: '영화를 보고 쓴 글입니다.' },
  { id: 'video', name: '영상', en: 'VIDEO', path: '/video/', color: '#5B6A78', creator: '채널', again: '다시 봄', lede: '유튜브를 비롯한 영상을 보고 쓴 글입니다.' },
  { id: 'book', name: '책', en: 'BOOK', path: '/books/', color: '#86684A', creator: '저자', again: '다시 읽음', lede: '책을 읽고 쓴 글입니다.' },
  { id: 'music', name: '음악', en: 'MUSIC', path: '/music/', color: '#6B5470', creator: '연주', again: '다시 들음', lede: '음반과 실황 공연을 듣고 쓴 글입니다.' },
  { id: 'essay', name: '생각', en: 'ESSAY', path: '/essays/', color: '#4F594C', creator: '', again: '다시 씀', lede: '작품에 매이지 않고 쓴 글입니다.' },
];
export const kindOf = (id: KindId) => KINDS.find((k) => k.id === id)!;

// THEREFORE 별 셋의 뜻. 모든 매체가 같은 잣대를 쓰고 동사만 다르다.
const VERB: Partial<Record<KindId, [string, string, string]>> = { book: ['읽은', '읽고', '책'], music: ['들은', '듣고', '연주'], video: ['본', '보고', '영상'], film: ['본', '보고', '영화'] };
export const starMeaning = (id: KindId, stars: number) => {
  const [past, again, noun] = VERB[id] ?? ['본', '보고', '작품'];
  return ['별 없음', `${past} 것이 남는 ${noun}`, `다시 ${again} 싶은 ${noun}`, `오래 지나도 다시 쓰게 되는 ${noun}`][stars];
};
