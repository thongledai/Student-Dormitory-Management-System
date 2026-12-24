import React, { useEffect, useRef, useState } from "react";
import { BedDouble, ChevronRight, RefreshCw, Search, X } from "lucide-react";
import { facilitiesRequest } from "./api";
import "./rooms.css";

const policies = { ANY: "Không giới hạn", MALE: "Nam", FEMALE: "Nữ" };
export const prices = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

export function useFacilities(path) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let current = true;
    facilitiesRequest(path)
      .then((data) => {
        if (current) setRows(data);
      })
      .catch((err) => {
        if (current) setError(err.message);
      });
    return () => {
      current = false;
    };
  }, [path, version]);

  function reload() {
    setError("");
    setRows(null);
    setVersion((n) => n + 1);
  }
  return { rows, error, reload };
}

function availability(room) {
  if (room.building_status !== "ACTIVE") return "Tòa tạm đóng";
  if (room.status === "MAINTENANCE") return "Đang bảo trì";
  if (room.status !== "ACTIVE") return "Tạm đóng";
  const count = Number(room.available_for_registration);
  return count > 0 ? "Còn " + count + " chỗ" : "Hết chỗ";
}

function bedState(bed) {
  if (bed.status === "MAINTENANCE") return ["repair", "Bảo trì"];
  if (bed.status !== "ACTIVE") return ["", "Ngừng sử dụng"];
  if (bed.occupancy === "FREE") return ["free", "Trống"];
  if (bed.occupancy === "RESERVED") return ["held", "Đã giữ chỗ"];
  if (bed.occupancy === "OCCUPIED") return ["", "Đang ở"];
  return ["", "Chưa xác định"];
}

function BedDetails({ room, close }) {
  const dialog = useRef(null);
  const { rows, error, reload } = useFacilities("beds?room_id=" + room.id);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="bed-dialog"
      ref={dialog}
      aria-labelledby="bed-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <div className="row spread">
          <h2 id="bed-title">
            {room.building_name} · Phòng {room.room_number}
          </h2>
          <button className="icon" aria-label="Đóng" onClick={close}>
            <X />
          </button>
        </div>
        <p>
          {room.room_type_name} · {room.capacity} giường · {availability(room)}
        </p>
        {error ? (
          <p role="alert">
            {error}{" "}
            <button className="link" onClick={reload}>
              Thử lại
            </button>
          </p>
        ) : !rows ? (
          <p role="status">Đang tải giường…</p>
        ) : rows.length === 0 ? (
          <p>Phòng chưa có dữ liệu giường.</p>
        ) : (
          <div className="bed-grid">
            {rows.map((bed) => {
              const [tone, label] = bedState(bed);
              return (
                <div key={bed.id} className={"row bed-cell " + tone}>
                  <BedDouble size={22} aria-hidden="true" />
                  <div>
                    <b>Giường {bed.bed_number}</b>
                    <span>{label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {Number(room.available_for_registration) === 0 && (
          <p>Phòng hiện không nhận đăng ký.</p>
        )}
      </section>
    </dialog>
  );
}

export default function Rooms({ rows, error, reload, children, action }) {
  const [building, setBuilding] = useState("");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");
  const [onlyFree, setOnlyFree] = useState(false);
  const [selected, setSelected] = useState(null);
  const rooms = rows || [];
  // GET /rooms đã trả kèm tên tòa và loại phòng.
  const buildings = new Map(rooms.map((r) => [r.building_id, r.building_name]));
  const types = new Map(rooms.map((r) => [r.room_type_id, r.room_type_name]));
  const filtered = rooms.filter(
    (r) =>
      (!building || String(r.building_id) === building) &&
      (!type || String(r.room_type_id) === type) &&
      (!onlyFree || r.available_for_registration > 0) &&
      String(r.room_number).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function reset() {
    setBuilding("");
    setType("");
    setQuery("");
    setOnlyFree(false);
  }
  return (
    <div className="room-browser">
      <div className="heading">
        <div>
          <h1>Tra cứu phòng</h1>
          <p>
            Xem giá phòng, số chỗ còn nhận đăng ký và tình trạng từng giường.
          </p>
        </div>
        <button className="link" onClick={reload} disabled={!rows && !error}>
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>
      {children}
      {error ? (
        <section role="alert">
          {error}{" "}
          <button className="link" onClick={reload}>
            Thử lại
          </button>
        </section>
      ) : !rows ? (
        <section role="status">Đang tải danh sách phòng…</section>
      ) : (
        <>
          <section className="room-filters" aria-label="Bộ lọc phòng">
            <div className="field">
              <Search />
              <input
                aria-label="Số phòng"
                placeholder="Tìm số phòng"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              aria-label="Tòa nhà"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
            >
              <option value="">Tất cả tòa nhà</option>
              {[...buildings].map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Loại phòng"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="">Tất cả loại phòng</option>
              {[...types].map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <label className="row">
              <input
                type="checkbox"
                checked={onlyFree}
                onChange={(e) => setOnlyFree(e.target.checked)}
              />
              Chỉ phòng còn chỗ
            </label>
          </section>
          <div className="row spread room-count">
            <p role="status">
              {filtered.length} / {rooms.length} phòng
            </p>
            {(query || building || type || onlyFree) && (
              <button className="link" onClick={reset}>
                Xóa bộ lọc
              </button>
            )}
          </div>
          {filtered.length === 0 && (
            <section>
              {rooms.length
                ? "Không có phòng phù hợp. Hãy thử đổi bộ lọc."
                : "Chưa có dữ liệu phòng."}
            </section>
          )}
          <div className="room-grid">
            {filtered.map((room) => (
              <section key={room.id}>
                <div className="row spread">
                  <h2>
                    {room.building_name} · Phòng {room.room_number}
                  </h2>
                  <span
                    className={
                      "room-tag " +
                      (room.available_for_registration > 0 ? "free" : "")
                    }
                  >
                    {availability(room)}
                  </span>
                </div>
                <p>
                  {room.room_type_name} · {policies[room.gender_policy]}
                </p>
                <div className="row room-capacity">
                  <BedDouble size={18} /> {room.capacity} giường ·{" "}
                  {room.occupied} đang ở · {room.reserved} giữ chỗ
                </div>
                <div className="row spread room-price">
                  <span>
                    <b>{prices.format(room.monthly_price)}</b> / tháng
                  </span>
                  <button
                    className="link"
                    onClick={() => setSelected(room)}
                    aria-label={
                      "Xem giường " +
                      room.building_name +
                      " phòng " +
                      room.room_number
                    }
                  >
                    Xem giường <ChevronRight size={15} />
                  </button>
                </div>
                {action(room)}
              </section>
            ))}
          </div>
          {selected && (
            <BedDetails room={selected} close={() => setSelected(null)} />
          )}
        </>
      )}
    </div>
  );
}
