import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, knuckles] = MEDIA.house;
const fig = (lang: 'vi' | 'en') => figure(knuckles,
  { vi: 'Frankie Knuckles đứng sau bàn DJ trong một club ở Amsterdam năm 2012', en: 'Frankie Knuckles behind the decks in an Amsterdam club in 2012' },
  { vi: 'Frankie Knuckles chơi ở club Sugar Factory dịp Amsterdam Dance Event 2012', en: 'Frankie Knuckles at the Sugar Factory club during Amsterdam Dance Event 2012' }, lang);

export const house: PackPost = {
  key: 'edm-genres/house',
  slug: 'house',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'House là gì? BPM, nguồn gốc Chicago và các sub-genre',
    en: 'What is house music? BPM, Chicago roots and sub-genres',
  },
  excerpt: {
    vi: 'House ra đời ở Chicago đầu thập niên 1980: kick 4/4, chord ấm, vocal soul, 118–130 BPM. Lịch sử, deep house, tech house, afro house, 5 nghệ sĩ và 5 track.',
    en: 'House was born in Chicago in the early 1980s: a 4/4 kick, warm chords, soul vocals, 118–130 BPM. Its history, deep, tech and afro house, five artists, five tracks.',
  },
  // The DJ stands in the lower left of the picture: the framing keeps them in a wide box (lib/frame.ts).
  cover: { url: `${cover.url}#ff=34,84,1.35`, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['house', 'deep-house', 'tech-house', 'progressive-house', 'afro-house', 'organic-house'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '118–130 (deep house 118–125, tech house 124–128)', en: '118–130 (deep house 118–125, tech house 124–128)' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Chicago, Mỹ · đầu thập niên 1980', en: 'Chicago, USA · early 1980s' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Kick 4/4 four-on-the-floor, clap ở phách 2 và 4, hi-hat mở ở off-beat', en: 'Four-on-the-floor 4/4 kick, claps on 2 and 4, open hi-hats on the off-beat' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Drum machine TR-808/TR-909, piano, chord ấm, vocal soul và gospel', en: 'TR-808/TR-909 drum machines, piano, warm chords, soul and gospel vocals' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Frankie Knuckles, Larry Heard, Marshall Jefferson, Masters at Work', en: 'Frankie Knuckles, Larry Heard, Marshall Jefferson, Masters at Work' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'Disco, techno, UK garage, bass house', en: 'Disco, techno, UK garage, bass house' } },
  ],
  body: {
    vi: `**House** là dòng nhạc nhảy điện tử ra đời trong các club của người da đen và cộng đồng queer ở Chicago (Mỹ) đầu thập niên 1980, khi DJ dùng drum machine làm lại disco. House chạy ở 118–130 BPM, với kick đều trên mọi phách, chord ấm và giọng hát soul.

Gần như mọi dòng EDM ngày nay đều mang dấu của house: hiểu nó trước, các dòng khác sẽ dễ nghe ra hơn.

## House nghe như thế nào?

- **Kick & drums:** kick four-on-the-floor, clap hoặc snare ở phách 2 và 4, hi-hat mở xen giữa các kick. Chính hi-hat đó làm hông bạn tự lắc. Bộ âm kinh điển là Roland TR-808 và TR-909.
- **Bass:** tròn, có giai điệu, thường nhấn lệch khỏi kick để tạo độ nảy. Bass của house "hát" cùng bài thay vì chỉ rung phía dưới.
- **Melody & harmony:** đây là chỗ house khác techno nhất. Chord jazz, piano, organ, và giọng hát gốc soul, gospel, disco.
- **Arrangement:** groove vào sớm và ở lại. Layer thêm bớt từng 8 hoặc 16 bar, có breakdown nhưng ít khi có drop kiểu lễ hội.
- **Mix & master:** ấm và gọn, kick và bass đứng trước, sidechain nhẹ để bass thở theo kick.

## Lịch sử: từ một club ở Chicago ra cả thế giới

Cuối thập niên 1970, disco bị quay lưng ở Mỹ. Ngày 12 tháng 7 năm 1979, một thùng đĩa disco bị cho nổ ngay trên sân bóng chày Comiskey Park ở Chicago, sự kiện sau này gọi là Disco Demolition Night. Nhưng cũng ở thành phố ấy, có một nơi người ta vẫn nhảy: **the Warehouse**, club mở năm 1977 của Robert Williams, nơi khách phần lớn là người da đen và Latin đồng tính. DJ chính là **Frankie Knuckles**, vừa chuyển từ New York tới. Theo cách kể phổ biến nhất, tên "house" lấy từ tên club này.

Ở đó Knuckles chơi disco, soul và nhạc điện tử châu Âu, kéo dài những đoạn hợp sàn nhất. Cuối năm 1982 ông rời the Warehouse để mở club Power Plant, và bắt đầu đưa drum machine vào set. Club cũ thành Music Box, nơi **Ron Hardy** chơi cứng và cuồng nhiệt hơn. Những người trẻ trong các club ấy về nhà tự làm nhạc bằng máy rẻ tiền. Năm 1984, **Jesse Saunders** và Vince Lawrence phát hành "On & On", thường được xem là một trong những đĩa house đầu tiên được bán ra.

${fig('vi')}

Vài năm sau đó định hình gần hết những gì house có hôm nay:

- **1986:** Larry Heard, dưới tên Mr. Fingers, làm "Can You Feel It" chỉ với synth Juno-60 và trống TR-909, mở đường cho **deep house**. Cùng năm, "Move Your Body" của **Marshall Jefferson** đưa piano lên phía trước.
- **1987:** Phuture phát hành "Acid Tracks", tiếng Roland TB-303 bị vặn méo thành **acid house**. Frankie Knuckles làm lại "Your Love" của Jamie Principle. Năm 2026, Thư viện Quốc hội Mỹ đưa cả bản 1986 lẫn bản 1987 vào danh mục ghi âm quốc gia.
- **Tháng 1 năm 1987:** "Jack Your Body" của Steve "Silk" Hurley đứng đầu bảng xếp hạng Anh hai tuần. House thành nhạc của cả châu Âu.

Thập niên 1990, New York có **Masters at Work** và chất Latin, soul; Anh có progressive house và tech house; Paris có French house với Daft Punk; Nam Phi bắt đầu dựng nên afro house. Năm 2013, album *Settle* của **Disclosure** đứng đầu bảng xếp hạng Anh và đưa house trở lại với một thế hệ mới.

## 5 nghệ sĩ house nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Frankie Knuckles | Mỹ | "Godfather of House", DJ chính của the Warehouse, Grammy Remixer of the Year năm 1997. | [Wikipedia](${wiki('Frankie Knuckles')}) |
| Larry Heard (Mr. Fingers) | Mỹ | Người mở đường cho deep house: ít nốt, nhiều cảm xúc. | [Wikipedia](${wiki('Larry Heard')}) |
| Masters at Work | Mỹ | Louie Vega và Kenny "Dope" Gonzalez, chất Latin và soul của New York. | [Wikipedia](${wiki('Masters at Work')}) |
| Disclosure | Anh | Hai anh em nối house Chicago với UK garage và pop. | [Wikipedia](${wiki('Disclosure (band)')}) |
| Peggy Gou | Hàn Quốc | DJ sinh ở Incheon, sống ở Berlin, lập label Gudu Records năm 2019. | [Wikipedia](${wiki('Peggy Gou')}) |

## Các sub-genre của house

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Chicago House | Gốc của house: trống 909, piano, hơi disco | 120–130 | Marshall Jefferson |
| Acid House | Tiếng TB-303 "squelch" làm nhân vật chính | 120–130 | Phuture |
| Deep House | Chậm, ấm, chord jazz, bass tròn | 118–125 | Larry Heard |
| Progressive House | Build chậm, nhiều layer, giai điệu dài | 125–130 | Sasha & John Digweed |
| Tech House | Bassline gọn, percussion dày, nghiêng về techno | 124–128 | Fisher |
| Afro House | Nhiều percussion, nhịp và giọng hát châu Phi | 118–125 | Black Coffee |

Có ba nhánh lớn đã đủ khác để có bài riêng: [bass house](${guide('bass-house', 'vi')}) với bass gầm gừ, [mainstage EDM](${guide('mainstage-edm', 'vi')}) của các lễ hội và [bounce](${guide('bounce', 'vi')}) với bass nảy off-beat.

## House khác techno và UK garage thế nào?

| Tiêu chí | House | Techno | UK garage |
| --- | --- | --- | --- |
| Nguồn gốc | Chicago, đầu thập niên 1980 | Detroit, giữa thập niên 1980 | London, đầu thập niên 1990 |
| BPM | 118–130 | 120–150 | 130–140 |
| Kick | Đủ bốn phách, có độ nảy | Đủ bốn phách, thẳng và nặng | 2-step bỏ bớt kick, nhịp bước hụt |
| Cảm giác | Ấm, soulful, nhún nhảy | Thôi miên, máy móc, tối | Lắc lư, mượt, chất R&B |
| Vocal | Nhiều, gốc soul và gospel | Ít | Nhiều, hay bị cắt nhỏ |

## Cách nhận biết house khi nghe

1. **Đếm kick:** bốn cú đều nhau mỗi ô nhịp, không bỏ phách nào.
2. **Tìm hi-hat mở:** tiếng "tss" rơi đúng giữa hai cú kick.
3. **Nghe phần trên:** có chord ấm, piano hay giọng hát soul thì gần như chắc chắn là house.
4. **Để ý cơ thể:** nếu hông chuyển động trước cả đầu, đó là groove của house.

## DJ mix house thế nào?

House là dòng nhạc hợp nhất để tập mix: tempo vừa phải, kick rõ, đầu và cuối bài thường có 16 hoặc 32 bar chỉ có trống.

1. **Tập khớp nhịp bằng house trước.** Kick đều giúp bạn nghe ra ngay khi hai bài lệch nhau. Bài [beatmatch bằng tai](${guide('beatmatch-bang-tai', 'vi')}) đi từng bước.
2. **Để ý key.** House nhiều chord và giọng hát nên hai bài lệch tông sẽ chói tai hơn techno. Xem [harmonic mixing](${guide('harmonic-mixing', 'vi')}).
3. **Đừng chồng hai giọng hát.** Đưa bài mới vào ở đoạn không lời, hoặc chờ câu hát kết thúc.
4. **Đổi bass ở đầu phrase.** Cắt bass bài mới bằng EQ, rồi đổi hai đường bass đúng phách đầu của một đoạn 16 bar.

## Nghe house ở đâu tại châu Á?

House có mặt trong phần lớn các club điện tử ở TP.HCM, Hà Nội, Seoul, Osaka và Singapore, từ quán bar nhỏ tới sàn lớn. Xem [lịch house sắp tới trên FeestFinder](${nights('house', 'vi')}), mở [nhánh House trên cây EDM](${branch('house', 'vi')}) để nghe bản kinh điển và học nhịp, hoặc chọn chỗ đi từ [danh sách club EDM ở châu Á](${guide('club-edm-chau-a', 'vi')}).

## Đọc tiếp

- [Playlist house](${guide('playlist-house', 'vi')}) 12 bài từ Chicago 1986 tới afro house 2026.
- [Techno là gì?](${guide('techno', 'vi')}) Người anh em máy móc hơn, từ Detroit.
- [UK garage là gì?](${guide('uk-garage', 'vi')}) Khi London tăng tốc garage house của Mỹ.
- [Retro là gì?](${guide('retro', 'vi')}) Disco và synth, thứ có trước house.`,
    en: `**House** is electronic dance music born in the Black and queer clubs of Chicago, USA, in the early 1980s, when DJs used drum machines to stretch and rebuild disco records. It runs at 118–130 BPM, with a kick on every beat, warm chords and soulful vocals.

Almost every style of EDM today carries some house in it: learn this one first and the others are easier to hear.

## What does house music sound like?

- **Kick & drums:** a four-on-the-floor kick, a clap or snare on beats 2 and 4, and an open hi-hat between the kicks. That hi-hat is what gets your hips moving. The Roland TR-808 and TR-909 are the classic palette.
- **Bass:** round and melodic, often landing around the kick rather than on it, which gives the bounce. A house bassline sings along with the track instead of only rumbling underneath.
- **Melody & harmony:** this is where house parts ways with techno. Jazzy chords, piano, organ, and voices rooted in soul, gospel and disco.
- **Arrangement:** the groove arrives early and stays. Layers come and go every 8 or 16 bars; there are breakdowns, but seldom a festival-style drop.
- **Mix & master:** warm and tidy, kick and bass up front, with light sidechain so the bass breathes with the kick.

## History: from one Chicago club to the world

By the end of the 1970s America had turned on disco. On 12 July 1979 a crate of disco records was blown up on the field at Comiskey Park, Chicago's baseball stadium, an event remembered as Disco Demolition Night. In the same city, though, one place kept dancing: **the Warehouse**, a club opened in 1977 by Robert Williams, whose crowd was mostly Black and Latino gay men. Its resident DJ was **Frankie Knuckles**, newly arrived from New York. By most tellings, house is named after that club.

There Knuckles played disco, soul and European electronic records, stretching the parts that worked best on the floor. In late 1982 he left to open his own club, the Power Plant, and began to bring a drum machine into his sets. The old club became the Music Box, where **Ron Hardy** played harder and more frenzied. Young people from those rooms went home and made their own records on cheap machines. In 1984 **Jesse Saunders** and Vince Lawrence released "On & On", widely regarded as one of the first house records sold on vinyl.

${fig('en')}

The next few years set out nearly everything house is today:

- **1986:** Larry Heard, as Mr. Fingers, made "Can You Feel It" with only a Juno-60 synth and a TR-909, opening the way to **deep house**. The same year **Marshall Jefferson**'s "Move Your Body" put the piano up front.
- **1987:** Phuture released "Acid Tracks", the sound of a Roland TB-303 twisted out of shape, and **acid house** had its record. Frankie Knuckles reworked Jamie Principle's "Your Love". In 2026 the Library of Congress added both the 1986 and 1987 versions to the US National Recording Registry.
- **January 1987:** Steve "Silk" Hurley's "Jack Your Body" spent two weeks at number one in the UK. House now belonged to Europe too.

In the 1990s New York had **Masters at Work** and a Latin, soulful touch; Britain had progressive house and tech house; Paris had French house and Daft Punk; and South Africa began to build afro house. In 2013 **Disclosure**'s album *Settle* topped the UK chart and brought house back to a new generation.

## 5 house artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Frankie Knuckles | USA | The "Godfather of House", resident at the Warehouse, Grammy Remixer of the Year in 1997. | [Wikipedia](${wiki('Frankie Knuckles')}) |
| Larry Heard (Mr. Fingers) | USA | The pioneer of deep house: few notes, a lot of feeling. | [Wikipedia](${wiki('Larry Heard')}) |
| Masters at Work | USA | Louie Vega and Kenny "Dope" Gonzalez, New York's Latin and soulful side. | [Wikipedia](${wiki('Masters at Work')}) |
| Disclosure | UK | Two brothers who joined Chicago house to UK garage and pop. | [Wikipedia](${wiki('Disclosure (band)')}) |
| Peggy Gou | South Korea | Born in Incheon, based in Berlin, she founded Gudu Records in 2019. | [Wikipedia](${wiki('Peggy Gou')}) |

## House sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Chicago House | The source: 909 drums, piano, a touch of disco | 120–130 | Marshall Jefferson |
| Acid House | The squelch of the TB-303 takes the lead | 120–130 | Phuture |
| Deep House | Slower and warm, jazzy chords, round bass | 118–125 | Larry Heard |
| Progressive House | Slow builds, many layers, long melodies | 125–130 | Sasha & John Digweed |
| Tech House | Tight basslines, dense percussion, leaning to techno | 124–128 | Fisher |
| Afro House | Rich percussion, African rhythms and voices | 118–125 | Black Coffee |

Three big offshoots have grown different enough to have guides of their own: [bass house](${guide('bass-house', 'en')}) with its growling low end, the [mainstage EDM](${guide('mainstage-edm', 'en')}) of the festivals, and [bounce](${guide('bounce', 'en')}) with its off-beat bass.

## House vs techno vs UK garage

| | House | Techno | UK garage |
| --- | --- | --- | --- |
| Origin | Chicago, early 1980s | Detroit, mid-1980s | London, early 1990s |
| BPM | 118–130 | 120–150 | 130–140 |
| Kick | On all four beats, with bounce | On all four beats, straight and heavy | 2-step drops some kicks, so the beat skips |
| Feel | Warm, soulful, bouncy | Hypnotic, mechanical, dark | Swinging, smooth, full of R&B |
| Vocals | Plenty, from soul and gospel | Few | Plenty, often chopped |

## How to recognise house

1. **Count the kicks:** four even hits in every bar, none missing.
2. **Find the open hi-hat:** a "tss" exactly halfway between two kicks.
3. **Listen to what sits on top:** warm chords, a piano or a soul voice almost always mean house.
4. **Notice your body:** if your hips move before your head does, that is the house groove.

## How do DJs mix house?

House is the best place to learn mixing: a moderate tempo, a clear kick, and 16 or 32 bars of drums alone at the start and end of most tracks.

1. **Learn to match beats on house first.** With a steady kick you hear at once when two tracks drift apart. Our lesson on [beatmatching by ear](${guide('beatmatch-bang-tai', 'en')}) goes step by step.
2. **Mind the key.** House is full of chords and voices, so two tracks in clashing keys hurt more than they would in techno. See [harmonic mixing](${guide('harmonic-mixing', 'en')}).
3. **Never stack two singers.** Bring the new track in over an instrumental passage, or wait for the line to finish.
4. **Swap the bass on the phrase.** Cut the bass of the incoming track with the EQ, then trade basslines on the first beat of a 16-bar section.

## Where to hear house in Asia

House plays in most electronic clubs in Ho Chi Minh City, Hanoi, Seoul, Osaka and Singapore, from small bars to big rooms. See [upcoming house nights on FeestFinder](${nights('house', 'en')}), open [the House branch of the EDM tree](${branch('house', 'en')}) to hear its classic and learn its beat, or pick a room from our [guide to EDM clubs in Asia](${guide('club-edm-chau-a', 'en')}).

## Read next

- [House playlist](${guide('playlist-house', 'en')}) Twelve tracks from Chicago in 1986 to afro house in 2026.
- [What is techno?](${guide('techno', 'en')}) The more mechanical sibling from Detroit.
- [What is UK garage?](${guide('uk-garage', 'en')}) What happened when London sped up American garage house.
- [What is retro?](${guide('retro', 'en')}) Disco and synths, the music that came before house.`,
  },
  faq: [
    { q: { vi: 'House là gì?', en: 'What is house music?' }, a: { vi: 'House là dòng nhạc nhảy điện tử ra đời ở Chicago đầu thập niên 1980, phát triển từ disco. Đặc trưng là kick đều trên mọi phách, hi-hat mở ở off-beat, chord ấm và giọng hát soul, chạy ở 118–130 BPM.', en: 'House is electronic dance music born in Chicago in the early 1980s out of disco. Its marks are a kick on every beat, open hi-hats on the off-beat, warm chords and soulful vocals at 118–130 BPM.' } },
    { q: { vi: 'House bao nhiêu BPM?', en: 'What BPM is house music?' }, a: { vi: 'Thường 118–130 BPM. Deep house và afro house ở khoảng 118–125, tech house 124–128, progressive house 125–130.', en: 'Usually 118–130 BPM. Deep house and afro house sit around 118–125, tech house at 124–128 and progressive house at 125–130.' } },
    { q: { vi: 'Vì sao gọi là "house"?', en: 'Why is it called house?' }, a: { vi: 'Theo cách kể phổ biến nhất, tên này lấy từ the Warehouse, club ở Chicago mở năm 1977, nơi Frankie Knuckles là DJ chính.', en: 'By most tellings the name comes from the Warehouse, the Chicago club opened in 1977 where Frankie Knuckles was the resident DJ.' } },
    { q: { vi: 'House khác techno thế nào?', en: 'What is the difference between house and techno?' }, a: { vi: 'Cả hai đều có kick 4/4. House ra đời ở Chicago, ấm, nhiều chord và giọng hát gốc soul, disco. Techno ra đời ở Detroit, máy móc, tối giản hơn và có thể nhanh hơn nhiều, tới 150 BPM.', en: 'Both have a 4/4 kick. House came from Chicago and is warm, with chords and vocals rooted in soul and disco. Techno came from Detroit, is more mechanical and minimal, and can run much faster, up to 150 BPM.' } },
    { q: { vi: 'Deep house khác tech house thế nào?', en: 'What is the difference between deep house and tech house?' }, a: { vi: 'Deep house chậm và ấm, dựa vào chord jazz và bass tròn, hợp lúc đầu đêm. Tech house nhanh hơn một chút, ít chord, sống nhờ bassline gọn và percussion dày, hợp giờ cao điểm.', en: 'Deep house is slower and warm, built on jazzy chords and a round bass, and suits the early hours. Tech house is a little faster, with fewer chords, driven by a tight bassline and dense percussion, and suits peak time.' } },
    { q: { vi: 'Vinahouse có phải là house không?', en: 'Is Vinahouse a kind of house?' }, a: { vi: 'Vinahouse lớn lên từ nhạc sàn Việt Nam remix trên nền house nên vẫn giữ kick 4/4, nhưng nhanh hơn, có thể tới 140 BPM, drop nặng và dùng hook nhạc Việt. FeestFinder xếp nó vào nhánh global bass.', en: 'Vinahouse grew out of Vietnamese club remixes built on house, so it keeps the 4/4 kick, but it is faster, reaching 140 BPM, with heavy drops and V-pop hooks. FeestFinder places it in the global bass branch.' } },
  ],
  sources: [
    { title: 'House music', url: wiki('House music'), publisher: 'Wikipedia' },
    { title: 'A Timeline Of House Music: Key Moments, Artists & Tracks', url: 'https://www.grammy.com/news/house-music-timeline-important-artists-songs-moments/', publisher: 'Recording Academy / GRAMMY' },
    { title: 'History of House', url: 'https://timeline.carnegiehall.org/genres/house', publisher: 'Carnegie Hall' },
    { title: 'Sound Behind the Song: "Can You Feel It" by Mr. Fingers', url: 'https://articles.roland.com/can-you-feel-it-mr-fingers/', publisher: 'Roland' },
    { title: 'National Recording Registry Inducts Sounds of Taylor Swift, Beyoncé, The Go-Go’s, Vince Gill, Weezer, Reba McEntire and More', url: 'https://newsroom.loc.gov/news/national-recording-registry-inducts-sounds-of-taylor-swift--beyonc---the-go-go-s--vince-gill--weezer/s/bc258688-e655-4ffb-9f91-f32b94956f36', publisher: 'Library of Congress' },
    { title: 'House Music BPM: The Ultimate Guide For DJs', url: 'https://www.zipdj.com/blog/house-music-bpm', publisher: 'ZipDJ' },
  ],
  tracks: [
    { youtube: 'ef868Dctwkg', artist: 'Jesse Saunders', title: 'On & On', year: 1984, channel: 'Jesse Saunders - Topic', note: { vi: 'Một trong những đĩa house đầu tiên: trống máy và một bassline lặp, thô mà vẫn kéo người ta ra sàn.', en: 'One of the first house records: a drum machine and a looping bassline, rough and still made to move to.' } },
    { youtube: 'p2XxyBViBog', artist: 'Mr. Fingers (Larry Heard)', title: 'Can You Feel It', year: 1986, channel: 'Mr. Fingers - Topic', note: { vi: 'Khởi điểm của deep house: một synth, một drum machine, rất nhiều cảm xúc.', en: 'Where deep house starts: one synth, one drum machine, a great deal of feeling.' } },
    { youtube: 'ottFhv0zD_8', artist: 'Frankie Knuckles', title: 'Your Love', year: 1987, channel: 'Frankie Knuckles - Topic', note: { vi: 'Arpeggio quay vòng dưới giọng Jamie Principle, bản kinh điển của Chicago.', en: 'An arpeggio turning under Jamie Principle’s voice: the Chicago classic.' } },
    { youtube: '_KztNIg4cvE', artist: 'Crystal Waters', title: "Gypsy Woman (She's Homeless)", year: 1991, channel: 'CrystalWatersVEVO', note: { vi: 'Câu hook "la da dee" và tiếng organ đưa house vào top 10 của Mỹ.', en: 'A "la da dee" hook and an organ riff that took house into the US top ten.' } },
    { youtube: 'WLxyfzoPxyQ', artist: 'Disclosure', title: 'When A Fire Starts To Burn', year: 2013, channel: 'DisclosureVEVO', note: { vi: 'House của thế hệ 2010: sample giọng nói, bass nảy, groove không nghỉ.', en: 'House for the 2010s: a spoken sample, a bouncing bass, a groove that never rests.' } },
  ],
};
