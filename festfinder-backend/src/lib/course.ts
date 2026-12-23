import { L, type Localized } from './i18n.ts';
import { BRANCHES } from './branches.ts';
import { BEATS } from './beats.ts';
import { LESSONS, POST_QUESTIONS } from './lessons.ts';

/*
 * The course (owner, 2026-12-23, after AlphaColorLab's): the EDM tree and the blog as five stages a new
 * raver walks in order, each with what they can do at its end, its lessons, its words and a test. A
 * lesson is a branch of the tree (its page, /edm/<branch>) or a post of the blog (its own page), so
 * nothing is written twice and every lesson is found by a search engine at one address. The order
 * follows the EDM tree (lib/lineage.ts): a branch comes after the ones it grew out of.
 *
 * GET /learn draws the way, GET /learn/<lesson> one lesson, GET /learn/quiz the question book. What a
 * person has learnt stays on their device (festfinder-web kd/web/learn/store.ts): no account, no score
 * anyone else sees.
 */

/** `name` is what a post is called on the way: its title is a headline, too long for a list. */
export interface CourseLesson { id: string; kind: 'branch' | 'post'; name?: Localized }
export interface Term { name: string; desc: Localized }
export interface Stage {
  /** Its address: /blog/hoc/<slug>. */
  slug: string;
  title: Localized;
  goals: [Localized, Localized, Localized];
  lessons: CourseLesson[];
  terms: Term[];
}

const b = (id: string): CourseLesson => ({ id, kind: 'branch' });
const p = (id: string, name: Localized): CourseLesson => ({ id, kind: 'post', name });
const t = (name: string, en: string, vi: string): Term => ({ name, desc: L(en, vi) });

export const STAGES: Stage[] = [
  {
    slug: 'goc-re', title: L('The roots', 'Gốc rễ'),
    goals: [
      L('Find the four-on-the-floor kick in any track', 'Nhận ra kick four-on-the-floor trong mọi bài'),
      L('Tell house from techno in ten seconds', 'Phân biệt house và techno trong mười giây'),
      L('Know which city each root grew in', 'Biết mỗi gốc mọc lên từ thành phố nào'),
    ],
    lessons: [p('edm', L('What is EDM?', 'EDM là gì?')), b('retro'), b('house'), b('breaks'), b('techno')],
    terms: [
      t('BPM', 'beats per minute: how fast a track runs', 'số phách mỗi phút: bài chạy nhanh cỡ nào'),
      t('Kick', 'the bass drum, the pulse you nod to', 'trống bass, mạch đập bạn gật đầu theo'),
      t('Four-on-the-floor', 'a kick on all four beats of the bar', 'kick đều ở cả bốn phách của ô nhịp'),
      t('Hi-hat', 'the thin cymbals that tick between the kicks', 'cặp chũm chọe mỏng tích tắc giữa các kick'),
      t('TR-808', 'Roland’s drum machine of 1980, with the booming kick', 'trống máy Roland năm 1980, tiếng kick ầm'),
      t('Groove', 'what makes your body move before you decide to', 'thứ khiến người bạn nhúc nhích trước khi kịp nghĩ'),
    ],
  },
  {
    slug: 'nhip-gay', title: L('Broken beats', 'Nhịp gãy'),
    goals: [
      L('Hear when a kick skips a beat', 'Nghe ra lúc kick bỏ phách'),
      L('Dance to 174 BPM at half the speed', 'Nhảy bài 174 BPM ở nửa tốc độ'),
      L('Follow one drum break from funk to drum & bass', 'Lần theo một đoạn trống từ funk tới drum & bass'),
    ],
    lessons: [b('downtempo'), b('drum-and-bass'), b('uk-garage')],
    terms: [
      t('Breakbeat', 'drums that skip instead of hitting all four beats', 'trống bỏ phách thay vì đánh đủ bốn'),
      t('Amen break', 'the drum solo by The Winstons that jungle sped up', 'đoạn solo trống của The Winstons được jungle tăng tốc'),
      t('2-step', 'a bar with some of its four kicks taken out', 'ô nhịp bị rút bớt vài tiếng kick'),
      t('Swing', 'every second small note comes a little late', 'cứ hai nốt nhỏ thì một nốt đến trễ một chút'),
      t('Chill-out', 'the quiet room beside the main floor', 'căn phòng yên tĩnh cạnh sàn chính'),
      t('MC', 'the voice that hosts the set and rides the beat', 'người cầm mic dẫn set và rap theo nhịp'),
    ],
  },
  {
    slug: 'bass', title: L('Bass', 'Bass'),
    goals: [
      L('Feel half time: 140 BPM that sways like 70', 'Cảm được half-time: 140 BPM đung đưa như 70'),
      L('Know Vinahouse, amapiano and baile funk by their drums', 'Nhận ra Vinahouse, amapiano và baile funk qua tiếng trống'),
      L('Tell dubstep from future bass at the drop', 'Phân biệt dubstep và future bass ngay ở drop'),
    ],
    lessons: [b('global-bass'), b('dubstep'), b('future-bass')],
    terms: [
      t('Sub-bass', 'the lowest notes, felt in the chest more than heard', 'những nốt thấp nhất, cảm trong ngực nhiều hơn nghe'),
      t('Half time', 'one snare per bar, so the body counts at half speed', 'mỗi ô nhịp một snare, nên cơ thể đếm nửa tốc độ'),
      t('Wobble', 'a bass whose tone swings open and shut', 'tiếng bass mở ra khép vào liên tục'),
      t('Log drum', 'amapiano’s deep drum that plays the bassline', 'tiếng trống trầm của amapiano, chơi luôn bassline'),
      t('Build-up', 'the stretch that gathers energy before the drop', 'đoạn dồn năng lượng trước drop'),
      t('Drop', 'the moment kick and bass come back together', 'lúc kick và bass cùng trở lại'),
    ],
  },
  {
    slug: 'nhanh-va-bay', title: L('Fast and soaring', 'Nhanh và bay'),
    goals: [
      L('Stay calm in a breakdown and be ready for the drop', 'Bình tĩnh trong breakdown và sẵn sàng cho drop'),
      L('Tell trance from psytrance by the bass', 'Phân biệt trance và psytrance qua tiếng bass'),
      L('Know hardstyle from hardcore by the kick', 'Phân biệt hardstyle và hardcore qua tiếng kick'),
    ],
    lessons: [b('trance'), b('psytrance'), b('hardcore'), b('hardstyle')],
    terms: [
      t('Breakdown', 'the drums stop and the melody stands alone', 'trống dừng, giai điệu đứng một mình'),
      t('Lead', 'the synth that carries the melody', 'tiếng synth mang giai điệu'),
      t('Acid', 'the squelching sound of the Roland TB-303', 'tiếng réo của Roland TB-303'),
      t('Reverse bass', 'a bass that sounds between the kicks', 'bass vang lên giữa các kick'),
      t('Distortion', 'pushing a sound until it breaks up and roars', 'đẩy âm thanh tới khi nó vỡ ra và gầm lên'),
      t('Hakken', 'gabber’s dance: quick steps close to the floor', 'điệu nhảy của gabber: bước nhanh sát sàn'),
    ],
  },
  {
    slug: 'ra-san', title: L('Out on the floor', 'Ra sàn'),
    goals: [
      L('Read a line-up beyond its biggest names', 'Đọc lineup vượt qua những cái tên to nhất'),
      L('Choose a night by its sound', 'Chọn đêm theo chất nhạc'),
      L('Walk into a club in another country prepared', 'Bước vào club ở nước khác với đủ chuẩn bị'),
    ],
    lessons: [p('cach-doc-lineup-festival', L('Read a festival line-up', 'Đọc lineup festival')), p('club-edm-chau-a', L('Clubs in Asia', 'Club EDM ở châu Á'))],
    terms: [
      t('Line-up', 'who plays the night, in what order', 'ai chơi đêm đó, theo thứ tự nào'),
      t('Set', 'one DJ’s unbroken stretch of the night', 'phần chơi liền mạch của một DJ'),
      t('B2B', 'two DJs taking turns in one set', 'hai DJ thay phiên trong một set'),
      t('Warm-up', 'the set that opens the night and sets its mood', 'set mở màn, đặt không khí cho cả đêm'),
      t('Headliner', 'the name most people come for', 'cái tên khiến nhiều người đến nhất'),
      t('TBA', 'to be announced: a name not printed yet', 'to be announced: tên chưa công bố'),
    ],
  },
];

