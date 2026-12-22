import { L, type Localized } from './i18n.ts';
import { isStyle } from './styles.ts';

/*
 * The EDM tree (owner, 2026-12-11, from "Feestfinder 14 Branches"): fourteen branches of
 * electronic music, slowest first, each with its tempo, the styles FeestFinder filters by
 * (lib/styles.ts) and the sub-genres people name. A style lives in one branch; `edm`, the
 * catch-all, in none. A sub-genre lives in one branch too, and names a style only when it is
 * that style (Tech House is `tech-house`; Ghetto House is house, but not a filter of its own).
 * Downtempo is a branch people listen to more than dance to: it is in the tree, with no style.
 *
 * The site draws it at the head of /blog and at /edm/<branch>; GET /styles counts each branch's coming nights,
 * and ?branch= narrows /events, /events/map and /artists to a branch's styles.
 */

export interface Bpm { min: number; max: number; /** Up to "300+". */ open?: true; /** Felt at half speed (dubstep's 70). */ half?: [number, number] }
export interface SubGenre { name: string; desc: Localized; style: string | null }
export interface Branch { key: string; label: Localized; bpm: Bpm; desc: Localized; styles: string[]; subs: SubGenre[] }

const sub = (name: string, en: string, vi: string, style: string | null = null): SubGenre => ({ name, desc: L(en, vi), style });

