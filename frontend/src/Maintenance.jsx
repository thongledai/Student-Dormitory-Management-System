import React, { useState } from "react";
import { facilitiesRequest, listRows } from "./api";
import {
  choices,
  Dialog,
  Load,
  options,
  Records,
  roomLabel,
} from "./Operations";
import { facilityWrite } from "./operation";
import { prices } from "./Rooms";

const resource = "maintenance-requests";
const categories = {
  ELECTRICITY: "Điện",
  WATER: "Nước",
  INTERNET: "Internet",
  FURNITURE: "Nội thất",
  OTHER: "Khác",
};
const priorities = { LOW: "Thấp", MEDIUM: "Vừa", HIGH: "Cao" };
const states = {
  OPEN: "Mới tạo",
  IN_PROGRESS: "Đang xử lý",
  RESOLVED: "Đã xử lý",
  CLOSED: "Đã đóng",
};

async function loadRequests(account) {
  const [rows, buildings, rooms, beds, contracts, users] = await Promise.all([
    ...[resource, "buildings", "rooms", "beds"].map((path) =>
      facilitiesRequest(path),
    ),
    listRows("contracts"),
    account.role === "ADMIN" ? listRows("users") : [],
  ]);
  const active = contracts.find((c) => c.status === "ACTIVE");
  const current = rooms.find((r) => r.id === active?.room_id);
  return { rows, buildings, rooms, beds, contracts, users, active, current };
}

function ReportForm({ account, data, row, close, done }) {
  const { buildings, rooms, beds, contracts, users, active, current } = data;
  const student = account.role === "STUDENT";
  const item = row || {};
  const [building, setBuilding] = useState(item.building_id || "");
  const [room, setRoom] = useState(item.room_id || "");
  const [bed, setBed] = useState(item.bed_id || "");
  const [assignee, setAssignee] = useState(item.assigned_to || "");
  async function save(form, replace) {
    const text = (key) => form.get(key).trim();
    const body = {
      title: text("title"),
      description: text("description"),
      category: form.get("category"),
    };
    if (!body.title || !body.description)
      throw Error("Vui lòng nhập tiêu đề và mô tả.");
    if (student) {
      body.building_id = current.building_id;
      if (form.get("location") !== "building") {
        body.room_id = current.id;
        body.contract_id = active.id;
        if (form.get("location") === "bed") body.bed_id = active.bed_id;
      }
    } else {
      Object.assign(body, {
        building_id: building,
        room_id: room || null,
        bed_id: bed || null,
        contract_id: Number(form.get("contract")) || null,
        assigned_to: Number(assignee) || null,
        priority: form.get("priority"),
        status: form.get("status"),
        resolution_note: text("note") || null,
        repair_cost: form.get("cost") || null,
      });
    }
    await facilitiesRequest(...facilityWrite(resource, row, body, replace));
    done();
  }
  return (
    <Dialog
      allowReplace={!!row}
      title={row ? "Cập nhật yêu cầu #" + row.id : "Gửi yêu cầu bảo trì"}
      close={close}
      save={save}
      submit={row ? "Lưu thay đổi" : "Gửi yêu cầu"}
    >
      {student ? (
        <label>
          Vị trí
          <select name="location" defaultValue="room">
            <option value="building">
              Khu vực chung tòa {current.building_code}
            </option>
            <option value="room">{roomLabel(current)}</option>
            <option value="bed">
              Giường {beds.find((b) => b.id === active.bed_id)?.bed_number} ·{" "}
              {roomLabel(current)}
            </option>
          </select>
        </label>
      ) : (
        <>
          <div className="stay-dates">
            <label>
              Tòa nhà
              <select
                required
                value={building}
                onChange={(e) => {
                  setBuilding(Number(e.target.value) || "");
                  setRoom("");
                  setBed("");
                }}
              >
                <option value="">Chọn tòa nhà</option>
                {choices(buildings, (r) => r.name)}
              </select>
            </label>
            <label>
              Phòng
              <select
                disabled={!building}
                value={room}
                onChange={(e) => {
                  setRoom(Number(e.target.value) || "");
                  setBed("");
                }}
              >
                <option value="">Khu vực chung</option>
                {choices(
                  rooms.filter((r) => r.building_id === building),
                  (r) => r.room_number,
                )}
              </select>
            </label>
          </div>
          {!!room && (
            <div className="stay-dates">
              <label>
                Giường
                <select
                  value={bed}
                  onChange={(e) => setBed(Number(e.target.value) || "")}
                >
                  <option value="">Cả phòng</option>
                  {choices(
                    beds.filter((b) => b.room_id === room),
                    (b) => b.bed_number,
                  )}
                </select>
              </label>
              <label>
                Hợp đồng
                <select
                  key={room + "-" + bed}
                  name="contract"
                  defaultValue={item.contract_id || ""}
                >
                  <option value="">Không chọn</option>
                  {choices(
                    contracts.filter(
                      (c) => c.room_id === room && (!bed || c.bed_id === bed),
                    ),
                    (c) => c.contract_code || "#" + c.id,
                  )}
                </select>
              </label>
            </div>
          )}
        </>
      )}
      <label>
        Hạng mục
        <select name="category" defaultValue={item.category}>
          {options(categories)}
        </select>
      </label>
      <label>
        Tiêu đề
        <input
          name="title"
          required
          maxLength={200}
          defaultValue={item.title}
        />
      </label>
      <label>
        Mô tả
        <textarea
          name="description"
          required
          maxLength={65535}
          rows="3"
          defaultValue={item.description}
        />
      </label>
      {!student && (
        <>
          <div className="stay-dates">
            <label>
              Ưu tiên
              <select name="priority" defaultValue={item.priority || "MEDIUM"}>
                {options(priorities)}
              </select>
            </label>
            <label>
              Trạng thái
              <select name="status" defaultValue={item.status}>
                {options(
                  item.status === "CLOSED" ? { CLOSED: states.CLOSED } : states,
                )}
              </select>
            </label>
          </div>
          {account.role === "ADMIN" ? (
            <label>
              Người xử lý
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
              >
                <option value="">Chưa phân công</option>
                {choices(
                  users.filter((u) => ["STAFF", "ADMIN"].includes(u.role)),
                  (u) => u.full_name + " · #" + u.id,
                )}
              </select>
            </label>
          ) : (
            <>
              <label>
                ID người xử lý
                <input
                  type="number"
                  min={1}
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="Chưa phân công"
                />
              </label>
              <button
                type="button"
                className="link"
                onClick={() => setAssignee(account.id)}
              >
                Tôi nhận xử lý
              </button>
            </>
          )}
          <label>
            Chi phí sửa chữa (đ)
            <input
              name="cost"
              type="number"
              min={0}
              max={99999999999999}
              defaultValue={item.repair_cost}
            />
          </label>
          <label>
            Kết quả xử lý
            <textarea
              name="note"
              rows="2"
              defaultValue={item.resolution_note}
            />
          </label>
        </>
      )}
    </Dialog>
  );
}

