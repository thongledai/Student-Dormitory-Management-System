import React from "react";
import { facilitiesRequest } from "./api";
import { prices } from "./Rooms";
import {
  choices,
  Dialog,
  Load,
  options,
  Records,
  roomLabel,
  Tabs,
} from "./Operations";
import { facilityWrite } from "./operation";

const tabs = {
  buildings: "Tòa nhà",
  "room-types": "Loại phòng",
  rooms: "Phòng",
  beds: "Giường",
};
const buildingStates = { ACTIVE: "Hoạt động", INACTIVE: "Ngừng sử dụng" };
const states = { ...buildingStates, MAINTENANCE: "Bảo trì" };
const occupancy = {
  FREE: "Còn trống",
  RESERVED: "Đã giữ chỗ",
  OCCUPIED: "Đang ở",
};
const policy = { ANY: "Không giới hạn", MALE: "Nam", FEMALE: "Nữ" };
const money = (value) => prices.format(value);
function status(row) {
  return (
    <small
      className={
        row.status === "ACTIVE"
          ? "positive"
          : row.status === "INACTIVE"
            ? "negative"
            : "waiting"
      }
    >
      {states[row.status]}
    </small>
  );
}

async function fetchCatalog(resource) {
  const [rows, buildings, types, rooms, summary] = await Promise.all([
    facilitiesRequest(resource),
    resource === "rooms" ? facilitiesRequest("buildings") : [],
    resource === "rooms" ? facilitiesRequest("room-types") : [],
    resource === "beds" ? facilitiesRequest("rooms") : [],
    resource === "rooms" ? facilitiesRequest("rooms/summary") : null,
  ]);
  return { rows, buildings, types, rooms, summary };
}

function CatalogForm({ resource, row, data, close, done }) {
  const building = resource === "buildings",
    room = resource === "rooms",
    bed = resource === "beds";
  async function save(form, replace) {
    const values = {};
    for (const [key, input] of form) {
      const value = input.trim();
      if (!value && ["address", "description"].includes(key))
        values[key] = null;
      else if (
        !value &&
        room &&
        !row &&
        ["capacity", "monthly_price"].includes(key)
      )
        continue;
      else if (!value) throw Error("Vui lòng nhập đầy đủ thông tin.");
      else if (
        [
          "building_id",
          "room_type_id",
          "room_id",
          "floor",
          "capacity",
          "default_capacity",
          "monthly_price",
          "default_monthly_price",
        ].includes(key)
      )
        values[key] = Number(value);
      else values[key] = value;
    }
    if (bed && row) values.room_id = row.room_id;
    await facilitiesRequest(...facilityWrite(resource, row, values, replace));
    done();
  }
  const item = row || {};
  return (
    <Dialog
      allowReplace={!!row}
      title={(row ? "Sửa " : "Thêm ") + tabs[resource].toLowerCase()}
      save={save}
      close={close}
    >
      {building && (
        <>
          <label>
            Mã tòa nhà
            <input
              name="code"
              required
              maxLength={20}
              defaultValue={item.code}
            />
          </label>
          <label>
            Tên tòa nhà
            <input
              name="name"
              required
              maxLength={100}
              defaultValue={item.name}
            />
          </label>
          <label>
            Địa chỉ
            <input
              name="address"
              maxLength={255}
              defaultValue={item.address || ""}
            />
          </label>
        </>
      )}
      {resource === "room-types" && (
        <>
          <label>
            Tên loại phòng
            <input
              name="name"
              required
              maxLength={100}
              defaultValue={item.name}
            />
          </label>
          <div className="stay-dates">
            <label>
              Sức chứa mặc định
              <input
                name="default_capacity"
                type="number"
                required
                min={1}
                max={65535}
                defaultValue={item.default_capacity}
              />
            </label>
            <label>
              Giá mặc định (đ/tháng)
              <input
                name="default_monthly_price"
                type="number"
                min={0}
                max={99999999999999}
                required
                defaultValue={item.default_monthly_price}
              />
            </label>
          </div>
          <label>
            Mô tả
            <textarea
              rows={3}
              name="description"
              defaultValue={item.description || ""}
            />
          </label>
        </>
      )}
      {room && (
        <>
          {(!data.buildings.length || !data.types.length) && (
            <p role="alert">Hãy tạo tòa nhà và loại phòng trước.</p>
          )}
          <label>
            Tòa nhà
            <select
              name="building_id"
              required
              defaultValue={item.building_id || ""}
            >
              <option value="">Chọn tòa nhà</option>
              {choices(data.buildings, (b) => b.code + " · " + b.name)}
            </select>
          </label>
          <label>
            Loại phòng
            <select
              name="room_type_id"
              required
              defaultValue={item.room_type_id || ""}
            >
              <option value="">Chọn loại phòng</option>
              {choices(
                data.types,
                (t) =>
                  t.name +
                  " · " +
                  t.default_capacity +
                  " chỗ · " +
                  money(t.default_monthly_price),
              )}
            </select>
          </label>
          <div className="stay-dates">
            <label>
              Số phòng
              <input
                name="room_number"
                required
                maxLength={30}
                defaultValue={item.room_number}
              />
            </label>
            <label>
              Tầng
              <input
                name="floor"
                type="number"
                required
                min={0}
                max={65535}
                defaultValue={item.floor}
              />
            </label>
            <label>
              Sức chứa
              <input
                name="capacity"
                type="number"
                min={1}
                max={65535}
                required={!!row}
                defaultValue={item.capacity}
                placeholder="Theo loại phòng"
              />
            </label>
            <label>
              Tiền phòng (đ/tháng)
              <input
                name="monthly_price"
                type="number"
                min={0}
                max={99999999999999}
                required={!!row}
                defaultValue={item.monthly_price}
                placeholder="Theo loại phòng"
              />
            </label>
          </div>
          <label>
            Giới tính
            <select
              name="gender_policy"
              defaultValue={item.gender_policy || "ANY"}
            >
              {options(policy)}
            </select>
          </label>
          {!row && (
            <p>
              Thêm giường hoạt động sau khi tạo phòng để sinh viên có thể đăng
              ký.
            </p>
          )}
        </>
      )}
      {bed && (
        <>
          {!data.rooms.length && (
            <p role="alert">Hãy tạo phòng trước khi thêm giường.</p>
          )}
          <label>
            Phòng
            <select
              required
              disabled={!!row}
              name="room_id"
              defaultValue={item.room_id || ""}
            >
              <option value="">Chọn phòng</option>
              {choices(data.rooms, roomLabel)}
            </select>
          </label>
          <label>
            Số giường
            <input
              name="bed_number"
              maxLength={20}
              required
              defaultValue={item.bed_number}
            />
          </label>
        </>
      )}
      {(building || room || bed) && (
        <label>
          Trạng thái
          <select name="status" defaultValue={item.status || "ACTIVE"}>
            {options(building ? buildingStates : states)}
          </select>
        </label>
      )}
    </Dialog>
  );
}