/** The stages that have something to teach while these posts are public (a branch always is). */
export const stagesWith = (posts: ReadonlySet<string>): Stage[] => STAGES.filter((s) => s.lessons.some((l) => l.kind === 'branch' || posts.has(l.id)));

/** The course's own checks, run by its test: every branch taught once, after its parents, with questions that have an answer. */
export function courseProblems(lineage: Record<string, { origin: { from: string[] } }>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of STAGES) {
    if (!/^[a-z]+(-[a-z]+)*$/.test(s.slug)) out.push(`${s.slug} is no address`);
    for (const l of s.lessons) {
      if (seen.has(l.id)) out.push(`${l.id} is taught twice`);
      if (l.kind === 'branch') {
        for (const parent of lineage[l.id]?.origin.from ?? []) if (!seen.has(parent)) out.push(`${l.id} is taught before ${parent}, which it grew out of`);
        if (!LESSONS[l.id]) out.push(`${l.id} has no lesson`);
      } else if (!POST_QUESTIONS[l.id]) out.push(`${l.id} has no questions`);
      seen.add(l.id);
    }
  }
  for (const x of BRANCHES) if (!seen.has(x.key)) out.push(`${x.key} is not taught`);
  for (const [k, l] of Object.entries(LESSONS)) {
    for (const r of l.rivals) if (r.key === k || !LESSONS[r.key]) out.push(`${k} is mistaken for ${r.key}`);
    if (new Set([k, ...l.ear.among]).size !== 3 || l.ear.among.some((x) => !BEATS[x])) out.push(`${k}: its ear question needs two other beats`);
  }
  for (const [k, list] of [...Object.entries(LESSONS).map(([k, l]) => [k, l.questions] as const), ...Object.entries(POST_QUESTIONS)]) {
    for (const x of list) for (const lang of ['en', 'vi'] as const) {
      const options = x.options.map((o) => o[lang]);
      if (new Set(options).size !== 4 || options.some((o) => !o) || !x.q[lang] || !x.why[lang]) out.push(`${k}: "${x.q.en}" (${lang})`);
    }
  }
  return out;
}
