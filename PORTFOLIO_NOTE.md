# Ghi chú Tích hợp Dự án vào Web Tổng — Cờ Vua Cổ Điển (Chess Web)

> ## Hướng dẫn dành cho AI khi thêm dự án này vào "web tổng" (Portfolio)
>
> Khi bạn (AI) được yêu cầu bổ sung dự án **Cờ Vua Cổ Điển (Chess Web)** vào website portfolio tổng hợp, hãy làm theo đúng các bước sau:
> 1. **Đọc dữ liệu chuẩn**: Lấy nội dung tiếng Việt trực tiếp từ hai phần dưới đây (hoặc đọc bản có cấu trúc tại [`project-meta.json`](project-meta.json) để ánh xạ trực tiếp sang HTML / JS Object / JSON / React / Markdown của web tổng).
> 2. **Sao chép ảnh minh họa**:
>    - Dùng `assets/thumbnail.png` làm **ảnh đại diện (thumbnail)** cho thẻ dự án (Project Card).
>    - Dùng `assets/screenshot-desktop.png` và `assets/screenshot-mobile.png` nếu phần "Xem chi tiết" của web tổng có khu vực gallery ảnh giao diện.
>    - Cập nhật đường dẫn ảnh tương ứng với cấu trúc thư mục `assets/` hoặc `images/` của web tổng.
> 3. **Sử dụng liên kết mã nguồn chính thức**:
>    - **Liên kết mã nguồn GitHub (đã xác thực, sử dụng được ngay)**: `https://github.com/XDTrSyTai/CHESS-SYTAI` (Git URL: `https://github.com/XDTrSyTai/CHESS-SYTAI.git`).
>    - AI hãy **gắn trực tiếp liên kết GitHub này** vào thẻ dự án và trang/modal chi tiết trên web tổng (đáp ứng yêu cầu mỗi dự án có ít nhất một liên kết sử dụng được).
>    - Liên kết demo trực tuyến (`https://xdtrsytai.github.io/CHESS-SYTAI/`) hiện là **tùy chọn chưa bật mặc định** — chỉ hiển thị nút Demo nếu chủ dự án xác nhận đã bật GitHub Pages hoặc cung cấp link Netlify/Vercel.
>    - Tác giả mặc định ghi `XDTrSyTai` (AI có thể thay bằng họ tên hiển thị chung của web tổng nếu web tổng đã có thông tin cá nhân của chủ dự án).
> 4. **Ánh xạ nút "Xem chi tiết"**: Gắn nút có nhãn **`Xem chi tiết`** trên thẻ dự án để mở modal hoặc trang chi tiết chứa đầy đủ **5 mục tại Phần 2** bên dưới.

---

## Phần 1 — Thông tin Thẻ Dự Án (Project Card)

### 1. Tên và ảnh minh họa
- **Tên dự án**: Cờ Vua Cổ Điển (Chess Web)
- **Ảnh minh họa chính (Thumbnail)**: `assets/thumbnail.png`
- **Ảnh minh họa bổ sung**:
  - Desktop (1280×800): `assets/screenshot-desktop.png`
  - Mobile (390×844): `assets/screenshot-mobile.png`
- **Mô tả thuộc tính `alt` gợi ý**: `Giao diện ứng dụng web Cờ Vua Cổ Điển chơi trực tiếp bằng HTML, CSS và JavaScript thuần`

### 2. Mô tả ngắn về mục tiêu
Xây dựng ứng dụng web chơi cờ vua tối giản bằng 100% HTML5, CSS3 và JavaScript thuần (không thư viện ngoài, chạy trực tiếp offline), hiện thực hóa trọn vẹn bộ luật cờ vua chuẩn FIDE cùng chế độ 2 người chơi và đấu với máy 3 cấp độ.

### 3. Công nghệ sử dụng
- **HTML5** (ngữ nghĩa, ARIA accessibility)
- **CSS3** (CSS Grid 8×8, Flexbox, Custom Properties, Responsive Design)
- **JavaScript thuần (ES6+)** (kiến trúc 4 module tách lớp Logic/UI, không thư viện ngoài)
- **Inline SVG** (bộ 12 quân cờ vector chuẩn Staunton nhúng cục bộ)
- **Pointer Events API** (nhấn-chọn và kéo-thả thống nhất trên chuột & cảm ứng)
- **Node.js `assert`** *(phục vụ kiểm thử tự động bộ luật cờ và AI)*