function Catalog({ resource, data, reload, admin }) {
  const rooms = new Map(data.rooms.map((r) => [r.id, roomLabel(r)]));
  const descriptors = {
    buildings: {
      columns: ["Tòa nhà", "Mã", "Địa chỉ", "Trạng thái"],
      cells: (r) => [r.name, r.code, r.address || "—", status(r)],
      searchText: (r) => [r.code, r.name, r.address].join(" "),
      filters: buildingStates,
      details: (r) => [
        ["Mã", r.code],
        ["Tên", r.name],
        ["Địa chỉ", r.address],
        ["Trạng thái", states[r.status]],
      ],
    },
    "room-types": {
      columns: ["Loại phòng", "Sức chứa", "Đơn giá tháng"],
      cells: (r) => [
        r.name,
        r.default_capacity,
        money(r.default_monthly_price),
      ],
      searchText: (r) => r.name,
      details: (r) => [
        ["Loại phòng", r.name],
        ["Sức chứa", r.default_capacity],
        ["Giá mặc định", money(r.default_monthly_price)],
        ["Mô tả", r.description],
      ],
    },
    rooms: {
      columns: [
        "Phòng",
        "Loại phòng",
        "Chỗ đăng ký",
        "Giá tháng",
        "Trạng thái",
      ],
      cells: (r) => [
        roomLabel(r),
        r.room_type_name,
        r.available_for_registration + " / " + r.capacity,
        money(r.monthly_price),
        status(r),
      ],
      searchText: (r) =>
        [roomLabel(r), r.building_name, r.room_type_name].join(" "),
      filters: states,
      details: (r) => [
        ["Phòng", roomLabel(r)],
        ["Tầng", r.floor],
        ["Loại phòng", r.room_type_name],
        ["Giới tính", policy[r.gender_policy]],
        ["Tiền phòng", money(r.monthly_price)],
        ["Sức chứa", r.capacity],
        ["Đang ở", r.occupied],
        ["Đã giữ", r.reserved],
        ["Có thể đăng ký", r.available_for_registration],
        ["Trạng thái", states[r.status]],
      ],
    },
    beds: {
      columns: ["Giường", "Phòng", "Tình trạng", "Trạng thái"],
      cells: (r) => [
        r.bed_number,
        rooms.get(r.room_id),
        occupancy[r.occupancy],
        status(r),
      ],
      searchText: (r) => r.bed_number + " " + rooms.get(r.room_id),
      filters: states,
      details: (r) => [
        ["Số giường", r.bed_number],
        ["Phòng", rooms.get(r.room_id)],
        ["Tình trạng", occupancy[r.occupancy]],
        ["Trạng thái", states[r.status]],
      ],
    },
  };
  const s = data.summary;
  return (
    <>
      {s && (
        <section className="ops-summary">
          <div>
            <span>Tổng số phòng</span>
            <b>{s.total_rooms}</b>
          </div>
          <div>
            <span>Đang ở</span>
            <b>{s.occupied}</b>
          </div>
          <div>
            <span>Đã giữ chỗ</span>
            <b>{s.reserved}</b>
          </div>
          <div>
            <span>Chỗ còn nhận đăng ký</span>
            <b>{s.available_for_registration}</b>
          </div>
        </section>
      )}
      <Records
        resource={resource}
        name={tabs[resource].toLowerCase()}
        admin={admin}
        rows={data.rows}
        reload={reload}
        {...descriptors[resource]}
        renderForm={(row, close, done) => (
          <CatalogForm {...{ resource, row, data, close, done }} />
        )}
      />
    </>
  );
}

export default function Facilities({ admin }) {
  return (
    <Tabs
      title="Cơ sở vật chất"
      description="Quản lý tòa nhà, sức chứa và tình trạng từng giường."
      options={tabs}
    >
      {(resource) => (
        <Load load={() => fetchCatalog(resource)}>
          {(data, reload) => <Catalog {...{ resource, data, reload, admin }} />}
        </Load>
      )}
    </Tabs>
  );
}
