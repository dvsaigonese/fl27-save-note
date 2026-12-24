# Career Vault — Trung tâm Lưu trữ Sự nghiệp Bóng đá

Ứng dụng web cá nhân lưu trữ toàn bộ lịch sử sự nghiệp đa tựa game bóng đá (**FL27**, **FL28**, **PES 2017**, **EA FC**, **FM**...), chạy mượt trên máy cá nhân và deploy tĩnh lên **GitHub Pages**.

- **Link GitHub Pages:** https://dvsaigonese.github.io/fl27-save-note/

## Kiến trúc tách biệt Logic/Data và UI

Thiết kế tách lớp rõ ràng để có thể thay đổi toàn bộ giao diện (theo ảnh ref từ Pinterest hoặc theme mới) mà không làm ảnh hưởng cấu trúc dữ liệu hay tính năng:

```text
├── .github/workflows/deploy.yml   # Tự động build & deploy GitHub Pages khi push lên main
├── DESIGN_SYSTEM.md               # Quy chuẩn màu Light/Dark, typography & lưới Swiss Editorial
├── public/
│   ├── assets/trophies/           # Logo chính thức PNG của các giải đấu & danh hiệu bóng đá
│   └── data/careers.json          # File backup/seed tĩnh nạp tự động khi mở trên trình duyệt mới
├── src/
│   ├── data/trophyCatalog.ts      # Ánh xạ danh hiệu ↔ logo cục bộ (tương thích BASE_URL GitHub Pages)
│   ├── types/                     # Toàn bộ TypeScript interfaces (không phụ thuộc UI)
│   ├── store/                     # Zustand store, CRUD, bộ lọc/sắp xếp, tính thống kê, import/export
│   ├── styles/                    # CSS variables / design tokens (tokens.css) Light & Dark mode
│   └── components/                # UI thuần hiển thị chia theo module (layout, bal, manager, custom, trophies, notes, sync)
```

## Tính năng chính

- **Multi-Save Hub:** Tạo mới, chuyển nhanh, chỉnh sửa, nhân bản, lưu trữ (Archive), lọc theo phiên bản game (`FL27`, `FL28`, `PES 2017`, `EA FC`, `FM` hoặc tag tùy chỉnh) và trạng thái (`Đang chơi`, `Tạm dừng`, `Hoàn thành`).
- **Giao diện thích ứng theo Mode:**
  - **BAL (Cầu thủ):** Hồ sơ cầu thủ (ảnh URL/nén base64), bảng thống kê mùa mở rộng từng giải đấu (League, Cup, Châu lục, ĐTQG), tự tính tổng sự nghiệp & `G+A/trận`, biểu đồ OVR & G/A, lịch sử chuyển nhượng & timeline cột mốc.
  - **Master League / Manager (HLV):** Hồ sơ HLV, sơ đồ chiến thuật, thành tích W/D/L, hiệu số, kết quả cúp, bản hợp đồng tiêu biểu, POTS, biểu đồ tỷ lệ thắng & hiệu số.
  - **Custom Mode:** Chế độ linh hoạt cho thử thách RTG, ĐTQG hoặc hành trình tự do.
- **Phòng Truyền Thống (Trophy Cabinet):** Chia khu Tập thể & Cá nhân, tự động gom nhóm cúp trùng tên (`x1`, `x2`, `x3`...) kèm danh sách mùa & CLB vô địch; có bộ danh hiệu phổ biến sẵn và hỗ trợ tạo cúp tùy chỉnh kèm ảnh PNG/URL.
- **Ghi chú Markdown & Kho Game:** Gồm 2 tầng — Ghi chú riêng từng Save (nhật ký, checklist cuối mùa) và Ghi chú theo Phiên bản Game (Sider mods, patch, phím tắt, kế hoạch nâng cấp FL27 → FL28).
- **Đồng bộ an toàn:** Tự lưu `localStorage`, Export/Import JSON (toàn bộ workspace hoặc từng save, hỗ trợ Gộp hoặc Ghi đè), nạp khởi tạo từ `public/data/careers.json`.

## Chạy trên máy cá nhân

```bash
npm install
npm run dev
```

Build bản production:

```bash
npm run build
```

## Kích hoạt GitHub Pages (1 bước)

Workflow `.github/workflows/deploy.yml` đã được cấu hình sẵn với `base: '/fl27-save-note/'`. Nếu repo chưa bật GitHub Pages, chỉ cần thực hiện:

1. Vào repo trên GitHub → **Settings** → **Pages** → mục **Build and deployment** → chọn **Source: GitHub Actions**.
2. Mỗi lần `git push` lên nhánh `main`, site sẽ tự động build và cập nhật tại `https://dvsaigonese.github.io/fl27-save-note/`.
