# ATELIER — Website đặt lịch cắt tóc

Project full-stack cho đồ án môn học: giao diện React/Vite tiếng Việt, API Express/TypeScript, PostgreSQL và JWT/bcrypt.

## Phạm vi

- Customer: đăng ký/đăng nhập, khám phá dịch vụ/thợ, đặt lịch bốn bước, xem lịch sử, hủy lịch, đánh giá.
- Stylist: xem tuần làm việc, xác nhận/từ chối lịch mới, hoàn thành/không đến, thiết lập giờ làm.
- Admin: quản lý dịch vụ, thợ cắt, lịch hẹn và thống kê doanh thu/lượt đặt.
- Không bao gồm thanh toán online, email/SMS, bản đồ/định vị hoặc gợi ý AI.

## Yêu cầu chạy local

- Node.js 22+
- Docker Desktop
- npm 10+

## Khởi động database

```powershell
npm install
npm run db:up
Get-Content database/schema.sql | docker exec -i atelier-postgres psql -U atelier -d atelier
Get-Content database/seed.sql | docker exec -i atelier-postgres psql -U atelier -d atelier
```

Nếu PowerShell của bạn không nhận `Get-Content`, có thể mở `database/schema.sql` và `database/seed.sql` trong pgAdmin rồi chạy lần lượt.

## Khởi động app

Cách nhanh nhất (mở hai process frontend/backend):

```powershell
Copy-Item backend/.env.example backend/.env
npm run dev
```

Hoặc chạy riêng:

Terminal 1:

```powershell
npm run dev:backend
```

Terminal 2:

```powershell
npm run dev:frontend
```

Mở http://localhost:5173. Frontend có fallback demo localStorage để vẫn trình diễn được khi API/PostgreSQL chưa chạy; khi API khả dụng, các request sẽ đi qua Express.

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Admin | `admin@atelier.local` | `Admin123!` |
| Stylist | `stylist.le@atelier.local` | `Stylist123!` |
| Customer | `customer@atelier.local` | `Customer123!` |

Đây là tài khoản demo, không dùng trong môi trường thật.

## Endpoint chính

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Public: `GET /api/services`, `GET /api/stylists`
- Availability: `GET /api/availability?stylistId=...&serviceId=...&date=YYYY-MM-DD`
- Customer: `POST /api/bookings`, `GET /api/bookings/me`, `PATCH /api/bookings/:id/cancel`, `POST /api/bookings/:id/review`
- Stylist: `GET /api/stylist/bookings`, `PATCH /api/stylist/bookings/:id/status`, `GET/PUT /api/stylist/schedules`
- Admin: `GET /api/admin/stats`, `GET /api/admin/bookings`, CRUD `/api/admin/services`, CRUD `/api/admin/stylists`

Tất cả mutation dùng Zod validation; token gửi qua `Authorization: Bearer <token>`. PostgreSQL exclusion constraint `bookings_no_overlap` chặn trùng lịch cùng thợ ngay cả khi có request đồng thời.
