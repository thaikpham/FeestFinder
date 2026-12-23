import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, stage] = MEDIA['global-bass'];
const fig = (lang: 'vi' | 'en') => figure(stage,
  { vi: 'Major Lazer trên sân khấu Lollapalooza 2013', en: 'Major Lazer on stage at Lollapalooza 2013' },
  { vi: 'Major Lazer tại Lollapalooza 2013: moombahton và dancehall lên sân khấu lễ hội lớn', en: 'Major Lazer at Lollapalooza 2013: moombahton and dancehall on a major festival stage' }, lang);

export const globalBass: PackPost = {
  key: 'edm-genres/global-bass',
  slug: 'global-bass',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'Global bass là gì? Amapiano, baile funk và Vinahouse',
    en: 'What is global bass? Amapiano, baile funk and Vinahouse',
  },
  excerpt: {
    vi: 'Global bass là nhạc club lớn lên từ nhịp bản địa: amapiano và gqom Nam Phi, baile funk Brazil, kuduro Angola, Vinahouse Việt Nam. Lịch sử, BPM và 5 track.',
    en: 'Global bass is club music built on local rhythms: South African amapiano and gqom, Brazilian baile funk, Angolan kuduro, Vietnamese Vinahouse. With five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['amapiano', 'vinahouse'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: 'Phần lớn 100–130; amapiano khoảng 112, Vinahouse có thể lên 140', en: 'Mostly 100–130; amapiano around 112, Vinahouse can reach 140' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'Baile funk ở Rio de Janeiro, thập niên 1980, rồi nhiều thành phố khác', en: 'Baile funk in 1980s Rio de Janeiro, then many other cities' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: 'Nhịp lệch, nhiều percussion; mỗi nơi một mẫu trống', en: 'Syncopated and percussive; every place has its own drum pattern' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Log drum, tamborzão, bass nặng, giọng hát tiếng địa phương', en: 'Log drums, tamborzão, heavy bass, voices in local languages' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'Kabza De Small, DJ Lag, DJ Marlboro, Buraka Som Sistema, Pháo', en: 'Kabza De Small, DJ Lag, DJ Marlboro, Buraka Som Sistema, Pháo' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'Afro house, Miami bass, electro, bounce', en: 'Afro house, Miami bass, electro, bounce' } },
  ],
  body: {
    vi: `**Global bass** là cách gọi chung cho những dòng nhạc club phần lớn sinh ra ngoài trục Mỹ và Tây Âu, nơi người trẻ trộn máy trống, bass điện tử với nhịp và ngôn ngữ của chính họ. Amapiano và gqom của Nam Phi, baile funk của Brazil, kuduro của Angola, moombahton và **Vinahouse** của Việt Nam đều nằm trong nhánh này, phần lớn ở 100–130 BPM.

## Global bass nghe như thế nào?

- **Drums:** đây là phần kể cho bạn biết bài nhạc đến từ đâu. Amapiano có shaker chạy đều và gần như không có kick 4/4; gqom đập từng cú kick rời, tối; baile funk dùng nhịp tamborzão; Vinahouse giữ kick 4/4 dồn dập.
- **Bass:** luôn đứng đầu bản mix. Amapiano dùng **log drum**, tiếng bass gõ như trống gỗ, vừa là giai điệu vừa là nhịp. Vinahouse dùng bass nảy ở offbeat và drop nặng.
- **Melody & harmony:** piano và hợp âm jazz trong amapiano, câu hook V-pop hoặc bolero trong Vinahouse, còn baile funk nhiều khi chỉ có giọng MC và vài sample.
- **Arrangement:** amapiano mở bài rất dài và để groove tự lớn; baile funk và Vinahouse vào thẳng phần hay nhất.
- **Mix & master:** nhiều bản làm trên laptop và phần mềm phổ thông, giữ lại độ thô. Đó là một phần của chất nhạc, không phải lỗi.

## Lịch sử: Rio, Luanda, Durban, Johannesburg và Sài Gòn

Thập niên 1980 ở **Rio de Janeiro**, các bữa tiệc gọi là "baile" trong favela chơi đĩa Miami bass và freestyle mang về từ Mỹ. DJ Marlboro kể "Planet Rock" là ảnh hưởng lớn nhất của mình. Dần dần, người Brazil hát bằng tiếng của họ trên những vòng trống đó, và từ năm 1998 nhịp **tamborzão** đưa trống của capoeira và candomblé vào nhạc. Baile funk từng bị cấm đoán và gắn với tội phạm, nhưng nay là nhạc đại chúng trên khắp Brazil.

Cuối thập niên 1980 ở **Luanda**, kuduro ghép house và techno với nhịp Caribbean và Angola; nhóm Buraka Som Sistema ở Lisbon đưa nó tới festival quốc tế. Năm 2009, DJ Dave Nada ở Washington, D.C. kéo chậm một bản house Hà Lan xuống 108 BPM cho khách nghe reggaeton nhảy, và **moombahton** ra đời.

Ở Nam Phi, **gqom** xuất hiện tại Durban đầu thập niên 2010, tối và tối giản. Tại các township quanh Johannesburg và Pretoria, **amapiano** (tiếng Zulu nghĩa là "những cây piano") lớn lên từ kwaito, deep house và jazz từ giữa thập niên 2010. Ai làm bản đầu tiên vẫn còn tranh luận. Năm 2022, Beatport mở riêng một mục cho dòng này.

Ở **Việt Nam**, nhạc sàn thập niên 1990 và đầu 2000 remix nhạc Hoa, nhạc Việt trên nền house, về sau được gọi là **Vinahouse**. DJ Hoàng Anh đưa dòng nhạc ra các cuộc thi quốc tế. Năm 2020, bản KAIZ remix của "2 Phút Hơn" (Pháo) lan khắp TikTok, từng đứng đầu lượt tìm kiếm trên Shazam và được label Hà Lan Spinnin' Records phát hành.

${fig('vi')}

## 5 nghệ sĩ global bass nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| Kabza De Small | Nam Phi | Một trong những người định hình amapiano hiện đại. | [Wikipedia](${wiki('Kabza de Small')}) |
| DJ Lag | Nam Phi | Gqom Durban ở dạng gốc: ít yếu tố, rất nặng. | [Wikipedia](${wiki('DJ Lag')}) |
| Buraka Som Sistema | Bồ Đào Nha | Đưa kuduro ra sân khấu festival thế giới. | [Wikipedia](${wiki('Buraka Som Sistema')}) |
| DJ Marlboro | Brazil | Người mở đường cho baile funk hát tiếng Bồ Đào Nha. | [Wikipedia](${wiki('DJ Marlboro')}) |
| Pháo | Việt Nam | "2 Phút Hơn" đưa Vinahouse lên mạng toàn cầu. | [Wikipedia](${wiki('Ph%C3%A1o')}) |

## Các sub-genre của global bass

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| Amapiano | Nam Phi: log drum, shaker, piano mượt | Khoảng 110–115 | Focalistic, Kabza De Small |
| Gqom | Durban: kick rời, tối, thô, không 4/4 | Khoảng 120–128 | DJ Lag |
| Baile Funk / Funk Carioca | Brazil: nhịp tamborzão, MC dẫn dắt | 130, bản mới tới 150 | MC Fioti |
| Kuduro | Angola: nhanh, dập, đi cùng điệu nhảy | Nhanh, thường từ 130 | Buraka Som Sistema |
| Moombahton | House kéo chậm trên nhịp reggaeton | Khoảng 108 | Dave Nada |
| Tribal Guarachero | Mexico: percussion tribal, synth sáng | Đa dạng | 3Ball MTY |
| Vinahouse | Việt Nam: nhịp Việt Mix, drop nặng, hook V-pop | Có thể tới 140 | Pháo (KAIZ Remix) |

## Amapiano khác afro house thế nào?

| Tiêu chí | Amapiano | Afro house |
| --- | --- | --- |
| BPM | Khoảng 110–115 | Khoảng 118–125 |
| Kick | Thưa hoặc vắng, log drum dẫn nhịp | Kick 4/4 đều |
| Không khí | Thong thả, nhiều khoảng trống, có piano | Dồn hơn, nhiều percussion, hợp sàn house |
| Nguồn gốc | Township Johannesburg và Pretoria, giữa thập niên 2010 | House gặp nhịp và giọng hát châu Phi |

## Cách nhận biết global bass khi nghe

1. **Tìm log drum:** tiếng bass gõ trầm, lướt lên xuống như trống gỗ là amapiano.
2. **Nghe nhịp "bum-cha-cha":** trống tay dồn, MC hô: baile funk.
3. **Không có kick 4/4 nhưng rất nặng và tối:** gqom.
4. **Kick dồn dập, bass offbeat, hook nhạc Việt quen tai:** Vinahouse.

## DJ mix global bass thế nào?

1. **Đi theo tempo.** Amapiano 112 BPM hợp với đầu đêm; moombahton đứng cạnh reggaeton; gqom nối sang techno chậm.
2. **Để groove thở.** Một bản amapiano có thể cần cả phút trước khi log drum vào, nên DJ mix dài và không cắt ngang.
3. **Chỉ một bassline.** Log drum, tamborzão và bass Vinahouse đều chiếm dải trầm, nên khi chuyển bài phải hạ low của bản cũ trước.
4. **Dùng câu hát làm cầu nối.** Baile funk và Vinahouse có hook ngắn, dễ thả vào một set house hoặc bounce để đổi năng lượng.

## Nghe global bass ở đâu tại châu Á?

Vinahouse có ở phần lớn vũ trường và bar lớn tại Việt Nam, và các nhóm trẻ ở Sài Gòn như Bung L0n đang chơi lại nó theo cách của mình. Amapiano xuất hiện ngày càng nhiều trong các đêm afro house. Xem [lịch amapiano](${nights('amapiano', 'vi')}) và [lịch Vinahouse](${nights('vinahouse', 'vi')}) trên FeestFinder, hoặc mở [nhánh global bass trên cây EDM](${branch('global-bass', 'vi')}).

## Đọc tiếp

- [Bounce là gì?](${guide('bounce', 'vi')}) Bass nảy của Melbourne, họ hàng gần của Vinahouse trên sàn.
- [Bass House là gì?](${guide('bass-house', 'vi')}) Bass nặng trên nền house 4/4.
- [EDM là gì?](${guide('edm', 'vi')}) Bức tranh chung của nhạc điện tử.`,
    en: `**Global bass** is the umbrella name for club music mostly born outside the US and Western Europe, where young producers blend drum machines and electronic bass with their own rhythms and languages. South Africa's amapiano and gqom, Brazil's baile funk, Angola's kuduro, moombahton and Vietnam's **Vinahouse** all belong here, mostly at 100–130 BPM.

## What does global bass sound like?

- **Drums:** this is where a track tells you where it comes from. Amapiano has rolling shakers and hardly any 4/4 kick; gqom lands dark, broken kicks; baile funk rides the tamborzão beat; Vinahouse keeps a pounding 4/4.
- **Bass:** always at the front of the mix. Amapiano uses the **log drum**, a knocking bass like a wooden drum that is melody and rhythm at once. Vinahouse bounces its bass off the beat and drops hard.
- **Melody & harmony:** piano and jazz chords in amapiano, V-pop or bolero hooks in Vinahouse, while baile funk may be just an MC and a few samples.
- **Arrangement:** amapiano takes a long intro and lets the groove grow; baile funk and Vinahouse go straight for the best part.
- **Mix & master:** many tracks are made on a laptop with everyday software and keep their rough edges. That is part of the sound, not a mistake.

## History: Rio, Luanda, Durban, Johannesburg and Saigon

In 1980s **Rio de Janeiro**, favela parties called "bailes" played Miami bass and freestyle records brought back from the US. DJ Marlboro names "Planet Rock" as the main influence. Little by little Brazilians began singing over those drum loops in their own language, and from 1998 the **tamborzão** beat brought in the drums of capoeira and candomblé. Baile funk has been banned and blamed for crime, and is now mainstream music all over Brazil.

In late 1980s **Luanda**, kuduro joined house and techno to Caribbean and Angolan rhythms; Lisbon's Buraka Som Sistema later took it to international festivals. In 2009 the Washington, D.C. DJ Dave Nada slowed a Dutch house record to 108 BPM so a reggaeton crowd could dance to it, and **moombahton** was born.

In South Africa, **gqom** appeared in Durban in the early 2010s, dark and stripped down. In the townships around Johannesburg and Pretoria, **amapiano** (Zulu for "the pianos") grew out of kwaito, deep house and jazz from the mid-2010s. Who made the first record is still argued over. In 2022 Beatport gave the genre its own section.

In **Vietnam**, the "nhạc sàn" of the 1990s and early 2000s remixed Chinese and Vietnamese songs over house beats, and came to be called **Vinahouse**. DJ Hoàng Anh carried it to international contests. In 2020 the KAIZ remix of Pháo's "2 Phút Hơn" swept TikTok, topped Shazam's searches for a time and was picked up by the Dutch label Spinnin' Records.

${fig('en')}

## 5 global bass artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| Kabza De Small | South Africa | One of the producers who shaped modern amapiano. | [Wikipedia](${wiki('Kabza de Small')}) |
| DJ Lag | South Africa | Durban gqom at its purest: few parts, huge weight. | [Wikipedia](${wiki('DJ Lag')}) |
| Buraka Som Sistema | Portugal | They took kuduro to festival stages around the world. | [Wikipedia](${wiki('Buraka Som Sistema')}) |
| DJ Marlboro | Brazil | He opened the way for baile funk sung in Portuguese. | [Wikipedia](${wiki('DJ Marlboro')}) |
| Pháo | Vietnam | "2 Phút Hơn" put Vinahouse on phones everywhere. | [Wikipedia](${wiki('Ph%C3%A1o')}) |

## Global bass sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| Amapiano | South Africa: log drum, shakers, smooth piano | Around 110–115 | Focalistic, Kabza De Small |
| Gqom | Durban: broken kicks, dark, raw, no 4/4 | Around 120–128 | DJ Lag |
| Baile Funk / Funk Carioca | Brazil: the tamborzão beat, led by an MC | 130, newer tracks up to 150 | MC Fioti |
| Kuduro | Angola: fast, pounding, made with its dance | Fast, often 130 and up | Buraka Som Sistema |
| Moombahton | House slowed onto a reggaeton beat | Around 108 | Dave Nada |
| Tribal Guarachero | Mexico: tribal percussion, bright synths | Varies | 3Ball MTY |
| Vinahouse | Vietnam: the Việt Mix beat, heavy drops, V-pop hooks | Can reach 140 | Pháo (KAIZ Remix) |

## Amapiano vs afro house

| | Amapiano | Afro house |
| --- | --- | --- |
| BPM | Around 110–115 | Around 118–125 |
| Kick | Sparse or missing; the log drum leads | A steady 4/4 kick |
| Mood | Unhurried, spacious, with piano | Tighter, percussive, built for a house floor |
| Roots | Johannesburg and Pretoria townships, mid-2010s | House meets African rhythms and voices |

## How to recognise global bass

1. **Find the log drum:** a deep, knocking bass that slides like a wooden drum is amapiano.
2. **Listen for "boom-cha-cha":** rushing hand drums and a shouting MC mean baile funk.
3. **No 4/4 kick, yet very heavy and dark:** gqom.
4. **A pounding kick, off-beat bass and a Vietnamese pop hook:** Vinahouse.

## How do DJs mix global bass?

1. **Follow the tempo.** Amapiano at 112 BPM suits the early hours; moombahton sits next to reggaeton; gqom leads into slower techno.
2. **Let the groove breathe.** An amapiano track may need a full minute before the log drum arrives, so DJs blend long and avoid cutting in.
3. **One bassline only.** Log drums, tamborzão and Vinahouse bass all fill the low end, so take the old track's lows out first.
4. **Use the hook as a bridge.** Baile funk and Vinahouse have short, catchy lines that can lift a house or bounce set in a second.

## Where to hear global bass in Asia

Vinahouse plays in most big dance halls and bars in Vietnam, and young Saigon collectives such as Bung L0n are bringing it back on their own terms. Amapiano turns up more and more on afro house nights. See [upcoming amapiano nights](${nights('amapiano', 'en')}) and [Vinahouse nights](${nights('vinahouse', 'en')}) on FeestFinder, or open [the global bass branch of the EDM tree](${branch('global-bass', 'en')}).

## Read next

- [What is bounce?](${guide('bounce', 'en')}) Melbourne's bouncing bass, Vinahouse's close relative on the floor.
- [What is bass house?](${guide('bass-house', 'en')}) Heavy bass over a 4/4 house beat.
- [What is EDM?](${guide('edm', 'en')}) The big picture of electronic music.`,
  },
  faq: [
    { q: { vi: 'Amapiano là gì?', en: 'What is amapiano?' }, a: { vi: 'Amapiano là nhạc club Nam Phi ra đời ở các township giữa thập niên 2010, trộn kwaito, deep house và jazz ở khoảng 110–115 BPM. Dấu hiệu rõ nhất là log drum, tiếng bass gõ như trống gỗ.', en: 'Amapiano is South African club music from the townships of the mid-2010s, blending kwaito, deep house and jazz at around 110–115 BPM. Its clearest sign is the log drum, a bass that knocks like a wooden drum.' } },
    { q: { vi: 'Vinahouse là gì?', en: 'What is Vinahouse?' }, a: { vi: 'Vinahouse là dòng nhạc club của Việt Nam, hình thành từ nhạc sàn thập niên 1990 và đầu 2000: kick 4/4 nhanh, bass offbeat, drop nặng và hook nhạc Việt. Nhiều bản chạy quanh 140 BPM.', en: 'Vinahouse is Vietnam\'s own club music, shaped by the dance halls of the 1990s and early 2000s: a fast 4/4 kick, off-beat bass, heavy drops and Vietnamese pop hooks. Many tracks run at around 140 BPM.' } },
    { q: { vi: 'Baile funk có phải là funk của Mỹ không?', en: 'Is baile funk the same as American funk?' }, a: { vi: 'Không. Baile funk (funk carioca) đến từ Rio de Janeiro thập niên 1980, dựa trên Miami bass và freestyle rồi thêm trống Brazil. "Baile" thật ra là tên của bữa tiệc, còn người Brazil gọi dòng nhạc này đơn giản là "funk".', en: 'No. Baile funk (funk carioca) comes from 1980s Rio de Janeiro, built on Miami bass and freestyle with Brazilian drums added later. "Baile" is really the party; Brazilians simply call the music "funk".' } },
    { q: { vi: 'Log drum là gì?', en: 'What is a log drum?' }, a: { vi: 'Trong amapiano, log drum là tiếng bass điện tử có âm sắc như trống gỗ, vừa giữ nhịp vừa chơi giai điệu. Producer Nam Phi MDU (TRP) thường được ghi công là người phổ biến nó.', en: 'In amapiano, the log drum is an electronic bass with the tone of a wooden drum, holding the rhythm and the tune together. The South African producer MDU (TRP) is usually credited with making it popular.' } },
    { q: { vi: 'Người mới nên nghe global bass nào trước?', en: 'Where should a beginner start with global bass?' }, a: { vi: '"Ke Star" của Focalistic và Vigro Deep là lối vào amapiano dễ nhất. Sau đó thử "Bum Bum Tam Tam" cho baile funk và "2 Phút Hơn" (KAIZ Remix) cho Vinahouse.', en: 'Focalistic and Vigro Deep\'s "Ke Star" is the easiest way into amapiano. Then try "Bum Bum Tam Tam" for baile funk and "2 Phút Hơn" (KAIZ Remix) for Vinahouse.' } },
  ],
  sources: [
    { title: 'Amapiano’s second wave: how kwaito opened the door for amapiano’s evolutions', url: 'https://mixmag.net/feature/amapiano-second-wave-south-africa-apartheid-kwaito-evolution-series', publisher: 'Mixmag' },
    { title: 'Funk carioca: the beat goes on', url: 'https://soundsandcolours.com/articles/brazil/funk-carioca-the-beat-goes-on-24382/', publisher: 'Sounds and Colours' },
    { title: 'From Vinahouse to techno: Vietnam’s complicated history with dance music', url: 'https://grayarea.co/magazine/from-vinahouse-to-techno-vietnams-complicated-history-with-dance-music', publisher: 'Gray Area' },
    { title: 'How Vinahouse fosters sonic belonging in modern Saigon’s queer collectives', url: 'https://saigoneer.com/saigon-music-art/29162-how-vinahouse-fosters-sonic-belonging-in-modern-saigon-s-queer-collectives', publisher: 'Saigoneer' },
    { title: 'Amapiano', url: wiki('Amapiano'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: 'a9_da2P5JjQ', artist: 'Focalistic feat. Vigro Deep', title: 'Ke Star', year: 2020, channel: 'FOCALISTIC MARADONA', note: { vi: 'Log drum kéo cả bài đi: amapiano ở dạng cuốn nhất.', en: 'The log drum pulls the whole song along: amapiano at its catchiest.' } },
    { youtube: '9ycr4BI8I94', artist: 'DJ Lag', title: 'Ice Drop', channel: '180 Fact', note: { vi: 'Gqom Durban: vài tiếng trống, một không gian tối và rất nhiều lực.', en: 'Durban gqom: a few drums, a dark room and a lot of force.' } },
    { youtube: '_P7S2lKif-A', artist: 'MC Fioti', title: 'Bum Bum Tam Tam', year: 2017, channel: 'Canal KondZilla', note: { vi: 'Baile funk trên một câu sáo cổ điển, thành hit toàn cầu.', en: 'Baile funk over a classical flute line, and a worldwide hit.' } },
    { youtube: 'OpYR7ilLbfo', artist: 'Buraka Som Sistema', title: 'Kalemba (Wegue Wegue)', year: 2008, channel: 'BURAKA', note: { vi: 'Kuduro từ Lisbon: nhanh, vui và không cho ai đứng yên.', en: 'Kuduro by way of Lisbon: fast, joyful, impossible to stand still to.' } },
    { youtube: 'mw7Y0jQ8_BU', artist: 'Pháo', title: '2 Phút Hơn (KAIZ Remix)', year: 2020, channel: "Spinnin' Records", note: { vi: 'Vinahouse đi vòng quanh thế giới qua TikTok.', en: 'Vinahouse that travelled the world on TikTok.' } },
  ],
};
