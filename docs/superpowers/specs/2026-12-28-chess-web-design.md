# Tài liệu Thiết kế — Cờ Vua Cổ Điển (Chess Web)

- **Ngày tạo**: 2026-12-28
- **Thư mục dự án**: `c:\Users\Lenovo\Desktop\CHESS-WEB`
- **Tác giả**: `[TÊN_CỦA_BẠN]` (Dự án cá nhân làm độc lập 100%)
- **Trạng thái**: Chờ duyệt thiết kế trước khi lập kế hoạch triển khai

---

## 1. Mục đích và Lý do (Intent & Why)

Xây dựng **Cờ Vua Cổ Điển (Chess Web)** — một ứng dụng web chơi cờ vua đơn giản, hoàn chỉnh và chạy hoàn toàn bằng HTML5, CSS3, JavaScript thuần (không thư viện ngoài, không build tool). Dự án phục vụ hai mục tiêu song song:

1. **Sản phẩm thực tế chạy ngay**: Mở trực tiếp file `index.html` trên trình duyệt (kể cả offline qua giao thức `file://`) hoặc triển khai tĩnh lên GitHub Pages / Netlify là có thể chơi cờ vua chuẩn luật FIDE với bạn bè hoặc đấu với máy ngay lập tức.
2. **Tài liệu chuẩn hóa sẵn sàng tích hợp vào "web tổng" (Portfolio)**: Trang web bản thân là ứng dụng chơi cờ thuần túy; toàn bộ nội dung giới thiệu dự án và chi tiết dự án (đúng đủ từng mục tiêu chí portfolio) cùng ảnh minh họa thật được đóng gói chuẩn trong `README.md`, `PORTFOLIO_NOTE.md`, `project-meta.json` và thư mục `assets/` để AI hoặc lập trình viên dễ dàng đọc và bổ sung vào web tổng mà không phải đoán mò.

---

## 2. Mục tiêu, Phi mục tiêu và Phản mục tiêu

### Mục tiêu (Goals)
- **Luật cờ vua chuẩn FIDE đầy đủ**:
  - Di chuyển hợp lệ cho đủ 6 loại quân (Tốt, Mã, Tượng, Xe, Hậu, Vua) và lọc bỏ mọi nước đi khiến Vua phe mình rơi vào trạng thái bị chiếu.
  - Nước đi đặc biệt: Nhập thành gần & xa (kiểm tra Vua/Xe chưa đi, ô giữa trống, Vua không đang bị chiếu, không đi qua hoặc dừng trên ô bị khống chế; đồng thời hủy quyền nhập thành nếu Xe bị ăn ngay tại ô xuất phát), bắt tốt qua đường (en passant, kể cả trường hợp hiếm bị giằng ngang lộ Vua), phong cấp Tốt (modal chọn Hậu / Xe / Tượng / Mã).
  - Trạng thái kết thúc chuẩn: Chiếu hết (checkmate), Hòa Pat (stalemate), Không đủ lực lượng chiếu hết (K vs K, K+B vs K, K+N vs K, K+B vs K+B cùng màu ô), Lặp lại thế cờ 3 lần (threefold repetition), và Luật 50 nước đi (100 nửa nước không đi Tốt hoặc ăn quân).
- **2 chế độ chơi**:
  - **2 người trên cùng máy (PvP)**.
  - **Đấu với máy (AI 3 mức độ: Dễ, Trung bình, Khó)**.
- **Trải nghiệm bàn cờ sắc nét, tối giản**:
  - Quân cờ vector SVG chuẩn Staunton nhúng sẵn offline.
  - Hỗ trợ song song cả **nhấn-chọn (click-to-move)** lẫn **kéo-thả (drag-and-drop)** hoạt động mượt trên chuột máy tính và màn hình cảm ứng.
  - Giao diện Tiếng Việt, phong cách Cổ điển hiện đại (tông gỗ ấm cổ điển, nền kem sáng dịu mắt), responsive trên desktop và mobile.
  - Cụm điều khiển tối giản vừa đủ dùng: thanh trạng thái lượt đi/chiếu/kết quả, chọn chế độ chơi (2 người / Máy: Dễ - Trung bình - Khó), nút **Đi lại (Undo)**, nút **Ván mới**, highlight ô đi hợp lệ / nước vừa đi / cảnh báo chiếu, và dải nhỏ gọn hiển thị quân đã bị ăn kèm chênh lệch điểm quân.
