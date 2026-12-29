import React, { useEffect, useRef, useState } from "react";
import { CircleCheck, CircleX, Clock3, Wallet, X } from "lucide-react";
import { payInvoice, request } from "./api";
import { date } from "./Billing";
import { prices } from "./Rooms";

export const outcomes = {
  SUCCESS: { label: "Thành công", color: "positive", icon: CircleCheck },
  PENDING: { label: "Đang xử lý", color: "waiting", icon: Clock3 },
  FAILED: { label: "Thất bại", color: "negative", icon: CircleX },
};

// Backend lưu paid_at theo UTC và trả về chuỗi ISO không có hậu tố múi giờ.
const vietnamTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
export function paidTime(value) {
  if (!value) return "—";
  const time = new Date(/(Z|[+-]\d\d:\d\d)$/.test(value) ? value : value + "Z");
  return Number.isNaN(time.getTime()) ? "—" : vietnamTime.format(time);
}

export default function PaymentDialog({
  invoice,
  paymentId,
  userId,
  close,
  refresh,
}) {
  const dialog = useRef(null);
  const [payment, setPayment] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (!paymentId) return;
    let current = true;
    setError("");
    request("payments/" + paymentId)
      .then((result) => {
        if (current) setPayment(result);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [paymentId, retry]);

  async function submit() {
    if (busy || blocked || payment || paymentId || invoice.status !== "UNPAID")
      return;
    setBusy(true);
    setError("");
    try {
      const result = await payInvoice(userId, invoice);
      setPayment(result);
      refresh();
    } catch (e) {
      setError(e.message);
      if ([400, 403, 404, 409].includes(e.status)) {
        setBlocked(true);
        refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  function dismiss() {
    if (error && !paymentId && !blocked) refresh();
    close();
  }
  const outcome = outcomes[payment?.status];
  const Icon = outcome?.icon || Wallet;
  const title = paymentId
    ? "Chi tiết giao dịch"
    : payment
      ? "Thanh toán " + outcome.label.toLowerCase()
      : "Xác nhận thanh toán";
  return (
    <dialog
      className="bed-dialog payment-dialog"
      ref={dialog}
      aria-labelledby="payment-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) dismiss();
      }}
    >
      <section>
        <div className="row">
          <i className={outcome?.color}>
            <Icon size={20} />
          </i>
          <h2 id="payment-title" aria-live="polite">
            {title}
          </h2>
          <button
            className="icon"
            aria-label="Đóng cửa sổ"
            disabled={busy}
            onClick={dismiss}
          >
            <X />
          </button>
        </div>
        {paymentId && !payment ? (
          !error && <p role="status">Đang tải giao dịch…</p>
        ) : (
          <>
            <div className="payment-amount">
              <p>{payment ? "Số tiền giao dịch" : "Số tiền thanh toán"}</p>
              <strong>
                {prices.format(payment ? payment.amount : invoice.total_amount)}
              </strong>
              {payment && (
                <small className={outcome.color}>{outcome.label}</small>
              )}
            </div>
            <dl>
              <div className="payment-code">
                <dt>Mã hóa đơn</dt>
                <dd>{invoice?.invoice_code || "#" + payment.invoice_id}</dd>
              </div>
              {invoice && (
                <div>
                  <dt>Kỳ hóa đơn</dt>
                  <dd>
                    {date(invoice.billing_month).slice(3)} · Hợp đồng #
                    {invoice.contract_id}
                  </dd>
                </div>
              )}
              <div>
                <dt>Phương thức</dt>
                <dd>
                  {!payment || payment.method === "SIMULATED"
                    ? "Thanh toán giả lập"
                    : payment.method}
                </dd>
              </div>
              {payment && (
                <>
                  <div className="payment-code">
                    <dt>Mã giao dịch</dt>
                    <dd>{payment.transaction_code}</dd>
                  </div>
                  <div>
                    <dt>Thời gian thanh toán</dt>
                    <dd>{paidTime(payment.paid_at)}</dd>
                  </div>
                </>
              )}
            </dl>
            {!payment && (
              <p>
                Thao tác này ghi nhận toàn bộ hóa đơn trên hệ thống và không
                chuyển tiền thật.
              </p>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {paymentId && error ? (
          <button className="primary" onClick={() => setRetry(retry + 1)}>
            Thử lại
          </button>
        ) : payment || blocked ? (
          <button className="primary" onClick={close}>
            Đóng
          </button>
        ) : (
          !paymentId && (
            <div className="row payment-actions">
              <button disabled={busy} onClick={dismiss}>
                {error ? "Đóng" : "Hủy"}
              </button>
              <button className="primary" disabled={busy} onClick={submit}>
                {busy
                  ? "Đang xử lý…"
                  : error
                    ? "Thử lại"
                    : "Xác nhận thanh toán"}
              </button>
            </div>
          )
        )}
      </section>
    </dialog>
  );
}