function Requests({ account, data, reload }) {
  const student = account.role === "STUDENT";
  const places = new Map(data.buildings.map((r) => [r.id, r.name]));
  const rooms = new Map(data.rooms.map((r) => [r.id, roomLabel(r)]));
  const beds = new Map(data.beds.map((r) => [r.id, r.bed_number]));
  const location = (r) => rooms.get(r.room_id) || places.get(r.building_id);
  const staff = new Map(data.users.map((u) => [u.id, u.full_name]));
  return (
    <>
      {student && !data.current && (
        <p className="ops-banner">Bạn có thể gửi yêu cầu khi đã nhận phòng.</p>
      )}
      <Records
        {...{ resource, reload }}
        name="yêu cầu bảo trì"
        rows={data.rows}
        admin={account.role === "ADMIN"}
        canCreate={!student || !!data.current}
        canEdit={!student}
        filters={states}
        columns={["Yêu cầu", "Vị trí", "Hạng mục", "Ưu tiên", "Trạng thái"]}
        cells={(r) => [
          "#" + r.id + " · " + r.title,
          location(r),
          categories[r.category],
          priorities[r.priority],
          states[r.status],
        ]}
        searchText={(r) =>
          [r.title, location(r), categories[r.category], r.description].join(
            " ",
          )
        }
        details={(r) => [
          ["Tiêu đề", r.title],
          ["Vị trí", location(r)],
          ["Giường", beds.get(r.bed_id)],
          ["Hợp đồng", r.contract_id],
          ["Hạng mục", categories[r.category]],
          ["Mô tả", r.description],
          ["Ưu tiên", priorities[r.priority]],
          ["Trạng thái", states[r.status]],
          [
            "Người báo",
            student
              ? account.name
              : staff.get(r.reported_by) || "#" + r.reported_by,
          ],
          [
            "Người xử lý",
            r.assigned_to
              ? staff.get(r.assigned_to) || "#" + r.assigned_to
              : "Chưa phân công",
          ],
          ["Kết quả", r.resolution_note],
          [
            "Chi phí",
            r.repair_cost != null ? prices.format(r.repair_cost) : null,
          ],
        ]}
        renderForm={(row, close, done) => (
          <ReportForm {...{ account, data, row, close, done }} />
        )}
      />
    </>
  );
}

export default function Maintenance({ account }) {
  return (
    <div className="ops">
      <div className="heading">
        <div>
          <h1>Bảo trì</h1>
          <p>
            {account.role === "STUDENT"
              ? "Báo hỏng và theo dõi yêu cầu của bạn."
              : "Tiếp nhận, phân công và theo dõi sửa chữa."}
          </p>
        </div>
      </div>
      <Load load={() => loadRequests(account)}>
        {(data, reload) => <Requests {...{ account, data, reload }} />}
      </Load>
    </div>
  );
}