- **Kiểm chứng & Đóng gói Portfolio đầy đủ**:
  - Bộ test tự động bằng Node.js lưu tại `tests/engine.test.js` (không cần thư viện ngoài, dùng `assert` sẵn có của Node.js) kiểm thử toàn bộ luật cờ vua, hoàn tác và tính hợp lệ của AI.
  - Kiểm thử trực tiếp trên trình duyệt thật (click, drag-and-drop, responsive) và chụp ảnh minh họa thật (`assets/thumbnail.png`, `assets/screenshot-desktop.png`, `assets/screenshot-mobile.png`).
  - Khởi tạo git repo cục bộ trong `CHESS-WEB`.
  - Tạo đầy đủ `README.md`, `PORTFOLIO_NOTE.md` và `project-meta.json` đáp ứng 100% các mục rubric của web tổng.

### Phi mục tiêu (Non-Goals — chủ động lược bỏ để giữ tối giản tối đa)
- Không chèn thẻ dự án hay modal "Xem chi tiết dự án" vào giao diện web chơi cờ vua.
- Không làm đồng hồ bấm giờ cờ vua.
- Không làm âm thanh (Web Audio / mp3).
- Không làm bộ chuyển đổi theme / dark mode.
- Không lưu ván cờ bằng `localStorage`.
- Không làm bảng lịch sử nước đi (SAN), nút Gợi ý, nút Xoay bàn cờ, hay nút Đầu hàng / Cầu hòa.
- Không làm chơi mạng (online multiplayer) hay backend.

### Phản mục tiêu (Anti-Goals — tiêu chí thất bại cần tránh tuyệt đối)
- Mở trực tiếp `index.html` bằng `file://` bị lỗi CORS hoặc không hiển thị quân cờ (do dùng ES Module hoặc `fetch()` file cục bộ).
- Engine cho phép nước đi phạm luật (bỏ sót giằng quân, nhập thành qua ô bị chiếu, bắt tốt qua đường làm hở Vua, không cập nhật quyền nhập thành khi Xe bị ăn ở góc).
- AI làm treo giao diện trước khi nước đi của người chơi kịp vẽ lên màn hình, hoặc trả về nước đi bất hợp lệ / lỗi khi gặp phong cấp hoặc hết nước đi.
- Kéo-thả quân cờ trên mobile làm cuộn trang hoặc kẹt quân ma trên màn hình.
- Nội dung `PORTFOLIO_NOTE.md` / `project-meta.json` viết chung chung, thiếu mục rubric hoặc không khớp với mã nguồn thực tế.

---

## 3. Ràng buộc kỹ thuật (Constraints)

- **Công nghệ chạy sản phẩm**: 100% HTML5, CSS3, JavaScript thuần (ES6+), **0 thư viện ngoài**, **0 CDN** (font hệ thống đẹp + SVG inline).
- **Tính tương thích môi trường**: Chạy hoàn hảo cả khi mở trực tiếp `index.html` (`file://`) lẫn khi deploy tĩnh qua HTTP/HTTPS (GitHub Pages, Netlify, Vercel).
- **Công cụ kiểm thử**: Node.js sẵn có trên máy dùng để chạy `tests/engine.test.js` (không cài `npm install` hay `node_modules`).
- **Ngôn ngữ**: 100% Tiếng Việt (`<html lang="vi">`) cho giao diện, `README.md`, `PORTFOLIO_NOTE.md`, và dữ liệu hiển thị trong `project-meta.json`.

---

## 4. Các phương án kiến trúc đã xem xét (Approaches)

