// Chấp nhận cả ApiUrl của CloudFormation và URL đã có hậu tố /api.
const apiUrl = (import.meta.env?.VITE_API_BASE_URL?.trim() || "/api").replace(/\/+$/, "");
const managementBase = /^https:\/\/[\w-]+\.execute-api\.[\w-]+\.amazonaws\.com\//i.test(apiUrl)
  && !apiUrl.endsWith("/api") ? apiUrl + "/api" : apiUrl;
const facilitiesBase = managementBase.replace(/\/api$/, "");
const sessionKey = "sdms.access";
export const token = () => sessionStorage.getItem(sessionKey);
export function signOut(message = "") {
  sessionStorage.removeItem(sessionKey);
  window.dispatchEvent(new CustomEvent("sdms-logout", { detail: message }));
}

const messages = {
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
  "Invalid contract transition": "Trạng thái hợp đồng đã thay đổi. Hãy làm mới danh sách.",
  "Check-in required": "Hãy xác nhận nhận phòng trước khi lập hóa đơn.",
  "Invalid billing month": "Tháng hóa đơn phải nằm trong thời hạn hợp đồng.",
  "Invalid due date": "Hạn thanh toán phải từ đầu tháng hóa đơn trở đi.",
  "Invalid fee": "Chi phí phải là số nguyên không âm.",
  "Total must be positive": "Tổng hóa đơn phải lớn hơn 0 đồng.",
  "Fee conflicts with utility allocation": "Tiền điện hoặc nước khác mức phân bổ. Hãy để trống để dùng mức đã phân bổ.",
  "Invalid date": "Ngày không hợp lệ.",
  "Payment already started or completed": "Hóa đơn đang được xử lý hoặc đã thanh toán. Hãy kiểm tra lịch sử giao dịch.",
  "Only unpaid invoices can be paid": "Hóa đơn đã thanh toán hoặc đã hủy.",
  "Idempotency-Key already used for another request": "Yêu cầu bị trùng mã. Hãy kiểm tra lại hóa đơn.",
};
export function request(path, method = "GET", body) {
  return send(managementBase, path, method, body);
}

export function facilitiesRequest(path, method = "GET", body) {
  return send(facilitiesBase, path, method, body);
}

async function send(base, path, method, body, paymentKey) {
  path = path.replace(/^\/+/, "");
  const login = base === managementBase && path === "auth/login";
  const jwt = login ? null : token();
  if (!login && !jwt) throw Error("Vui lòng đăng nhập lại.");
  const headers = { Accept: "application/json" };
  if (jwt) headers.Authorization = "Bearer " + jwt;
  if (body) headers["Content-Type"] = "application/json";
  if (paymentKey) headers["Idempotency-Key"] = paymentKey;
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
    data = await res.json();
  } catch (e) {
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
    const error = Error(
      messages[data.error] ||
        (path === "payments" && res.status === 409 &&
          "Giao dịch bị trùng hoặc hóa đơn đã thay đổi. Hãy kiểm tra lại lịch sử.") ||
        (path === "invoices" && res.status === 409 &&
          "Xung đột hóa đơn. Hãy tải lại và kiểm tra tháng đã lập.") ||
        (path.startsWith("registrations") && res.status === 409 &&
          "Thông tin đã thay đổi. Hãy kiểm tra đơn và tình trạng phòng.") ||
        {
          400: "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.",
          403: "Bạn không có quyền thực hiện thao tác này.",
          404: "Không tìm thấy dữ liệu.",
          409: "Dữ liệu bị trùng hoặc xung đột. Kiểm tra email, mã sinh viên và liên kết tài khoản.",
          500: "Máy chủ gặp lỗi. Kiểm tra cấu hình JWT và schema MySQL.",
          503: "Không kết nối được cơ sở dữ liệu.",
        }[res.status] ||
        "Yêu cầu thất bại (HTTP " + res.status + ").",
    );
    error.status = res.status;
    throw error;
  }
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
    const error = Error("Hóa đơn đã thay đổi. Hãy kiểm tra lại số tiền và trạng thái.");
    error.status = 409;
    throw error;
  }
  // Giữ khóa qua lần tải lại trang nếu chưa nhận được kết quả từ máy chủ.
  const key = previous || crypto.randomUUID();
  sessionStorage.setItem(slot, key);
  try {
    const payment = await send(
      managementBase, "payments", "POST", { invoice_id: invoice.id }, key,
    );
    if (
      payment?.invoice_id !== invoice.id || !payment.transaction_code ||
      !["SUCCESS", "PENDING", "FAILED"].includes(payment.status)
    ) {
      throw Error("Chưa xác định được kết quả. Hãy kiểm tra lịch sử giao dịch.");
    }
    sessionStorage.removeItem(slot);
    return payment;
  } catch (error) {
    if ([400, 403, 404, 409].includes(error.status)) sessionStorage.removeItem(slot);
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
