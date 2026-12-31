# IELTS

Trang tĩnh, không cần build. Chạy tại https://yennhi070804-crypto.github.io/shadowing/

- `index.html`: trang chủ
- `tests.html`, `mine.js`: trang Listening và Reading, đề PDF và MP3 của người học, chỉ lưu trong trình duyệt
- `mine.html`: chuyển địa chỉ cũ sang `tests.html`
- `exam.html`, `exam.js`, `exam.css`: phòng thi; `parse.js`, `lib.js`: dựng câu hỏi từ file PDF
- `shadowing.html`: luyện shadowing và chép chính tả
- `vocab.js`: cụm từ, từ mới và nghĩa cho phần "Từ hay trong câu"
- `dictation.html`: danh sách bài chép chính tả, phần chép nằm trong `shadowing.html`
- `writing.html`, `writing.js`, `writing.css`: trang Writing. Nội dung: `wone.js` (Task 1), `wtwo.js` (Task 2), `wbase.js`, `wgram.js` (ngữ pháp, từ vựng), `wtest.js` (đề cho phòng viết), `wchart.js` (biểu đồ). Cách ghi nội dung nằm ở đầu `writing.js`
- `speaking.html`, `speaking.js`, `speaking.css`: trang Speaking, dùng khung bài học của `writing.js`. Nội dung: `sone.js` (Part 1), `stwo.js` (Part 2 và thẻ đề), `sthree.js` (Part 3). Part 2 học theo 5 chủ đề mẫu: `smodel.js` (5 bài và cách ghép cho từng thẻ). Forecast theo quý: `scastone.js` (Part 1) và `scasttwo.js` (chủ đề dự phòng và thẻ đề Part 2). Thẻ đề mới thêm vào cuối `self.SC`, kèm một dòng tương ứng ở cuối `self.SM`, không đổi thứ tự thẻ cũ. Trang AI chép dữ liệu từ các file này, đổi đề thì phải cập nhật cả trang AI. Nút AI mở trang AI Speaking coach trên claude.ai, địa chỉ ở dòng `const AI` trong `speaking.js`. Phòng nói thu giọng trong bộ nhớ của trang, không lưu
- `progress.html`, `progress.js`, `progress.css`: trang Tiến độ. `track.js` ghi nhật ký học (nộp đề, soát bài viết, chép câu, nói câu, số phút học) vào localStorage `progress`; so trung bình các lần gần nhất với các lần trước đó, đề làm lại không tính
- `account.html`, `account.js`, `account.css`: đăng nhập, đăng ký, quên mật khẩu, xóa tài khoản. `cloud.js`: đồng bộ localStorage với Firestore, hai máy cùng đổi thì gộp. `vendor/firebase/firebase.js`: Firebase JS SDK, giấy phép Apache 2.0
- `config.js`: chỗ dán `firebaseConfig`. Còn `null` thì nút Đăng nhập ẩn và trang chạy như cũ. `firestore.rules`: dán vào Firestore, mục Rules
- `version.sh`: chạy trước mỗi lần đăng để trình duyệt tải đúng CSS và JS mới; `update.js` so với `version.txt` để tự tải bản mới
- `vendor/pdfjs/`: PDF.js của Mozilla, giấy phép Apache 2.0