| Phương án | Mô tả | Đánh đổi | Quyết định |
|---|---|---|---|
| **1. Tách lớp 4 module JS thuần (UMD-lite / Global Namespace)** | Tách `pieces.js`, `engine.js`, `ai.js`, `app.js` tải tuần tự qua `<script defer>`. `engine.js` & `ai.js` xuất song song `window.*` (cho trình duyệt) và `module.exports` (cho Node.js test). | Nhiều hơn 1–2 file nhỏ so với gộp chung, cần đúng thứ tự `<script defer>`. Đổi lại: tách biệt sạch Logic và DOM, mở thẳng `file://` không lỗi CORS, chạy unit test Node.js trực tiếp trên code thật. | **Đã chọn** |
| **2. Gom 1 file JS duy nhất (`app.js`)** | Gộp toàn bộ luật cờ, AI, SVG và DOM vào một file ~1.100–1.400 dòng. | Ít file nhưng khó đọc, khó viết unit test tách rời logic, khó trình bày cấu trúc kỹ thuật trong portfolio. | Loại |
| **3. ES Modules (`<script type="module">`)** | Dùng `import`/`export` chuẩn ES6. | Trình duyệt chặn CORS khi mở trực tiếp qua `file://`, vi phạm ràng buộc chạy offline từ `index.html`. | Loại |

---

## 5. Thiết kế chi tiết

### 5.1. Cấu trúc thư mục dự án

```text
CHESS-WEB/
├── index.html                  # Giao diện chính (HTML5 ngữ nghĩa)
├── css/
│   └── style.css               # Phong cách Cổ điển hiện đại, responsive desktop/mobile
├── js/
│   ├── pieces.js               # Bộ vector SVG quân cờ chuẩn Staunton nhúng sẵn
│   ├── engine.js               # Lõi luật cờ vua FIDE (thuần logic, không chạm DOM)
│   ├── ai.js                   # AI 3 cấp độ: Dễ / Trung bình / Khó (thuần logic)
│   └── app.js                  # Lớp DOM, click-to-move, kéo-thả Pointer Events
├── tests/
│   └── engine.test.js          # Bộ kiểm thử tự động Node.js (dùng assert chuẩn)
├── assets/
│   ├── thumbnail.png           # Ảnh minh họa chính (card dự án trên web tổng)
│   ├── screenshot-desktop.png  # Ảnh chụp giao diện Desktop (1280x800)
│   └── screenshot-mobile.png   # Ảnh chụp giao diện Mobile (390x844)
├── docs/
│   └── superpowers/specs/
│       └── 2026-12-28-chess-web-design.md
├── README.md                   # Tài liệu tổng quan dự án + hướng dẫn chạy/deploy
├── PORTFOLIO_NOTE.md           # Ghi chú đầy đủ theo rubric để AI ghép vào web tổng
├── project-meta.json           # Dữ liệu JSON có cấu trúc khớp 1-1 với rubric web tổng
└── .gitignore
```

### 5.2. Lõi luật cờ vua (`js/engine.js`)

- **Export song song**: Gắn `ChessEngine` vào `globalThis.ChessEngine` (trình duyệt) và `module.exports = ChessEngine` (khi phát hiện môi trường CommonJS/Node.js).
- **Biểu diễn bàn cờ**: Mảng 2 chiều `8 × 8` (`board[row][col]`):
  - `row = 0` là hàng 8 (quân Đen), `row = 7` là hàng 1 (quân Trắng).
  - `col = 0` là cột `a`, `col = 7` là cột `h`.
  - Mỗi ô chứa `null` hoặc `{ color: 'w' | 'b', type: 'k' | 'q' | 'r' | 'b' | 'n' | 'p' }`.
- **Trạng thái ván cờ (`ChessGame` instance)**:
  - `board`: lưới 8×8.
  - `turn`: `'w'` hoặc `'b'`.
  - `castling`: `{ wK: true, wQ: true, bK: true, bQ: true }`.
  - `enPassant`: `{ row, col }` (ô đích mà Tốt đối phương vừa lướt qua khi đi 2 ô) hoặc `null`.
  - `halfMoveClock`: số nửa nước kể từ lần đi Tốt hoặc ăn quân gần nhất (hòa theo luật 50 nước khi `>= 100`).
  - `fullMoveNumber`: số nước đi đầy đủ (bắt đầu từ `1`, tăng khi Đen đi xong).
  - `positionCounts`: đối tượng đếm số lần xuất hiện của khóa thế cờ chuẩn hóa (vị trí quân + lượt đi + quyền nhập thành + *ô bắt tốt qua đường có thể thực hiện được*; hòa khi số lần `>= 3`).
  - `capturedByWhite`: mảng các loại quân Đen mà Trắng đã ăn (sắp xếp theo giá trị `q > r > b > n > p`).
  - `capturedByBlack`: mảng các loại quân Trắng mà Đen đã ăn (sắp xếp theo giá trị `q > r > b > n > p`).
  - `lastMove`: `{ from: { row, col }, to: { row, col } }` hoặc `null`.
  - `history`: ngăn xếp snapshot trạng thái trước mỗi nước đi giúp `undo()` khôi phục chính xác tuyệt đối mọi cờ (`castling`, `enPassant`, `halfMoveClock`, `positionCounts`, `capturedBy*`, `lastMove`, `status`, `winner`).
  - `status`: `'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw_insufficient' | 'draw_threefold' | 'draw_fifty_move'`.
  - `winner`: `'w' | 'b' | null`.
