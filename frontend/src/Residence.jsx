import Billing from "./Billing";
import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, RefreshCw, X } from "lucide-react";
import { listRows, request } from "./api";
import Rooms, { prices, useFacilities } from "./Rooms";
import "./residence.css";

const statuses = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
  CANCELLED: "Đã hủy",
};
const roomName = (r) => r.building_name + " · Phòng " + r.room_number;
const date = (value) => value.slice(0, 10).split("-").reverse().join("/");

function RegistrationForm({ room, student, close, view }) {
  const dialog = useRef(null);
  const [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState("");
  const invalid = start && end && end <= start;
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (busy || invalid) return;
    const note = event.currentTarget.elements.note.value.trim();
    setBusy(true);
    setError("");
    try {
      await request("registrations", "POST", {
        room_id: Number(room.id),
        requested_start: start,
        requested_end: end,
        ...(note ? { note } : {}),
      });
      setSent(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="bed-dialog residence"
      aria-labelledby="registration-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) sent ? view() : close();
      }}
    >
      <section>
        {sent ? (
          <>
            <CheckCircle2 size={36} color="var(--green)" />
            <h2 id="registration-title">Gửi đơn thành công</h2>
            <p>
              {roomName(room)} · {date(start)} – {date(end)}
            </p>
            <p>Đơn đang chờ duyệt. Giường sẽ được phân khi đơn được duyệt.</p>
            <button className="primary" onClick={view}>
              Xem đơn đăng ký
            </button>
          </>
        ) : (
          <>
            <div className="row spread">
              <h2 id="registration-title">Đăng ký lưu trú</h2>
              <button
                className="icon"
                aria-label="Đóng"
                disabled={busy}
                onClick={close}
              >
                <X />
              </button>
            </div>
            <p>
              {student.full_name} · {student.student_code}
            </p>
            <div className="stay-room">
              <b>{roomName(room)}</b>
              <p>
                {room.room_type_name} · {prices.format(room.monthly_price)} /
                tháng
              </p>
            </div>
            <form onSubmit={submit}>
              <div className="stay-dates">
                <label>
                  Ngày bắt đầu
                  <input
                    type="date"
                    required
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </label>
                <label>
                  Ngày kết thúc
                  <input
                    type="date"
                    required
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </label>
              </div>
              {invalid && (
                <p role="alert">Ngày kết thúc phải sau ngày bắt đầu.</p>
              )}
              <label>
                Ghi chú (không bắt buộc)
                <textarea
                  name="note"
                  rows={3}
                  maxLength={2000}
                  placeholder="Nhập nguyện vọng lưu trú…"
                />
              </label>
              <p>Giường sẽ được phân khi đơn được duyệt.</p>
              {error && <p role="alert">{error}</p>}
              <button className="primary" disabled={busy || !!invalid}>
                {busy ? "Đang gửi…" : "Gửi đơn đăng ký"}
              </button>
            </form>
          </>
        )}
      </section>
    </dialog>
  );
}