export const BRANCHES: Branch[] = [
  {
    key: 'downtempo', label: L('Downtempo, ambient & IDM', 'Downtempo, ambient & IDM'), bpm: { min: 60, max: 120 },
    desc: L('Space, no beat, glitches as material: music to listen to more than to dance to.', 'Không gian, không nhịp, glitch làm chất liệu: nghe nhiều hơn nhảy.'),
    styles: [],
    subs: [
      sub('Ambient', 'no beat or a blurred one, a space of sound', 'không nhịp hoặc nhịp mờ, không gian âm thanh'),
      sub('IDM', 'intricate, for listening more than dancing (Aphex Twin, Autechre)', 'phức tạp, nghe nhiều hơn nhảy (Aphex Twin, Autechre)'),
      sub('Glitch', 'technical errors turned into music', 'lỗi kỹ thuật làm chất liệu âm nhạc'),
      sub('Trip Hop', 'slow hip-hop, filmic and melancholy (Massive Attack)', 'hip-hop chậm, nhạc phim, u buồn (Massive Attack)'),
      sub('Chillout / Lounge', 'relaxed, jazz, bossa nova', 'thư giãn, jazz, bossa nova'),
      sub('Chillwave / Lo-fi', 'hazy, nostalgic, warm dust', 'mờ, hoài niệm, ấm bụi'),
      sub('Downtempo', 'slow beat, smooth groove, rich in instruments', 'nhịp chậm, groove mượt, giàu nhạc cụ'),
    ],
  },
  {
    key: 'retro', label: L('Retro: synthwave, eurodance & italo', 'Retro: synthwave, eurodance & italo'), bpm: { min: 90, max: 140 },
    desc: L('80s synths, Italo disco, 90s Eurodance: from ironic nostalgia to cinematic outrun.', 'Synth 80s, Italo disco, Eurodance 90s: từ hoài niệm mỉa mai đến outrun điện ảnh.'),
    styles: ['nu-disco', 'indie-dance'],
    subs: [
      sub('Synthwave / Outrun / Retrowave', '80s synths, the look of old films', 'synth 80s, phong cách phim cũ'),
      sub('Darksynth', 'dark, violent, touched by metal', 'tối, bạo, ảnh hưởng metal'),
      sub('Dreamwave', 'dreamy and gentle', 'mơ màng, nhẹ nhàng'),
      sub('Vaporwave / Future Funk', 'old samples slowed down, ironic nostalgia; Future Funk faster and funkier', 'sample cũ chậm lại, hoài niệm mỉa mai; Future Funk nhanh và funky hơn'),
      sub('Italo Disco / Hi-NRG', 'Italian synths, fast beat, soaring vocals', 'synth Ý, nhịp nhanh, vocal bay'),
      sub('Eurodance', 'rap and a female vocal, bright synths, 90s Europe', 'rap/vocal nữ, synth sáng, 90s châu Âu'),
      sub('Nu-Disco / Disco House', 'modern disco, funk samples', 'disco hiện đại, sample funk', 'nu-disco'),
      sub('Eurobeat', 'very fast, Italian vocals (famous in Japan)', 'cực nhanh, vocal Ý (nổi tiếng ở Nhật)'),
    ],
  },
  {
    key: 'global-bass', label: L('Global bass', 'Global bass'), bpm: { min: 100, max: 130 },
    desc: L('Amapiano, baile funk, Vinahouse: local bass, log drums, home-grown rhythms.', 'Amapiano, Baile Funk, Vinahouse: bass địa phương, log drum, nhịp bản địa.'),
    styles: ['amapiano', 'vinahouse'],
    subs: [
      sub('Amapiano', 'South Africa, log drums, smooth piano, about 112 BPM', 'Nam Phi, log drum, piano mượt, ~112 BPM', 'amapiano'),
      sub('Gqom', 'Durban, heavy kick, dark and raw', 'Durban, kick nặng, tối, thô'),
      sub('Baile Funk / Funk Carioca', 'Brazil, the tamborzão beat, lively', 'Brazil, nhịp tamborzão, sôi động'),
      sub('Kuduro', 'Angola, fast, pounding', 'Angola, nhanh, nhịp dập'),
      sub('Moombahton', 'slowed house on a reggaeton beat, about 108 BPM', 'house chậm, nhịp reggaeton, ~108 BPM'),
      sub('Tribal Guarachero', 'Mexico, tribal percussion, bright synths', 'Mexico, percussion tribal, synth sáng'),
      sub('Vinahouse', 'Vietnam, the Việt Mix beat, heavy drops and catchy hooks', 'Việt Nam, nhịp Việt Mix, drop nặng và hook dễ nhớ', 'vinahouse'),
    ],
  },
  {
    key: 'breaks', label: L('Breaks & electro', 'Breaks & electro'), bpm: { min: 110, max: 140 },
    desc: L('808s, vocoders, broken beats: from Planet Rock to big beat, Baltimore club and footwork.', '808, vocoder, break bẻ gãy: từ Planet Rock đến Big Beat, Baltimore Club, Footwork.'),
    styles: ['breakbeat', 'electro'],
    subs: [
      sub('Electro / Electro-funk', '808 drums, vocoder, the root of hip-hop and techno', 'trống 808, vocoder, nền móng hip-hop/techno', 'electro'),
      sub('Miami Bass / Freestyle', 'heavy bass, lowrider dance beats', 'bass nặng, nhịp nhảy lowrider'),
      sub('Breakbeat (Breaks)', 'broken beats instead of four to the floor', 'nhịp bẻ gãy, thay 4/4', 'breakbeat'),
      sub('Nu Skool Breaks', 'modern breaks, heavy bass', 'breaks hiện đại, bass nặng'),
      sub('Florida Breaks', 'breaks made for clubs', 'breaks hợp club'),
      sub('Acid / Funky / Progressive Breaks', 'breaks in each of those moods', 'biến thể theo phong cách'),
      sub('Big Beat', 'breaks, rock and samples, loud and fun (The Chemical Brothers, Fatboy Slim)', 'breaks + rock + sample, ồn ào, vui (Chemical Brothers, Fatboy Slim)'),
      sub('Baltimore Club / Jersey Club', 'tight club beats, chopped vocal samples', 'nhịp club chặt, sample vocal cắt'),
      sub('Footwork / Juke', 'Chicago, 160 BPM, stuttering beats, fast dancing', 'Chicago, 160 BPM, nhịp dập, điệu nhảy nhanh'),
    ],
  },
  {
    key: 'house', label: L('House', 'House'), bpm: { min: 118, max: 130 },
    desc: L('Born in 80s Chicago: four to the floor, a warm groove and soulful vocals, the ground of every modern dance branch.', 'Cội nguồn từ Chicago 80s, nhịp 4/4, groove ấm và vocal soulful: nền tảng của mọi nhánh dance hiện đại.'),
    styles: ['house', 'tech-house', 'deep-house', 'progressive-house', 'melodic-techno', 'afro-house', 'organic-house', 'bass-house', 'mainstage'],
    subs: [
      sub('Chicago House', 'the 80s roots, 909 drums, a touch of disco and soul', 'cội nguồn thập niên 80, trống 909, hơi hướng disco/soul'),
      sub('Acid House', 'the squelch of the Roland TB-303', 'tiếng Roland TB-303 "squelch" đặc trưng'),
      sub("Jackin' House", 'heavy groove, looped samples, a hard-hitting beat', 'groove nặng, sample lặp, nhịp nhảy mạnh'),
      sub('Ghetto House', 'raw, fast, explicit, from Chicago', 'thô, nhanh, lời tục, từ Chicago'),
      sub('Hip House', 'house with rap', 'house kết hợp rap'),
      sub('Deep House', 'slow, warm, jazzy chords, round bass', 'chậm, ấm, hợp âm jazzy, bass tròn', 'deep-house'),
      sub('Soulful House', 'gospel and soul vocals, full of feeling', 'vocal gospel/soul, cảm xúc'),
      sub('Organic House', 'real instruments, a world and downtempo feel', 'nhạc cụ thật, chất world/downtempo', 'organic-house'),
      sub('Lo-fi House', 'dusty sound, raw on purpose', 'âm thanh bụi, thô có chủ đích'),
      sub('Tech House', 'tight bassline, dense percussion, leaning to techno', 'bassline gọn, percussion dày, nghiêng về techno', 'tech-house'),
      sub('Minimal Tech House', 'stripped back, few layers', 'tối giản, ít layer', 'minimal'),
      sub('Latin / Tribal House', 'hand percussion, a Latin feel', 'trống hand percussion, chất Latin'),
      sub('Progressive House', 'slow builds, many layers, long melodies', 'build chậm, nhiều layer, melody dài', 'progressive-house'),
      sub('Melodic House & Techno', 'melancholy and cinematic (Anyma, Tale Of Us)', 'u buồn, điện ảnh (Anyma, Tale Of Us)', 'melodic-techno'),
      sub('Festival Progressive', 'wider, made for big stages', 'bản rộng hơn, hợp sân khấu lớn', 'mainstage'),
      sub('Electro House', 'rough synths, distorted bass', 'synth gồ ghề, bass méo'),
      sub('Complextro', 'relentless cut-ups, glitchy', 'cắt ghép dồn dập, glitchy'),
      sub('Big Room', 'the simplest drops, the mainstage sound', 'drop cực đơn giản, kiểu mainstage', 'mainstage'),
      sub('Dutch House', 'sharp, shrill leads, from the Netherlands', 'lead "kêu" bén, Hà Lan'),
      sub('Fidget House', 'wobbly, shaking bass, a bit playful', 'bass lắc, rung, hơi hài hước'),
      sub('Future House', 'metallic bass, chopped vocals (Tchami, Oliver Heldens)', 'bass metallic, vocal chopped (Tchami, Oliver Heldens)'),
      sub('Bass House / G-House', 'raw, heavy bassline, from UK garage and hip-hop', 'bassline thô, nặng, ảnh hưởng UK garage/hip-hop', 'bass-house'),
      sub('Tropical House', 'light and tropical, marimba and steel drums', 'nhẹ, nhiệt đới, marimba/steel drum'),
      sub('Slap House / Brazilian Bass', 'slapping bass, low vocals, mainstream', 'bass "slap", vocal trầm, đại chúng'),
      sub('Funky / Disco / French House', 'filtered disco loops, funk samples', 'loop disco filter, sample funk'),
      sub('Afro House', 'African percussion, local vocals', 'percussion châu Phi, vocal bản địa', 'afro-house'),
      sub('UK Hard House', 'fast, heavy kick, 150 BPM, British clubs', 'nhanh, kick nặng, 150 BPM kiểu club Anh', 'hard-dance'),
      sub('Garage House (New York)', 'close to gospel, diva vocals', 'gần gospel, vocal diva'),
    ],
  },
  {
    key: 'techno', label: L('Techno', 'Techno'), bpm: { min: 125, max: 150 },
    desc: L('From Detroit to Berlin: machines, cold and disciplined, all about the looping groove and sound design.', 'Từ Detroit đến Berlin, máy móc, lạnh, kỷ luật: tập trung vào groove lặp và sound design.'),
    styles: ['techno', 'hard-techno', 'acid-techno', 'industrial-techno', 'minimal'],
    subs: [
      sub('Detroit Techno', 'the roots, futuristic, full of feeling', 'cội nguồn, futuristic, giàu cảm xúc'),
      sub('Minimal Techno', 'stripped back, small beats, a subtle groove', 'tối giản, nhịp nhỏ, groove tinh tế', 'minimal'),
      sub('Acid Techno', 'the 303 in charge, hypnotic', '303 chủ đạo, hypnotic', 'acid-techno'),
      sub('Industrial Techno', 'machine sounds, distorted and cold', 'âm thanh máy móc, méo, lạnh', 'industrial-techno'),
      sub('Hard Techno', 'distorted kicks, 150 BPM and up, rave', 'kick méo, 150+ BPM, rave', 'hard-techno'),
      sub('Schranz', 'very fast, relentless pounding, distorted kicks (Germany, Austria)', 'cực nhanh, dập liên tục, kick méo (Đức/Áo)', 'hard-techno'),
      sub('Raw / Rave Techno', 'raw, 90s rave samples brought back', 'thô, sample rave 90s hồi sinh'),
      sub('Peak Time / Driving Techno', 'strong and steady, for the main floor', 'mạnh, bền, cho main floor'),
      sub('Melodic Techno', 'techno with melody and a sad air', 'techno kết hợp melody và không khí buồn', 'melodic-techno'),
      sub('Dub Techno', 'long reverb, dub chords, meditative', 'reverb dài, chord dub, thiên thiền'),
      sub('Hypnotic Techno', 'repetition that puts the mind in a trance', 'lặp lại, gây "trance" tâm lý'),
      sub('Hardgroove', 'a lively groove, from Italy and the US', 'groove sôi động, ảnh hưởng Ý/Mỹ'),
      sub('Birmingham / Berlin Techno', 'two great schools, dark and disciplined', 'hai trường phái lớn, tối và kỷ luật'),
      sub('Ambient Techno', 'slow techno, leaning to listening', 'techno chậm, nghiêng về nghe'),
    ],
  },
  {
    key: 'trance', label: L('Trance', 'Trance'), bpm: { min: 128, max: 145 },
    desc: L('Soaring melodies, long builds, rising emotion: from 90s classics to uplifting festival trance.', 'Melody bay, build dài, cảm xúc nâng cao: từ classic 90s đến uplifting festival.'),
    styles: ['trance'],
    subs: [
      sub('Classic / Acid Trance', '90s, 303 leads, long builds', '90s, lead 303, build dài'),
      sub('Progressive Trance', 'unhurried, layered, hypnotic', 'chậm rãi, layered, hypnotic'),
      sub('Uplifting Trance', 'soaring melodies, emotional drops, the festival hug', 'melody bay bổng, drop cảm xúc, "festival hug"'),
      sub('Vocal Trance', 'a voice at the centre', 'giọng nữ/nam làm trung tâm'),
      sub('Tech Trance', 'techno bass, a colder beat', 'bass techno, nhịp lạnh hơn'),
      sub('Hard Trance', 'fast, heavy kick, harsh leads', 'nhanh, kick nặng, lead gắt'),
      sub('Dream Trance / Euro-Trance', 'sweet, 90s, piano and pads', 'ngọt, 90s, piano và pad'),
      sub('Balearic Trance', 'warm and sunny, inspired by Ibiza', 'ấm, nắng, lấy cảm hứng Ibiza'),
      sub('Orchestral / Epic Trance', 'strings, cinematic', 'dàn dây, hợp cinematic'),
    ],
  },
  {
    key: 'future-bass', label: L('Future bass, trap & pop EDM', 'Future bass, trap & pop EDM'), bpm: { min: 130, max: 150, half: [65, 75] },
    desc: L('Lush supersaw chords, 808s, lyrical drops: from Flume and Illenium to hyperpop.', 'Chord supersaw đẹp, 808, drop trữ tình: từ Flume, Illenium đến hyperpop.'),
    styles: ['future-bass'],
    subs: [
      sub('Future Bass', 'lush supersaw chords, lyrical drops (Flume, Illenium)', 'chord supersaw đẹp, drop trữ tình (Flume, Illenium)', 'future-bass'),
      sub('Kawaii Future Bass', 'sweet, Japanese and anime style', 'ngọt, kiểu Nhật/anime'),
      sub('Melodic Bass', 'leaning to emotion and vocals', 'nghiêng về cảm xúc, vocal'),
      sub('Trap EDM / Festival Trap', '808s, dense hi-hats, big drops (RL Grime, Baauer)', '808, hi-hat dày, drop lớn (RL Grime, Baauer)', 'future-bass'),
      sub('Hybrid Trap', 'dubstep and trap mixed', 'pha trộn dubstep và trap'),
      sub('Electropop / Dance-pop', 'pop melodies, EDM production', 'giai điệu pop, sản xuất EDM'),
      sub('Hyperpop', 'extreme, pitched voices, chaotic fun', 'cực đoan, chỉnh giọng, rối rắm vui nhộn'),
      sub('Big Room Pop', 'radio-friendly anthems', 'bài ca hợp radio'),
    ],
  },
  {
    key: 'uk-garage', label: L('UK garage & grime', 'UK garage & grime'), bpm: { min: 130, max: 140 },
    desc: L('Skippy two-step, deep bass, R&B vocals and London MCs: from Artful Dodger to Burial.', '2-step lệch, bass sâu, vocal R&B, MC rap London: từ Artful Dodger đến Burial.'),
    styles: ['uk-garage'],
    subs: [
      sub('UK Garage / 2-Step', 'skippy beat, deep bass, R&B vocals', 'nhịp lệch, bass sâu, vocal R&B', 'uk-garage'),
      sub('Speed Garage', 'fast, distorted bass, the ground of bassline', 'nhanh, bass méo, nền tảng của bassline'),
      sub('Bassline / 4×4', 'fast, wobbling bass, Sheffield', 'nhanh, bass "wobble", Sheffield'),
      sub('Future Garage', 'ambient and hazy, touched by dubstep (Burial)', 'ambient, mờ, ảnh hưởng dubstep (Burial)'),
      sub('Grime', '140 BPM, British MCs, hard beats', '140 BPM, MC rap Anh, nhịp cứng'),
      sub('UK Funky', 'skippy, tropical, touched by house', 'nhịp lệch, nhiệt đới, ảnh hưởng house'),
    ],
  },
  {
    key: 'psytrance', label: L('Psytrance', 'Psytrance'), bpm: { min: 138, max: 150 },
    desc: L("Trance's great offshoot: Goa, full-on, dark forest and hi-tech, deeply psychedelic.", 'Nhánh lớn của Trance: Goa, Full-On, Dark Forest đến Hi-Tech, đậm chất psychedelic.'),
    styles: ['psytrance'],
    subs: [
      sub('Goa Trance', 'the origin, eastern melodies, hippie', 'gốc, melody Đông phương, hippie'),
      sub('Full-On', 'lively, rolling bass, for daytime', 'sôi nổi, bass "rolling", cho daytime'),
      sub('Progressive Psy', 'slower, hypnotic, lots of space', 'chậm hơn, hypnotic, nhiều không gian'),
      sub('Dark / Forest Psy', 'dark and weird, 150 BPM and up', 'tối, quái, 150+ BPM'),
      sub('Hi-Tech', 'fast, detailed, dark', 'nhanh, nhiều chi tiết, tối'),
      sub('Psycore', 'very fast, close to hardcore', 'cực nhanh, gần hardcore'),
      sub('Suomisaundi', 'the Finnish way, funny and strange', 'kiểu Phần Lan, hài hước, dị'),
      sub('Psybient / Psychill', 'the psy crowd\'s chill', 'chill của giới psy'),
    ],
  },
  {
    key: 'dubstep', label: L('Dubstep & bass', 'Dubstep & bass'), bpm: { min: 140, max: 140, half: [70, 70] },
    desc: L("From Croydon's pitch-dark deep dubstep to American brostep: wobble bass, deep subs, half time.", 'Từ Deep Dubstep Croydon tối om đến Brostep Mỹ: bass wobble, sub sâu, half-time.'),
    styles: ['dubstep', 'bass'],
    subs: [
      sub('UK / Deep Dubstep', 'sparse beats, deep sub-bass, dark', 'nhịp thưa, bass sub sâu, tối', 'dubstep'),
      sub('Brostep', 'harsh wobble bass, violent drops (Skrillex)', 'bass wobble gắt, drop dữ dội (Skrillex)'),
      sub('Riddim', 'repetitive, a minimal groove, a shrill bass', 'lặp đi lặp lại, groove tối giản, bass "kêu"'),
      sub('Tearout', 'very harsh, fast, full of growls', 'cực gắt, nhanh, nhiều growl'),
      sub('Melodic Dubstep', 'emotional, vocals, gentler drops', 'cảm xúc, vocal, drop nhẹ hơn'),
      sub('Chillstep', 'soft and ambient, light bass', 'dịu, ambient, bass nhẹ'),
      sub('Drumstep', 'dubstep on a drum & bass beat', 'dubstep nhịp DnB'),
      sub('Trapstep', 'trap and dubstep crossed', 'lai trap và dubstep'),
      sub('Colour Bass', 'many-coloured bass, wild sound design', 'bass đa sắc, sound design điên rồ'),
      sub('Glitch Hop', 'slow, glitchy hip-hop', 'hip-hop chậm, glitchy'),
      sub('Wave / Purple', 'tender, wet, hazy bass', 'bass trìu mến, "ướt", mờ ảo'),
      sub('Midtempo Bass', 'a slower 100–120 beat, heavy bass', 'nhịp chậm 100–120, bass nặng'),
    ],
  },
  {
    key: 'hardstyle', label: L('Hardstyle', 'Hardstyle'), bpm: { min: 150, max: 160 },
    desc: L('Distorted kicks and soaring leads: euphoric against raw, with the Netherlands at its heart.', 'Kick méo, lead cảm xúc cao vút: Euphoric đối lập Rawstyle, trung tâm là Hà Lan.'),
    styles: ['hardstyle', 'rawstyle'],
    subs: [
      sub('Early / Classic Hardstyle', '2000s, distorted kick, simple melodies', '2000s, kick méo, melody đơn giản'),
      sub('Euphoric Hardstyle', 'emotional leads to sing along to (Headhunterz, Wildstylez)', 'lead cảm xúc, hợp hát theo (Headhunterz, Wildstylez)'),
      sub('Rawstyle', 'fierce, distorted kicks, a harsh sound (Radical Redemption, Adaro)', 'kick hung, méo, âm thanh gắt (Radical Redemption, Adaro)', 'rawstyle'),
      sub('Rawphoric', 'raw and euphoric together', 'kết hợp raw và euphoric'),
      sub('Xtra Raw', 'raw and heavy, faster than rawstyle', 'thô, nặng, tốc độ cao hơn rawstyle'),
      sub('Reverse Bass', 'the bass after the kick, a lopsided beat', 'bass đặt sau kick, nhịp lệch đặc trưng'),
      sub('Uptempo Hardstyle / Hardstyle Trap', 'small crossover variants', 'biến thể lai nhỏ'),
    ],
  },
  {
    key: 'hardcore', label: L('Hardcore & hard dance', 'Hardcore & hard dance'), bpm: { min: 150, max: 300, open: true },
    desc: L('Rotterdam gabber, frenchcore, happy hardcore: fast, distorted, extreme energy.', 'Gabber Rotterdam, Frenchcore, Happy Hardcore: nhanh, méo, năng lượng cực đoan.'),
    styles: ['hardcore', 'gabber', 'hard-dance'],
    subs: [
      sub('Gabber / Rotterdam Hardcore', 'distorted kick, fast, Dutch roots', 'kick méo, nhanh, gốc Hà Lan', 'gabber'),
      sub('Mainstream Hardcore', 'smoother, easier to listen to', 'mượt, dễ nghe hơn'),
      sub('Uptempo Hardcore', '190–250 BPM, extremely distorted kicks', '190–250 BPM, kick siêu méo'),
      sub('Industrial Hardcore', 'dark, machine sounds', 'tối, âm thanh máy móc'),
      sub('Frenchcore', '200 BPM, sad melodies, a nodding kick', '200 BPM, melody buồn, kick "gật gù"'),
      sub('Terrorcore', 'very fast, dark, violent', 'cực nhanh, tối, bạo'),
      sub('Speedcore', '250 BPM and up', '250+ BPM'),
      sub('Extratone', '1000 BPM and up, experimental', '1000+ BPM, thử nghiệm'),
      sub('Doomcore / Darkcore', 'slower, gloomy, rumbling', 'chậm hơn, u ám, rung'),
      sub('Lento Violento', 'the Italian way, slow but heavy', 'kiểu Ý, chậm nhưng nặng'),
      sub('Happy Hardcore / UK Hardcore', 'piano, bright leads, high vocals, 170 BPM', 'piano, lead sáng, vocal cao, 170 BPM'),
      sub('Hands Up', 'pop vocals over hard dance', 'vocal pop trên nền hard dance'),
      sub('Makina', 'Spain, driving four to the floor, rave leads', 'Tây Ban Nha, nhịp 4/4 dồn, lead rave'),
      sub('Jumpstyle / Hardjump', 'music for jumping, a looping beat', 'nhạc nhảy "jump", nhịp lặp'),
      sub('Hard NRG / Hard Bounce', 'UK hard dance, bouncing', 'UK hard dance, bounce', 'hard-dance'),
    ],
  },
  {
    key: 'drum-and-bass', label: L('Drum & bass', 'Drum & bass'), bpm: { min: 160, max: 180 },
    desc: L('Jungle, liquid, neurofunk: Amen breaks, intricate bass, high speed, technique.', 'Jungle, Liquid, Neurofunk: break Amen, bass phức tạp, tốc độ cao, kỹ thuật.'),
    styles: ['drum-and-bass'],
    subs: [
      sub('Jungle', 'the roots, the Amen break, touched by reggae', 'gốc, nhịp Amen break, ảnh hưởng reggae'),
      sub('Ragga Jungle', 'dancehall vocals over jungle', 'vocal dancehall trên jungle'),
      sub('Liquid DnB', 'smooth, melodic, vocals (High Contrast, Calibre)', 'mượt, melodic, vocal (High Contrast, Calibre)'),
      sub('Neurofunk', 'intricate, dark, technical bass (Noisia)', 'bass phức tạp, tối, kỹ thuật (Noisia)'),
      sub('Techstep', 'cold and dark, touched by techno', 'lạnh, tối, ảnh hưởng techno'),
      sub('Darkstep / Hardstep', 'heavy and gloomy', 'nặng, tăm tối'),
      sub('Jump-up', 'simple bass, made for the dancefloor', 'bass đơn giản, dành cho dancefloor'),
      sub('Dancefloor DnB', 'catchy, closer to pop (Sub Focus, Chase & Status)', 'bắt tai, pop hơn (Sub Focus, Chase & Status)'),
      sub('Drumfunk', 'hand-cut, intricate breaks', 'break thủ công, phức tạp'),
      sub('Atmospheric / Intelligent', 'relaxed, jazz, ambient (LTJ Bukem)', 'thư giãn, jazz, ambient (LTJ Bukem)'),
      sub('Minimal / Deep DnB', 'stripped back, deep bass', 'tối giản, bass sâu'),
      sub('Crossbreed', 'many genres crossed (drum & bass with dubstep or hardcore)', 'lai nhiều thể loại (DnB + dubstep/hardcore)'),
      sub('Halftime DnB', 'a 70–90 feel, heavy and slow', 'nhịp 70–90, nặng và chậm'),
    ],
  },
];