### 4. Vai trò và phần công việc cá nhân đã thực hiện
- **Tác giả**: `XDTrSyTai` *(hoặc dùng họ tên hiển thị của chủ sở hữu web tổng)*
- **Vai trò**: Nhà phát triển cá nhân độc lập (Solo Frontend Developer — thực hiện 100% dự án).
- **Tóm tắt phần việc cá nhân**: Tự thiết kế giao diện tối giản responsive, tự xây dựng engine luật cờ vua chuẩn FIDE bằng JS thuần, tự lập trình AI 3 cấp độ (Minimax + Alpha-Beta + Quiescence), cài đặt tương tác nhấn-chọn & kéo-thả, viết 23 bài kiểm thử tự động và kiểm chứng trực tiếp trên trình duyệt.

### 5. Liên kết mã nguồn hoặc bản demo
> Đã đáp ứng yêu cầu **mỗi dự án có ít nhất một liên kết sử dụng được** bằng kho mã nguồn GitHub chính thức bên dưới. AI có thể dùng trực tiếp liên kết này khi thêm vào web dự án cá nhân.

- **Mã nguồn (GitHub — sử dụng ngay)**: `https://github.com/XDTrSyTai/CHESS-SYTAI`
- **Git Repository URL**: `https://github.com/XDTrSyTai/CHESS-SYTAI.git`
- **Bản demo trực tuyến (tùy chọn)**: Chưa bật mặc định — nếu chủ dự án bật GitHub Pages từ nhánh `main` (xem `README.md`), đường dẫn sẽ là `https://xdtrsytai.github.io/CHESS-SYTAI/`.

### 6. Nút Xem chi tiết
- **Nhãn nút**: `Xem chi tiết`
- **Hành vi gợi ý trên web tổng**: Mở hộp thoại (modal) hoặc điều hướng sang trang chi tiết hiển thị đầy đủ 5 mục thuộc **Phần 2** bên dưới, kèm ảnh minh họa desktop/mobile và nút truy cập mã nguồn / bản demo.

---

## Phần 2 — Nội dung Chi tiết Dự án (hiển thị khi bấm "Xem chi tiết")

### 1. Bài toán cần giải quyết
Nhiều ứng dụng cờ vua trên web phụ thuộc vào thư viện xử lý luật có sẵn (`chess.js`) hoặc framework nặng khiến người học khó nắm trọn luồng xử lý trạng thái trò chơi, trong khi các bản tự viết đơn giản thường bỏ sót nhiều luật biên quan trọng của cờ vua chuẩn FIDE (như nhập thành qua ô bị chiếu, bắt tốt qua đường gây giằng ngang lộ Vua, hay các luật hòa).

Bài toán đặt ra là xây dựng một trang web cờ vua hoàn chỉnh chỉ bằng **HTML, CSS, JavaScript thuần** (mở trực tiếp file `index.html` là chơi được ngay kể cả offline), có giao diện tối giản dễ dùng trên cả máy tính lẫn điện thoại, đảm bảo chính xác tuyệt đối bộ luật cờ vua chuẩn FIDE và tích hợp được đối thủ máy (AI) nhiều cấp độ phản hồi nhanh mà không làm đơ trình duyệt.

### 2. Các chức năng chính
- **Bộ luật cờ vua chuẩn FIDE đầy đủ**:
  - Sinh và lọc nước đi hợp lệ cho cả 6 loại quân, tự động ngăn mọi nước đi khiến Vua phe mình bị chiếu (bao gồm các tình huống giằng quân).
  - Đầy đủ nước đi đặc biệt: **Nhập thành gần và xa** (kiểm tra trạng thái Vua/Xe, ô trống, ô bị khống chế và mất quyền nhập thành khi Xe ở góc bị ăn), **Bắt tốt qua đường (En Passant)**, và **Phong cấp Tốt** với hộp thoại chọn 1 trong 4 quân (Hậu, Xe, Tượng, Mã).
  - Tự động phát hiện **Chiếu**, **Chiếu hết** và đủ **4 điều kiện hòa cờ FIDE**: Hòa Pat (Stalemate), Không đủ lực lượng chiếu hết (K-K, K+M vs K, K+T vs K, K+T vs K+T cùng màu ô), Lặp lại thế cờ 3 lần, và Luật 50 nước đi.
- **2 chế độ chơi linh hoạt**:
  - **2 người chơi** trực tiếp trên cùng một máy.
  - **Đấu với máy (AI 3 cấp độ)**: **Dễ** (phù hợp người mới), **Trung bình** (Minimax + Alpha-Beta độ sâu 2 + bảng điểm vị trí), và **Khó** (Minimax + Alpha-Beta độ sâu 3 + sắp xếp nước đi MVV-LVA + Quiescence Search).