function History({ rows, rooms, contracts, reload, go }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const byId = new Map(rooms.map((r) => [String(r.id), r]));
  async function cancel(id) {
    if (
      busy ||
      !window.confirm(
        "Bạn muốn hủy đơn #" + id + "? Thao tác này không thể hoàn tác.",
      )
    )
      return;
    setBusy(true);
    try {
      await request("registrations/" + id, "PATCH", { status: "CANCELLED" });
      reload();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <div className="residence">
      <div className="heading">
        <div>
          <h1>Đơn đăng ký</h1>
          <p>Theo dõi các đơn lưu trú của bạn.</p>
        </div>
        <button className="link" disabled={busy} onClick={reload}>
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>
      {error && <section role="alert">{error}</section>}
      {!rows.length && (
        <section>
          Bạn chưa gửi đơn đăng ký lưu trú.
          <button className="primary" onClick={() => go("rooms")}>
            Tra cứu phòng
          </button>
        </section>
      )}
      {rows.map((r) => {
        const contract = contracts.get(String(r.id));
        const room = byId.get(String(r.room_id));
        return (
          <section key={r.id}>
            <div className="row spread">
              <h2>Đơn #{r.id}</h2>
              <span className={"room-tag " + r.status}>
                {statuses[r.status] || r.status}
              </span>
            </div>
            <p>
              <b>{room ? roomName(room) : "Mã phòng #" + r.room_id}</b>
            </p>
            <p>
              Thời gian lưu trú dự kiến · {date(r.requested_start)} –{" "}
              {date(r.requested_end)}
            </p>
            {r.note && <p>Ghi chú · {r.note}</p>}
            {r.status === "REJECTED" && r.rejection_reason && (
              <p>Lý do từ chối · {r.rejection_reason}</p>
            )}
            {contract && (
              <>
                <p>
                  Hợp đồng #{contract.id} · {contract.contract_code}
                </p>
                <Billing
                  contract={contract}
                  onPayment={(id) => go("payments", id)}
                />
              </>
            )}
            {r.status === "PENDING" && (
              <button
                className="cancel-stay"
                disabled={busy}
                onClick={() => cancel(r.id)}
              >
                Hủy đơn
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}

export default function Residence({ page, go }) {
  const rooms = useFacilities("rooms");
  const [version, refresh] = useState(0);
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  const [selected, select] = useState(null);
  useEffect(() => {
    let current = true;
    Promise.all([
      listRows("registrations"),
      page === "registrations" ? listRows("contracts") : [],
      page === "rooms" ? request("students?limit=1") : [],
    ])
      .then(([rows, stays, [student]]) => {
        const contracts = new Map(
          stays.map((c) => [String(c.registration_id), c]),
        );
        if (current) setData({ rows, student, contracts });
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [version, page]);
  function reload() {
    setData(null);
    setError("");
    refresh((v) => v + 1);
    rooms.reload();
  }
  const view = () => go("registrations");
  const student = data?.student;
  const pending = data?.rows.some((r) => r.status === "PENDING");
  const blocked = !data
    ? "Đang kiểm tra hồ sơ…"
    : pending
      ? "Bạn đã có đơn chờ duyệt."
      : !student
        ? "Tài khoản chưa liên kết với hồ sơ sinh viên."
        : ["ACTIVE", "RESERVED"].includes(student.contract_status)
          ? "Bạn đã có hợp đồng lưu trú hoặc đã được giữ chỗ."
          : "";
  const failure = error && (
    <section role="alert">
      {error}{" "}
      <button className="link" onClick={reload}>
        Thử lại
      </button>
    </section>
  );
  if (page === "registrations")
    return (
      failure ||
      (!data ? (
        <section role="status">Đang tải đơn đăng ký…</section>
      ) : (
        <History
          rows={data.rows}
          contracts={data.contracts}
          rooms={rooms.rows || []}
          reload={reload}
          go={go}
        />
      ))
    );
  function action(room) {
    const closed =
      room.status !== "ACTIVE" ||
      room.building_status !== "ACTIVE" ||
      !(room.available_for_registration > 0);
    const mismatch =
      student &&
      room.gender_policy !== "ANY" &&
      room.gender_policy !== student.gender;
    return (
      <button
        className="primary"
        disabled={!!blocked || closed || mismatch}
        onClick={() => select(room)}
      >
        {closed
          ? "Không nhận đăng ký"
          : mismatch
            ? "Không phù hợp giới tính"
            : "Đăng ký"}
      </button>
    );
  }
  return (
    <Rooms {...rooms} reload={reload} action={action}>
      {failure ||
        (blocked && (
          <section className="row spread stay-warning">
            {blocked}
            {pending && (
              <button className="link" onClick={view}>
                Xem đơn
              </button>
            )}
          </section>
        ))}
      {selected && (
        <RegistrationForm
          room={selected}
          student={student}
          close={() => select(null)}
          view={view}
        />
      )}
    </Rooms>
  );
}
