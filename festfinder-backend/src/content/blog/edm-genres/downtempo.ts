import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, stage] = MEDIA.downtempo;
const fig = (lang: 'vi' | 'en') => figure(stage,
  { vi: 'Portishead trên sân khấu Roskilde Festival 2011', en: 'Portishead on stage at Roskilde Festival 2011' },
  { vi: 'Portishead tại Roskilde Festival 2011: trip hop Bristol trên sân khấu lớn', en: 'Portishead at Roskilde Festival 2011: Bristol trip hop on a big stage' }, lang);

/** Downtempo is a branch with no style of its own (lib/branches.ts), so `styles` is empty and `GET /styles` finds the guide by its key. */
export const downtempo: PackPost = {
  key: 'edm-genres/downtempo',
  slug: 'downtempo',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'Downtempo là gì? Ambient, trip hop, IDM và chillout',
    en: 'What is downtempo? Ambient, trip hop, IDM and chillout',
  },
  excerpt: {
    vi: 'Downtempo là nhạc điện tử chậm để nghe nhiều hơn để nhảy, 60–120 BPM: ambient, trip hop, IDM, chillout, lo-fi. Lịch sử, nghệ sĩ và 5 track cho người mới.',
    en: 'Downtempo is slow electronic music made more for listening than dancing, 60–120 BPM: ambient, trip hop, IDM, chillout and lo-fi. History, artists and five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: [],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '60–120, hay gặp quanh 90; ambient có thể không có beat', en: '60–120, often around 90; ambient may have no beat at all' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Ambient ở London, thập niên 1970; trip hop ở Bristol, đầu thập niên 1990', en: 'Ambient in 1970s London; trip hop in early 1990s Bristol' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Breakbeat chậm kiểu hip-hop, hoặc không có trống', en: 'Slow hip-hop breakbeats, or no drums' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Pad dài, sub-bass ấm, sample, tiếng vang sâu', en: 'Long pads, warm sub-bass, samples, deep reverb' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Brian Eno, Massive Attack, Portishead, Aphex Twin, Bonobo', en: 'Brian Eno, Massive Attack, Portishead, Aphex Twin, Bonobo' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'Organic house, deep house, hip-hop, dub', en: 'Organic house, deep house, hip-hop, dub' } },
  ],
  body: {
    vi: `**Downtempo** là cách gọi chung cho nhạc điện tử chậm và giàu không khí, làm ra để nghe và thả lỏng nhiều hơn là để nhảy, thường nằm trong khoảng 60–120 BPM. Dưới cái tên này có ambient gần như không có beat, trip hop đậm chất hip-hop của Bristol, IDM với nhịp phức tạp, chillout, lounge và lo-fi.

## Downtempo nghe như thế nào?

- **Drums:** chậm và thưa. Trip hop dùng breakbeat kiểu hip-hop, snare hơi lơi sau nhịp; IDM cắt nhỏ nhịp trống tới mức khó đếm; ambient thường bỏ hẳn trống.
- **Bass:** ấm, tròn, đi chậm. Bass của trip hop và dub nặng nhưng để lại nhiều khoảng trống.
- **Melody & harmony:** pad kéo dài, piano, dây, guitar, giọng hát thì thầm. Lounge và chillout mượn hợp âm của jazz và bossa nova.
- **Arrangement:** hiếm khi có build-up và drop. Bài nhạc lớn dần rồi tan đi, đổi màu bằng từng lớp âm thanh nhỏ.
- **Mix & master:** dải động rộng, nhiều reverb và delay, không nén chặt như nhạc club. Nghe bằng tai nghe tốt sẽ thấy rõ từng chi tiết.

## Lịch sử: từ sân bay của Eno tới Bristol và Ibiza

Năm 1978, nhạc sĩ người Anh **Brian Eno** phát hành *Ambient 1: Music for Airports* và gọi loại nhạc này là "ambient". Ý tưởng đến khi ông ngồi chờ ở một sân bay tại Cologne và nhận ra không ai nghĩ tới âm nhạc của nơi đó. Album được ghép từ những vòng băng lặp lệch nhau, không có lời, cũng gần như không có nhịp.

Cuối thập niên 1980, các rave ở Anh cần một chỗ để nghỉ. Căn phòng **The White Room** ở club Heaven, London, nơi Alex Paterson (The Orb) và Jimmy Cauty (The KLF) chơi nhạc êm, là một trong những phòng chill-out đầu tiên. Trên đảo Ibiza, José Padilla chọn nhạc cho hoàng hôn ở Café del Mar, và "chillout" dần trở thành một dòng nhạc.

Cùng lúc, ở **Bristol**, sound system The Wild Bunch trộn hip-hop, dub, soul và post-punk. Từ nhóm này ra đời Massive Attack với album *Blue Lines* (1991). Portishead ra *Dummy* năm 1994 và nhận giải Mercury Prize; Tricky ra *Maxinquaye* năm 1995. Cái tên **trip hop** xuất hiện năm 1994 trong một bài của tạp chí Mixmag viết về DJ Shadow, rồi dính luôn với Bristol, dù chính các nghệ sĩ ở đây không mấy thích nó.

Ở nhánh thí nghiệm, label Warp phát hành tuyển tập *Artificial Intelligence* (1992) với nhạc điện tử để ngồi nghe tại nhà. Một mailing list lập năm 1993 đặt cho dòng này cái tên **IDM** (intelligent dance music), gắn với Aphex Twin và Autechre. Từ cuối thập niên 2010, các kênh lo-fi hip-hop phát trực tiếp trên YouTube đưa nhạc chậm tới một thế hệ người nghe mới.

${fig('vi')}

## 5 nghệ sĩ downtempo nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Brian Eno | Anh | Người đặt tên cho ambient; *Music for Airports* là điểm bắt đầu. | [Wikipedia](${wiki('Brian Eno')}) |
| Massive Attack | Anh | *Blue Lines* là bản thiết kế của trip hop. | [Wikipedia](${wiki('Massive Attack')}) |
| Aphex Twin | Anh | Từ ambient dịu tới IDM rối rắm, một mình một lối. | [Wikipedia](${wiki('Aphex Twin')}) |
| Thievery Corporation | Mỹ | Lounge pha dub, bossa nova và nhạc Ấn Độ. | [Wikipedia](${wiki('Thievery Corporation')}) |
| Bonobo | Anh | Downtempo hiện đại, nhạc cụ thật, live band ấm. | [Wikipedia](${wiki('Bonobo (musician)')}) |

## Các sub-genre của downtempo

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Ambient | Âm thanh nền, không beat hoặc beat rất mờ | Không cố định | Brian Eno |
| Trip Hop | Breakbeat hip-hop chậm, bass dub, vocal u buồn | 80–100 | Massive Attack, Portishead |
| IDM | Nhịp phức tạp, thử nghiệm, để nghe hơn để nhảy | Rất đa dạng | Aphex Twin, Autechre |
| Glitch | Lấy lỗi kỹ thuật số, tiếng CD xước làm chất liệu | Rất đa dạng | Oval, Fennesz |
| Chillout / Lounge | Mượt, sáng, màu jazz và bossa nova | 80–115 | Thievery Corporation, Kruder & Dorfmeister |
| Chillwave / Lo-fi | Hoài niệm, tiếng băng cũ, beat đơn giản | 70–100 | Washed Out |

## Downtempo khác deep house thế nào?

| Tiêu chí | Downtempo | Deep house |
| --- | --- | --- |
| BPM | 60–120 | Khoảng 118–125 |
| Nhịp | Breakbeat chậm, hoặc không trống | Kick 4/4 đều đặn |
| Dùng để | Nghe, nghỉ, mở đầu hoặc khép lại một đêm | Nhảy, warm-up cho club |
| Cảm giác | Trôi, mơ màng, đôi khi u tối | Ấm, chậm rãi nhưng vẫn cuốn chân |

## Cách nhận biết downtempo khi nghe

1. **Thử gật đầu:** nếu nhịp hợp để gật chậm chứ không hợp để nhảy, bạn đang ở vùng downtempo.
2. **Tìm cú drop:** gần như không có. Bài nhạc thay đổi bằng lớp âm thanh, không bằng cao trào.
3. **Nghe trống:** breakbeat bụi bặm kiểu hip-hop là trip hop; nhịp vỡ vụn là IDM; không có trống là ambient.
4. **Nghe không gian:** tiếng vang dài, tiếng mưa, tiếng đĩa than là chất liệu quen thuộc.

## DJ dùng downtempo thế nào?

Downtempo hiếm khi là giờ cao điểm của một đêm, nhưng nó quyết định đêm đó bắt đầu và kết thúc ra sao.

1. **Mở màn.** Những bài 90–110 BPM giữ căn phòng thoáng để mọi người trò chuyện, rồi nhích dần lên house.
2. **Hoàng hôn và bình minh.** Set ngoài trời, rooftop và bãi biển hợp với chillout, dub và balearic.
3. **Blend dài hoặc không blend.** Ambient không có nhịp để khớp, nên DJ chồng hai lớp âm thanh theo tông và để chúng tan vào nhau.
4. **Phòng chill-out.** Ở festival nhiều sân khấu, đây là nơi nghỉ tai trước khi quay lại sàn chính.

## Nghe downtempo ở đâu tại châu Á?

Downtempo hiếm khi đứng tên trên poster của một đêm club, nên FeestFinder không có bộ lọc riêng cho nó. Hãy tìm ở rooftop bar, quán cà phê có DJ, beach club ở Bali và những set mở màn. Gần nhất trên lịch là [các đêm organic house](${nights('organic-house', 'vi')}), dòng house dùng nhạc cụ thật và mang nhiều chất downtempo. Muốn nghe thử cả nhánh, mở [trang downtempo trên cây EDM](${branch('downtempo', 'vi')}).

## Đọc tiếp

- [Dubstep là gì?](${guide('dubstep', 'vi')}) Cùng gốc sound system dub, nặng bass hơn.
- [Trance là gì?](${guide('trance', 'vi')}) Pad và cảm xúc, nhưng ở tốc độ của sàn nhảy.
- [EDM là gì?](${guide('edm', 'vi')}) Bức tranh chung của nhạc điện tử.`,
    en: `**Downtempo** is the umbrella name for slow, atmospheric electronic music made for listening and unwinding more than for dancing, usually somewhere between 60 and 120 BPM. It covers ambient with almost no beat, Bristol's hip-hop-rooted trip hop, the intricate rhythms of IDM, and the softer worlds of chillout, lounge and lo-fi.

## What does downtempo sound like?

- **Drums:** slow and sparse. Trip hop uses hip-hop breakbeats with a lazy snare; IDM chops the drums until they are hard to count; ambient often drops them altogether.
- **Bass:** warm, round and unhurried. Trip hop and dub basslines are heavy but leave plenty of room.
- **Melody & harmony:** long pads, piano, strings, guitar, hushed vocals. Lounge and chillout borrow chords from jazz and bossa nova.
- **Arrangement:** build-ups and drops are rare. A track swells and fades, changing colour one small layer at a time.
- **Mix & master:** a wide dynamic range with lots of reverb and delay, not squeezed the way club music is. Good headphones reveal the detail.

## History: from Eno's airport to Bristol and Ibiza

In 1978 the English musician **Brian Eno** released *Ambient 1: Music for Airports* and gave this kind of music the name "ambient". The idea came while he was waiting at an airport in Cologne, where nobody seemed to have thought about the music. The album was assembled from tape loops of different lengths, with no lyrics and hardly any rhythm.

By the end of the 1980s Britain's raves needed somewhere to rest. **The White Room** at Heaven in London, where Alex Paterson (The Orb) and Jimmy Cauty (The KLF) played gentle records, was one of the first chill-out rooms. In Ibiza, José Padilla chose the music for sunset at Café del Mar, and "chillout" slowly became a genre of its own.

Meanwhile in **Bristol**, the Wild Bunch sound system was mixing hip-hop, dub, soul and post-punk. Massive Attack grew out of that crew and released *Blue Lines* in 1991. Portishead followed with *Dummy* in 1994, which won the Mercury Prize, and Tricky with *Maxinquaye* in 1995. The name **trip hop** first appeared in a 1994 Mixmag article about DJ Shadow and soon stuck to Bristol, though the artists there never much liked it.

On the experimental side, Warp Records released the *Artificial Intelligence* compilation in 1992, electronic music meant for sitting down at home. A mailing list started in 1993 gave that strand the name **IDM** (intelligent dance music), tied to Aphex Twin and Autechre. From the late 2010s, lo-fi hip-hop livestreams on YouTube brought slow beats to a new generation of listeners.

${fig('en')}

## 5 downtempo artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Brian Eno | UK | He named ambient; *Music for Airports* is where to start. | [Wikipedia](${wiki('Brian Eno')}) |
| Massive Attack | UK | *Blue Lines* is the blueprint of trip hop. | [Wikipedia](${wiki('Massive Attack')}) |
| Aphex Twin | UK | From soft ambient to tangled IDM, on a path of his own. | [Wikipedia](${wiki('Aphex Twin')}) |
| Thievery Corporation | US | Lounge mixed with dub, bossa nova and Indian music. | [Wikipedia](${wiki('Thievery Corporation')}) |
| Bonobo | UK | Modern downtempo with real instruments and a warm live band. | [Wikipedia](${wiki('Bonobo (musician)')}) |

## Downtempo sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Ambient | Background sound, no beat or a very blurred one | Not fixed | Brian Eno |
| Trip Hop | Slow hip-hop breaks, dub bass, moody vocals | 80–100 | Massive Attack, Portishead |
| IDM | Complex, experimental rhythms, for listening first | Varies widely | Aphex Twin, Autechre |
| Glitch | Digital errors and skipping CDs as raw material | Varies widely | Oval, Fennesz |
| Chillout / Lounge | Smooth and bright, touched by jazz and bossa nova | 80–115 | Thievery Corporation, Kruder & Dorfmeister |
| Chillwave / Lo-fi | Nostalgic, tape hiss, simple beats | 70–100 | Washed Out |

## Downtempo vs deep house

| | Downtempo | Deep house |
| --- | --- | --- |
| BPM | 60–120 | Around 118–125 |
| Rhythm | Slow breakbeats, or no drums | A steady 4/4 kick |
| Made for | Listening, resting, opening or closing a night | Dancing, warming up a club |
| Feel | Drifting, dreamy, sometimes dark | Warm and unhurried, but it still moves your feet |

## How to recognise downtempo

1. **Try nodding:** if the beat suits a slow nod better than a dance, you are in downtempo.
2. **Look for the drop:** there is hardly ever one. The music changes through layers, not climaxes.
3. **Listen to the drums:** dusty hip-hop breaks mean trip hop, shattered rhythms mean IDM, no drums means ambient.
4. **Listen to the space:** long echoes, rain and vinyl crackle are familiar materials.

## How do DJs use downtempo?

Downtempo is rarely the peak of a night, but it decides how a night begins and ends.

1. **Opening sets.** Tracks at 90–110 BPM keep a room loose enough to talk in, then climb gently towards house.
2. **Sunset and sunrise.** Open-air, rooftop and beach sets suit chillout, dub and balearic records.
3. **Long blends, or none.** Ambient has no beat to match, so DJs layer two sounds by key and let them melt together.
4. **The chill-out room.** At a festival with many stages, this is where your ears rest before the main floor.

## Where to hear downtempo in Asia

Downtempo is rarely the headline on a club poster, so FeestFinder has no filter for it. Look for it in rooftop bars, cafés with a DJ, Bali's beach clubs and opening sets. The nearest thing on the calendar is [organic house nights](${nights('organic-house', 'en')}), house played with real instruments and a strong downtempo streak. To hear the whole branch, open [downtempo on the EDM tree](${branch('downtempo', 'en')}).

## Read next

- [What is dubstep?](${guide('dubstep', 'en')}) The same dub sound-system roots, with far more bass.
- [What is trance?](${guide('trance', 'en')}) Pads and emotion, at dancefloor speed.
- [What is EDM?](${guide('edm', 'en')}) The big picture of electronic music.`,
  },
  faq: [
    { q: { vi: 'Downtempo là gì?', en: 'What is downtempo?' }, a: { vi: 'Downtempo là tên chung của nhạc điện tử chậm, giàu không khí, thường 60–120 BPM, làm để nghe và thư giãn hơn là để nhảy. Ambient, trip hop, IDM, chillout và lo-fi đều nằm trong nhóm này.', en: 'Downtempo is the umbrella name for slow, atmospheric electronic music, usually 60–120 BPM, made for listening and relaxing more than dancing. It includes ambient, trip hop, IDM, chillout and lo-fi.' } },
    { q: { vi: 'Downtempo bao nhiêu BPM?', en: 'What BPM is downtempo?' }, a: { vi: 'Thường 60–120 BPM, nhiều bài quanh 90. Ambient có thể không có nhịp nên không tính được BPM.', en: 'Usually 60–120 BPM, with many tracks around 90. Ambient may have no beat, so it has no BPM to count.' } },
    { q: { vi: 'Trip hop khác lo-fi hip-hop thế nào?', en: 'How is trip hop different from lo-fi hip-hop?' }, a: { vi: 'Trip hop ra đời ở Bristol đầu thập niên 1990: bass dub nặng, không khí u tối, thường có vocal. Lo-fi hip-hop là beat ngắn, ấm, cố ý giữ tiếng băng cũ, phổ biến qua các kênh phát trực tiếp trên YouTube từ cuối thập niên 2010.', en: 'Trip hop came out of Bristol in the early 1990s: heavy dub bass, a dark mood and often a singer. Lo-fi hip-hop is short, warm beats that keep their tape hiss on purpose, spread by YouTube livestreams from the late 2010s.' } },
    { q: { vi: 'Ambient và chillout có giống nhau không?', en: 'Are ambient and chillout the same?' }, a: { vi: 'Không hẳn. Ambient là nhạc không khí, thường không có beat, gắn với Brian Eno. Chillout là nhạc nhẹ để nghỉ ngơi, thường vẫn có nhịp, lớn lên từ các phòng chill-out ở rave và những set hoàng hôn ở Ibiza.', en: 'Not quite. Ambient is atmospheric music, often with no beat, tied to Brian Eno. Chillout is gentle music to rest to, usually with a beat, and it grew out of rave chill-out rooms and Ibiza sunset sets.' } },
    { q: { vi: 'Người mới nên nghe downtempo nào trước?', en: 'Which downtempo should a beginner try first?' }, a: { vi: 'Bắt đầu với "Unfinished Sympathy" của Massive Attack nếu thích giọng hát, Bonobo nếu thích nhạc cụ thật, và "1/1" của Brian Eno khi cần tập trung hoặc nghỉ ngơi.', en: 'Start with Massive Attack\'s "Unfinished Sympathy" if you like a singer, Bonobo if you like real instruments, and Brian Eno\'s "1/1" when you want to focus or rest.' } },
  ],
  sources: [
    { title: 'Downtempo', url: wiki('Downtempo'), publisher: 'Wikipedia' },
    { title: 'Trip hop: the mighty sound of Bristol', url: 'https://www.electronicsound.co.uk/features/long-reads/trip-hop-the-mighty-sound-of-bristol/', publisher: 'Electronic Sound' },
    { title: 'Music for Airports soothes the savage passenger', url: 'https://www.smithsonianmag.com/arts-culture/music-for-airports-soothes-the-savage-passenger-116079759/', publisher: 'Smithsonian Magazine' },
    { title: 'Brian Eno’s Music for Airports 40 years later', url: 'https://blog.oup.com/2018/12/brian-eno-music-for-airports/', publisher: 'OUPblog' },
    { title: 'Intelligent dance music', url: wiki('Intelligent dance music'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: 'VLRa4nvkTy4', artist: 'Massive Attack', title: 'Unfinished Sympathy', year: 1991, channel: 'Massive Attack - Topic', note: { vi: 'Dàn dây, breakbeat chậm và giọng Shara Nelson: bản mẫu của trip hop.', en: 'Strings, a slow break and Shara Nelson’s voice: the model for trip hop.' } },
    { youtube: 'LKZ3fGR2SDY', artist: 'Brian Eno', title: '1/1', year: 1978, channel: 'Brian Eno - Topic', note: { vi: 'Vài nốt piano lặp lệch nhau trong khoảng mười bảy phút: ambient từ gốc.', en: 'A few piano notes drifting out of step for about seventeen minutes: ambient at its source.' } },
    { youtube: 'uXpKC8TIAxE', artist: 'Aphex Twin', title: 'Xtal', year: 1992, channel: 'R&S Records', note: { vi: 'Giọng hát mờ như sương trên nhịp trống nhẹ: cửa vào IDM dễ nhất.', en: 'A voice like mist over soft drums: the easiest door into IDM.' } },
    { youtube: '1t7W6NtTKAw', artist: 'Thievery Corporation', title: 'Lebanese Blonde', channel: 'Thievery Corporation', note: { vi: 'Lounge pha dub và sitar, hợp với một buổi chiều muộn.', en: 'Lounge with dub and sitar, made for late afternoon.' } },
    { youtube: 'L-kyRh7N-kE', artist: 'Bonobo', title: 'Kiara', year: 2010, channel: 'Ninja Tune', note: { vi: 'Dây, vocal cắt nhỏ và groove ấm: downtempo của thế kỷ 21.', en: 'Strings, chopped vocals and a warm groove: downtempo for this century.' } },
  ],
};
