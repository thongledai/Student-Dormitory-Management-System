// Chấp nhận cả ApiUrl của CloudFormation và URL đã có hậu tố /api.
const apiUrl = (import.meta.env?.VITE_API_BASE_URL?.trim() || "/api").replace(
  /\/+$/,
  "",
);
const managementBase =
  /^https:\/\/[\w-]+\.execute-api\.[\w-]+\.amazonaws\.com\//i.test(apiUrl) &&
  !apiUrl.endsWith("/api")
    ? apiUrl + "/api"
    : apiUrl;
const facilitiesBase = managementBase.replace(/\/api$/, "");
const sessionKey = "sdms.access";
export const token = () => sessionStorage.getItem(sessionKey);
export function signOut(message = "") {
  sessionStorage.removeItem(sessionKey);
  window.dispatchEvent(new CustomEvent("sdms-logout", { detail: message }));
}

const messages = {
  "Payment already started or completed":
    "Hóa đơn đang được xử lý hoặc đã thanh toán. Hãy kiểm tra lịch sử giao dịch.",
  "Only unpaid invoices can be paid": "Hóa đơn đã thanh toán hoặc đã hủy.",
  "Idempotency-Key already used for another request":
    "Yêu cầu bị trùng mã. Hãy kiểm tra lại hóa đơn.",

  "Login failed": "Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa.",
  "Account linked to a student": "Tài khoản đã liên kết với hồ sơ sinh viên.",
  "Student account required": "Hãy chọn tài khoản có vai trò sinh viên.",
  "Password must contain 12-128 characters":
    "Mật khẩu cần có từ 12 đến 128 ký tự.",
  "Invalid email": "Email không hợp lệ.",
  "Invalid text": "Kiểm tra độ dài và nội dung các trường đã nhập.",
  "Invalid stay dates": "Ngày kết thúc phải sau ngày bắt đầu.",
  "Room unavailable": "Phòng đã ngừng nhận đăng ký.",
  "Room policy mismatch": "Giới tính trong hồ sơ không phù hợp với phòng.",
  "Room full": "Phòng đã hết chỗ. Vui lòng chọn phòng khác.",
  "No available bed": "Phòng không còn giường trống.",
  "Existing contract": "Bạn đã có hợp đồng lưu trú hoặc đã được giữ chỗ.",
  "Already processed": "Đơn đã được xử lý. Hãy làm mới danh sách.",
  "Invalid contract transition":
    "Trạng thái hợp đồng đã thay đổi. Hãy làm mới danh sách.",
  "Check-in required": "Hãy xác nhận nhận phòng trước khi lập hóa đơn.",
  "Invalid billing month": "Tháng hóa đơn phải nằm trong thời hạn hợp đồng.",
  "Invalid due date": "Hạn thanh toán phải từ đầu tháng hóa đơn trở đi.",
  "Invalid fee": "Chi phí phải là số nguyên không âm.",
  "Total must be positive": "Tổng hóa đơn phải lớn hơn 0 đồng.",
  "Fee conflicts with utility allocation":
    "Tiền điện hoặc nước khác mức phân bổ. Hãy để trống để dùng mức đã phân bổ.",
  "Incorrect password": "Mật khẩu hiện tại chưa đúng.",
  "Building code already exists": "Mã tòa nhà đã tồn tại.",
  "Building is referenced by other records":
    "Tòa nhà đang được sử dụng. Hãy chuyển sang ngừng hoạt động.",
  "Room has reached its bed capacity": "Số giường đã đạt sức chứa của phòng.",
  "Bed is occupied or reserved": "Giường đang có người ở hoặc đã giữ chỗ.",
  "Capacity cannot be lower than the number of beds":
    "Sức chứa không thể nhỏ hơn số giường đã tạo.",
  "No applicable rate for month":
    "Chưa có đơn giá có hiệu lực trong tháng này.",
  "Reading is already allocated":
    "Chỉ số đã phân bổ nên không thể sửa hoặc xóa.",
  "Current reading cannot decrease":
    "Chỉ số mới phải lớn hơn hoặc bằng chỉ số cũ.",
  "Previous value differs from earlier reading":
    "Chỉ số cũ phải khớp kỳ trước.",
  "Current value differs from later reading": "Chỉ số mới phải khớp kỳ sau.",
  "Only the last reading can be deleted":
    "Chỉ được xóa chỉ số của kỳ cuối chưa phân bổ.",
  "Rate would change an existing reading":
    "Đơn giá mới ảnh hưởng đến chỉ số đã ghi.",
  "Shares must add up to the reading total":
    "Tổng phân bổ chưa khớp số tiền của phòng.",
  "Contract is not eligible for this room and month":
    "Hợp đồng không đủ điều kiện phân bổ. Hãy tải lại.",
  "Cannot change a paid invoice or a payment in progress":
    "Có hóa đơn đã trả hoặc đang thanh toán. Không thể thay đổi phân bổ.",
  "Only unpaid invoices can change":
    "Chỉ được thay đổi hóa đơn chưa thanh toán.",
  "Payment already started": "Hóa đơn đang được thanh toán.",
  "Location must match an active contract":
    "Vị trí báo hỏng phải thuộc hợp đồng đang ở của bạn.",
  "Assignee must be staff or administrator":
    "Người xử lý phải là nhân viên hoặc quản trị viên.",
  "Closed requests cannot be reopened": "Không thể mở lại phiếu đã đóng.",
  "Live contract":
    "Không thể đổi giới tính khi sinh viên đang ở hoặc đã giữ chỗ.",
  "Invalid date": "Ngày không hợp lệ.",
};
export function request(path, method = "GET", body) {
  return send(managementBase, path, method, body);
}