- **Trải nghiệm bàn cờ tối giản, rõ ràng**:
  - Bộ quân cờ **SVG chuẩn Staunton** sắc nét, tương phản tốt trên cả ô sáng và ô tối.
  - Hỗ trợ cả **nhấn-chọn (click-to-move)** và **kéo-thả (drag-and-drop)** hoạt động mượt trên chuột lẫn màn hình cảm ứng.
  - Hiển thị trực quan ô đang chọn, nước vừa đi, chấm/vòng gợi ý nước đi hợp lệ, cảnh báo đỏ khi Vua bị chiếu, dải quân đã ăn kèm ưu thế điểm (`+N`), nút **Đi lại (Undo)** và **Ván mới**.

### 3. Đóng góp cá nhân
Dự án được thực hiện độc lập 100% từ khâu phân tích yêu cầu đến triển khai và kiểm thử:
- **Thiết kế kiến trúc & giao diện (`index.html`, `css/style.css`, `js/pieces.js`)**: Xây dựng bố cục một cột tối giản phong cách gỗ cổ điển, căn chỉnh vừa khít một khung hình trên cả desktop và mobile, và nhúng bộ 12 quân cờ SVG Staunton hoạt động hoàn toàn offline.
- **Xây dựng lõi luật cờ vua (`js/engine.js`)**: Thiết kế lớp `ChessGame` thuần logic (tách hoàn toàn khỏi DOM) hỗ trợ nạp thế cờ FEN, sinh/lọc nước đi hợp lệ, quản lý đầy đủ nước đi đặc biệt, 4 luật hòa FIDE, và cơ chế hoàn tác `undo()` theo ngăn xếp snapshot khôi phục chính xác mọi cờ trạng thái trong thời gian O(1).
- **Xây dựng bộ máy AI (`js/ai.js`)**: Cài đặt hàm đánh giá bàn cờ theo giá trị quân và Piece-Square Tables (có phân biệt vị trí Vua trung cuộc và tàn cuộc), thuật toán Minimax cắt tỉa Alpha-Beta, sắp xếp nước đi MVV-LVA và Quiescence Search.
- **Xây dựng lớp điều khiển tương tác (`js/app.js`)**: Kết nối DOM với engine và AI, hợp nhất click-to-move và drag-and-drop bằng Pointer Events, xử lý modal phong cấp, hoàn tác thông minh (1 nửa nước ở PvP, 2 nửa nước khi đấu máy) và cơ chế hủy lượt AI an toàn.
- **Kiểm thử & đóng gói (`tests/engine.test.js`, `README.md`, `PORTFOLIO_NOTE.md`, `project-meta.json`)**: Viết 23 bài kiểm thử tự động bao gồm kiểm chứng toán học Perft, kiểm thử thực tế trên trình duyệt Chromium và chụp ảnh minh họa desktop/mobile.

### 4. Khó khăn và cách xử lý
1. **Chạy offline trực tiếp từ `index.html` (`file://`) nhưng vẫn tách module sạch và viết được unit test**
   - *Khó khăn*: Dùng ES Modules (`<script type="module">`) hoặc `fetch()` tải file SVG ngoài sẽ bị trình duyệt chặn CORS khi mở trực tiếp bằng giao thức `file://`.
   - *Cách xử lý*: Tách 4 file JS thuần (`pieces.js`, `engine.js`, `ai.js`, `app.js`) tải tuần tự qua `<script defer>`, nhúng trực tiếp SVG quân cờ trong `js/pieces.js`, đồng thời xuất song song `globalThis.*` (cho trình duyệt) và `module.exports` (cho Node.js) giúp chạy offline không lỗi và vẫn test trực tiếp trên mã nguồn thật.
2. **Các trường hợp biên tinh vi trong luật cờ vua chuẩn FIDE**
   - *Khó khăn*: Một số tình huống biên rất dễ sai như bắt tốt qua đường làm lộ Vua bị chiếu ngang từ Xe/Hậu trên cùng hàng 5/4, Xe ở góc bị đối phương ăn mất trước khi di chuyển nhưng không hủy quyền nhập thành, hay đếm lặp thế cờ 3 lần bị lệch khi một thế cờ có ô en passant nhưng đối phương không thể thực sự ăn được.
   - *Cách xử lý*: Lọc tính hợp lệ bằng mô phỏng nước đi tạm trên bàn cờ trước khi xác nhận Vua an toàn, cập nhật quyền nhập thành dựa trên cả tọa độ ô đi lẫn ô đến, mã hóa khóa thế cờ chỉ đưa vào ô en passant *thực thi được*, và kiểm chứng toàn bộ engine bằng phép đếm chuẩn `Perft(3) = 8.902` và thế cờ `Kiwipete Perft(2) = 2.039`.
