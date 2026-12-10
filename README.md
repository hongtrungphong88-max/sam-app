# Sâm club 75

Gồm index.html (giao diện), server.js (sổ chung cho các máy), package.json, render.yaml và thư mục music chứa các bài nhạc chờ.

## Tính năng
- Có thể sao chép link ứng dụng trong Cài đặt để mở bằng trình duyệt khác; trong chế độ bàn chung, trình duyệt mới có thể tiếp tục bằng tên người chơi đang có.
- Mỗi người có dư nợ: thắng thì tăng, thua thì giảm theo số điểm mất.
- Mỗi máy chỉ vào bàn một lần (máy nhớ tên đã vào).
- Chế độ thư ký: chủ app (máy mở đầu tiên) chọn "Thư ký ghi"; một máy nhận làm thư ký ghi cho cả bàn, các máy khác chỉ xem. Thư ký thêm đủ người chơi.
- Các máy tự cập nhật cùng một sổ.
- Có thể chuyển cả bàn giữa Sâm (mặc định) và Phỏm. Lịch sử, ván đang nhập và kết sổ được tách riêng theo trò; danh sách người chơi vẫn dùng chung.
- Sau khi đã chốt ván đầu tiên, nút đổi trò bị khóa trong suốt buổi chơi. Dùng “Kết thúc buổi, lưu sổ và bắt đầu buổi mới” để lưu lịch sử, giữ danh sách người chơi và chọn trò cho buổi mới.
- Có thể tải bản sao lưu JSON và khôi phục sổ từ tệp đó. Khôi phục thay dữ liệu hiện tại nên ứng dụng hỏi xác nhận trước.
- Trước khi chốt ván, màn hình hiển thị số điểm mỗi người được/mất và kiểm tra tổng điểm cân bằng.
- Phỏm: nhập điểm bài rác từng người, tự xếp thứ hạng (điểm thấp thắng), đánh dấu Móm, hoặc ghi Ù/Ù đền và ăn chốt. Mức phạt tùy chỉnh ở Luật bàn; mặc định thứ hạng sau nhất tăng từng bậc 1.000, Móm 4.000, Ù 20.000/người, Ù đền 60.000, ăn chốt 10.000.
- Khi lưu khoản nhập hoặc chốt ván thành công, ứng dụng rung nhẹ và phát tiếng bíp. Có thể bật/tắt riêng từng phản hồi trong Cài đặt; lựa chọn được nhớ trên từng trình duyệt.
- Nhạc nền phát nhẹ sau thao tác đầu tiên trên app, phát luân phiên các bài trong thư mục music, tạm nghỉ lúc ghi kết quả và tiếp tục ở ván mới. Mỗi máy có thể tắt nhạc hoặc đổi âm lượng riêng.
- Có nút “Qua bài” cạnh nút phát/dừng để chuyển nhanh sang bài kế tiếp; danh sách bài vẫn có thể mở trong “Chọn bài · Âm lượng”.
- Người bị mất điểm vì báo sâm thành công, người báo sâm bị chặn, người bị chặt 2 hoặc bị cháy sẽ thấy biểu ngữ “Còn thở là còn Gỡ”. Người thua từ 7–9 lá sẽ thấy biểu ngữ “Con Gà” kèm hình gà. Các biểu ngữ hiện trên máy đã vào bàn bằng tên của người đó.
- Biểu ngữ chỉ hiện sau khi chốt ván; trên mỗi trình duyệt, biểu ngữ giữ nguyên cho đến khi người chơi bấm “Đã hiểu”. Nếu máy mất kết nối tạm thời, ván mới đã chốt sẽ được nhận lại khi đồng bộ.
- Các mục Lịch sử, Kết sổ, Ghi ván, Khoản thêm, Người chơi, Hướng dẫn, Cài đặt và Vào bàn chỉ mở khi chọn trên thanh công cụ. Thanh theo dõi lịch sử và điểm luôn ở đầu trang.
- Trong bàn chung ở chế độ người chơi, chỉ người được chọn là người báo sâm thành công mới xác nhận khoản báo sâm; nếu bị chặn, chỉ người được chọn là người chặn sâm mới xác nhận khoản đó. Chế độ thư ký vẫn ghi dữ liệu theo quyền thư ký.

## Đưa lên GitHub
1. Giải nén, tạo repository mới, upload 5 tệp gốc cùng thư mục `music` và các tệp MP3 bên trong.

## Đưa lên Render
1. New > Web Service (không phải Static Site), chọn repository.
2. Runtime: Node. Build Command: echo ok. Start Command: node server.js.
3. Trong Environment của dịch vụ, đặt `SAM_ACCESS_CODE` thành mã truy cập dài ít nhất 8 ký tự. Gửi mã này riêng cho người chơi; mã được lưu trong trình duyệt sau lần nhập đầu.
4. Máy đầu tiên nhập mã và mở link sẽ là chủ app. Người không có mã chỉ xem được sổ; các thao tác ghi, sửa, xóa đều cần phiên truy cập hợp lệ.

## Chạy máy chủ riêng
- Đặt biến môi trường `SAM_ACCESS_CODE` trước khi chạy `node server.js` (ví dụ PowerShell: `$env:SAM_ACCESS_CODE='ma-rieng-dai-it-nhat-8-ky-tu'; node server.js`).
- Nếu chưa cấu hình biến này, máy chủ từ chối xác thực và không cho ghi sổ.
- Phiên ghi có hiệu lực 12 giờ. Sau khi hết hạn hoặc máy chủ khởi động lại, tải lại trang và nhập lại mã.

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

## Cách tính điểm
- Ván thường: mỗi người thua trả người thắng số lá còn lại nhân với "Điểm mỗi lá"; còn 10 lá thì dùng "Điểm cháy". Người thắng nhận tổng số điểm đó.
- Báo sâm thành công và ăn trắng: mỗi người còn lại trả mức điểm tương ứng cho người thắng.
- Báo sâm bị chặn: người báo trả mức điểm sâm bị chặn nhân tổng số người đang chơi cho người chặn.
- Chặt 2 và thối 2: chuyển khoản điểm giữa hai người được chọn. Các mức điểm có thể đổi trong mục "Luật bàn".

## Sửa kết quả đã ghi
- "Mở lại ván cuối để sửa" đưa ván gần nhất về phần đang ghi; sửa số lá/khoản rồi bấm nút ghi kết quả hai lần để chốt lại.
- Trong bàn chung, người thắng ván cần duyệt yêu cầu sửa nếu một người khác mở ván. Chủ bàn cũng có thể xóa ván cuối. "Chơi lại từ đầu" xóa toàn bộ bàn hiện tại, nên chỉ dùng khi muốn bắt đầu buổi mới.
- Ứng dụng ghi nhật ký thao tác sửa/xóa và giữ danh sách bàn trước trên trình duyệt đến khi đóng tab.
- Nút nổi "Báo sâm" cố định ở cạnh dưới màn hình; bấm nút để mở nhanh mục ghi báo sâm.
- Mục Tóm tắt luật Sâm lốc nằm trong thanh công cụ và chỉ hiện khi được chọn.
