import React, { useEffect, useState } from "react";
import { ReceiptText } from "lucide-react";
import { request, listRows } from "./api";
import { Dialog, DialogLoader, Facts } from "./Operations";
import { prices } from "./Rooms";
import "./billing.css";

const labels = {
  room_fee: "Tiền phòng",
  electricity_fee: "Tiền điện",
  water_fee: "Tiền nước",
  other_fee: "Phí khác",
};
const states = {
  UNPAID: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  CANCELLED: "Đã hủy",
};
export const date = (value) =>
  value.slice(0, 10).split("-").reverse().join("/");

export function InvoiceStatus({ status }) {
  const color = { UNPAID: "PENDING", PAID: "APPROVED" }[status];
  return <span className={"room-tag " + (color || "")}>{states[status]}</span>;
}

export function FeeBreakdown({ invoice }) {
  return (
    <dl>
      {Object.entries(labels).map(([key, label]) => (
        <div className="row spread" key={key}>
          <dt>{label}</dt>
          <dd>{prices.format(invoice[key])}</dd>
        </div>
      ))}
      <div className="row spread">
        <dt>Tổng cộng</dt>
        <dd>{prices.format(invoice.total_amount)}</dd>
      </div>
    </dl>
  );
}

function CreateInvoice({ contract, rows, done }) {
  const min = contract.start_date.slice(0, 7),
    max = contract.end_date.slice(0, 7);
  const [month, setMonth] = useState(min),
    [due, setDue] = useState("");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const duplicate = rows.some((r) => r.billing_month.slice(0, 7) === month);
  async function submit(event) {
    event.preventDefault();
    if (busy || duplicate) return;
    const fields = new FormData(event.currentTarget);
    const data = {
      contract_id: contract.id,
      billing_month: month + "-01",
      due_date: due,
    };
    for (const name of ["electricity_fee", "water_fee", "other_fee"]) {
      const value = fields.get(name);
      if (value !== "") data[name] = Number(value);
    }
    setBusy(true);
    setError("");
    try {
      await request("invoices", "POST", data);
      done();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <form className="bill-form" onSubmit={submit}>
      <h2>Lập hóa đơn</h2>
      <p>
        Hợp đồng #{contract.id} · Tiền phòng{" "}
        {prices.format(contract.monthly_price)}
      </p>
      <div className="stay-dates">
        <label>
          Tháng hóa đơn
          <input
            type="month"
            min={min}
            max={max}
            required
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </label>
        <label>
          Hạn thanh toán
          <input
            type="date"
            min={month ? month + "-01" : undefined}
            required
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </label>
      </div>
      {duplicate && (
        <p role="alert">
          Hợp đồng đã có hóa đơn tháng này. Hãy chọn tháng khác.
        </p>
      )}
      <div className="stay-dates">
        {["electricity_fee", "water_fee", "other_fee"].map((name) => (
          <label key={name}>
            {labels[name]} (đ)
            <input
              type="number"
              name={name}
              min="0"
              max="99999999999999"
              step="1"
              placeholder={name === "other_fee" ? "0" : "Theo phân bổ"}
            />
          </label>
        ))}
      </div>
      <p>
        Để trống tiền điện, nước để dùng mức phân bổ. Nếu chưa phân bổ, khoản đó
        bằng 0.
      </p>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy || duplicate}>
        {busy ? "Đang lập…" : "Xác nhận lập hóa đơn"}
      </button>
    </form>
  );
}

