# Sâm club 75

Gồm index.html (giao diện), server.js (sổ chung cho các máy), package.json, render.yaml.

## Tính năng
- Mỗi người có dư nợ: thắng thì tăng, thua thì giảm theo số điểm mất.
- Mỗi máy chỉ vào bàn một lần (máy nhớ tên đã vào).
- Chế độ thư ký: chủ app (máy mở đầu tiên) chọn "Thư ký ghi"; một máy nhận làm thư ký ghi cho cả bàn, các máy khác chỉ xem. Thư ký thêm đủ người chơi.
- Các máy tự cập nhật cùng một sổ.

## Đưa lên GitHub
1. Giải nén, tạo repository mới, upload cả 5 tệp (index.html, server.js, package.json, render.yaml, README.md).

## Đưa lên Render
1. New > Web Service (không phải Static Site), chọn repository.
2. Runtime: Node. Build Command: echo ok. Start Command: node server.js.
3. Máy MỞ LINK ĐẦU TIÊN sẽ là chủ app: hãy tự mở trước khi gửi link cho mọi người.

## Lưu ý
- Gói Free của Render ngủ khi lâu không dùng và có thể mất dữ liệu khi khởi động lại. Nên bấm "Sao chép kết sổ" cuối buổi. Muốn giữ lâu hơn, gắn Disk và đặt biến DATA_DIR về thư mục của Disk.
- Nếu mở index.html trực tiếp (không có server) app tự quay về chế độ một máy.

## Lưu dữ liệu
- Server ghi dữ liệu ra tệp data.json và lưu lại khi bị tắt hoặc khởi động lại.
- Mỗi máy còn giữ một bản sao trong trình duyệt. Nếu server mất dữ liệu (ví dụ gói Free của Render khởi động lại), máy nào kết nối lại trước trong 12 giờ sẽ tự khôi phục bản sao đó lên server.
- Nếu mất mạng giữa chừng, các khoản vừa ghi được gửi lại tự động khi có mạng.
- Sau khi server khởi động lại, máy mở đầu tiên có thể trở thành chủ app mới.

## Bàn đã chơi trước
- Khi bấm "Chơi lại từ đầu", kết sổ và từng ván của bàn cũ được giữ trong mục "Bàn đã chơi trước" trên mỗi máy, đến khi thoát app (đóng tab/trình duyệt).
