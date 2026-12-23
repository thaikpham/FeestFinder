/** The EDM tree's text (at the head of /blog and on /edm/<branch>; owner, 2026-12-11). The branches' own words come from the API. */
import type { Dict } from '../../copy';

export const EDM = {
  title: { en: 'The EDM tree', vi: 'Cây EDM' },
  branchTitle: { en: '{b}: sub-genres, tempo and coming nights | FeestFinder', vi: '{b}: sub-genre, BPM và đêm sắp tới | FeestFinder' },
  styles: { en: 'Styles', vi: 'Dòng nhạc' },
  nights: { en: '{n} coming nights', vi: '{n} đêm sắp tới' },
  seeNights: { en: 'See {n} nights', vi: 'Xem {n} đêm' },
  noNights: { en: 'No coming nights yet', vi: 'Chưa có đêm sắp tới' },
  comingNights: { en: 'Coming nights', vi: 'Đêm sắp tới' },
  seeAll: { en: 'See all', vi: 'Xem tất cả' },
  subGenres: { en: 'Sub-genres', vi: 'Sub-genre' },
  artists: { en: 'Artists', vi: 'Nghệ sĩ' },
  allArtists: { en: 'Every {s} artist', vi: 'Mọi nghệ sĩ {s}' },
  guide: { en: 'Read the guide', vi: 'Đọc bài hướng dẫn' },
  classic: { en: 'The classic', vi: 'Bài kinh điển' },
  listenFor: { en: 'Listen for', vi: 'Nghe gì' },
  play: { en: 'Play {t}', vi: 'Phát {t}' },
  openYoutube: { en: 'Open on YouTube', vi: 'Mở trên YouTube' },
  placeInTree: { en: 'In the EDM tree', vi: 'Trong cây EDM' },
  calm: { en: 'Calm', vi: 'Êm' },
  explosive: { en: 'Explosive', vi: 'Bùng nổ' },
  hear: { en: 'Listen to {b}: {t}', vi: 'Nghe thử {b}: {t}' },
  from: { en: 'grew out of {g}', vi: 'sinh ra từ {g}' },
  ifYouLike: { en: 'If you like {b}, try', vi: 'Nếu bạn thích {b}, thử' },
  nextTo: { en: 'Next to it', vi: 'Nhánh liền kề' },
} satisfies Dict;
