import { L, type Localized } from './i18n.ts';

/*
 * One classic per branch of the EDM tree (owner, 2026-12-11: "bài kinh điển", the record that
 * defined the branch, for a newcomer's first listen): a YouTube video checked through YouTube's
 * oEmbed when it was chosen (playable embedded, on the artist's, the label's or YouTube's own
 * "Topic" channel), the year it came out, one line on why it matters and three things to listen
 * for. The site plays the record's official 30-second preview from Apple Music (owner, 2026-12-23:
 * the sound alone, no player on the page) and links to the whole record there and on YouTube.
 */

export interface Anthem {
  youtube: string;
  artist: string;
  title: string;
  year: number;
  /** The channel the video is on, as YouTube's oEmbed named it. */
  channel: string;
  /** The preview's address and the record's page (the visitor's own store): the iTunes Search API's `previewUrl`, collection and track. */
  preview: string;
  apple: string;
  why: Localized;
  listen: [Localized, Localized, Localized];
}

/** The same records on Apple Music: album, song, the preview's file. */
const APPLE: Record<string, [album: number, song: number, file: string]> = {
  retro: [1442959303, 1442959426, 'AudioPreview221/v4/f6/f2/f0/f6f2f08a-a788-a354-b5ed-b4a71f8a58da/mzaf_11155681679719877923.plus.aac.p.m4a'],
  downtempo: [724338637, 724339232, 'AudioPreview211/v4/68/67/a1/6867a113-43ec-aac0-4e43-bfee3d1854fe/mzaf_17204599566585900398.plus.aac.p.m4a'],
  dubstep: [1790762163, 1790762168, 'AudioPreview221/v4/52/6a/8f/526a8f33-b381-cf50-02f7-b6a36e700f81/mzaf_1577837983957886350.plus.aac.p.m4a'],
  hardcore: [1749458295, 1749458296, 'AudioPreview221/v4/ed/af/3f/edaf3f08-b49b-8f5b-0e8f-98e62dad9c2e/mzaf_4757665444874481788.plus.aac.p.m4a'],
  psytrance: [218164864, 218164870, 'AudioPreview211/v4/07/da/aa/07daaa89-d563-d1d9-ff8f-a1bd9ba0f03d/mzaf_8703547195533006928.plus.aac.p.m4a'],
  'drum-and-bass': [1420032783, 1420032789, 'AudioPreview221/v4/f8/53/11/f8531121-7185-6809-b5ef-b77951dc3258/mzaf_1283873732990396984.plus.aac.p.m4a'],
  trance: [1793815902, 1793816548, 'AudioPreview211/v4/a4/49/cd/a449cd6c-1909-5589-24ad-fdf5c14f75f4/mzaf_6873707031600902325.plus.aac.p.m4a'],
  hardstyle: [922000081, 922000128, 'AudioPreview115/v4/d0/5d/8a/d05d8ae7-3593-4709-54db-354d024ade10/mzaf_2552424359087927505.plus.aac.p.m4a'],
  house: [1601915261, 1601915277, 'AudioPreview221/v4/ef/1e/76/ef1e760b-d9fa-9f98-6a76-001eb21cb0cc/mzaf_6202926362838529049.plus.aac.p.m4a'],
  techno: [1808928565, 1808928566, 'AudioPreview211/v4/3f/2b/5d/3f2b5dfc-2662-9976-ebb7-e85d22c50a29/mzaf_11144074066125995399.plus.aac.p.m4a'],
  breaks: [1604623461, 1604623462, 'AudioPreview211/v4/5a/ca/f6/5acaf69b-fa0e-3552-c28c-bc7e722f9415/mzaf_11389983388712002935.plus.aac.p.m4a'],
  'global-bass': [1610271095, 1610271654, 'AudioPreview221/v4/97/80/51/978051f8-715f-d2b0-f1e2-5eee1cc7692b/mzaf_9072872952908594495.plus.aac.p.m4a'],
  'uk-garage': [1640046952, 1640047218, 'AudioPreview211/v4/6b/87/33/6b873365-a081-9e57-e1c0-d72faec71cf4/mzaf_13690149273985296828.plus.aac.p.m4a'],
  'future-bass': [1694806068, 1694806072, 'AudioPreview211/v4/46/bd/40/46bd40e2-f010-be1e-b55b-ba997c4320e0/mzaf_14755601006715675841.plus.aac.p.m4a'],
};

const a = (youtube: string, artist: string, title: string, year: number, channel: string, why: Localized, listen: [Localized, Localized, Localized]): Omit<Anthem, 'preview' | 'apple'> =>
  ({ youtube, artist, title, year, channel, why, listen });

