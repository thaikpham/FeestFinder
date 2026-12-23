import type { PackPost } from '../../../services/blog-content.ts';
import { branch, figure, guide, MEDIA, nights, wiki } from './media.ts';

const [cover, artist] = MEDIA['uk-garage'];
const fig = (lang: 'vi' | 'en') => figure(artist,
  { vi: 'Dizzee Rascal trên sân khấu Boardmasters 2021', en: 'Dizzee Rascal on stage at Boardmasters 2021' },
  { vi: 'Dizzee Rascal tại Boardmasters 2021, rapper đưa grime tới giải Mercury Prize', en: 'Dizzee Rascal at Boardmasters 2021, the MC who won grime its first Mercury Prize' }, lang);

export const ukGarage: PackPost = {
  key: 'edm-genres/uk-garage',
  slug: 'uk-garage',
  category: 'styles',
  lang: 'vi',
  title: {
    vi: 'UK garage là gì? 2-step, speed garage, grime, bassline',
    en: 'What is UK garage? 2-step, speed garage, grime, bassline',
  },
  excerpt: {
    vi: 'UK garage là nhạc club London thập niên 1990: nhịp lắc 2-step, bass ấm, vocal R&B cắt nhỏ ở 130–140 BPM. Từ speed garage tới grime, bassline, và 5 track.',
    en: 'UK garage is London club music from the 1990s: swung 2-step drums, warm bass and chopped R&B vocals at 130–140 BPM. From speed garage to grime, with five tracks.',
  },
  cover: { url: cover.url, credit: `[${cover.author}](${cover.page}) · ${cover.license} · Wikimedia Commons` },
  styles: ['uk-garage'],
  facts: [
    { label: { vi: 'BPM', en: 'BPM' }, value: { vi: '130–140 (UK garage khoảng 130, grime khoảng 140)', en: '130–140 (UK garage around 130, grime around 140)' } },
    { label: { vi: 'Nguồn gốc', en: 'Origin' }, value: { vi: 'London, thập niên 1990, từ house Mỹ và jungle', en: 'London, 1990s, from American house and jungle' } },
    { label: { vi: 'Nhịp', en: 'Rhythm' }, value: { vi: '2-step: bỏ bớt kick, hi-hat lắc, snare ở phách 2 và 4', en: '2-step: kicks left out, swung hi-hats, snare on 2 and 4' } },
    { label: { vi: 'Âm thanh', en: 'Sound' }, value: { vi: 'Organ, bass tròn hoặc cong, vocal R&B cắt nhỏ', en: 'Organs, round or warped bass, chopped R&B vocals' } },
    { label: { vi: 'Nghệ sĩ tiêu biểu', en: 'Key artists' }, value: { vi: 'MJ Cole, Artful Dodger, Todd Edwards, Dizzee Rascal, Burial', en: 'MJ Cole, Artful Dodger, Todd Edwards, Dizzee Rascal, Burial' } },
    { label: { vi: 'Dòng nhạc gần', en: 'Related' }, value: { vi: 'House, jungle, dubstep, bass house', en: 'House, jungle, dubstep, bass house' } },
  ],
  body: {
    vi: `**UK garage** (viết tắt UKG) là nhạc club ra đời ở London đầu thập niên 1990, khi DJ tăng tốc những bản garage house của Mỹ, thêm bass nặng của jungle và giọng hát R&B. Nhạc chạy quanh 130 BPM với nhịp lắc rất riêng gọi là **2-step**. Từ đây tách ra speed garage, bassline, grime, UK funky và cả dubstep.

## UK garage nghe như thế nào?

- **Drums:** hi-hat và snare được "đánh lơi" để tạo độ lắc. Bản 4/4 giữ kick đều; bản 2-step bỏ kick ở phách 2 và 4, nên bài nhạc như nhún lên giữa khoảng trống.
- **Bass:** tròn, ấm và biết hát. Speed garage kéo cong bass; bassline làm nó gắt và nhảy nhót; grime dùng sóng vuông lạnh.
- **Melody & harmony:** organ, piano điện, dây, hợp âm R&B. Vocal cắt thành từng âm tiết rồi xếp lại thành giai điệu mới.
- **Arrangement:** nhiều bản có verse và chorus như bài hát; bản dub bỏ lời, để bass dẫn. MC thường nói và rap trên nhạc.
- **Mix & master:** gọn, sáng, trống đứng trước; sub sâu nhưng không lấn vocal.

## Lịch sử: phòng thứ hai của jungle và những chiều Chủ nhật

Đầu thập niên 1990, các đêm jungle ở London thường có một phòng thứ hai chơi garage house từ New York và New Jersey. Khách muốn nhạc mềm hơn nhưng vẫn quen tốc độ cao, nên DJ đẩy đĩa Mỹ lên khoảng 130 BPM và chuộng bản dub. Các bữa tiệc chiều và tối **Chủ nhật** cùng đài phát thanh lậu như Freek FM nuôi lớn cảnh nhạc này. Cách cắt vocal của producer Mỹ **Todd Edwards** trở thành chữ ký của cả dòng nhạc.

Năm 1997, **speed garage** bùng nổ với bass cong và nhịp dồn, "RIP Groove" của Double 99 là một ví dụ. Rồi producer bỏ bớt kick và **2-step** ra đời, hợp hơn với giọng hát. "Sincere" của MJ Cole ra năm 1998. Năm 1999, "Sweet Like Chocolate" của Shanks & Bigfoot thành bản UK garage đầu tiên đứng đầu bảng xếp hạng Anh; cuối năm đó Artful Dodger cùng Craig David có "Re-Rewind".

Sang thập niên 2000, dòng nhạc chia nhánh. Ở Nam London, bản dub tối dần thành **dubstep**. Ở Đông London, các crew như Pay As U Go và Roll Deep biến MC thành trung tâm và tạo ra **grime** khoảng 140 BPM; album *Boy in da Corner* của Dizzee Rascal thắng Mercury Prize năm 2003. Ở Sheffield, club **Niche** nuôi dưỡng **bassline**, có hit lớn là "Heartbroken" của T2 năm 2007. Đầu thập niên 2020, một thế hệ mới đưa UK garage trở lại sàn nhảy và mạng xã hội.

${fig('vi')}

## 5 nghệ sĩ UK garage và grime nên nghe

| Nghệ sĩ | Quốc gia | Vì sao nên nghe | Hồ sơ |
| --- | --- | --- | --- |
| MJ Cole | Anh | 2-step thanh lịch, hòa âm như nhạc soul. | [Wikipedia](${wiki('MJ Cole')}) |
| Artful Dodger | Anh | Đưa 2-step lên bảng xếp hạng cùng Craig David. | [Wikipedia](${wiki('Artful Dodger (duo)')}) |
| Todd Edwards | Mỹ | Bậc thầy cắt vocal, người London học theo. | [Wikipedia](${wiki('Todd Edwards')}) |
| Dizzee Rascal | Anh | Grime thô, nhanh và rất thật. | [Wikipedia](${wiki('Dizzee Rascal')}) |
| Burial | Anh | Bóng ma của garage: nguồn cảm hứng cho future garage. | [Wikipedia](${wiki('Burial (musician)')}) |

## Các sub-genre của UK garage

| Sub-genre | Điểm khác | BPM | Nghe thử |
| --- | --- | --- | --- |
| UK Garage / 2-Step | Nhịp lắc, bỏ kick, vocal R&B | Khoảng 130–135 | MJ Cole, Artful Dodger |
| Speed Garage | Kick 4/4, bass cong, ảnh hưởng jungle | Khoảng 130–135 | Double 99, Armand Van Helden |
| Bassline / 4×4 | Sheffield: 4/4, bass gắt, vocal nữ cao | 135–142 | T2, DJ Q |
| Grime | MC dẫn dắt, sóng vuông lạnh, trống thưa | Khoảng 140 | Wiley, Dizzee Rascal, Skepta |
| UK Funky | Percussion châu Phi và Caribbean, gần house | Khoảng 130 | Crazy Cousinz |
| Future Garage | Mưa, vang, giọng mờ; để nghe hơn để nhảy | 130–140 | Burial |

## UK garage khác house thế nào?

| Tiêu chí | UK garage | House |
| --- | --- | --- |
| BPM | Khoảng 130–140 | Khoảng 118–130 |
| Kick | 2-step bỏ phách, nhịp nhún | 4/4 đều cả bốn phách |
| Bass | Lớn, cong, gần jungle và dub | Groove đều, đỡ cho kick |
| Vocal | Cắt nhỏ, đổi cao độ, có MC | Hát trọn câu, soul và gospel |

## Cách nhận biết UK garage khi nghe

1. **Nghe chỗ thiếu kick:** nếu bạn chờ một cú kick mà nó không tới, đó là 2-step.
2. **Nghe hi-hat:** tiếng hat lắc, hơi trễ, làm vai tự động nhún.
3. **Nghe giọng hát:** âm tiết bị cắt và lặp như một nhạc cụ.
4. **Có MC rap dồn dập trên nhạc thưa và lạnh:** bạn đã sang grime.

## DJ mix UK garage thế nào?

1. **Mix ở đoạn trống.** Bản 2-step nhiều khoảng trống, nên chồng hai bài có vocal sẽ rối; chờ intro hoặc bản dub.
2. **Chơi "reload".** Khi khách hét lên ở đoạn drop, DJ kéo đĩa về và chơi lại. Tên bài "Re-Rewind" nói về chính thói quen này.
3. **Để chỗ cho MC.** MC dẫn đêm nhạc, nên DJ giữ các đoạn không lời đủ dài.
4. **Nối sang dòng khác.** 130 BPM đứng cạnh house nhanh và breaks; grime 140 đứng cạnh dubstep.

## Nghe UK garage ở đâu tại châu Á?

UK garage hay xuất hiện trong các đêm bass và house của những nhóm DJ trẻ, thường ở phòng nhỏ có loa tốt hơn là ở club lớn. Xem [lịch UK garage sắp tới trên FeestFinder](${nights('uk-garage', 'vi')}), hoặc mở [nhánh UK garage trên cây EDM](${branch('uk-garage', 'vi')}) để nghe bản kinh điển của nhánh.

## Đọc tiếp

- [Dubstep là gì?](${guide('dubstep', 'vi')}) Nhánh tối nhất tách ra từ UK garage.
- [Drum & Bass là gì?](${guide('drum-and-bass', 'vi')}) Hậu duệ của jungle, nơi UK garage học cách dùng bass.
- [Bass House là gì?](${guide('bass-house', 'vi')}) Bassline của Anh trên nền house hiện đại.`,
    en: `**UK garage** (UKG for short) is club music born in London in the early 1990s, when DJs sped up American garage house and added the weight of jungle bass and the voices of R&B. It runs at about 130 BPM with a swing all its own, known as **2-step**. Speed garage, bassline, grime, UK funky and even dubstep all branched off from it.

## What does UK garage sound like?

- **Drums:** hi-hats and snares sit slightly late to create the swing. The 4/4 kind keeps a steady kick; 2-step drops the kicks on beats 2 and 4, so the music seems to hop across the gap.
- **Bass:** round, warm and melodic. Speed garage bends it, bassline makes it harsh and bouncy, grime uses cold square waves.
- **Melody & harmony:** organs, electric piano, strings and R&B chords. Vocals are cut into syllables and rebuilt as a new tune.
- **Arrangement:** many tracks have verses and choruses like a song; dub versions drop the lyrics and let the bass lead. An MC often talks and raps on top.
- **Mix & master:** tight and bright with the drums in front; the sub is deep but leaves the vocal alone.

## History: jungle's second room and Sunday parties

In the early 1990s London's jungle nights often had a second room playing garage house from New York and New Jersey. The crowd wanted something softer but was used to speed, so DJs pushed American records up to about 130 BPM and favoured the dub versions. **Sunday** parties and pirate stations such as Freek FM raised the scene. The chopped vocals of the American producer **Todd Edwards** became a signature of the whole sound.

In 1997 **speed garage** exploded with its warped bass and driving beat; Double 99's "RIP Groove" is a fine example. Then producers began taking kicks out and **2-step** appeared, a better home for singers. MJ Cole's "Sincere" came out in 1998. In 1999 Shanks & Bigfoot's "Sweet Like Chocolate" was the first UK garage record to top the British chart, and late that year Artful Dodger and Craig David followed with "Re-Rewind".

In the 2000s the family split up. In South London the dubs grew darker and became **dubstep**. In East London crews such as Pay As U Go and Roll Deep put the MC at the centre and made **grime** at around 140 BPM; Dizzee Rascal's *Boy in da Corner* won the Mercury Prize in 2003. In Sheffield the club **Niche** raised **bassline**, whose biggest hit was T2's "Heartbroken" in 2007. In the early 2020s a new generation brought UK garage back to dancefloors and phones.

${fig('en')}

## 5 UK garage and grime artists to know

| Artist | Country | Why listen | Profile |
| --- | --- | --- | --- |
| MJ Cole | UK | Elegant 2-step with the harmony of soul music. | [Wikipedia](${wiki('MJ Cole')}) |
| Artful Dodger | UK | They took 2-step into the charts with Craig David. | [Wikipedia](${wiki('Artful Dodger (duo)')}) |
| Todd Edwards | US | The master of chopped vocals whom London copied. | [Wikipedia](${wiki('Todd Edwards')}) |
| Dizzee Rascal | UK | Raw, fast and honest grime. | [Wikipedia](${wiki('Dizzee Rascal')}) |
| Burial | UK | Garage as a ghost: the inspiration for future garage. | [Wikipedia](${wiki('Burial (musician)')}) |

## UK garage sub-genres

| Sub-genre | What sets it apart | BPM | Listen to |
| --- | --- | --- | --- |
| UK Garage / 2-Step | Swung beat, missing kicks, R&B vocals | Around 130–135 | MJ Cole, Artful Dodger |
| Speed Garage | 4/4 kick, warped bass, a debt to jungle | Around 130–135 | Double 99, Armand Van Helden |
| Bassline / 4×4 | Sheffield: 4/4, harsh bass, high female vocals | 135–142 | T2, DJ Q |
| Grime | Led by MCs, cold square waves, sparse drums | Around 140 | Wiley, Dizzee Rascal, Skepta |
| UK Funky | African and Caribbean percussion, close to house | Around 130 | Crazy Cousinz |
| Future Garage | Rain, echo, blurred voices; more for listening | 130–140 | Burial |

## UK garage vs house

| | UK garage | House |
| --- | --- | --- |
| BPM | Around 130–140 | Around 118–130 |
| Kick | 2-step skips beats and hops | A steady 4/4 on every beat |
| Bass | Big and bending, close to jungle and dub | An even groove that supports the kick |
| Vocals | Chopped, re-pitched, often with an MC | Full lines, soul and gospel |

## How to recognise UK garage

1. **Listen for the missing kick:** if you wait for a kick and it never comes, that is 2-step.
2. **Listen to the hi-hats:** swung and a touch late, they make your shoulders move on their own.
3. **Listen to the voice:** syllables cut and repeated like an instrument.
4. **An MC rapping fast over cold, empty beats:** you have crossed into grime.

## How do DJs mix UK garage?

1. **Mix where the drums are alone.** 2-step has lots of gaps, so two vocal tracks on top of each other turn messy; wait for an intro or a dub.
2. **Play the reload.** When the crowd shouts at a drop, the DJ pulls the record back and plays it again. The title "Re-Rewind" is about that very habit.
3. **Leave room for the MC.** The MC hosts the night, so DJs keep instrumental stretches long enough to talk over.
4. **Step into neighbours.** 130 BPM sits beside fast house and breaks; grime at 140 sits beside dubstep.

## Where to hear UK garage in Asia

UK garage turns up on bass and house nights run by young DJ crews, more often in a small room with good speakers than in a big club. See [upcoming UK garage nights on FeestFinder](${nights('uk-garage', 'en')}), or open [the UK garage branch of the EDM tree](${branch('uk-garage', 'en')}) to hear its classic.

## Read next

- [What is dubstep?](${guide('dubstep', 'en')}) The darkest branch to split from UK garage.
- [What is drum & bass?](${guide('drum-and-bass', 'en')}) Jungle's descendant, and where garage learned its bass.
- [What is bass house?](${guide('bass-house', 'en')}) British basslines over modern house.`,
  },
  faq: [
    { q: { vi: 'UK garage là gì?', en: 'What is UK garage?' }, a: { vi: 'UK garage là nhạc club London thập niên 1990, khoảng 130 BPM, kết hợp garage house của Mỹ với bass của jungle và vocal R&B cắt nhỏ. Nhịp 2-step bỏ bớt kick là dấu hiệu dễ nhận ra nhất.', en: 'UK garage is London club music from the 1990s, at about 130 BPM, joining American garage house with jungle bass and chopped R&B vocals. Its 2-step beat, with some of the kicks left out, is the easiest sign to spot.' } },
    { q: { vi: '2-step nghĩa là gì?', en: 'What does 2-step mean?' }, a: { vi: '2-step là kiểu trống của UK garage chỉ giữ một phần các cú kick thay vì đủ bốn phách như house. Khoảng trống đó cộng với hi-hat lắc tạo cảm giác nhún.', en: '2-step is the UK garage drum pattern that keeps only some of the kicks instead of all four, as house does. The gaps, together with swung hi-hats, create its hop.' } },
    { q: { vi: 'Grime có phải là UK garage không?', en: 'Is grime the same as UK garage?' }, a: { vi: 'Grime lớn lên từ UK garage ở Đông London đầu thập niên 2000 nhưng là một dòng riêng: khoảng 140 BPM, âm thanh lạnh và thô, và MC là trung tâm thay vì ca sĩ.', en: 'Grime grew out of UK garage in early 2000s East London but stands on its own: about 140 BPM, a cold, raw sound, and an MC at the centre instead of a singer.' } },
    { q: { vi: 'Bassline ở Sheffield là gì?', en: 'What is Sheffield bassline?' }, a: { vi: 'Bassline là nhánh 4/4 của garage gắn với club Niche ở Sheffield, khoảng 135–142 BPM, bass gắt và vocal nữ cao. "Heartbroken" của T2 (2007) là bản nổi tiếng nhất.', en: 'Bassline is the 4/4 side of garage tied to the club Niche in Sheffield, at about 135–142 BPM with harsh bass and high female vocals. T2\'s "Heartbroken" (2007) is its best-known record.' } },
    { q: { vi: 'Người mới nên nghe UK garage nào trước?', en: 'Where should a beginner start with UK garage?' }, a: { vi: '"Sincere" của MJ Cole cho bản 2-step đẹp nhất, "Re-Rewind" để hát theo, rồi "I Luv U" của Dizzee Rascal để nghe grime bắt đầu ra sao.', en: 'MJ Cole\'s "Sincere" for 2-step at its most beautiful, "Re-Rewind" to sing along to, then Dizzee Rascal\'s "I Luv U" to hear how grime began.' } },
  ],
  sources: [
    { title: 'The birth and impact of UK garage', url: 'https://artsandculture.google.com/story/pwXx2l6iEhsV1w', publisher: 'TRENCH × Union Black, Google Arts & Culture' },
    { title: 'Grime: the complete history in 10 perfect tracks', url: 'https://mixmag.net/feature/history-of-grime', publisher: 'Mixmag' },
    { title: 'Nightclubbing: Sheffield’s Niche', url: 'https://daily.redbullmusicacademy.com/2015/09/nightclubbing-niche/', publisher: 'Red Bull Music Academy Daily' },
    { title: 'The beginner’s guide to: bassline', url: 'https://musicradar.com/news/beginners-guide-to-bassline', publisher: 'MusicRadar' },
    { title: 'UK garage', url: wiki('UK garage'), publisher: 'Wikipedia' },
  ],
  tracks: [
    { youtube: 'cy-djtiU5RE', artist: 'MJ Cole', title: 'Sincere', year: 1998, channel: 'MJColeVEVO', note: { vi: '2-step mượt như soul: bản kinh điển của nhánh.', en: '2-step as smooth as soul: the classic of the branch.' } },
    { youtube: 'uR3Vw8J8vUo', artist: 'Double 99', title: 'RIP Groove', year: 1997, channel: 'Skint Records', note: { vi: 'Speed garage: bass cong, nhịp dồn, không nghỉ.', en: 'Speed garage: warped bass, a driving beat and no rest.' } },
    { youtube: 'M0wv_cQv8As', artist: 'Artful Dodger feat. Craig David', title: 'Re-Rewind (The Crowd Say Bo Selecta)', year: 1999, channel: 'DemonMusicGroup', note: { vi: 'Bài hát về chính cái khoảnh khắc DJ kéo đĩa lại.', en: 'A song about the very moment the DJ pulls the record back.' } },
    { youtube: 'KG28976TmDM', artist: 'T2 feat. Jodie Aysha', title: 'Heartbroken', year: 2007, channel: 'T2VEVO', note: { vi: 'Bassline từ miền Bắc nước Anh lên tới bảng xếp hạng.', en: 'Bassline from the north of England, all the way into the charts.' } },
    { youtube: 'YH0KWX2a8zY', artist: 'Dizzee Rascal', title: 'I Luv U', year: 2003, channel: 'XL Recordings', note: { vi: 'Grime thời đầu: trống méo, lời sắc, không cần đánh bóng.', en: 'Early grime: distorted drums, sharp words, no polish needed.' } },
  ],
};
