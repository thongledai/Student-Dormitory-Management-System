# SDMS · Hướng dẫn dành cho quản trị viên (ADMIN)

[Hướng dẫn chung](user-guide.md) · [Đăng nhập](user-guide.md#21-đăng-nhập) · [Thông tin cá nhân](user-guide.md#22-xem-và-cập-nhật-thông-tin-cá-nhân) · [Mở SDMS](https://dev.d36u7u9egxngnr.amplifyapp.com)

Đăng nhập bằng tài khoản **Quản trị viên** để quản lý tài khoản và vận hành ký túc xá. Khi tiếp nhận sinh viên mới, hãy [tạo tài khoản](#12-tạo-tài-khoản-và-phân-quyền) trước khi [liên kết hồ sơ](#14-quản-lý-hồ-sơ-sinh-viên). Chỉ quản trị viên có quyền khóa tài khoản và xóa bản ghi trong các bảng cơ sở vật chất, điện nước và bảo trì.

## Mục lục

1. [Tổng quan, tài khoản và hồ sơ](#1-tổng-quan-tài-khoản-và-hồ-sơ)
   - [Tổng quan và thống kê](#11-tổng-quan-và-thống-kê) · [Tạo tài khoản và phân quyền](#12-tạo-tài-khoản-và-phân-quyền) · [Khóa và mở khóa tài khoản](#13-khóa-và-mở-khóa-tài-khoản) · [Quản lý hồ sơ sinh viên](#14-quản-lý-hồ-sơ-sinh-viên)
2. [Cơ sở vật chất](#2-cơ-sở-vật-chất)
   - [Quản lý tòa nhà, loại phòng, phòng và giường](#21-quản-lý-tòa-nhà-loại-phòng-phòng-và-giường) · [Kiểm tra tình trạng phòng và chỗ trống](#22-kiểm-tra-tình-trạng-phòng-và-chỗ-trống)
3. [Đăng ký và quản lý lưu trú](#3-đăng-ký-và-quản-lý-lưu-trú)
   - [Đăng ký hộ sinh viên](#31-đăng-ký-hộ-sinh-viên) · [Duyệt đơn và phân giường](#32-duyệt-đơn-và-phân-giường) · [Quản lý hợp đồng, nhận và trả phòng](#33-quản-lý-hợp-đồng-nhận-và-trả-phòng)
4. [Điện nước, hóa đơn và thanh toán](#4-điện-nước-hóa-đơn-và-thanh-toán)
   - [Quản lý đơn giá điện nước](#41-quản-lý-đơn-giá-điện-nước) · [Ghi chỉ số điện nước](#42-ghi-chỉ-số-điện-nước) · [Phân bổ chi phí theo hợp đồng](#43-phân-bổ-chi-phí-theo-hợp-đồng) · [Lập, sửa và hủy hóa đơn](#44-lập-sửa-và-hủy-hóa-đơn) · [Đối soát thanh toán](#45-đối-soát-thanh-toán)
5. [Bảo trì và hỗ trợ](#5-bảo-trì-và-hỗ-trợ)
   - [Tiếp nhận và xử lý bảo trì](#51-tiếp-nhận-và-xử-lý-bảo-trì) · [Kiểm tra kết nối hệ thống](#52-kiểm-tra-kết-nối-hệ-thống) · [Xử lý lỗi nghiệp vụ](#53-xử-lý-lỗi-nghiệp-vụ)

## 1. Tổng quan, tài khoản và hồ sơ

### 1.1 Tổng quan và thống kê

Mở **Tổng quan** sau khi đăng nhập để kiểm tra sức chứa hiện tại và số lượt nhận phòng theo thời gian.

1. Đọc bốn chỉ số **Sinh viên lưu trú**, **Tổng số phòng**, **Chỗ có thể đăng ký** và **Tỷ lệ lấp đầy**. Tỷ lệ lấp đầy tính bằng số người đang ở chia cho tổng sức chứa của tất cả các phòng. Người mới giữ chỗ chưa được tính là đang ở.
2. Tại **Lượt nhận phòng**, chọn năm hiện tại hoặc một trong 5 năm trước. Đưa chuột lên từng tháng để đọc số lượt thực tế. Bộ chọn năm chỉ thay đổi biểu đồ này.
3. Xem **Trạng thái phòng** để phân biệt số phòng **Hết chỗ**, **Còn chỗ** và **Tạm ngưng**. Muốn biết còn bao nhiêu giường, xem mục [kiểm tra chỗ trống](#22-kiểm-tra-tình-trạng-phòng-và-chỗ-trống).
4. Trong **Sinh viên gần đây**, nhấn tên để xem hồ sơ hoặc **Xem tất cả** để mở danh sách **Sinh viên**.

![Bốn chỉ số trên trang Tổng quan của quản trị viên](../evidence/week-04/frontend/30-frontend-online-dashboard-api.png)

*Hình 1. Bốn chỉ số ở phần trên phản ánh tình trạng ký túc xá tại thời điểm chụp. Không cần mở công cụ trình duyệt ở phần dưới để xem thống kê.*

### 1.2 Tạo tài khoản và phân quyền

Mỗi người cần một địa chỉ email riêng. Tạo tài khoản trước khi liên kết hồ sơ sinh viên.

1. Vào **Tài khoản**. Tìm theo tên hoặc email để tránh tạo trùng. Dùng **Tất cả vai trò** để lọc, nhấn tên để xem chi tiết.
2. Chọn **Thêm tài khoản**. Điền **Họ tên**, **Email**, **Điện thoại** nếu có và chọn **Vai trò** là **Quản trị viên**, **Nhân viên** hoặc **Sinh viên**.
3. Nhập **Mật khẩu ban đầu** từ 12 đến 128 ký tự. Chọn **Lưu thông tin** rồi kiểm tra vai trò và trạng thái **Hoạt động** trong bảng.
4. Bàn giao thông tin đăng nhập qua kênh riêng. Với tài khoản sinh viên, tiếp tục [tạo hồ sơ](#14-quản-lý-hồ-sơ-sinh-viên).

**Thay đổi thông tin hoặc quyền.** Tại dòng tài khoản khác, nhấn biểu tượng bút **Chỉnh sửa**, sửa thông tin hoặc chọn lại **Vai trò**, sau đó nhấn **Lưu thông tin**. Kiểm tra vai trò mới trong bảng. Khi ADMIN cập nhật tài khoản của người khác, các phiên cũ của tài khoản đó bị thu hồi. Đề nghị người dùng đăng nhập lại.

Không thể tự đổi vai trò, tự khóa tài khoản hoặc chuyển tài khoản đã gắn hồ sơ sinh viên sang vai trò khác. Ô **Mật khẩu ban đầu** chỉ xuất hiện khi tạo mới.

### 1.3 Khóa và mở khóa tài khoản

Dùng khi cần tạm ngừng hoặc khôi phục quyền đăng nhập của người khác mà vẫn giữ hồ sơ.

1. Vào **Tài khoản**, tìm và đối chiếu email của người cần xử lý.
2. Tại cột **Thao tác**, chọn biểu tượng ổ khóa **Khóa tài khoản** hoặc **Mở khóa** tùy trạng thái hiện tại.
3. Đọc lại tên người dùng trong hộp thoại, chọn **Xác nhận** và kiểm tra cột **Trạng thái**.

Tài khoản **Đã khóa** không thể đăng nhập. Phiên cũ bị từ chối ở yêu cầu tiếp theo. Sau khi mở khóa, trạng thái trở về **Hoạt động** và người dùng cần đăng nhập lại.

### 1.4 Quản lý hồ sơ sinh viên

**Tạo và liên kết.** Cần một tài khoản **Sinh viên** đang hoạt động, chưa có hồ sơ và một mã số sinh viên (MSSV) chưa được dùng.

1. Mở **Sinh viên → Thêm sinh viên**. Tại **Tài khoản sinh viên**, đối chiếu cả họ tên và email rồi chọn đúng người.
2. Nhập **Mã sinh viên** và chọn **Giới tính**. Bổ sung **Khoa**, **Lớp**, **Ngày sinh**, **Địa chỉ**, **Người liên hệ khẩn cấp** và **Số điện thoại khẩn cấp** nếu có. Ngày sinh phải trước ngày hiện tại.
3. Chọn **Lưu thông tin**. Tìm lại bằng MSSV và nhấn tên để kiểm tra hồ sơ đã liên kết. Sinh viên có thể dùng tài khoản này để đăng ký nếu đáp ứng các điều kiện lưu trú.

**Tra cứu và sửa.** Trong **Sinh viên**, tìm theo họ tên, MSSV hoặc phòng, lọc theo khoa và dùng **Trước** hoặc **Sau** để chuyển trang. Chọn **Chỉnh sửa** ở dòng cần sửa, cập nhật dữ liệu rồi nhấn **Lưu thông tin**.

Biểu mẫu sửa không cho đổi tài khoản đã liên kết. Phòng ở được cập nhật qua hợp đồng. Khi sinh viên đã giữ chỗ hoặc đang ở, không thể đổi giới tính trong hồ sơ.

[Trở về mục lục](#mục-lục)

## 2. Cơ sở vật chất

### 2.1 Quản lý tòa nhà, loại phòng, phòng và giường

Mở **Cơ sở vật chất**. Tòa nhà và loại phòng phải có trước khi tạo phòng. Sau khi tạo phòng, cần thêm từng giường để mở chỗ đăng ký.

| Thẻ và nút tạo | Thao tác trước khi chọn **Lưu thay đổi** | Kết quả cần kiểm tra |
|---|---|---|
| **Tòa nhà → Thêm tòa nhà** | Nhập **Mã tòa nhà** duy nhất, **Tên tòa nhà**, **Địa chỉ** nếu có. Chọn **Hoạt động** hoặc **Ngừng sử dụng**. | Tòa xuất hiện trong danh sách và trong ô chọn khi thêm phòng. |
| **Loại phòng → Thêm loại phòng** | Nhập **Tên loại phòng** chưa trùng, **Sức chứa mặc định** từ 1 trở lên, **Giá mặc định (đ/tháng)** không âm và **Mô tả** nếu có. | Loại phòng hiển thị sức chứa và đơn giá tháng mặc định. |
| **Phòng → Thêm phòng** | Chọn **Tòa nhà**, **Loại phòng**. Nhập **Số phòng** duy nhất trong tòa và **Tầng** từ 0 trở lên. Chọn **Giới tính**, **Trạng thái**. Có thể để trống **Sức chứa** và **Tiền phòng (đ/tháng)** để lấy mặc định. | Phòng mới xuất hiện với giá và sức chứa đã chọn. Nếu chưa có giường, số chỗ đăng ký bằng 0. |
| **Giường → Thêm giường** | Chọn **Phòng**, nhập **Số giường** chưa dùng trong phòng và đặt **Trạng thái**. Lặp lại cho từng giường cần tạo. | Giường xuất hiện đúng phòng. Giường hoạt động và còn trống có thể được phân khi phòng và tòa cùng hoạt động. |

![Biểu mẫu thêm phòng với lựa chọn tòa nhà và loại phòng](../evidence/week-04/frontend/12a-add-room-form.png)

*Hình 2. Khi tạo phòng 409, người quản lý kiểm tra sức chứa, giá tháng và quy định giới tính.*

![Biểu mẫu thêm một giường vào phòng đã chọn](../evidence/week-04/frontend/13a-add-bed-to-room-form.png)

*Hình 3. Chọn đúng phòng trước khi lưu giường. Không thể chuyển một giường đã tạo sang phòng khác.*

**Xem và sửa.** Chọn đúng thẻ, tìm bản ghi rồi nhấn tên hoặc số ở cột đầu để xem chi tiết. Nhấn **Chỉnh sửa** ở cột **Thao tác**, cập nhật các trường cần thiết rồi chọn **Lưu thay đổi**. Khi có nút **Lưu toàn bộ**, chỉ dùng sau khi đã kiểm tra cả những trường không sửa. Chọn **Quay lại** nếu muốn bỏ qua.

**Tạm ngừng tiếp nhận.** Trong **Chỉnh sửa**, chuyển **Trạng thái** sang **Ngừng sử dụng** hoặc chọn **Bảo trì** đối với phòng, giường. Lưu và kiểm tra lại số chỗ. Giường đang ở hoặc đã giữ chỗ phải duy trì trạng thái **Hoạt động**.

**Xóa bản ghi.** Chọn biểu tượng thùng rác **Xóa**, kiểm tra thông tin rồi nhấn **Xác nhận xóa**. Bản ghi được loại khỏi danh sách nếu các ràng buộc cho phép. Không thể hoàn tác. Nếu tòa nhà đã có phòng, hãy cân nhắc **Ngừng sử dụng** để giữ lịch sử.

<details>
<summary>Xem biểu mẫu tòa nhà, loại phòng và xác nhận xóa</summary>

![Biểu mẫu nhập mã và tên tòa nhà](../evidence/week-04/frontend/08a-create-building-form.png)

*Hình 4. Thêm tòa nhà với mã riêng và trạng thái hoạt động.*

![Biểu mẫu nhập thông số mặc định của loại phòng](../evidence/week-04/frontend/11a-add-room-type-form.png)

*Hình 5. Sức chứa và giá mặc định được dùng khi tạo phòng mà không nhập giá trị riêng.*

![Hộp thoại xác nhận xóa tòa nhà](../evidence/week-04/frontend/10a-delete-building-confirmation.png)

*Hình 6. Quản trị viên kiểm tra mã và tên tòa trước khi xác nhận xóa.*

</details>

### 2.2 Kiểm tra tình trạng phòng và chỗ trống

1. Chọn **Cơ sở vật chất → Phòng → Làm mới**. Đọc **Tổng số phòng**, **Đang ở**, **Đã giữ chỗ** và **Chỗ còn nhận đăng ký**. Các số liệu đầu trang tính cho toàn bộ phòng, kể cả khi đang lọc bảng.
2. Tìm theo tòa, số phòng hoặc loại phòng. Cột **Chỗ đăng ký** hiển thị số chỗ còn nhận trên sức chứa. Nhấn tên phòng để xem **Đang ở**, **Đã giữ** và **Có thể đăng ký**.
3. Mở thẻ **Giường**, tìm theo phòng. So sánh **Tình trạng** (còn trống, đã giữ, đang ở) với **Trạng thái** (hoạt động, bảo trì, ngừng sử dụng).

Nếu số chỗ thấp hơn dự kiến, kiểm tra cả trạng thái tòa, phòng và từng giường. Một phòng sức chứa bốn người nhưng mới có một giường hoạt động còn trống chỉ có thể nhận thêm tối đa một người.

[Trở về mục lục](#mục-lục)

## 3. Đăng ký và quản lý lưu trú

### 3.1 Đăng ký hộ sinh viên

Áp dụng khi sinh viên đã có hồ sơ, chưa có đơn chờ, chưa giữ chỗ và chưa ở theo hợp đồng hiện hành.

1. Mở **Duyệt lưu trú → Đăng ký hộ**. Chọn **Sinh viên** theo MSSV và họ tên.
2. Chọn **Phòng** trong danh sách còn chỗ phù hợp. Chọn **Ngày bắt đầu** và **Ngày kết thúc**. Ngày kết thúc phải sau ngày bắt đầu. Điền **Ghi chú** nếu cần.
3. Chọn **Gửi đơn**. Kiểm tra thẻ đơn vừa tạo ở trạng thái **Chờ duyệt**. Việc đăng ký hộ vẫn cần bước xét duyệt.

### 3.2 Duyệt đơn và phân giường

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

*Hình 7. Đơn số 11 đã được duyệt. Giường 2 được giữ cho hợp đồng số 7, sinh viên chưa nhận phòng.*

### 3.3 Quản lý hợp đồng, nhận và trả phòng

Trong **Duyệt lưu trú**, tìm đơn đã có hợp đồng. Mở **Chi tiết lưu trú** để đối chiếu mã hợp đồng, giường, thời hạn, đơn giá tháng và ngày nhận hoặc trả phòng nếu đã ghi nhận. Đóng chi tiết và thao tác trên thẻ đơn theo **trạng thái hợp đồng**.

| Khi nào thực hiện | Nút trên thẻ đơn | Kết quả sau khi chọn **Xác nhận** |
|---|---|---|
| **Đã giữ chỗ**, sinh viên đến nhận phòng, tòa và phòng đang hoạt động | **Xác nhận nhận phòng** | Ghi thời điểm hiện tại, chuyển sang **Đang lưu trú** và cho phép lập hóa đơn. |
| **Đã giữ chỗ**, sinh viên không nhận phòng | **Hủy giữ chỗ** | Hợp đồng chuyển sang **Đã hủy**, giường được giải phóng. |
| **Đang lưu trú**, sinh viên đã bàn giao phòng | **Xác nhận trả phòng** | Ghi thời điểm trả, chuyển sang **Đã kết thúc** và giải phóng giường. |

Kiểm tra đúng sinh viên và giường trước khi xác nhận. Đơn có thể vẫn ghi **Đã duyệt** sau khi hợp đồng kết thúc. Muốn biết sinh viên còn ở hay không, đọc trạng thái hợp đồng bên dưới.

![Hợp đồng sau khi xác nhận nhận phòng](../evidence/week-03/frontend/12-react-contract-check-in.png)

*Hình 8. Hợp đồng số 7 đã chuyển từ Đã giữ chỗ sang Đang lưu trú.*

![Chi tiết đơn đã duyệt kèm hợp đồng đã kết thúc](../evidence/week-04/frontend/24-checkout-and-contract-termination.jpg)

*Hình 9. Ở một lượt trả phòng khác, đơn số 12 vẫn ghi Đã duyệt, còn hợp đồng số 8 đã kết thúc.*

[Trở về mục lục](#mục-lục)

## 4. Điện nước, hóa đơn và thanh toán

### 4.1 Quản lý đơn giá điện nước

Thiết lập đơn giá trước khi ghi chỉ số của từng dịch vụ.

1. Vào **Điện nước → Đơn giá**. Lọc **Điện** hoặc **Nước**, kiểm tra các mốc **Hiệu lực từ** đã có.
2. Chọn **Thêm đơn giá**. Chọn **Dịch vụ**, **Hiệu lực từ tháng** và nhập **Đơn giá** không âm theo đồng/kWh với điện hoặc đồng/m³ với nước. Có thể nhập tối đa hai chữ số thập phân.
3. Nhấn **Lưu thay đổi**. Kiểm tra dịch vụ, tháng và giá trên dòng mới. Giá áp dụng từ ngày đầu tháng đã chọn đến khi có mức mới của cùng dịch vụ.

Để sửa giá, chọn **Chỉnh sửa** rồi **Lưu thay đổi**. Dịch vụ và tháng hiệu lực không sửa được. Nếu đổi giá cho kỳ tiếp theo, hãy thêm mốc mới. Không thêm mốc làm thay đổi giá áp dụng cho chỉ số đã ghi. Bạn có thể chọn **Xóa → Xác nhận xóa** với đơn giá chưa bị ràng buộc bởi chỉ số đã ghi.

![Danh sách đơn giá điện áp dụng từ tháng 12 năm 2026](../evidence/week-04/frontend/16c-electricity-and-water-rates.jpg)

*Hình 10. Danh sách minh họa một mức giá điện 2.000 đồng/kWh. Đơn giá nước được khai báo riêng.*

### 4.2 Ghi chỉ số điện nước

Mỗi phòng chỉ có một bản ghi cho mỗi dịch vụ trong một tháng. Cần có phòng và đơn giá đã có hiệu lực trong kỳ.

1. Mở **Điện nước → Chỉ số và phân bổ**. Tìm phòng và lọc dịch vụ để kiểm tra kỳ trước.
2. Chọn **Thêm chỉ số**. Chọn **Phòng**, **Dịch vụ** và **Tháng ghi chỉ số**.
3. Nhập **Chỉ số cũ** và **Chỉ số mới** không âm, tối đa ba chữ số thập phân. Chỉ số mới phải bằng hoặc lớn hơn chỉ số cũ. Nếu có kỳ trước, lấy chỉ số mới của kỳ đó làm chỉ số cũ.
4. Chọn **Lưu thay đổi**. Nhấn tên phòng trên dòng vừa ghi để kiểm tra đơn giá và tổng tiền. Lặp lại với dịch vụ còn lại.

**Tiêu thụ** bằng chỉ số mới trừ chỉ số cũ. **Thành tiền** bằng lượng tiêu thụ nhân với đơn giá gần nhất có hiệu lực trong tháng, làm tròn đến đồng.

Khi chưa phân bổ, dùng **Chỉnh sửa → Lưu thay đổi** để sửa hai chỉ số và bảo đảm khớp cả kỳ sau nếu có. Không đổi phòng, dịch vụ hoặc tháng trên bản ghi cũ. Chỉ được xóa kỳ cuối chưa phân bổ của phòng và dịch vụ đó. Chọn **Xóa → Xác nhận xóa** sau khi kiểm tra đúng kỳ.

![Bảng chỉ số điện có cột tiêu thụ, thành tiền và nút Phân bổ](../evidence/week-04/frontend/17c-electricity-readings.jpg)

*Hình 11. Ở cột Tiêu thụ, 50.000 kWh là 50 kWh với ba chữ số thập phân. Tiền điện phòng 409 bằng 50 × 2.000 = 100.000 đồng.*

### 4.3 Phân bổ chi phí theo hợp đồng

Sau khi ghi chỉ số, hãy chia tiền cho các hợp đồng của đúng phòng. Cả thời hạn hợp đồng và thời gian ở thực tế đều phải có phần giao với tháng tính phí. Hợp đồng đang ở hoặc đã kết thúc có thể đủ điều kiện. Hợp đồng chỉ giữ chỗ chưa được tính.

1. Tại **Điện nước → Chỉ số và phân bổ**, chọn **Phân bổ** trên dòng đúng phòng, tháng và dịch vụ.
2. Đối chiếu tổng tiền điện hoặc nước của phòng và danh sách hợp đồng. Chọn **Chia đều** hoặc nhập số tiền nguyên theo đồng cho từng hợp đồng. Nhập **0** cho hợp đồng không chịu phí.
3. Kiểm tra **Đã chia** và **Chênh lệch**. Khi chênh lệch bằng 0 và mọi dòng đều có giá trị, chọn **Lưu phân bổ**. Nếu đã chia trước đó, nút là **Cập nhật phân bổ**.
4. Trong **Đã lưu phân bổ**, kiểm tra số tiền từng hợp đồng rồi nhấn **Hoàn tất**. Mở lại hóa đơn đúng kỳ để đối chiếu khoản điện hoặc nước.

> Mỗi lần lưu thay thế toàn bộ phần chia của chỉ số đang chọn. Chỉ số sau đó bị khóa. Hệ thống cập nhật khoản phí tương ứng trên các hóa đơn chưa thanh toán và bỏ qua hóa đơn đã hủy. Nếu chưa có hóa đơn, cần [lập hóa đơn](#44-lập-sửa-và-hủy-hóa-đơn) riêng.

![Kết quả phân bổ tiền điện phòng 409 theo hợp đồng](../evidence/week-04/frontend/18-allocate-electricity-costs-by-contract.jpg)

*Hình 12. Kết quả đã lưu cho hợp đồng số 8 của phòng 409 là 100.000 đồng tiền điện.*

![Chi tiết hóa đơn sau khi nhận chi phí điện đã phân bổ](../evidence/week-04/frontend/19-invoice-updated-after-electricity-allocation.jpg)

*Hình 13. Từ phía sinh viên, hóa đơn số 7 của hợp đồng số 8 có 600.000 đồng tiền phòng và 100.000 đồng tiền điện, tổng cộng 700.000 đồng.*

### 4.4 Lập, sửa và hủy hóa đơn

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

*Hình 14. SDMS chặn việc lập thêm hóa đơn cho cùng hợp đồng và tháng.*

### 4.5 Đối soát thanh toán

1. Vào **Thanh toán**. Trang có tiêu đề **Đối soát thanh toán**. Chọn **Làm mới**.
2. Trong **Lịch sử giao dịch**, tìm theo mã giao dịch hoặc mã hóa đơn do sinh viên cung cấp. Lọc trạng thái, nhấn mã hoặc mũi tên cuối dòng.
3. Đối chiếu mã hóa đơn, tháng, số hợp đồng, số tiền, trạng thái và thời gian với **Duyệt lưu trú → Xem hóa đơn** của hợp đồng đó.

Khi giao dịch **Thành công**, hóa đơn tương ứng phải ghi **Đã thanh toán** với cùng số tiền. Nếu chưa khớp, ghi lại mã để kiểm tra. Trang này chỉ cho phép tra cứu. Quản trị viên không thể trả thay sinh viên hoặc tự sửa trạng thái giao dịch.

![Danh sách giao dịch trên trang Đối soát thanh toán](../evidence/week-04/frontend/05-payment-review.png)

*Hình 15. Ban quản lý lọc giao dịch thành công để đối chiếu với hóa đơn.*

[Trở về mục lục](#mục-lục)

## 5. Bảo trì và hỗ trợ

### 5.1 Tiếp nhận và xử lý bảo trì

**Tiếp nhận.** Mở **Bảo trì → Làm mới**, lọc **Mới tạo** và nhấn tiêu đề để xem người báo, vị trí và mô tả. Đóng chi tiết, chọn **Chỉnh sửa** trên dòng cần xử lý.

1. Chọn **Ưu tiên** là **Thấp**, **Vừa** hoặc **Cao**. Tại **Người xử lý**, chọn một nhân viên hoặc quản trị viên từ danh sách. Nếu chưa xác định người phụ trách, giữ **Chưa phân công**.
2. Chuyển **Trạng thái** sang **Đang xử lý**, chọn **Lưu thay đổi**, rồi mở lại phiếu để kiểm tra người nhận.
3. Khi đã sửa xong, chọn **Chỉnh sửa**, nhập **Kết quả xử lý** và **Chi phí sửa chữa (đ)** nếu có. Chọn **Đã xử lý → Lưu thay đổi**. Người báo có thể mở lại phiếu để xem kết quả.
4. Khi cần kết thúc theo dõi, chọn **Chỉnh sửa**, chuyển sang **Đã đóng** và lưu. Phiếu đã đóng không thể mở lại.

**Tạo phiếu trực tiếp.** Nếu chưa có phiếu, chọn **Thêm yêu cầu bảo trì**. Chọn **Tòa nhà**, để **Khu vực chung** hoặc chọn **Phòng**. Khi đã chọn phòng, có thể chọn **Giường** và **Hợp đồng** phù hợp. Điền hạng mục, tiêu đề, mô tả, mức ưu tiên và trạng thái rồi nhấn **Gửi yêu cầu**. Kiểm tra phiếu mới trong danh sách.

Quản trị viên có thể dùng **Xóa → Xác nhận xóa** nếu dữ liệu cho phép. Để giữ lịch sử, dùng **Đã đóng** khi hoàn tất. Việc cập nhật phiếu không tự thay đổi trạng thái phòng, giường hoặc cộng chi phí sửa chữa vào hóa đơn.

![Chi tiết phiếu bảo trì đã xử lý ở phía quản trị viên](../evidence/week-04/frontend/21-admin-maintenance-resolution.jpg)

*Hình 16. Phiếu số 5 hiển thị vị trí, mức ưu tiên, trạng thái và người xử lý ở phía quản trị viên.*

### 5.2 Kiểm tra kết nối hệ thống

Khi website mở được nhưng dữ liệu không tải, hãy kiểm tra kết nối trước khi thực hiện lại thao tác.

1. Mở **Thông tin cá nhân → Kiểm tra kết nối**.
2. Trong cửa sổ **Kết nối hệ thống**, kiểm tra **Ứng dụng**, **Phiên bản**, **API** và **Cơ sở dữ liệu**.
3. Nếu **API** là **UP** và **Cơ sở dữ liệu** là **CONNECTED**, kết nối cơ bản hoạt động tại thời điểm kiểm tra. Nếu có thông báo lỗi, xem [cách xử lý sự cố kết nối](user-guide.md#32-kết-nối-và-phản-hồi-của-hệ-thống).

![Kết quả kiểm tra API và cơ sở dữ liệu trên website trực tuyến](../evidence/week-04/frontend/31-frontend-online-api-health.png)

*Hình 17. Cửa sổ Kết nối hệ thống trên bản SDMS triển khai trực tuyến.*

### 5.3 Xử lý lỗi nghiệp vụ

| Tình huống | Cách xử lý |
|---|---|
| Không thấy tài khoản khi thêm sinh viên | Kiểm tra tài khoản có vai trò **Sinh viên**, đang hoạt động và chưa gắn với hồ sơ nào. Tìm lại MSSV trong **Sinh viên** trước khi tạo mới. |
| Không lưu được tài khoản hoặc hồ sơ | Kiểm tra email, MSSV trùng, ngày sinh và trường bắt buộc. Nếu đã có hợp đồng giữ chỗ hoặc đang ở, giữ nguyên giới tính và nhờ ban quản lý kiểm tra hồ sơ. |
| Phòng hết chỗ khi duyệt | [Kiểm tra giường trống và các chỗ đã giữ](#22-kiểm-tra-tình-trạng-phòng-và-chỗ-trống). Đơn vẫn chờ nếu không phân được giường. |
| Đơn đã xử lý hoặc trạng thái hợp đồng đã thay đổi | Nhấn **Làm mới**, mở lại **Chi tiết lưu trú** rồi dùng thao tác còn phù hợp. Chỉ nhận phòng từ hợp đồng đã giữ chỗ và chỉ trả phòng từ hợp đồng đang lưu trú. |
| Không thêm được giường hoặc không giảm được sức chứa | Đếm cả giường bảo trì và ngừng sử dụng. Số giường đã tạo không được vượt sức chứa. Không ngừng sử dụng giường đang ở hoặc đã giữ chỗ. |
| Không lưu hoặc xóa được bản ghi | Kiểm tra mã tòa, tên loại phòng, số phòng trong tòa, số giường trong phòng và dữ liệu đang liên kết. Chọn **Làm mới** nếu người khác vừa cập nhật. |
| Không ghi được chỉ số | Kiểm tra đơn giá hiệu lực, phòng, dịch vụ, kỳ đã ghi và tính liên tục với kỳ trước, kỳ sau. Chỉ số đã phân bổ không thể sửa hoặc xóa. |
| Không lưu được phân bổ | Kiểm tra thời gian nhận, trả phòng và kỳ hợp đồng. Điền đủ từng phần để chênh lệch bằng 0. Nếu dữ liệu vừa đổi, đóng và mở lại **Phân bổ**. Không thể thay đổi phí trên hóa đơn đã trả, đang thanh toán hoặc làm tổng tiền về 0. |
| Không thể lập, sửa hoặc hủy hóa đơn | Kiểm tra đã nhận phòng, tháng hợp đồng, hạn thanh toán, số tiền và phần điện nước đã chia. Nếu trùng tháng, mở hóa đơn hiện có. Nếu đang thanh toán, đối soát trước khi xử lý tiếp. |
| Không cập nhật được phiếu | Kiểm tra người xử lý có vai trò ADMIN hoặc STAFF và giường, hợp đồng thuộc đúng phòng. Phiếu **Đã đóng** không thể chuyển lại sang trạng thái khác. |

[Trở về mục lục](#mục-lục) · [Hướng dẫn chung](user-guide.md) · [Về trang giới thiệu dự án](../README.md)
