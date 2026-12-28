import { getCollection, type CollectionEntry } from 'astro:content';
import { kindOf } from './kinds';

export type Note = CollectionEntry<'notes'>;
export type Series = CollectionEntry<'series'>;
export type Work = CollectionEntry<'works'>;
// no: 전체 번호, rank: 같은 매체 안의 순서, ep: 연재 회차
export type NoteView = Note & { no: number; rank: number; ep?: number; seriesEntry?: Series; workEntry?: Work };

// 예시 글은 실제 글이 하나라도 올라오면 자동으로 빠진다(ELSEWHERE와 같은 규칙).
export async function publicNotes(): Promise<NoteView[]> {
  const all = await getCollection('notes', ({ data }) => !data.draft);
  const real = all.filter((n) => !n.data.sample);
  const list = (real.length ? real : all).sort((a, b) => a.data.date.getTime() - b.data.date.getTime() || a.id.localeCompare(b.id));
  const series = new Map((await getCollection('series')).map((s) => [s.id, s]));
  const works = new Map((await getCollection('works')).map((w) => [w.id, w]));
  const counts = new Map<string, number>();
  const ranks = new Map<string, number>();
  return list.map((n, i) => {
    const sid = n.data.series?.id;
    const ep = sid ? (counts.get(sid) ?? 0) + 1 : undefined;
    if (sid) counts.set(sid, ep!);
    const rank = (ranks.get(n.data.kind) ?? 0) + 1;
    ranks.set(n.data.kind, rank);
    const wid = n.data.work?.id, workEntry = wid ? works.get(wid) : undefined;
    // 잘못 이은 글은 조용히 넘기지 않고 빌드를 멈춘다.
    if (wid && !workEntry) throw new Error(`${n.id}: works.json에 '${wid}' 작품이 없습니다`);
    if (workEntry && workEntry.data.kind !== n.data.kind) throw new Error(`${n.id}: 글의 kind(${n.data.kind})와 작품의 kind(${workEntry.data.kind})가 다릅니다`);
    return Object.assign(n, { rank, workEntry, no: i + 1, ep, seriesEntry: sid ? series.get(sid) : undefined });
  });
}

export async function publicSeries(notes: NoteView[]) {
  const used = new Set(notes.map((n) => n.data.series?.id).filter(Boolean));
  return (await getCollection('series')).filter((s) => used.has(s.id)).sort((a, b) => a.data.order - b.data.order);
}

export async function publicWorks(notes: NoteView[]) {
  const used = new Set(notes.map((n) => n.workEntry?.id).filter(Boolean));
  return (await getCollection('works')).filter((w) => used.has(w.id)).sort((a, b) => a.data.title.localeCompare(b.data.title, 'ko'));
}
export const workUrl = (w: Work) => `/works/${w.id}/`;
export const workLine = (w: Work) => [w.data.form, w.data.creator, w.data.year].filter(Boolean).join(' · ');
// 목록에서 제목 아래 한 줄: 매체 · 작품 · 연재 회차
export const byline = (n: NoteView) => [kindOf(n.data.kind).name, n.workEntry?.data.title, n.data.revisit && kindOf(n.data.kind).again, n.seriesEntry && `${n.seriesEntry.data.name} ${n.ep}편`].filter(Boolean).join(' · ');

export const pad = (n: number) => String(n).padStart(2, '0');
// 날짜는 머리말에 적은 날짜 그대로(UTC 기준) 보여 준다. 빌드하는 곳의 시간대에 따라 하루씩 밀리지 않게.
export const dateLabel = (d: Date) => `${d.getUTCFullYear()}.${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`;
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const noteUrl = (n: Note) => `/notes/${n.id}/`;
export const formatLabel = { essay: '긴 글', memo: '메모' } as const;

// 영어 번역. 한국어 글이 사이트에 있는 것만 나온다.
export type NoteEn = CollectionEntry<'notesEn'>;
export async function englishNotes(): Promise<{ note: NoteView; en: NoteEn }[]> {
  const notes = new Map((await publicNotes()).map((n) => [n.id, n]));
  return (await getCollection('notesEn', ({ data }) => !data.draft)).map((en) => {
    const note = notes.get(en.id);
    if (!note) throw new Error(`notes-en/${en.id}: 같은 이름의 한국어 글이 없습니다`);
    if (note.workEntry && !note.workEntry.data.en) throw new Error(`notes-en/${en.id}: works.json의 '${note.workEntry.id}'에 영어 정보(en)가 없습니다`);
    return { note, en };
  }).sort((a, b) => b.note.no - a.note.no);
}
export const noteEnUrl = (id: string) => `/en/notes/${id}/`;
export const dateLabelEn = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
