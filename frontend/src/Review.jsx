import Billing from "./Billing";
import React, { useState, useEffect, useRef } from "react";
import { BedDouble, RefreshCw, Search, X } from "lucide-react";
import { facilitiesRequest, listRows, request } from "./api";
import { prices } from "./Rooms";
import "./review.css";

const decisions = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Bị từ chối",
  CANCELLED: "Đã hủy",
};
const stays = {
  RESERVED: "Đã giữ chỗ",
  ACTIVE: "Đang lưu trú",
  COMPLETED: "Đã kết thúc",
  CANCELLED: "Đã hủy",
};
const date = (value) => value.slice(0, 10).split("-").reverse().join("/");
const index = (rows, key = "id") =>
  new Map(rows.map((r) => [String(r[key]), r]));
async function loadReviews() {
  const [rows, students, contracts, rooms, beds] = await Promise.all([
    listRows("registrations"),
    listRows("students"),
    listRows("contracts"),
    facilitiesRequest("rooms"),
    facilitiesRequest("beds"),
  ]);
  const people = index(students),
    buildings = index(rooms),
    assigned = index(contracts, "registration_id"),
    slots = index(beds);
  return rows.map((r) => {
    const student = people.get(String(r.student_id)),
      room = buildings.get(String(r.room_id)),
      contract = assigned.get(String(r.id));
    const bed = contract && slots.get(String(contract.bed_id));
    return {
      ...r,
      contract,
      studentName: student
        ? student.full_name + " · " + student.student_code
        : "Sinh viên #" + r.student_id,
      location: room
        ? room.building_name + " · Phòng " + room.room_number
        : "Mã phòng #" + r.room_id,
      bedName: bed
        ? "Giường " + bed.bed_number
        : "Mã giường #" + contract?.bed_id,
    };
  });
}

const actions = {
  approve: "Duyệt và phân giường",
  reject: "Từ chối đơn",
  checkin: "Xác nhận nhận phòng",
};
function Confirm({ row, action, close, done }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const reason = event.currentTarget.elements.reason?.value.trim();
    if (action === "reject" && !reason)
      return setError("Vui lòng nhập lý do từ chối.");
    setBusy(true);
    try {
      if (action === "checkin")
        await request("contracts/" + row.contract.id, "PATCH", {
          status: "ACTIVE",
        });
      else
        await request(
          "registrations/" + row.id,
          "PATCH",
          action === "approve"
            ? { status: "APPROVED" }
            : { status: "REJECTED", rejection_reason: reason },
        );
      done();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <dialog
      className="bed-dialog residence"
      ref={ref}
      aria-labelledby="review-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <section>
        <div className="row spread">
          <h2 id="review-title">{actions[action]}</h2>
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
          Đơn #{row.id} · {row.studentName}
        </p>
        <div className="stay-room">
          <b>{row.location}</b>
          <p>
            {date(row.requested_start)} – {date(row.requested_end)}
          </p>
        </div>
        <form onSubmit={submit}>
          {action === "approve" && (
            <p>
              Hệ thống sẽ chọn giường trống và tạo hợp đồng giữ chỗ khi duyệt
              đơn.
            </p>
          )}
          {action === "checkin" && (
            <p>
              {row.bedName} · Chỉ xác nhận khi sinh viên đã nhận phòng. Hệ thống
              sẽ ghi nhận thời điểm hiện tại.
            </p>
          )}
          {action === "reject" && (
            <label>
              Lý do từ chối
              <textarea name="reason" required maxLength={500} rows={3} />
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button
            className={"primary " + (action === "reject" ? "deny" : "")}
            disabled={busy}
          >
            {busy ? "Đang xử lý…" : "Xác nhận"}
          </button>
        </form>
      </section>
    </dialog>
  );
}

export default function Review() {
  const [rows, setRows] = useState(null),
    [error, setError] = useState(""),
    [version, reload] = useState(0);
  const [query, search] = useState(""),
    [filter, setFilter] = useState(""),
    [modal, open] = useState(null),
    [focusId, focus] = useState(null);
  useEffect(() => {
    let current = true;
    loadReviews()
      .then((data) => {
        if (current) setRows(data);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [version]);
  function refresh() {
    setRows(null);
    setError("");
    reload((v) => v + 1);
  }
  function done() {
    focus(modal.row.id);
    setFilter("");
    open(null);
    refresh();
  }
  const filtered = (rows || [])
    .filter(
      (r) =>
        (!filter || r.status === filter) &&
        ["#" + r.id, r.studentName, r.location, r.contract?.contract_code]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.id === focusId) - Number(a.id === focusId) ||
        Number(b.status === "PENDING") - Number(a.status === "PENDING"),
    );
  return (
    <div className="residence review">
      <div className="heading">
        <div>
          <h1>Duyệt lưu trú</h1>
          <p>Xét đơn, phân giường và xác nhận nhận phòng.</p>
        </div>
        <button className="link" onClick={refresh} disabled={!rows && !error}>
          <RefreshCw size={16} />
          Làm mới
        </button>
      </div>
      <section className="room-filters">
        <div className="field">
          <Search />
          <input
            type="search"
            aria-label="Tìm đơn"
            placeholder="Mã đơn, sinh viên, phòng, hợp đồng"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <select
          aria-label="Trạng thái đơn"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(decisions).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </section>
      {error ? (
        <section role="alert">
          {error}{" "}
          <button className="link" onClick={refresh}>
            Thử lại
          </button>
        </section>
      ) : !rows ? (
        <section role="status">Đang tải đơn và hợp đồng…</section>
      ) : !filtered.length ? (
        <section>Không có đơn phù hợp.</section>
      ) : (
        filtered.map((row) => {
          const c = row.contract;
          const button = (action) => (
            <button
              className={action === "reject" ? "cancel-stay" : "primary"}
              onClick={() => open({ action, row })}
            >
              {actions[action]}
            </button>
          );
          return (
            <section key={row.id}>
              <div className="row spread">
                <h2>
                  Đơn #{row.id} · {row.studentName}
                </h2>
                <span className={"room-tag " + row.status}>
                  {decisions[row.status]}
                </span>
              </div>
              <p>
                <b>{row.location}</b> · {date(row.requested_start)} –{" "}
                {date(row.requested_end)}
              </p>
              {row.note && <p>Ghi chú · {row.note}</p>}
              {row.status === "REJECTED" && (
                <p>Lý do từ chối · {row.rejection_reason}</p>
              )}
              {row.status === "PENDING" && (
                <div className="row">
                  {button("approve")}
                  {button("reject")}
                </div>
              )}
              {row.status === "APPROVED" && !c && (
                <p role="alert">
                  Chưa tìm thấy hợp đồng cho đơn này. Hãy làm mới danh sách.
                </p>
              )}
              {c && (
                <>
                  <div className="stay-room">
                    <div className="row">
                      <BedDouble size={19} />
                      <b>{row.bedName}</b>
                      <span
                        className={
                          "room-tag " + (c.status === "ACTIVE" ? "free" : "")
                        }
                      >
                        {stays[c.status]}
                      </span>
                    </div>
                    <p>
                      Hợp đồng #{c.id} · {c.contract_code}
                    </p>
                    <p>Tiền phòng · {prices.format(c.monthly_price)} / tháng</p>
                  </div>
                  {c.status === "RESERVED" && button("checkin")}
                  {["ACTIVE", "COMPLETED"].includes(c.status) && (
                    <Billing contract={c} canCreate />
                  )}
                </>
              )}
            </section>
          );
        })
      )}
      {modal && <Confirm {...modal} close={() => open(null)} done={done} />}
    </div>
  );
}