- **API công khai cốt lõi của `ChessGame`**:
  - `reset()`: khởi tạo lại bàn cờ tiêu chuẩn.
  - `loadFEN(fen)`: nạp thế cờ bất kỳ từ chuỗi FEN (phục vụ kiểm thử chính xác các tình huống khó trong `tests/engine.test.js`).
  - `getLegalMoves(row, col)`: trả về danh sách nước đi hợp lệ từ ô `(row, col)` — mỗi nước gồm `{ from, to, piece, captured, flags: { castling, enPassant, promotion } }`.
  - `getAllLegalMoves(color)`: trả về toàn bộ nước đi hợp lệ của phe `color` (nếu là nước phong cấp, sinh đủ 4 lựa chọn `'q'`, `'r'`, `'b'`, `'n'`).
  - `makeMove(fromRow, fromCol, toRow, toCol, promotionType = 'q')`: xác thực hợp lệ, thực thi nước đi, cập nhật quyền nhập thành (kể cả khi Xe bị ăn ở góc), `enPassant`, `halfMoveClock`, `positionCounts`, quân bị ăn và trạng thái ván cờ; trả về object nước đi vừa thực hiện hoặc `null` nếu phạm luật.
  - `undo()`: hoàn tác 1 nửa nước và trả về `true`/`false`.
  - `isKingInCheck(color)` & `findKing(color)`: kiểm tra chiếu và tọa độ Vua.
  - `getMaterialBalance()`: trả về chênh lệch điểm lực lượng (`> 0` Trắng ưu, `< 0` Đen ưu, dựa trên `p:1, n:3, b:3, r:5, q:9`).
  - `clone()`: tạo bản sao độc lập nhẹ (chỉ sao chép state cần thiết, không cần sao chép `history`) để AI tìm kiếm an toàn không làm bẩn state đang chơi.

### 5.3. Bộ máy AI (`js/ai.js`)

- **Quy ước phe khi đấu máy** *(quyết định thiết kế đề xuất để giữ giao diện tối giản, không thêm nút chọn phe)*: Trong chế độ đấu máy, người chơi luôn cầm **quân Trắng** (đi trước) và máy luôn cầm **quân Đen**.
- **3 cấp độ**:
  - **Dễ (`easy`)**: Đánh giá 1 bước đơn giản — có xác suất nhận diện ăn quân lợi giá hoặc chiếu hết ngay, nhưng pha trộn ngẫu nhiên có kiểm soát giữa các nước đi hợp lệ để người mới dễ chơi và có thể thắng.
  - **Trung bình (`medium`)**: Minimax + Cắt tỉa Alpha-Beta ở **độ sâu 2**, hàm đánh giá gồm giá trị quân (`P=100, N=320, B=330, R=500, Q=900, K=20000`) + Bảng điểm vị trí quân (Piece-Square Tables) + nhiễu nhỏ ngẫu nhiên (±8 centipawn) giúp các ván đấu đa dạng.
  - **Khó (`hard`)**: Minimax + Cắt tỉa Alpha-Beta ở **độ sâu 3** + Sắp xếp nước đi MVV-LVA (ưu tiên ăn quân lời, phong cấp trước để tăng hiệu quả cắt tỉa) + Tìm kiếm yên tĩnh (Quiescence Search, giới hạn tối đa 4 nửa nước ăn quân mở rộng để hạn chế lỗi chân trời) + Piece-Square Tables (có điều chỉnh Vua tàn cuộc).
