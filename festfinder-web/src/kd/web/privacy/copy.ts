/**
 * /privacy: the privacy policy in every language of the site. Each line is one {en, vi} pair, read with pick().
 * Every line says what the code does: nothing here is promised that no route or job carries out.
 * The other languages' lines live in copy/lines/ (keyed by the English), and scripts/check-copy.ts
 * refuses a public line that lacks one.
 */
import type { Dict } from '../../copy';

export const PRIVACY = {
  title: {
    en: 'Privacy policy',
    vi: 'Chính sách quyền riêng tư',
  },
  metaDesc: {
    en: 'What FeestFinder collects, why, how long we keep it, and how to ask us to delete it.',
    vi: 'FeestFinder thu thập dữ liệu gì, vì sao, giữ trong bao lâu và cách yêu cầu xóa dữ liệu.',
  },
  headline: {
    en: 'Privacy policy',
    vi: 'Chính sách quyền riêng tư',
  },
  lede: {
    en: 'What we collect, why, how long we keep it, and who helps us run FeestFinder. FeestFinder sells no tickets and takes no payment from buyers or organisers, so no card or checkout data passes through us.',
    vi: 'Chúng tôi thu thập gì, vì sao, giữ trong bao lâu và ai giúp chúng tôi vận hành FeestFinder. FeestFinder không bán vé và không nhận thanh toán từ người mua hay nhà tổ chức, nên không có dữ liệu thẻ hay thanh toán nào đi qua chúng tôi.',
  },
  updated: {
    en: 'Last updated: {d}',
    vi: 'Cập nhật lần cuối: {d}',
  },

  who_h: {
    en: 'Who runs FeestFinder',
    vi: 'Ai vận hành FeestFinder',
  },
  who_1: {
    en: 'FestFinder Co., Ltd runs FeestFinder at feestfinder.com. Our office is at 48 Lê Lợi, Bến Nghé, Quận 1, TP.HCM, Vietnam.',
    vi: 'Công ty TNHH FestFinder vận hành FeestFinder tại feestfinder.com. Văn phòng của chúng tôi ở 48 Lê Lợi, Bến Nghé, Quận 1, TP.HCM, Việt Nam.',
  },
  who_2: {
    en: 'For any question about this policy or your data, write to hello@feestfinder.com.',
    vi: 'Mọi câu hỏi về chính sách này hoặc dữ liệu của bạn, hãy viết thư tới hello@feestfinder.com.',
  },

  collect_h: {
    en: 'What we collect',
    vi: 'Dữ liệu chúng tôi thu thập',
  },
  collect_1: {
    en: 'Your account: the name, email address and profile details that Google, Facebook, Instagram or TikTok share when you sign in or connect; a phone number when you confirm it with a code; and a password only if you set one. A password is stored as a scrypt hash, never as plain text.',
    vi: 'Tài khoản của bạn: tên, địa chỉ email và thông tin hồ sơ mà Google, Facebook, Instagram hoặc TikTok chia sẻ khi bạn đăng nhập hoặc kết nối; số điện thoại khi bạn xác nhận bằng mã; và mật khẩu chỉ khi bạn tự đặt. Mật khẩu được lưu dưới dạng băm scrypt, không bao giờ lưu dạng văn bản gốc.',
  },
  collect_2: {
    en: 'What you do here: the nights you save, say you are going to, check in to or add to a plan; the artists, organisers and people you follow; and the waves you send in live mode.',
    vi: 'Những việc bạn làm trên trang: các đêm nhạc bạn lưu, đánh dấu sẽ đi, check-in hoặc thêm vào kế hoạch; các nghệ sĩ, nhà tổ chức và người dùng bạn theo dõi; và các lượt vẫy tay bạn gửi trong chế độ trực tiếp.',
  },
  collect_3: {
    en: 'What you post: events you submit and their pictures, comments and questions, playlist links, blog posts, and photos you add to the recap of a night.',
    vi: 'Nội dung bạn đăng: sự kiện bạn gửi cùng ảnh, bình luận và câu hỏi, liên kết playlist, bài viết blog, và ảnh bạn thêm vào phần tổng kết của một đêm nhạc.',
  },
  collect_chat: {
    en: 'Messages you send in the chat on an event page: anyone can read them, with your name and photo, and the time you sent them.',
    vi: 'Tin nhắn bạn gửi trong phần Chat của trang sự kiện: ai cũng đọc được, kèm tên, ảnh của bạn và thời điểm gửi.',
  },
  collect_4: {
    en: 'Feedback you send: what you write, the type and steps you give, any score, and a screenshot if you add one. If you are not signed in, also the email address and name you give.',
    vi: 'Góp ý bạn gửi: nội dung bạn viết, loại và các bước bạn mô tả, điểm đánh giá nếu có, và ảnh chụp màn hình nếu bạn đính kèm. Nếu chưa đăng nhập, thêm email và tên bạn đã nhập.',
  },
  collect_5: {
    en: 'Bank details, only when you give them to be paid: the bank, the account number and the account name. Referrers receive their commission this way, and organisers enter their account in Studio.',
    vi: 'Thông tin tài khoản ngân hàng, chỉ khi bạn cung cấp để nhận tiền: ngân hàng, số tài khoản và tên chủ tài khoản. Người giới thiệu nhận hoa hồng theo cách này, còn nhà tổ chức nhập tài khoản của họ trong Studio.',
  },
  collect_6: {
    en: 'Ticket clicks: when you press a ticket button, the night, the seller you were sent to, the time, your device type and country, the host name of the page that sent you, and your account if you are signed in.',
    vi: 'Lượt nhấn vé: khi bạn nhấn nút vé, buổi nhạc đó, nhà bán vé bạn được chuyển tới, thời điểm, loại thiết bị và quốc gia, tên miền của trang đã chuyển bạn đến, và tài khoản nếu bạn đã đăng nhập.',
  },
  collect_7: {
    en: 'Technical data: the storage and cookies listed below, the page where an error happened, and the technical logs our servers keep to run and protect the service.',
    vi: 'Dữ liệu kỹ thuật: bộ nhớ và cookie nêu bên dưới, trang xảy ra lỗi, và nhật ký kỹ thuật mà máy chủ giữ để vận hành và bảo vệ dịch vụ.',
  },
  collect_8: {
    en: 'Notifications: if you allow them, your browser push subscription. We also hold the email address or phone number you give for codes and messages.',
    vi: 'Thông báo: nếu bạn cho phép, đăng ký nhận thông báo đẩy của trình duyệt. Chúng tôi cũng giữ email hoặc số điện thoại bạn đưa ra để nhận mã và tin nhắn.',
  },

  use_h: {
    en: 'How we use it',
    vi: 'Chúng tôi dùng dữ liệu để làm gì',
  },
  use_1: {
    en: 'To sign you in, keep your account and its roles (fan, artist or organiser), and send the one-time codes you ask for.',
    vi: 'Để đăng nhập cho bạn, giữ tài khoản và vai trò của bạn (người hâm mộ, nghệ sĩ hoặc nhà tổ chức), và gửi các mã dùng một lần khi bạn yêu cầu.',
  },
  use_2: {
    en: 'To show what you asked for: your saves, plans, alerts and notifications, and the nights of friends who agreed to share.',
    vi: 'Để hiển thị những gì bạn yêu cầu: các đêm bạn đã lưu, kế hoạch, cảnh báo và thông báo, cùng các đêm của bạn bè đã đồng ý chia sẻ.',
  },
  use_3: {
    en: 'To publish what you send after our team reviews it, and to show your comments.',
    vi: 'Để đăng nội dung bạn gửi sau khi đội ngũ của chúng tôi duyệt, và hiển thị bình luận của bạn.',
  },
  use_4: {
    en: 'To pay commission to the people who refer a ticket sale, and to show them what they have earned.',
    vi: 'Để trả hoa hồng cho người giới thiệu một đơn bán vé, và cho họ xem số tiền họ đã kiếm được.',
  },
  use_5: {
    en: 'To measure how the site performs, find and fix errors, and keep the service safe.',
    vi: 'Để đo hiệu quả hoạt động của trang, tìm và sửa lỗi, và giữ cho dịch vụ an toàn.',
  },
  use_6: {
    en: 'The site carries no advertising trackers from other companies.',
    vi: 'Trang không có công cụ theo dõi quảng cáo nào từ công ty khác.',
  },

  storage_h: {
    en: 'Storage on your device',
    vi: 'Bộ nhớ trên thiết bị của bạn',
  },
  storage_1: {
    en: 'Cookies: ff_session keeps you signed in for 60 days and scripts on the page cannot read it. ff_oauth holds your sign-in for 10 minutes while the provider sends you back. ff_lang remembers your language for 400 days.',
    vi: 'Cookie: ff_session giữ bạn đăng nhập trong 60 ngày và mã trên trang không đọc được. ff_oauth giữ trạng thái đăng nhập trong 10 phút khi nhà cung cấp chuyển bạn về. ff_lang nhớ ngôn ngữ của bạn trong 400 ngày.',
  },
  storage_2: {
    en: 'Browser storage: a random visitor id (ff_aid), sent with the named events we record; the saves you make while signed out, until you sign in; drafts of the event form and of feedback; the ride app you chose; the organiser you chose in Studio; and a few small settings, such as whether you dismissed the install prompt.',
    vi: 'Bộ nhớ trình duyệt: mã khách truy cập ngẫu nhiên (ff_aid), gửi cùng các sự kiện đã ghi nhận; các mục bạn lưu khi chưa đăng nhập, cho đến khi bạn đăng nhập; bản nháp của biểu mẫu sự kiện và góp ý; ứng dụng đặt xe bạn đã chọn; nhà tổ chức bạn đã chọn trong Studio; và vài thiết lập nhỏ, như việc bạn đã đóng lời nhắc cài đặt.',
  },
  storage_3: {
    en: 'A service worker keeps pages and files on your device so the site opens faster and can be installed as an app. Your browser can clear them at any time.',
    vi: 'Service worker lưu trang và tệp trên thiết bị để trang mở nhanh hơn và có thể cài như một ứng dụng. Trình duyệt có thể xóa chúng bất cứ lúc nào.',
  },

  analytics_h: {
    en: 'Analytics, errors and feedback',
    vi: 'Đo lường, lỗi và góp ý',
  },
  analytics_1: {
    en: 'When analytics is switched on, the site sends a short list of named actions, such as a save or a ticket click, to PostHog, a product analytics service. Those events contain no email address, name or IP address. Do Not Track and Global Privacy Control turn this off completely.',
    vi: 'Khi đo lường được bật, trang gửi một danh sách ngắn các hành động có tên, như lưu hoặc nhấn vé, tới PostHog, một dịch vụ phân tích sản phẩm. Các sự kiện này không chứa địa chỉ email, tên hay địa chỉ IP. Do Not Track và Global Privacy Control sẽ tắt hoàn toàn việc này.',
  },
  analytics_2: {
    en: 'Page speed (LCP, INP and CLS) and browser errors are recorded by path only, with the query string removed, and kept for 30 days.',
    vi: 'Tốc độ trang (LCP, INP và CLS) và lỗi trình duyệt chỉ được ghi theo đường dẫn, đã bỏ phần truy vấn, và giữ trong 30 ngày.',
  },
  analytics_3: {
    en: 'Errors also go to Sentry, an error tracker, when it is configured. When you are signed in, Sentry receives your account id.',
    vi: 'Lỗi cũng được gửi tới Sentry, công cụ theo dõi lỗi, khi đã được cấu hình. Khi bạn đã đăng nhập, Sentry nhận mã tài khoản của bạn.',
  },
  analytics_4: {
    en: 'Feedback screenshots are seen by our team only and deleted after 90 days. A GitHub issue made from feedback never names the person who sent it.',
    vi: 'Ảnh chụp màn hình góp ý chỉ đội ngũ của chúng tôi xem và bị xóa sau 90 ngày. Issue trên GitHub tạo từ góp ý không bao giờ nêu tên người gửi.',
  },

  friends_h: {
    en: 'Friends and sharing',
    vi: 'Bạn bè và chia sẻ',
  },
  friends_1: {
    en: 'If you connect Facebook, we use the Facebook ids of your friends to link you with friends who also use FeestFinder and connected Facebook.',
    vi: 'Nếu bạn kết nối Facebook, chúng tôi dùng mã Facebook của bạn bè bạn để liên kết bạn với những người cũng dùng FeestFinder và đã kết nối Facebook.',
  },
  friends_2: {
    en: 'Your going, saves, presence on the site and recap show to friends only if you say yes. We ask once, and you can change the choice in Settings.',
    vi: 'Việc bạn đánh dấu sẽ đi, các đêm đã lưu, sự hiện diện trên trang và phần tổng kết chỉ hiện với bạn bè khi bạn đồng ý. Chúng tôi hỏi một lần, và bạn có thể đổi lựa chọn trong Cài đặt.',
  },

  tickets_h: {
    en: 'Tickets and referrals',
    vi: 'Vé và liên kết giới thiệu',
  },
  tickets_1: {
    en: 'FeestFinder does not sell tickets, run a checkout or take payment from buyers or organisers. A ticket button sends you to the seller for your country, and the terms of that seller apply.',
    vi: 'FeestFinder không bán vé, không có thanh toán và không nhận tiền từ người mua hay nhà tổ chức. Nút vé đưa bạn đến nhà bán vé ở quốc gia của bạn, và điều khoản của nhà bán vé đó được áp dụng.',
  },
  tickets_2: {
    en: 'The button goes through our /go page, which counts the click. A seller may track the visit under its own terms. Without a deal with the seller, we add UTM tags to the link.',
    vi: 'Nút đi qua trang /go của chúng tôi, nơi đếm lượt nhấn. Nhà bán vé có thể theo dõi lượt truy cập theo điều khoản riêng của họ. Khi chưa có thỏa thuận với nhà bán vé, chúng tôi thêm thẻ UTM vào liên kết.',
  },
  tickets_3: {
    en: 'A share link carries a code for the person who shared it (?ref=). We keep the code on your phone for 30 days. The sharer is credited only for the night their link was opened for.',
    vi: 'Liên kết chia sẻ mang mã của người đã chia sẻ (?ref=). Chúng tôi giữ mã này trên điện thoại của bạn trong 30 ngày. Người chia sẻ chỉ được ghi nhận cho đêm nhạc mà liên kết của họ đã mở.',
  },
  tickets_4: {
    en: 'People who bring an approved sale from a seller earn a share of our commission. We pay it by period into the bank account they gave us.',
    vi: 'Người mang đến một đơn bán vé được nhà bán vé duyệt sẽ nhận một phần hoa hồng của chúng tôi. Chúng tôi trả theo kỳ vào tài khoản ngân hàng họ đã cung cấp.',
  },

  processors_h: {
    en: 'Who helps us run FeestFinder',
    vi: 'Ai giúp chúng tôi vận hành FeestFinder',
  },
  processors_1: {
    en: 'Supabase, which hosts our database.',
    vi: 'Supabase, nơi lưu cơ sở dữ liệu của chúng tôi.',
  },
  processors_2: {
    en: 'Vercel and Cloudflare, which host the web and API servers and their caches.',
    vi: 'Vercel và Cloudflare, nơi đặt máy chủ web và API cùng bộ nhớ đệm của chúng.',
  },
  processors_3: {
    en: 'Google, Facebook, Instagram and TikTok, which handle the sign-in you choose.',
    vi: 'Google, Facebook, Instagram và TikTok, xử lý việc đăng nhập bạn chọn.',
  },
  processors_4: {
    en: 'Twilio or eSMS.vn for text messages, and Zalo and WhatsApp for codes and messages, depending on what is configured.',
    vi: 'Twilio hoặc eSMS.vn cho tin nhắn SMS, và Zalo, WhatsApp cho mã và tin nhắn, tùy theo cấu hình.',
  },
  processors_5: {
    en: 'An email delivery service, for sign-in links and the messages you ask for.',
    vi: 'Dịch vụ gửi email, cho liên kết đăng nhập và các tin nhắn bạn yêu cầu.',
  },
  processors_6: {
    en: 'Your browser push service, when you allow notifications.',
    vi: 'Dịch vụ thông báo đẩy của trình duyệt bạn, khi bạn cho phép thông báo.',
  },
  processors_7: {
    en: 'PostHog and Sentry, when they are configured.',
    vi: 'PostHog và Sentry, khi đã được cấu hình.',
  },
  processors_8: {
    en: 'Anthropic, which reads the text of event descriptions and news items to translate and summarise them. It receives no account data.',
    vi: 'Anthropic, đọc nội dung mô tả sự kiện và tin tức để dịch và tóm tắt. Dịch vụ này không nhận dữ liệu tài khoản.',
  },
  processors_9: {
    en: 'Music players from SoundCloud, Mixcloud, Spotify, Apple Music and YouTube, which load only when you press play and then follow their own cookie rules.',
    vi: 'Trình phát nhạc từ SoundCloud, Mixcloud, Spotify, Apple Music và YouTube, chỉ tải khi bạn nhấn phát, sau đó áp dụng quy định cookie riêng của họ.',
  },

  google_h: {
    en: 'Google sign-in',
    vi: 'Đăng nhập bằng Google',
  },
  google_1: {
    en: 'When you sign in with Google, we ask only for your name, email address and profile, and use them to sign you in and make your account. The use by FeestFinder of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. We do not use it for advertising, and we share it only with the service providers above that store or carry data to run the site, or when the law requires it.',
    vi: 'Khi bạn đăng nhập bằng Google, chúng tôi chỉ yêu cầu tên, địa chỉ email và hồ sơ, và dùng chúng để đăng nhập và tạo tài khoản cho bạn. Việc FeestFinder sử dụng thông tin nhận từ API Google tuân thủ Chính sách Dữ liệu Người dùng của Dịch vụ API Google, bao gồm các yêu cầu Sử dụng Hạn chế. Chúng tôi không dùng dữ liệu này cho quảng cáo, và chỉ chia sẻ với các nhà cung cấp dịch vụ nêu trên lưu hoặc truyền dữ liệu để vận hành trang, hoặc khi pháp luật yêu cầu.',
  },

  retention_h: {
    en: 'How long we keep it',
    vi: 'Thời gian lưu dữ liệu',
  },
  retention_1: {
    en: 'Your account and what you post stay until you delete them or ask us to. Feedback screenshots go after 90 days, and page-speed and error records after 30 days. Cookies and storage expire as described above. Bank details stay as long as we need them to pay commission and keep payment records.',
    vi: 'Tài khoản và nội dung bạn đăng được giữ cho đến khi bạn tự xóa hoặc yêu cầu chúng tôi xóa. Ảnh chụp màn hình góp ý bị xóa sau 90 ngày, và dữ liệu tốc độ trang và lỗi sau 30 ngày. Cookie và bộ nhớ hết hạn như mô tả ở trên. Thông tin ngân hàng được giữ chừng nào chúng tôi còn cần để trả hoa hồng và lưu hồ sơ thanh toán.',
  },
  retention_chat: {
    en: 'Chat messages are the exception: one you delete is hidden from everyone at once, and every message, deleted or not, is erased 30 days after it was sent, with any reports about it.',
    vi: 'Riêng tin nhắn Chat: tin bạn xóa sẽ ẩn ngay với mọi người, và mọi tin nhắn, dù đã xóa hay chưa, bị xóa hẳn 30 ngày sau khi gửi, cùng các báo cáo về tin đó.',
  },

  rights_h: {
    en: 'Your choices and deleting your data',
    vi: 'Lựa chọn của bạn và xóa dữ liệu',
  },
  rights_1: {
    en: 'You can sign out, which ends the session on that device. You can change what friends see and your language, turn off notifications in your browser, and turn on Do Not Track or Global Privacy Control to stop analytics.',
    vi: 'Bạn có thể đăng xuất, việc này kết thúc phiên trên thiết bị đó. Bạn có thể đổi điều bạn bè thấy và ngôn ngữ, tắt thông báo trong trình duyệt, và bật Do Not Track hoặc Global Privacy Control để dừng đo lường.',
  },
  rights_2: {
    en: 'To delete your account or ask what we hold about you, write to hello@feestfinder.com with the email address or phone number your account uses. We delete the account and the personal data we hold about it, except records the law asks us to keep, and we tell you when it is done.',
    vi: 'Để xóa tài khoản hoặc hỏi chúng tôi đang giữ dữ liệu gì về bạn, hãy viết tới hello@feestfinder.com kèm email hoặc số điện thoại mà tài khoản của bạn đang dùng. Chúng tôi xóa tài khoản và dữ liệu cá nhân liên quan, trừ hồ sơ mà pháp luật yêu cầu giữ lại, và thông báo khi hoàn tất.',
  },

  changes_h: {
    en: 'Changes to this policy',
    vi: 'Thay đổi chính sách này',
  },
  changes_1: {
    en: 'We update the date at the top when we change this policy.',
    vi: 'Chúng tôi cập nhật ngày ở đầu trang khi thay đổi chính sách này.',
  },
} satisfies Dict;