export const BRANCH_KEYS = BRANCHES.map((b) => b.key);
const BY_KEY = new Map(BRANCHES.map((b) => [b.key, b]));
export const branchByKey = (key: string) => BY_KEY.get(key) ?? null;
export const isBranch = (key: string) => BY_KEY.has(key);

const OF_STYLE = new Map(BRANCHES.flatMap((b) => b.styles.map((s) => [s, b] as const)));
/** The branch a style lives in; `edm`, the catch-all, has none. */
export const branchOfStyle = (style: string) => OF_STYLE.get(style) ?? null;

/** The tree's own checks, run by its test: one home per style and sub-genre, every style real. */
export function branchProblems(styleKeys: string[]): string[] {
  const out: string[] = [];
  const homes = new Map<string, string[]>();
  for (const b of BRANCHES) for (const s of b.styles) homes.set(s, [...(homes.get(s) ?? []), b.key]);
  for (const s of styleKeys) if (s !== 'edm' && (homes.get(s)?.length ?? 0) !== 1) out.push(`style ${s} lives in ${homes.get(s)?.join(', ') || 'no branch'}`);
  for (const [s] of homes) if (!isStyle(s)) out.push(`branch style ${s} is not a style`);
  const names = new Set<string>();
  for (const b of BRANCHES) for (const x of b.subs) {
    if (names.has(x.name)) out.push(`sub-genre ${x.name} twice`);
    names.add(x.name);
    if (x.style && !isStyle(x.style)) out.push(`sub-genre ${x.name} names no style (${x.style})`);
  }
  return out;
}
