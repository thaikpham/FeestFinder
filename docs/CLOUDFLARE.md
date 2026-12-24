# Chuyển FeestFinder từ Vercel sang Cloudflare

Trạng thái: **đang chạy production trên Cloudflare từ 2026-12-07.** Hai project Vercel đã tạm dừng và không phục vụ gì nữa.

## Kiến trúc mới

```
trình duyệt ──► feestfinder.com ──► Worker "feestfinder-web"   (Next.js 16 qua OpenNext)
                                     │  trang ISR: R2 + D1 (tag) + Durable Object (queue)
                                     │  mọi đường dẫn không phải trang → src/proxy.ts (ký WEB_PROXY_SECRET)
                                     ▼
                api.feestfinder.com ──► Worker "feestfinder-api"   (festfinder-backend/cloudflare/src/worker.ts)
                                     │  cache đọc công khai + /img (Cache API, purge theo Cache-Tag)
                                     ▼
                                   Cloudflare Container "Api"   (festfinder-backend/Dockerfile, Node 24, code API giữ nguyên)
                                     │
                                     ▼
                                   Supabase Postgres (Tokyo, không đổi)
```

| Trước (Vercel) | Sau (Cloudflare) |
| --- | --- |
| Project `feestfinder-web` | Worker `feestfinder-web` — `festfinder-web/wrangler.jsonc`, `open-next.config.ts` |
| Project `feestfinder` (API) | Worker `feestfinder-api` + Container — `festfinder-backend/cloudflare/`, `festfinder-backend/Dockerfile` |
| CDN của Vercel (`vercel-cdn-cache-control`, `Vercel-Cache-Tag`) | Cache API trong Worker của API; purge bằng `CLOUDFLARE_ZONE_ID` + `CLOUDFLARE_PURGE_TOKEN` |
| ISR của Vercel | R2 `feestfinder-web-cache` + D1 `feestfinder-web-tags` |
| `next.config.ts` `headers()` cho file tĩnh | `festfinder-web/public/_headers` (Workers phục vụ file tĩnh trực tiếp, không qua Next) |
| `VERCEL=1` → proxy ký IP khách | `FF_EDGE=cloudflare` → proxy ký `CF-Connecting-IP`, `CF-IPCountry` |
| Push `main` tự deploy | GitHub Actions → **Cloudflare** → Run workflow (thủ công, cho đến khi bạn muốn tự động) |

Không đổi: Supabase (database, Storage qua S3), pg_cron gọi mỗi phút, từ 2026-12-07 thẳng tới `https://api.feestfinder.com/internal/jobs` (DNS cũ còn trong cache của Supabase đưa `feestfinder.com` về Vercel), toàn bộ code API.

## Cần chuẩn bị

- Gói **Workers Paid** ($5/tháng) — bắt buộc cho Containers.
- **Docker** trên máy deploy (hoặc dùng GitHub Actions, đã có Docker). Máy Windows hiện tại chưa có Docker/WSL.
- Quyền vào Vercel để lấy biến môi trường hiện tại.

## 1. Đưa feestfinder.com lên Cloudflare (DNS)

1. Cloudflare dashboard → **Add a domain** → `feestfinder.com` → gói Free là đủ.
2. Cloudflare quét và chép các bản ghi DNS hiện có. **Đối chiếu** với nhà đăng ký tên miền hiện tại: nhất là MX/TXT của email (SPF, DKIM, DMARC) và bản ghi xác minh Google — thiếu là mất email.
3. Giữ nguyên các bản ghi đang trỏ về Vercel (`A 76.76.21.21`, `CNAME cname.vercel-dns.com`) để site vẫn chạy trên Vercel trong lúc chuyển.
4. Ở nhà đăng ký tên miền, đổi nameserver sang hai nameserver Cloudflare đưa. Chờ trạng thái zone thành **Active** (vài phút đến 24 giờ).
5. SSL/TLS → chế độ **Full (strict)**.

Lúc này site vẫn chạy trên Vercel, chỉ có DNS đã qua Cloudflare.

## 2. Tạo tài nguyên Cloudflare (một lần)

```powershell
cd festfinder-web
npm ci
npx wrangler login
npx wrangler r2 bucket create feestfinder-web-cache
npx wrangler d1 create feestfinder-web-tags
```

Dán `database_id` mà lệnh `d1 create` in ra vào `festfinder-web/wrangler.jsonc` (thay `REPLACE_WITH_D1_DATABASE_ID`) và commit.

## 3. Biến môi trường và secret

### API (`feestfinder-api`)

