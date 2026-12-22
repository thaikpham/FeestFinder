/**
 * The text of /blog itself (the EDM tree's drawings over the posts): the page is public in all five
 * languages, so `npm run lint` checks these lines (scripts/check-copy.ts). A post and the editor
 * read Vietnamese and English (copy.ts).
 */
import type { Dict } from '../../copy';

export const BLOG_LIST = {
  metaTitle: { en: 'Electronic music: sound map, styles, news, playlists, DJ skills | FeestFinder', vi: 'Nhạc điện tử: bản đồ âm thanh, dòng nhạc, tin tức, playlist, kỹ năng DJ | FeestFinder' },
  metaDesc: {
    en: 'Fourteen branches of electronic music on a sound map and a family tree you can listen to, then guides, news, playlists, DJ skills and club reviews in Asia.',
    vi: '14 nhánh nhạc điện tử trên bản đồ âm thanh và phả hệ nghe thử được, rồi bài viết về dòng nhạc, tin tức, playlist, kỹ năng DJ và club, cafe ở châu Á.',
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
