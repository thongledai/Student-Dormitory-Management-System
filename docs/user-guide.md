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
   - [Đăng nhập và quyền truy cập](#51-đăng-nhập-và-quyền-truy-cập) · [Hồ sơ và nghiệp vụ](#52-hồ-sơ-phòng-ở-và-nghiệp-vụ-quản-lý) · [Thanh toán gián đoạn](#53-thanh-toán-bị-gián-đoạn) · [Kết nối](#54-kết-nối-và-phản-hồi-của-hệ-thống)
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

1. Sau khi đăng nhập, chọn **Thông tin cá nhân** ở thanh bên hoặc nhấn tên hoặc ảnh đại diện ở góc trên bên phải rồi chọn **Thông tin cá nhân**.
2. Kiểm tra họ tên, vai trò, email và thông tin liên hệ. Sinh viên có thể xem thêm mã sinh viên, khoa, lớp và phòng nếu đã có dữ liệu.
3. Chọn **Chỉnh sửa**, sửa **Họ tên** hoặc **Điện thoại**, rồi chọn **Lưu thông tin**. Nếu đã có số điện thoại, hãy nhập số thay thế khi cần đổi.
4. Khi thấy thông báo “Đã lưu thay đổi.”, kiểm tra lại thông tin vừa cập nhật.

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
2. Chọn một **Hạng mục** trong danh sách **Điện**, **Nước**, **Internet**, **Nội thất** hoặc **Khác**. Nhập **Tiêu đề** và **Mô tả**, nêu rõ vị trí, thiết bị và hiện tượng gặp phải.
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

## 4. Hướng dẫn dành cho quản trị viên và nhân viên

Các mục trong phần này dùng cho **ADMIN** và **STAFF**, trừ thao tác ghi rõ chỉ dành cho **ADMIN**. Để tiếp nhận một sinh viên mới, hãy kiểm tra tài khoản và hồ sơ, chuẩn bị giường hoạt động, duyệt đơn rồi xác nhận nhận phòng khi sinh viên đến.

### 4.1 Tổng quan và thống kê

Mở **Tổng quan** sau khi đăng nhập để kiểm tra sức chứa hiện tại và số lượt nhận phòng theo thời gian.

1. Đọc bốn chỉ số **Sinh viên lưu trú**, **Tổng số phòng**, **Chỗ có thể đăng ký** và **Tỷ lệ lấp đầy**. Tỷ lệ lấp đầy tính bằng số người đang ở chia cho tổng sức chứa của tất cả các phòng. Người mới giữ chỗ chưa được tính là đang ở.
2. Tại **Lượt nhận phòng**, chọn năm hiện tại hoặc một trong 5 năm trước. Đưa chuột lên từng tháng để đọc số lượt thực tế. Bộ chọn năm chỉ thay đổi biểu đồ này.
3. Xem **Trạng thái phòng** để phân biệt số phòng **Hết chỗ**, **Còn chỗ** và **Tạm ngưng**. Muốn biết còn bao nhiêu giường, xem mục [kiểm tra chỗ trống](#46-kiểm-tra-tình-trạng-phòng-và-chỗ-trống).
4. Trong **Sinh viên gần đây**, nhấn tên để xem hồ sơ hoặc **Xem tất cả** để mở danh sách **Sinh viên**.

![Bốn chỉ số trên trang Tổng quan của quản trị viên](../evidence/week-04/frontend/30-frontend-online-dashboard-api.png)

*Hình 11. Bốn chỉ số ở phần trên phản ánh tình trạng ký túc xá tại thời điểm chụp. Không cần mở công cụ trình duyệt ở phần dưới để xem thống kê.*

### 4.2 Tạo tài khoản và phân quyền

**Chỉ ADMIN.** Mỗi người cần một địa chỉ email riêng. Tạo tài khoản trước khi liên kết hồ sơ sinh viên.

1. Vào **Tài khoản**. Tìm theo tên hoặc email để tránh tạo trùng. Dùng **Tất cả vai trò** để lọc, nhấn tên để xem chi tiết.
2. Chọn **Thêm tài khoản**. Điền **Họ tên**, **Email**, **Điện thoại** nếu có và chọn **Vai trò** là **Quản trị viên**, **Nhân viên** hoặc **Sinh viên**.
3. Nhập **Mật khẩu ban đầu** từ 12 đến 128 ký tự. Chọn **Lưu thông tin** rồi kiểm tra vai trò và trạng thái **Hoạt động** trong bảng.
4. Bàn giao thông tin đăng nhập qua kênh riêng. Với tài khoản sinh viên, tiếp tục [tạo hồ sơ](#44-quản-lý-hồ-sơ-sinh-viên).

**Thay đổi thông tin hoặc quyền.** Tại dòng tài khoản khác, nhấn biểu tượng bút **Chỉnh sửa**, sửa thông tin hoặc chọn lại **Vai trò**, sau đó nhấn **Lưu thông tin**. Kiểm tra vai trò mới trong bảng. Khi ADMIN cập nhật tài khoản của người khác, các phiên cũ của tài khoản đó bị thu hồi. Đề nghị người dùng đăng nhập lại.

Không thể tự đổi vai trò, tự khóa tài khoản hoặc chuyển tài khoản đã gắn hồ sơ sinh viên sang vai trò khác. Ô **Mật khẩu ban đầu** chỉ xuất hiện khi tạo mới.

### 4.3 Khóa và mở khóa tài khoản

**Chỉ ADMIN.** Dùng khi cần tạm ngừng hoặc khôi phục quyền đăng nhập của người khác mà vẫn giữ hồ sơ.

1. Vào **Tài khoản**, tìm và đối chiếu email của người cần xử lý.
2. Tại cột **Thao tác**, chọn biểu tượng ổ khóa **Khóa tài khoản** hoặc **Mở khóa** tùy trạng thái hiện tại.
3. Đọc lại tên người dùng trong hộp thoại, chọn **Xác nhận** và kiểm tra cột **Trạng thái**.

Tài khoản **Đã khóa** không thể đăng nhập. Phiên cũ bị từ chối ở yêu cầu tiếp theo. Sau khi mở khóa, trạng thái trở về **Hoạt động** và người dùng cần đăng nhập lại.

### 4.4 Quản lý hồ sơ sinh viên

**Tạo và liên kết.** ADMIN hoặc STAFF cần một tài khoản **Sinh viên** đang hoạt động, chưa có hồ sơ và một MSSV chưa được dùng.

1. Mở **Sinh viên → Thêm sinh viên**. Tại **Tài khoản sinh viên**, đối chiếu cả họ tên và email rồi chọn đúng người.
2. Nhập **Mã sinh viên** và chọn **Giới tính**. Bổ sung **Khoa**, **Lớp**, **Ngày sinh**, **Địa chỉ**, **Người liên hệ khẩn cấp** và **Số điện thoại khẩn cấp** nếu có. Ngày sinh phải trước ngày hiện tại.
3. Chọn **Lưu thông tin**. Tìm lại bằng MSSV và nhấn tên để kiểm tra hồ sơ đã liên kết. Sinh viên có thể dùng tài khoản này để đăng ký nếu đáp ứng các điều kiện lưu trú.

**Tra cứu và sửa.** Trong **Sinh viên**, tìm theo họ tên, MSSV hoặc phòng, lọc theo khoa và dùng **Trước** hoặc **Sau** để chuyển trang. Chọn **Chỉnh sửa** ở dòng cần sửa, cập nhật dữ liệu rồi nhấn **Lưu thông tin**.

Biểu mẫu sửa không cho đổi tài khoản đã liên kết. Phòng ở được cập nhật qua hợp đồng. Khi sinh viên đã giữ chỗ hoặc đang ở, không thể đổi giới tính trong hồ sơ.

### 4.5 Quản lý tòa nhà, loại phòng, phòng và giường

Mở **Cơ sở vật chất**. Tòa nhà và loại phòng phải có trước khi tạo phòng. Sau khi tạo phòng, cần thêm từng giường để mở chỗ đăng ký.

| Thẻ và nút tạo | Thao tác trước khi chọn **Lưu thay đổi** | Kết quả cần kiểm tra |
|---|---|---|
| **Tòa nhà → Thêm tòa nhà** | Nhập **Mã tòa nhà** duy nhất, **Tên tòa nhà**, **Địa chỉ** nếu có. Chọn **Hoạt động** hoặc **Ngừng sử dụng**. | Tòa xuất hiện trong danh sách và trong ô chọn khi thêm phòng. |
| **Loại phòng → Thêm loại phòng** | Nhập **Tên loại phòng** chưa trùng, **Sức chứa mặc định** từ 1 trở lên, **Giá mặc định (đ/tháng)** không âm và **Mô tả** nếu có. | Loại phòng hiển thị sức chứa và đơn giá tháng mặc định. |
| **Phòng → Thêm phòng** | Chọn **Tòa nhà**, **Loại phòng**. Nhập **Số phòng** duy nhất trong tòa và **Tầng** từ 0 trở lên. Chọn **Giới tính**, **Trạng thái**. Có thể để trống **Sức chứa** và **Tiền phòng (đ/tháng)** để lấy mặc định. | Phòng mới xuất hiện với giá và sức chứa đã chọn. Nếu chưa có giường, số chỗ đăng ký bằng 0. |
| **Giường → Thêm giường** | Chọn **Phòng**, nhập **Số giường** chưa dùng trong phòng và đặt **Trạng thái**. Lặp lại cho từng giường cần tạo. | Giường xuất hiện đúng phòng. Giường hoạt động và còn trống có thể được phân khi phòng và tòa cùng hoạt động. |

![Biểu mẫu thêm phòng với lựa chọn tòa nhà và loại phòng](../evidence/week-04/frontend/12a-add-room-form.png)

*Hình 12. Khi tạo phòng 409, người quản lý kiểm tra sức chứa, giá tháng và quy định giới tính.*

![Biểu mẫu thêm một giường vào phòng đã chọn](../evidence/week-04/frontend/13a-add-bed-to-room-form.png)

*Hình 13. Chọn đúng phòng trước khi lưu giường. Không thể chuyển một giường đã tạo sang phòng khác.*

**Xem và sửa.** Chọn đúng thẻ, tìm bản ghi rồi nhấn tên hoặc số ở cột đầu để xem chi tiết. Nhấn **Chỉnh sửa** ở cột **Thao tác**, cập nhật các trường cần thiết rồi chọn **Lưu thay đổi**. Khi có nút **Lưu toàn bộ**, chỉ dùng sau khi đã kiểm tra cả những trường không sửa. Chọn **Quay lại** nếu muốn bỏ qua.

**Tạm ngừng tiếp nhận.** Trong **Chỉnh sửa**, chuyển **Trạng thái** sang **Ngừng sử dụng** hoặc chọn **Bảo trì** đối với phòng, giường. Lưu và kiểm tra lại số chỗ. Giường đang ở hoặc đã giữ chỗ phải duy trì trạng thái **Hoạt động**.

**Xóa bản ghi (chỉ ADMIN).** Chọn biểu tượng thùng rác **Xóa**, kiểm tra thông tin rồi nhấn **Xác nhận xóa**. Bản ghi được loại khỏi danh sách nếu các ràng buộc cho phép. Không thể hoàn tác. Nếu tòa nhà đã có phòng, hãy cân nhắc **Ngừng sử dụng** để giữ lịch sử.

<details>
<summary>Xem biểu mẫu tòa nhà, loại phòng và xác nhận xóa</summary>

![Biểu mẫu nhập mã và tên tòa nhà](../evidence/week-04/frontend/08a-create-building-form.png)

*Hình 14. Thêm tòa nhà với mã riêng và trạng thái hoạt động.*

![Biểu mẫu nhập thông số mặc định của loại phòng](../evidence/week-04/frontend/11a-add-room-type-form.png)

*Hình 15. Sức chứa và giá mặc định được dùng khi tạo phòng mà không nhập giá trị riêng.*

![Hộp thoại xác nhận xóa tòa nhà](../evidence/week-04/frontend/10a-delete-building-confirmation.png)

*Hình 16. Quản trị viên kiểm tra mã và tên tòa trước khi xác nhận xóa.*

</details>

### 4.6 Kiểm tra tình trạng phòng và chỗ trống

1. Chọn **Cơ sở vật chất → Phòng → Làm mới**. Đọc **Tổng số phòng**, **Đang ở**, **Đã giữ chỗ** và **Chỗ còn nhận đăng ký**. Các số liệu đầu trang tính cho toàn bộ phòng, kể cả khi đang lọc bảng.
2. Tìm theo tòa, số phòng hoặc loại phòng. Cột **Chỗ đăng ký** hiển thị số chỗ còn nhận trên sức chứa. Nhấn tên phòng để xem **Đang ở**, **Đã giữ** và **Có thể đăng ký**.
3. Mở thẻ **Giường**, tìm theo phòng. So sánh **Tình trạng** (còn trống, đã giữ, đang ở) với **Trạng thái** (hoạt động, bảo trì, ngừng sử dụng).

Nếu số chỗ thấp hơn dự kiến, kiểm tra cả trạng thái tòa, phòng và từng giường. Một phòng sức chứa bốn người nhưng mới có một giường hoạt động còn trống chỉ có thể nhận thêm tối đa một người.

### 4.7 Đăng ký hộ sinh viên

Áp dụng khi sinh viên đã có hồ sơ, chưa có đơn chờ, chưa giữ chỗ và chưa ở theo hợp đồng hiện hành.

1. Mở **Duyệt lưu trú → Đăng ký hộ**. Chọn **Sinh viên** theo MSSV và họ tên.
2. Chọn **Phòng** trong danh sách còn chỗ phù hợp. Chọn **Ngày bắt đầu** và **Ngày kết thúc**. Ngày kết thúc phải sau ngày bắt đầu. Điền **Ghi chú** nếu cần.
3. Chọn **Gửi đơn**. Kiểm tra thẻ đơn vừa tạo ở trạng thái **Chờ duyệt**. Việc đăng ký hộ vẫn cần bước xét duyệt.

### 4.8 Duyệt đơn và phân giường

1. Vào **Duyệt lưu trú → Làm mới**. Lọc **Chờ duyệt** hoặc tìm theo mã đơn, tên, MSSV, phòng hay mã hợp đồng.
2. Chọn **Chi tiết lưu trú** để kiểm tra người đăng ký, phòng, thời gian và ghi chú. Đóng cửa sổ để trở về thẻ đơn.
3. Chọn một trong các thao tác sau và kiểm tra trạng thái sau khi lưu.

| Quyết định | Cách xác nhận | Kết quả |
|---|---|---|
| Chấp thuận | Chọn **Duyệt và phân giường**, kiểm tra lại phòng và thời hạn rồi nhấn **Xác nhận**. | Đơn **Đã duyệt**. Hệ thống tự chọn giường trống và tạo hợp đồng **Đã giữ chỗ**. |
| Từ chối | Chọn **Từ chối đơn**, nhập **Lý do từ chối** từ 1 đến 500 ký tự rồi nhấn **Xác nhận**. | Đơn **Bị từ chối**. Sinh viên xem được lý do. |
| Dừng xử lý | Chọn **Hủy đơn → Xác nhận**. | Đơn **Đã hủy**, không thể duyệt lại. |

Nếu hết giường khi duyệt, đơn vẫn chờ xử lý. Chỉ khi thấy thông báo “Đơn đã duyệt chưa có hợp đồng.” mới dùng **Tạo hợp đồng → Xác nhận** để hệ thống kiểm tra chỗ và tạo hợp đồng còn thiếu.

![Đơn đã duyệt cùng giường được phân và hợp đồng giữ chỗ](../evidence/week-03/frontend/10-react-registration-approval.png)

*Hình 17. Đơn số 11 đã được duyệt. Giường 2 được giữ cho hợp đồng số 7, sinh viên chưa nhận phòng.*

### 4.9 Quản lý hợp đồng, nhận và trả phòng

Trong **Duyệt lưu trú**, tìm đơn đã có hợp đồng. Mở **Chi tiết lưu trú** để đối chiếu mã hợp đồng, giường, thời hạn, đơn giá tháng và ngày nhận hoặc trả phòng nếu đã ghi nhận. Đóng chi tiết và thao tác trên thẻ đơn theo **trạng thái hợp đồng**.

| Khi nào thực hiện | Nút trên thẻ đơn | Kết quả sau khi chọn **Xác nhận** |
|---|---|---|
| **Đã giữ chỗ**, sinh viên đến nhận phòng, tòa và phòng đang hoạt động | **Xác nhận nhận phòng** | Ghi thời điểm hiện tại, chuyển sang **Đang lưu trú** và cho phép lập hóa đơn. |
| **Đã giữ chỗ**, sinh viên không nhận phòng | **Hủy giữ chỗ** | Hợp đồng chuyển sang **Đã hủy**, giường được giải phóng. |
| **Đang lưu trú**, sinh viên đã bàn giao phòng | **Xác nhận trả phòng** | Ghi thời điểm trả, chuyển sang **Đã kết thúc** và giải phóng giường. |

Kiểm tra đúng sinh viên và giường trước khi xác nhận. Đơn có thể vẫn ghi **Đã duyệt** sau khi hợp đồng kết thúc. Muốn biết sinh viên còn ở hay không, đọc trạng thái hợp đồng bên dưới.

![Hợp đồng sau khi xác nhận nhận phòng](../evidence/week-03/frontend/12-react-contract-check-in.png)

*Hình 18. Hợp đồng số 7 đã chuyển từ Đã giữ chỗ sang Đang lưu trú.*

![Chi tiết đơn đã duyệt kèm hợp đồng đã kết thúc](../evidence/week-04/frontend/24-checkout-and-contract-termination.jpg)

*Hình 19. Ở một lượt trả phòng khác, đơn số 12 vẫn ghi Đã duyệt, còn hợp đồng số 8 đã kết thúc.*

[Trở về mục lục](#mục-lục)

### 4.10 Quản lý đơn giá điện nước

Thiết lập đơn giá trước khi ghi chỉ số của từng dịch vụ. ADMIN và STAFF đều có thể thêm và sửa giá.

1. Vào **Điện nước → Đơn giá**. Lọc **Điện** hoặc **Nước**, kiểm tra các mốc **Hiệu lực từ** đã có.
2. Chọn **Thêm đơn giá**. Chọn **Dịch vụ**, **Hiệu lực từ tháng** và nhập **Đơn giá** không âm theo đồng/kWh với điện hoặc đồng/m³ với nước. Có thể nhập tối đa hai chữ số thập phân.
3. Nhấn **Lưu thay đổi**. Kiểm tra dịch vụ, tháng và giá trên dòng mới. Giá áp dụng từ ngày đầu tháng đã chọn đến khi có mức mới của cùng dịch vụ.

Để sửa giá, chọn **Chỉnh sửa** rồi **Lưu thay đổi**. Dịch vụ và tháng hiệu lực không sửa được. Nếu đổi giá cho kỳ tiếp theo, hãy thêm mốc mới. Không thêm mốc làm thay đổi giá áp dụng cho chỉ số đã ghi. Chỉ ADMIN có thể chọn **Xóa → Xác nhận xóa** với đơn giá chưa bị ràng buộc bởi chỉ số đã ghi.

![Danh sách đơn giá điện áp dụng từ tháng 12 năm 2026](../evidence/week-04/frontend/16c-electricity-and-water-rates.jpg)

*Hình 20. Danh sách minh họa một mức giá điện 2.000 đồng/kWh. Đơn giá nước được khai báo riêng.*

### 4.11 Ghi chỉ số điện nước

Mỗi phòng chỉ có một bản ghi cho mỗi dịch vụ trong một tháng. Cần có phòng và đơn giá đã có hiệu lực trong kỳ.

1. Mở **Điện nước → Chỉ số và phân bổ**. Tìm phòng và lọc dịch vụ để kiểm tra kỳ trước.
2. Chọn **Thêm chỉ số**. Chọn **Phòng**, **Dịch vụ** và **Tháng ghi chỉ số**.
3. Nhập **Chỉ số cũ** và **Chỉ số mới** không âm, tối đa ba chữ số thập phân. Chỉ số mới phải bằng hoặc lớn hơn chỉ số cũ. Nếu có kỳ trước, lấy chỉ số mới của kỳ đó làm chỉ số cũ.
4. Chọn **Lưu thay đổi**. Nhấn tên phòng trên dòng vừa ghi để kiểm tra đơn giá và tổng tiền. Lặp lại với dịch vụ còn lại.

**Tiêu thụ** bằng chỉ số mới trừ chỉ số cũ. **Thành tiền** bằng lượng tiêu thụ nhân với đơn giá gần nhất có hiệu lực trong tháng, làm tròn đến đồng.

Khi chưa phân bổ, dùng **Chỉnh sửa → Lưu thay đổi** để sửa hai chỉ số và bảo đảm khớp cả kỳ sau nếu có. Không đổi phòng, dịch vụ hoặc tháng trên bản ghi cũ. Chỉ ADMIN được **Xóa → Xác nhận xóa** kỳ cuối chưa phân bổ của phòng và dịch vụ đó.

![Bảng chỉ số điện có cột tiêu thụ, thành tiền và nút Phân bổ](../evidence/week-04/frontend/17c-electricity-readings.jpg)

*Hình 21. Ở cột Tiêu thụ, 50.000 kWh là 50 kWh với ba chữ số thập phân. Tiền điện phòng 409 bằng 50 × 2.000 = 100.000 đồng.*

### 4.12 Phân bổ chi phí theo hợp đồng

Sau khi ghi chỉ số, hãy chia tiền cho các hợp đồng của đúng phòng. Cả thời hạn hợp đồng và thời gian ở thực tế đều phải có phần giao với tháng tính phí. Hợp đồng đang ở hoặc đã kết thúc có thể đủ điều kiện. Hợp đồng chỉ giữ chỗ chưa được tính.

1. Tại **Điện nước → Chỉ số và phân bổ**, chọn **Phân bổ** trên dòng đúng phòng, tháng và dịch vụ.
2. Đối chiếu tổng tiền điện hoặc nước của phòng và danh sách hợp đồng. Chọn **Chia đều** hoặc nhập số tiền nguyên theo đồng cho từng hợp đồng. Nhập **0** cho hợp đồng không chịu phí.
3. Kiểm tra **Đã chia** và **Chênh lệch**. Khi chênh lệch bằng 0 và mọi dòng đều có giá trị, chọn **Lưu phân bổ**. Nếu đã chia trước đó, nút là **Cập nhật phân bổ**.
4. Trong **Đã lưu phân bổ**, kiểm tra số tiền từng hợp đồng rồi nhấn **Hoàn tất**. Mở lại hóa đơn đúng kỳ để đối chiếu khoản điện hoặc nước.

> Mỗi lần lưu thay thế toàn bộ phần chia của chỉ số đang chọn. Chỉ số sau đó bị khóa. Hệ thống cập nhật khoản phí tương ứng trên các hóa đơn chưa thanh toán và bỏ qua hóa đơn đã hủy. Nếu chưa có hóa đơn, cần [lập hóa đơn](#413-lập-sửa-và-hủy-hóa-đơn) riêng.

![Kết quả phân bổ tiền điện phòng 409 theo hợp đồng](../evidence/week-04/frontend/18-allocate-electricity-costs-by-contract.jpg)

*Hình 22. Kết quả đã lưu cho hợp đồng số 8 của phòng 409 là 100.000 đồng tiền điện.*

![Chi tiết hóa đơn sau khi nhận chi phí điện đã phân bổ](../evidence/week-04/frontend/19-invoice-updated-after-electricity-allocation.jpg)

*Hình 23. Từ phía sinh viên, hóa đơn số 7 của hợp đồng số 8 có 600.000 đồng tiền phòng và 100.000 đồng tiền điện, tổng cộng 700.000 đồng.*

### 4.13 Lập, sửa và hủy hóa đơn

**Lập hóa đơn.** Mở **Duyệt lưu trú** và tìm hợp đồng **Đang lưu trú** hoặc **Đã kết thúc**. Mỗi hợp đồng chỉ có một hóa đơn cho mỗi tháng, kể cả hóa đơn đã hủy.

1. Trên thẻ đơn, chọn **Xem hóa đơn → Lập hóa đơn**. Kiểm tra số hợp đồng và tiền phòng lấy từ đơn giá tháng của hợp đồng.
2. Chọn **Tháng hóa đơn** trong khoảng từ tháng bắt đầu đến tháng kết thúc hợp đồng. Đặt **Hạn thanh toán** từ ngày đầu của tháng hóa đơn trở đi.
3. Để trống **Tiền điện** và **Tiền nước** để lấy mức đã phân bổ. Nếu chưa phân bổ, khoản để trống bằng 0 và có thể nhập tay khi cần. Nhập **Phí khác** nếu có. Các khoản phí phải là số nguyên không âm và tổng phải lớn hơn 0 đồng.
4. Chọn **Xác nhận lập hóa đơn**. Kiểm tra hóa đơn **Chưa thanh toán** vừa xuất hiện, mở **Chi tiết hóa đơn** để đối chiếu mã, kỳ, hạn và từng khoản phí.

**Điều chỉnh hoặc hủy.** Chỉ áp dụng khi hóa đơn chưa thanh toán và chưa có giao dịch đang xử lý hoặc thành công. Từ **Duyệt lưu trú → Xem hóa đơn → Chi tiết hóa đơn**, chọn đúng thao tác.

| Nhu cầu | Các bước | Kết quả |
|---|---|---|
| Sửa hạn hoặc số tiền | Chọn **Sửa hóa đơn**, cập nhật hạn hoặc các khoản phí, chọn **Lưu thay đổi**. | Hệ thống tính lại tổng. Tiền điện và nước phải khớp phần đã phân bổ. |
| Ngừng thu hóa đơn | Chọn **Hủy hóa đơn**, kiểm tra lại mã và kỳ rồi nhấn **Xác nhận hủy**. | Hóa đơn chuyển sang **Đã hủy**. Sinh viên không thể thanh toán và ban quản lý không thể lập lại cùng kỳ. |

Nếu chỉ sai số tiền, hãy sửa hóa đơn để giữ nguyên kỳ thu.

![Cảnh báo khi chọn lại kỳ hóa đơn đã tồn tại](../evidence/week-03/frontend/14-react-duplicate-invoice-validation.png)

*Hình 24. SDMS chặn việc lập thêm hóa đơn cho cùng hợp đồng và tháng.*

### 4.14 Đối soát thanh toán

1. Vào **Thanh toán**. Với ADMIN và STAFF, trang có tiêu đề **Đối soát thanh toán**. Chọn **Làm mới**.
2. Trong **Lịch sử giao dịch**, tìm theo mã giao dịch hoặc mã hóa đơn do sinh viên cung cấp. Lọc trạng thái, nhấn mã hoặc mũi tên cuối dòng.
3. Đối chiếu mã hóa đơn, tháng, số hợp đồng, số tiền, trạng thái và thời gian với **Duyệt lưu trú → Xem hóa đơn** của hợp đồng đó.

Khi giao dịch **Thành công**, hóa đơn tương ứng phải ghi **Đã thanh toán** với cùng số tiền. Nếu chưa khớp, ghi lại mã để kiểm tra. ADMIN và STAFF chỉ tra cứu trên trang này, không trả thay sinh viên hoặc tự sửa trạng thái giao dịch.

![Danh sách giao dịch trên trang Đối soát thanh toán](../evidence/week-04/frontend/05-payment-review.png)

*Hình 25. Ban quản lý lọc giao dịch thành công để đối chiếu với hóa đơn.*

### 4.15 Tiếp nhận và xử lý bảo trì

**Tiếp nhận.** Mở **Bảo trì → Làm mới**, lọc **Mới tạo** và nhấn tiêu đề để xem người báo, vị trí và mô tả. Đóng chi tiết, chọn **Chỉnh sửa** trên dòng cần xử lý.

1. Chọn **Ưu tiên** là **Thấp**, **Vừa** hoặc **Cao**. Phân công theo vai trò đăng nhập.

   | Vai trò | Cách phân công |
   |---|---|
   | **ADMIN** | Chọn một quản trị viên hoặc nhân viên từ danh sách **Người xử lý**. |
   | **STAFF** | Nhấn **Tôi nhận xử lý** để điền ID của mình hoặc nhập **ID người xử lý** thuộc tài khoản nhân viên hay quản trị viên. |

2. Chuyển **Trạng thái** sang **Đang xử lý**, chọn **Lưu thay đổi**, rồi mở lại phiếu để kiểm tra người nhận.
3. Khi đã sửa xong, chọn **Chỉnh sửa**, nhập **Kết quả xử lý** và **Chi phí sửa chữa (đ)** nếu có. Chọn **Đã xử lý → Lưu thay đổi**. Người báo có thể mở lại phiếu để xem kết quả.
4. Khi cần kết thúc theo dõi, chọn **Chỉnh sửa**, chuyển sang **Đã đóng** và lưu. Phiếu đã đóng không thể mở lại.

**Tạo phiếu trực tiếp.** Nếu chưa có phiếu, chọn **Thêm yêu cầu bảo trì**. Chọn **Tòa nhà**, để **Khu vực chung** hoặc chọn **Phòng**. Khi đã chọn phòng, có thể chọn **Giường** và **Hợp đồng** phù hợp. Điền hạng mục, tiêu đề, mô tả, mức ưu tiên và trạng thái rồi nhấn **Gửi yêu cầu**. Kiểm tra phiếu mới trong danh sách.

Chỉ ADMIN có thể dùng **Xóa → Xác nhận xóa** nếu dữ liệu cho phép. Để giữ lịch sử, dùng **Đã đóng** khi hoàn tất. Việc cập nhật phiếu không tự thay đổi trạng thái phòng, giường hoặc cộng chi phí sửa chữa vào hóa đơn.

![Chi tiết phiếu bảo trì đã xử lý ở phía quản trị viên](../evidence/week-04/frontend/21-admin-maintenance-resolution.jpg)

*Hình 26. Phiếu số 5 hiển thị vị trí, mức ưu tiên, trạng thái và người xử lý ở phía quản trị viên.*

### 4.16 Kiểm tra kết nối hệ thống

ADMIN và STAFF có thể kiểm tra kết nối khi website mở được nhưng dữ liệu không tải.

1. Mở **Thông tin cá nhân → Kiểm tra kết nối**.
2. Trong cửa sổ **Kết nối hệ thống**, kiểm tra **Ứng dụng**, **Phiên bản**, **API** và **Cơ sở dữ liệu**.
3. Nếu **API** là **UP** và **Cơ sở dữ liệu** là **CONNECTED**, kết nối cơ bản hoạt động tại thời điểm kiểm tra. Nếu có thông báo lỗi, xem [cách xử lý sự cố kết nối](#54-kết-nối-và-phản-hồi-của-hệ-thống).

![Kết quả kiểm tra API và cơ sở dữ liệu trên website trực tuyến](../evidence/week-04/frontend/31-frontend-online-api-health.png)

*Hình 27. Cửa sổ Kết nối hệ thống trên bản SDMS triển khai trực tuyến.*

[Trở về mục lục](#mục-lục)

## 5. Xử lý lỗi thường gặp

Nếu thao tác lưu, duyệt hoặc thanh toán bị ngắt giữa chừng, hãy kiểm tra bản ghi trước khi làm lại. Mất phản hồi trên màn hình chưa đủ để kết luận thao tác thất bại.

### 5.1 Đăng nhập và quyền truy cập

| Dấu hiệu | Cách xử lý |
|---|---|
| **Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa.** | Kiểm tra email, Caps Lock, bộ gõ và mật khẩu vừa đổi. Thông báo này dùng chung cho nhiều nguyên nhân. Nếu vẫn không vào được, nhờ ADMIN kiểm tra trạng thái. |
| ADMIN xác nhận tài khoản **Đã khóa** | Đề nghị ADMIN [mở khóa](#43-khóa-và-mở-khóa-tài-khoản). Đăng nhập lại sau khi tài khoản trở về **Hoạt động**. |
| **Phiên đã hết hạn** hoặc phiên bị thu hồi | Đăng nhập lại. Nếu vừa đổi mật khẩu, dùng mật khẩu mới. Nếu vừa được đổi vai trò, kiểm tra lại menu. |
| **Bạn không có quyền thực hiện thao tác này.** hoặc thiếu mục trên menu | Kiểm tra vai trò và [bảng phân quyền](#quyền-trên-giao-diện). Nếu vai trò chưa đúng, liên hệ ADMIN. |
| Không đổi được mật khẩu | Kiểm tra mật khẩu hiện tại, độ dài mật khẩu mới và hai lần nhập. Mật khẩu mới phải khác mật khẩu đang dùng. |
| Không thấy tài khoản khi thêm sinh viên | Kiểm tra tài khoản có vai trò **Sinh viên**, đang hoạt động và chưa gắn với hồ sơ nào. Tìm lại MSSV trong **Sinh viên** trước khi tạo mới. |

### 5.2 Hồ sơ, phòng ở và nghiệp vụ quản lý

| Tình huống | Cách xử lý |
|---|---|
| Không lưu được tài khoản hoặc hồ sơ | Kiểm tra email, MSSV trùng, ngày sinh và trường bắt buộc. Nếu đã có hợp đồng giữ chỗ hoặc đang ở, giữ nguyên giới tính và nhờ ban quản lý kiểm tra hồ sơ. |
| **Đăng ký** bị mờ, **Không phù hợp giới tính** hoặc **Không nhận đăng ký** | Đọc cảnh báo đầu trang. Kiểm tra hồ sơ, đơn chờ và hợp đồng hiện tại. Nếu phòng không phù hợp, chọn phòng khác. |
| Phòng hết chỗ hoặc không còn giường trống | Nhấn **Làm mới** và lọc **Chỉ phòng còn chỗ**. Nếu đang có đơn chờ, kiểm tra đơn trước khi đăng ký phòng khác. Ban quản lý kiểm tra [giường hoạt động và chỗ đã giữ](#46-kiểm-tra-tình-trạng-phòng-và-chỗ-trống). |
| Đơn đã xử lý hoặc trạng thái hợp đồng đã thay đổi | Nhấn **Làm mới**, mở lại **Chi tiết lưu trú** rồi dùng thao tác còn phù hợp. Chỉ nhận phòng từ hợp đồng đã giữ chỗ và chỉ trả phòng từ hợp đồng đang lưu trú. |
| Không thêm được giường hoặc không giảm được sức chứa | Đếm cả giường bảo trì và ngừng sử dụng. Số giường đã tạo không được vượt sức chứa. Không ngừng sử dụng giường đang ở hoặc đã giữ chỗ. |
| Không lưu hoặc xóa được bản ghi | Kiểm tra mã tòa, tên loại phòng, số phòng trong tòa, số giường trong phòng và dữ liệu đang liên kết. Chọn **Làm mới** nếu người khác vừa cập nhật. |
| Không ghi được chỉ số | Kiểm tra đơn giá hiệu lực, phòng, dịch vụ, kỳ đã ghi và tính liên tục với kỳ trước, kỳ sau. Chỉ số đã phân bổ không thể sửa hoặc xóa. |
| Không lưu được phân bổ | Kiểm tra thời gian nhận, trả phòng và kỳ hợp đồng. Điền đủ từng phần để chênh lệch bằng 0. Nếu dữ liệu vừa đổi, đóng và mở lại **Phân bổ**. Không thể thay đổi phí trên hóa đơn đã trả, đang thanh toán hoặc làm tổng tiền về 0. |
| Không thể lập, sửa hoặc hủy hóa đơn | Kiểm tra đã nhận phòng, tháng hợp đồng, hạn thanh toán, số tiền và phần điện nước đã chia. Nếu trùng tháng, mở hóa đơn hiện có. Nếu đang thanh toán, đối soát trước khi xử lý tiếp. |
| Không gửi được yêu cầu bảo trì | Kiểm tra hợp đồng **Đang lưu trú**, chọn vị trí thuộc hợp đồng và nhập đủ tiêu đề, mô tả. Nếu vừa nhận phòng, mở lại **Bảo trì** để cập nhật. |
| Không cập nhật được phiếu | Kiểm tra người xử lý có vai trò ADMIN hoặc STAFF và giường, hợp đồng thuộc đúng phòng. Phiếu **Đã đóng** không thể chuyển lại sang trạng thái khác. |

### 5.3 Thanh toán bị gián đoạn

**Giữ nguyên thẻ trình duyệt đang thanh toán.** Nếu mất mạng hoặc hết thời gian chờ, kết nối lại rồi xử lý theo tình trạng trên màn hình.

| Tình trạng | Thao tác an toàn |
|---|---|
| Cửa sổ xác nhận báo lỗi tạm thời và còn nút **Thử lại** | Nhấn **Thử lại** một lần ngay trong cửa sổ đó. Với lỗi mất phản hồi, hệ thống dùng lại mã yêu cầu cũ để kiểm tra giao dịch đã ghi. |
| Đã đóng cửa sổ hoặc phải đăng nhập lại | Vào **Thanh toán → Làm mới**. Tìm mã hóa đơn trong **Lịch sử giao dịch** và đối chiếu cả trạng thái hóa đơn lẫn giao dịch. |
| **Đã thanh toán** hoặc đã có giao dịch **Thành công** | Chọn **Xem giao dịch**, kiểm tra mã và số tiền. Không gửi lại. Nếu hai trạng thái không khớp, nhờ ban quản lý đối soát. |
| **Đang xử lý** hoặc báo giao dịch trùng | Không tạo giao dịch mới. Làm mới lịch sử và cung cấp mã hóa đơn cho ban quản lý nếu trạng thái chưa rõ. |
| **Thất bại** hoặc không có giao dịch sau khi làm mới | Chỉ thanh toán lại nếu hóa đơn vẫn **Chưa thanh toán**, số tiền đúng, không có giao dịch thành công hay đang xử lý và nút **Thanh toán** còn hiện. |
| Hóa đơn thay đổi hoặc **Đã hủy** | Đóng cửa sổ, tải lại hóa đơn và kiểm tra với ban quản lý. Hóa đơn đã hủy không thanh toán được. |

### 5.4 Kết nối và phản hồi của hệ thống

| Thông báo hoặc dấu hiệu | Cách xử lý |
|---|---|
| **Không nhận được phản hồi từ API** | Kiểm tra Internet và [địa chỉ website](https://dev.d36u7u9egxngnr.amplifyapp.com). Nếu trang đăng nhập mở được nhưng các danh sách không tải, báo ban quản lý kiểm tra kết nối. |
| **Máy chủ phản hồi chậm** | Giao diện dừng chờ sau khoảng 20 giây. Chờ mạng ổn định, kiểm tra danh sách trước khi gửi lại. Với thanh toán, làm theo [mục 5.3](#53-thanh-toán-bị-gián-đoạn). |
| **Không kết nối được cơ sở dữ liệu.** | Tạm dừng ghi dữ liệu. ADMIN hoặc STAFF dùng [Kiểm tra kết nối](#416-kiểm-tra-kết-nối-hệ-thống) nếu còn truy cập được. Báo người phụ trách vận hành nếu lỗi kéo dài hoặc không đăng nhập được. |
| Máy chủ gặp lỗi, phản hồi sai định dạng hoặc không có dữ liệu trả về | Chọn **Thử lại** khi tải danh sách. Nếu vẫn lỗi, ghi nhận thời điểm, tên màn hình, thao tác và thông báo để báo người phụ trách. |
| **Không tìm thấy dữ liệu.** hoặc danh sách trống | Bỏ điều kiện tìm kiếm, đặt lại bộ lọc và làm mới. Kiểm tra đúng tài khoản, mã hồ sơ và phạm vi dữ liệu được phép xem. |

[Trở về mục lục](#mục-lục)

## 6. Lưu ý khi sử dụng

- **Bảo vệ tài khoản.** Dùng mật khẩu riêng, đổi mật khẩu ban đầu sau khi nhận tài khoản và đăng xuất trên máy dùng chung. Không gửi mật khẩu hay dữ liệu phiên cho người hỗ trợ.
- **Bảo vệ thông tin cá nhân.** Dùng dữ liệu giả lập khi thực hành. Khi báo lỗi, chỉ cung cấp thông tin cần đối chiếu qua kênh riêng. Che email, số điện thoại, địa chỉ và thông tin cá nhân trên ảnh chụp.
- **Thanh toán mô phỏng.** SDMS không yêu cầu thông tin ngân hàng, không hỗ trợ trả từng phần, hoàn tiền hay sửa, xóa giao dịch. Kết quả chỉ có giá trị trong hệ thống thực hành.
- **Phạm vi giao diện.** Người dùng chưa thể tự tạo tài khoản, tự khôi phục mật khẩu đã quên, chọn đích danh giường khi đăng ký hay đính kèm ảnh vào phiếu bảo trì. Liên hệ ban quản lý khi cần hỗ trợ.
- **Cập nhật dữ liệu.** Khi nhiều người cùng thao tác, dùng **Làm mới** hoặc mở lại mục tương ứng trước khi xác nhận. Website có thể hiển thị màn hình đăng nhập ngay cả khi dịch vụ xử lý phía sau tạm thời không sẵn sàng.

[Trở về mục lục](#mục-lục) · [Về trang giới thiệu dự án](../README.md)
