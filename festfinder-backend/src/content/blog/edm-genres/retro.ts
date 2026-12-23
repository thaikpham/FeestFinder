import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, stage] = MEDIA.retro;
const fig = (lang: 'vi' | 'en') => figure(stage,
  { vi: '2 Unlimited trên sân khấu một đêm nhạc thập niên 90', en: '2 Unlimited on stage at a 90s night' },
  { vi: '2 Unlimited, bộ đôi rap và vocal nữ tiêu biểu của Eurodance', en: '2 Unlimited, the rapper and singer duo that sums up Eurodance' }, lang);

export const retro: PackPost = {
  key: 'edm-genres/retro',
  slug: 'retro',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'Nhạc dance retro là gì? Synthwave, Italo disco, Eurodance',
    en: 'What is retro dance music? Synthwave, Italo and Eurodance',
  },
  excerpt: {
    vi: 'Nhạc dance retro gồm Italo disco, Eurodance, nu-disco, Eurobeat và synthwave, 90–140 BPM, lớn lên từ disco New York. Lịch sử, cách phân biệt và 5 track.',
    en: 'Retro dance music covers Italo disco, Eurodance, nu-disco, Eurobeat and synthwave, 90–140 BPM, all grown from 1970s New York disco. History and five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['nu-disco', 'indie-dance'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '90–140: synthwave chậm hơn, Eurodance và hi-NRG nhanh hơn', en: '90–140: synthwave slower, Eurodance and hi-NRG faster' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Disco ở New York, thập niên 1970; bản synth đầu tiên thu ở Munich', en: 'Disco in 1970s New York; its first all-synth hit was made in Munich' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Kick 4/4, hi-hat lệch phách, bassline nhảy quãng tám', en: 'A 4/4 kick, off-beat hi-hats, basslines jumping in octaves' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Synth analog, arpeggio, drum machine, hook dễ hát theo', en: 'Analogue synths, arpeggios, drum machines, sing-along hooks' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Donna Summer, Giorgio Moroder, Snap!, Kavinsky, Todd Terje', en: 'Donna Summer, Giorgio Moroder, Snap!, Kavinsky, Todd Terje' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'House, French house, trance, synth-pop', en: 'House, French house, trance, synth-pop' } },
  ],
  body: {
    vi: `**Nhạc dance retro** là cách gọi chung cho những dòng nhạc điện tử giữ âm thanh của disco và thập niên 80–90: Italo disco, hi-NRG, Eurodance, Eurobeat, nu-disco, synthwave và vaporwave. Tempo nằm trong khoảng 90–140 BPM, với synth sáng, bassline chạy đều và hook hát theo được ngay lần nghe đầu.

## Nhạc dance retro nghe như thế nào?

- **Drums:** kick 4/4 đều, hi-hat ở giữa hai phách, tiếng trống máy kiểu TR-808, LinnDrum hoặc trống điện tử Simmons của thập niên 80. Synthwave thêm snare to và vang dài.
- **Bass:** nốt móc kép lặp liên tục, nhảy lên xuống một quãng tám. Kiểu bass này đi từ "I Feel Love" tới gần như mọi dòng trong nhánh.
- **Melody & harmony:** lead synth sáng, arpeggio, hợp âm pop. Italo disco hay có vocoder và tiếng Anh pha giọng Ý; Eurodance chia vai rap ở verse, vocal nữ ở chorus.
- **Arrangement:** cấu trúc bài hát pop với verse, chorus, bridge; synthwave nhiều bản không lời, đi như nhạc phim.
- **Mix & master:** ấm, vang, đôi khi cố ý giả tiếng băng cassette. Vaporwave còn kéo chậm sample cũ cho méo đi.

## Lịch sử: từ New York tới Munich, Ý và Paris

Disco lớn lên ở **New York** đầu thập niên 1970, trong các club của cộng đồng người da đen, Latin và đồng tính. Năm 1977, tại **Munich**, Giorgio Moroder và Pete Bellotte làm "I Feel Love" cho Donna Summer. Phần nhạc gần như hoàn toàn chạy bằng synth Moog và sequencer; trừ giọng hát, chỉ có tiếng kick là do người đánh. Đó là khuôn mẫu cho gần như mọi thứ trong bài này, và cho cả house lẫn techno.

Khi disco thoái trào ở Mỹ sau năm 1979, châu Âu vẫn nhảy tiếp. Ở Ý, các nhà sản xuất thay dàn nhạc bằng synth và drum machine rẻ hơn; label Đức ZYX gom những bản này vào các tuyển tập từ năm 1983 và cái tên **Italo disco** phổ biến từ đó. Nhánh nhanh hơn của Ý sang Nhật thành **Eurobeat**, nhạc nền của điệu nhảy Para Para.

Đầu thập niên 1990, các producer ở Frankfurt, Bỉ, Hà Lan và Ý trộn rap, techno và vocal pop thành **Eurodance**. "Rhythm Is a Dancer" của Snap! (1992) và "No Limit" của 2 Unlimited (1993) dẫn đầu bảng xếp hạng ở nhiều nước châu Âu. Giữa thập niên 90, đây là nhạc nhảy phổ biến nhất trên các bảng xếp hạng ở châu lục này.

Từ giữa thập niên 2000, một nhóm producer Pháp như Kavinsky và College làm lại âm thanh phim hành động thập niên 80, mở ra **synthwave**. Bộ phim *Drive* (2011) dùng "Nightcall" và đưa dòng nhạc này ra toàn cầu. Kavinsky qua đời tháng 7 năm 2026; album *OutRun* của anh vẫn là cánh cửa đầu tiên cho người mới nghe synthwave.

${fig('vi')}

## 5 nghệ sĩ retro nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Donna Summer | Mỹ | Giọng hát của "I Feel Love", bản disco điện tử gốc. | [Wikipedia](${wiki('Donna Summer')}) |
| Giorgio Moroder | Ý | Người đưa synth và sequencer vào sàn nhảy. | [Wikipedia](${wiki('Giorgio Moroder')}) |
| Snap! | Đức | Công thức Eurodance: rap, vocal nữ, synth lớn. | [Wikipedia](${wiki('Snap!')}) |
| Kavinsky | Pháp | "Nightcall" và album *OutRun*: hai trụ cột của synthwave. | [Wikipedia](${wiki('Kavinsky')}) |
| Todd Terje | Na Uy | Nu-disco vui, tinh nghịch, nhiều synth cổ. | [Wikipedia](${wiki('Todd Terje')}) |

## Các sub-genre của nhạc dance retro

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Italo Disco / Hi-NRG | Synth Ý, bass quãng tám, vocal bay; hi-NRG nhanh hơn | 110–140 | Gazebo, Kano |
| Eurodance | Rap nam và vocal nữ, synth sáng, chorus lớn | 120–150 | Snap!, 2 Unlimited |
| Eurobeat | Rất nhanh, giai điệu dày, vocal Ý, nổi tiếng ở Nhật | Khoảng 150 trở lên | Loạt *Super Eurobeat* |
| Nu-Disco / Disco House | Disco làm bằng công cụ hiện đại, funk, ấm | 110–125 | Todd Terje |
| Synthwave / Outrun | Nhạc phim và game thập niên 80, không khí lái xe đêm | 80–118 | Kavinsky, College |
| Darksynth | Synthwave tối và nặng, gần metal | Đa dạng | Carpenter Brut, Perturbator |
| Vaporwave / Future Funk | Sample cũ kéo chậm; future funk nhanh và funky | Đa dạng | Macintosh Plus |

## Italo disco khác Eurodance thế nào?

| Tiêu chí | Italo disco | Eurodance |
| --- | --- | --- |
| Thời điểm | Cuối thập niên 1970 tới cuối 1980 | Cuối thập niên 1980 tới giữa 1990 |
| Giọng | Một ca sĩ, lãng mạn, có khi dùng vocoder | Rap ở verse, vocal nữ ở chorus |
| Âm thanh | Synth analog, drum machine, mơ màng | Synth sắc, kick mạnh, gần techno và house |
| Trung tâm | Ý, phát hành mạnh ở Đức | Đức, Bỉ, Hà Lan, Ý |

## Cách nhận biết nhạc retro khi nghe

1. **Nghe bassline:** nốt lặp đều và nhảy quãng tám là dấu vết của disco điện tử.
2. **Tìm người rap:** rap ở verse rồi vocal nữ bùng lên ở chorus là Eurodance.
3. **Nghe tiếng snare:** snare to, vang dài, không lời, như cảnh lái xe trong phim: synthwave.
4. **Nghe tiếng guitar funk:** guitar gảy ngắt, bass ấm, nhịp vừa phải: nu-disco.

## DJ mix nhạc retro thế nào?

1. **Tôn trọng bài hát.** Người nghe chờ chorus để hát theo, nên DJ để bài chạy lâu hơn techno hay house.
2. **Dùng bản extended hoặc edit.** Bản 12 inch có intro và outro toàn trống; re-edit làm phẳng nhịp của các bản disco chơi tay.
3. **Khớp tông.** Hai giai điệu mạnh chồng lên nhau rất dễ chói, nên chuyển ở đoạn chỉ còn trống và bass.
4. **Đi từ chậm tới nhanh.** Nu-disco 115 BPM lúc mở màn, Italo ở giữa, Eurodance khi cả phòng đã nóng.

## Nghe nhạc retro ở đâu tại châu Á?

Nhật Bản là nơi Eurobeat sống lâu nhất, qua điệu Para Para và anime đua xe *Initial D*. Ở các thành phố khác, hãy tìm những đêm disco, city pop hoặc nhạc thập niên 90. Xem [lịch nu-disco sắp tới](${nights('nu-disco', 'vi')}) và [lịch indie dance](${nights('indie-dance', 'vi')}) trên FeestFinder, hoặc mở [nhánh retro trên cây EDM](${branch('retro', 'vi')}).

## Đọc tiếp

- [Trance là gì?](${guide('trance', 'vi')}) Synth và cảm xúc châu Âu ở tốc độ nhanh hơn.
- [Techno là gì?](${guide('techno', 'vi')}) Một nhánh khác lớn lên từ sequencer của Moroder.
- [EDM là gì?](${guide('edm', 'vi')}) Bức tranh chung của nhạc điện tử.`,
    en: `**Retro dance music** is the umbrella name for electronic styles that keep the sound of disco and of the 1980s and 1990s: Italo disco, hi-NRG, Eurodance, Eurobeat, nu-disco, synthwave and vaporwave. It runs at roughly 90–140 BPM, with bright synths, rolling basslines and hooks you can sing along to on first listen.

## What does retro dance music sound like?

- **Drums:** a steady 4/4 kick, hi-hats between the beats, and drum machines such as the TR-808, the LinnDrum or 1980s Simmons electronic drums. Synthwave adds a big snare with a long tail.
- **Bass:** sixteenth notes that never stop, jumping up and down an octave. That bassline runs from "I Feel Love" into almost every style on this branch.
- **Melody & harmony:** bright synth leads, arpeggios, pop chords. Italo disco often has a vocoder and English sung with an Italian accent; Eurodance splits the job, rap in the verse and a female singer in the chorus.
- **Arrangement:** pop songs with verses, choruses and a bridge; much synthwave is instrumental and moves like a film score.
- **Mix & master:** warm and echoing, sometimes dressed up to sound like a cassette. Vaporwave slows old samples until they bend.

## History: New York to Munich, Italy and Paris

Disco grew up in early 1970s **New York**, in clubs built by Black, Latin and gay communities. In 1977, in **Munich**, Giorgio Moroder and Pete Bellotte made "I Feel Love" for Donna Summer. Nearly all of its music came from a Moog synthesizer and a sequencer; apart from the voice, only the kick was played by a person. It is the model for almost everything in this guide, and for house and techno too.

When disco fell out of favour in the US after 1979, Europe kept dancing. Italian producers swapped orchestras for cheaper synths and drum machines; the German label ZYX gathered these records on compilations from 1983, and the name **Italo disco** spread with them. A faster Italian strand travelled to Japan and became **Eurobeat**, the soundtrack of Para Para dancing.

In the early 1990s producers in Frankfurt, Belgium, the Netherlands and Italy mixed rap, techno and pop vocals into **Eurodance**. Snap!'s "Rhythm Is a Dancer" (1992) and 2 Unlimited's "No Limit" (1993) topped charts across Europe. By the middle of the decade it was the most common dance music in the European charts.

From the mid-2000s French producers such as Kavinsky and College rebuilt the sound of 1980s action films, and **synthwave** was born. The film *Drive* (2011) used "Nightcall" and carried the style around the world. Kavinsky died in July 2026; his album *OutRun* is still the first door most newcomers open.

${fig('en')}

## 5 retro artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Donna Summer | US | The voice of "I Feel Love", the original electronic disco record. | [Wikipedia](${wiki('Donna Summer')}) |
| Giorgio Moroder | Italy | The producer who put synths and sequencers on the dancefloor. | [Wikipedia](${wiki('Giorgio Moroder')}) |
| Snap! | Germany | The Eurodance formula: rap, a big female vocal, bigger synths. | [Wikipedia](${wiki('Snap!')}) |
| Kavinsky | France | "Nightcall" and the album *OutRun*: two pillars of synthwave. | [Wikipedia](${wiki('Kavinsky')}) |
| Todd Terje | Norway | Playful nu-disco full of vintage synths. | [Wikipedia](${wiki('Todd Terje')}) |

## Retro dance sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Italo Disco / Hi-NRG | Italian synths, octave bass, soaring vocals; hi-NRG is faster | 110–140 | Gazebo, Kano |
| Eurodance | Male rap and female vocals, bright synths, huge choruses | 120–150 | Snap!, 2 Unlimited |
| Eurobeat | Very fast, dense melodies, Italian singers, big in Japan | Around 150 and up | The *Super Eurobeat* series |
| Nu-Disco / Disco House | Disco made with modern tools, funky and warm | 110–125 | Todd Terje |
| Synthwave / Outrun | 1980s film and game scores, a night-drive mood | 80–118 | Kavinsky, College |
| Darksynth | Synthwave turned dark and heavy, close to metal | Varies | Carpenter Brut, Perturbator |
| Vaporwave / Future Funk | Old samples slowed down; future funk is quick and funky | Varies | Macintosh Plus |

## Italo disco vs Eurodance

| | Italo disco | Eurodance |
| --- | --- | --- |
| When | Late 1970s to late 1980s | Late 1980s to mid-1990s |
| Voice | One romantic singer, sometimes a vocoder | Rap verses, female choruses |
| Sound | Analogue synths, drum machines, dreamy | Sharp synths, a hard kick, close to techno and house |
| Home | Italy, released heavily in Germany | Germany, Belgium, the Netherlands, Italy |

## How to recognise retro dance music

1. **Listen to the bassline:** steady notes jumping an octave are the fingerprint of electronic disco.
2. **Look for a rapper:** rap in the verse, then a female voice exploding in the chorus, means Eurodance.
3. **Listen to the snare:** big, echoing, no singer, like a driving scene in a film: synthwave.
4. **Listen for funk guitar:** chopped guitar, warm bass and an easy tempo: nu-disco.

## How do DJs mix retro?

1. **Respect the song.** People are waiting to sing the chorus, so DJs let a track run longer than they would in techno or house.
2. **Use extended versions and edits.** 12-inch mixes have drum-only intros and outros; re-edits steady the tempo of disco played by hand.
3. **Match the key.** Two strong melodies on top of each other clash fast, so change over where only drums and bass are left.
4. **Climb in speed.** Nu-disco at 115 BPM to open, Italo in the middle, Eurodance once the room is hot.

## Where to hear retro in Asia

Japan is where Eurobeat has lived longest, through Para Para dancing and the street-racing anime *Initial D*. In other cities, look for disco, city pop or 1990s nights. See [upcoming nu-disco nights](${nights('nu-disco', 'en')}) and [indie dance nights](${nights('indie-dance', 'en')}) on FeestFinder, or open [the retro branch of the EDM tree](${branch('retro', 'en')}).

## Read next

- [What is trance?](${guide('trance', 'en')}) European synths and emotion at a faster pace.
- [What is techno?](${guide('techno', 'en')}) Another family raised on Moroder's sequencer.
- [What is EDM?](${guide('edm', 'en')}) The big picture of electronic music.`,
  },
  faq: [
    { q: { vi: 'Synthwave là gì?', en: 'What is synthwave?' }, a: { vi: 'Synthwave là nhạc điện tử lấy cảm hứng từ nhạc phim và game thập niên 1980, ra đời ở Pháp từ giữa thập niên 2000 với Kavinsky và College, thường 80–118 BPM. Outrun và retrowave là hai tên gọi gần như cùng nghĩa.', en: 'Synthwave is electronic music inspired by 1980s film and game scores. It began in France in the mid-2000s with Kavinsky and College and usually runs at 80–118 BPM. Outrun and retrowave mean almost the same thing.' } },
    { q: { vi: 'Eurodance và Eurobeat có phải là một?', en: 'Are Eurodance and Eurobeat the same?' }, a: { vi: 'Không. Eurodance là nhạc châu Âu đầu thập niên 1990 với rap và vocal nữ, như Snap! hay 2 Unlimited. Eurobeat phát triển từ Italo disco, nhanh hơn nhiều và nổi tiếng nhất ở Nhật Bản.', en: 'No. Eurodance is early 1990s European music with rap and female vocals, such as Snap! and 2 Unlimited. Eurobeat grew out of Italo disco, is much faster and is most famous in Japan.' } },
    { q: { vi: 'Italo disco bao nhiêu BPM?', en: 'What BPM is Italo disco?' }, a: { vi: 'Phần lớn Italo disco nằm trong khoảng 110–130 BPM; hi-NRG, người anh em nhanh hơn, chạy 120–140 BPM.', en: 'Most Italo disco sits between 110 and 130 BPM; hi-NRG, its faster sibling, runs at 120–140 BPM.' } },
    { q: { vi: 'Bản nhạc nào mở đầu cho nhạc dance điện tử?', en: 'Which record started electronic dance music?' }, a: { vi: '"I Feel Love" của Donna Summer (1977) thường được nhắc tới nhiều nhất: Giorgio Moroder dùng synth Moog và sequencer thay cho dàn nhạc, một công thức mà house và techno dùng lại khoảng mười năm sau.', en: 'Donna Summer\'s "I Feel Love" (1977) is the usual answer: Giorgio Moroder used a Moog synthesizer and a sequencer in place of an orchestra, a formula house and techno picked up about ten years later.' } },
    { q: { vi: 'Người mới nên nghe nhạc retro nào trước?', en: 'Where should a beginner start with retro?' }, a: { vi: 'Bắt đầu với "I Feel Love", rồi "Rhythm Is a Dancer" nếu thích hát theo, "Nightcall" nếu thích không khí đêm, và Todd Terje nếu muốn nhảy nhẹ nhàng.', en: 'Start with "I Feel Love", then "Rhythm Is a Dancer" for singing along, "Nightcall" for a night-time mood and Todd Terje for easy dancing.' } },
  ],
  sources: [
    { title: 'The enduring appeal of Italo disco', url: 'https://daily.redbullmusicacademy.com/2013/06/italo-disco-feature/', publisher: 'Red Bull Music Academy Daily' },
    { title: 'The beginner’s guide to: Italo disco', url: 'https://musicradar.com/news/beginners-guide-italo-disco', publisher: 'MusicRadar' },
    { title: 'How synthwave music inspired games to explore a past that never existed', url: 'https://pcgamer.com/how-synthwave-music-inspired-games-to-explore-a-past-that-never-existed', publisher: 'PC Gamer' },
    { title: 'I Feel Love', url: wiki('I Feel Love'), publisher: 'Wikipedia' },
    { title: 'Eurodance', url: wiki('Eurodance'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: 'bHfrdQ8h2Pw', artist: 'Donna Summer', title: 'I Feel Love', year: 1977, channel: 'Donna Summer - Topic', note: { vi: 'Bassline Moog lặp không ngừng: điểm xuất phát của nhạc dance điện tử.', en: 'A Moog bassline that never stops: where electronic dance music begins.' } },
    { youtube: 'Dtrgwqei7ww', artist: 'Gazebo', title: 'I Like Chopin', year: 1983, channel: 'Gazebo Official', note: { vi: 'Italo disco lãng mạn với câu piano khó quên.', en: 'Romantic Italo disco with a piano line that stays with you.' } },
    { youtube: 'JYIaWeVL1JM', artist: 'Snap!', title: 'Rhythm Is a Dancer', year: 1992, channel: 'SNAP!', note: { vi: 'Rap, vocal nữ và synth lớn: Eurodance gói trong một bài.', en: 'Rap, a soaring vocal and a huge synth: Eurodance in one song.' } },
    { youtube: 'MV_3Dpw-BRY', artist: 'Kavinsky', title: 'Nightcall', year: 2010, channel: 'Record Makers', note: { vi: 'Bản mở đầu phim Drive, cánh cửa vào synthwave.', en: 'The opening song of Drive, and the door into synthwave.' } },
    { youtube: 'md2fPTglLSI', artist: 'Todd Terje', title: 'Inspector Norse', year: 2012, channel: 'Todd Terje', note: { vi: 'Nu-disco Na Uy: hook synth vui tới mức phải nhảy.', en: 'Norwegian nu-disco with a synth hook too cheerful to sit through.' } },
  ],
};
