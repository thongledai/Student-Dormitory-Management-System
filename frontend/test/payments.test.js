import test from "node:test";
import assert from "node:assert/strict";
import { payInvoice } from "../src/api.js";

const bill = { id: 7, status: "UNPAID", total_amount: 610000 };
const result = { invoice_id: 7, transaction_code: "TX-1", status: "SUCCESS" };

function setup(t, responses, current = bill) {
  const storage = new Map([["sdms.access", "test-token"]]);
  const calls = [];
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
  });
  t.after(() => delete globalThis.sessionStorage);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === "/api/invoices/7") return Response.json(current);
    calls.push({ url, ...options });
    const response = responses.shift();
    if (!response) throw Error("Offline");
    return response;
  });
  return calls;
}

test("Chỉ gửi ID hóa đơn và khóa chống trùng khi thanh toán", async (t) => {
  const calls = setup(t, [Response.json(result, { status: 201 })]);
  assert.deepEqual(await payInvoice(3, bill), result);
  assert.equal(calls.length, 1);
  const [call] = calls;
  assert.equal(call.url, "/api/payments");
  assert.equal(call.method, "POST");
  assert.equal(call.headers.Authorization, "Bearer test-token");
  assert.match(call.headers["Idempotency-Key"], /^[A-Za-z0-9._:-]{1,64}$/);
  assert.deepEqual(JSON.parse(call.body), { invoice_id: 7 });
});

test("Giữ khóa khi lỗi 503 hoặc mất phản hồi, nhận lại giao dịch đã ghi", async (t) => {
  const current = { ...bill };
  const calls = setup(
    t,
    [Response.json({}, { status: 503 }), null, Response.json(result)],
    current,
  );
  await assert.rejects(payInvoice(3, bill), { status: 503 });
  await assert.rejects(payInvoice(3, bill), /phản hồi/);
  current.status = "PAID";
  assert.deepEqual(await payInvoice(3, bill), result);
  assert.equal(calls.length, 3);
  assert.equal(new Set(calls.map((c) => c.headers["Idempotency-Key"])).size, 1);
});

test("Dùng khóa mới sau FAILED và giữ đúng kết quả PENDING", async (t) => {
  const calls = setup(
    t,
    ["FAILED", "PENDING"].map((status) => Response.json({ ...result, status })),
  );
  assert.equal((await payInvoice(3, bill)).status, "FAILED");
  assert.equal((await payInvoice(3, bill)).status, "PENDING");
  assert.notEqual(
    calls[0].headers["Idempotency-Key"],
    calls[1].headers["Idempotency-Key"],
  );
});

test("Không gửi giao dịch mới khi hóa đơn đã thay đổi", async (t) => {
  const current = { ...bill };
  const calls = setup(t, [], current);
  for (const change of [
    { status: "PAID" },
    { status: "CANCELLED" },
    { total_amount: 620000 },
  ]) {
    Object.assign(current, bill, change);
    await assert.rejects(payInvoice(3, bill), { status: 409 });
  }
  assert.equal(calls.length, 0);
});
