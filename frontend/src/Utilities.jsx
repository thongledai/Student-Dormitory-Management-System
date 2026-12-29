import React, { useState } from "react";
import { facilitiesRequest, listRows } from "./api";
import { prices } from "./Rooms";
import {
  Load,
  Dialog,
  DialogLoader,
  Records,
  Tabs,
  choices,
  options,
  roomLabel,
} from "./Operations";
import {
  eligibleContracts,
  splitEvenly,
  allocationPayload,
  facilityWrite,
} from "./operation";

const services = { ELECTRICITY: "Điện", WATER: "Nước" };
const unit = (r) => (r.utility_type === "WATER" ? "m³" : "kWh");
const month = (day) => day.slice(0, 7).split("-").reverse().join("/");
const price = (r) =>
  Number(r.unit_price).toLocaleString("vi-VN") + " đ/" + unit(r);
const tabs = {
  "utility-rates": "Đơn giá",
  "utility-readings": "Chỉ số và phân bổ",
};

function MeterForm({ resource, row, rooms, close, done }) {
  const reading = resource === "utility-readings";
  const item = row || {};
  const [kind, setKind] = useState(item.utility_type || "ELECTRICITY");
  const monthKey = reading ? "billing_month" : "effective_from";
  async function save(form, replace) {
    const body = {
      utility_type: kind,
      [monthKey]: row ? row[monthKey] : form.get("month") + "-01",
    };
    if (reading) {
      body.room_id = row?.room_id ?? Number(form.get("room"));
      body.previous_reading = form.get("previous");
      body.current_reading = form.get("current");
      if (Number(body.current_reading) < Number(body.previous_reading))
        throw Error("Chỉ số mới phải bằng hoặc lớn hơn chỉ số cũ.");
    } else body.unit_price = form.get("price");
    await facilitiesRequest(...facilityWrite(resource, row, body, replace));
    done();
  }
  return (
    <Dialog
      allowReplace={!!row}
      title={(row ? "Sửa " : "Thêm ") + (reading ? "chỉ số" : "đơn giá")}
      close={close}
      save={save}
    >
      {reading && (
        <label>
          Phòng
          <select
            required
            name="room"
            disabled={!!row}
            defaultValue={item.room_id || ""}
          >
            <option value="">Chọn phòng</option>
            {choices(rooms, roomLabel)}
          </select>
        </label>
      )}
      <div className="stay-dates">
        <label>
          Dịch vụ
          <select
            disabled={!!row}
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {options(services)}
          </select>
        </label>
        <label>
          {reading ? "Tháng ghi chỉ số" : "Hiệu lực từ tháng"}
          <input
            type="month"
            name="month"
            disabled={!!row}
            required
            defaultValue={item[monthKey]?.slice(0, 7)}
          />
        </label>
      </div>
      {reading ? (
        <div className="stay-dates">
          <label>
            Chỉ số cũ
            <input
              type="number"
              name="previous"
              min="0"
              max="9999999999.999"
              step="0.001"
              required
              defaultValue={item.previous_reading}
            />
          </label>
          <label>
            Chỉ số mới
            <input
              type="number"
              name="current"
              min="0"
              max="9999999999.999"
              step="0.001"
              required
              defaultValue={item.current_reading}
            />
          </label>
        </div>
      ) : (
        <label>
          Đơn giá (đ/{unit({ utility_type: kind })})
          <input
            type="number"
            name="price"
            min="0"
            max="9999999999.99"
            step="0.01"
            required
            defaultValue={item.unit_price}
          />
        </label>
      )}
      <p>
        {reading
          ? "Hệ thống áp dụng đơn giá có hiệu lực trong tháng và khóa chỉ số sau khi phân bổ."
          : "Mức giá có hiệu lực từ ngày đầu tháng đã chọn."}
      </p>
    </Dialog>
  );
}

