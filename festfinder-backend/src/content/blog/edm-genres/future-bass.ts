import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, artist] = MEDIA['future-bass'];
const fig = (lang: 'vi' | 'en') => figure(artist,
  { vi: 'Flume chơi nhạc trên sân khấu ngoài trời năm 2014', en: 'Flume playing an outdoor stage in 2014' },
  { vi: 'Flume năm 2014, producer người Úc đưa future bass ra đại chúng', en: 'Flume in 2014, the Australian producer who took future bass to a wide audience' }, lang);

export const futureBass: PackPost = {
  key: 'edm-genres/future-bass',
  slug: 'future-bass',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'Future bass là gì? Trap EDM, melodic bass và hyperpop',
    en: 'What is future bass? EDM trap, melodic bass and hyperpop',
  },
  excerpt: {
    vi: 'Future bass là nhạc điện tử ấm và giàu cảm xúc của thập niên 2010: hợp âm synth rung, vocal cắt nhỏ, drop half-time 130–150 BPM. Lịch sử, nghệ sĩ, 5 track.',
    en: 'Future bass is the warm, emotional electronic music of the 2010s: wobbling synth chords, chopped vocals and half-time drops at 130–150 BPM. With five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['future-bass'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '130–150 (cảm giác half-time 65–75)', en: '130–150 (a 65–75 half-time feel)' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Glasgow và Sydney, đầu thập niên 2010', en: 'Glasgow and Sydney, early 2010s' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Half-time: snare ở phách 3, hi-hat kiểu trap', en: 'Half-time: snare on beat 3, trap-style hi-hats' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Hợp âm saw detune rung theo LFO, vocal chop, sub 808', en: 'Detuned saw chords moved by an LFO, vocal chops, 808 subs' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Flume, San Holo, Illenium, RL Grime, Snail’s House', en: 'Flume, San Holo, Illenium, RL Grime, Snail’s House' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'Melodic dubstep, trap, electropop', en: 'Melodic dubstep, trap, electropop' } },
  ],
  body: {
    vi: `**Future bass** là dòng nhạc điện tử của thập niên 2010, lấy cấu trúc drop và nhịp half-time của dubstep, trap rồi thay bass gầm gừ bằng những hợp âm synth ấm, sáng và rung. Tempo thường ở 130–150 BPM nhưng nghe như 65–75. Cùng nhánh với nó là trap EDM, melodic bass, kawaii bass và hyperpop.

## Future bass nghe như thế nào?

- **Drums:** kick và snare thưa theo half-time, hi-hat chạy nhanh và lăn như trap, thêm tiếng vỗ tay và snap.
- **Bass:** sub 808 tròn đi theo hợp âm, đỡ cho lớp synth ở trên thay vì chiếm sân khấu.
- **Melody & harmony:** đây là linh hồn của bài. Nhiều sóng saw lệch tông nhẹ chồng thành hợp âm dày, rồi LFO mở và đóng filter hoặc âm lượng để tạo cảm giác "thở". **Vocal chop**, giọng hát cắt nhỏ và đổi cao độ, đóng vai lead.
- **Arrangement:** verse và build-up giống nhạc pop, rồi drop mở ra bằng hợp âm chứ không bằng tiếng gầm.
- **Mix & master:** sidechain rõ theo kick, dải cao lấp lánh, nhiều reverb nhưng vẫn to.

## Lịch sử: từ Glasgow và Sydney tới bảng xếp hạng pop

Khoảng năm 2010, hai producer Scotland là **Rustie** và **Hudson Mohawke** bắt đầu viết thứ bass sặc sỡ, nhiều synth, khác hẳn dubstep u tối ở London. Album *Glass Swords* (2011) của Rustie là một cột mốc sớm. Ở Sydney, **Flume** ra album đầu tay năm 2012, rồi năm 2013 bản remix "You & Me" của Disclosure trở thành bản thiết kế mà cả một thế hệ producer học theo.

Song song, năm 2012 là năm của **trap EDM**: TNGHT, RL Grime, Flosstradamus và Baauer đưa trống 808 của hip-hop miền Nam nước Mỹ lên sân khấu festival. Đầu năm 2013, trào lưu video đẩy "Harlem Shake" của Baauer lên hạng 1 Billboard Hot 100, đúng tuần bảng xếp hạng này bắt đầu tính lượt xem YouTube.

Lúc đầu nhiều người gọi future bass là "chill trap" hay "melodic trap". Năm 2016, cái tên mới thắng: "Closer" của The Chainsmokers, có thành viên Louis the Child cùng viết, đứng đầu nước Mỹ 12 tuần, còn album *Skin* của Flume sau đó nhận giải Grammy. Ở Nhật, Snail's House ra EP *Kirara* năm 2015 và mở ra **kawaii future bass**, sáng và ngọt như nhạc game.

Nhánh pop đi xa hơn nữa. Từ năm 2013, label PC Music của A. G. Cook cùng SOPHIE ở Anh phóng đại mọi thứ ngọt ngào, chói sáng của nhạc pop. Năm 2019, "Money Machine" của 100 gecs và một playlist của Spotify khiến cái tên **hyperpop** phổ biến, dù nhiều nghệ sĩ không nhận nhãn đó.

${fig('vi')}

## 5 nghệ sĩ future bass nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Flume | Úc | Người định hình future bass; *Skin* đoạt Grammy. | [Wikipedia](${wiki('Flume (musician)')}) |
| San Holo | Hà Lan | Hợp âm sáng pha guitar indie, rất dễ nghe. | [Wikipedia](${wiki('San Holo')}) |
| Illenium | Mỹ | Melodic bass cỡ sân vận động, nhiều vocal. | [Wikipedia](${wiki('Illenium')}) |
| Snail's House | Nhật Bản | Kawaii future bass, vui và ngọt. | [Wikipedia](${wiki("Snail's House")}) |
| SOPHIE | Anh | Âm thanh như nhựa và kim loại: nền móng của hyperpop. | [Wikipedia](${wiki('Sophie (musician)')}) |

## Các sub-genre quanh future bass

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Future Bass | Hợp âm saw rung, vocal chop, half-time | 130–150 | Flume, San Holo |
| Kawaii Future Bass | Tiếng game 8-bit, sáng, dễ thương | 130–150 trở lên | Snail's House |
| Melodic Bass | Vocal lớn, drop cảm xúc, gần melodic dubstep | 140–150 | Illenium |
| Trap EDM / Festival Trap | Sub 808, brass, drop nặng | 130–150 | Baauer, RL Grime |
| Hybrid Trap | Trap pha dubstep, gắt hơn | 140–150 | Thế hệ hybrid trap giữa 2010s |
| Electropop / Dance-pop | Bài hát pop trên nền điện tử | Đa dạng | The Chainsmokers |
| Hyperpop | Pop phóng đại, vocal xử lý mạnh, méo | Đa dạng | SOPHIE, 100 gecs |

## Future bass khác dubstep thế nào?

| Tiêu chí | Future bass | Dubstep |
| --- | --- | --- |
| Drop | Hợp âm rộng, ấm, có giai điệu | Bass gầm gừ hoặc wobble |
| Vocal | Thường có, cắt nhỏ làm lead | Ít, hoặc chỉ một câu hô |
| Nhịp | Half-time pha hi-hat trap | Half-time thưa, nặng |
| Cảm giác | Vui, tiếc nuối, bay bổng | Tối, mạnh, dồn lực |

## Cách nhận biết future bass khi nghe

1. **Nghe hợp âm ở drop:** nếu cả mảng synth phồng lên xẹp xuống như đang thở, đó là future bass.
2. **Tìm giọng hát bị cắt:** âm tiết ngắn, cao vút, chơi như một nhạc cụ.
3. **Đếm snare:** snare chỉ rơi ở phách 3, đầu gật chậm dù hi-hat chạy nhanh.
4. **Phân biệt với trap:** trap giữ sub 808 và khoảng trống; future bass lấp đầy bằng hợp âm.

## DJ mix future bass thế nào?

1. **Chọn theo tông.** Bài nào cũng đầy hợp âm, nên hai bài lệch tông sẽ chói ngay; mix đúng key quan trọng hơn ở techno.
2. **Chuyển ở build-up.** Cách quen thuộc là lấy vocal và build của bài này rồi thả vào drop của bài kia.
3. **Xen kẽ nặng và nhẹ.** Một drop trap hoặc dubstep giữa hai bài melodic giữ năng lượng cho sàn.
4. **Đổi tempo qua half-time.** 150 BPM half-time là 75, dễ nối với hip-hop, còn 87 BPM lại dẫn sang drum & bass.

## Nghe future bass ở đâu tại châu Á?

Châu Á là đất tốt của nhánh này: Nhật Bản có kawaii bass, còn K-pop đã đưa trap EDM vào nhạc của BigBang và Blackpink. Ở lễ hội, future bass thường nằm trên sân khấu bass hoặc trong set melodic bass của mainstage. Xem [lịch future bass sắp tới trên FeestFinder](${nights('future-bass', 'vi')}), hoặc mở [nhánh future bass trên cây EDM](${branch('future-bass', 'vi')}).

## Đọc tiếp

- [Dubstep là gì?](${guide('dubstep', 'vi')}) Nơi nhịp half-time và drop bắt đầu.
- [Mainstage EDM là gì?](${guide('mainstage-edm', 'vi')}) Âm thanh của sân khấu lớn mà future bass đứng cạnh.
- [EDM là gì?](${guide('edm', 'vi')}) Bức tranh chung của nhạc điện tử.`,
    en: `**Future bass** is the electronic music of the 2010s that took the drops and half-time beat of dubstep and trap and swapped the growling bass for warm, bright, pulsing synth chords. It usually runs at 130–150 BPM but feels like 65–75. EDM trap, melodic bass, kawaii bass and hyperpop sit on the same branch.

## What does future bass sound like?

- **Drums:** sparse half-time kick and snare, quick rolling trap hi-hats, plus claps and finger snaps.
- **Bass:** a round 808 sub that follows the chords, holding up the synths above it instead of taking over.
- **Melody & harmony:** the soul of the track. Several slightly detuned saw waves stack into a thick chord, then an LFO opens and closes a filter or the volume so it seems to breathe. **Vocal chops**, snippets of a voice moved up and down in pitch, act as the lead.
- **Arrangement:** verses and a build-up like a pop song, then a drop that opens with chords rather than a growl.
- **Mix & master:** obvious sidechain against the kick, sparkling highs, plenty of reverb, still loud.

## History: from Glasgow and Sydney to the pop charts

Around 2010 two Scottish producers, **Rustie** and **Hudson Mohawke**, began writing colourful, synth-heavy bass music, a world away from London's gloomy dubstep. Rustie's album *Glass Swords* (2011) is an early landmark. In Sydney, **Flume** released his debut album in 2012, and in 2013 his remix of Disclosure's "You & Me" became the blueprint a generation of producers studied.

At the same time, 2012 was the year of **EDM trap**: TNGHT, RL Grime, Flosstradamus and Baauer put the 808 drums of Southern US hip-hop on festival stages. In early 2013 a craze of home videos pushed Baauer's "Harlem Shake" to number one on the Billboard Hot 100, in the very week the chart began counting YouTube views.

At first many people called future bass "chill trap" or "melodic trap". In 2016 the new name won: The Chainsmokers' "Closer", co-written by a member of Louis the Child, spent 12 weeks at number one in the US, and Flume's album *Skin* went on to win a Grammy. In Japan, Snail's House released the EP *Kirara* in 2015 and opened up **kawaii future bass**, as bright and sweet as game music.

The pop side went further still. From 2013 A. G. Cook's PC Music label and SOPHIE, both in Britain, exaggerated everything sugary and shiny about pop. In 2019 "Money Machine" by 100 gecs and a Spotify playlist made the word **hyperpop** common, although many of the artists never accepted the label.

${fig('en')}

## 5 future bass artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Flume | Australia | He shaped the sound; *Skin* won a Grammy. | [Wikipedia](${wiki('Flume (musician)')}) |
| San Holo | Netherlands | Bright chords with indie guitar, easy to love. | [Wikipedia](${wiki('San Holo')}) |
| Illenium | US | Stadium-sized melodic bass with big vocals. | [Wikipedia](${wiki('Illenium')}) |
| Snail's House | Japan | Kawaii future bass, cheerful and sweet. | [Wikipedia](${wiki("Snail's House")}) |
| SOPHIE | UK | Sounds like plastic and metal: the foundation of hyperpop. | [Wikipedia](${wiki('Sophie (musician)')}) |

## Sub-genres around future bass

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Future Bass | Pulsing saw chords, vocal chops, half-time | 130–150 | Flume, San Holo |
| Kawaii Future Bass | 8-bit game sounds, bright and cute | 130–150 and up | Snail's House |
| Melodic Bass | Big vocals, emotional drops, close to melodic dubstep | 140–150 | Illenium |
| EDM Trap / Festival Trap | 808 subs, brass, heavy drops | 130–150 | Baauer, RL Grime |
| Hybrid Trap | Trap crossed with dubstep, harsher | 140–150 | The mid-2010s hybrid trap wave |
| Electropop / Dance-pop | Pop songs on electronic beats | Varies | The Chainsmokers |
| Hyperpop | Exaggerated pop, heavily processed vocals, distortion | Varies | SOPHIE, 100 gecs |

## Future bass vs dubstep

| | Future bass | Dubstep |
| --- | --- | --- |
| Drop | Wide, warm chords with a tune | Growling or wobbling bass |
| Vocals | Usually there, chopped into a lead | Few, or a single shout |
| Rhythm | Half-time with trap hi-hats | Sparse, heavy half-time |
| Feel | Joyful, wistful, floating | Dark, forceful, weighty |

## How to recognise future bass

1. **Listen to the chords in the drop:** if a whole wall of synth swells and shrinks as if breathing, it is future bass.
2. **Find the cut-up voice:** short, high syllables played like an instrument.
3. **Count the snare:** it lands only on beat 3, so your head nods slowly while the hi-hats race.
4. **Tell it from trap:** trap keeps the 808 and the empty space; future bass fills the space with chords.

## How do DJs mix future bass?

1. **Choose by key.** Every track is full of chords, so two that clash will hurt at once; harmonic mixing matters more here than in techno.
2. **Switch in the build-up.** A familiar move is to take one track's vocal and build, then land in another track's drop.
3. **Alternate heavy and light.** A trap or dubstep drop between two melodic tracks keeps the floor awake.
4. **Change tempo through half-time.** Half of 150 BPM is 75, close to hip-hop, while 87 BPM leads into drum & bass.

## Where to hear future bass in Asia

Asia suits this branch well: Japan has kawaii bass, and K-pop brought EDM trap into songs by BigBang and Blackpink. At festivals, future bass usually plays on the bass stage or inside a melodic bass set on the main stage. See [upcoming future bass nights on FeestFinder](${nights('future-bass', 'en')}), or open [the future bass branch of the EDM tree](${branch('future-bass', 'en')}).

## Read next

- [What is dubstep?](${guide('dubstep', 'en')}) Where the half-time beat and the drop began.
- [What is mainstage EDM?](${guide('mainstage-edm', 'en')}) The big-stage sound future bass stands beside.
- [What is EDM?](${guide('edm', 'en')}) The big picture of electronic music.`,
  },
  faq: [
    { q: { vi: 'Future bass là gì?', en: 'What is future bass?' }, a: { vi: 'Future bass là nhạc điện tử nổi lên trong thập niên 2010, dùng hợp âm synth ấm rung theo nhịp, vocal cắt nhỏ và nhịp half-time ở 130–150 BPM. Flume, San Holo và Illenium là những cái tên quen thuộc nhất.', en: 'Future bass is electronic music that rose in the 2010s, with warm, pulsing synth chords, chopped vocals and a half-time beat at 130–150 BPM. Flume, San Holo and Illenium are its best-known names.' } },
    { q: { vi: 'Future bass bao nhiêu BPM?', en: 'What BPM is future bass?' }, a: { vi: 'Thường 130–150 BPM, nhưng snare ở phách 3 làm nhạc có cảm giác như 65–75 BPM. Một số bản kawaii nhanh hơn.', en: 'Usually 130–150 BPM, but the snare on beat 3 makes it feel like 65–75 BPM. Some kawaii tracks go faster.' } },
    { q: { vi: 'Trap EDM khác trap hip-hop thế nào?', en: 'How is EDM trap different from hip-hop trap?' }, a: { vi: 'Trap hip-hop là nền cho rapper, đến từ miền Nam nước Mỹ. Trap EDM mượn trống 808 và hi-hat đó nhưng thêm build-up và drop của nhạc festival, thường không có lời rap dài.', en: 'Hip-hop trap is a backing for rappers and comes from the US South. EDM trap borrows the 808s and hi-hats but adds festival build-ups and drops, usually with no long verses.' } },
    { q: { vi: 'Hyperpop là gì?', en: 'What is hyperpop?' }, a: { vi: 'Hyperpop là nhạc pop được phóng đại: synth chói, vocal kéo cao và chỉnh mạnh, méo tiếng, hook rất ngắn. Nó bắt nguồn từ PC Music và SOPHIE ở Anh trong thập niên 2010, rồi phổ biến với 100 gecs từ năm 2019.', en: 'Hyperpop is pop turned up to an extreme: blinding synths, pitched and heavily tuned vocals, distortion and very short hooks. It goes back to PC Music and SOPHIE in 2010s Britain and spread with 100 gecs from 2019.' } },
    { q: { vi: 'Người mới nên nghe future bass nào trước?', en: 'Where should a beginner start with future bass?' }, a: { vi: '"Light" của San Holo là lối vào nhẹ nhàng nhất. Sau đó nghe "Holdin On" của Flume để hiểu gốc rễ và Illenium nếu thích vocal lớn.', en: 'San Holo\'s "Light" is the gentlest way in. Then try Flume\'s "Holdin On" for the roots, and Illenium if you like big vocals.' } },
  ],
  sources: [
    { title: 'Future bass: get familiar with EDM’s sound of 2017', url: 'https://www.rollingstone.com/music/features/future-bass-get-familiar-with-edms-sound-of-2017-w466963', publisher: 'Rolling Stone' },
    { title: 'The Number Ones: Baauer’s "Harlem Shake"', url: 'https://www.stereogum.com/2252694/the-number-ones-baauers-harlem-shake/columns/the-number-ones', publisher: 'Stereogum' },
    { title: 'Label to genre: what is PC Music?', url: 'https://articles.roland.com/label-to-genre-what-is-pc-music/', publisher: 'Roland Articles' },
    { title: 'Future bass', url: wiki('Future bass'), publisher: 'Wikipedia' },
    { title: 'EDM trap music', url: wiki('EDM trap music'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: 'aynV4UOU-As', artist: 'Flume', title: 'Holdin On', year: 2012, channel: 'Flume', note: { vi: 'Vocal soul cắt nhỏ trên hợp âm rung: future bass lúc còn chưa có tên.', en: 'Chopped soul vocals over pulsing chords: future bass before it had a name.' } },
    { youtube: 'qV0LHCHf-pE', artist: 'Baauer', title: 'Harlem Shake', year: 2012, channel: 'Mad Decent', note: { vi: 'Bản trap EDM đi từ mạng xã hội lên hạng 1 nước Mỹ.', en: 'The EDM trap record that went from a meme to number one in the US.' } },
    { youtube: 'uOFTqVi-qp4', artist: 'San Holo', title: 'Light', year: 2016, channel: 'SanHoloVEVO', note: { vi: 'Hợp âm sáng, giai điệu biết hát: cánh cửa dễ nhất cho người mới.', en: 'Bright chords and a melody that sings: the easiest door for newcomers.' } },
    { youtube: '3nlSDxvt6JU', artist: "Snail's House", title: 'Pixel Galaxy', year: 2017, channel: "Ujico*/Snail's House", note: { vi: 'Kawaii future bass: tiếng game, vui và lấp lánh.', en: 'Kawaii future bass: game sounds, joyful and sparkling.' } },
    { youtube: 'PB5tnokRFS0', artist: 'SOPHIE', title: 'Immaterial', year: 2018, channel: 'SOPHIE - Topic', note: { vi: 'Pop được đẩy tới cực điểm: nền móng của hyperpop.', en: 'Pop pushed to its limit: a foundation of hyperpop.' } },
  ],
};
