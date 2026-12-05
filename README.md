<div align="center">

# 💎 Prism Blocks

**Game xếp hình kiểu Block Blast — chạy thẳng trên trình duyệt, không cần cài gì.**

Kéo khối vào bảng 8×8 · Lấp đầy hàng hoặc cột để xóa · Ghi combo thật cao · Lên bảng xếp hạng

**Phiên bản 1.0.0** — bản phát hành đầu tiên · xem [CHANGELOG](CHANGELOG.md)

`HTML` · `CSS` · `JavaScript thuần` · `Supabase` · `15 ngôn ngữ`

</div>

---

## ✨ Tính năng

- 🎮 **4 chế độ chơi**, mỗi chế độ lưu kỷ lục riêng
- 🏆 **Bảng xếp hạng online** cho mọi người chơi (qua Supabase)
- 🎨 **Tùy chỉnh giao diện:** 7 hình nền, 4 bảng màu khối, 3 kiểu khối, độ nâng khi kéo, gợi ý hàng sắp xóa
- 🎵 **Nhạc nền và hiệu ứng âm thanh tự tổng hợp** bằng Web Audio, không dùng file mp3 nên không dính bản quyền
- 🌐 **15 ngôn ngữ**, tự nhận theo ngôn ngữ máy
- 📱 Chơi mượt trên điện thoại lẫn máy tính, kéo thả bằng ngón tay hoặc chuột
- ✨ Hiệu ứng ngọc, hạt nổ, gợi ý hàng sắp xóa (bật/tắt được trong Cài đặt)

## 🕹️ Chế độ chơi

| Chế độ | Luật |
|---|---|
| 💎 **Cổ điển** | Chơi không giới hạn đến khi hết nước đi |
| ⏱️ **Tính giờ** | 90 giây, xóa hàng được cộng thêm giây |
| 🔥 **Thử thách** | Khối to hơn, không đảm bảo luôn có chỗ đặt |
| 🌿 **Thư giãn** | Không bao giờ thua, kẹt thì bảng tự dọn |

**Tính điểm:** mỗi ô đặt được +1 điểm. Xóa nhiều hàng/cột cùng lúc được thưởng lớn, xóa liên tiếp nhiều lượt sẽ ra **combo**.

## 🌍 Ngôn ngữ

Tiếng Việt · English · 中文 · 日本語 · 한국어 · Español · Français · Deutsch · Português · Русский · Indonesia · ไทย · हिन्दी · العربية · Türkçe

## 📁 Cấu trúc dự án

| File | Việc nó làm |
|---|---|
| `index.html` | Khung các màn hình: menu, game, cài đặt, xếp hạng, giới thiệu |
| `css/style.css` | Toàn bộ giao diện |
| `js/config.js` | **Tên tác giả, link website, khóa Supabase** (sửa ở đây) |
| `js/settings.js` | Lưu cài đặt và điểm cao trên máy |
| `js/i18n.js` | Bản dịch 15 ngôn ngữ |
| `js/audio.js` | Nhạc nền và hiệu ứng âm thanh |
| `js/game.js` | Luật chơi, các chế độ, vẽ bảng, kéo thả |
| `js/appearance.js` | Hình nền, màu khối, kiểu khối và các tùy chỉnh nâng cao trong Cài đặt |
| `js/account.js` | Đăng nhập, đồng bộ kỷ lục và cài đặt giữa các máy |
| `js/leaderboard.js` | Gửi điểm và lấy bảng xếp hạng từ Supabase |
| `js/ui.js` | Điều hướng giữa các màn hình |
| `supabase.sql` | Lệnh tạo bảng điểm trên Supabase |
| `supabase_accounts.sql` | Lệnh tạo hồ sơ người chơi và quyền cho tài khoản |

## 🚀 Chạy game

**Online với GitHub Pages**

1. Upload toàn bộ dự án lên repo, giữ nguyên thư mục `css/` và `js/`.
2. Vào **Settings → Pages**, chọn nhánh `main`, thư mục `/ (root)`, bấm **Save**.
3. Sau khoảng 1–2 phút, game chạy tại `https://<tên-bạn>.github.io/<tên-repo>/`.