function Shares({
  reading,
  location,
  existing,
  contracts,
  students,
  close,
  done,
}) {
  const eligible = eligibleContracts(contracts, reading);
  const [values, setValues] = useState(() =>
    Object.fromEntries(existing.map((a) => [a.contract_id, String(a.amount)])),
  );
  const [saved, setSaved] = useState(null);
  const total = BigInt(reading.total_amount);
  const sum = eligible.reduce((n, c) => n + BigInt(values[c.id] || 0), 0n);
  const missing = existing.some(
    (a) => !eligible.some((c) => c.id === a.contract_id),
  );
  const studentNames = new Map(
    students.map((s) => [s.id, s.full_name + " · " + s.student_code]),
  );
  const path = "utility-readings/" + reading.id + "/allocations";
  async function save() {
    const data = allocationPayload(eligible, values, total);
    const latest = await facilitiesRequest(path);
    if (JSON.stringify(latest) !== JSON.stringify(existing))
      throw Error(
        "Phân bổ đã thay đổi. Hãy đóng và mở lại để xem số liệu mới.",
      );
    const result = await facilitiesRequest(path, "PUT", data);
    setSaved(result);
  }
  if (saved)
    return (
      <Dialog title="Đã lưu phân bổ" close={done}>
        <p>
          {location} · Tổng cộng {prices.format(total)}
        </p>
        <dl className="ops-facts">
          {saved.map((a) => (
            <div key={a.contract_id}>
              <dt>Hợp đồng #{a.contract_id}</dt>
              <dd>{prices.format(a.amount)}</dd>
            </div>
          ))}
        </dl>
        <div className="ops-actions">
          <button className="primary" onClick={done}>
            Hoàn tất
          </button>
        </div>
      </Dialog>
    );
  return (
    <Dialog
      title={"Phân bổ tiền " + services[reading.utility_type].toLowerCase()}
      close={close}
      submit={existing.length ? "Cập nhật phân bổ" : "Lưu phân bổ"}
      save={save}
      disabled={missing || !eligible.length || sum !== total}
    >
      <p>
        {location} · Tháng {month(reading.billing_month)}
      </p>
      <div className="stay-room row spread">
        <b>{prices.format(total)}</b>
        {!!eligible.length && (
          <button
            type="button"
            className="link"
            onClick={() => setValues(splitEvenly(eligible, total))}
          >
            Chia đều
          </button>
        )}
      </div>
      {!eligible.length && (
        <p role="alert">Không có hợp đồng đã nhận phòng trong kỳ này.</p>
      )}
      {missing && (
        <p role="alert">
          Có hợp đồng đã phân bổ không còn đủ điều kiện. Hãy kiểm tra lại hợp
          đồng.
        </p>
      )}
      {eligible.map((c) => (
        <label key={c.id}>
          #{c.id} · {studentNames.get(c.student_id) || c.contract_code} (đ)
          <input
            inputMode="numeric"
            required
            maxLength={14}
            value={values[c.id] ?? ""}
            onChange={(e) => {
              const amount = e.target.value;
              if (/^\d{0,14}$/.test(amount))
                setValues({ ...values, [c.id]: amount });
            }}
          />
        </label>
      ))}
      <p role="status">
        Đã chia {prices.format(sum)} · Chênh lệch {prices.format(total - sum)}
      </p>
      <p>
        Lưu sẽ thay toàn bộ phân bổ kỳ này và cập nhật các hóa đơn chưa thanh
        toán. Nhập 0 cho hợp đồng không chịu phí.
      </p>
    </Dialog>
  );
}

function MeterList({ resource, rows, rooms, admin, reload }) {
  const [selected, select] = useState(null);
  const labels = new Map(rooms.map((r) => [r.id, roomLabel(r)]));
  const location = (r) => labels.get(r.room_id) || "Phòng #" + r.room_id;
  const service = (r) => services[r.utility_type];
  const reading = resource === "utility-readings";
  const config = reading
    ? {
        columns: ["Phòng", "Tháng", "Dịch vụ", "Tiêu thụ", "Thành tiền"],
        cells: (r) => [
          location(r),
          month(r.billing_month),
          service(r),
          r.consumption + " " + unit(r),
          prices.format(r.total_amount),
        ],
        details: (r) => [
          ["Phòng", location(r)],
          ["Tháng", month(r.billing_month)],
          ["Dịch vụ", service(r)],
          ["Chỉ số cũ", r.previous_reading],
          ["Chỉ số mới", r.current_reading],
          ["Đơn giá", price(r)],
          ["Tổng tiền", prices.format(r.total_amount)],
        ],
        extra: (r) => (
          <button className="link" onClick={() => select(r)}>
            Phân bổ
          </button>
        ),
      }
    : {
        columns: ["Dịch vụ", "Hiệu lực từ", "Đơn giá"],
        cells: (r) => [service(r), month(r.effective_from), price(r)],
        details: (r) => [
          ["Dịch vụ", service(r)],
          ["Hiệu lực từ", month(r.effective_from)],
          ["Đơn giá", price(r)],
        ],
      };
  function close() {
    select(null);
  }
  async function loadAllocation() {
    const path = "utility-readings/" + selected.id;
    const [reading, existing, contracts, students] = await Promise.all([
      facilitiesRequest(path),
      facilitiesRequest(path + "/allocations"),
      listRows("contracts"),
      listRows("students"),
    ]);
    return { reading, existing, contracts, students };
  }
  return (
    <>
      <Records
        {...config}
        name={reading ? "chỉ số" : "đơn giá"}
        {...{ resource, rows, admin, reload }}
        filters={services}
        filterKey="utility_type"
        searchText={(r) =>
          [
            service(r),
            location(r),
            month(r.billing_month || r.effective_from),
          ].join(" ")
        }
        renderForm={(row, close, done) => (
          <MeterForm {...{ resource, row, rooms, close, done }} />
        )}
      />
      {selected && (
        <DialogLoader load={loadAllocation} close={close}>
          {(data) => (
            <Shares
              {...data}
              location={location(selected)}
              close={close}
              done={() => {
                close();
                reload();
              }}
            />
          )}
        </DialogLoader>
      )}
    </>
  );
}

export default function Utilities({ admin }) {
  return (
    <Tabs
      title="Điện nước"
      description="Quản lý đơn giá, ghi chỉ số và chia chi phí theo hợp đồng."
      options={tabs}
    >
      {(resource) => (
        <Load
          load={() =>
            Promise.all([
              facilitiesRequest(resource),
              resource === "utility-readings" ? facilitiesRequest("rooms") : [],
            ])
          }
        >
          {([rows, rooms], reload) => (
            <MeterList {...{ resource, rows, rooms, reload, admin }} />
          )}
        </Load>
      )}
    </Tabs>
  );
}
