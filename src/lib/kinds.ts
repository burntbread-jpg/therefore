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

// THEREFORE 별의 뜻. 별 하나도 꽤 좋은 평가다. 내어 줄 만한 시간으로 잰다: 잠깐, 하루, 평생. 모든 매체가 같은 잣대를 쓴다.
const WORDS: Partial<Record<KindId, [string, string]>> = { film: ['볼', '영화'], video: ['볼', '영상'], book: ['읽을', '책'], music: ['들을', '연주'] };
export const starMeaning = (id: KindId, stars: number) => {
  const [verb, noun] = WORDS[id] ?? ['볼', '작품'];
  return ['별 없음', `하던 일을 멈추고 ${verb} 만한 ${noun}`, `하루를 비워서라도 ${verb} 만한 ${noun}`, `평생을 두고 다시 ${verb} 만한 ${noun}`][Math.floor(stars)];
};

// 영어 화면의 말
export const KIND_EN: Record<KindId, { name: string; creator: string; again: string }> = {
  film: { name: 'Film', creator: 'Director', again: 'Seen again' }, video: { name: 'Video', creator: 'Channel', again: 'Seen again' },
  book: { name: 'Book', creator: 'Author', again: 'Read again' }, music: { name: 'Music', creator: 'Performer', again: 'Heard again' },
  essay: { name: 'Essay', creator: '', again: 'Written again' },
};
export const starMeaningEn = (stars: number) => ['No star', 'Worth stopping what you are doing', 'Worth clearing a day', 'Worth returning to all your life'][Math.floor(stars)];
