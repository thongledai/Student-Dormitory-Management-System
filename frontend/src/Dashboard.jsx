import React, { useState } from "react";
import {
  Users,
  Building2,
  BedDouble,
  ChartPie,
  CalendarDays,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { Avatar } from "./shared";
const fmt = (n) => n.toLocaleString("vi-VN");
function Graph({ values }) {
  const [hover, set] = useState(null);
  const step = Math.max(1, Math.ceil(Math.max(...values) / 4));
  const x = (i) => i * 53 + 42,
    y = (v) => 216 - (v / step) * 42;
  let path = "M42 " + y(values[0]);
  values.slice(1).forEach((v, i) => {
    const mid = x(i) + 26.5;
    path +=
      " C" +
      mid +
      " " +
      y(values[i]) +
      " " +
      mid +
      " " +
      y(v) +
      " " +
      x(i + 1) +
      " " +
      y(v);
  });
  const h = hover ?? values.length - 1;
  return (
    <svg
      viewBox="0 0 647 256"
      className="chart"
      onMouseLeave={() => set(null)}
      aria-label="Số lượt nhận phòng theo tháng"
    >
      <defs>
        <linearGradient id="fill" x2="0" y2="1">
          <stop stopColor="#13ad83" stopOpacity=".23" />
          <stop offset="1" stopColor="#13ad83" stopOpacity=".01" />
        </linearGradient>
      </defs>
      {[0, step, 2 * step, 3 * step, 4 * step].map((n) => (
        <g key={n}>
          <text x="0" y={y(n) + 4}>
            {fmt(n)}
          </text>
          <path
            d={"M42 " + y(n) + "H625"}
            stroke="#e5eae8"
            strokeDasharray="4 4"
          />
        </g>
      ))}
      <path d={path + " V216 H42Z"} fill="url(#fill)" />
      <path d={path} fill="none" stroke="#079775" strokeWidth="3" />
      {values.map((v, i) => (
        <g key={i}>
          <text x={x(i)} y="245" textAnchor="middle">
            T{i + 1}
          </text>
          <circle
            cx={x(i)}
            cy={y(v)}
            r={i === h ? 5 : 3.4}
            stroke="#079775"
            strokeWidth="2.4"
            fill="white"
          />
          <rect
            x={x(i) - 25}
            width="52"
            height="250"
            fill="transparent"
            onMouseEnter={() => set(i)}
          />
        </g>
      ))}
      <g
        pointerEvents="none"
        transform={
          "translate(" + Math.min(x(h), 609) + " " + (y(values[h]) - 40) + ")"
        }
      >
        <rect x="-29" width="58" height="26" rx="6" fill="#183c34" />
        <text
          textAnchor="middle"
          y="18"
          style={{ fill: "white", fontWeight: 600 }}
        >
          {fmt(values[h])}
        </text>
      </g>
    </svg>
  );
}
export default function Dashboard({ stats, go, inspect, setYear }) {
  const { rooms: r, year, arrivals, recent: people } = stats;
  const rooms = [r.total - r.open_rooms - r.offline, r.open_rooms, r.offline];
  const total = r.total;
  const metrics = [
    [Users, "Sinh viên lưu trú", fmt(r.occupied), "#078568", "#e0f6ee"],
    [Building2, "Tổng số phòng", fmt(total), "#4276d0", "#eaf1ff"],
    [BedDouble, "Chỗ có thể đăng ký", fmt(r.available), "#d58523", "#fff2dc"],
    [
      ChartPie,
      "Tỷ lệ lấp đầy",
      r.capacity
        ? ((100 * r.occupied) / r.capacity).toLocaleString("vi-VN", {
            maximumFractionDigits: 1,
          }) + "%"
        : "—",
      "#865cca",
      "#f1ebff",
    ],
  ];
  return (
    <>
      <div className="heading">
        <div>
          <h1>Tổng quan</h1>
          <p>Tình trạng lưu trú hiện tại của ký túc xá</p>
        </div>
      </div>
      <div className="metrics">
        {metrics.map(([Icon, label, value, color, background]) => (
          <section key={label}>
            <div className="row">
              <i style={{ color, background }}>
                <Icon size={19} />
              </i>
              {label}
            </div>
            <div className="row spread">
              <strong>{value}</strong>
            </div>
          </section>
        ))}
      </div>
      <div className="graphs">
        <section>
          <div className="row spread">
            <h2>Lượt nhận phòng</h2>
            <label className="period">
              <CalendarDays size={17} />
              {year}
              <ChevronDown size={16} />
              <select
                aria-label="Năm thống kê"
                value={year}
                onChange={(e) => setYear(+e.target.value)}
              >
                {Array.from(
                  { length: 6 },
                  (_, i) => new Date().getFullYear() - i,
                ).map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
          </div>
          <p>Theo tháng nhận phòng thực tế</p>
          {arrivals.some(Boolean) ? (
            <Graph key={year} values={arrivals} />
          ) : (
            <p className="empty">Chưa có lượt nhận phòng trong năm {year}.</p>
          )}
        </section>
        <section className="rooms">
          <h2>Trạng thái phòng</h2>
          <div className="wheel">
            <svg viewBox="0 0 140 140">
              {total === 0 ? (
                <circle
                  cx="70"
                  cy="70"
                  r="57"
                  stroke="#e0eae7"
                  strokeWidth="17"
                  fill="none"
                />
              ) : (
                rooms.map(
                  (n, i) =>
                    n > 0 && (
                      <circle
                        key={i}
                        cx="70"
                        cy="70"
                        r="57"
                        transform="rotate(-90 70 70)"
                        pathLength={total}
                        strokeDasharray={n + " " + (total - n)}
                        strokeDashoffset={
                          -rooms.slice(0, i).reduce((a, b) => a + b, 0)
                        }
                        stroke={["#079875", "#74d6bc", "#f5ba5e"][i]}
                        fill="none"
                        strokeWidth="17"
                      />
                    ),
                )
              )}
            </svg>
            <div>
              <strong>{total}</strong>Phòng
            </div>
          </div>
          {["Hết chỗ", "Còn chỗ", "Tạm ngưng"].map((s, i) => (
            <div key={s} className="legend">
              <b style={{ background: ["#079875", "#74d6bc", "#f5ba5e"][i] }} />
              {s}
              <span>{rooms[i]}</span>
              <em>
                {((100 * rooms[i]) / (total || 1)).toFixed(1).replace(".", ",")}
                %
              </em>
            </div>
          ))}
        </section>
      </div>
      <section className="table">
        <div className="row spread pad">
          <h2>Sinh viên gần đây</h2>
          <button className="link" onClick={() => go("students")}>
            Xem tất cả <ArrowRight size={16} />
          </button>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Sinh viên",
                  "Mã sinh viên",
                  "Khoa",
                  "Phòng",
                  "Trạng thái",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!people.length && (
                <tr>
                  <td colSpan={5}>Chưa có hồ sơ sinh viên.</td>
                </tr>
              )}
              {people
                .filter((p) => p.code)
                .slice(0, 5)
                .map((p) => (
                  <tr key={p.id}>
                    <td>
                      <button className="name" onClick={() => inspect(p)}>
                        <Avatar p={p} />
                        {p.name}
                      </button>
                    </td>
                    <td>{p.code}</td>
                    <td>{p.faculty}</td>
                    <td>{p.room || "—"}</td>
                    <td>
                      <small
                        className={
                          p.contract_status === "ACTIVE"
                            ? "positive"
                            : "waiting"
                        }
                      >
                        {p.stay}
                      </small>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
