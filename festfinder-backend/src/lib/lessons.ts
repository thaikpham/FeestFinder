import { L, type Localized } from './i18n.ts';

/*
 * What each lesson of the course teaches (owner, 2026-12-23; lib/course.ts puts them in order): for a
 * branch of the EDM tree how to spot it, where it came from, what it is mistaken for, what it is like
 * on the floor and who to hear first, then the questions. The page draws all of it, so every right
 * answer can be found on the page it is asked on.
 *
 * The histories were read on 2026-12-23 in the articles `sources` names, and are told in our own
 * words; how a floor moves and which names to start with are the editors' own.
 *
 * A question is written with its right answer first; `arrange` puts the answers in an order of their
 * own, the same every time, so a page and its cached copy agree.
 */

export interface Question { q: Localized; options: [Localized, Localized, Localized, Localized]; why: Localized }
export interface Lesson {
  /** How to know it in ten seconds. */
  tell: Localized;
  story: Localized;
  /** What to do on its floor. */
  floor: Localized;
  /** What it is mistaken for, and what parts them. */
  rivals: { key: string; diff: Localized }[];
  artists: string[];
  questions: Question[];
  /** Two other beats to tell its own from, by ear (lib/beats.ts). */
  ear: { among: [string, string]; why: Localized };
  sources: { title: string; url: string }[];
}

const wiki = (title: string, page = title.replace(/ /g, '_')) => ({ title, url: 'https://en.wikipedia.org/wiki/' + page });
const same = (s: string) => L(s, s);
const q = (en: string, vi: string, options: Question['options'], why: Localized): Question => ({ q: L(en, vi), options, why });

