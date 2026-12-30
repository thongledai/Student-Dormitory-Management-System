// Ngày và giờ do API trả theo UTC, so sánh theo kỳ như trong utility_service.
export function eligibleContracts(contracts, reading) {
  const first = reading.billing_month.slice(0, 10);
  const month = first.slice(0, 7);
  const midnight = first + "T00:00:00";
  return contracts.filter(
    (c) =>
      c.room_id === reading.room_id &&
      ["ACTIVE", "COMPLETED"].includes(c.status) &&
      c.start_date.slice(0, 7) <= month &&
      c.end_date > first &&
      c.check_in_at &&
      c.check_in_at.slice(0, 7) <= month &&
      (!c.check_out_at || c.check_out_at.replace(" ", "T") > midnight),
  );
}

export function splitEvenly(contracts, total) {
  if (!contracts.length) return {};
  const amount = BigInt(total),
    n = BigInt(contracts.length);
  return Object.fromEntries(
    contracts.map(({ id }, i) => [
      id,
      String(amount / n + (BigInt(i) < amount % n ? 1n : 0n)),
    ]),
  );
}

export function allocationPayload(contracts, values, total) {
  if (!contracts.length) throw Error("Không có hợp đồng đủ điều kiện.");
  let sum = 0n;
  const result = contracts.map(({ id }) => {
    const amount = values[id];
    if (!/^\d{1,14}$/.test(amount))
      throw Error("Mỗi phần phải là số nguyên từ 0 đến 14 chữ số.");
    sum += BigInt(amount);
    return { contract_id: id, amount: Number(amount) };
  });
  if (sum !== BigInt(total))
    throw Error("Tổng phân bổ phải bằng tiền của phòng.");
  return result;
}

// PUT dùng khi biểu mẫu thay toàn bộ giá trị. PATCH chỉ gửi trường thay đổi.
export function facilityWrite(resource, row, data, replace = false) {
  if (!row) return [resource, "POST", data];
  const entries = Object.entries(data);
  const changes = entries.filter(
    ([key, value]) => String(row[key] ?? "") !== String(value ?? ""),
  );
  if (!changes.length) throw Error("Bạn chưa thay đổi thông tin.");
  if (replace) return [resource + "/" + row.id, "PUT", data];
  return [resource + "/" + row.id, "PATCH", Object.fromEntries(changes)];
}
