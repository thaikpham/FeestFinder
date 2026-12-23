import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, stage] = MEDIA.hardcore;
const fig = (lang: 'vi' | 'en') => figure(stage,
  { vi: 'Sân khấu Masters of Hardcore 2017', en: 'The stage of Masters of Hardcore 2017' },
  { vi: 'Masters of Hardcore 2017, "The Skull Dynasty": hardcore Hà Lan trong nhà thi đấu lớn', en: 'Masters of Hardcore 2017, "The Skull Dynasty": Dutch hardcore fills an arena' }, lang);

export const hardcore: PackPost = {
  key: 'edm-genres/hardcore',
  slug: 'hardcore',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'Hardcore techno là gì? Gabber, frenchcore, happy hardcore',
    en: 'What is hardcore techno? Gabber, frenchcore, happy hardcore',
  },
  excerpt: {
    vi: 'Hardcore techno là nhánh nhanh và nặng nhất của EDM, từ 150 tới hơn 300 BPM, kick méo. Gabber Rotterdam, frenchcore, happy hardcore: lịch sử và 5 track.',
    en: 'Hardcore techno is the fastest, heaviest branch of EDM, from 150 to over 300 BPM on distorted kicks. Rotterdam gabber, frenchcore, happy hardcore, five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['hardcore', 'gabber', 'hard-dance'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '150 tới hơn 300; phần lớn 160–200', en: '150 to over 300; mostly 160–200' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Gabber ở Rotterdam, đầu thập niên 1990, từ techno', en: 'Gabber in Rotterdam, early 1990s, out of techno' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Kick 4/4 dồn dập, là trung tâm của cả bài', en: 'A relentless 4/4 kick at the centre of everything' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Kick 909 méo, hoover, sample phim, piano rave', en: 'Distorted 909 kicks, hoovers, film samples, rave piano' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Marc Acardipane, Paul Elstak, Angerfist, Dr. Peacock, Darren Styles', en: 'Marc Acardipane, Paul Elstak, Angerfist, Dr. Peacock, Darren Styles' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'Hardstyle, techno, jungle, psytrance', en: 'Hardstyle, techno, jungle, psytrance' } },
  ],
  body: {
    vi: `**Hardcore techno**, thường gọi tắt là hardcore, là nhánh nhanh và nặng nhất của nhạc điện tử, xây quanh tiếng kick méo dồn dập từ 150 tới hơn 300 BPM. Dòng nhạc thành hình ở Rotterdam đầu thập niên 1990 với cái tên **gabber**, rồi tách thành happy hardcore vui tươi, frenchcore, uptempo, speedcore và nhiều dòng hard dance khác.

## Hardcore nghe như thế nào?

- **Drums:** kick là nhân vật chính. Producer đẩy trống TR-909 qua distortion tới khi cú kick có cả cao độ và đuôi, vừa là trống vừa là bass.
- **Bass:** thường nằm ngay trong đuôi của kick. Frenchcore đặt thêm bass méo ở giữa hai kick, tạo nhịp nảy "gật gù".
- **Melody & harmony:** gabber thời đầu dùng tiếng synth "hoover" và sample; happy hardcore có piano rave, vocal cao và lead sáng; frenchcore và mainstream hardcore thích giai điệu buồn, hùng tráng.
- **Arrangement:** breakdown có giai điệu hoặc lời thoại phim, rồi kick quay lại thật mạnh. Khoảng nghỉ ngắn để người nhảy kịp thở.
- **Mix & master:** to, nén chặt, méo có chủ ý. Kick phải rõ dù mọi thứ khác đang gào lên.

## Lịch sử: từ Frankfurt tới Rotterdam rồi cả thế giới

Năm 1990, tại **Frankfurt**, Marc Acardipane làm "We Have Arrived" dưới tên Mescalinum United. DJ Lenny Dee ở Brooklyn mê bản này tới mức dùng nó mở đầu cho label Industrial Strength Records năm 1991. Nhiều người coi đây là bản hardcore techno đầu tiên.

Ở **Rotterdam**, DJ Rob chơi mỗi tối thứ Sáu tại club Parkzicht từ cuối năm 1989 và thử ghép máy trống với đĩa techno. Paul Elstak lập Rotterdam Records năm 1992. Cũng năm đó, "Poing" của Rotterdam Termination Source biến một tiếng nảy duy nhất thành hit. Khán giả tự gọi mình là **gabber**, tiếng lóng Hà Lan nghĩa là "bạn", cạo đầu, mặc đồ thể thao và nhảy *hakken*, điệu nhảy bằng chân cực nhanh. Đêm **Thunderdome** đầu tiên diễn ra tháng 10 năm 1992, và loạt CD cùng tên đưa âm thanh này vào phòng ngủ của cả một thế hệ. Khi một số người cực hữu tìm cách bám vào phong trào, label Mokum ở Amsterdam in thẳng thông điệp chống phát xít và phân biệt chủng tộc lên đĩa.

Ở **Anh**, rave hardcore tách làm đôi từ cuối năm 1992: một bên bỏ giai điệu để thành jungle, bên kia giữ piano và giọng hát để thành **happy hardcore** với Slipmatt, Hixxy và Force & Styles. Ở **Pháp**, các bữa rave tự do sinh ra **frenchcore** giữa thập niên 1990, nhóm Micropoint đi đầu; từ thập niên 2010 Dr. Peacock và Sefa đưa nó lên sân khấu chính của Defqon.1 và Qlimax.

Gabber gần như biến mất khỏi đại chúng đầu thập niên 2000 rồi quay lại. Angerfist giữ hardcore trên sân khấu lớn, còn Thunderdome tổ chức lại từ năm 2017 và mừng 30 năm vào tháng 12 năm 2022.

${fig('vi')}

## 5 nghệ sĩ hardcore nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Marc Acardipane | Đức | "We Have Arrived": nơi mọi thứ bắt đầu. | [Wikipedia](${wiki('Marc Trauner')}) |
| Paul Elstak | Hà Lan | Lập Rotterdam Records, từ gabber tới happy hardcore. | [Wikipedia](${wiki('DJ Paul Elstak')}) |
| Angerfist | Hà Lan | Chiếc mặt nạ quen thuộc nhất của hardcore hiện đại. | [Wikipedia](${wiki('Angerfist')}) |
| Dr. Peacock | Hà Lan | Frenchcore pha nhạc dân gian khắp thế giới. | [Wikipedia](${wiki('Dr. Peacock')}) |
| Darren Styles | Anh | Một nửa của Force & Styles, giọng của UK hardcore. | [Wikipedia](${wiki('Darren Styles')}) |

## Các sub-genre của hardcore và hard dance

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Gabber / Rotterdam Hardcore | Kick 909 méo, hoover, sample | 160–190 | Rotterdam Termination Source, Neophyte |
| Mainstream Hardcore | Mượt hơn, nhiều giai điệu | 160–180 | Angerfist |
| Happy Hardcore / UK Hardcore | Piano, vocal cao, vui | Khoảng 170 | Force & Styles, Hixxy |
| Frenchcore | Bass méo ở offbeat, giai điệu buồn | Khoảng 200 | Dr. Peacock, Sefa |
| Uptempo / Terrorcore | Kick siêu méo, cực nhanh, tối | 190–250 | Thế hệ uptempo Hà Lan |
| Speedcore / Extratone | Từ 250; extratone trên 1000, kick thành nốt nhạc | 250 trở lên | Nhạc thử nghiệm |
| Doomcore / Industrial | Chậm hơn, u ám, tiếng máy móc | Đa dạng, chậm hơn phần còn lại | Marc Acardipane (PCP) |
| Makina / Jumpstyle / Hands Up | Hard dance dễ nhảy, lead rave, vocal pop | 140–180 | Hard dance Tây Ban Nha, Bỉ, Đức |

## Hardcore khác hardstyle thế nào?

| Tiêu chí | Hardcore | Hardstyle |
| --- | --- | --- |
| BPM | 160–200, có khi hơn nhiều | 150–160 |
| Kick | Ngắn, méo, dồn dập | Dài hơn, có reverse bass và đuôi vang |
| Giai điệu | Tối, thô, hoặc vui kiểu rave | Hoành tráng, dễ hát theo |
| Ra đời | Rotterdam, đầu thập niên 1990 | Hà Lan, cuối thập niên 1990 |

## Cách nhận biết hardcore khi nghe

1. **Đếm nhịp:** nếu kick nhanh hơn nhịp tim lúc bạn đang chạy, khả năng cao là hardcore.
2. **Nghe chất kick:** méo, rè, có cao độ, gần như một cây guitar điện.
3. **Có piano và giọng nữ cao:** happy hardcore. **Có bass nảy giữa hai kick:** frenchcore.
4. **Nhìn chân người nhảy:** hakken đá chân nhanh và gọn, khác bước shuffle của house.

## DJ mix hardcore thế nào?

1. **Chuyển nhanh.** Bài ngắn, năng lượng cao, nên DJ đổi bài mỗi một đến hai phút, thường ngay sau breakdown.
2. **Không chồng hai kick.** Hai kick méo cùng lúc chỉ còn là tiếng ồn; cắt low của bài cũ đúng vào ô nhịp đầu của bài mới.
3. **Tăng tốc theo đêm.** Mở ở 160–170 với mainstream, lên 200 với frenchcore, để uptempo cho cuối đêm.
4. **Dùng breakdown để cho nghỉ.** Vài chục giây giai điệu giữ người nhảy ở lại sàn lâu hơn.

Đi nghe hardcore lần đầu, hãy mang nút bịt tai, giày chắc chân và uống đủ nước: nhạc to và bạn sẽ di chuyển nhiều.

## Nghe hardcore ở đâu tại châu Á?

Hardcore ở châu Á là một cộng đồng nhỏ nhưng rất trung thành, thường tổ chức đêm riêng hoặc đứng chung với hardstyle. Một số festival lớn cũng dành riêng một sân khấu cho hard dance. Xem [lịch hardcore](${nights('hardcore', 'vi')}) và [lịch hard dance](${nights('hard-dance', 'vi')}) trên FeestFinder, hoặc mở [nhánh hardcore trên cây EDM](${branch('hardcore', 'vi')}).

## Đọc tiếp

- [Hardstyle là gì?](${guide('hardstyle', 'vi')}) Người em chậm hơn, nhiều giai điệu hơn.
- [Techno là gì?](${guide('techno', 'vi')}) Gốc rễ mà hardcore đẩy tới cực hạn.
- [Drum & Bass là gì?](${guide('drum-and-bass', 'vi')}) Nhánh còn lại của rave hardcore ở Anh.`,
    en: `**Hardcore techno**, usually just called hardcore, is the fastest and heaviest branch of electronic music, built around a pounding distorted kick at anything from 150 to more than 300 BPM. It took shape in early 1990s Rotterdam under the name **gabber**, then split into cheerful happy hardcore, frenchcore, uptempo, speedcore and a whole family of hard dance.

## What does hardcore sound like?

- **Drums:** the kick is the lead character. Producers push a TR-909 through distortion until each kick has a pitch and a tail, a drum and a bassline in one.
- **Bass:** it usually lives in the tail of the kick. Frenchcore adds a distorted bass between the kicks for a nodding bounce.
- **Melody & harmony:** early gabber ran on "hoover" synths and samples; happy hardcore has rave piano, high vocals and bright leads; frenchcore and mainstream hardcore like sad, heroic tunes.
- **Arrangement:** a breakdown with a melody or a line from a film, then the kick slams back in. The pause is short, just enough to catch your breath.
- **Mix & master:** loud, tightly compressed and distorted on purpose. The kick must stay clear while everything else screams.

## History: Frankfurt to Rotterdam, then everywhere

In 1990 in **Frankfurt**, Marc Acardipane made "We Have Arrived" as Mescalinum United. The Brooklyn DJ Lenny Dee loved it so much that he launched his label, Industrial Strength Records, with it in 1991. Many people call it the first hardcore techno record.

In **Rotterdam**, DJ Rob had played every Friday at the club Parkzicht since the end of 1989, trying out a drum machine alongside techno records. Paul Elstak founded Rotterdam Records in 1992. That same year Rotterdam Termination Source turned a single bouncing noise into a hit with "Poing". Fans called themselves **gabbers**, Dutch slang for "mate", shaved their heads, wore tracksuits and danced *hakken*, a lightning-fast footwork style. The first **Thunderdome** took place in October 1992, and the CDs of the same name carried the sound into a generation's bedrooms. When some on the far right tried to attach themselves to the scene, Amsterdam's Mokum label answered by printing messages against fascism and racism on its records.

In **Britain**, rave hardcore split in two from late 1992: one side dropped the melodies and became jungle, the other kept the pianos and voices and became **happy hardcore**, with Slipmatt, Hixxy and Force & Styles. In **France**, free parties gave rise to **frenchcore** in the mid-1990s, with the group Micropoint out in front; from the 2010s Dr. Peacock and Sefa took it to the main stages of Defqon.1 and Qlimax.

Gabber all but vanished from the mainstream in the early 2000s, then came back. Angerfist kept hardcore on big stages, and Thunderdome returned in 2017 and marked its 30th anniversary in December 2022.

${fig('en')}

## 5 hardcore artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Marc Acardipane | Germany | "We Have Arrived": where it all begins. | [Wikipedia](${wiki('Marc Trauner')}) |
| Paul Elstak | Netherlands | Founder of Rotterdam Records, from gabber to happy hardcore. | [Wikipedia](${wiki('DJ Paul Elstak')}) |
| Angerfist | Netherlands | The best-known mask in modern hardcore. | [Wikipedia](${wiki('Angerfist')}) |
| Dr. Peacock | Netherlands | Frenchcore mixed with folk music from around the world. | [Wikipedia](${wiki('Dr. Peacock')}) |
| Darren Styles | UK | One half of Force & Styles and the voice of UK hardcore. | [Wikipedia](${wiki('Darren Styles')}) |

## Hardcore and hard dance sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Gabber / Rotterdam Hardcore | Distorted 909 kicks, hoovers, samples | 160–190 | Rotterdam Termination Source, Neophyte |
| Mainstream Hardcore | Smoother, more melodic | 160–180 | Angerfist |
| Happy Hardcore / UK Hardcore | Piano, high vocals, joy | Around 170 | Force & Styles, Hixxy |
| Frenchcore | Distorted off-beat bass, sad melodies | Around 200 | Dr. Peacock, Sefa |
| Uptempo / Terrorcore | Extreme distortion, very fast, dark | 190–250 | The Dutch uptempo wave |
| Speedcore / Extratone | From 250; extratone passes 1000 and kicks turn into notes | 250 and up | Experimental producers |
| Doomcore / Industrial | Slower, gloomy, machine noise | Varies, slower than the rest | Marc Acardipane (PCP) |
| Makina / Jumpstyle / Hands Up | Danceable hard dance, rave leads, pop vocals | 140–180 | Spanish, Belgian and German hard dance |

## Hardcore vs hardstyle

| | Hardcore | Hardstyle |
| --- | --- | --- |
| BPM | 160–200, sometimes far more | 150–160 |
| Kick | Short, distorted, relentless | Longer, with reverse bass and a ringing tail |
| Melody | Dark and raw, or rave-style happy | Epic and easy to sing |
| Born | Rotterdam, early 1990s | The Netherlands, late 1990s |

## How to recognise hardcore

1. **Count the tempo:** if the kick is faster than your heart when you run, it is probably hardcore.
2. **Listen to the kick:** distorted, buzzing and pitched, almost like an electric guitar.
3. **Piano and a high female voice:** happy hardcore. **A bass bouncing between the kicks:** frenchcore.
4. **Watch people's feet:** hakken is quick and tight, nothing like the shuffle of house.

## How do DJs mix hardcore?

1. **Move fast.** Tracks are short and full of energy, so DJs change every minute or two, often right after a breakdown.
2. **Never layer two kicks.** Two distorted kicks at once are just noise; cut the old track's lows on the first bar of the new one.
3. **Speed up through the night.** Start at 160–170 with mainstream hardcore, rise to 200 with frenchcore and save uptempo for the end.
4. **Let the breakdown rest people.** Half a minute of melody keeps dancers on the floor for longer.

For your first hardcore night, bring earplugs and shoes that hold your feet, and drink enough water: it is loud, and you will move a lot.

## Where to hear hardcore in Asia

Hardcore in Asia is a small, very loyal community that runs its own nights or shares them with hardstyle. Some large festivals also give hard dance a stage of its own. See [upcoming hardcore nights](${nights('hardcore', 'en')}) and [hard dance nights](${nights('hard-dance', 'en')}) on FeestFinder, or open [the hardcore branch of the EDM tree](${branch('hardcore', 'en')}).

## Read next

- [What is hardstyle?](${guide('hardstyle', 'en')}) The slower, more melodic younger sibling.
- [What is techno?](${guide('techno', 'en')}) The roots that hardcore pushed to the limit.
- [What is drum & bass?](${guide('drum-and-bass', 'en')}) The other child of British rave hardcore.`,
  },
  faq: [
    { q: { vi: 'Hardcore techno là gì?', en: 'What is hardcore techno?' }, a: { vi: 'Hardcore techno là nhạc điện tử rất nhanh và nặng, thường 160–200 BPM hoặc hơn, xây trên tiếng kick méo. Nó thành hình ở Rotterdam đầu thập niên 1990 với tên gabber và khác hoàn toàn hardcore punk.', en: 'Hardcore techno is very fast, heavy electronic music, usually 160–200 BPM or more, built on a distorted kick. It took shape in early 1990s Rotterdam as gabber and is unrelated to hardcore punk.' } },
    { q: { vi: 'Gabber nghĩa là gì?', en: 'What does gabber mean?' }, a: { vi: 'Gabber là tiếng lóng Hà Lan nghĩa là "bạn" hoặc "chiến hữu", có gốc từ tiếng Yiddish. Từ này chỉ cả dòng nhạc hardcore Rotterdam lẫn những người nghe nó.', en: 'Gabber is Dutch slang for "mate" or "friend", with roots in Yiddish. It names both Rotterdam\'s hardcore music and the people who love it.' } },
    { q: { vi: 'Hardcore và hardstyle khác nhau thế nào?', en: 'What is the difference between hardcore and hardstyle?' }, a: { vi: 'Hardcore ra đời trước, nhanh hơn (thường 160–200 BPM) và thô hơn. Hardstyle xuất hiện cuối thập niên 1990, chạy 150–160 BPM, có reverse bass và giai điệu dễ hát theo.', en: 'Hardcore came first and is faster (usually 160–200 BPM) and rougher. Hardstyle arrived in the late 1990s, runs at 150–160 BPM and has reverse bass and melodies you can sing.' } },
    { q: { vi: 'Frenchcore bao nhiêu BPM?', en: 'What BPM is frenchcore?' }, a: { vi: 'Khoảng 200 BPM; một set có thể đi từ 180 tới 220. Bass méo nằm ở giữa hai kick khiến nhạc nảy dù rất nhanh.', en: 'Around 200 BPM; a set may run from 180 to 220. A distorted bass between the kicks makes it bounce even at that speed.' } },
    { q: { vi: 'Người mới nên nghe hardcore nào trước?', en: 'Where should a beginner start with hardcore?' }, a: { vi: '"Rainbow in the Sky" của Paul Elstak vui và dễ nghe nhất. Sau đó thử "Heart of Gold" của Force & Styles, rồi Dr. Peacock khi tai đã quen tốc độ.', en: 'Paul Elstak\'s "Rainbow in the Sky" is the most cheerful way in. Then try Force & Styles\' "Heart of Gold", and Dr. Peacock once your ears are used to the speed.' } },
  ],
  sources: [
    { title: 'A brief history of gabber', url: 'https://artsandculture.google.com/story/a-brief-history-of-gabber-the-netherlands-institute-for-sound-and-vision/ugXxcmEzFVvjKQ', publisher: 'Netherlands Institute for Sound & Vision, Google Arts & Culture' },
    { title: 'Happy hardcore will never die: the life of rave’s most juvenile subculture', url: 'https://www.dazeddigital.com/music/article/48312/1/happy-hardcore-bang-face-weekender-history', publisher: 'Dazed' },
    { title: 'About Dr. Peacock', url: 'https://www.dr-peacock.com/about', publisher: 'Dr. Peacock' },
    { title: 'Hardcore (electronic dance music genre)', url: wiki('Hardcore (electronic dance music genre)'), publisher: 'Wikipedia' },
    { title: 'Frenchcore', url: wiki('Frenchcore'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: 'lQ6jZgMaZk4', artist: 'Rotterdam Termination Source', title: 'Poing', year: 1992, channel: 'TheRotterdamRecords', note: { vi: 'Một tiếng nảy và một cú kick: gabber trong hình hài đơn giản nhất.', en: 'One bouncing sound and one kick: gabber at its simplest.' } },
    { youtube: '3Svn9SlxmDc', artist: 'DJ Paul Elstak', title: 'Rainbow in the Sky', year: 1995, channel: 'Cloud 9 Music', note: { vi: 'Happy hardcore Hà Lan ở dạng dễ hát theo nhất.', en: 'Dutch happy hardcore at its most singable.' } },
    { youtube: 'xBoIil3iZ-Y', artist: 'Force & Styles', title: 'Heart of Gold', channel: 'Force & Styles - Topic', note: { vi: 'UK hardcore: vocal cao, piano sáng, tốc độ không nghỉ.', en: 'UK hardcore: a soaring vocal, bright piano and no let-up in speed.' } },
    { youtube: '_Aa_i5TL71A', artist: 'Angerfist', title: 'Raise Your Fist', channel: 'Angerfist', note: { vi: 'Hardcore hiện đại cho sân khấu lớn: kick nặng, hô theo được.', en: 'Modern big-stage hardcore: a heavy kick and a chant to join.' } },
    { youtube: 'SGw8JR_w8Xs', artist: 'Dr. Peacock', title: 'Trip to Italy', channel: 'Dr. Peacock - Topic', note: { vi: 'Frenchcore du lịch: giai điệu Ý ở khoảng 200 BPM.', en: 'Frenchcore as travel: an Italian melody at around 200 BPM.' } },
  ],
};
