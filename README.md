# Cờ Vua Cổ Điển (Chess Web)

Ứng dụng web chơi cờ vua thuần túy được xây dựng hoàn toàn bằng **HTML5, CSS3 và JavaScript thuần (ES6+)** — không sử dụng thư viện ngoài, không CDN và không cần công cụ build. Mở trực tiếp file `index.html` trên trình duyệt (kể cả khi offline) là có thể chơi ngay với đầy đủ luật cờ vua chuẩn FIDE, chế độ **2 người chơi** và **đấu với máy 3 cấp độ**.

![Ảnh minh họa Cờ Vua Cổ Điển](assets/thumbnail.png)

---

## Mục tiêu dự án

Xây dựng một ứng dụng cờ vua nhẹ (~79 KB toàn bộ mã nguồn chạy), giao diện cổ điển tối giản, phản hồi mượt trên cả máy tính và điện thoại, đồng thời tự cài đặt hoàn chỉnh lõi luật cờ vua chuẩn FIDE và thuật toán AI Minimax + Alpha-Beta bằng JavaScript thuần có kiểm thử tự động đi kèm.

---

## Ảnh minh họa giao diện

| Giao diện Desktop (1280×800) | Giao diện Mobile (390×844) |
| :---: | :---: |
| ![Desktop](assets/screenshot-desktop.png) | ![Mobile](assets/screenshot-mobile.png) |

---

## Các chức năng chính

- **Đầy đủ luật cờ vua chuẩn FIDE**:
  - Kiểm tra di chuyển hợp lệ, cản đường và giằng quân (pin) cho cả 6 loại quân.
  - Xử lý trọn vẹn nước đi đặc biệt: **Nhập thành** (gần & xa, kiểm tra ô bị chiếu và hủy quyền nếu Xe bị ăn ở góc), **Bắt tốt qua đường** (bao gồm trường hợp giằng ngang lộ Vua), **Phong cấp Tốt** (hộp thoại chọn Hậu / Xe / Tượng / Mã).
  - Nhận diện chính xác **Chiếu**, **Chiếu hết** và đủ **4 điều kiện hòa cờ**: Hòa Pat (Stalemate), Không đủ lực lượng chiếu hết, Lặp lại thế cờ 3 lần (tính theo trạng thái en passant hiệu lực) và Luật 50 nước đi.
- **2 chế độ chơi**:
  - **2 người chơi** trên cùng thiết bị.
  - **Đấu với máy (AI)** 3 cấp độ: **Dễ**, **Trung bình** (Minimax + Alpha-Beta độ sâu 2 + bảng điểm vị trí), **Khó** (Minimax + Alpha-Beta độ sâu 3 + sắp xếp nước đi MVV-LVA + Quiescence Search).
- **Trải nghiệm bàn cờ tối giản, trực quan**:
  - Bộ quân cờ **SVG chuẩn Staunton** nhúng sẵn offline, sắc nét trên mọi độ phân giải.
  - Hỗ trợ song song **nhấn-chọn (click-to-move)** và **kéo-thả (drag-and-drop)** qua Pointer Events (chuột + cảm ứng).
  - Gợi ý ô đi hợp lệ, highlight nước vừa đi, cảnh báo Vua bị chiếu, dải hiển thị quân đã bị ăn kèm chênh lệch điểm lực lượng, nút **Đi lại (Undo)** thông minh theo chế độ và nút **Ván mới**.

---

## Công nghệ sử dụng

- **HTML5**: Cấu trúc ngữ nghĩa, hỗ trợ bàn phím và thuộc tính ARIA (`role="grid"`, `aria-live`, `aria-label`).
- **CSS3**: CSS Grid 8×8, Flexbox, CSS Custom Properties, Responsive Design thích ứng cả desktop và mobile không tràn khung.
- **JavaScript thuần (ES6+)**: Tách lớp 4 module độc lập chạy trực tiếp trên `file://` mà không lỗi CORS.
- **Inline SVG**: Bộ 12 quân cờ chuẩn Staunton vẽ bằng vector SVG nhúng cục bộ.
- **Pointer Events API**: Thống nhất thao tác click và kéo-thả cho chuột lẫn cảm ứng (`touch-action: none`).
- **Node.js `node:assert/strict`** *(chỉ dùng khi kiểm thử)*: Bộ kiểm thử tự động không cần cài đặt thêm thư viện.

---

## Cấu trúc thư mục

```text
CHESS-WEB/
├── index.html                  # Giao diện chính của ứng dụng
├── css/
│   └── style.css               # Phong cách gỗ cổ điển hiện đại & responsive
├── js/
│   ├── pieces.js               # Bộ vector SVG quân cờ chuẩn Staunton nhúng sẵn
│   ├── engine.js               # Lõi luật cờ vua FIDE (thuần logic, không chạm DOM)
│   ├── ai.js                   # Bộ máy AI 3 cấp độ (Minimax + Alpha-Beta + Quiescence)
│   └── app.js                  # Điều khiển giao diện DOM, click & kéo-thả
├── tests/
│   └── engine.test.js          # 23 bài kiểm thử tự động (luật FIDE, Perft, Undo, AI)
├── assets/
│   ├── thumbnail.png           # Ảnh đại diện cho thẻ dự án (portfolio card)
│   ├── screenshot-desktop.png  # Ảnh chụp màn hình Desktop
│   └── screenshot-mobile.png   # Ảnh chụp màn hình Mobile
├── README.md                   # Tài liệu giới thiệu dự án
├── PORTFOLIO_NOTE.md           # Ghi chú đầy đủ tiêu chí để AI ghép vào web tổng
└── project-meta.json           # Dữ liệu JSON có cấu trúc sẵn cho web tổng
```