export function facilitiesRequest(path, method = "GET", body) {
  return send(facilitiesBase, path, method, body);
}

async function send(base, path, method, body, idempotencyKey) {
  path = path.replace(/^\/+/, "");
  const login = base === managementBase && path === "auth/login";
  const jwt = login ? null : token();
  if (!login && !jwt) throw Error("Vui lòng đăng nhập lại.");
  const headers = { Accept: "application/json" };
  if (jwt) headers.Authorization = "Bearer " + jwt;
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  if (body) headers["Content-Type"] = "application/json";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let res, data;
  try {
    res = await fetch(base + "/" + path, {
      method,
      headers,
      signal: controller.signal,
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
    });
    const raw = res.status === 204 ? "" : await res.text();
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        if (res.ok) throw new SyntaxError();
      }
    }
  } catch (e) {
    if (e instanceof SyntaxError)
      throw Error("Phản hồi không phải JSON. Kiểm tra địa chỉ API.");
    if (e.name === "AbortError")
      throw Error("Máy chủ phản hồi chậm. Kiểm tra dữ liệu trước khi gửi lại.");
    throw Error(
      "Không nhận được phản hồi từ API. Kiểm tra kết nối và cấu hình địa chỉ Backend.",
    );
  } finally {
    clearTimeout(timer);
  }
  if (jwt && jwt !== token()) throw Error("Phiên đăng nhập đã thay đổi.");
  if (res.status === 401 && !login) {
    signOut(
      "Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.",
    );
    throw Error("Phiên đăng nhập không còn hợp lệ.");
  }
  if (!res.ok) {
    const message =
      Object.hasOwn(messages, data?.error) && messages[data.error];
    throw Object.assign(
      Error(
        message ||
          (path === "payments" &&
            res.status === 409 &&
            "Giao dịch bị trùng hoặc hóa đơn đã thay đổi. Hãy kiểm tra lại lịch sử.") ||
          (path === "invoices" &&
            res.status === 409 &&
            "Xung đột hóa đơn. Hãy tải lại và kiểm tra tháng đã lập.") ||
          (path.startsWith("registrations") &&
            res.status === 409 &&
            "Thông tin đã thay đổi. Hãy kiểm tra đơn và tình trạng phòng.") ||
          {
            400: "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.",
            403: "Bạn không có quyền thực hiện thao tác này.",
            404: "Không tìm thấy dữ liệu.",
            409: "Dữ liệu bị trùng, đang được sử dụng hoặc đã thay đổi. Hãy kiểm tra và tải lại.",
            500: "Máy chủ gặp lỗi. Kiểm tra cấu hình JWT và schema MySQL.",
            503: "Không kết nối được cơ sở dữ liệu.",
          }[res.status] ||
          "Yêu cầu thất bại (HTTP " + res.status + ").",
      ),
      { status: res.status },
    );
  }
  if (res.status === 204) return null;
  if (data == null) throw Error("API không trả về dữ liệu.");
  return data;
}

export async function payInvoice(userId, invoice) {
  const slot = `sdms.payment:${managementBase}:${userId}:${invoice.id}`;
  const previous = sessionStorage.getItem(slot);
  const current = await request("invoices/" + invoice.id);
  // Sau khi mất phản hồi, hóa đơn có thể đã PAID. Chỉ gửi lại với khóa cũ.
  if (
    current.total_amount !== invoice.total_amount ||
    (current.status !== "UNPAID" && !(previous && current.status === "PAID"))
  ) {
    const error = Error(
      "Hóa đơn đã thay đổi. Hãy kiểm tra lại số tiền và trạng thái.",
    );
    error.status = 409;
    throw error;
  }
  // Giữ khóa qua lần tải lại trang nếu chưa nhận được kết quả từ máy chủ.
  const key = previous || crypto.randomUUID();
  sessionStorage.setItem(slot, key);
  try {
    const payment = await send(
      managementBase,
      "payments",
      "POST",
      { invoice_id: invoice.id },
      key,
    );
    if (
      payment?.invoice_id !== invoice.id ||
      !payment.transaction_code ||
      !["SUCCESS", "PENDING", "FAILED"].includes(payment.status)
    ) {
      throw Error(
        "Chưa xác định được kết quả. Hãy kiểm tra lịch sử giao dịch.",
      );
    }
    sessionStorage.removeItem(slot);
    return payment;
  } catch (error) {
    if ([400, 403, 404, 409].includes(error.status))
      sessionStorage.removeItem(slot);
    throw error;
  }
}

export async function signIn(email, password) {
  const result = await request("auth/login", "POST", {
    email: email.trim(),
    password,
  });
  if (!result.access_token) throw Error("API không trả về JWT.");
  sessionStorage.setItem(sessionKey, result.access_token);
}
export function person(row) {
  return {
    ...row,
    name: row.full_name,
    code: row.student_code,
    role: row.role || "STUDENT",
    locked: row.status === "LOCKED",
    room: row.room_number
      ? [row.building_code, row.room_number].filter(Boolean).join(" · ")
      : "",
    stay:
      row.contract_status === "ACTIVE"
        ? "Đang lưu trú"
        : row.contract_status === "RESERVED"
          ? "Đã giữ chỗ"
          : "Chưa nhận phòng",
  };
}
export async function listRows(resource) {
  const rows = [];
  // The API caps each page at 100. Search and filters cover every page.
  for (;;) {
    const part = await request(resource + "?limit=100&offset=" + rows.length);
    rows.push(...part);
    if (part.length < 100) return rows;
  }
}
export async function listPeople(resource) {
  return (await listRows(resource)).map(person);
}
