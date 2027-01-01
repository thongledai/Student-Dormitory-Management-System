# Hướng dẫn sử dụng chung · Hệ thống quản lý ký túc xá sinh viên (SDMS)

[Mở SDMS trên AWS Amplify](https://dev.d36u7u9egxngnr.amplifyapp.com) · [Giới thiệu dự án](../README.md) · [Xử lý lỗi thường gặp](#3-xử-lý-lỗi-thường-gặp)

Nếu mới sử dụng hệ thống, hãy [đăng nhập](#21-đăng-nhập) rồi chọn tài liệu theo vai trò hiển thị bên dưới tên của bạn.

| Hướng dẫn theo vai trò | Công việc thường dùng |
|---|---|
| [**ADMIN · Quản trị viên**](user-guide-admin.md) | [Cấp tài khoản](user-guide-admin.md#12-tạo-tài-khoản-và-phân-quyền), [mở khóa](user-guide-admin.md#13-khóa-và-mở-khóa-tài-khoản), quản lý ký túc xá và kiểm tra kết nối |
| [**STAFF · Nhân viên**](user-guide-staff.md) | [Duyệt đơn](user-guide-staff.md#32-duyệt-đơn-và-phân-giường), nhận và trả phòng, [lập hóa đơn](user-guide-staff.md#44-lập-sửa-và-hủy-hóa-đơn), xử lý bảo trì |
| [**STUDENT · Sinh viên**](user-guide-student.md) | [Tìm phòng](user-guide-student.md#12-tra-cứu-phòng-và-giường-trống), gửi đơn, [thanh toán](user-guide-student.md#22-thanh-toán-giả-lập) và báo hỏng |

## Mục lục

1. [Giới thiệu và phân quyền](#1-giới-thiệu-và-phân-quyền)
   - [Quyền trên giao diện](#quyền-trên-giao-diện)
2. [Chức năng dùng chung](#2-chức-năng-dùng-chung)
   - [Đăng nhập](#21-đăng-nhập) · [Xem và cập nhật thông tin cá nhân](#22-xem-và-cập-nhật-thông-tin-cá-nhân) · [Đổi mật khẩu](#23-đổi-mật-khẩu) · [Quản lý phiên và đăng xuất](#24-quản-lý-phiên-và-đăng-xuất) · [Xem thông báo](#25-xem-thông-báo)
3. [Xử lý lỗi thường gặp](#3-xử-lý-lỗi-thường-gặp)
   - [Đăng nhập và quyền truy cập](#31-đăng-nhập-và-quyền-truy-cập) · [Kết nối và phản hồi của hệ thống](#32-kết-nối-và-phản-hồi-của-hệ-thống) · [Sự cố theo vai trò](#33-sự-cố-theo-vai-trò)
4. [Lưu ý khi sử dụng](#4-lưu-ý-khi-sử-dụng)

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

### 2.5 Xem thông báo

Sau khi đăng nhập, nhấn biểu tượng chuông ở góc trên bên phải để đọc tối đa 10 thông báo gần nhất của tài khoản. Chấm xanh cho biết có thông báo chưa đọc. Nhấn chuông lần nữa để đóng. Sinh viên cũng xem được thông báo trên **Trang chủ**.

[Trở về mục lục](#mục-lục)

## 3. Xử lý lỗi thường gặp

Nếu thao tác lưu, duyệt hoặc thanh toán bị ngắt giữa chừng, hãy kiểm tra bản ghi trước khi làm lại. Mất phản hồi trên màn hình chưa đủ để kết luận thao tác thất bại.

### 3.1 Đăng nhập và quyền truy cập

| Dấu hiệu | Cách xử lý |
|---|---|
| **Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa.** | Kiểm tra email, Caps Lock, bộ gõ và mật khẩu vừa đổi. Thông báo này dùng chung cho nhiều nguyên nhân. Nếu vẫn không vào được, nhờ ADMIN kiểm tra trạng thái. |
| ADMIN xác nhận tài khoản **Đã khóa** | Đề nghị ADMIN [mở khóa](user-guide-admin.md#13-khóa-và-mở-khóa-tài-khoản). Đăng nhập lại sau khi tài khoản trở về **Hoạt động**. |
| **Phiên đã hết hạn** hoặc phiên bị thu hồi | Đăng nhập lại. Nếu vừa đổi mật khẩu, dùng mật khẩu mới. Nếu vừa được đổi vai trò, kiểm tra lại menu. |
| **Bạn không có quyền thực hiện thao tác này.** hoặc thiếu mục trên menu | Kiểm tra vai trò và [bảng phân quyền](#quyền-trên-giao-diện). Nếu vai trò chưa đúng, liên hệ ADMIN. |
| Không đổi được mật khẩu | Kiểm tra mật khẩu hiện tại, độ dài mật khẩu mới và hai lần nhập. Mật khẩu mới phải khác mật khẩu đang dùng. |

### 3.2 Kết nối và phản hồi của hệ thống

| Thông báo hoặc dấu hiệu | Cách xử lý |
|---|---|
| **Không nhận được phản hồi từ API** | Kiểm tra Internet và [địa chỉ website](https://dev.d36u7u9egxngnr.amplifyapp.com). Nếu trang đăng nhập mở được nhưng các danh sách không tải, báo ban quản lý kiểm tra kết nối. |
| **Máy chủ phản hồi chậm** | Giao diện dừng chờ sau khoảng 20 giây. Chờ mạng ổn định, kiểm tra danh sách trước khi gửi lại. Với thanh toán, làm theo [hướng dẫn khi thanh toán bị gián đoạn](user-guide-student.md#24-thanh-toán-bị-gián-đoạn). |
| **Không kết nối được cơ sở dữ liệu.** | Tạm dừng ghi dữ liệu. [Quản trị viên](user-guide-admin.md#52-kiểm-tra-kết-nối-hệ-thống) hoặc [nhân viên](user-guide-staff.md#52-kiểm-tra-kết-nối-hệ-thống) dùng **Kiểm tra kết nối** nếu còn truy cập được. Báo người phụ trách vận hành nếu lỗi kéo dài hoặc không đăng nhập được. |
| Máy chủ gặp lỗi, phản hồi sai định dạng hoặc không có dữ liệu trả về | Chọn **Thử lại** khi tải danh sách. Nếu vẫn lỗi, ghi nhận thời điểm, tên màn hình, thao tác và thông báo để báo người phụ trách. |
| **Không tìm thấy dữ liệu.** hoặc danh sách trống | Bỏ điều kiện tìm kiếm, đặt lại bộ lọc và làm mới. Kiểm tra đúng tài khoản, mã hồ sơ và phạm vi dữ liệu được phép xem. |

### 3.3 Sự cố theo vai trò

- [Quản trị viên · Kiểm tra hồ sơ, dữ liệu liên kết và các ràng buộc khi xóa](user-guide-admin.md#53-xử-lý-lỗi-nghiệp-vụ)
- [Nhân viên · Kiểm tra lỗi khi xử lý nghiệp vụ](user-guide-staff.md#53-xử-lý-lỗi-nghiệp-vụ)
- [Sinh viên · Kiểm tra lý do không thể đăng ký phòng hoặc báo hỏng](user-guide-student.md#32-các-tình-huống-thường-gặp)
- [Sinh viên · Kiểm tra giao dịch sau khi mất kết nối](user-guide-student.md#24-thanh-toán-bị-gián-đoạn)

[Trở về mục lục](#mục-lục)

## 4. Lưu ý khi sử dụng

- **Bảo vệ tài khoản.** Dùng mật khẩu riêng, đổi mật khẩu ban đầu sau khi nhận tài khoản và đăng xuất trên máy dùng chung. Không gửi mật khẩu hay dữ liệu phiên cho người hỗ trợ.
- **Bảo vệ thông tin cá nhân.** Dùng dữ liệu giả lập khi thực hành. Khi báo lỗi, chỉ cung cấp thông tin cần đối chiếu qua kênh riêng. Che email, số điện thoại, địa chỉ và thông tin cá nhân trên ảnh chụp.
- **Thanh toán mô phỏng.** SDMS không yêu cầu thông tin ngân hàng, không hỗ trợ trả từng phần, hoàn tiền hay sửa, xóa giao dịch. Kết quả chỉ có giá trị trong hệ thống thực hành.
- **Phạm vi giao diện.** Người dùng chưa thể tự tạo tài khoản, tự khôi phục mật khẩu đã quên, chọn đích danh giường khi đăng ký hay đính kèm ảnh vào phiếu bảo trì. Liên hệ ban quản lý khi cần hỗ trợ.
- **Cập nhật dữ liệu.** Khi nhiều người cùng thao tác, dùng **Làm mới** hoặc mở lại mục tương ứng trước khi xác nhận. Website có thể hiển thị màn hình đăng nhập ngay cả khi dịch vụ xử lý phía sau tạm thời không sẵn sàng.

[Trở về mục lục](#mục-lục) · [Về trang giới thiệu dự án](../README.md)