---

## Hướng dẫn chạy & kiểm thử

### 1. Chạy trực tiếp trên trình duyệt (không cần cài đặt)
1. Tải hoặc clone thư mục dự án về máy.
2. Nhấp đúp mở file `index.html` bằng bất kỳ trình duyệt hiện đại nào (Chrome, Edge, Firefox, Safari) — ứng dụng chạy hoàn toàn offline ngay lập tức.

### 2. Chạy bộ kiểm thử tự động (tùy chọn, yêu cầu Node.js)
```bash
node tests/engine.test.js
```
Kết quả kỳ vọng: **23 passed, 0 failed** (bao gồm kiểm chứng toán học `Perft(1)=20`, `Perft(2)=400`, `Perft(3)=8902` từ thế khởi đầu và `Perft(2)=2039` trên thế cờ Kiwipete, đầy đủ nước đi đặc biệt, 4 luật hòa FIDE, hoàn tác và kiểm thử AI 3 cấp độ).

---

## Vai trò và phần công việc cá nhân

- **Tác giả**: `[TÊN_CỦA_BẠN]`
- **Vai trò**: Nhà phát triển cá nhân độc lập (Solo Frontend Developer — 100% dự án).
- **Công việc đã thực hiện**:
  - Thiết kế bố cục tối giản, phong cách gỗ cổ điển và bộ quân cờ vector SVG chuẩn Staunton.
  - Tự xây dựng toàn bộ engine luật cờ vua chuẩn FIDE tách biệt hoàn toàn khỏi DOM.
  - Tự lập trình AI 3 cấp độ ứng dụng Minimax, cắt tỉa Alpha-Beta, bảng điểm vị trí (PST), MVV-LVA và Quiescence Search.
  - Cài đặt tương tác nhấn-chọn + kéo-thả mượt mà bằng Pointer Events API và xử lý bất đồng bộ cho lượt máy.
  - Viết bộ 23 bài kiểm thử tự động bằng Node.js, kiểm thử trực tiếp trên trình duyệt và hoàn thiện bộ tài liệu tích hợp portfolio.

---

## Liên kết mã nguồn & bản demo

> **Lưu ý trước khi đăng**: Hãy thay thế các placeholder dưới đây bằng thông tin thật của bạn để đảm bảo dự án có ít nhất một liên kết hoạt động được.

- **Mã nguồn (GitHub)**: `https://github.com/<github-username>/chess-web` *(placeholder — cần cập nhật)*
- **Bản demo trực tuyến**: `https://<github-username>.github.io/chess-web/` *(placeholder — cần cập nhật)*

### Checklist chỗ cần thay trước khi công bố
- [ ] Thay `[TÊN_CỦA_BẠN]` trong `README.md`, `PORTFOLIO_NOTE.md` và `project-meta.json`.
- [ ] Thay `<github-username>` thành tên tài khoản GitHub thật (hoặc thay URL demo Netlify/Vercel nếu deploy nền tảng khác).
- [ ] Đẩy mã nguồn lên GitHub và bật GitHub Pages hoặc deploy lên Netlify để xác minh liên kết truy cập được.

### Hướng dẫn 3 bước deploy nhanh để có bản demo trực tuyến

**Cách 1 — GitHub Pages (miễn phí, 1 phút):**
1. Tạo repository mới tên `chess-web` trên GitHub và đẩy mã nguồn từ thư mục này:
   ```bash
   git remote add origin https://github.com/<github-username>/chess-web.git
   git push -u origin main
   ```
2. Vào **Settings → Pages** của repository trên GitHub.
3. Tại mục **Build and deployment**, chọn **Deploy from a branch** → nhánh `main`, thư mục `/ (root)` → bấm **Save**. Sau ~1 phút, bản demo sẽ hoạt động tại `https://<github-username>.github.io/chess-web/`.

**Cách 2 — Netlify Drop (nhanh nhất, không cần cấu hình):**
1. Truy cập [app.netlify.com/drop](https://app.netlify.com/drop).
2. Kéo thả toàn bộ thư mục `CHESS-WEB` vào khung tải lên.
3. Nhận ngay đường dẫn demo HTTPS hoạt động trực tiếp và dán vào `README.md`, `PORTFOLIO_NOTE.md`, `project-meta.json`.

---

## Tích hợp vào Web Tổng (Portfolio)

Dự án đi kèm sẵn 2 file chuẩn hóa dành riêng cho việc đưa vào website portfolio tổng hợp:
- [`PORTFOLIO_NOTE.md`](PORTFOLIO_NOTE.md): Nội dung đầy đủ theo đúng cấu trúc thẻ dự án (6 mục) và trang/modal Xem chi tiết (5 mục), kèm hướng dẫn cho AI khi ghép dự án vào web tổng.
- [`project-meta.json`](project-meta.json): Phiên bản dữ liệu JSON có cấu trúc tương ứng 1-1 để dễ dàng import vào mã nguồn web tổng.