export const LESSONS: Record<string, Lesson> = {
  downtempo: {
    tell: L('About 90 BPM and in no hurry: a soft broken beat, or no beat at all, under long chords.', 'Khoảng 90 BPM, thong thả: nhịp gãy mềm, có khi không có nhịp, dưới những hợp âm ngân dài.'),
    story: L(
      'Brian Eno gave ambient its name in the 1970s with albums such as Discreet Music and Music for Airports: sound you may follow closely or simply live in. In Britain’s early rave years, clubs opened a chill-out room beside the main floor, where ambient, dub and slow beats let people rest. In Bristol hip-hop slowed down and turned melancholy, and became trip hop: Massive Attack, Portishead, Tricky.',
      'Brian Eno đặt tên cho ambient vào thập niên 1970 với những album như Discreet Music và Music for Airports: âm thanh để nghe thật kỹ, hoặc chỉ để ở trong nó. Những năm đầu của rave Anh, club mở thêm phòng chill-out cạnh sàn chính, nơi ambient, dub và nhịp chậm cho người ta nghỉ. Ở Bristol, hip-hop chậm lại, buồn hơn và thành trip hop: Massive Attack, Portishead, Tricky.'),
    floor: L('You meet it at the edges of a night: the warm-up, the chill-out room, the sunrise. Sit down, drink some water, listen.', 'Bạn gặp nó ở hai đầu của đêm: lúc khởi động, trong phòng chill-out, khi trời sáng. Ngồi xuống, uống nước và nghe.'),
    rivals: [
      { key: 'breaks', diff: L('The same broken beat, but breaks runs at 126 BPM and wants you moving.', 'Cùng kiểu nhịp gãy, nhưng breaks chạy 126 BPM và muốn bạn nhảy.') },
      { key: 'house', diff: L('House is warm too, but its kick lands on every beat and never rests.', 'House cũng ấm, nhưng kick của house đánh đủ mọi phách, không nghỉ.') },
    ],
    artists: ['Brian Eno', 'Massive Attack', 'Portishead', 'Aphex Twin', 'Tricky'],
    questions: [
      q('Who gave ambient music its name?', 'Ai đặt tên cho nhạc ambient?', [same('Brian Eno'), same('Frankie Knuckles'), same('Juan Atkins'), same('Giorgio Moroder')],
        L('Eno used the word for albums such as Music for Airports.', 'Eno dùng từ này cho những album như Music for Airports.')),
      q('What was a chill-out room for?', 'Phòng chill-out để làm gì?', [L('Resting beside the main floor', 'Nghỉ ngơi cạnh sàn chính'), L('Rehearsing a DJ set', 'Tập trước set DJ'), L('The hardest music of the night', 'Phần nhạc nặng nhất đêm'), L('Leaving coats and bags', 'Gửi áo khoác và túi')],
        L('Ambient, dub and slow beats played there while the main floor raved on.', 'Ở đó phát ambient, dub và nhịp chậm trong lúc sàn chính vẫn quẩy.')),
      q('Which city did trip hop come from?', 'Trip hop đến từ thành phố nào?', [same('Bristol'), same('Detroit'), same('Rotterdam'), same('Frankfurt')],
        L('Massive Attack, Portishead and Tricky are all of the Bristol sound.', 'Massive Attack, Portishead và Tricky đều thuộc chất nhạc Bristol.')),
    ],
    ear: { among: ['house', 'drum-and-bass'], why: L('The slowest of the three, with gaps where house would kick.', 'Chậm nhất trong ba nhịp, có khoảng trống ở chỗ house sẽ đánh kick.') },
    sources: [wiki('Ambient music'), wiki('Trip hop'), wiki('Downtempo')],
  },

  retro: {
    tell: L('A steady kick around 120 BPM, an open hi-hat between the kicks, and a bassline that hops up and down an octave.', 'Kick đều quanh 120 BPM, hi-hat mở xen giữa các kick, và bassline nhảy lên xuống một quãng tám.'),
    story: L(
      'Disco filled the clubs of New York in the 1970s, and its kick on every beat is the one house, techno and trance still stand on. In 1977 Giorgio Moroder and Donna Summer traded the orchestra for a Moog synthesizer on I Feel Love. In America the fashion collapsed after Disco Demolition Night in July 1979, but disco stayed popular in Italy and parts of Europe, where it went electronic: Italo disco, and later eurodance.',
      'Disco lấp đầy các club New York thập niên 1970, và tiếng kick trên mọi phách của nó là nền mà house, techno, trance vẫn đứng lên. Năm 1977, Giorgio Moroder và Donna Summer thay dàn nhạc bằng synth Moog trong I Feel Love. Ở Mỹ, mốt disco sụp sau Disco Demolition Night tháng 7/1979, nhưng ở Ý và một phần châu Âu disco vẫn được yêu và chuyển sang điện tử: Italo disco, rồi eurodance.'),
    floor: L('The friendliest floor for a first night: step on every kick, sing the hook, smile at strangers.', 'Sàn dễ chịu nhất cho đêm đầu tiên: bước theo từng kick, hát theo hook, cười với người lạ.'),
    rivals: [
      { key: 'house', diff: L('House grew out of it: the same kick, with loops and machines where disco has a song and a band.', 'House mọc ra từ nó: cùng tiếng kick, nhưng là vòng lặp và máy móc thay cho bài hát và ban nhạc.') },
      { key: 'trance', diff: L('Both soar, but trance is faster and stops the drums to let its melody through.', 'Cả hai đều bay bổng, nhưng trance nhanh hơn và ngừng trống để giai điệu lên tiếng.') },
    ],
    artists: ['Donna Summer', 'Giorgio Moroder', 'Chic', 'Kavinsky', 'Purple Disco Machine'],
    questions: [
      q('What did disco hand down to house, techno and trance?', 'Disco để lại gì cho house, techno và trance?', [L('The kick on every beat', 'Tiếng kick trên mọi phách'), L('The distorted kick', 'Tiếng kick méo'), L('Drums at half speed', 'Trống chạy nửa tốc độ'), L('The log drum', 'Tiếng log drum')],
        L('Four kicks to the bar: four on the floor.', 'Bốn kick mỗi ô nhịp: four-on-the-floor.')),
      q('What was new about I Feel Love in 1977?', 'I Feel Love năm 1977 mới ở điểm nào?', [L('A synthesizer in place of the orchestra', 'Synth thay cho dàn nhạc'), L('Rap over the beat', 'Rap trên nền nhịp'), L('No drums at all', 'Không có trống'), L('It was recorded live in a club', 'Thu trực tiếp trong club')],
        L('Moroder built it on a Moog, and dance music went electronic.', 'Moroder dựng bài bằng Moog, và nhạc nhảy bước sang điện tử.')),
      q('Where did disco stay popular after 1979?', 'Sau 1979, disco vẫn được yêu ở đâu?', [L('Italy and parts of Europe', 'Ý và một phần châu Âu'), L('Nowhere', 'Không nơi nào'), L('Only in Detroit', 'Chỉ ở Detroit'), L('Only in Goa', 'Chỉ ở Goa')],
        L('That is where Italo disco comes from.', 'Italo disco ra đời từ đó.')),
    ],
    ear: { among: ['breaks', 'dubstep'], why: L('A kick on every beat and a bass that hops an octave: disco.', 'Kick trên mọi phách và bass nhảy quãng tám: disco.') },
    sources: [wiki('Disco')],
  },

  house: {
    tell: L('A kick on every beat at about 124 BPM, a clap on two and four, an open hi-hat in between, and warm chords or a soul voice on top.', 'Kick trên mọi phách ở khoảng 124 BPM, clap ở phách hai và bốn, hi-hat mở xen giữa, bên trên là hợp âm ấm hoặc giọng soul.'),
    story: L(
      'House was made in Chicago in the early 1980s by DJs and producers of the city’s Black and queer clubs. By most tellings it is named after one of them, the Warehouse, where Frankie Knuckles was the resident DJ. They reworked disco records with drum machines until the machines carried the song alone; On and On, by Jesse Saunders in 1984, already has the sound.',
      'House được làm ra ở Chicago đầu thập niên 1980 bởi các DJ và producer trong những club của người da đen và cộng đồng queer. Theo cách kể phổ biến nhất, cái tên lấy từ một club như thế, the Warehouse, nơi Frankie Knuckles là DJ chính. Họ làm lại đĩa disco với trống máy, đến lúc máy tự gánh cả bài; On and On của Jesse Saunders năm 1984 đã có đủ chất ấy.'),
    floor: L('The heart of most club nights. Nod on the kick, let your hips answer the hi-hat, and don’t wait for a drop.', 'Trái tim của phần lớn đêm club. Gật theo kick, để hông đáp lại hi-hat, và đừng chờ drop.'),
    rivals: [
      { key: 'techno', diff: L('Techno is faster and colder: a machine loop where house has chords and voices.', 'Techno nhanh và lạnh hơn: vòng lặp máy móc ở chỗ house có hợp âm và giọng hát.') },
      { key: 'uk-garage', diff: L('Just as warm, but UK garage takes kicks away, so the beat skips.', 'Cũng ấm, nhưng UK garage bớt kick đi nên nhịp bước hụt.') },
    ],
    artists: ['Frankie Knuckles', 'Larry Heard', 'Masters at Work', 'Disclosure', 'Peggy Gou'],
    questions: [
      q('Where does the kick land in house?', 'Kick của house rơi vào đâu?', [L('On all four beats', 'Đủ cả bốn phách'), L('On the first beat only', 'Chỉ phách đầu'), L('Wherever the singer pauses', 'Chỗ ca sĩ nghỉ'), L('Between the beats', 'Giữa các phách')],
        L('That is four on the floor, the pulse it took from disco.', 'Đó là four-on-the-floor, mạch đập lấy từ disco.')),
      q('Which club is house said to be named after?', 'House được cho là lấy tên từ club nào?', [L('The Warehouse, Chicago', 'The Warehouse, Chicago'), L('Tresor, Berlin', 'Tresor, Berlin'), L('The Loft, New York', 'The Loft, New York'), L('Plastic People, London', 'Plastic People, London')],
        L('Frankie Knuckles was its resident DJ.', 'Frankie Knuckles là DJ chính ở đó.')),
      q('House or techno: what points to house?', 'House hay techno: dấu hiệu nào là house?', [L('Warm chords and a soul voice', 'Hợp âm ấm và giọng soul'), L('A cold loop with no voice', 'Vòng lặp lạnh, không giọng hát'), L('A distorted kick at 180 BPM', 'Kick méo ở 180 BPM'), L('One snare per bar', 'Một snare mỗi ô nhịp')],
        L('The kick is the same in both; what sits on top is not.', 'Kick của hai dòng giống nhau; thứ nằm bên trên thì khác.')),
    ],
    ear: { among: ['uk-garage', 'drum-and-bass'], why: L('The only one of the three with a kick on every beat.', 'Nhịp duy nhất trong ba có kick trên mọi phách.') },
    sources: [wiki('House music')],
  },

  breaks: {
    tell: L('The kick falls where you don’t expect it: a broken beat around 126 BPM, often on the booming Roland TR-808.', 'Kick rơi vào chỗ bạn không ngờ: nhịp gãy quanh 126 BPM, thường là tiếng trống ầm của Roland TR-808.'),
    story: L(
      'From 1973 hip-hop DJs such as Kool Herc looped the drum breaks of funk records, the few bars dancers waited for. In 1982 Planet Rock moved that idea onto a TR-808 drum machine, under a Kraftwerk melody, and electro was born. The broken beat then fed jungle, drum & bass and UK garage, and in the 1990s big beat mixed it with rock.',
      'Từ 1973, những DJ hip-hop như Kool Herc lặp lại đoạn trống break trong đĩa funk, vài ô nhịp mà dân nhảy chờ đợi. Năm 1982, Planet Rock đưa ý tưởng đó lên trống máy TR-808, dưới một giai điệu của Kraftwerk, và electro ra đời. Nhịp gãy ấy nuôi tiếp jungle, drum & bass và UK garage, còn thập niên 1990 big beat trộn nó với rock.'),
    floor: L('Breakers’ music. Let the snare on two and four lead you, not the kick.', 'Nhạc của dân breaking. Để snare ở phách hai và bốn dẫn bạn, đừng bám theo kick.'),
    rivals: [
      { key: 'house', diff: L('The same speed, but the kick of house never moves off the beat.', 'Cùng tốc độ, nhưng kick của house không bao giờ rời phách.') },
      { key: 'drum-and-bass', diff: L('The same idea, much faster: 174 BPM against 126.', 'Cùng ý tưởng nhưng nhanh hơn hẳn: 174 so với 126 BPM.') },
    ],
    artists: ['The Chemical Brothers', 'Fatboy Slim', 'The Prodigy', 'Egyptian Lover', 'Stanton Warriors'],
    questions: [
      q('What makes a beat “broken”?', 'Thế nào là nhịp “gãy”?', [L('The kick skips instead of hitting all four beats', 'Kick bỏ phách thay vì đánh đủ bốn'), L('The tempo keeps changing', 'Tempo đổi liên tục'), L('The record is scratched', 'Đĩa bị xước'), L('There are no drums', 'Không có trống')],
        L('The gaps are what make it bounce.', 'Chính những khoảng trống làm nó nảy.')),
      q('Which machine gave electro its drums?', 'Tiếng trống của electro đến từ máy nào?', [same('Roland TR-808'), same('Roland TB-303'), same('Moog'), same('Technics SL-1200')],
        L('The 303 is acid’s squelch, the Moog drove I Feel Love, the 1200 is a turntable.', '303 là tiếng réo của acid, Moog nằm trong I Feel Love, còn 1200 là mâm đĩa.')),
      q('Which branch grew from the broken beat?', 'Nhánh nào mọc ra từ nhịp gãy?', [same('Drum & bass'), same('Trance'), same('Hardstyle'), same('Disco')],
        L('Through jungle, which sped the breaks up.', 'Qua jungle, dòng nhạc tăng tốc những đoạn break.')),
    ],
    ear: { among: ['techno', 'trance'], why: L('The others kick on all four beats; this one skips.', 'Hai nhịp kia đánh kick đủ bốn phách; nhịp này bỏ phách.') },
    sources: [wiki('Breakbeat'), wiki('Electro', 'Electro_(music)')],
  },

  techno: {
    tell: L('A driving kick around 136 BPM and one loop that hardly changes: no song, no big drop, only the machine.', 'Kick dồn quanh 136 BPM và một vòng lặp gần như không đổi: không bài hát, không drop lớn, chỉ có máy.'),
    story: L(
      'Techno came out of Detroit in the first half of the 1980s. Juan Atkins, Derrick May and Kevin Saunderson dreamed of the future with synthesizers and drum machines. In 1988 a British compilation, Techno! The New Dance Sound of Detroit, made the name stick, and labels such as Tresor in Berlin gave it a second home.',
      'Techno ra đời ở Detroit nửa đầu thập niên 1980. Juan Atkins, Derrick May và Kevin Saunderson mơ về tương lai bằng synth và trống máy. Năm 1988, tuyển tập Techno! The New Dance Sound of Detroit phát hành ở Anh làm cái tên này trụ lại, và những label như Tresor ở Berlin cho nó ngôi nhà thứ hai.'),
    floor: L('It sinks in slowly: give it ten minutes before you judge. The change is in the small things, a hi-hat that opens, a loop that shifts.', 'Nó ngấm chậm: cho nó mười phút rồi hãy đánh giá. Thay đổi nằm ở chuyện nhỏ, một hi-hat mở ra, một vòng lặp lệch đi.'),
    rivals: [
      { key: 'trance', diff: L('They can share a tempo, but trance climbs to a melody while techno keeps you in the loop.', 'Có thể cùng tempo, nhưng trance leo tới giai điệu còn techno giữ bạn trong vòng lặp.') },
      { key: 'house', diff: L('House is slower and warmer, with chords and a voice.', 'House chậm và ấm hơn, có hợp âm và giọng hát.') },
    ],
    artists: ['Jeff Mills', 'Carl Cox', 'Nina Kraviz', 'Charlotte de Witte', 'Amelie Lens'],
    questions: [
      q('Which city did techno come from?', 'Techno đến từ thành phố nào?', [same('Detroit'), same('Berlin'), same('Chicago'), same('London')],
        L('Berlin became its second home later; Chicago is house.', 'Berlin là ngôi nhà thứ hai về sau; Chicago là house.')),
      q('Where does techno’s tension come from?', 'Độ căng của techno đến từ đâu?', [L('Repetition', 'Sự lặp lại'), L('A chorus everyone sings', 'Điệp khúc ai cũng hát'), L('A long break with no drums', 'Đoạn dài không trống'), L('A guitar solo', 'Đoạn solo guitar')],
        L('A loop that hardly changes makes every small change big.', 'Khi vòng lặp gần như không đổi, thay đổi nhỏ nào cũng thành lớn.')),
      q('Techno and trance at the same tempo: what parts them?', 'Techno và trance cùng tempo: khác nhau ở đâu?', [L('Trance climbs to a melody', 'Trance leo tới giai điệu'), L('Trance has no kick', 'Trance không có kick'), L('Techno is always sung', 'Techno luôn có người hát'), L('Techno uses broken beats', 'Techno dùng nhịp gãy')],
        L('Techno stays in the loop, trance leaves it for the tune.', 'Techno ở lại vòng lặp, trance rời nó để theo giai điệu.')),
    ],
    ear: { among: ['uk-garage', 'dubstep'], why: L('Four kicks to the bar and a loop, with no clap to lean on.', 'Bốn kick mỗi ô nhịp và một vòng lặp, không có clap để bám.') },
    sources: [wiki('Techno')],
  },

  'global-bass': {
    tell: L('Drums from one place in front: the deep, tuneful log drum of amapiano at 112 BPM, the tamborzão of baile funk, or a Vietnamese pop song remade over pounding bass, Vinahouse.', 'Tiếng trống của một nơi cụ thể đứng ở trước: log drum trầm và có giai điệu của amapiano ở 112 BPM, tamborzão của baile funk, hay một bài nhạc Việt làm lại trên nền bass dồn: Vinahouse.'),
    story: L(
      'Not one genre but many cities answering house and hip-hop their own way. In the 1980s the favelas of Rio de Janeiro turned Miami bass into baile funk. South Africa joined deep house, piano and the log drum into amapiano. In Vietnam’s dance halls of the 1990s people said nhạc sàn or nhạc bay; now it is Vinahouse, and Vietnamese communities took it to California and Australia.',
      'Đây không phải một dòng nhạc mà là nhiều thành phố đáp lại house và hip-hop theo cách của mình. Thập niên 1980, các favela ở Rio de Janeiro biến Miami bass thành baile funk. Nam Phi ghép deep house, piano và log drum thành amapiano. Ở vũ trường Việt Nam thập niên 1990, người ta gọi là nhạc sàn, nhạc bay; nay là Vinahouse, và cộng đồng người Việt mang nó sang California và Úc.'),
    floor: L('Drop your weight and move from the hips: here the bass leads, not the kick. If you grew up in Vietnam, start from the Vinahouse you already know.', 'Hạ trọng tâm và nhảy bằng hông: ở đây bass dẫn, không phải kick. Nếu lớn lên ở Việt Nam, hãy bắt đầu từ Vinahouse bạn đã biết.'),
    rivals: [
      { key: 'house', diff: L('Amapiano grew from it, but plays slower, with a log drum where house has a bassline.', 'Amapiano mọc ra từ house, nhưng chậm hơn và có log drum ở chỗ house có bassline.') },
      { key: 'breaks', diff: L('Breaks is New York’s 808; global bass brings each city’s own drums.', 'Breaks là trống 808 của New York; global bass mang tiếng trống riêng của từng thành phố.') },
    ],
    artists: ['Kabza De Small', 'DJ Maphorisa', 'Uncle Waffles', 'DJ Hoàng Anh'],
    questions: [
      q('What does the log drum do in amapiano?', 'Log drum làm gì trong amapiano?', [L('Plays a deep bassline with a tune', 'Chơi bassline trầm có giai điệu'), L('Keeps a kick on every beat', 'Giữ kick trên mọi phách'), L('Marks the end of the song', 'Báo hết bài'), L('Rattles very high', 'Rung ở âm rất cao')],
        L('It is bass and melody at once.', 'Nó vừa là bass vừa là giai điệu.')),
      q('What was Vinahouse called at first?', 'Ban đầu Vinahouse được gọi là gì?', [L('Nhạc sàn, nhạc bay', 'Nhạc sàn, nhạc bay'), same('Baile funk'), same('Italo disco'), same('Trip hop')],
        L('The names of Vietnam’s dance halls in the 1990s.', 'Cách gọi ở vũ trường Việt Nam thập niên 1990.')),
      q('Where does baile funk come from?', 'Baile funk đến từ đâu?', [same('Rio de Janeiro'), L('South Africa', 'Nam Phi'), same('New York'), same('Goa')],
        L('Its favelas built it on Miami bass in the 1980s.', 'Các favela ở đó dựng nó trên Miami bass thập niên 1980.')),
    ],
    ear: { among: ['techno', 'breaks'], why: L('Shakers on every step and a bass that sings: the log drum.', 'Shaker chạy đều và một tiếng bass biết hát: log drum.') },
    sources: [wiki('Amapiano'), wiki('Funk carioca'), wiki('Vinahouse')],
  },

  trance: {
    tell: L('About 138 BPM, a bass note between every two kicks, and a melody that climbs until the drums fall away and come back.', 'Khoảng 138 BPM, một nốt bass giữa mỗi hai kick, và giai điệu leo dần tới lúc trống biến mất rồi trở lại.'),
    story: L(
      'Trance took shape in Frankfurt in the late 1980s and early 1990s, on labels such as Eye Q and Harthouse. DJ Dag, of Dance 2 Trance, says he was the first to call his music that, after the state it puts you in. A track runs long because the journey is the point: layer on layer, a climax, a soft breakdown with no drums, and the climb again.',
      'Trance thành hình ở Frankfurt cuối thập niên 1980, đầu 1990, trên những label như Eye Q và Harthouse. DJ Dag của Dance 2 Trance nói anh là người đầu tiên gọi nhạc mình như thế, theo trạng thái nó đưa bạn vào. Một bài trance dài vì hành trình mới là chính: từng lớp chồng lên, cao trào, đoạn breakdown êm không trống, rồi lại leo.'),
    floor: L('When the drums stop, stay. Close your eyes, raise your hands, and wait for the beat to come back with everyone.', 'Khi trống dừng, đừng rời sàn. Nhắm mắt, giơ tay và chờ nhịp trở lại cùng mọi người.'),
    rivals: [
      { key: 'psytrance', diff: L('Its child: faster, with a rolling bass and strange sounds where trance has a tune to hum.', 'Con của nó: nhanh hơn, bass cuộn và âm thanh kỳ lạ ở chỗ trance có giai điệu để ngân nga.') },
      { key: 'hardstyle', diff: L('Just as melodic, but the kick is distorted and plays notes.', 'Cũng giàu giai điệu, nhưng kick bị méo và có cao độ.') },
    ],
    artists: ['Paul van Dyk', 'Armin van Buuren', 'Tiësto', 'Above & Beyond', 'Ferry Corsten'],
    questions: [
      q('What happens in a breakdown?', 'Breakdown là lúc nào?', [L('The drums stop and the melody is left alone', 'Trống dừng, chỉ còn giai điệu'), L('The sound system fails', 'Dàn loa bị hỏng'), L('The kick doubles its speed', 'Kick tăng gấp đôi tốc độ'), L('One DJ hands over to the next', 'DJ này nhường DJ kia')],
        L('It is a rest before the climb begins again.', 'Đó là lúc nghỉ trước khi leo tiếp.')),
      q('In which city did trance take shape?', 'Trance thành hình ở thành phố nào?', [same('Frankfurt'), same('Chicago'), same('Bristol'), same('Rio de Janeiro')],
        L('On labels such as Eye Q and Harthouse.', 'Trên những label như Eye Q và Harthouse.')),
      q('Where does the bass sit in trance?', 'Bass của trance nằm ở đâu?', [L('Between the kicks', 'Giữa các kick'), L('On top of every kick', 'Trùng với mọi kick'), L('Once every four bars', 'Bốn ô nhịp một lần'), L('Nowhere, it has none', 'Không có bass')],
        L('Kick, bass, kick, bass: that is the gallop you feel.', 'Kick, bass, kick, bass: đó là nhịp phi bạn cảm thấy.')),
    ],
    ear: { among: ['breaks', 'dubstep'], why: L('A steady kick, a bass that answers it, and a melody climbing over both.', 'Kick đều, bass đáp lại, và giai điệu leo lên trên cả hai.') },
    sources: [wiki('Trance music')],
  },

  psytrance: {
    tell: L('About 145 BPM and a bass that never rests: three quick notes after every kick, with squelching sounds flying over the gallop.', 'Khoảng 145 BPM và bass không nghỉ: ba nốt nhanh sau mỗi kick, bên trên là những âm thanh réo bay lượn.'),
    story: L(
      'In the 1980s DJs on the beaches of Goa, India, played travellers instrumental mixes with a cosmic, psychedelic air. By the early 1990s the parties had a sound of their own, Goa trance. By the late 1990s people were calling it psychedelic trance, and festivals such as VooV in Germany gave it a home outdoors.',
      'Thập niên 1980, các DJ trên bãi biển Goa, Ấn Độ, chơi cho khách du lịch những bản mix không lời đậm chất vũ trụ, psychedelic. Đầu thập niên 1990, những bữa tiệc ấy có âm thanh của riêng mình: Goa trance. Cuối thập niên 1990 người ta gọi nó là psychedelic trance, và những lễ hội như VooV ở Đức cho nó một ngôi nhà ngoài trời.'),
    floor: L('Outdoors, for hours, often into the morning. Small steps and loose knees: a track lasts six to ten minutes, so save your legs.', 'Ngoài trời, hàng giờ liền, thường tới sáng. Bước nhỏ, đầu gối thả lỏng: một bài dài sáu tới mười phút, nên giữ sức cho đôi chân.'),
    rivals: [
      { key: 'trance', diff: L('Trance leaves one bass note between the kicks and gives you a melody to hold.', 'Trance chỉ để một nốt bass giữa các kick và cho bạn một giai điệu để bám vào.') },
      { key: 'techno', diff: L('Both hypnotise, but techno is slower and drier, with room between its sounds.', 'Cả hai đều thôi miên, nhưng techno chậm và khô hơn, có khoảng trống giữa các âm.') },
    ],
    artists: ['Astral Projection', 'Infected Mushroom', 'Juno Reactor', 'Ace Ventura', 'Vini Vici'],
    questions: [
      q('What does the bass do in psytrance?', 'Bass của psytrance làm gì?', [L('Fills every gap between the kicks', 'Lấp mọi khoảng trống giữa các kick'), L('Plays once a bar', 'Mỗi ô nhịp một nốt'), L('Follows the singer', 'Đi theo ca sĩ'), L('Waits for the drop', 'Chờ tới drop')],
        L('Three quick notes after each kick: the gallop.', 'Ba nốt nhanh sau mỗi kick: nhịp phi.')),
      q('Where did Goa trance begin?', 'Goa trance bắt đầu ở đâu?', [L('On the beaches of Goa, India', 'Trên bãi biển Goa, Ấn Độ'), L('In a club in Frankfurt', 'Trong một club ở Frankfurt'), L('In a record shop in Croydon', 'Trong tiệm đĩa ở Croydon'), L('On the radio in London', 'Trên radio ở London')],
        L('Goa is the place, not a DJ’s name.', 'Goa là tên nơi chốn, không phải tên DJ.')),
      q('How long is a usual psytrance track?', 'Một bài psytrance thường dài bao lâu?', [L('Six to ten minutes', 'Sáu tới mười phút'), L('Two minutes', 'Hai phút'), L('Thirty seconds', 'Ba mươi giây'), L('An hour', 'Một tiếng')],
        L('Time enough to add a layer, and another.', 'Đủ thời gian để thêm một lớp, rồi một lớp nữa.')),
    ],
    ear: { among: ['house', 'dubstep'], why: L('The bass gallops: three notes after every kick.', 'Bass phi nước đại: ba nốt sau mỗi kick.') },
    sources: [wiki('Goa trance'), wiki('Psychedelic trance')],
  },

  hardcore: {
    tell: L('The fastest floor in the tree: 160 to 200 BPM and more, with a kick so distorted that it is the bass.', 'Sàn nhanh nhất trên cây: 160 tới 200 BPM và hơn, với tiếng kick méo tới mức nó chính là bass.'),
    story: L(
      'In 1990 the German producer Marc Trauner released We Have Arrived as Mescalinum United, often named as the first hardcore record. In Rotterdam, Paul Elstak and DJ Rob played it harder and faster and the crowd got a name: gabber, Amsterdam slang for mate. Elstak founded Rotterdam Records in 1992, and Thunderdome parties grew to 40,000 people.',
      'Năm 1990, producer người Đức Marc Trauner phát hành We Have Arrived dưới tên Mescalinum United, thường được coi là bản hardcore đầu tiên. Ở Rotterdam, Paul Elstak và DJ Rob chơi cứng và nhanh hơn, và đám đông có tên gọi: gabber, tiếng lóng Amsterdam nghĩa là bạn thân. Elstak lập Rotterdam Records năm 1992, còn tiệc Thunderdome lớn tới 40.000 người.'),
    floor: L('Its dance is hakken, quick steps close to the floor. Wear ear plugs, drink water and take breaks: nothing in the tree works you harder.', 'Điệu nhảy của nó là hakken, bước nhanh sát sàn. Đeo nút tai, uống nước và nghỉ giữa chừng: không nhánh nào tốn sức hơn.'),
    rivals: [
      { key: 'hardstyle', diff: L('Slower, about 155 BPM, with a tuned kick and a melody to sing.', 'Chậm hơn, khoảng 155 BPM, kick có cao độ và có giai điệu để hát.') },
      { key: 'techno', diff: L('Hard techno borrows the distorted kick, but stays near 150 BPM.', 'Hard techno mượn tiếng kick méo, nhưng chỉ quanh 150 BPM.') },
    ],
    artists: ['DJ Paul Elstak', 'Angerfist', 'Miss K8', 'Dr. Peacock', 'Sefa'],
    questions: [
      q('What does “gabber” mean?', '“Gabber” nghĩa là gì?', [L('Mate', 'Bạn thân'), L('Hammer', 'Cái búa'), L('Storm', 'Cơn bão'), L('Fast', 'Nhanh')],
        L('Amsterdam slang, first said about Rotterdam’s crowd.', 'Tiếng lóng Amsterdam, ban đầu nói về đám đông Rotterdam.')),
      q('What plays the bass in gabber?', 'Bass của gabber đến từ đâu?', [L('The distorted kick itself', 'Chính tiếng kick méo'), L('A log drum', 'Log drum'), L('A double bass', 'Đàn contrabass'), L('A singer', 'Ca sĩ')],
        L('Distortion stretches the kick until it fills the low end.', 'Độ méo kéo dài tiếng kick tới khi nó lấp đầy dải trầm.')),
      q('Gabber or hardstyle: what gives gabber away?', 'Gabber hay hardstyle: dấu hiệu nào là gabber?', [L('160 BPM and up', 'Từ 160 BPM trở lên'), L('A melody to sing', 'Có giai điệu để hát'), L('A skipping kick', 'Kick bỏ phách'), L('Jazz chords', 'Hợp âm jazz')],
        L('Hardstyle stays around 155 and saves room for a tune.', 'Hardstyle dừng quanh 155 và chừa chỗ cho giai điệu.')),
    ],
    ear: { among: ['house', 'breaks'], why: L('Far faster than the others, and its kick is the bass.', 'Nhanh hơn hẳn hai nhịp kia, và kick của nó chính là bass.') },
    sources: [wiki('Hardcore', 'Hardcore_(electronic_dance_music_genre)'), wiki('Gabber')],
  },

  hardstyle: {
    tell: L('About 155 BPM, a distorted kick that plays notes, a bass that answers between the kicks, and a huge melody after a long pause.', 'Khoảng 155 BPM, kick méo có cao độ, bass đáp lại giữa các kick, và một giai điệu khổng lồ sau quãng nghỉ dài.'),
    story: L(
      'Hardstyle grew in the Netherlands, Belgium and Italy in the late 1990s, out of hard trance and hardcore. The first records ran near 140 BPM with a bass between the kicks, the reverse bass; now most sit between 150 and 160. Producers learned to stretch and tune the kick until it could play the bassline by itself.',
      'Hardstyle lớn lên ở Hà Lan, Bỉ và Ý cuối thập niên 1990, từ hard trance và hardcore. Những đĩa đầu chạy quanh 140 BPM với tiếng bass nằm giữa các kick, gọi là reverse bass; nay phần lớn ở 150 tới 160. Producer học cách kéo dài và chỉnh cao độ tiếng kick tới khi nó tự chơi được bassline.'),
    floor: L('Made for arenas. Hands up through the melody, then jump when the kicks come back.', 'Sinh ra cho sân khấu lớn. Giơ tay suốt đoạn giai điệu, rồi nhảy khi kick trở lại.'),
    rivals: [
      { key: 'hardcore', diff: L('Faster, 160 BPM and up, and more about force than about a tune.', 'Nhanh hơn, từ 160 BPM, thiên về sức nặng hơn là giai điệu.') },
      { key: 'trance', diff: L('Trance has the melody and the pause too, over a clean kick.', 'Trance cũng có giai điệu và quãng nghỉ, nhưng trên tiếng kick sạch.') },
    ],
    artists: ['Headhunterz', 'Wildstylez', 'Brennan Heart', 'D-Block & S-te-Fan', 'Sub Zero Project'],
    questions: [
      q('What is a reverse bass?', 'Reverse bass là gì?', [L('A bass that sounds between the kicks', 'Bass vang lên giữa các kick'), L('A track played backwards', 'Bài nhạc phát ngược'), L('A bass guitar upside down', 'Đàn bass lật ngược'), L('A bass only the DJ hears', 'Tiếng bass chỉ DJ nghe')],
        L('It gave early hardstyle its lopsided push.', 'Nó tạo ra lực đẩy lệch của hardstyle thời đầu.')),
      q('What is special about hardstyle’s kick?', 'Kick của hardstyle có gì đặc biệt?', [L('It is tuned, so it plays notes', 'Có cao độ nên chơi được nốt'), L('It is softer than the clap', 'Nhỏ hơn cả tiếng clap'), L('It sounds once a bar', 'Mỗi ô nhịp một lần'), L('It is a recorded log drum', 'Là tiếng log drum thu lại')],
        L('Stretched and distorted, it can carry the bassline alone.', 'Được kéo dài và làm méo, nó tự gánh được bassline.')),
      q('Which two sounds did hardstyle grow from?', 'Hardstyle lớn lên từ hai dòng nào?', [L('Hard trance and hardcore', 'Hard trance và hardcore'), L('Disco and jungle', 'Disco và jungle'), L('Dubstep and house', 'Dubstep và house'), L('Ambient and electro', 'Ambient và electro')],
        L('The melody of one, the weight of the other.', 'Giai điệu của dòng này, sức nặng của dòng kia.')),
    ],
    ear: { among: ['uk-garage', 'house'], why: L('The fastest of the three, with a bass that answers a distorted kick.', 'Nhanh nhất trong ba, với bass đáp lại tiếng kick méo.') },
    sources: [wiki('Hardstyle')],
  },

  'drum-and-bass': {
    tell: L('Very fast broken drums, about 174 BPM, over a deep bass that moves at half their speed.', 'Trống gãy rất nhanh, khoảng 174 BPM, trên bass sâu đi chậm bằng nửa trống.'),
    story: L(
      'Jungle came out of Britain’s raves and Jamaican sound system culture in the early 1990s. Producers sped up the Amen break, a drum solo from a record by The Winstons, and set the deep bass of reggae and dub under it. By the middle of the decade it had become drum & bass, which now runs from soulful liquid to cold neurofunk.',
      'Jungle ra đời từ rave Anh và văn hóa sound system Jamaica đầu thập niên 1990. Producer tăng tốc Amen break, đoạn solo trống trong một đĩa của The Winstons, rồi đặt bass sâu của reggae và dub bên dưới. Giữa thập niên ấy nó thành drum & bass, nay trải từ liquid giàu chất soul tới neurofunk lạnh.'),
    floor: L('Choose your speed: run with the drums, or sway with the bass at half the tempo. Both are right.', 'Chọn tốc độ của bạn: chạy theo trống, hoặc đung đưa theo bass ở nửa tempo. Cách nào cũng đúng.'),
    rivals: [
      { key: 'uk-garage', diff: L('Gaps in the kick here too, but 40 BPM slower and with a swing.', 'Kick cũng bỏ phách, nhưng chậm hơn 40 BPM và có swing.') },
      { key: 'dubstep', diff: L('The same deep bass, but the drums of dubstep walk where these run.', 'Cùng bass sâu, nhưng trống dubstep đi bộ còn trống ở đây chạy.') },
    ],
    artists: ['Goldie', 'LTJ Bukem', 'Noisia', 'Chase & Status', 'Sub Focus'],
    questions: [
      q('What is the Amen break?', 'Amen break là gì?', [L('A drum solo by The Winstons', 'Đoạn solo trống của The Winstons'), L('A rest in the middle of a set', 'Quãng nghỉ giữa set'), L('A club in London', 'Một club ở London'), L('The last song of the night', 'Bài cuối của đêm')],
        L('Sped up, it became the drums of jungle.', 'Tăng tốc lên, nó thành trống của jungle.')),
      q('The drums race at 174 BPM. What moves at half that?', 'Trống chạy 174 BPM. Thứ gì đi bằng nửa tốc độ đó?', [L('The bass', 'Bass'), L('The hi-hats', 'Hi-hat'), L('The snare', 'Snare'), L('Nothing', 'Không gì cả')],
        L('That is why you can dance to it slowly.', 'Nhờ vậy bạn vẫn nhảy chậm được.')),
      q('Whose culture gave jungle its deep bass?', 'Bass sâu của jungle đến từ văn hóa nào?', [L('Jamaican sound systems', 'Sound system Jamaica'), L('Italian disco', 'Disco Ý'), L('Rio’s favelas', 'Favela ở Rio'), L('The beaches of Goa', 'Bãi biển Goa')],
        L('Reggae and dub, carried by sound systems to Britain’s raves.', 'Reggae và dub, theo sound system vào rave Anh.')),
    ],
    ear: { among: ['downtempo', 'trance'], why: L('Broken drums at a run, over a slow, wide bass.', 'Trống gãy chạy nhanh trên tiếng bass rộng và chậm.') },
    sources: [wiki('Jungle music'), wiki('Drum and bass')],
  },

  'uk-garage': {
    tell: L('About 134 BPM, but the kick skips: the beat stumbles and swings under chopped-up voices and a warm bass.', 'Khoảng 134 BPM nhưng kick bỏ phách: nhịp vấp và lắc lư dưới những giọng hát cắt nhỏ và bass ấm.'),
    story: L(
      'In 1990s London DJs played New York’s garage house at about 130 BPM instead of 120, for people who wanted a warmer room than jungle. Pirate radio spread it. Then producers took kicks out of the bar and it became 2-step. Grime and dubstep both grew out of it.',
      'London thập niên 1990, DJ chơi garage house của New York ở khoảng 130 BPM thay vì 120, cho những người muốn một căn phòng ấm hơn jungle. Radio lậu lan nó đi. Rồi producer rút bớt kick khỏi ô nhịp và nó thành 2-step. Grime và dubstep đều mọc ra từ đây.'),
    floor: L('Light feet: step into the gaps the kick leaves, and let your shoulders carry the swing.', 'Bước chân nhẹ: bước vào khoảng trống kick để lại, và để vai giữ nhịp lắc.'),
    rivals: [
      { key: 'house', diff: L('Its parent keeps the kick on every beat; 2-step doesn’t.', 'Cha mẹ của nó giữ kick trên mọi phách; 2-step thì không.') },
      { key: 'drum-and-bass', diff: L('A broken kick too, but racing at 174 BPM.', 'Kick cũng gãy, nhưng lao đi ở 174 BPM.') },
    ],
    artists: ['MJ Cole', 'Artful Dodger', 'DJ EZ', 'Todd Edwards', 'Burial'],
    questions: [
      q('What does 2-step leave out?', '2-step bỏ đi thứ gì?', [L('Some of the four kicks', 'Vài tiếng trong bốn kick'), L('The snare', 'Snare'), L('The bass', 'Bass'), L('The voices', 'Giọng hát')],
        L('The gaps are where you step.', 'Khoảng trống ấy là chỗ bạn bước.')),
      q('What did London’s DJs do to New York garage?', 'DJ London đã làm gì với garage New York?', [L('Played it faster, at about 130', 'Chơi nhanh hơn, khoảng 130'), L('Slowed it to 90', 'Làm chậm xuống 90'), L('Took out the voices', 'Bỏ giọng hát'), L('Played it with an orchestra', 'Chơi cùng dàn nhạc')],
        L('Closer to the speed of the raves around it.', 'Gần với tốc độ của những buổi rave quanh nó.')),
      q('What grew out of UK garage?', 'Dòng nào mọc ra từ UK garage?', [L('Grime and dubstep', 'Grime và dubstep'), L('House and disco', 'House và disco'), L('Trance and psytrance', 'Trance và psytrance'), L('Gabber and hardstyle', 'Gabber và hardstyle')],
        L('Dubstep kept its bass, grime its MCs.', 'Dubstep giữ lại bass, grime giữ lại MC.')),
    ],
    ear: { among: ['trance', 'dubstep'], why: L('It swings: the kick is missing where you expect it, the hi-hats lean late.', 'Nó lắc lư: kick vắng ở chỗ bạn chờ, hi-hat ngả về sau.') },
    sources: [wiki('UK garage')],
  },

  dubstep: {
    tell: L('140 BPM that feels like 70: one heavy snare in the middle of the bar, plenty of space, and a bass that wobbles.', '140 BPM mà nghe như 70: một tiếng snare nặng ở giữa ô nhịp, nhiều khoảng trống, và bass rung lắc.'),
    story: L(
      'South London, the early 2000s. Around the Big Apple record shop in Croydon and a club night called FWD>>, young producers stripped garage down to drums, space and sub-bass; the word dubstep appeared around 2001. Later American producers such as Skrillex made it loud and metallic, and brostep took it to the big stages.',
      'Nam London, đầu thập niên 2000. Quanh tiệm đĩa Big Apple ở Croydon và đêm club FWD>>, những producer trẻ lột garage xuống còn trống, khoảng trống và sub-bass; từ dubstep xuất hiện khoảng năm 2001. Về sau producer Mỹ như Skrillex làm nó to và đậm chất kim loại, và brostep đưa nó lên sân khấu lớn.'),
    floor: L('Slow your body down: nod on the snare, not on the hi-hats. On a good system you feel the sub in your chest.', 'Thả chậm cơ thể: gật theo snare, đừng theo hi-hat. Với dàn loa tốt, bạn cảm được sub trong lồng ngực.'),
    rivals: [
      { key: 'future-bass', diff: L('The same half-time drums, but bright chords where dubstep growls.', 'Cùng trống nửa nhịp, nhưng là hợp âm sáng ở chỗ dubstep gầm.') },
      { key: 'drum-and-bass', diff: L('Shares the deep bass, at a run.', 'Chung bass sâu, nhưng chạy nhanh.') },
    ],
    artists: ['Skream', 'Benga', 'Mala', 'Skrillex', 'Excision'],
    questions: [
      q('Why does dubstep at 140 BPM feel slow?', 'Vì sao dubstep 140 BPM nghe lại chậm?', [L('One snare per bar: you count at half speed', 'Mỗi ô nhịp một snare: bạn đếm nửa tốc độ'), L('DJs slow the record down', 'DJ làm chậm đĩa'), L('It has no drums', 'Nó không có trống'), L('The bass comes in late', 'Bass vào trễ')],
        L('That is half time: 140 on paper, 70 in the body.', 'Đó là half-time: 140 trên giấy, 70 trong cơ thể.')),
      q('Where did dubstep’s first producers meet?', 'Những producer dubstep đầu tiên gặp nhau ở đâu?', [L('A record shop in Croydon', 'Một tiệm đĩa ở Croydon'), L('A beach in Goa', 'Một bãi biển ở Goa'), L('A warehouse in Chicago', 'Một nhà kho ở Chicago'), L('An arena in Rotterdam', 'Một nhà thi đấu ở Rotterdam')],
        L('Big Apple Records, in South London.', 'Big Apple Records, ở Nam London.')),
      q('What is brostep?', 'Brostep là gì?', [L('Dubstep made loud and metallic', 'Dubstep được làm to và đậm chất kim loại'), L('Dubstep without bass', 'Dubstep không có bass'), L('A slow dance for two', 'Điệu nhảy chậm cho hai người'), L('Another name for 2-step', 'Tên khác của 2-step')],
        L('Skrillex and other American producers took it to the big stages.', 'Skrillex và các producer Mỹ đưa nó lên sân khấu lớn.')),
    ],
    ear: { among: ['house', 'uk-garage'], why: L('One snare in the middle of the bar and a bass that wobbles.', 'Một tiếng snare giữa ô nhịp và bass rung lắc.') },
    sources: [wiki('Dubstep')],
  },

  'future-bass': {
    tell: L('Half-time drums again, but bright: thick synth chords that swell in pulses, 808 bass, rattling hi-hats and voices cut up and pitched high.', 'Lại là trống nửa nhịp, nhưng sáng: hợp âm synth dày phồng lên từng đợt, bass 808, hi-hat rung và giọng hát cắt nhỏ, nâng cao.'),
    story: L(
      'Two Scottish producers, Rustie and Hudson Mohawke, laid the ground around 2010. Flume, from Sydney, brought it to a wide public, and 2016 is remembered as its breakout year. It took the space of dubstep and the 808s of trap and warmed them up.',
      'Hai producer người Scotland, Rustie và Hudson Mohawke, đặt nền móng khoảng năm 2010. Flume, từ Sydney, đưa nó tới đông đảo người nghe, và 2016 được nhớ là năm nó bùng nổ. Nó lấy khoảng trống của dubstep, tiếng 808 của trap và sưởi ấm cả hai.'),
    floor: L('The tender hour of a big stage: sing through the build, then sway with the chords instead of jumping.', 'Giờ dịu dàng của sân khấu lớn: hát theo đoạn build, rồi đung đưa theo hợp âm thay vì nhảy tưng.'),
    rivals: [
      { key: 'dubstep', diff: L('The same drums, dark and empty where these are bright and full.', 'Cùng kiểu trống, nhưng tối và trống trải, còn ở đây sáng và đầy.') },
      { key: 'trance', diff: L('Both go for the heart; trance does it over a steady kick.', 'Cả hai đều nhắm vào cảm xúc; trance làm điều đó trên tiếng kick đều.') },
    ],
    artists: ['Flume', 'Rustie', 'Hudson Mohawke', 'San Holo', 'Illenium'],
    questions: [
      q('What fills a future bass drop?', 'Drop của future bass đầy ắp thứ gì?', [L('Bright chords that swell', 'Hợp âm sáng phồng lên'), L('A distorted kick alone', 'Chỉ một tiếng kick méo'), L('A log drum', 'Log drum'), L('Silence', 'Sự im lặng')],
        L('Thick synths, opening and closing in pulses.', 'Synth dày, mở ra khép vào theo từng đợt.')),
      q('What did it take from trap?', 'Nó lấy gì từ trap?', [L('The 808s', 'Tiếng 808'), L('The kick on every beat', 'Kick trên mọi phách'), L('The reverse bass', 'Reverse bass'), L('The Amen break', 'Amen break')],
        L('And from dubstep, the space.', 'Còn từ dubstep là khoảng trống.')),
      q('Who laid its ground around 2010?', 'Ai đặt nền móng cho nó khoảng năm 2010?', [L('Rustie and Hudson Mohawke', 'Rustie và Hudson Mohawke'), L('Juan Atkins and Derrick May', 'Juan Atkins và Derrick May'), L('Paul Elstak and DJ Rob', 'Paul Elstak và DJ Rob'), L('Skream and Benga', 'Skream và Benga')],
        L('Two producers from Scotland; Flume took it wide.', 'Hai producer Scotland; Flume đưa nó đi xa.')),
    ],
    ear: { among: ['techno', 'drum-and-bass'], why: L('Slow drums under bright chords that pulse.', 'Trống chậm dưới những hợp âm sáng đập từng đợt.') },
    sources: [wiki('Future bass')],
  },
};