- **Chống treo giao diện & chống xung đột bất đồng bộ**:
  - Khi đến lượt máy, giao diện vẽ xong nước đi của người chơi trước, hiển thị `"Máy đang suy nghĩ..."`, sau đó mới gọi `ChessAI.chooseBestMove(game, level)` trong `setTimeout(..., 220)`.
  - Dùng biến đếm phiên `aiRequestId` và hủy `clearTimeout` mỗi khi người chơi nhấn **Ván mới**, **Đi lại**, hoặc đổi chế độ chơi — đảm bảo không bao giờ xảy ra lỗi nước đi cũ của AI ghi đè lên ván mới.

### 5.4. Giao diện tối giản & Tương tác (`index.html`, `css/style.css`, `js/pieces.js`, `js/app.js`)

- **Bố cục tổng thể** (1 cột căn giữa `max-width: 600px`, vừa gọn trong 1 màn hình desktop lẫn mobile):
  1. **Tiêu đề gọn**: `"Cờ Vua Cổ Điển"` kèm thanh chọn chế độ (`2 người chơi` | `Đấu máy — Dễ` | `Đấu máy — Trung bình` | `Đấu máy — Khó`) và 2 nút hành động (**Đi lại**, **Ván mới**).
  2. **Thanh trạng thái (Status bar)**: Hiển thị chấm màu quân đang đi + văn bản tiếng Việt rõ ràng (`Lượt quân Trắng`, `Lượt quân Đen`, `Chiếu! Lượt quân Đen`, `Máy đang suy nghĩ...`, hoặc kết quả kết thúc ván).
  3. **Dải quân đã ăn phía trên (phe Đen)**: Hiển thị các quân Trắng mà Đen đã ăn dưới dạng icon SVG mini + nhãn ưu thế điểm (ví dụ `+3` khi Đen hơn điểm).
  4. **Bàn cờ 8×8**:
     - Kích thước co giãn thông minh: `width: min(94vw, 540px, calc(100dvh - 235px))`, `aspect-ratio: 1 / 1`.
     - Màu gỗ cổ điển ấm áp: ô sáng `#f0d9b5`, ô tối `#b58863`, viền gỗ walnut `#5c3d2e`, tọa độ `a–h` và `1–8` đặt tinh tế ở góc mép bàn cờ.
     - Trực quan trạng thái: ô đang chọn (vàng ấm), 2 ô nước vừa đi (vàng olive dịu), chấm tròn giữa ô cho nước đi thường, vòng viền cho nước ăn quân, viền/tỏa đỏ cho ô Vua đang bị chiếu.
  5. **Dải quân đã ăn phía dưới (phe Trắng)**: Hiển thị các quân Đen mà Trắng đã ăn + nhãn ưu thế điểm (ví dụ `+3` khi Trắng hơn điểm).
  6. **Modal Phong cấp Tốt**: Lớp phủ gọn ngay trên bàn cờ hiện 4 nút quân (Hậu, Xe, Tượng, Mã) đúng màu phe đang phong cấp; hỗ trợ nhấn Esc hoặc bấm nền mờ để hủy chọn nước đi.
- **Tương tác nhấn-chọn & kéo-thả (Pointer Events)**:
  - Áp dụng `touch-action: none` trên bàn cờ để kéo quân bằng ngón tay trên điện thoại không làm trượt trang.
  - Ngưỡng phân biệt click và kéo: `6px`.
  - **Nhấn-chọn**: Nhấn quân mình → hiện các ô đi hợp lệ → nhấn ô đích để đi; nhấn quân mình khác để đổi lựa chọn; nhấn lại chính ô đó hoặc ô không hợp lệ để bỏ chọn.
  - **Kéo-thả**: Giữ & kéo quân mình vượt `6px` → tạo phần tử quân cờ nổi (`drag-ghost`) bám con trỏ chuột/ngón tay, làm mờ quân tại ô gốc, highlight ô hợp lệ đang trỏ qua → thả trên ô hợp lệ để thực hiện nước đi (hoặc mở modal phong cấp nếu là Tốt tới hàng cuối); thả ngoài ô hợp lệ thì thu hồi sạch `drag-ghost`.
- **Hành vi nút Đi lại (Undo)**:
  - Chế độ **2 người**: hoàn tác 1 nửa nước.
  - Chế độ **Đấu máy**:
    - Nếu máy đang suy nghĩ: hủy lượt máy và hoàn tác 1 nửa nước của người chơi.
    - Nếu ván vừa kết thúc ngay sau nước đi của người chơi Trắng (ví dụ Trắng vừa chiếu hết hoặc hòa): hoàn tác 1 nửa nước về lại lượt Trắng.
    - Ngược lại (sau khi máy đã đáp trả): hoàn tác 2 nửa nước về đúng lượt đi trước đó của người chơi Trắng.
