import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  facilitiesRequest,
  listRows,
  request,
  signIn,
  token,
} from "../src/api.js";
import {
  allocationPayload,
  eligibleContracts,
  facilityWrite,
  splitEvenly,
} from "../src/operation.js";

let calls;
beforeEach(() => {
  const storage = new Map([["sdms.access", "test-token"]]);
  globalThis.sessionStorage = {
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, v),
    removeItem: (k) => storage.delete(k),
  };
  globalThis.window = new EventTarget();
  calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    return options.method === "DELETE"
      ? new Response(null, { status: 204 })
      : Response.json([]);
  };
});

test("login does not send an old JWT, subsequent calls use the new one", async () => {
  const capture = fetch;
  globalThis.fetch = async (...args) => {
    await capture(...args);
    return Response.json({ access_token: "new-token" });
  };
  await signIn(" user@example.invalid ", "secret");
  await request("auth/me");
  await facilitiesRequest("rooms/summary");
  assert.deepEqual(
    calls.map((c) => c.url),
    ["/api/auth/login", "/api/auth/me", "/rooms/summary"],
  );
  assert.equal(calls[0].headers.Authorization, undefined);
  assert.equal(calls[1].headers.Authorization, "Bearer new-token");
  assert.equal(calls[2].headers.Authorization, "Bearer new-token");
});

test("management pagination reads the last partial page", async () => {
  globalThis.fetch = async (url) => {
    calls.push(url);
    return Response.json(
      calls.length === 1 ? Array(100).fill({ id: 1 }) : [{ id: 101 }],
    );
  };
  assert.equal((await listRows("students")).at(-1).id, 101);
  assert.deepEqual(calls, [
    "/api/students?limit=100&offset=0",
    "/api/students?limit=100&offset=100",
  ]);
});

test("PATCH only changes edited values, PUT sends the whole allowed form, DELETE accepts 204", async () => {
  const data = { name: "Block B", address: null, status: "ACTIVE" };
  const row = { ...data, id: 6, address: "Old", created_at: "2026-12-01" };
  await facilitiesRequest(...facilityWrite("buildings", null, data));
  await facilitiesRequest(...facilityWrite("buildings", row, data));
  await facilitiesRequest(...facilityWrite("buildings", row, data, true));
  assert.equal(await facilitiesRequest("buildings/6", "DELETE"), null);
  assert.deepEqual(
    calls.map((c) => [c.method, c.url]),
    [
      ["POST", "/buildings"],
      ["PATCH", "/buildings/6"],
      ["PUT", "/buildings/6"],
      ["DELETE", "/buildings/6"],
    ],
  );
  assert.deepEqual(JSON.parse(calls[1].body), { address: null });
  assert.deepEqual(JSON.parse(calls[2].body), data);
  assert.throws(
    () => facilityWrite("buildings", row, { name: row.name }),
    /chưa thay đổi/,
  );
});

test("401 signs out except for a failed login, 403 and 409 keep the session", async () => {
  let status = 403;
  globalThis.fetch = async () =>
    Response.json(
      { error: status === 409 ? "Room full" : "Forbidden" },
      { status },
    );
  await assert.rejects(request("users"), { status: 403 });
  status = 409;
  await assert.rejects(request("registrations", "POST", {}), /hết chỗ/);
  status = 401;
  await assert.rejects(signIn("test", "test"));
  assert.equal(token(), "test-token");
  await assert.rejects(facilitiesRequest("beds"), /Phiên đăng nhập/);
  assert.equal(token(), null);
});

test("a delayed response cannot invalidate a newer session", async () => {
  globalThis.fetch = async () => {
    sessionStorage.setItem("sdms.access", "next");
    return new Response(null, { status: 401 });
  };
  await assert.rejects(request("students"), /đã thay đổi/);
  assert.equal(token(), "next");
});

test("room and actual occupancy must overlap the billing month", () => {
  const active = {
    room_id: 1,
    status: "ACTIVE",
    start_date: "2026-01-01",
    end_date: "2026-12-31",
    check_in_at: "2026-04-30T10:00:00",
  };
  const rows = [
    {},
    { room_id: 2 },
    { status: "RESERVED" },
    { check_in_at: null },
    { check_in_at: "2026-06-01T00:00:00" },
    { end_date: "2026-05-01" },
    { status: "COMPLETED", check_out_at: "2026-05-01T00:00:00" },
    { status: "COMPLETED", check_out_at: "2026-05-01T00:00:01" },
  ].map((r, id) => ({ ...active, ...r, id }));
  assert.deepEqual(
    eligibleContracts(rows, { room_id: 1, billing_month: "2026-05-01" }).map(
      (c) => c.id,
    ),
    [0, 7],
  );
});

test("split by whole dong, reject incomplete, negative and unbalanced allocations", () => {
  const contracts = [{ id: 2 }, { id: 5 }, { id: 8 }];
  const shares = splitEvenly(contracts, "10001");
  assert.deepEqual(allocationPayload(contracts, shares, "10001"), [
    { contract_id: 2, amount: 3334 },
    { contract_id: 5, amount: 3334 },
    { contract_id: 8, amount: 3333 },
  ]);
  assert.throws(() =>
    allocationPayload(contracts, { ...shares, 8: "" }, 10001),
  );
  assert.throws(() =>
    allocationPayload(contracts, { ...shares, 8: "-1" }, 6667),
  );
  assert.throws(() => allocationPayload(contracts, shares, "10002"));
  assert.throws(() => allocationPayload([], {}, 0));
});
