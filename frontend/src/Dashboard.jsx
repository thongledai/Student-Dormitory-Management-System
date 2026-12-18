import React, { useState } from "react";
import {
  Users,
  Building2,
  BedDouble,
  ChartPie,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  ArrowDownRight,
} from "lucide-react";
import { Avatar } from "./shared";
const series = [
  [742, 812, 776, 886, 862, 943, 1016, 981, 1090, 1151, 1124, 1248],
  [670, 710, 780, 764, 822, 863, 944, 914, 1038, 1086, 1064, 1184],
];
const fmt = (n) => n.toLocaleString("vi-VN");
function Graph({ values }) {
  const [hover, set] = useState(null);
  const x = (i) => i * 53 + 42,
    y = (v) => 216 - (v - 600) * 0.265;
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
  const h = hover ?? 11;
  return (
    <svg
      viewBox="0 0 647 256"
      className="chart"
      onMouseLeave={() => set(null)}
      aria-label="Số sinh viên theo tháng"
    >
      <defs>
        <linearGradient id="fill" x2="0" y2="1">
          <stop stopColor="#13ad83" stopOpacity=".23" />
          <stop offset="1" stopColor="#13ad83" stopOpacity=".01" />
        </linearGradient>
      </defs>
      {[600, 800, 1000, 1200, 1400].map((n) => (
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
export default function Dashboard({ people, go, inspect }) {
  const [year, set] = useState(2026);
  const cur = year === 2026;
  const rooms = cur ? [178, 50, 12] : [164, 48, 12];
  const total = rooms.reduce((a, b) => a + b);
  const metrics = [
    [
      Users,
      "Sinh viên lưu trú",
      cur ? "1.248" : "1.184",
      cur ? "5,4" : "6,2",
      "#078568",
      "#e0f6ee",
    ],
    [Building2, "Tổng số phòng", total, "7,1", "#4276d0", "#eaf1ff"],
    [
      BedDouble,
      "Giường trống",
      cur ? 192 : 160,
      cur ? "20" : "8,0",
      "#d58523",
      "#fff2dc",
    ],
    [
      ChartPie,
      "Tỷ lệ lấp đầy",
      cur ? "86,7%" : "88,1%",
      "1,4",
      "#865cca",
      "#f1ebff",
    ],
  ];
  return (
    <>
      <div className="heading">
        <div>
          <h1>Tổng quan</h1>
          <p>Thống kê hoạt động ký túc xá năm {year}</p>
        </div>
        <label className="period">
          <CalendarDays size={17} />
          Năm {year}
          <ChevronDown size={16} />
          <select
            aria-label="Năm thống kê"
            value={year}
            onChange={(e) => set(+e.target.value)}
          >
            <option>2026</option>
            <option>2025</option>
          </select>
        </label>
      </div>
      <div className="metrics">
        {metrics.map(([Icon, label, value, rate, color, background], i) => {
          const down = cur ? i === 3 : i === 2;
          const Trend = down ? ArrowDownRight : ArrowUpRight;
          return (
            <section key={label}>
              <div className="row">
                <i style={{ color, background }}>
                  <Icon size={19} />
                </i>
                {label}
              </div>
              <div className="row spread">
                <strong>{value}</strong>
                <small
                  className={down ? "negative" : "positive"}
                  title="So với năm trước"
                >
                  <Trend size={14} />
                  {rate}%
                </small>
              </div>
            </section>
          );
        })}
      </div>
      <div className="graphs">
        <section>
          <h2>Biến động sinh viên</h2>
          <p>Số sinh viên lưu trú theo tháng</p>
          <Graph values={series[cur ? 0 : 1]} />
        </section>
        <section className="rooms">
          <h2>Trạng thái phòng</h2>
          <div className="wheel">
            <svg viewBox="0 0 140 140">
              {rooms.map((n, i) => (
                <circle
                  key={i}
                  cx="70"
                  cy="70"
                  r="57"
                  transform="rotate(-90 70 70)"
                  pathLength={total}
                  strokeDasharray={n - 2 + " " + (total - n + 2)}
                  strokeDashoffset={
                    -rooms.slice(0, i).reduce((a, b) => a + b, 0) - 1
                  }
                  stroke={["#079875", "#74d6bc", "#f5ba5e"][i]}
                  fill="none"
                  strokeWidth="17"
                />
              ))}
            </svg>
            <div>
              <strong>{total}</strong>Phòng
            </div>
          </div>
          {["Đã đầy", "Còn chỗ", "Bảo trì"].map((s, i) => (
            <div key={s} className="legend">
              <b style={{ background: ["#079875", "#74d6bc", "#f5ba5e"][i] }} />
              {s}
              <span>{rooms[i]}</span>
              <em>
                {((100 * rooms[i]) / total).toFixed(1).replace(".", ",")}%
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
                      <small className={p.room ? "positive" : "waiting"}>
                        {p.room ? "Đang lưu trú" : "Chưa nhận phòng"}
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
