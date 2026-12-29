import { Dialog, DialogLoader, Facts, choices, roomLabel } from "./Operations";
import Billing from "./Billing";
import React, { useState, useEffect } from "react";
import { BedDouble, RefreshCw, Search } from "lucide-react";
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
  const reviews = rows.map((r) => {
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
  return { rows: reviews, students, rooms };
}

const actions = {
  approve: "Duyệt và phân giường",
  reject: "Từ chối đơn",
  withdraw: "Hủy đơn",
  recover: "Tạo hợp đồng",
  checkin: "Xác nhận nhận phòng",
  cancel: "Hủy giữ chỗ",
  checkout: "Xác nhận trả phòng",
};
const transitions = {
  checkin: "ACTIVE",
  cancel: "CANCELLED",
  checkout: "COMPLETED",
};
const isDestructive = (action) =>
  ["cancel", "withdraw", "reject", "checkout"].includes(action);

function Confirm({ row, action, close, done }) {
  async function save(form) {
    if (action === "recover")
      await request("contracts", "POST", { registration_id: row.id });
    else if (transitions[action])
      await request("contracts/" + row.contract.id, "PATCH", {
        status: transitions[action],
      });
    else {
      const data = {
        status: {
          approve: "APPROVED",
          reject: "REJECTED",
          withdraw: "CANCELLED",
        }[action],
      };
      if (action === "reject") {
        data.rejection_reason = form.get("reason").trim();
        if (!data.rejection_reason) throw Error("Vui lòng nhập lý do từ chối.");
      }
      await request("registrations/" + row.id, "PATCH", data);
    }
    done();
  }
  return (
    <Dialog
      title={actions[action]}
      submit="Xác nhận"
      danger={isDestructive(action)}
      {...{ close, save }}
    >
      <p>
        Đơn #{row.id} · {row.studentName}
      </p>
      <div className="stay-room">
        <b>
          {row.location} {row.contract && " · " + row.bedName}
        </b>
        <p>
          {date(row.requested_start)} – {date(row.requested_end)}
        </p>
      </div>
      {["approve", "recover"].includes(action) && (
        <p>Hệ thống sẽ chọn giường trống và tạo hợp đồng giữ chỗ.</p>
      )}
      {action === "checkin" && (
        <p>
          Chỉ xác nhận khi sinh viên đã nhận phòng. Hệ thống sẽ ghi nhận thời
          điểm hiện tại.
        </p>
      )}
      {action === "checkout" && (
        <p>
          Thao tác này kết thúc hợp đồng, ghi thời điểm trả phòng và giải phóng
          giường.
        </p>
      )}
      {action === "cancel" && (
        <p>Hợp đồng giữ chỗ sẽ bị hủy và giường được trả lại cho phòng.</p>
      )}
      {action === "withdraw" && (
        <p>Đơn này sẽ bị hủy và không thể duyệt lại.</p>
      )}
      {action === "reject" && (
        <label>
          Lý do từ chối
          <textarea name="reason" required maxLength={500} rows={3} />
        </label>
      )}
    </Dialog>
  );
}

function NewRegistration({ data, close, done }) {
  const [id, select] = useState("");
  const pending = new Set(
    data.rows.filter((r) => r.status === "PENDING").map((r) => r.student_id),
  );
  const available = data.students.filter(
    (s) => !s.contract_status && !pending.has(s.id),
  );
  const student = available.find((s) => s.id === id);
  const rooms = data.rooms.filter(
    (r) =>
      r.available_for_registration > 0 &&
      ["ANY", student?.gender].includes(r.gender_policy),
  );
  async function save(form) {
    const { room, requested_start, requested_end, note } =
      Object.fromEntries(form);
    if (requested_end <= requested_start)
      throw Error("Ngày kết thúc phải sau ngày bắt đầu.");
    const body = {
      student_id: id,
      room_id: Number(room),
      requested_start,
      requested_end,
    };
    if (note.trim()) body.note = note.trim();
    const row = await request("registrations", "POST", body);
    done(row.id);
  }
  return (
    <Dialog
      title="Đăng ký hộ sinh viên"
      close={close}
      save={save}
      submit="Gửi đơn"
      disabled={!student || !rooms.length}
    >
      <label>
        Sinh viên
        <select
          required
          value={id}
          onChange={(e) => select(Number(e.target.value) || "")}
        >
          <option value="">Chọn sinh viên</option>
          {choices(available, (s) => s.student_code + " · " + s.full_name)}
        </select>
      </label>
      {!available.length && (
        <p>Không còn sinh viên chưa có đơn chờ duyệt hoặc hợp đồng lưu trú.</p>
      )}
      <label>
        Phòng
        <select
          key={id}
          name="room"
          required
          disabled={!student}
          defaultValue=""
        >
          <option value="">Chọn phòng</option>
          {choices(
            rooms,
            (r) =>
              roomLabel(r) + " · " + prices.format(r.monthly_price) + "/tháng",
          )}
        </select>
      </label>
      {student && !rooms.length && <p role="alert">Không còn phòng phù hợp.</p>}
      <div className="stay-dates">
        <label>
          Ngày bắt đầu
          <input type="date" required name="requested_start" />
        </label>
        <label>
          Ngày kết thúc
          <input type="date" required name="requested_end" />
        </label>
      </div>
      <label>
        Ghi chú
        <textarea rows={3} name="note" maxLength={2000} />
      </label>
    </Dialog>
  );
}

function ReviewDetails({ row, close }) {
  const load = () =>
    Promise.all([
      request("registrations/" + row.id),
      row.contract ? request("contracts/" + row.contract.id) : null,
    ]);
  return (
    <DialogLoader load={load} close={close}>
      {([r, c]) => (
        <Dialog title={"Đơn đăng ký #" + r.id} close={close}>
          <Facts
            items={[
              ["Sinh viên", row.studentName],
              ["Phòng", row.location],
              [
                "Thời gian",
                date(r.requested_start) + " – " + date(r.requested_end),
              ],
              ["Trạng thái", decisions[r.status]],
              ["Ghi chú", r.note],
              ["Lý do từ chối", r.rejection_reason],
              ["Ngày xét", r.reviewed_at && date(r.reviewed_at)],
            ]}
          />
          {c && (
            <>
              <h2>Hợp đồng #{c.id}</h2>
              <Facts
                items={[
                  ["Mã hợp đồng", c.contract_code],
                  ["Trạng thái", stays[c.status]],
                  ["Giường", row.bedName],
                  ["Thời hạn", date(c.start_date) + " – " + date(c.end_date)],
                  ["Đơn giá tháng", prices.format(c.monthly_price)],
                  ["Nhận phòng", c.check_in_at && date(c.check_in_at)],
                  ["Trả phòng", c.check_out_at && date(c.check_out_at)],
                ]}
              />
            </>
          )}
        </Dialog>
      )}
    </DialogLoader>
  );
}

export default function Review() {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [version, reload] = useState(0);
  const [query, search] = useState(""),
    [filter, setFilter] = useState(""),
    [modal, open] = useState(null),
    [focusId, focus] = useState(null);
  const rows = data?.rows;
  useEffect(() => {
    let current = true;
    loadReviews()
      .then((data) => {
        if (current) setData(data);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [version]);
  function refresh() {
    setData(null);
    setError("");
    reload((v) => v + 1);
  }
  function done(id = modal.row.id) {
    focus(id);
    search("");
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
        {rows && (
          <button className="primary" onClick={() => open({ action: "new" })}>
            Đăng ký hộ
          </button>
        )}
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
              className={isDestructive(action) ? "cancel-stay" : "primary"}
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
              <button
                className="link"
                onClick={() => open({ action: "view", row })}
              >
                Chi tiết lưu trú
              </button>
              {row.note && <p>Ghi chú · {row.note}</p>}
              {row.status === "REJECTED" && (
                <p>Lý do từ chối · {row.rejection_reason}</p>
              )}
              {row.status === "PENDING" && (
                <div className="row">
                  {button("approve")}
                  {button("reject")}
                  {button("withdraw")}
                </div>
              )}
              {row.status === "APPROVED" && !c && (
                <div className="row">
                  <p>Đơn đã duyệt chưa có hợp đồng.</p>
                  {button("recover")}
                </div>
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
                  {c.status === "RESERVED" && (
                    <div className="row">
                      {button("checkin")}
                      {button("cancel")}
                    </div>
                  )}
                  {c.status === "ACTIVE" && button("checkout")}
                  {["ACTIVE", "COMPLETED"].includes(c.status) && (
                    <Billing contract={c} canCreate />
                  )}
                </>
              )}
            </section>
          );
        })
      )}
      {modal &&
        (modal.action === "new" ? (
          <NewRegistration data={data} close={() => open(null)} done={done} />
        ) : modal.action === "view" ? (
          <ReviewDetails row={modal.row} close={() => open(null)} />
        ) : (
          <Confirm {...modal} close={() => open(null)} done={done} />
        ))}
    </div>
  );
}