- **Đổi chế độ giữa ván** *(quyết định đề xuất)*: Khi người dùng đổi chế độ trong dropdown (ví dụ từ 2 người sang Đấu máy — Trung bình), ván cờ tự động khởi tạo lại ván mới sạch sẽ (nếu đã có nước đi, hoặc giữ nguyên nếu đang ở bàn cờ ban đầu) để tránh trạng thái dở dang giữa 2 chế độ.

### 5.5. Chiến lược Ảnh minh họa, Kiểm thử & Git

- **Kiểm thử tự động (`tests/engine.test.js`)**:
  - Chạy bằng lệnh `node tests/engine.test.js` (0 dependency ngoài).
  - Bao phủ toàn diện:
    1. Trạng thái khởi tạo (20 nước đi hợp lệ cho Trắng, Perft độ sâu 1–3 từ thế khởi đầu khớp chuẩn toán học: 20, 400, 8902!).
    2. Di chuyển & cản đường từng loại quân + kiểm tra giằng tuyệt đối (pinned piece không thể đi lộ Vua).
    3. Nhập thành gần/xa hợp lệ + chặn nhập thành khi đang bị chiếu, đi qua ô bị chiếu, dừng ô bị chiếu, Vua/Xe đã di chuyển, hoặc Xe góc bị đối phương ăn mất.
    4. Bắt tốt qua đường (en passant) hợp lệ + hết hạn sau 1 nước + chặn en passant gây lộ Vua giằng ngang trên cùng hàng.
    5. Phong cấp Tốt đủ 4 quân (Hậu, Xe, Tượng, Mã) cả đi thẳng lẫn ăn chéo, kể cả phong cấp chiếu hết.
    6. Chiếu hết kinh điển (Fool's Mate, Scholar's Mate, Back-rank Mate).
    7. Đủ 4 luật hòa FIDE: Hòa Pat (Stalemate), Thiếu lực lượng (K vs K, K+N vs K, K+B vs K, K+B vs K+B cùng màu ô; và **không** hòa khi K+B vs K+B khác màu ô hoặc K+N+N vs K), Lặp lại thế cờ 3 lần, Luật 50 nước (100 half-moves).
    8. Tính toàn vẹn của `undo()` (khôi phục đúng bàn cờ, quyền nhập thành, `enPassant`, `halfMoveClock`, `positionCounts`, quân đã ăn).
    9. AI cả 3 mức độ (`easy`, `medium`, `hard`) luôn trả về nước đi hợp lệ trong nhiều thế cờ (khai cuộc, có phong cấp, đang bị chiếu, sắp chiếu hết) và trả về `null` ở thế cờ đã kết thúc; mức `medium`/`hard` tìm được nước chiếu hết trong 1 nước (mate-in-1).
- **Kiểm thử trực tiếp trên trình duyệt & Ảnh minh họa thật (`assets/`)**:
  - Mở thật ứng dụng trên trình duyệt, kiểm tra cả giao thức `file://` (hoặc kiểm chứng không lỗi console/CORS), thử nhấn-chọn, kéo-thả, phong cấp, đấu máy, Undo, Ván mới, và responsive.
  - Chụp ảnh màn hình thật (giữa một thế cờ sinh động đang có highlight nước vừa đi, ô gợi ý nước đi hợp lệ và quân đã ăn) lưu vào:
    - `assets/screenshot-desktop.png` (1280×800)
    - `assets/screenshot-mobile.png` (390×844)
    - `assets/thumbnail.png` (ảnh đại diện tỷ lệ ngang 16:9 / 1200×675 sắc nét cắt gọn quanh giao diện ứng dụng để hiển thị đẹp trên card của web tổng).
- **Git cục bộ**: Chạy `git init` riêng trong `c:\Users\Lenovo\Desktop\CHESS-WEB`, tạo `.gitignore`, và tạo commit sạch sau khi kiểm thử đạt 100%.

### 5.6. Gói Tài liệu & Dữ liệu Tích hợp Web Tổng (`README.md`, `PORTFOLIO_NOTE.md`, `project-meta.json`)