**Trên máy tính:** mở `index.html` bằng trình duyệt là chơi được (bảng xếp hạng cần có mạng).

## 🏆 Cài bảng xếp hạng (Supabase)

1. Tạo project miễn phí tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, dán toàn bộ nội dung `supabase.sql` rồi bấm **Run**.
3. Lấy **Project URL** và **Publishable key** (`sb_publishable_...`) trong phần **Connect** và **Project Settings → API Keys**.
4. Dán hai giá trị đó vào mục `supabase` trong `js/config.js`.

> ⚠️ Chỉ dùng **publishable key** trong code. **Không bao giờ** đưa `sb_secret_...` hoặc `service_role` vào repo.

Bảng điểm được bảo vệ bằng Row Level Security: người chơi chỉ **xem** và **thêm** điểm, không sửa hay xóa được. Tên giới hạn 20 ký tự, điểm giới hạn từ 1 đến 1.000.000. Game chỉ lưu tên hiển thị và điểm, không thu thập thông tin cá nhân.

## 👤 Tài khoản và đồng bộ máy khác

Đăng nhập bằng email + mật khẩu (Supabase Auth) để kỷ lục từng chế độ và cài đặt (ngôn ngữ, nhạc, âm thanh) được lưu trên cloud và tự áp dụng khi đăng nhập ở máy khác.

1. Chạy thêm `supabase_accounts.sql` trong **SQL Editor** (sau `supabase.sql`).
2. Vào **Authentication → URL Configuration**, đặt **Site URL** là link game của bạn (và thêm vào **Redirect URLs**).
3. Tùy chọn: ở **Authentication → Sign In / Providers → Email** có thể tắt *Confirm email* nếu muốn đăng ký xong dùng ngay.

Mỗi người chỉ đọc và sửa được hồ sơ của chính mình nhờ Row Level Security.

## 🛠️ Tùy chỉnh

- **Đổi tên tác giả, link, bản quyền:** sửa `js/config.js`.
- **Thêm bản nhạc:** thêm một mục vào `TRACKS` và tên vào `TRACK_LIST` trong `js/audio.js`.
- **Thêm chế độ chơi:** thêm một mục vào `MODES` trong `js/game.js` (và tên chế độ vào `js/i18n.js`).
- **Thêm ngôn ngữ:** thêm một dòng vào `BASE` và `X` trong `js/i18n.js`.
- **Đổi hình dạng khối:** sửa danh sách `SH` trong `js/game.js`.

## ❓ Gặp lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Sửa file rồi mà trang không đổi | Trình duyệt giữ bản cũ: mở tab ẩn danh hoặc tải lại mạnh |
| Nút Xếp hạng trống, không bấm được | Thiếu hoặc chưa ghi đè `js/ui.js`, `js/leaderboard.js`, `css/style.css` |
| Báo lỗi khi gửi điểm | Kiểm tra URL và publishable key trong `js/config.js`, và đã chạy `supabase.sql` chưa |
| Không có tiếng | Chạm vào màn hình một lần (trình duyệt chỉ cho phát tiếng sau khi người dùng chạm) và kiểm tra thanh âm lượng trong Cài đặt |

## 🤝 Ghi công tác giả

Nếu bạn muốn sử dụng, chỉnh sửa hoặc đăng lại game này (kể cả một phần mã nguồn), vui lòng **ghi rõ tác giả là [QNovaSkyOfficial]** và giữ nguyên thông báo bản quyền. Ví dụ:

> Dựa trên *Prism Blocks* của [QNovaSkyOfficial] — https://github.com/khoai-lang-20/prism-blocks

Bạn có thể đặt dòng ghi công này trong `README`, trang Giới thiệu của game hoặc phần mô tả khi đăng.

## 📜 Giấy phép

Phát hành theo giấy phép **MIT**, xem file [`LICENSE`](LICENSE).

Game là sản phẩm độc lập, không liên kết hay được tài trợ bởi bất kỳ trò chơi xếp hình nào khác. Font [Baloo 2](https://fonts.google.com/specimen/Baloo+2) theo SIL Open Font License.