Mọi biến và secret của Worker `feestfinder-api` được chuyển nguyên vào Container (`src/worker.ts`), nên chỉ đặt một lần. Các biến không bí mật đã có trong `festfinder-backend/cloudflare/wrangler.jsonc` (`FF_ENV`, `PUBLIC_BASE_URL`, `CORS_ORIGINS`, `JOBS_ENABLED=false`…).

Lấy secret đang dùng trên Vercel (project `feestfinder`, môi trường Production):

```powershell
cd festfinder-backend
npx vercel link
npx vercel env pull .env.cloudflare --environment=production
```

(`vercel link` chọn project `feestfinder`; bỏ qua nếu thư mục đã liên kết.)

Mở `.env.cloudflare`, **xoá** mọi dòng `VERCEL_*`, `NODE_ENV`, `PORT`, `HOST`, `JOBS_ENABLED`. Thêm:

- `CLOUDFLARE_ZONE_ID` — dashboard → feestfinder.com → Overview → Zone ID.
- `CLOUDFLARE_PURGE_TOKEN` — My Profile → API Tokens → Create Token → quyền **Zone → Cache Purge → Purge**, chỉ cho zone feestfinder.com.

Rồi đưa lên (wrangler đọc file `.env`) và **xoá file**:

```powershell
cd cloudflare
npm ci
npx wrangler secret bulk ..\.env.cloudflare
Remove-Item ..\.env.cloudflare
```

Bắt buộc phải có: `DATABASE_URL` (Supabase production, Transaction pooler), `TICKET_SIGNING_SECRET`, `WEB_PROXY_SECRET`, `ADMIN_EMAIL`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, `S3_*` (Supabase Storage — ổ đĩa của container mất khi container ngủ), `CRON_SECRET` nếu đã đặt trên Vercel. Các khoá còn lại (SMTP, VAPID, PostHog, Sentry, Anthropic, Zalo, SMS, MAP_*…) giống trên Vercel. `GOOGLE_MAPS_API_KEY` là khoá mới, chưa có trên Vercel (Places và Geocoding, `services/geo.ts`): đặt bằng `npx wrangler secret put GOOGLE_MAPS_API_KEY`; thiếu khoá thì tìm địa điểm trả 503.

### Site (`feestfinder-web`)

```powershell
cd festfinder-web
npx wrangler secret put WEB_PROXY_SECRET
```

Cùng giá trị với API. `FF_API_ORIGIN`, `SITE_URL`, `FF_EDGE` đã có trong `wrangler.jsonc`.

`FF_API_ORIGIN` và `MAP_TILES_URL` / `MAP_OVERVIEW_URL` / `MAP_GLYPHS_URL` còn được dùng **lúc build** (rewrites và CSP trong `next.config.ts`): đặt chúng trong môi trường trước `npm run cf:deploy`, hoặc trong GitHub → Settings → Secrets and variables → Actions → **Variables** (`MAP_*`) khi deploy bằng workflow.

## 4. Deploy

**Cách A — GitHub Actions (khuyên dùng, có Docker sẵn):** thêm secret `CLOUDFLARE_API_TOKEN` (template "Edit Cloudflare Workers", thêm quyền Containers/R2/D1 nếu template thiếu) và `CLOUDFLARE_ACCOUNT_ID` vào GitHub, tạo environment `production`, rồi Actions → **Cloudflare** → Run workflow → `both`.

**Cách B — từ máy có Docker đang chạy:**

```powershell
cd festfinder-backend\cloudflare
npx wrangler deploy
```

```powershell
cd festfinder-web
$env:FF_API_ORIGIN="https://api.feestfinder.com"; $env:SITE_URL="https://feestfinder.com"; npm run cf:deploy
```

`cf:deploy` cũng tạo bảng D1 và nạp trang tĩnh vào R2.

## 5. Gắn tên miền và kiểm tra (Vercel vẫn đang phục vụ)

1. Bỏ comment `routes` của `api.feestfinder.com` trong `festfinder-backend/cloudflare/wrangler.jsonc`, deploy lại API. Cache của Worker API chỉ hoạt động trên custom domain, không chạy trên `*.workers.dev`.
2. Kiểm tra API: `https://api.feestfinder.com/health` trả 200. Lần đầu mất vài giây (container khởi động, chạy migration).
3. Kiểm tra site trên địa chỉ `https://feestfinder-web.<tài-khoản>.workers.dev`: trang chủ, một trang sự kiện, `/map`, `/blog`, `/sitemap.xml`.
   Đăng nhập Google chỉ chạy trên feestfinder.com (callback đã đăng ký với Google), nên thử ở bước 6.