Toàn bộ tài liệu đảm bảo bao phủ đầy đủ và khớp nhất quán mọi tiêu chí yêu cầu:

- **Phần tóm tắt Card dự án (6 mục)**:
  1. **Tên và ảnh minh họa**: `"Cờ Vua Cổ Điển (Chess Web)"` + đường dẫn ảnh thật `assets/thumbnail.png` (kèm `screenshot-desktop.png`, `screenshot-mobile.png`).
  2. **Mô tả ngắn về mục tiêu**: 2–3 câu súc tích giải thích mục tiêu xây dựng ứng dụng cờ vua chạy độc lập bằng HTML/CSS/JS thuần, đầy đủ luật FIDE và tích hợp AI nhiều cấp độ.
  3. **Công nghệ sử dụng**: HTML5, CSS3 (Grid/Flexbox/Responsive), JavaScript thuần (ES6+), SVG Vector (Staunton inline), Pointer Events API, Node.js `assert` (cho kiểm thử tự động).
  4. **Vai trò và phần công việc cá nhân đã thực hiện**: Nhà phát triển độc lập (Solo Frontend Developer) — tự thiết kế UI/UX, tự xây dựng engine luật cờ FIDE, tự lập trình AI Minimax + Alpha-Beta, viết bộ kiểm thử tự động và tài liệu hóa.
  5. **Liên kết mã nguồn hoặc bản demo**: Để sẵn cặp placeholder rõ ràng (`https://github.com/<github-username>/chess-web`, `https://<github-username>.github.io/chess-web/`) + **checklist các vị trí cần điền** + **hướng dẫn 3 bước deploy lên GitHub Pages hoặc Netlify** để đảm bảo khi đưa lên web tổng có ít nhất 1 liên kết hoạt động thực tế.
  6. **Nút Xem chi tiết**: Nhãn gợi ý `"Xem chi tiết"` kèm đặc tả nội dung hiển thị khi bấm vào.
- **Phần Nội dung chi tiết dự án (5 mục)**:
  1. **Bài toán cần giải quyết**.
  2. **Các chức năng chính**.
  3. **Đóng góp cá nhân**.
  4. **Khó khăn và cách xử lý** (bám sát các bài toán kỹ thuật thật đã giải quyết trong mã nguồn: kiến trúc module chạy offline `file://` không lỗi CORS, xử lý các luật cờ biên như bắt tốt qua đường giằng ngang & mất quyền nhập thành khi Xe bị ăn ở góc, tối ưu AI Minimax + Alpha-Beta + Quiescence không chặn luồng UI, hợp nhất nhấn-chọn và kéo-thả cảm ứng qua Pointer Events).
  5. **Kết quả hoặc bài học rút ra** (kèm số liệu thực tế từ bộ test tự động và quy mô mã nguồn).
- **Cấu trúc `PORTFOLIO_NOTE.md` và `project-meta.json`**:
  - `PORTFOLIO_NOTE.md` mở đầu bằng khối **"Hướng dẫn dành cho AI khi tích hợp vào web tổng"** (giải thích schema, mapping field, đường dẫn ảnh cần copy sang thư mục assets của web tổng, và danh sách placeholder cần hỏi lại chủ dự án nếu chưa thay).
  - `project-meta.json` cung cấp đúng cấu trúc JSON sạch, khóa rõ ràng để web tổng có thể đọc trực tiếp hoặc AI chuyển đổi sang HTML/React/JS object không sai sót.

---

## 6. Những điểm để dành cho bước triển khai (Left to the Builder)

- Giá trị bảng điểm vị trí quân (Piece-Square Tables) tiêu chuẩn và trọng số ngẫu nhiên chính xác của AI mức Dễ.
- Tọa độ đường dẫn `<path>` SVG cụ thể của bộ quân cờ Staunton (đảm bảo cân đối, sắc nét, có viền tương phản tốt trên cả ô gỗ sáng và ô gỗ tối).
- Chi tiết thông số padding, bo góc, độ bóng CSS sao cho hài hòa trên cả viewport 1280×800 và 390×844.
- Phân bổ chi tiết các test case trong `tests/engine.test.js` (miễn bao phủ đầy đủ 9 nhóm kiểm thử nêu tại mục 5.5).