/** The posts that are lessons too (the blog's own words teach; these are the questions after them), by slug. */
export const POST_QUESTIONS: Record<string, Question[]> = {
  edm: [
    q('What does “four-on-the-floor” mean?', '“Four-on-the-floor” nghĩa là gì?', [L('A kick on all four beats of the bar', 'Kick đều ở cả bốn phách của ô nhịp'), L('Four DJs on one stage', 'Bốn DJ trên một sân khấu'), L('A dance for four people', 'Điệu nhảy cho bốn người'), L('Four drops in one track', 'Một bài có bốn drop')],
      L('House, techno, trance and hardstyle all stand on it.', 'House, techno, trance và hardstyle đều đứng trên nó.')),
    q('What comes right after a build-up?', 'Ngay sau build-up là gì?', [L('The drop', 'Drop'), L('The intro', 'Intro'), L('The outro', 'Outro'), L('The next DJ', 'DJ tiếp theo')],
      L('The build-up gathers the energy, the drop lets it go.', 'Build-up dồn năng lượng, drop giải phóng nó.')),
    q('You hear 174 BPM and a broken beat. Which genre?', 'Bạn nghe 174 BPM và nhịp gãy. Đó là dòng nào?', [same('Drum & bass'), same('House'), same('Hardstyle'), same('Trance')],
      L('Count the tempo first, then listen to the kick.', 'Đếm tempo trước, rồi nghe tiếng kick.')),
    q('What looks after your ears on a first night?', 'Đêm đầu tiên, thứ gì giữ đôi tai của bạn?', [L('Ear plugs made for music', 'Nút tai dành cho nghe nhạc'), L('Standing next to the speaker', 'Đứng sát loa'), L('A hat', 'Một cái mũ'), L('Arriving late', 'Đến muộn')],
      L('They turn the sound down without muffling it.', 'Chúng giảm âm lượng mà không làm méo tiếng.')),
  ],
  'cach-doc-lineup-festival': [
    q('What does the size of a name on the poster tell you?', 'Cỡ chữ của một cái tên trên poster cho biết điều gì?', [L('How many tickets the name sells', 'Tên đó kéo được bao nhiêu vé'), L('How good the set will be', 'Set đó sẽ hay tới đâu'), L('How long the set lasts', 'Set dài bao lâu'), L('How fast the music is', 'Nhạc nhanh cỡ nào')],
      L('It is about drawing a crowd, not about quality: look at the small print too.', 'Đó là sức kéo khán giả, không phải chất lượng: đọc cả những dòng chữ nhỏ.')),
    q('What does “b2b” mean between two names?', '“b2b” giữa hai cái tên nghĩa là gì?', [L('Two DJs share one set', 'Hai DJ chơi chung một set'), L('Two sets one after the other', 'Hai set nối tiếp nhau'), L('Two names of one DJ', 'Hai tên của cùng một DJ'), L('Two stages at once', 'Hai sân khấu cùng lúc')],
      L('Back to back: they take turns at the decks.', 'Back to back: hai người thay phiên nhau chơi.')),
    q('The poster says “special guest”. What should you do?', 'Poster ghi “special guest”. Bạn nên làm gì?', [L('Buy for the names that are printed', 'Mua vé vì những tên đã in'), L('Buy at once: it is someone huge', 'Mua ngay: chắc chắn là tên lớn'), L('Ask for a refund', 'Đòi hoàn tiền'), L('Come only for the end', 'Chỉ đến lúc cuối')],
      L('A name not printed is a promise of nobody in particular.', 'Tên chưa in thì chưa hứa hẹn ai cả.')),
    q('You like one genre. What do you read first?', 'Bạn thích một dòng nhạc. Đọc gì trước?', [L('Which stage hosts it', 'Sân khấu nào có dòng đó'), L('The sponsors', 'Nhà tài trợ'), L('The biggest name', 'Tên to nhất'), L('The last line', 'Dòng cuối cùng')],
      L('A stage usually keeps to one sound.', 'Một sân khấu thường giữ một chất nhạc.')),
  ],
  'club-edm-chau-a': [
    q('Which paper should you carry to a club abroad?', 'Đi club ở nước ngoài, nên mang giấy tờ gì?', [L('Your passport', 'Hộ chiếu'), L('A birth certificate', 'Giấy khai sinh'), L('A plane ticket', 'Vé máy bay'), L('Nothing', 'Không cần gì')],
      L('Doors check age, and a passport is what a visitor shows.', 'Cửa club kiểm tra tuổi, và khách nước ngoài dùng hộ chiếu.')),
    q('How old must you be for a club in Japan?', 'Vào club ở Nhật phải đủ bao nhiêu tuổi?', [same('20'), same('16'), same('18'), same('25')],
      L('Older than in Vietnam: check each city before you go.', 'Cao hơn ở Việt Nam: xem quy định từng thành phố trước khi đi.')),
    q('When should you check a club’s hours?', 'Khi nào nên xem lại giờ mở cửa của club?', [L('On the day, on its own page', 'Ngay trong ngày, ở trang của club'), L('Once a year', 'Mỗi năm một lần'), L('After you arrive', 'Sau khi tới nơi'), L('Never, clubs all close at the same time', 'Không cần, club nào cũng đóng cùng giờ')],
      L('Closing times differ from city to city, and nights change.', 'Giờ đóng cửa mỗi thành phố một khác, và lịch hay đổi.')),
  ],
};

/** A question as it is asked: its answers in an order of their own, the same every time, and which one is right. */
export interface Asked { id: string; q: Localized; options: Localized[]; answer: number; why: Localized }

/** A small, steady number from a text: what orders the answers. */
const seedOf = (s: string) => s.split('').reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** The answers in an order of their own (the first of `list` is the right one), and where the right one went. */
export function arrange<T>(id: string, list: readonly T[]): { list: T[]; answer: number } {
  const order = list.map((_, i) => i);
  let h = seedOf(id);
  for (let i = order.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = (h >>> 16) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { list: order.map((i) => list[i]), answer: order.indexOf(0) };
}

export const ask = (lesson: string, questions: Question[]): Asked[] => questions.map((x, i) => {
  const id = `${lesson}-${i + 1}`;
  const { list, answer } = arrange(id, x.options);
  return { id, q: x.q, options: list, answer, why: x.why };
});
