# Hướng dẫn sử dụng hệ thống quản lý ký túc xá sinh viên (SDMS)

[Mở SDMS trên AWS Amplify](https://dev.d36u7u9egxngnr.amplifyapp.com) · [Giới thiệu dự án](../README.md) · [Xử lý lỗi thường gặp](#5-xử-lý-lỗi-thường-gặp)

**Sinh viên đăng ký lần đầu** có thể bắt đầu từ [Tra cứu phòng](#32-tra-cứu-phòng-và-giường-trống). Nếu đã có hóa đơn, vào thẳng [Thanh toán](#36-thanh-toán-giả-lập).

**Ban quản lý** có thể tra cứu nhanh cách [liên kết hồ sơ](#44-quản-lý-hồ-sơ-sinh-viên), [duyệt đơn](#48-duyệt-đơn-và-phân-giường), [phân bổ điện nước](#412-phân-bổ-chi-phí-theo-hợp-đồng) hoặc [lập hóa đơn](#413-lập-sửa-và-hủy-hóa-đơn).

## Mục lục

1. [Giới thiệu và phân quyền](#1-giới-thiệu-và-phân-quyền)
2. [Chức năng dùng chung](#2-chức-năng-dùng-chung)
   - [Đăng nhập](#21-đăng-nhập) · [Thông tin cá nhân](#22-xem-và-cập-nhật-thông-tin-cá-nhân) · [Đổi mật khẩu](#23-đổi-mật-khẩu) · [Phiên đăng nhập và đăng xuất](#24-quản-lý-phiên-và-đăng-xuất)
3. [Hướng dẫn dành cho sinh viên](#3-hướng-dẫn-dành-cho-sinh-viên)
   - [Trang chủ và thông báo](#31-trang-chủ-và-thông-báo) · [Tra cứu phòng](#32-tra-cứu-phòng-và-giường-trống) · [Đăng ký](#33-đăng-ký-lưu-trú) · [Theo dõi và hủy đơn](#34-theo-dõi-và-hủy-đơn)
   - [Phòng, hợp đồng và hóa đơn](#35-xem-phòng-hợp-đồng-và-hóa-đơn) · [Thanh toán](#36-thanh-toán-giả-lập) · [Lịch sử giao dịch](#37-tra-cứu-lịch-sử-giao-dịch) · [Bảo trì](#38-báo-hỏng-và-theo-dõi-bảo-trì)
4. [Hướng dẫn dành cho quản trị viên và nhân viên](#4-hướng-dẫn-dành-cho-quản-trị-viên-và-nhân-viên)
   - [Tổng quan](#41-tổng-quan-và-thống-kê) · [Tài khoản và phân quyền](#42-tạo-tài-khoản-và-phân-quyền) · [Khóa và mở khóa](#43-khóa-và-mở-khóa-tài-khoản) · [Sinh viên](#44-quản-lý-hồ-sơ-sinh-viên)
   - [Cơ sở vật chất](#45-quản-lý-tòa-nhà-loại-phòng-phòng-và-giường) · [Chỗ trống](#46-kiểm-tra-tình-trạng-phòng-và-chỗ-trống) · [Đăng ký hộ](#47-đăng-ký-hộ-sinh-viên) · [Duyệt đơn](#48-duyệt-đơn-và-phân-giường) · [Hợp đồng, nhận và trả phòng](#49-quản-lý-hợp-đồng-nhận-và-trả-phòng)
   - [Đơn giá](#410-quản-lý-đơn-giá-điện-nước) · [Chỉ số](#411-ghi-chỉ-số-điện-nước) · [Phân bổ](#412-phân-bổ-chi-phí-theo-hợp-đồng) · [Hóa đơn](#413-lập-sửa-và-hủy-hóa-đơn) · [Đối soát](#414-đối-soát-thanh-toán)
   - [Xử lý bảo trì](#415-tiếp-nhận-và-xử-lý-bảo-trì) · [Kiểm tra kết nối](#416-kiểm-tra-kết-nối-hệ-thống)
5. [Xử lý lỗi thường gặp](#5-xử-lý-lỗi-thường-gặp)
6. [Lưu ý khi sử dụng](#6-lưu-ý-khi-sử-dụng)

## 1. Giới thiệu và phân quyền

SDMS giúp sinh viên tìm chỗ ở, đăng ký lưu trú, kiểm tra chi phí và báo hỏng. Ban quản lý dùng cùng website để xét đơn, theo dõi giường, quản lý hợp đồng, tính phí và xử lý yêu cầu của sinh viên.

Truy cập [https://dev.d36u7u9egxngnr.amplifyapp.com](https://dev.d36u7u9egxngnr.amplifyapp.com) bằng trình duyệt có kết nối Internet. Nên dùng Chrome hoặc Edge đã cập nhật, bật JavaScript và cho phép website lưu dữ liệu phiên trong thẻ trình duyệt. Nếu thanh bên đang ẩn, nhấn **Menu** ở góc trên bên trái.

> Đây là môi trường thực hành của đồ án Điện toán đám mây. Thanh toán chỉ là giả lập. Các thao tác lưu, duyệt, hủy và xóa vẫn thay đổi dữ liệu trên hệ thống.

### Quyền trên giao diện

| Chức năng | ADMIN · Quản trị viên | STAFF · Nhân viên | STUDENT · Sinh viên |
|---|---|---|---|
| Thông tin cá nhân, đổi mật khẩu, thông báo | Của mình | Của mình | Của mình |
| Tổng quan, kiểm tra kết nối | Có | Có | Không |
| Tài khoản, phân quyền, khóa và mở khóa | Có | Không | Không |
| Hồ sơ sinh viên | Tạo, liên kết, xem, sửa | Tạo, liên kết, xem, sửa | Xem hồ sơ của mình |
| Tòa nhà, loại phòng, phòng, giường | Xem, thêm, sửa, xóa | Xem, thêm, sửa | Tra cứu phòng, xem giường |
| Đơn đăng ký | Đăng ký hộ, duyệt, từ chối, hủy | Như ADMIN | Gửi, xem và hủy đơn chờ của mình |
| Hợp đồng | Quản lý giữ chỗ, nhận và trả phòng | Như ADMIN | Xem thông tin lưu trú của mình |
| Đơn giá và chỉ số điện nước | Xem, thêm, sửa, xóa, phân bổ | Xem, thêm, sửa, phân bổ | Xem phí trên hóa đơn |
| Hóa đơn | Xem, lập, sửa, hủy theo trạng thái | Như ADMIN | Xem và thanh toán hóa đơn của mình |
| Giao dịch | Tra cứu toàn hệ thống | Tra cứu toàn hệ thống | Tra cứu giao dịch của mình |
| Bảo trì | Tạo, xem, phân công, cập nhật, xóa | Tạo, xem, phân công, cập nhật | Gửi và theo dõi phiếu của mình |

**Hủy** đơn, giữ chỗ hoặc hóa đơn làm thay đổi trạng thái và vẫn giữ lịch sử. **Xóa** loại bỏ bản ghi, chỉ có ở một số bảng của ADMIN và có thể bị chặn nếu dữ liệu đang được sử dụng.

Các hình sử dụng dữ liệu minh họa trong tuần 3 và tuần 4. Một số ảnh tuần 3 có ít mục ở thanh bên hơn phiên bản hiện tại. Hãy đối chiếu tên chức năng ở phần nội dung chính.

[Trở về mục lục](#mục-lục)

## 2. Chức năng dùng chung

Các thao tác dưới đây áp dụng cho cả ba vai trò. Bạn cần tài khoản do quản trị viên cấp.

### 2.1 Đăng nhập

1. Mở [website SDMS](https://dev.d36u7u9egxngnr.amplifyapp.com). Nhập **Email** và **Mật khẩu** của tài khoản đang hoạt động.
2. Nếu cần kiểm tra ký tự vừa nhập, nhấn biểu tượng con mắt rồi nhấn lại để ẩn.
3. Chọn **Đăng nhập** và chờ hệ thống xác thực.

Sinh viên được đưa đến **Trang chủ**. Quản trị viên và nhân viên được đưa đến **Tổng quan**. Nếu chưa có tài khoản, liên hệ ban quản lý để được cấp quyền.

![Biểu mẫu đăng nhập SDMS trên AWS Amplify](../evidence/week-04/frontend/29-frontend-online-login.png)

*Hình 1. Màn hình đăng nhập trên website SDMS.*

### 2.2 Xem và cập nhật thông tin cá nhân

1. Sau khi đăng nhập, chọn **Thông tin cá nhân** ở thanh bên hoặc nhấn tên, ảnh đại diện ở góc trên bên phải rồi chọn **Thông tin cá nhân**.
2. Kiểm tra họ tên, vai trò, email và thông tin liên hệ. Sinh viên có thể xem thêm mã sinh viên, khoa, lớp và phòng nếu đã có dữ liệu.
3. Chọn **Chỉnh sửa**, sửa **Họ tên** hoặc **Điện thoại**, rồi chọn **Lưu thông tin**. Nếu đã có số điện thoại, hãy nhập số thay thế khi cần đổi.
4. Khi thấy **Đã lưu thay đổi.**, kiểm tra lại thông tin vừa cập nhật.

Ô **Email** bị khóa khi tự sửa. Liên hệ quản trị viên nếu cần đổi email. Với mã sinh viên, khoa, lớp hoặc thông tin liên hệ khẩn cấp, đề nghị ban quản lý sửa trong **Sinh viên**.

### 2.3 Đổi mật khẩu

Khi còn đăng nhập và biết mật khẩu hiện tại, bạn có thể đổi mật khẩu để bảo vệ tài khoản và kết thúc các phiên cũ.

1. Mở **Thông tin cá nhân → Đổi mật khẩu**.
2. Điền **Mật khẩu hiện tại**, **Mật khẩu mới** và **Nhập lại mật khẩu mới**. Mật khẩu mới phải khác mật khẩu cũ, dài từ 12 đến 128 ký tự và không được chỉ gồm khoảng trắng.
3. Chọn **Đổi mật khẩu**. Khi hệ thống đưa bạn về màn hình đăng nhập, dùng mật khẩu mới để truy cập lại.

![Thông báo yêu cầu đăng nhập lại sau khi đổi mật khẩu](../evidence/week-04/frontend/23-login-after-password-change.jpg)

*Hình 2. Thông báo “Đã đổi mật khẩu. Vui lòng đăng nhập lại.” xác nhận thao tác thành công.*

### 2.4 Quản lý phiên và đăng xuất

Phiên có thời hạn **15 phút kể từ lúc đăng nhập**. Tải lại trang trong cùng thẻ không kéo dài thời hạn này. Hãy lưu biểu mẫu trước khi rời máy.

1. Để kết thúc phiên hiện tại, chọn **Đăng xuất** ở cuối thanh bên hoặc mở trình đơn dưới tên người dùng và chọn **Đăng xuất**.
2. Kiểm tra màn hình đã trở về **Đăng nhập**. Nếu đã đăng nhập trên nhiều thẻ, đăng xuất ở từng thẻ.
3. Nếu phiên hết hạn hoặc bị thu hồi trong lúc thao tác, đăng nhập lại và mở đúng danh sách để kiểm tra dữ liệu đã lưu trước khi gửi lại.

Đăng xuất chỉ kết thúc phiên của thẻ đang dùng. Đổi mật khẩu làm mất hiệu lực các phiên cũ trên mọi thiết bị. SDMS chưa có màn hình liệt kê thiết bị đăng nhập.

[Trở về mục lục](#mục-lục)

## 3. Hướng dẫn dành cho sinh viên

Đăng nhập bằng tài khoản **STUDENT**. Bạn có thể tra cứu phòng trước khi có hồ sơ. Để gửi đơn, tài khoản phải được [liên kết với hồ sơ sinh viên](#44-quản-lý-hồ-sơ-sinh-viên).

### 3.1 Trang chủ và thông báo

1. Vào **Trang chủ**, kiểm tra họ tên và mã số sinh viên (MSSV). Chọn **Hồ sơ của tôi** để xem thông tin chi tiết.
2. Đọc mục **Thông tin lưu trú**. Nếu thấy **Chưa có hồ sơ sinh viên**, liên hệ ban quản lý. Nếu đã có hồ sơ nhưng chưa có hợp đồng giữ chỗ hoặc đang ở, màn hình hiển thị **Chưa nhận phòng**.
3. Xem **Thông báo** trên trang hoặc nhấn biểu tượng chuông ở góc trên bên phải. Nhấn lại để đóng.

Chuông dùng được cho cả ba vai trò. Danh sách hiển thị tối đa 10 thông báo gần nhất gửi đến tài khoản. Chấm xanh cho biết trong danh sách có thông báo chưa đọc. Hãy mở **Đơn đăng ký**, **Thanh toán** hoặc **Bảo trì** để kiểm tra kết quả ngay cả khi chưa có thông báo.

### 3.2 Tra cứu phòng và giường trống

1. Mở **Tra cứu phòng**. Nhập số phòng vào **Tìm số phòng**, chọn tòa nhà hoặc loại phòng. Đánh dấu **Chỉ phòng còn chỗ** để thu hẹp kết quả.
2. Trên từng thẻ phòng, so sánh giá theo tháng, quy định giới tính, sức chứa, số người đang ở và số chỗ đã giữ. Dòng **Còn … chỗ** cho biết số chỗ có thể đăng ký.
3. Nhấn **Xem giường** để xem từng số giường và tình trạng **Trống**, **Đã giữ chỗ**, **Đang ở**, **Bảo trì** hoặc **Ngừng sử dụng**. Nhấn dấu × để quay lại.
4. Chọn **Xóa bộ lọc** để xem lại toàn bộ danh sách hoặc **Làm mới** để cập nhật số chỗ.

![Danh sách giường và tình trạng từng giường của phòng 102](../evidence/week-03/frontend/04-react-bed-availability.png)

*Hình 3. Phòng 102 có một giường đang ở và ba giường trống. Cửa sổ này chỉ dùng để tra cứu.*

### 3.3 Đăng ký lưu trú

Bạn cần có hồ sơ, chưa có đơn chờ duyệt và chưa có hợp đồng **Đã giữ chỗ** hoặc **Đang lưu trú**. Chọn phòng còn chỗ, đang nhận đăng ký và phù hợp với giới tính trong hồ sơ.

1. Vào **Tra cứu phòng**, chọn **Đăng ký** trên thẻ phòng muốn ở.
2. Trong **Đăng ký lưu trú**, kiểm tra họ tên, MSSV, tòa nhà, số phòng, loại phòng và giá tháng.
3. Chọn **Ngày bắt đầu** và **Ngày kết thúc**. Ngày kết thúc phải sau ngày bắt đầu. Có thể nhập nguyện vọng vào **Ghi chú** (tối đa 2.000 ký tự).
4. Nhấn **Gửi đơn đăng ký** một lần. Khi thấy **Gửi đơn thành công**, chọn **Xem đơn đăng ký**.

Đơn chuyển sang **Chờ duyệt**. Việc gửi đơn chưa giữ chỗ. Hệ thống chỉ phân giường khi ban quản lý duyệt thành công.

![Biểu mẫu đăng ký lưu trú với khoảng thời gian và ghi chú](../evidence/week-03/frontend/06-react-registration-form.png)

*Hình 4. Kiểm tra đúng phòng và thời gian dự kiến trước khi gửi đơn.*

### 3.4 Theo dõi và hủy đơn

Chọn **Đơn đăng ký → Làm mới**. Tìm theo số đơn trên từng thẻ và đối chiếu phòng, thời gian dự kiến, ghi chú cùng trạng thái. Nếu đang ở **Tra cứu phòng** và có đơn chờ, có thể chọn **Xem đơn**.

| Trạng thái đơn | Việc cần làm |
|---|---|
| **Chờ duyệt** | Chờ xét hoặc chọn **Hủy đơn** và xác nhận trong hộp thoại của trình duyệt nếu không còn nhu cầu. |
| **Đã duyệt** | Kiểm tra hợp đồng bên dưới đơn. Liên hệ ban quản lý để nhận phòng hoặc đề nghị hủy giữ chỗ. |
| **Bị từ chối** | Đọc **Lý do từ chối**, khắc phục nguyên nhân rồi đăng ký lại nếu đủ điều kiện. |
| **Đã hủy** | Đơn đã dừng xử lý. Muốn đăng ký lại, quay về **Tra cứu phòng** để gửi đơn mới. |

Chỉ có thể tự hủy đơn đang chờ. Hãy kiểm tra lại số đơn trước khi xác nhận vì không thể hoàn tác.

![Đơn lưu trú chờ duyệt với nút Hủy đơn](../evidence/week-03/frontend/08-react-registration-pending.png)

*Hình 5. Đơn số 11 còn ở trạng thái Chờ duyệt nên sinh viên có thể hủy.*

### 3.5 Xem phòng, hợp đồng và hóa đơn

1. Sau khi được duyệt, mở **Trang chủ → Thông tin lưu trú** để xem tòa, phòng, thời hạn và tình trạng **Đã giữ chỗ** hoặc **Đang lưu trú**.
2. Vào **Đơn đăng ký**, tìm đơn **Đã duyệt**. Dưới đơn có số và mã hợp đồng nếu hợp đồng đã được tạo. Để xác nhận đúng giường được phân, liên hệ ban quản lý. Bảng **Xem giường** chỉ hiển thị tình trạng chung của phòng.
3. Chọn **Xem hóa đơn** dưới hợp đồng. Nếu chưa có kỳ nào, hệ thống báo **Hợp đồng chưa có hóa đơn.** Chọn **Ẩn hóa đơn** để thu gọn.
4. Với hóa đơn đã lập, chọn **Chi tiết hóa đơn** để đối chiếu mã, tháng, hạn thanh toán, tiền phòng, tiền điện, tiền nước, phí khác và tổng cộng.

Bạn cũng có thể mở **Thanh toán → Hóa đơn của tôi** để xem các kỳ trên cùng một trang. Hóa đơn chưa thanh toán được ưu tiên hiển thị trước.

![Các khoản phí trên hóa đơn chưa thanh toán của sinh viên](../evidence/week-04/frontend/01-invoice-unpaid.png)

*Hình 6. Chọn kỳ ở cột Hóa đơn của tôi để xem số tiền và hạn thanh toán tương ứng.*

### 3.6 Thanh toán giả lập

Chỉ sinh viên sở hữu hóa đơn **Chưa thanh toán** mới có thể xác nhận khi chưa có giao dịch đang xử lý hoặc thành công. Hệ thống ghi nhận toàn bộ số tiền trên hóa đơn, không chuyển tiền thật.

1. Vào **Thanh toán**, chọn đúng kỳ trong **Hóa đơn của tôi**. Nếu đi từ **Đơn đăng ký → Xem hóa đơn → Thanh toán**, hệ thống mở sẵn kỳ tương ứng.
2. Đối chiếu mã hợp đồng, mã hóa đơn, hạn và tổng cộng. Nhấn **Thanh toán** trên trang **Hóa đơn và thanh toán**.
3. Trong cửa sổ **Xác nhận thanh toán**, kiểm tra số tiền, kỳ và phương thức **Thanh toán giả lập**. Nếu có sai lệch, chọn **Hủy** để quay lại.
4. Nếu thông tin đúng, nhấn **Xác nhận thanh toán** một lần và chờ kết quả. Khi thấy **Thanh toán thành công**, ghi lại mã giao dịch và chọn **Đóng**.
5. Kiểm tra hóa đơn đã chuyển sang **Đã thanh toán** và có giao dịch **Thành công** trong lịch sử. Nếu bị gián đoạn, xem [cách kiểm tra trước khi thử lại](#53-thanh-toán-bị-gián-đoạn).

![Cửa sổ xác nhận số tiền, kỳ hóa đơn và phương thức thanh toán giả lập](../evidence/week-04/frontend/02-payment-confirm.png)

*Hình 7. Bước xác nhận cuối cùng cho hóa đơn 610.000 đồng. Chọn Hủy ở đây chỉ đóng cửa sổ xác nhận.*

![Hóa đơn đã thanh toán và dòng giao dịch thành công trong lịch sử](../evidence/week-04/frontend/04-invoice-paid.png)

*Hình 8. Sau khi thanh toán, cùng kỳ hóa đơn có nút Xem giao dịch và một giao dịch thành công.*

### 3.7 Tra cứu lịch sử giao dịch

1. Mở **Thanh toán**, chọn **Làm mới** rồi đến **Lịch sử giao dịch**. Nhập mã giao dịch hoặc mã hóa đơn vào ô tìm kiếm.
2. Chọn **Tất cả trạng thái**, **Thành công**, **Đang xử lý** hoặc **Thất bại**. Nếu có nhiều trang, dùng **Trước** và **Sau**.
3. Nhấn mã giao dịch hoặc mũi tên cuối dòng để mở **Chi tiết giao dịch**. Kiểm tra số tiền, mã hóa đơn, phương thức, trạng thái và thời gian thanh toán theo giờ Việt Nam.

Bạn có thể chọn **Xem giao dịch** ngay trong hóa đơn đã trả. Nếu thấy **Giao dịch đang xử lý**, mở để xem chi tiết và chờ đối soát. Dấu “—” ở cột thời gian cho biết chưa có thời điểm thanh toán hợp lệ.

### 3.8 Báo hỏng và theo dõi bảo trì

**Gửi yêu cầu.** Sau khi ban quản lý xác nhận nhận phòng, bạn có thể báo sự cố thuộc vị trí đang ở.

1. Mở **Bảo trì → Thêm yêu cầu bảo trì**. Trong cửa sổ **Gửi yêu cầu bảo trì**, chọn **Vị trí** là khu vực chung của tòa nhà, phòng hoặc giường của mình.
2. Chọn **Hạng mục** gồm **Điện**, **Nước**, **Internet**, **Nội thất** hoặc **Khác**. Nhập **Tiêu đề** và **Mô tả**, nêu rõ vị trí, thiết bị và hiện tượng gặp phải.
3. Nhấn **Gửi yêu cầu**. Kiểm tra số phiếu, vị trí và trạng thái **Mới tạo** trong danh sách.

![Danh sách bảo trì của sinh viên sau khi báo hỏng đèn](../evidence/week-04/frontend/20-student-maintenance-request.jpg)

*Hình 9. Phiếu số 5 của phòng 409 vừa được ghi nhận.*

**Theo dõi kết quả.** Bạn chỉ xem được các phiếu do chính mình gửi, kể cả khi đã trả phòng.

1. Vào **Bảo trì → Làm mới**. Tìm theo số phiếu, tiêu đề hoặc vị trí. Có thể lọc **Mới tạo**, **Đang xử lý**, **Đã xử lý** hoặc **Đã đóng**.
2. Nhấn tiêu đề ở cột **Yêu cầu**. Xem **Người xử lý**, **Kết quả** và **Chi phí** nếu đã được cập nhật.
3. Nếu kết quả chưa đúng thực tế, cung cấp số phiếu cho ban quản lý. Sinh viên không thể tự sửa, đóng hoặc xóa phiếu.

![Chi tiết phiếu đã xử lý với kết quả thay bóng đèn và chi phí](../evidence/week-04/frontend/22-student-maintenance-result.jpg)

*Hình 10. Sinh viên mở lại phiếu số 5 để kiểm tra kết quả và chi phí sửa chữa.*

[Trở về mục lục](#mục-lục)