3. **Độ chính xác và độ mượt của AI Minimax + Alpha-Beta trên luồng chính trình duyệt**
   - *Khó khăn*: Thứ nhất, khi kết hợp cắt tỉa Alpha-Beta với nhiễu ngẫu nhiên ở nút gốc để tránh AI đánh rập khuôn, một lỗi fail-hard cutoff ban đầu đã khiến nhánh kém có thể ghi đè nước ăn Hậu miễn phí (được phát hiện ngay nhờ bài kiểm thử TDD). Thứ hai, chạy AI đồng bộ ngay trong sự kiện click sẽ làm nước đi của người chơi bị khựng chưa kịp vẽ, còn chạy bất đồng bộ có nguy cơ xung đột nếu người dùng bấm Đi lại hoặc Ván mới lúc máy đang nghĩ.
   - *Cách xử lý*: Chuyển Quiescence Search sang fail-soft và nới cửa sổ tìm kiếm nút gốc `±jitter` chính xác theo cận toán học để không bao giờ để nhánh bị cắt tỉa thắng nước tối ưu; đồng thời lập lịch AI trong `setTimeout` kèm biến đếm phiên `aiRequestId` và `clearTimeout` giúp hủy sạch mọi lượt máy cũ khi người chơi hoàn tác hoặc đổi chế độ.
4. **Thống nhất nhấn-chọn và kéo-thả mượt trên cả chuột lẫn màn hình cảm ứng**
   - *Khó khăn*: Kéo quân trên điện thoại dễ kích hoạt cuộn trang; kéo thả ra ngoài bàn cờ hoặc bị ngắt cử chỉ có thể để lại quân ma (`.drag-ghost`) trên màn hình.
   - *Cách xử lý*: Áp dụng Pointer Events API kết hợp `touch-action: none` trên bàn cờ, đặt ngưỡng 6px phân biệt rõ giữa nhấn chọn và kéo quân, đồng thời gom toàn bộ logic dọn DOM vào hàm `finishDrag()` kích hoạt nhất quán trên `pointerup`, `pointercancel` và `window.blur`.

### 5. Kết quả hoặc bài học rút ra
- **Kết quả đạt được**:
  - Hoàn thiện ứng dụng web cờ vua độc lập gọn nhẹ (~79 KB tổng dung lượng chạy cho toàn bộ HTML/CSS/JS/SVG), **0 thư viện ngoài**, **0 lỗi console** khi mở trực tiếp qua `file://`.
  - Đạt **23/23 bài kiểm thử tự động** (`node tests/engine.test.js`), khớp chính xác toán học `Perft(1) = 20`, `Perft(2) = 400`, `Perft(3) = 8.902` và `Kiwipete Perft(2) = 2.039`, cùng AI mức Khó hoàn tất tìm kiếm thế cờ trung cuộc dưới 2 giây.
  - Kiểm thử giao diện thực tế trên Chromium ở cả hai kích thước **Desktop (1280×800)** và **Mobile (390×844)**: hiển thị vừa trọn một màn hình, không tràn ngang, thao tác nhấn-chọn, kéo-thả, phong cấp, đấu máy và hoàn tác hoạt động trơn tru.
- **Bài học rút ra**:
  - Tách biệt hoàn toàn lớp nghiệp vụ thuần (`engine.js`, `ai.js`) khỏi lớp hiển thị (`app.js`) giúp viết kiểm thử tự động dễ dàng và tái sử dụng mã nguồn sạch sẽ.
  - Kiểm thử tự động (TDD & Perft) là công cụ không thể thiếu với các bài toán thuật toán có không gian trạng thái lớn — đã giúp phát hiện và xử lý triệt để lỗi cắt tỉa Alpha-Beta tinh vi mà kiểm thử thủ công khó thấy.
  - Chủ động tiết chế tính năng phụ để giữ giao diện tối giản giúp người chơi tập trung hoàn toàn vào bàn cờ và nâng cao chất lượng hoàn thiện của từng chi tiết cốt lõi.
