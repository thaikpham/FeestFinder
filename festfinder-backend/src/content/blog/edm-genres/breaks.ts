import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, machine] = MEDIA.breaks;
const fig = (lang: 'vi' | 'en') => figure(machine,
  { vi: 'Máy trống Roland TR-808', en: 'A Roland TR-808 drum machine' },
  { vi: 'Roland TR-808, máy trống của "Planet Rock" và của cả dòng electro', en: 'The Roland TR-808, the drum machine of "Planet Rock" and of electro itself' }, lang);

export const breaks: PackPost = {
  key: 'edm-genres/breaks',
  slug: 'breaks',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'Breakbeat là gì? Electro, big beat, club và footwork',
    en: 'What is breakbeat? Electro, big beat, club and footwork',
  },
  excerpt: {
    vi: 'Breakbeat là nhạc điện tử dùng nhịp trống gãy thay cho kick 4/4, 110–140 BPM: electro từ New York, Miami bass, big beat, nu skool breaks. Lịch sử và 5 track.',
    en: 'Breakbeat is electronic music on broken drums instead of a 4/4 kick, 110–140 BPM: New York electro, Miami bass, big beat, nu skool breaks. With five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['breakbeat', 'electro'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '110–140; footwork là ngoại lệ ở 160', en: '110–140; footwork is the exception at 160' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Electro ở New York, đầu thập niên 1980', en: 'Electro in New York, early 1980s' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Trống gãy, kick lệch phách, snare ở phách 2 và 4', en: 'Broken drums, syncopated kicks, snare on 2 and 4' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'TR-808, break funk cắt từ đĩa, bass synth, vocoder', en: 'TR-808, funk breaks cut from records, synth bass, vocoder' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Afrika Bambaataa, The Chemical Brothers, Fatboy Slim, Adam Freeland, DJ Rashad', en: 'Afrika Bambaataa, The Chemical Brothers, Fatboy Slim, Adam Freeland, DJ Rashad' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'Hip-hop, jungle, drum & bass, UK garage', en: 'Hip-hop, jungle, drum & bass, UK garage' } },
  ],
  body: {
    vi: `**Breakbeat** (gọi tắt là breaks) là nhóm nhạc điện tử xây trên nhịp trống gãy, lấy từ các đoạn "break" của đĩa funk hoặc lập trình bằng máy trống, thay cho kick 4/4 đều đặn của house và techno. Nhánh này chạy chủ yếu ở 110–140 BPM, gồm electro, Miami bass, big beat, nu skool breaks, Baltimore và Jersey club, cùng footwork nhanh 160 BPM.

## Breakbeat nghe như thế nào?

- **Drums:** kick rơi lệch phách, snare thường ở phách 2 và 4, hi-hat và ghost note lấp vào giữa. Electro dùng trống TR-808 khô và máy móc; big beat dùng break funk nén thật to.
- **Bass:** synth bass ngắn, giật trong electro; sub 808 ngân dài trong Miami bass; bass acid hoặc méo trong big beat và nu skool breaks.
- **Melody & harmony:** ít giai điệu dài. Thay vào đó là riff synth, giọng vocoder, sample cũ, câu hô lặp lại.
- **Arrangement:** dựa trên câu 8 và 16 ô nhịp, hay ngắt trống đột ngột rồi quay lại. Big beat có cấu trúc gần bài rock, có cả đoạn cao trào.
- **Mix & master:** trống luôn đứng trước. Độ bẩn, độ méo là chủ ý.

## Lịch sử: từ The Bronx tới Brighton và Chicago

Đầu thập niên 1970 ở **The Bronx**, DJ Kool Herc nhận ra người nhảy chờ đúng đoạn trống của bản funk, nên anh dùng hai đĩa giống nhau để kéo dài đoạn đó. "Break" trở thành nền của hip-hop, và về sau của jungle, drum & bass lẫn breakbeat.

Năm 1982, Afrika Bambaataa & The Soulsonic Force cùng producer Arthur Baker và tay keyboard John Robie làm **"Planet Rock"**: giai điệu gợi tới Kraftwerk, trống TR-808, tiếng dàn nhạc từ synth Fairlight và lời rap Bronx. Đó là cột mốc của **electro**. Từ đây, Miami kéo dài tiếng kick 808 thành **Miami bass**, còn Orlando trộn break với trance và progressive thành **Florida breaks**.

Ở Anh, giữa thập niên 1990, DJ trộn break hip-hop với acid house và guitar thành **big beat**. Label Skint và đêm Big Beat Boutique ở Brighton là một trung tâm; The Chemical Brothers, The Prodigy và Fatboy Slim đưa nó lên bảng xếp hạng. Cùng thời gian, đêm Friction ở London của Rennie Pilgrem, Adam Freeland và Tayo mở ra **nu skool breaks**, gọn và nhiều sound design hơn.

Mỹ có một nhánh khác hẳn. **Baltimore club** đầu thập niên 1990 cắt break trên nền house 130 BPM, rồi sinh ra **Jersey club** ở Newark. Tại **Chicago**, các trận đấu nhảy đẩy ghetto house lên 160 BPM thành **footwork**; RP Boo, DJ Rashad và DJ Spinn là những người vẽ ra bản thiết kế.

${fig('vi')}

## 5 nghệ sĩ breaks nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Afrika Bambaataa | Mỹ | "Planet Rock" mở đầu electro. | [Wikipedia](${wiki('Afrika Bambaataa')}) |
| The Chemical Brothers | Anh | Big beat ở quy mô sân vận động. | [Wikipedia](${wiki('The Chemical Brothers')}) |
| Fatboy Slim | Anh | Sample, break và hook: big beat vui nhất. | [Wikipedia](${wiki('Fatboy Slim')}) |
| Adam Freeland | Anh | Gương mặt của nu skool breaks. | [Wikipedia](${wiki('Adam Freeland')}) |
| DJ Rashad | Mỹ | Đưa footwork Chicago ra thế giới với *Double Cup*. | [Wikipedia](${wiki('DJ Rashad')}) |

## Các sub-genre của breaks và electro

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Electro / Electro-funk | TR-808, vocoder, chất robot | 110–135 | Afrika Bambaataa, Egyptian Lover |
| Miami Bass / Freestyle | Kick 808 ngân dài; freestyle thêm vocal Latin | 115–135 | 2 Live Crew |
| Big Beat | Break nén to, riff rock, sample | 100–140 | The Chemical Brothers, Fatboy Slim |
| Nu Skool Breaks | Gọn, tối, nhiều sound design | 125–140 | Freeland, Rennie Pilgrem |
| Florida Breaks | Vui, bass nặng, nhiều vocal sample | Khoảng 130–140 | DJ Icey |
| Baltimore / Jersey Club | Vocal cắt nhỏ, kick chùm ba, nảy | 130–140 | Rod Lee, DJ Tameil |
| Footwork / Juke | Trống chùm ba, bass thưa, để đấu nhảy | 160 | DJ Rashad, RP Boo |

## Breakbeat khác drum & bass thế nào?

| Tiêu chí | Breakbeat | Drum & Bass |
| --- | --- | --- |
| BPM | 110–140 | 160–180 (thường 174) |
| Nhịp | Break ở tốc độ gần house, nhiều khoảng lắc | Break tua nhanh, dồn dập |
| Bass | Riff synth, acid, 808 | Sub lăn, reese bass |
| Nguồn gốc | Hip-hop và electro New York | Rave và jungle ở Anh, đầu thập niên 1990 |

## Cách nhận biết breakbeat khi nghe

1. **Đếm kick:** nếu kick không rơi đều cả bốn phách, bạn đang nghe nhịp gãy.
2. **Nghe tempo:** nhịp gãy ở tốc độ house là breaks; nhanh như chạy là drum & bass.
3. **Nghe chất trống:** trống máy khô kèm giọng robot là electro; trống thật nén to là big beat.
4. **Nghe vocal:** một chữ lặp lại liên tục trên kick chùm ba là Jersey club hoặc footwork.

## DJ mix breaks thế nào?

1. **Khớp snare trước.** Kick lệch phách khó nghe, nên DJ dựa vào snare ở phách 2 và 4 để canh nhịp.
2. **Cắt và scratch.** Dòng nhạc này đến từ hip-hop: cắt nhanh, backspin và lặp một đoạn break đều tự nhiên.
3. **Làm cầu nối.** Breaks 130 BPM chen giữa set house hoặc techno giúp sàn đổi cách nhảy mà không đổi tốc độ.
4. **Nhảy tempo bằng half-time.** Footwork 160 BPM có thể nối với nhạc 80 BPM, nên DJ dùng nó để đổi hướng giữa đêm.

## Nghe breaks ở đâu tại châu Á?

Breaks ít khi có đêm riêng; nó hay nằm trong set bass, techno hoặc đêm có cộng đồng nhảy đường phố. Nhật Bản là ngoại lệ, với một cộng đồng footwork gồm cả producer lẫn người nhảy từ thập niên 2010. Xem [lịch breakbeat](${nights('breakbeat', 'vi')}) và [lịch electro](${nights('electro', 'vi')}) trên FeestFinder, hoặc mở [nhánh breaks trên cây EDM](${branch('breaks', 'vi')}).

## Đọc tiếp

- [Drum & Bass là gì?](${guide('drum-and-bass', 'vi')}) Breakbeat tăng tốc tới 174 BPM.
- [Dubstep là gì?](${guide('dubstep', 'vi')}) Nhịp gãy kiểu Anh, chậm và nặng hơn.
- [Techno là gì?](${guide('techno', 'vi')}) Người anh em 4/4 cũng lớn lên từ electro.`,
    en: `**Breakbeat** (or simply breaks) is a family of electronic music built on broken drum patterns, lifted from the "breaks" of funk records or programmed on a drum machine, instead of the steady 4/4 kick of house and techno. Most of it runs at 110–140 BPM: electro, Miami bass, big beat, nu skool breaks, Baltimore and Jersey club, plus footwork at a rapid 160.

## What does breakbeat sound like?

- **Drums:** kicks fall off the beat, the snare usually holds 2 and 4, and hi-hats and ghost notes fill the gaps. Electro uses dry, robotic TR-808 drums; big beat squashes funk breaks until they roar.
- **Bass:** short, jerky synth bass in electro; long, ringing 808 kicks in Miami bass; acid or distorted lines in big beat and nu skool breaks.
- **Melody & harmony:** few long tunes. Expect synth riffs, vocoder voices, old samples and repeated shouts.
- **Arrangement:** built in phrases of 8 and 16 bars, with drums that stop dead and crash back in. Big beat is shaped almost like a rock song, climax included.
- **Mix & master:** the drums always come first. Dirt and distortion are there on purpose.

## History: from the Bronx to Brighton and Chicago

In the early 1970s in **the Bronx**, DJ Kool Herc noticed that dancers were waiting for the drum section of a funk record, so he used two copies to stretch it out. The "break" became the base of hip-hop, and later of jungle, drum & bass and breakbeat.

In 1982 Afrika Bambaataa & The Soulsonic Force, with producer Arthur Baker and keyboard player John Robie, made **"Planet Rock"**: melodies that echo Kraftwerk, TR-808 drums, an orchestra hit from a Fairlight synth and rhymes from the Bronx. It is the landmark of **electro**. From there Miami stretched the 808 kick into **Miami bass**, and Orlando mixed breaks with trance and progressive to get **Florida breaks**.

In mid-1990s Britain, DJs threw hip-hop breaks together with acid house and guitars and got **big beat**. The Skint label and the Big Beat Boutique night in Brighton were one centre of it; The Chemical Brothers, The Prodigy and Fatboy Slim took it to the charts. Around the same time the London night Friction, with Rennie Pilgrem, Adam Freeland and Tayo, opened the way for **nu skool breaks**, leaner and more focused on sound design.

America has a branch of its own. Early 1990s **Baltimore club** chopped breaks over 130 BPM house, and led to **Jersey club** in Newark. In **Chicago**, dance battles pushed ghetto house up to 160 BPM and turned it into **footwork**; RP Boo, DJ Rashad and DJ Spinn drew the blueprint.

${fig('en')}

## 5 breaks artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Afrika Bambaataa | US | "Planet Rock" opened the door to electro. | [Wikipedia](${wiki('Afrika Bambaataa')}) |
| The Chemical Brothers | UK | Big beat at stadium scale. | [Wikipedia](${wiki('The Chemical Brothers')}) |
| Fatboy Slim | UK | Samples, breaks and hooks: big beat at its most fun. | [Wikipedia](${wiki('Fatboy Slim')}) |
| Adam Freeland | UK | The face of nu skool breaks. | [Wikipedia](${wiki('Adam Freeland')}) |
| DJ Rashad | US | He took Chicago footwork to the world with *Double Cup*. | [Wikipedia](${wiki('DJ Rashad')}) |

## Breaks and electro sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Electro / Electro-funk | TR-808, vocoder, a robot feel | 110–135 | Afrika Bambaataa, Egyptian Lover |
| Miami Bass / Freestyle | A long 808 kick; freestyle adds Latin vocals | 115–135 | 2 Live Crew |
| Big Beat | Loud compressed breaks, rock riffs, samples | 100–140 | The Chemical Brothers, Fatboy Slim |
| Nu Skool Breaks | Lean, dark, heavy on sound design | 125–140 | Freeland, Rennie Pilgrem |
| Florida Breaks | Upbeat, bass-heavy, full of vocal samples | Around 130–140 | DJ Icey |
| Baltimore / Jersey Club | Chopped vocals, triplet kicks, bounce | 130–140 | Rod Lee, DJ Tameil |
| Footwork / Juke | Triplet drums, sparse bass, made for battles | 160 | DJ Rashad, RP Boo |

## Breakbeat vs drum & bass

| | Breakbeat | Drum & Bass |
| --- | --- | --- |
| BPM | 110–140 | 160–180 (often 174) |
| Rhythm | Breaks near house speed, with room to swing | Breaks sped up and rushing |
| Bass | Synth riffs, acid, 808 | Rolling sub, reese bass |
| Origin | New York hip-hop and electro | British rave and jungle, early 1990s |

## How to recognise breakbeat

1. **Count the kicks:** if they do not land evenly on all four beats, you are hearing a broken beat.
2. **Check the tempo:** a broken beat at house speed is breaks; one that sprints is drum & bass.
3. **Listen to the drums:** dry machine drums with a robot voice mean electro; loud, squashed live drums mean big beat.
4. **Listen to the voice:** one word repeated over triplet kicks means Jersey club or footwork.

## How do DJs mix breaks?

1. **Match the snare first.** Off-beat kicks are hard to follow, so DJs lock on to the snare on 2 and 4.
2. **Cut and scratch.** This music comes from hip-hop, so quick cuts, backspins and looped breaks feel natural.
3. **Use it as a bridge.** A run of 130 BPM breaks inside a house or techno set changes how people dance without changing the speed.
4. **Jump tempo by halves.** Footwork at 160 BPM fits over music at 80, which makes it a handy way to change direction mid-set.

## Where to hear breaks in Asia

Breaks rarely get a night of their own; they hide inside bass and techno sets, or in parties with a street-dance crowd. Japan is the exception, with a footwork community of producers and dancers since the 2010s. See [upcoming breakbeat nights](${nights('breakbeat', 'en')}) and [electro nights](${nights('electro', 'en')}) on FeestFinder, or open [the breaks branch of the EDM tree](${branch('breaks', 'en')}).

## Read next

- [What is drum & bass?](${guide('drum-and-bass', 'en')}) Breakbeats pushed up to 174 BPM.
- [What is dubstep?](${guide('dubstep', 'en')}) Britain's broken beat, slower and heavier.
- [What is techno?](${guide('techno', 'en')}) The 4/4 sibling that also grew up on electro.`,
  },
  faq: [
    { q: { vi: 'Breakbeat là gì?', en: 'What is breakbeat?' }, a: { vi: 'Breakbeat là nhạc điện tử dùng nhịp trống gãy, lấy từ đoạn trống của đĩa funk hoặc lập trình bằng máy trống, thay cho kick 4/4 đều. Phần lớn chạy ở 110–140 BPM.', en: 'Breakbeat is electronic music on broken drum patterns, taken from the drum sections of funk records or programmed on a drum machine, instead of a steady 4/4 kick. Most of it runs at 110–140 BPM.' } },
    { q: { vi: 'Electro và electro house có giống nhau không?', en: 'Is electro the same as electro house?' }, a: { vi: 'Không. Electro ra đời ở New York đầu thập niên 1980 với trống TR-808 lệch phách và giọng vocoder. Electro house là house 4/4 của thập niên 2000 với bass synth lớn; hai dòng chỉ giống nhau ở cái tên.', en: 'No. Electro began in early 1980s New York with syncopated TR-808 drums and vocoder voices. Electro house is 4/4 house from the 2000s with a big synth bass; the two mostly share a name.' } },
    { q: { vi: 'Big beat là gì?', en: 'What is big beat?' }, a: { vi: 'Big beat là dòng breakbeat của Anh thịnh hành khoảng 1995–1999: break hip-hop nén to, bass acid, riff rock và sample dễ nhớ. The Chemical Brothers, The Prodigy và Fatboy Slim là ba cái tên lớn nhất.', en: 'Big beat is the British breakbeat sound that peaked around 1995–1999: loud hip-hop breaks, acid bass, rock riffs and catchy samples. The Chemical Brothers, The Prodigy and Fatboy Slim are its three biggest names.' } },
    { q: { vi: 'Footwork và Jersey club khác nhau thế nào?', en: 'How are footwork and Jersey club different?' }, a: { vi: 'Footwork đến từ Chicago, chạy 160 BPM với trống chùm ba và bass thưa, làm cho các trận đấu nhảy. Jersey club đến từ Newark, khoảng 130–140 BPM, có kick chùm ba nảy và vocal cắt nhỏ.', en: 'Footwork comes from Chicago and runs at 160 BPM with triplet drums and sparse bass, made for dance battles. Jersey club comes from Newark, at about 130–140 BPM, with bouncing triplet kicks and chopped vocals.' } },
    { q: { vi: 'Người mới nên nghe breaks nào trước?', en: 'Where should a beginner start with breaks?' }, a: { vi: '"Planet Rock" để hiểu gốc rễ, "Block Rockin\' Beats" để có năng lượng, rồi "Feelin" của DJ Rashad khi muốn nghe một nhịp hoàn toàn khác.', en: '"Planet Rock" for the roots, "Block Rockin\' Beats" for the energy, then DJ Rashad\'s "Feelin" when you want a rhythm unlike any other.' } },
  ],
  sources: [
    { title: 'Classic tracks: Afrika Bambaataa & The Soulsonic Force, "Planet Rock"', url: 'https://www.soundonsound.com/techniques/classic-tracks-afrika-bambaataa-soulsonic-force-planet-rock', publisher: 'Sound On Sound' },
    { title: 'Key tracks: Arthur Baker on "Planet Rock"', url: 'https://daily.redbullmusicacademy.com/2013/04/key-tracks-arthur-baker-on-planet-rock', publisher: 'Red Bull Music Academy Daily' },
    { title: 'From Chicago to the world: how footwork crossed the globe', url: 'https://mixmag.net/feature/chicago-footwork-crossed-the-globe-london-160-bpm-unity-dancers-djs-interviews', publisher: 'Mixmag' },
    { title: 'Big beat: creating a dancefloor monster', url: 'https://www.inkl.com/news/big-beat-creating-a-dancefloor-monster', publisher: 'The Guardian (inkl)' },
    { title: 'Breakbeat', url: wiki('Breakbeat'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: '9J3lwZjHenA', artist: 'Afrika Bambaataa & The Soulsonic Force', title: 'Planet Rock', year: 1982, channel: 'Tommy Boy', note: { vi: 'TR-808, giai điệu kiểu Kraftwerk và rap Bronx: electro bắt đầu ở đây.', en: 'TR-808, Kraftwerk-style melody and Bronx rap: electro starts here.' } },
    { youtube: 'iTxOKsyZ0Lw', artist: 'The Chemical Brothers', title: "Block Rockin' Beats", year: 1997, channel: 'ChemicalBrothersVEVO', note: { vi: 'Bassline và break nén to: big beat ở đỉnh cao.', en: 'A monster bassline over crushed breaks: big beat at its peak.' } },
    { youtube: '0oMEuyhBkRo', artist: 'Freeland', title: 'We Want Your Soul', channel: 'Adam Freeland', note: { vi: 'Nu skool breaks sắc lạnh, châm biếm thế giới quảng cáo.', en: 'Sharp nu skool breaks with a jab at the advertising world.' } },
    { youtube: 'quUSjngSmN0', artist: 'Rod Lee', title: 'Dance My Pain Away', channel: 'Rod Lee - Topic', note: { vi: 'Baltimore club: break, hô đáp và một lời ca rất thật.', en: 'Baltimore club: breaks, call and response and a very honest lyric.' } },
    { youtube: 'G9rEiXtKTLc', artist: 'DJ Rashad feat. DJ Spinn & Taso', title: 'Feelin', year: 2013, channel: 'DJ Rashad - Topic', note: { vi: 'Footwork giàu soul từ album Double Cup.', en: 'Soulful footwork from the album Double Cup.' } },
  ],
};