## 6. Chuyển hẳn (cutover)

Trạng thái: **đã làm ngày 2026-12-07** (bước 1–4). Đường lui hiện tại là rollback Worker, không phải Vercel; đoạn "Quay lại Vercel" dưới đây là phương án cũ khi Vercel còn chạy.

1. Xoá các bản ghi DNS `feestfinder.com` và `www` đang trỏ về Vercel (custom domain của Worker tự tạo bản ghi cho `feestfinder.com`).
2. Bỏ comment `routes` trong `festfinder-web/wrangler.jsonc`, deploy lại site.
3. Kiểm tra ngay:
   - `https://feestfinder.com/health` có `"webProxy":"visitor"` (nếu `false`: `WEB_PROXY_SECRET` hai bên khác nhau).
   - Đăng nhập Google, lưu một sự kiện, sửa một sự kiện trong Studio rồi xem trang công khai đổi ngay (revalidate qua D1).
   - pg_cron vẫn chạy job mỗi phút: Workers → `feestfinder-api` → Logs có `POST /internal/jobs` mỗi phút.
   - `www`: tạo bản ghi `AAAA www 100::` (Proxied), rồi Rules → Redirect Rules → "Redirect from WWW to root" (301, giữ query string). Kiểm tra `https://www.feestfinder.com` chuyển về `https://feestfinder.com`.
4. Theo dõi Workers → `feestfinder-web` / `feestfinder-api` → Logs vài giờ đầu.

**Quay lại Vercel nếu có sự cố:** comment lại `routes` và deploy site (hoặc gỡ custom domain trong dashboard), tắt Redirect Rule của `www`, rồi thêm lại bản ghi DNS trỏ về Vercel (`A 76.76.21.21` cho gốc, `CNAME cname.vercel-dns.com` cho `www`). Hai project Vercel vẫn còn nguyên.

## 7. Dọn dẹp (sau vài tuần ổn định)

- Tắt Git integration của hai project Vercel (không xoá ngay). **Chưa làm.**
- Cân nhắc cho workflow **Cloudflare** tự deploy khi push `main`. **Quyết định: không.** Deploy bằng tay từ workflow Cloudflare (Run workflow, `deploy` = `both`, `api` hoặc `web`).
- Cập nhật `CLAUDE.md` (mục Deploying, Caching) và skill `feestfinder-ship`. **Đã làm ngày 2026-12-07** (skill `feestfinder-add-city` cũng).

## Những điểm cần biết

- **Node.js middleware (`src/proxy.ts`) trên OpenNext Cloudflare đang ở mức "experimental".** Đã chạy thử đủ các luồng chính ở máy (trang, chuyển hướng ngôn ngữ, proxy API, đăng nhập, revalidate). Next được ghim `~16.4.6`: Next 16.5 hiện lỗi với OpenNext 1.20 (`functions-config-manifest.json`); chỉ nâng khi OpenNext hỗ trợ.
- **Bản preview theo nhánh** như Vercel chưa có. Có thể làm sau bằng `wrangler versions upload` hoặc một môi trường `staging` trong wrangler.
- **Container khởi động lạnh** vài giây sau khi ngủ (`sleepAfter = 15m`). pg_cron gọi mỗi phút nên thực tế container luôn thức. `API_INSTANCES` (mặc định 2) chia tải; giới hạn tần suất (rate limit) tính riêng từng container.
- **Biến môi trường và secret đến container lúc nó khởi động:** deploy hoặc `wrangler secret put` đổi tên instance (theo phiên bản Worker và băm các biến, secret), nên yêu cầu sau đó chạy trên container có env mới; container cũ không còn nhận yêu cầu và tắt sau 15 phút không có yêu cầu.
- **Vị trí:** container được gợi ý chạy ở châu Á–Thái Bình Dương (`API_LOCATION=apac`), gần Supabase Tokyo; site chạy ngay ở nơi yêu cầu của người xem đi vào (không đặt `placement`: Smart Placement từng đưa site sang Los Angeles, 2026-12-23).
- **Chi phí:** Workers Paid $5/tháng + Containers tính theo thời gian chạy (instance `standard-1`: 1/2 vCPU, 4 GiB) + R2/D1 (gần như miễn phí ở quy mô này). Xem bảng giá Cloudflare trước khi chuyển.
- Chạy thử site trên Workers ở máy: chạy API (`bash scripts/preview.sh` hoặc `npm run dev` trong `festfinder-backend`), chép `festfinder-web/.dev.vars.example` thành `.dev.vars`, rồi `npm run cf:preview` trong `festfinder-web`.
