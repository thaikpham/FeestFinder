/** The EDM tree's text (/edm and /edm/<branch>; owner, 2026-12-11). The branches' own words come from the API. */
import type { Dict } from '../../copy';

export const EDM = {
  title: { en: 'The EDM tree', vi: 'Cây EDM' },
  metaTitle: { en: 'The EDM tree: 14 branches of electronic music | FeestFinder', vi: 'Cây EDM: 14 nhánh nhạc điện tử | FeestFinder' },
  metaDesc: {
    en: 'Fourteen branches of electronic music from slowest to fastest, their sub-genres and their coming club nights, raves and festivals in Asia.',
    vi: '14 nhánh nhạc điện tử từ chậm đến nhanh, các sub-genre và những đêm club, rave, lễ hội sắp tới ở châu Á.',
  },
  branchTitle: { en: '{b}: sub-genres, tempo and coming nights | FeestFinder', vi: '{b}: sub-genre, BPM và đêm sắp tới | FeestFinder' },
  branches: { en: 'Branches, slowest first', vi: 'Các nhánh, từ chậm đến nhanh' },
  styles: { en: 'Styles', vi: 'Dòng nhạc' },
  tonight: { en: 'Tonight {n}', vi: 'Tối nay {n}' },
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
  nextTo: { en: 'Next to it', vi: 'Nhánh liền kề' },
} satisfies Dict;
