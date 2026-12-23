/**
 * The text of /blog itself (the EDM tree and the course over the posts): the page is public in all five
 * languages, so `npm run lint` checks these lines (scripts/check-copy.ts). A post and the editor
 * read Vietnamese and English (copy.ts).
 */
import type { Dict } from '../../copy';

export const BLOG_LIST = {
  metaTitle: { en: 'Electronic music: learn the genres, news, playlists, DJ skills | FeestFinder', vi: 'Nhạc điện tử: học các dòng nhạc, tin tức, playlist, kỹ năng DJ | FeestFinder' },
  metaDesc: {
    en: 'Learn the fourteen branches of electronic music from zero: a tree you can listen to, short lessons, beats to take apart and quizzes, then guides, news and playlists.',
    vi: 'Học 14 nhánh nhạc điện tử từ số 0: cây dòng nhạc nghe thử được, bài học ngắn, nhịp tách từng lớp và quiz, rồi bài viết, tin tức, playlist và club ở châu Á.',
  },
  title: { en: 'Blog', vi: 'Blog' },
  write: { en: 'Write a post', vi: 'Viết bài' },
  mine: { en: 'My posts', vi: 'Bài của tôi' },
  all: { en: 'All', vi: 'Tất cả' },
  categories: { en: 'Categories', vi: 'Chuyên mục' },
  empty: { en: 'No post in this category yet', vi: 'Chưa có bài nào trong chuyên mục này' },
  none: { en: 'No posts yet', vi: 'Chưa có bài viết nào' },
  more: { en: 'Load more', vi: 'Tải thêm' },
  minutes: { en: '{n} min read', vi: '{n} phút đọc' },
  tracksN: { en: '{n} tracks', vi: '{n} bài nhạc' },
  member: { en: 'a FeestFinder member', vi: 'một thành viên FeestFinder' },
  newsTitle: { en: 'Latest from the EDM press', vi: 'Tin mới từ báo chí EDM' },
  newsTopics: { en: 'Topics', vi: 'Chủ đề' },
  newsAll: { en: 'All', vi: 'Tất cả' },
  newsAuto: { en: 'Automatic summary', vi: 'Tóm tắt tự động' },
  newsRead: { en: 'Read on {s}', vi: 'Đọc trên {s}' },
  newsNone: { en: 'No headlines yet', vi: 'Chưa có tin nào' },
  newsPosts: { en: 'Posts', vi: 'Bài viết' },
} satisfies Dict;

export const CATEGORY_LABEL = {
  styles: { en: 'Music styles', vi: 'Dòng nhạc' },
  news: { en: 'News', vi: 'Tin tức' },
  playlist: { en: 'Playlists', vi: 'Playlist' },
  dj: { en: 'DJ skills', vi: 'Kỹ năng DJ' },
  venues: { en: 'Clubs & cafés', vi: 'Club & cafe' },
} satisfies Dict;

export const NEWS_TOPIC_LABEL = {
  festival: { en: 'Festivals', vi: 'Festival' },
  artist: { en: 'Artists', vi: 'Nghệ sĩ' },
  industry: { en: 'Industry', vi: 'Ngành' },
  tech: { en: 'Tech', vi: 'Công nghệ' },
  scene: { en: 'Scene', vi: 'Đời sống club' },
} satisfies Dict;