const RECORDS: Record<string, ReturnType<typeof a>> = {
  downtempo: a('VLRa4nvkTy4', 'Massive Attack', 'Unfinished Sympathy', 1991, 'Massive Attack - Topic',
    L('Bristol, 1991: strings, a slow hip-hop break and Shara Nelson’s voice. The blueprint of trip hop.', 'Bristol, 1991: dàn dây, nhịp hip-hop chậm và giọng Shara Nelson. Bản thiết kế của trip hop.'),
    [L('The string section carrying the whole song', 'Dàn dây gánh cả bài'), L('A slow, heavy break instead of a four-on-the-floor kick', 'Nhịp break chậm và nặng thay cho kick đều bốn phách'), L('A soul vocal sung over the beat, not on it', 'Giọng soul bay trên nhịp chứ không bám nhịp')]),
  retro: a('bHfrdQ8h2Pw', 'Donna Summer', 'I Feel Love', 1977, 'Donna Summer - Topic',
    L('Giorgio Moroder built it almost entirely on a Moog synthesizer: the record electronic dance music grew from.', 'Giorgio Moroder dựng bài gần như toàn bằng synth Moog: bản nhạc mà dance điện tử mọc ra từ đó.'),
    [L('A pulsing synth bassline that never stops', 'Bassline synth đập liên tục không ngừng'), L('Layers added one at a time over the loop', 'Từng lớp âm thanh được thêm dần trên vòng lặp'), L('Donna Summer’s airy vocal floating above the machines', 'Giọng Donna Summer nhẹ bẫng trôi trên máy móc')]),
  'global-bass': a('a9_da2P5JjQ', 'Focalistic ft. Vigro Deep', 'Ke Star', 2020, 'FOCALISTIC MARADONA',
    L('The amapiano hit that crossed from South Africa to the world in 2020.', 'Bản hit amapiano vượt khỏi Nam Phi ra thế giới năm 2020.'),
    [L('The log drum: a deep, round bass note that plays the melody', 'Log drum: nốt bass tròn và sâu chơi luôn giai điệu'), L('Shakers and light percussion instead of a hard kick', 'Shaker và bộ gõ nhẹ thay cho kick nặng'), L('A laid-back tempo around 112 BPM', 'Tempo thong thả khoảng 112 BPM')]),
  breaks: a('9J3lwZjHenA', 'Afrika Bambaataa & The Soulsonic Force', 'Planet Rock', 1982, 'Tommy Boy',
    L('New York, 1982: a Roland TR-808 and a Kraftwerk melody turned hip-hop into electro.', 'New York, 1982: trống máy Roland TR-808 và giai điệu Kraftwerk biến hip-hop thành electro.'),
    [L('The TR-808’s claps and booming kick', 'Tiếng vỗ tay và kick ầm của TR-808'), L('The synth melody borrowed from Kraftwerk', 'Giai điệu synth mượn từ Kraftwerk'), L('Rapped call and response over a broken beat', 'Rap hô-đáp trên nhịp break gãy')]),
  house: a('ottFhv0zD_8', 'Frankie Knuckles', 'Your Love', 1987, 'Frankie Knuckles - Topic',
    L('Chicago, 1987: the "Godfather of House" and Jamie Principle’s voice over a dreamy synth line.', 'Chicago, 1987: "bố già của house" và giọng Jamie Principle trên dòng synth mơ màng.'),
    [L('The kick on every beat: four on the floor', 'Kick trên mọi phách: four-on-the-floor'), L('The repeating synth arpeggio that opens it', 'Chuỗi arpeggio synth lặp lại mở đầu bài'), L('A soulful vocal made for a dance floor', 'Giọng hát soul sinh ra cho sàn nhảy')]),
  techno: a('S-BlgAQ7uRQ', 'Jeff Mills', 'The Bells', 1996, 'Jeff Mills - Topic',
    L('Detroit’s Jeff Mills: one bell-like riff over a driving kick, still played on every techno stage.', 'Jeff Mills của Detroit: một riff như tiếng chuông trên kick dồn dập, vẫn vang trên mọi sân khấu techno.'),
    [L('The bell-like synth riff that gives it its name', 'Riff synth như tiếng chuông đặt tên cho bài'), L('Tension that comes from repetition, not from a drop', 'Độ căng đến từ sự lặp lại chứ không từ drop'), L('A fast, machine-tight kick and hats', 'Kick và hi-hat nhanh, chặt như máy')]),
  trance: a('2EaE0_gQLw0', 'Tiësto', 'Adagio for Strings', 2004, 'Tiësto',
    L('Tiësto turned Samuel Barber’s classical piece into a stadium trance anthem.', 'Tiësto biến tác phẩm cổ điển của Samuel Barber thành quốc ca trance sân vận động.'),
    [L('The string melody carried into a synth lead', 'Giai điệu dàn dây chuyển thành lead synth'), L('A long breakdown where the beat drops out', 'Đoạn breakdown dài, nhịp biến mất'), L('The build that lifts back into the full beat', 'Đoạn build đẩy trở lại nhịp đầy đủ')]),
  'future-bass': a('aynV4UOU-As', 'Flume', 'Holdin On', 2012, 'Flume',
    L('Flume’s 2012 single set the sound future bass grew from: warm chords, chopped vocals, a lazy swing.', 'Đĩa đơn 2012 của Flume đặt nền cho future bass: hợp âm ấm, vocal cắt nhỏ, nhịp lười biếng.'),
    [L('A vocal sample chopped and pitched up', 'Mẫu vocal bị cắt nhỏ và nâng tông'), L('Wide synth chords that swell and wobble', 'Hợp âm synth rộng phồng lên và rung'), L('A swung, off-kilter beat', 'Nhịp swing lệch phách')]),
  'uk-garage': a('cy-djtiU5RE', 'MJ Cole', 'Sincere', 1998, 'MJColeVEVO',
    L('London, 1998: a shuffling 2-step beat, jazz keys and a soul vocal. The sound of UK garage.', 'London, 1998: nhịp 2-step lắc lư, phím jazz và giọng soul. Âm thanh của UK garage.'),
    [L('The 2-step beat: the kick skips beats instead of hitting all four', 'Nhịp 2-step: kick bỏ phách thay vì đánh đủ bốn'), L('Jazzy chords and strings', 'Hợp âm và dàn dây đậm chất jazz'), L('Vocal fragments used as rhythm', 'Mảnh vocal dùng như nhịp điệu')]),
  psytrance: a('Ix0lduF1Co4', 'Astral Projection', 'Mahadeva', 1996, 'Astral Projection',
    L('Israel’s Astral Projection, 1996: Goa trance with acid lines and Eastern melodies.', 'Astral Projection của Israel, 1996: Goa trance với dòng acid và giai điệu phương Đông.'),
    [L('A rolling bassline between every kick', 'Bassline cuộn giữa từng nhịp kick'), L('Squelching acid synth lines', 'Dòng synth acid réo'), L('A melody in an Eastern scale', 'Giai điệu theo thang âm phương Đông')]),
  dubstep: a('lcMAbnZy8l8', 'Skream', 'Midnight Request Line', 2005, 'Skream',
    L('Croydon, 2005: sub-bass and space, the record that carried dubstep out of South London.', 'Croydon, 2005: sub-bass và khoảng trống, bản nhạc đưa dubstep ra khỏi Nam London.'),
    [L('Drums at 140 BPM that feel like 70: half time', 'Trống 140 BPM mà nghe như 70: nửa nhịp'), L('A sub-bass you feel more than hear', 'Sub-bass cảm thấy nhiều hơn nghe thấy'), L('Space and silence between the sounds', 'Khoảng trống và im lặng giữa các âm thanh')]),
  hardstyle: a('VaiHTvifGt0', 'Headhunterz', 'Dragonborn', 2012, 'Headhunterz',
    L('The peak of euphoric hardstyle, after the theme of the game Skyrim.', 'Đỉnh cao của euphoric hardstyle, lấy cảm hứng từ nhạc game Skyrim.'),
    [L('The distorted, pitched kick that is hardstyle’s signature', 'Kick méo có cao độ, dấu hiệu của hardstyle'), L('An epic lead melody', 'Giai điệu lead hùng tráng'), L('The breakdown before the kicks crash back', 'Đoạn breakdown trước khi kick dội trở lại')]),
  hardcore: a('lQ6jZgMaZk4', 'Rotterdam Termination Source', 'Poing', 1992, 'TheRotterdamRecords',
    L('Rotterdam, 1992: one of the first gabber records to reach the charts.', 'Rotterdam, 1992: một trong những bản gabber đầu tiên lọt bảng xếp hạng.'),
    [L('A hard, distorted kick', 'Kick cứng và méo'), L('The bouncing "poing" synth it is named after', 'Tiếng synth "poing" nảy tưng đặt tên cho bài'), L('A tempo far faster than house or techno', 'Tempo nhanh hơn hẳn house hay techno')]),
  'drum-and-bass': a('6vHkOI-Z7lY', 'Goldie', 'Inner City Life', 1994, 'GOLDIE',
    L('Goldie, 1994: fast jungle breakbeats under Diane Charlemagne’s soul vocal. A landmark.', 'Goldie, 1994: breakbeat jungle nhanh dưới giọng soul của Diane Charlemagne. Một cột mốc.'),
    [L('Breakbeats chopped and played fast', 'Breakbeat cắt nhỏ chơi nhanh'), L('A deep bassline moving at half the speed of the drums', 'Bassline sâu đi chậm bằng nửa trống'), L('Strings and a soul vocal floating over it', 'Dàn dây và giọng soul trôi phía trên')]),
};

export const ANTHEMS: Record<string, Anthem> = Object.fromEntries(Object.entries(RECORDS).map(([key, r]) => {
  const [album, song, file] = APPLE[key];
  return [key, { ...r, preview: `https://audio-ssl.itunes.apple.com/itunes-assets/${file}`, apple: `https://geo.music.apple.com/album/${album}?i=${song}` }];
}));
