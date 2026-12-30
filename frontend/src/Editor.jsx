import React, { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { request } from "./api";
import { roles } from "./data";

export default function Editor({ draft, students, own, busy, save }) {
  const [options, setOptions] = useState(null);
  const [error, setError] = useState("");
  const creating = !draft.id;
  useEffect(() => {
    if (!students || !creating) return;
    let current = true;
    request("student-accounts")
      .then((rows) => {
        if (current) setOptions(rows);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [students, creating]);
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    for (const k of Object.keys(data)) {
      if (k !== "password") data[k] = data[k].trim();
      if (
        !data[k] &&
        !["full_name", "email", "student_code", "password"].includes(k)
      )
        delete data[k];
    }
    if (
      students &&
      data.date_of_birth &&
      data.date_of_birth >= new Date().toISOString().slice(0, 10)
    )
      return setError("Ngày sinh phải trước ngày hiện tại.");
    if (data.user_id) data.user_id = Number(data.user_id);
    if (!creating && data.role === draft.role) delete data.role;
    if (!creating && draft.phone && !students && !data.phone)
      return setError("Hãy nhập số điện thoại thay thế.");
    if (!creating && students && draft.faculty && !data.faculty)
      return setError("Hãy nhập tên khoa thay thế.");
    setError("");
    save(data);
  }
  return (
    <form onSubmit={submit}>
      {students ? (
        <>
          {creating ? (
            <label>
              Tài khoản sinh viên
              <select required name="user_id" defaultValue="">
                <option value="">Chọn tài khoản chưa có hồ sơ</option>
                {options?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} · {p.email}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>
              {draft.name} · {draft.email}
            </p>
          )}
          {options?.length === 0 && (
            <p>
              Chưa có tài khoản phù hợp. Quản trị viên cần tạo tài khoản sinh
              viên trước.
            </p>
          )}
          <label>
            Mã sinh viên
            <input
              required
              name="student_code"
              maxLength="30"
              defaultValue={draft.code}
            />
          </label>
          <label>
            Giới tính
            <select required name="gender" defaultValue={draft.gender || ""}>
              <option value="">Chọn giới tính</option>
              <option value="MALE">Nam</option>
              <option value="FEMALE">Nữ</option>
              <option value="OTHER">Khác</option>
            </select>
          </label>
          <label>
            Khoa
            <input
              name="faculty"
              maxLength="100"
              defaultValue={draft.faculty || ""}
            />
          </label>
          <label>
            Lớp
            <input
              name="class_name"
              maxLength="50"
              defaultValue={draft.class_name || ""}
              required={!!draft.class_name}
            />
          </label>
          <label>
            Ngày sinh
            <input
              type="date"
              name="date_of_birth"
              defaultValue={draft.date_of_birth || ""}
              required={!!draft.date_of_birth}
            />
          </label>
          {[
            ["address", "Địa chỉ", 255],
            ["emergency_name", "Người liên hệ khẩn cấp", 150],
            ["emergency_phone", "Số điện thoại khẩn cấp", 20],
          ].map(([key, label, limit]) => (
            <label key={key}>
              {label}
              <input
                name={key}
                maxLength={limit}
                type={key === "emergency_phone" ? "tel" : "text"}
                defaultValue={draft[key] || ""}
                required={!!draft[key]}
                pattern={draft[key] ? "\\s*\\S.*" : undefined}
              />
            </label>
          ))}
          <p className="note">Phòng ở được cập nhật qua hợp đồng lưu trú.</p>
        </>
      ) : (
        <>
          <label>
            Họ tên
            <input
              required
              name="full_name"
              maxLength="150"
              defaultValue={draft.name}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              required
              disabled={own}
              name="email"
              maxLength="255"
              defaultValue={draft.email}
            />
          </label>
          <label>
            Điện thoại
            <input
              type="tel"
              name="phone"
              maxLength="20"
              defaultValue={draft.phone || ""}
            />
          </label>
          {!own && (
            <label>
              Vai trò
              <select name="role" defaultValue={draft.role}>
                {Object.entries(roles).map(([r, t]) => (
                  <option key={r} value={r}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          )}
          {creating && (
            <label>
              Mật khẩu ban đầu
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                minLength="12"
                maxLength="128"
                placeholder="Từ 12 đến 128 ký tự"
                required
              />
            </label>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button
        className="primary"
        disabled={busy || (creating && students && !options?.length)}
      >
        <Check size={17} />
        {busy ? "Đang lưu…" : "Lưu thông tin"}
      </button>
    </form>
  );
}
