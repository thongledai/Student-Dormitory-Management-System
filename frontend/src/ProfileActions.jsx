import React, { useState } from "react";
import { KeyRound, Activity } from "lucide-react";
import { facilitiesRequest, request, signOut } from "./api";
import { Dialog, DialogLoader, Facts } from "./Operations";

export default function ProfileActions({ manager }) {
  const [action, open] = useState("");
  const close = () => open("");
  async function change(form) {
    const current_password = form.get("current"),
      new_password = form.get("password");
    if (current_password === new_password)
      throw Error("Mật khẩu mới phải khác mật khẩu hiện tại.");
    if (new_password !== form.get("repeat"))
      throw Error("Hai lần nhập mật khẩu mới chưa khớp.");
    await request("auth/change-password", "POST", {
      current_password,
      new_password,
    });
    signOut("Đã đổi mật khẩu. Vui lòng đăng nhập lại.");
  }
  return (
    <>
      <div className="ops-actions">
        {manager && (
          <button className="link" onClick={() => open("health")}>
            <Activity size={17} />
            Kiểm tra kết nối
          </button>
        )}
        <button className="link" onClick={() => open("password")}>
          <KeyRound size={17} />
          Đổi mật khẩu
        </button>
      </div>
      {action === "health" && (
        <DialogLoader load={() => facilitiesRequest("health")} close={close}>
          {(info) => (
            <Dialog title="Kết nối hệ thống" close={close}>
              <Facts
                items={[
                  ["Ứng dụng", info.application],
                  ["Phiên bản", info.version],
                  ["API", info.status],
                  ["Cơ sở dữ liệu", info.database],
                ]}
              />
            </Dialog>
          )}
        </DialogLoader>
      )}
      {action === "password" && (
        <Dialog
          title="Đổi mật khẩu"
          close={close}
          submit="Đổi mật khẩu"
          save={change}
        >
          <label>
            Mật khẩu hiện tại
            <input
              name="current"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
            />
          </label>
          <label>
            Mật khẩu mới
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={128}
            />
          </label>
          <label>
            Nhập lại mật khẩu mới
            <input
              name="repeat"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={128}
            />
          </label>
          <p>
            Dùng từ 12 đến 128 ký tự. Đổi mật khẩu sẽ đăng xuất các phiên hiện
            tại.
          </p>
        </Dialog>
      )}
    </>
  );
}
