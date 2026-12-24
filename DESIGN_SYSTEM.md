# Career Vault — Design System (Modern Sports Minimalism)

Hệ thống thiết kế chuẩn **Editorial Sports / Swiss Grid** (lấy cảm hứng từ bố cục báo chí thể thao hiện đại như FotMob, The Athletic và lưới đồ họa Thụy Sĩ). Ưu tiên tuyệt đối sự mạch lạc, khoảng thở, tính thẳng hàng của số liệu và tài nguyên logo giải đấu thật.

---

## 1. Nguyên tắc thẩm mỹ

- **Tối giản có kỷ luật:** Dùng đường kẻ mảnh `1px` để phân tách thông tin thay vì đổ bóng dày hay khung chồng lớp.
- **Không trang trí thừa:** Không dùng gradient lòe loẹt, hiệu ứng neon/gaming, hay glassmorphism làm nhiễu số liệu.
- **Số liệu thẳng tắp:** Mọi bảng thống kê, bộ đếm danh hiệu, OVR, điểm TB đều bật `font-variant-numeric: tabular-nums`.
- **Logo thật — không vẽ cúp giả:** Toàn bộ danh hiệu dùng ảnh thật lưu cục bộ tại `public/assets/trophies/` và ánh xạ qua `src/data/trophyCatalog.ts`. Khi thiếu ảnh, dùng monogram chữ cái tối giản (VD: `UEL`, `USC`).

---

## 2. Bảng màu & Chế độ hiển thị

Toàn bộ token nằm trong `src/styles/tokens.css`, chuyển đổi tức thì qua thuộc tính `data-theme="light" | "dark"` trên thẻ `<html>` (lưu tại `localStorage` key `career_vault_theme_v1`).

| Vai trò | Light Mode (Mặc định) | Dark Mode | CSS Variable |
| --- | --- | --- | --- |
| Nền trang (Canvas) | `#F8F9FA` | `#0B0D10` | `--cv-bg-canvas` |
| Bề mặt thẻ (Surface) | `#FFFFFF` | `#13161B` | `--cv-bg-surface` |
| Bề mặt phụ (Elevated) | `#F1F5F9` | `#1A1E26` | `--cv-bg-elevated` |
| Viền mảnh (Border) | `#E2E8F0` | `#232730` | `--cv-border` |
| Viền nhấn (Strong) | `#CBD5E1` | `#323846` | `--cv-border-strong` |
| Chữ chính (Ink) | `#0F172A` | `#F1F5F9` | `--cv-text-primary` |
| Chữ phụ | `#475569` | `#94A3B8` | `--cv-text-secondary` |
| Chữ mờ / Kicker | `#64748B` | `#64748B` | `--cv-text-muted` |
| **Màu nhấn duy nhất (Pitch Emerald)** | `#059669` | `#10B981` | `--cv-accent` |
| Nền dịu của màu nhấn | `#ECFDF5` | `rgba(16,185,129,0.12)` | `--cv-accent-soft` |
| Nhấn danh hiệu (Muted Gold) | `#B45309` | `#F59E0B` | `--cv-gold` |
| Cảnh báo / Xóa | `#DC2626` | `#F87171` | `--cv-danger` |
| Đế nền logo (Trophy Plate) | `#FFFFFF` | `#F8FAFC` | `--cv-bg-logo-plate` |

> **Lưu ý về Đế nền logo (`--cv-bg-logo-plate`):** Nhiều logo giải đấu thật ngoài đời có nét đen/xanh đậm (như UEFA Champions League, UEFA Super Cup, Premier League). Trong Dark Mode, khung hiển thị logo dùng nền sáng nhẹ `#F8FAFC` để logo luôn rõ nét tuyệt đối.

---

## 3. Typography

| Vai trò | Font Family | Ứng dụng |
| --- | --- | --- |
| **Display / Editorial Headlines** | `Barlow Condensed` (600, 700, 800) | Tên cầu thủ/HLV, số OVR lớn, con số KPI nổi bật, tiêu đề khu vực |
| **Body / UI** | `Inter` (400, 500, 600, 700) | Nội dung đọc, nút bấm, nhãn lọc, mô tả |
| **Tabular Metrics & Kickers** | `JetBrains Mono` (400, 500, 600) | Chỉ số bảng thống kê, bộ đếm `×1 / ×2`, nhãn mục `/ TIMELINE`, phiên bản game `FL27` |

- **Section Kicker Pattern:** Sử dụng `.cv-kicker` (`/ CAREER TIMELINE`, `/ TROPHY CABINET`, `/ FILTERED SUMMARY`) cỡ `11px`, chữ hoa, `letter-spacing: 0.1em`.
- **Tabular Numbers:** Lớp `.cv-num` áp dụng `font-variant-numeric: tabular-nums` cho mọi chỉ số động.

---

## 4. Quy tắc Bố cục & Khoảng cách

- **Swiss Grid Hairlines:** Hero Header chia ô rõ ràng bằng đường viền `1px` (trái: danh tính + CLB + chỉ số phụ; phải: OVR cỡ lớn + hành động; đáy: dải KPI ngang chia cột bằng đường kẻ dọc).
- **Trục Dòng thời gian (Career Timeline):** Trục dọc `1px` liên kết từng mùa giải theo thứ tự thời gian, hiển thị thẻ đổi CLB, biến động OVR (`+6`), số liệu chính và gắn thẳng **logo thật của các danh hiệu** đã giành được tại đúng mùa đó.
- **Bộ lọc đa chiều + Cộng dồn động:** Thanh Filter & Sort dùng chung cho cả **Timeline View** và **Table View**; khi có bất kỳ điều kiện lọc nào (CLB, giải đấu, ngưỡng bàn thắng/kiến tạo, mùa có danh hiệu), thanh **Live Filtered Summary** hiển thị ngay tổng trận / bàn / kiến tạo / hiệu suất ứng với phạm vi đang lọc.