function InvoiceDetails({ row, canCreate, close, done }) {
  const [mode, change] = useState("view");
  const cancel = mode === "cancel";
  const editable = canCreate && row.status === "UNPAID";
  async function save(form) {
    if (!editable) return;
    const changes = {};
    if (cancel) changes.status = "CANCELLED";
    else {
      for (const [key, value] of form) {
        if (value !== String(row[key]))
          changes[key] = key === "due_date" ? value : Number(value);
      }
      if (!Object.keys(changes).length)
        throw Error("Bạn chưa thay đổi thông tin.");
    }
    await request("invoices/" + row.id, "PATCH", changes);
    done();
  }
  const summary = (
    <Facts
      items={[
        ["Mã hóa đơn", row.invoice_code],
        ["Tháng", date(row.billing_month).slice(3)],
        ["Trạng thái", states[row.status]],
        ["Hạn thanh toán", date(row.due_date)],
        ...Object.entries(labels).map(([k, v]) => [v, prices.format(row[k])]),
        ["Tổng cộng", prices.format(row.total_amount)],
      ]}
    />
  );
  if (mode === "view")
    return (
      <Dialog title={"Hóa đơn #" + row.id} close={close}>
        {summary}
        {editable && (
          <div className="ops-actions">
            <button className="cancel-stay" onClick={() => change("cancel")}>
              Hủy hóa đơn
            </button>
            <button className="primary" onClick={() => change("edit")}>
              Sửa hóa đơn
            </button>
          </div>
        )}
      </Dialog>
    );
  return (
    <Dialog
      title={(cancel ? "Hủy" : "Sửa") + " hóa đơn #" + row.id}
      close={() => change("view")}
      save={save}
      danger={cancel}
      submit={cancel ? "Xác nhận hủy" : "Lưu thay đổi"}
    >
      {cancel ? (
        <>
          {summary}
          <p>
            Hóa đơn sẽ bị hủy. Hệ thống chỉ cho phép một hóa đơn mỗi tháng trên
            hợp đồng.
          </p>
        </>
      ) : (
        <>
          <label>
            Hạn thanh toán
            <input
              type="date"
              name="due_date"
              required
              min={row.billing_month}
              defaultValue={row.due_date}
            />
          </label>
          <div className="stay-dates">
            {Object.entries(labels).map(([key, label]) => (
              <label key={key}>
                {label} (đ)
                <input
                  type="number"
                  name={key}
                  defaultValue={row[key]}
                  min={0}
                  max={99999999999999}
                  required
                />
              </label>
            ))}
          </div>
          <p>Tiền điện và nước phải khớp với mức đã phân bổ cho hợp đồng.</p>
        </>
      )}
    </Dialog>
  );
}

function Bills({ contract, canCreate, onPayment }) {
  const [rows, setRows] = useState(null),
    [error, setError] = useState(""),
    [version, reload] = useState(0);
  const [selected, select] = useState(null);
  const [creating, create] = useState(false);
  useEffect(() => {
    let current = true;
    listRows("invoices")
      .then((all) => {
        if (current)
          setRows(
            all.filter((r) => String(r.contract_id) === String(contract.id)),
          );
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [contract.id, version]);
  function refresh() {
    setRows(null);
    setError("");
    create(false);
    select(null);
    reload((v) => v + 1);
  }
  if (error)
    return (
      <p role="alert">
        {error}{" "}
        <button className="link" onClick={refresh}>
          Thử lại
        </button>
      </p>
    );
  if (!rows) return <p role="status">Đang tải hóa đơn…</p>;
  return (
    <>
      {canCreate &&
        (creating ? (
          <CreateInvoice contract={contract} rows={rows} done={refresh} />
        ) : (
          <button className="primary" onClick={() => create(true)}>
            Lập hóa đơn
          </button>
        ))}
      {!rows.length && !creating && <p>Hợp đồng chưa có hóa đơn.</p>}
      {rows.map((r) => (
        <article key={r.id} className="stay-room bill">
          <div className="row spread">
            <h2>Hóa đơn tháng {date(r.billing_month).slice(3)}</h2>
            <InvoiceStatus status={r.status} />
          </div>
          <p>
            {r.invoice_code} · Hợp đồng #{r.contract_id}
          </p>
          <p>Hạn thanh toán · {date(r.due_date)}</p>
          <FeeBreakdown invoice={r} />
          {onPayment && r.status !== "CANCELLED" && (
            <button className="primary" onClick={() => onPayment(r.id)}>
              {r.status === "UNPAID" ? "Thanh toán" : "Xem giao dịch"}
            </button>
          )}
          <button className="link" onClick={() => select(r.id)}>
            Chi tiết hóa đơn
          </button>
        </article>
      ))}
      {selected && (
        <DialogLoader
          close={() => select(null)}
          load={() => request("invoices/" + selected)}
        >
          {(row) => (
            <InvoiceDetails
              row={row}
              canCreate={canCreate}
              close={() => select(null)}
              done={refresh}
            />
          )}
        </DialogLoader>
      )}
    </>
  );
}

export default function Billing({ contract, canCreate = false, onPayment }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="billing">
      <button
        className="link"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <ReceiptText size={17} />
        {open ? "Ẩn hóa đơn" : "Xem hóa đơn"}
      </button>
      {open && <Bills {...{ contract, canCreate, onPayment }} />}
    </div>
  );
}
