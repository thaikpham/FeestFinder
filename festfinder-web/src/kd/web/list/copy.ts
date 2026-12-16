/** The home page's text: the map, the calendar, the highlight and the banner. */
import type { Dict } from '../../copy';

export const LIST = {
  free: { en: 'Free', vi: 'Miễn phí' },
  weekend: { en: 'Weekend', vi: 'Cuối tuần' },
  seePrice: { en: 'See price', vi: 'Xem giá' },
  clear: { en: 'Clear filters', vi: 'Bỏ lọc' },
  // nothing to show, or the API did not answer
  noUpcoming: { en: 'No events coming up', vi: 'Chưa có sự kiện sắp tới' },
  noMatch: { en: 'Nothing matches', vi: 'Không có sự kiện nào khớp' },
  postEvent: { en: 'List your event', vi: 'Đăng sự kiện' },
  loadFailed: { en: 'The events could not load', vi: 'Không tải được sự kiện' },
  retry: { en: 'Try again', vi: 'Thử lại' },
  // the map
  mapLabel: { en: 'Event map', vi: 'Bản đồ sự kiện' },
  mapFailed: { en: 'The map could not load', vi: 'Không tải được bản đồ' },
  zoomIn: { en: 'Zoom in', vi: 'Phóng to' },
  zoomOut: { en: 'Zoom out', vi: 'Thu nhỏ' },
  gestureWin: { en: 'Use Ctrl + scroll to zoom the map', vi: 'Giữ Ctrl và cuộn để phóng to bản đồ' },
  gestureMac: { en: 'Use ⌘ + scroll to zoom the map', vi: 'Giữ ⌘ và cuộn để phóng to bản đồ' },
  gestureTouch: { en: 'Use two fingers to move the map', vi: 'Dùng hai ngón tay để di chuyển bản đồ' },
  details: { en: 'See details', vi: 'Xem chi tiết' },
  close: { en: 'Close', vi: 'Đóng' },
  // the calendar
  today: { en: 'Today', vi: 'Hôm nay' },
  tonight: { en: 'Tonight', vi: 'Tối nay' },
  tomorrow: { en: 'Tomorrow', vi: 'Ngày mai' },
  prevMonth: { en: 'Previous month', vi: 'Tháng trước' },
  nextMonth: { en: 'Next month', vi: 'Tháng sau' },
  addGoogleCal: { en: 'Add to Google Calendar', vi: 'Thêm vào Google Calendar' },
  addOne: { en: 'Add to calendar', vi: 'Thêm lịch' },
  moreRest: { en: 'more', vi: 'sự kiện nữa' },
  nNights: { en: '{n} events', vi: '{n} sự kiện' },
  stSold: { en: 'Sold out', vi: 'Hết vé' },
  // the highlight and the banner
  flagship: { en: 'World-class festivals', vi: 'Lễ hội lớn thế giới' },
  sponsored: { en: 'Sponsored', vi: 'Được tài trợ' },
  adHide: { en: 'Hide this ad', vi: 'Ẩn quảng cáo' },
  // the search's artists, and the phone's next seven days
  artists: { en: 'Artists', vi: 'Nghệ sĩ' },
  nextWeek: { en: 'Next 7 days', vi: '7 ngày tới' },
  // the home page's title over the map, and a city's (owner, 2026-12-11)
  homeTitle: { en: 'Every EDM night, on one map', vi: 'Mọi đêm EDM, trên một bản đồ' },
  cityTitle: { en: 'EDM nights in {c}', vi: 'Đêm EDM ở {c}' },
  // the timeline under the map
  timeline: { en: 'Timeline', vi: 'Dòng thời gian' },
  comingUp: { en: 'Coming up', vi: 'Sắp diễn ra' },
  liveNow: { en: 'Live now', vi: 'Đang diễn ra' },
  continues: { en: 'Continues', vi: 'Tiếp tục' },
  onMap: { en: 'Show {t} on the map', vi: 'Xem {t} trên bản đồ' },
  // the list's "Xem thêm" and the banner's empty slot
  seeMore: { en: 'See more', vi: 'Xem thêm' },
  advertiseHere: { en: 'Advertise here', vi: 'Quảng cáo ở đây' },
  advertiseAction: { en: 'Book an ad', vi: 'Đặt quảng cáo' },
} satisfies Dict;
