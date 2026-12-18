import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserRound,
  LogOut,
  PanelLeft,
  Bell,
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  PenLine,
  LockKeyhole,
  LockKeyholeOpen,
  X,
  Eye,
  EyeOff,
  Mail,
  ArrowRight,
  House,
  BedDouble,
  MapPin,
  Check,
  CalendarDays,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { users, roles } from "./data";
import Campus from "./Campus";
import Dashboard from "./Dashboard";
import { Brand, Avatar } from "./shared";

const pages = {
  dashboard: ["Tổng quan", LayoutDashboard],
  accounts: ["Tài khoản", Users],
  students: ["Sinh viên", GraduationCap],
  home: ["Trang chủ", House],
  profile: ["Thông tin cá nhân", UserRound],
};
function Login({ start }) {
  const [role, setRole] = useState("ADMIN"),
    [show, toggle] = useState(false);
  const [email, setEmail] = useState("admin@sdms.test");
  return (
    <main className="login">
      <div className="scene">
        <Brand />
        <div>
          <h1>
            Một mái nhà,
            <br />
            ngàn hành trình.
          </h1>
          <p>Ký túc xá sinh viên · SDMS</p>
        </div>
        <Campus />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          start(role, email, new FormData(e.target).get("password"));
        }}
      >
        <div className="mobileBrand">
          <Brand />
        </div>
        <h1>Đăng nhập</h1>
        <p>Chào mừng bạn trở lại ký túc xá SDMS.</p>
        <div className="tabs">
          {["ADMIN", "STUDENT"].map((r) => (
            <button
              type="button"
              className={role === r ? "selected" : ""}
              onClick={() => {
                setRole(r);
                setEmail(
                  r === "ADMIN" ? "admin@sdms.test" : "24110318@sdms.test",
                );
              }}
              key={r}
            >
              {roles[r]}
            </button>
          ))}
        </div>
        <label>
          Email
          <div className="field">
            <Mail />
            <input
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </label>
        <label>
          Mật khẩu
          <div className="field">
            <LockKeyhole />
            <input
              type={show ? "text" : "password"}
              name="password"
              defaultValue="sdms-demo"
              autoComplete="off"
              required
            />
            <button
              type="button"
              aria-label="Hiện hoặc ẩn mật khẩu"
              onClick={() => toggle(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        <button className="primary">
          Đăng nhập <ArrowRight size={18} />
        </button>
        <p className="hint">
          Bản demo · Mật khẩu mẫu <b>sdms-demo</b>
          <br />
          Chỉ sử dụng thông tin thử nghiệm.
        </p>
      </form>
    </main>
  );
}
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replaceAll("đ", "d");
function Directory({ people, students, inspect, modify, lock, me }) {
  const [q, query] = useState(""),
    [filter, change] = useState(""),
    [page, goto] = useState(0);
  const list = people.filter(
    (p) =>
      (!students || p.code) &&
      (!filter || (students ? p.faculty : p.role) === filter) &&
      norm([p.name, p.email, p.code, p.room].join(" ")).includes(norm(q)),
  );
  const n = Math.max(1, Math.ceil(list.length / 6)),
    index = Math.min(n - 1, page);
  return (
    <>
      <div className="heading">
        <div>
          <h1>Quản lý {students ? "sinh viên" : "tài khoản"}</h1>
          <p>
            {students
              ? "Tra cứu hồ sơ và tình trạng lưu trú."
              : "Quản lý thông tin và quyền truy cập hệ thống."}
          </p>
        </div>
        <button
          className="primary"
          onClick={() =>
            modify({
              name: "",
              email: "",
              role: "STUDENT",
              phone: "",
              code: "",
              faculty: "",
              room: "",
            })
          }
        >
          <Plus size={18} />
          Thêm {students ? "sinh viên" : "tài khoản"}
        </button>
      </div>
      <section className="table">
        <div className="row pad tools">
          <div className="field">
            <Search />
            <input
              aria-label="Tìm kiếm"
              placeholder={
                students
                  ? "Tìm họ tên, MSSV, phòng..."
                  : "Tìm tên hoặc email..."
              }
              value={q}
              onChange={(e) => {
                query(e.target.value);
                goto(0);
              }}
            />
          </div>
          <select
            aria-label="Bộ lọc"
            value={filter}
            onChange={(e) => {
              change(e.target.value);
              goto(0);
            }}
          >
            <option value="">Tất cả {students ? "khoa" : "vai trò"}</option>
            {(students
              ? [...new Set(people.map((p) => p.faculty).filter(Boolean))]
              : Object.keys(roles)
            ).map((k) => (
              <option key={k} value={k}>
                {roles[k] || k}
              </option>
            ))}
          </select>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {(students
                  ? [
                      "Sinh viên",
                      "MSSV",
                      "Khoa",
                      "Phòng",
                      "Trạng thái",
                      "Thao tác",
                    ]
                  : [
                      "Tài khoản",
                      "Vai trò",
                      "Điện thoại",
                      "Trạng thái",
                      "Thao tác",
                    ]
                ).map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.slice(index * 6, index * 6 + 6).map((p) => (
                <tr key={p.id}>
                  <td>
                    <button className="name" onClick={() => inspect(p)}>
                      <Avatar p={p} />
                      <div>
                        {p.name}
                        <p>{p.email}</p>
                      </div>
                    </button>
                  </td>
                  {students ? (
                    <>
                      <td>{p.code}</td>
                      <td>{p.faculty}</td>
                      <td>{p.room || "—"}</td>
                      <td>
                        <small className={p.room ? "positive" : "waiting"}>
                          {p.room ? "Đang lưu trú" : "Chưa nhận phòng"}
                        </small>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{roles[p.role]}</td>
                      <td>{p.phone}</td>
                      <td>
                        <small className={p.locked ? "negative" : "positive"}>
                          {p.locked ? "Đã khóa" : "Hoạt động"}
                        </small>
                      </td>
                    </>
                  )}
                  <td>
                    <div className="row">
                      <button
                        title="Chỉnh sửa"
                        className="icon"
                        onClick={() => modify(p)}
                      >
                        <PenLine />
                      </button>
                      {!students && me.id !== p.id && (
                        <button
                          className="icon"
                          title={p.locked ? "Mở khóa" : "Khóa tài khoản"}
                          onClick={() => lock(p)}
                        >
                          {p.locked ? <LockKeyholeOpen /> : <LockKeyhole />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!list.length && <p className="empty">Không có kết quả phù hợp.</p>}
        <div className="row pad spread">
          <p>{list.length} kết quả</p>
          <div className="row">
            <button disabled={!index} onClick={() => goto(index - 1)}>
              Trước
            </button>
            <b>
              {index + 1} / {n}
            </b>
            <button disabled={index === n - 1} onClick={() => goto(index + 1)}>
              Sau
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
function Details({ p }) {
  return (
    <>
      <div className="identity">
        <Avatar p={p} />
        <div>
          <h2>{p.name}</h2>
          <p>{roles[p.role]}</p>
        </div>
      </div>
      <dl>
        {[
          ["Email", p.email],
          ["Điện thoại", p.phone],
          ["Mã sinh viên", p.code],
          ["Khoa", p.faculty],
          ["Phòng", p.room],
          ["Tài khoản", p.locked ? "Đã khóa" : "Hoạt động"],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
    </>
  );
}
function Student({ p, go }) {
  return (
    <>
      <section className="hero">
        <div>
          <b>CỔNG SINH VIÊN</b>
          <h1>Xin chào, {p.name.split(" ").at(-1)}!</h1>
          <p>
            {p.name} · MSSV {p.code}
          </p>
          <button className="primary" onClick={() => go("profile")}>
            Hồ sơ của tôi <ArrowRight size={17} />
          </button>
        </div>
        <Campus />
      </section>
      <div className="graphs student">
        <section>
          <h2>Thông tin lưu trú</h2>
          <div className="identity">
            <i>
              <BedDouble />
            </i>
            <div>
              <h2>{p.room ? "Phòng " + p.room : "Chưa nhận phòng"}</h2>
              <p>Ký túc xá sinh viên</p>
            </div>
          </div>
          {p.room && (
            <>
              <p className="row">
                <MapPin size={17} /> Tòa {p.room.split(" · ")[0]} · Khu nội trú
              </p>
              <p className="row">
                <CalendarDays size={17} /> Học kỳ 1 · Năm học 2026–2027
              </p>
            </>
          )}
        </section>
        <section>
          <h2>Thông báo</h2>
          <h3>Bảo trì hệ thống nước</h3>
          <p>08:00 – 10:00, ngày 20/12 tại tòa A1.</p>
          <h3>Đăng ký lưu trú học kỳ 2</h3>
          <p>Tiếp nhận hồ sơ từ ngày 22/12.</p>
        </section>
      </div>
    </>
  );
}
function App() {
  const [people, setPeople] = useState(users),
    [uid, login] = useState(null),
    [page, setPage] = useState("dashboard");
  const [menu, open] = useState(false),
    [panel, setPanel] = useState(""),
    [modal, show] = useState(null),
    [msg, setMsg] = useState("");
  const me = people.find((p) => p.id === uid);
  function notify(s) {
    setMsg(s);
    clearTimeout(window.toast);
    window.toast = setTimeout(() => setMsg(""), 3200);
  }
  function go(key) {
    setPage(key);
    open(false);
    setPanel("");
    show(null);
  }
  const toast = msg && (
    <div className="toast" role="status">
      {msg}
    </div>
  );
  if (!me)
    return (
      <>
        <Login
          start={(role, email, password) => {
            const p = people.find(
              (u) =>
                u.email.toLowerCase() === email.trim().toLowerCase() &&
                u.role === role,
            );
            if (!p || p.locked || password !== "sdms-demo")
              return notify("Kiểm tra vai trò, email và mật khẩu mẫu.");
            login(p.id);
            go(role === "ADMIN" ? "dashboard" : "home");
          }}
        />
        {toast}
      </>
    );
  const admin = me.role === "ADMIN",
    students = page === "students",
    draft = modal?.p;
  const inspect = (p) => show({ type: "view", p }),
    modify = (p) => show({ type: "edit", p });
  function save(e) {
    e.preventDefault();
    const p = {
      ...draft,
      ...Object.fromEntries(
        Array.from(new FormData(e.target), ([k, v]) => [k, v.trim()]),
      ),
    };
    if (!p.name || !p.email || (students && (!p.code || !p.faculty)))
      return notify("Vui lòng nhập đủ thông tin.");
    if (
      people.some(
        (u) =>
          u.id !== p.id &&
          (u.email.toLowerCase() === p.email.toLowerCase() ||
            (p.code && u.code === p.code)),
      )
    )
      return notify("Email hoặc mã sinh viên đã tồn tại.");
    setPeople(
      p.id
        ? people.map((u) => (u.id === p.id ? p : u))
        : [{ ...p, id: people.length + 1 }, ...people],
    );
    show(null);
    notify("Đã lưu thay đổi trong phiên demo.");
  }
  const nav = (k) => {
    const [label, Icon] = pages[k];
    return (
      <button
        key={k}
        className={page === k ? "active" : ""}
        onClick={() => go(k)}
      >
        <Icon size={19} />
        {label}
      </button>
    );
  };
  const exit = () => {
    login(null);
    go("dashboard");
  };
  return (
    <div
      className={"app " + (menu ? "switch" : "")}
      onClick={() => setPanel("")}
    >
      <button
        className="shade"
        aria-label="Đóng menu"
        onClick={() => open(false)}
      />
      <aside>
        <Brand />
        <nav>
          <b>MENU CHÍNH</b>
          {(admin ? ["dashboard", "accounts", "students"] : ["home"]).map(nav)}
          <b>CÁ NHÂN</b>
          {nav("profile")}
        </nav>
        <div className="foot">
          <Campus />
          <button onClick={exit}>
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>
      <div className="content">
        <header>
          <button
            className="icon"
            aria-label="Menu"
            onClick={() => open(!menu)}
          >
            <PanelLeft />
          </button>
          <span className="crumb">
            {admin ? "Quản trị" : "Sinh viên"}
            <ChevronRight size={14} />
          </span>
          <b>{pages[page][0]}</b>
          <div className="controls" onClick={(e) => e.stopPropagation()}>
            <button
              className="bell icon"
              aria-label="Thông báo"
              onClick={() => setPanel(panel === "notice" ? "" : "notice")}
            >
              <Bell />
            </button>
            <button
              className="name"
              onClick={() => setPanel(panel === "me" ? "" : "me")}
            >
              <Avatar p={me} />
              <div>
                {me.name}
                <p>{roles[me.role]}</p>
              </div>
              <ChevronDown size={15} />
            </button>
            {panel && (
              <section className="popup">
                {panel === "me" ? (
                  <>
                    <button onClick={() => go("profile")}>
                      Thông tin cá nhân
                    </button>
                    <button onClick={exit}>Đăng xuất</button>
                  </>
                ) : (
                  <>
                    <b>Thông báo</b>
                    <p>
                      Bảo trì hệ thống nước tòa A1 ngày 20/12, từ 08:00 đến
                      10:00.
                    </p>
                  </>
                )}
              </section>
            )}
          </div>
        </header>
        <main className="workspace">
          {page === "dashboard" && (
            <Dashboard people={people} go={go} inspect={inspect} />
          )}
          {page === "home" && <Student p={me} go={go} />}
          {page === "profile" && (
            <>
              <div className="heading">
                <h1>Thông tin cá nhân</h1>
                <button className="primary" onClick={() => modify(me)}>
                  <PenLine size={16} />
                  Chỉnh sửa
                </button>
              </div>
              <section className="profile">
                <Details p={me} />
              </section>
            </>
          )}
          {(page === "accounts" || students) && (
            <Directory
              key={page}
              {...{ people, students, me, inspect, modify }}
              lock={(p) => show({ type: "lock", p })}
            />
          )}
          <footer>SDMS · Dữ liệu minh họa</footer>
        </main>
      </div>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) show(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            ref={(el) => {
              if (el && !el.contains(document.activeElement))
                el.querySelector("button")?.focus();
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") show(null);
            }}
          >
            <div className="row spread">
              <h2>
                {modal.type === "view"
                  ? "Chi tiết"
                  : modal.type === "lock"
                    ? (draft.locked ? "Mở khóa" : "Khóa") + " tài khoản"
                    : (draft.id ? "Chỉnh sửa" : "Thêm") +
                      (students ? " sinh viên" : " tài khoản")}
              </h2>
              <button
                aria-label="Đóng"
                className="icon"
                onClick={() => show(null)}
              >
                <X />
              </button>
            </div>
            {modal.type === "view" ? (
              <Details p={draft} />
            ) : modal.type === "lock" ? (
              <>
                <p className="question">
                  Xác nhận {draft.locked ? "mở khóa" : "khóa"} tài khoản{" "}
                  {draft.name}?
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    setPeople(
                      people.map((p) =>
                        p.id === draft.id ? { ...p, locked: !p.locked } : p,
                      ),
                    );
                    show(null);
                    notify("Đã cập nhật tài khoản.");
                  }}
                >
                  Xác nhận
                </button>
              </>
            ) : (
              <form onSubmit={save}>
                {Object.entries({
                  name: "Họ tên",
                  email: "Email",
                  phone: "Điện thoại",
                  ...(students
                    ? {
                        code: "Mã sinh viên",
                        faculty: "Khoa",
                        room: "Phòng (tùy chọn)",
                      }
                    : {}),
                }).map(([k, label]) => (
                  <label key={k}>
                    {label}
                    <input
                      required={k !== "room"}
                      type={k === "email" ? "email" : "text"}
                      name={k}
                      defaultValue={draft[k]}
                      maxLength={100}
                    />
                  </label>
                ))}
                {page === "accounts" && draft.id !== uid && !draft.code && (
                  <label>
                    Vai trò
                    <select name="role" defaultValue={draft.role}>
                      {Object.entries(roles).map(([r, t]) => (
                        <option key={r} value={r}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button className="primary">
                  <Check size={17} />
                  Lưu thông tin
                </button>
              </form>
            )}
          </section>
        </div>
      )}
      {toast}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
