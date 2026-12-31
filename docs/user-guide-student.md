# SDMS · Hướng dẫn dành cho sinh viên (STUDENT)

[Hướng dẫn chung](user-guide.md) · [Đăng nhập](user-guide.md#21-đăng-nhập) · [Thông tin cá nhân](user-guide.md#22-xem-và-cập-nhật-thông-tin-cá-nhân) · [Mở SDMS](https://dev.d36u7u9egxngnr.amplifyapp.com)

Sau khi đăng nhập bằng tài khoản **Sinh viên**, bạn có thể tra cứu phòng ngay. Để gửi đơn, bạn cần được ban quản lý liên kết tài khoản với hồ sơ sinh viên. Nếu đã có hóa đơn, mở [Thanh toán giả lập](#22-thanh-toán-giả-lập).

## Mục lục

1. [Tìm phòng và đăng ký lưu trú](#1-tìm-phòng-và-đăng-ký-lưu-trú)
   - [Trang chủ và thông báo](#11-trang-chủ-và-thông-báo) · [Tra cứu phòng và giường trống](#12-tra-cứu-phòng-và-giường-trống) · [Đăng ký lưu trú](#13-đăng-ký-lưu-trú) · [Theo dõi và hủy đơn](#14-theo-dõi-và-hủy-đơn)
2. [Hợp đồng, hóa đơn và thanh toán](#2-hợp-đồng-hóa-đơn-và-thanh-toán)
   - [Xem phòng, hợp đồng và hóa đơn](#21-xem-phòng-hợp-đồng-và-hóa-đơn) · [Thanh toán giả lập](#22-thanh-toán-giả-lập) · [Tra cứu lịch sử giao dịch](#23-tra-cứu-lịch-sử-giao-dịch) · [Thanh toán bị gián đoạn](#24-thanh-toán-bị-gián-đoạn)
3. [Bảo trì và hỗ trợ](#3-bảo-trì-và-hỗ-trợ)
   - [Báo hỏng và theo dõi bảo trì](#31-báo-hỏng-và-theo-dõi-bảo-trì) · [Các tình huống thường gặp](#32-các-tình-huống-thường-gặp)

## 1. Tìm phòng và đăng ký lưu trú

### 1.1 Trang chủ và thông báo

1. Vào **Trang chủ**, kiểm tra họ tên và mã số sinh viên (MSSV). Chọn **Hồ sơ của tôi** để xem thông tin chi tiết.
2. Đọc mục **Thông tin lưu trú**. Nếu thấy **Chưa có hồ sơ sinh viên**, liên hệ ban quản lý. Nếu đã có hồ sơ nhưng chưa có hợp đồng giữ chỗ hoặc đang ở, màn hình hiển thị **Chưa nhận phòng**.
3. Xem **Thông báo** trên trang hoặc nhấn biểu tượng chuông ở góc trên bên phải. Nhấn lại để đóng.

Chấm xanh bên cạnh chuông cho biết có thông báo chưa đọc. Hãy mở **Đơn đăng ký**, **Thanh toán** hoặc **Bảo trì** để kiểm tra kết quả ngay cả khi chưa có thông báo.

### 1.2 Tra cứu phòng và giường trống

1. Mở **Tra cứu phòng**. Nhập số phòng vào **Tìm số phòng**, chọn tòa nhà hoặc loại phòng. Đánh dấu **Chỉ phòng còn chỗ** để thu hẹp kết quả.
2. Trên từng thẻ phòng, so sánh giá theo tháng, quy định giới tính, sức chứa, số người đang ở và số chỗ đã giữ. Dòng **Còn … chỗ** cho biết số chỗ có thể đăng ký.
3. Nhấn **Xem giường** để xem từng số giường và tình trạng **Trống**, **Đã giữ chỗ**, **Đang ở**, **Bảo trì** hoặc **Ngừng sử dụng**. Nhấn dấu × để quay lại.
4. Chọn **Xóa bộ lọc** để xem lại toàn bộ danh sách hoặc **Làm mới** để cập nhật số chỗ.

![Danh sách giường và tình trạng từng giường của phòng 102](../evidence/week-03/frontend/04-react-bed-availability.png)

*Hình 1. Phòng 102 có một giường đang ở và ba giường trống. Cửa sổ này chỉ dùng để tra cứu.*

### 1.3 Đăng ký lưu trú

Bạn cần có hồ sơ, chưa có đơn chờ duyệt và chưa có hợp đồng **Đã giữ chỗ** hoặc **Đang lưu trú**. Chọn phòng còn chỗ, đang nhận đăng ký và phù hợp với giới tính trong hồ sơ.

1. Vào **Tra cứu phòng**, chọn **Đăng ký** trên thẻ phòng muốn ở.
2. Trong **Đăng ký lưu trú**, kiểm tra họ tên, MSSV, tòa nhà, số phòng, loại phòng và giá tháng.
3. Chọn **Ngày bắt đầu** và **Ngày kết thúc**. Ngày kết thúc phải sau ngày bắt đầu. Có thể nhập nguyện vọng vào **Ghi chú** (tối đa 2.000 ký tự).
4. Nhấn **Gửi đơn đăng ký** một lần. Khi thấy **Gửi đơn thành công**, chọn **Xem đơn đăng ký**.

Đơn chuyển sang **Chờ duyệt**. Việc gửi đơn chưa giữ chỗ. Hệ thống chỉ phân giường khi ban quản lý duyệt thành công.

![Biểu mẫu đăng ký lưu trú với khoảng thời gian và ghi chú](../evidence/week-03/frontend/06-react-registration-form.png)

*Hình 2. Kiểm tra đúng phòng và thời gian dự kiến trước khi gửi đơn.*

### 1.4 Theo dõi và hủy đơn

Chọn **Đơn đăng ký → Làm mới**. Tìm theo số đơn trên từng thẻ và đối chiếu phòng, thời gian dự kiến, ghi chú cùng trạng thái. Nếu đang ở **Tra cứu phòng** và có đơn chờ, có thể chọn **Xem đơn**.

| Trạng thái đơn | Việc cần làm |
|---|---|
| **Chờ duyệt** | Chờ xét hoặc chọn **Hủy đơn** và xác nhận trong hộp thoại của trình duyệt nếu không còn nhu cầu. |
| **Đã duyệt** | Kiểm tra hợp đồng bên dưới đơn. Liên hệ ban quản lý để nhận phòng hoặc đề nghị hủy giữ chỗ. |
| **Bị từ chối** | Đọc **Lý do từ chối**, khắc phục nguyên nhân rồi đăng ký lại nếu đủ điều kiện. |
| **Đã hủy** | Đơn đã dừng xử lý. Muốn đăng ký lại, quay về **Tra cứu phòng** để gửi đơn mới. |

Chỉ có thể tự hủy đơn đang chờ. Hãy kiểm tra lại số đơn trước khi xác nhận vì không thể hoàn tác.

![Đơn lưu trú chờ duyệt với nút Hủy đơn](../evidence/week-03/frontend/08-react-registration-pending.png)

*Hình 3. Đơn số 11 còn ở trạng thái Chờ duyệt nên sinh viên có thể hủy.*

[Trở về mục lục](#mục-lục)

## 2. Hợp đồng, hóa đơn và thanh toán

### 2.1 Xem phòng, hợp đồng và hóa đơn

1. Sau khi được duyệt, mở **Trang chủ → Thông tin lưu trú** để xem tòa, phòng, thời hạn và tình trạng **Đã giữ chỗ** hoặc **Đang lưu trú**.
2. Vào **Đơn đăng ký**, tìm đơn **Đã duyệt**. Dưới đơn có số và mã hợp đồng nếu hợp đồng đã được tạo. Để xác nhận đúng giường được phân, liên hệ ban quản lý. Bảng **Xem giường** chỉ hiển thị tình trạng chung của phòng.
3. Chọn **Xem hóa đơn** dưới hợp đồng. Nếu chưa có kỳ nào, hệ thống báo **Hợp đồng chưa có hóa đơn.** Chọn **Ẩn hóa đơn** để thu gọn.
4. Với hóa đơn đã lập, chọn **Chi tiết hóa đơn** để đối chiếu mã, tháng, hạn thanh toán, tiền phòng, tiền điện, tiền nước, phí khác và tổng cộng.

Bạn cũng có thể mở **Thanh toán → Hóa đơn của tôi** để xem các kỳ trên cùng một trang. Hóa đơn chưa thanh toán được ưu tiên hiển thị trước.

![Các khoản phí trên hóa đơn chưa thanh toán của sinh viên](../evidence/week-04/frontend/01-invoice-unpaid.png)

*Hình 4. Chọn kỳ ở cột Hóa đơn của tôi để xem số tiền và hạn thanh toán tương ứng.*

### 2.2 Thanh toán giả lập

Chỉ sinh viên sở hữu hóa đơn **Chưa thanh toán** mới có thể xác nhận khi chưa có giao dịch đang xử lý hoặc thành công. Hệ thống ghi nhận toàn bộ số tiền trên hóa đơn, không chuyển tiền thật.

1. Vào **Thanh toán**, chọn đúng kỳ trong **Hóa đơn của tôi**. Nếu đi từ **Đơn đăng ký → Xem hóa đơn → Thanh toán**, hệ thống mở sẵn kỳ tương ứng.
2. Đối chiếu mã hợp đồng, mã hóa đơn, hạn và tổng cộng. Nhấn **Thanh toán** trên trang **Hóa đơn và thanh toán**.
3. Trong cửa sổ **Xác nhận thanh toán**, kiểm tra số tiền, kỳ và phương thức **Thanh toán giả lập**. Nếu có sai lệch, chọn **Hủy** để quay lại.
4. Nếu thông tin đúng, nhấn **Xác nhận thanh toán** một lần và chờ kết quả. Khi thấy **Thanh toán thành công**, ghi lại mã giao dịch và chọn **Đóng**.
5. Kiểm tra hóa đơn đã chuyển sang **Đã thanh toán** và có giao dịch **Thành công** trong lịch sử. Nếu bị gián đoạn, xem [cách kiểm tra trước khi thử lại](#24-thanh-toán-bị-gián-đoạn).

![Cửa sổ xác nhận số tiền, kỳ hóa đơn và phương thức thanh toán giả lập](../evidence/week-04/frontend/02-payment-confirm.png)

*Hình 5. Bước xác nhận cuối cùng cho hóa đơn 610.000 đồng. Chọn Hủy ở đây chỉ đóng cửa sổ xác nhận.*

![Hóa đơn đã thanh toán và dòng giao dịch thành công trong lịch sử](../evidence/week-04/frontend/04-invoice-paid.png)

*Hình 6. Sau khi thanh toán, cùng kỳ hóa đơn có nút Xem giao dịch và một giao dịch thành công.*

### 2.3 Tra cứu lịch sử giao dịch

1. Mở **Thanh toán**, chọn **Làm mới** rồi đến **Lịch sử giao dịch**. Nhập mã giao dịch hoặc mã hóa đơn vào ô tìm kiếm.
2. Chọn **Tất cả trạng thái**, **Thành công**, **Đang xử lý** hoặc **Thất bại**. Nếu có nhiều trang, dùng **Trước** và **Sau**.
3. Nhấn mã giao dịch hoặc mũi tên cuối dòng để mở **Chi tiết giao dịch**. Kiểm tra số tiền, mã hóa đơn, phương thức, trạng thái và thời gian thanh toán theo giờ Việt Nam.

Bạn có thể chọn **Xem giao dịch** ngay trong hóa đơn đã trả. Nếu thấy **Giao dịch đang xử lý**, mở để xem chi tiết và chờ đối soát. Dấu “—” ở cột thời gian cho biết chưa có thời điểm thanh toán hợp lệ.

### 2.4 Thanh toán bị gián đoạn

**Giữ nguyên thẻ trình duyệt đang thanh toán.** Nếu mất mạng hoặc hết thời gian chờ, kết nối lại rồi xử lý theo tình trạng trên màn hình.

| Tình trạng | Thao tác an toàn |
|---|---|
| Cửa sổ xác nhận báo lỗi tạm thời và còn nút **Thử lại** | Nhấn **Thử lại** một lần ngay trong cửa sổ đó. Với lỗi mất phản hồi, hệ thống dùng lại mã yêu cầu cũ để kiểm tra giao dịch đã ghi. |
| Đã đóng cửa sổ hoặc phải đăng nhập lại | Vào **Thanh toán → Làm mới**. Tìm mã hóa đơn trong **Lịch sử giao dịch** và đối chiếu cả trạng thái hóa đơn lẫn giao dịch. |
| **Đã thanh toán** hoặc đã có giao dịch **Thành công** | Chọn **Xem giao dịch**, kiểm tra mã và số tiền. Không gửi lại. Nếu hai trạng thái không khớp, nhờ ban quản lý đối soát. |
| **Đang xử lý** hoặc báo giao dịch trùng | Không tạo giao dịch mới. Làm mới lịch sử và cung cấp mã hóa đơn cho ban quản lý nếu trạng thái chưa rõ. |
| **Thất bại** hoặc không có giao dịch sau khi làm mới | Chỉ thanh toán lại nếu hóa đơn vẫn **Chưa thanh toán**, số tiền đúng, không có giao dịch thành công hay đang xử lý và nút **Thanh toán** còn hiện. |
| Hóa đơn thay đổi hoặc **Đã hủy** | Đóng cửa sổ, tải lại hóa đơn và kiểm tra với ban quản lý. Hóa đơn đã hủy không thanh toán được. |

[Trở về mục lục](#mục-lục)

## 3. Bảo trì và hỗ trợ

### 3.1 Báo hỏng và theo dõi bảo trì

**Gửi yêu cầu.** Sau khi ban quản lý xác nhận nhận phòng, bạn có thể báo sự cố thuộc vị trí đang ở.

1. Mở **Bảo trì → Thêm yêu cầu bảo trì**. Trong cửa sổ **Gửi yêu cầu bảo trì**, chọn **Vị trí** là khu vực chung của tòa nhà, phòng hoặc giường của mình.
2. Chọn một **Hạng mục** trong danh sách **Điện**, **Nước**, **Internet**, **Nội thất** hoặc **Khác**. Nhập **Tiêu đề** và **Mô tả**, nêu rõ vị trí, thiết bị và hiện tượng gặp phải.
3. Nhấn **Gửi yêu cầu**. Kiểm tra số phiếu, vị trí và trạng thái **Mới tạo** trong danh sách.

![Danh sách bảo trì của sinh viên sau khi báo hỏng đèn](../evidence/week-04/frontend/20-student-maintenance-request.jpg)

*Hình 7. Phiếu số 5 của phòng 409 vừa được ghi nhận.*

**Theo dõi kết quả.** Bạn chỉ xem được các phiếu do chính mình gửi, kể cả khi đã trả phòng.

1. Vào **Bảo trì → Làm mới**. Tìm theo số phiếu, tiêu đề hoặc vị trí. Có thể lọc **Mới tạo**, **Đang xử lý**, **Đã xử lý** hoặc **Đã đóng**.
2. Nhấn tiêu đề ở cột **Yêu cầu**. Xem **Người xử lý**, **Kết quả** và **Chi phí** nếu đã được cập nhật.
3. Nếu kết quả chưa đúng thực tế, cung cấp số phiếu cho ban quản lý. Sinh viên không thể tự sửa, đóng hoặc xóa phiếu.

![Chi tiết phiếu đã xử lý với kết quả thay bóng đèn và chi phí](../evidence/week-04/frontend/22-student-maintenance-result.jpg)

*Hình 8. Sinh viên mở lại phiếu số 5 để kiểm tra kết quả và chi phí sửa chữa.*

### 3.2 Các tình huống thường gặp

| Tình huống | Cách xử lý |
|---|---|
| **Đăng ký** bị mờ, **Không phù hợp giới tính** hoặc **Không nhận đăng ký** | Đọc cảnh báo đầu trang. Kiểm tra hồ sơ, đơn chờ và hợp đồng hiện tại. Nếu phòng không phù hợp, chọn phòng khác. |
| Phòng hết chỗ hoặc không còn giường trống | Nhấn **Làm mới** và lọc **Chỉ phòng còn chỗ**. Nếu đang có đơn chờ, kiểm tra đơn trước khi đăng ký phòng khác. |
| Không gửi được yêu cầu bảo trì | Kiểm tra hợp đồng **Đang lưu trú**, chọn vị trí thuộc hợp đồng và nhập đủ tiêu đề, mô tả. Nếu vừa nhận phòng, mở lại **Bảo trì** để cập nhật. |
| Mất phản hồi khi thanh toán | [Kiểm tra hóa đơn và lịch sử trước khi thử lại](#24-thanh-toán-bị-gián-đoạn). |
| Không đăng nhập được hoặc dữ liệu không tải | Xem [lỗi đăng nhập và kết nối](user-guide.md#3-xử-lý-lỗi-thường-gặp). |

[Trở về mục lục](#mục-lục) · [Hướng dẫn chung](user-guide.md) · [Về trang giới thiệu dự án](../README.md)
