import React, { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  History,
  ReceiptText,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";
import { listRows } from "./api";
import { date, FeeBreakdown, InvoiceStatus } from "./Billing";
import PaymentDialog, { outcomes, paidTime } from "./PaymentDialog";
import { prices } from "./Rooms";
import "./payments.css";

function InvoicePanel({ bills, payments, selected, select, open }) {
  const active = useRef(null);
  useEffect(() => {
    active.current?.scrollIntoView({ block: "nearest", container: "nearest" });
  }, [selected]);
  if (!bills.length) return <section>Bạn chưa có hóa đơn.</section>;
  const bill = bills.find((row) => row.id === selected) || bills[0];
  const transaction = payments.find(
    (p) =>
      p.invoice_id === bill.id && ["SUCCESS", "PENDING"].includes(p.status),
  );
  function confirm() {
    select(bill.id);
    open({ invoice: bill });
  }
  return (
    <div className="payment-grid">
      <section className="payment-list">
        <h2>Hóa đơn của tôi</h2>
        <div>
          {bills.map((row) => (
            <button
              key={row.id}
              ref={row.id === bill.id ? active : null}
              aria-pressed={row.id === bill.id}
              onClick={() => select(row.id)}
            >
              <span className="row spread">
                <b>Tháng {date(row.billing_month).slice(3)}</b>
                <InvoiceStatus status={row.status} />
              </span>
              <span className="row spread">
                Hợp đồng #{row.contract_id}
                <b>{prices.format(row.total_amount)}</b>
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="bill payment-bill">
        <div className="row">
          <i>
            <ReceiptText size={20} />
          </i>
          <div>
            <h2>Hóa đơn tháng {date(bill.billing_month).slice(3)}</h2>
            <p>
              Hợp đồng #{bill.contract_id} · Hạn {date(bill.due_date)}
            </p>
          </div>
          <InvoiceStatus status={bill.status} />
        </div>
        <p>{bill.invoice_code}</p>
        <FeeBreakdown invoice={bill} />
        {transaction ? (
          <button
            className="link"
            onClick={() => open({ invoice: bill, paymentId: transaction.id })}
          >
            {transaction.status === "PENDING"
              ? "Giao dịch đang xử lý"
              : "Xem giao dịch"}
            <ChevronRight size={16} />
          </button>
        ) : (
          bill.status === "UNPAID" && (
            <button className="primary" onClick={confirm}>
              <Wallet size={17} /> Thanh toán
            </button>
          )
        )}
      </section>
    </div>
  );
}

function PaymentHistory({ payments, bills, open }) {
  const [query, search] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const invoices = new Map(bills.map((bill) => [bill.id, bill]));
  const keyword = query.trim().toLowerCase();
  const rows = payments.filter((p) => {
    const invoice = invoices.get(p.invoice_id);
    return (
      (!filter || p.status === filter) &&
      [p.transaction_code, invoice?.invoice_code, "#" + p.invoice_id]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  });
  const size = 8;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const index = Math.min(page, pages - 1);
  return (
    <section className="table payment-history">
      <div className="row pad tools">
        <h2 className="row">
          <History size={19} /> Lịch sử giao dịch
        </h2>
        <div className="field">
          <Search />
          <input
            type="search"
            aria-label="Tìm giao dịch"
            placeholder="Mã giao dịch, mã hóa đơn"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <select
          aria-label="Trạng thái giao dịch"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(outcomes).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>
      </div>
      {!rows.length ? (
        <p className="empty">
          {payments.length
            ? "Không có giao dịch phù hợp."
            : "Chưa có giao dịch."}
        </p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Giao dịch</th>
                <th>Hóa đơn</th>
                <th>Thời gian thanh toán</th>
                <th>Số tiền</th>
                <th>Trạng thái</th>
                <th aria-label="Thao tác" />
              </tr>
            </thead>
            <tbody>
              {rows.slice(index * size, (index + 1) * size).map((p) => {
                const invoice = invoices.get(p.invoice_id);
                const status = outcomes[p.status];
                const details = () => open({ invoice, paymentId: p.id });
                return (
                  <tr key={p.id}>
                    <td>
                      <button
                        className="link"
                        onClick={details}
                        title={p.transaction_code}
                      >
                        <span>{p.transaction_code}</span>
                      </button>
                    </td>
                    <td title={invoice?.invoice_code}>
                      {invoice
                        ? "Tháng " + date(invoice.billing_month).slice(3)
                        : "#" + p.invoice_id}
                      {invoice && <p>Hợp đồng #{invoice.contract_id}</p>}
                    </td>
                    <td>{paidTime(p.paid_at)}</td>
                    <td>
                      <b>{prices.format(p.amount)}</b>
                    </td>
                    <td>
                      <small className={status.color}>{status.label}</small>
                    </td>
                    <td>
                      <button
                        className="icon"
                        aria-label={"Chi tiết giao dịch #" + p.id}
                        onClick={details}
                      >
                        <ChevronRight />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="row pad spread">
            <p>{rows.length} giao dịch</p>
            {pages > 1 && (
              <div className="row">
                <button disabled={!index} onClick={() => setPage(index - 1)}>
                  Trước
                </button>
                <b>
                  {index + 1} / {pages}
                </b>
                <button
                  disabled={index === pages - 1}
                  onClick={() => setPage(index + 1)}
                >
                  Sau
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default function Payments({ account, invoiceId }) {
  const student = account.role === "STUDENT";
  const [selected, select] = useState(invoiceId);
  const [modal, open] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [version, reload] = useState(0);
  useEffect(() => {
    let current = true;
    Promise.all([listRows("invoices"), listRows("payments")])
      .then(([bills, payments]) => {
        if (!current) return;
        bills.sort(
          (a, b) =>
            Number(b.status === "UNPAID") - Number(a.status === "UNPAID"),
        );
        setData({ bills, payments });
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

  return (
    <>
      <div className="heading">
        <div>
          <h1>{student ? "Hóa đơn và thanh toán" : "Đối soát thanh toán"}</h1>
          <p>
            {student
              ? "Thanh toán giả lập, không chuyển tiền thật."
              : "Tra cứu giao dịch thanh toán giả lập của sinh viên."}
          </p>
        </div>
        <button className="link" onClick={refresh} disabled={!data && !error}>
          <RefreshCw size={16} /> Làm mới
        </button>
      </div>
      {error ? (
        <section role="alert">
          {error}{" "}
          <button className="link" onClick={refresh}>
            Thử lại
          </button>
        </section>
      ) : !data ? (
        <section role="status">Đang tải hóa đơn và giao dịch…</section>
      ) : (
        <>
          {student && (
            <InvoicePanel {...data} {...{ selected, select, open }} />
          )}
          <PaymentHistory {...data} open={open} />
        </>
      )}
      {modal && (
        <PaymentDialog
          {...modal}
          userId={account.id}
          refresh={refresh}
          close={() => open(null)}
        />
      )}
    </>
  );
}
