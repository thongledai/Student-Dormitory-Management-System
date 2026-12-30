import { request, token, signIn, signOut, listPeople, person } from "./api";
import Editor from "./Editor";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Building2,
  Droplets,
  Wrench,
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
  FileText,
  ClipboardCheck,
  CalendarDays,
  Wallet,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { roles } from "./data";
import Campus from "./Campus";
import Dashboard from "./Dashboard";
import { Load } from "./Operations";
import Facilities from "./Facilities";
import Maintenance from "./Maintenance";
import ProfileActions from "./ProfileActions";
import Utilities from "./Utilities";
import Review from "./Review";
import Payments from "./Payments";
import Residence from "./Residence";
import { Brand, Avatar } from "./shared";

const pages = {
  dashboard: ["Tổng quan", LayoutDashboard],
  accounts: ["Tài khoản", Users],
  students: ["Sinh viên", GraduationCap],
  home: ["Trang chủ", House],
  rooms: ["Tra cứu phòng", BedDouble],
  registrations: ["Đơn đăng ký", FileText],
  payments: ["Thanh toán", Wallet],
  review: ["Duyệt lưu trú", ClipboardCheck],
  facilities: ["Cơ sở vật chất", Building2],
  utilities: ["Điện nước", Droplets],
  maintenance: ["Bảo trì", Wrench],
  profile: ["Thông tin cá nhân", UserRound],
};
function Login({ start, busy, error }) {
  const [show, toggle] = useState(false);
  const [email, setEmail] = useState("");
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
          start(email, new FormData(e.target).get("password"));
        }}
      >
        <div className="mobileBrand">
          <Brand />
        </div>
        <h1>Đăng nhập</h1>
        <p>Chào mừng bạn trở lại ký túc xá SDMS.</p>
        <label>
          Email
          <div className="field">
            <Mail />
            <input
              type="email"
              autoComplete="username"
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
              maxLength={128}
              autoComplete="current-password"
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
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Đang đăng nhập…" : "Đăng nhập"} <ArrowRight size={18} />
        </button>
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
          ["Giới tính", { MALE: "Nam", FEMALE: "Nữ", OTHER: "Khác" }[p.gender]],
          ["Ngày sinh", p.date_of_birth?.split("-").reverse().join("/")],
          ["Địa chỉ", p.address],
          ["Liên hệ khẩn cấp", p.emergency_name],
          ["Số liên hệ", p.emergency_phone],
          ["Khoa", p.faculty],
          ["Lớp", p.class_name],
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
function Notices({ notices }) {
  return notices.length ? (
    notices.map((n) => (
      <article key={n.id}>
        <h3>{n.title}</h3>
        <p>{n.message}</p>
      </article>
    ))
  ) : (
    <p>Chưa có thông báo.</p>
  );
}
function Student({ p, go, notices }) {
  const date = (value) => value.split("-").reverse().join("/");
  return (
    <>
      <section className="hero">
        <div>
          <b>CỔNG SINH VIÊN</b>
          <h1>Xin chào, {p.name.trim().split(/\s+/).at(-1)}!</h1>
          <p>
            {p.name} {p.code && " · MSSV " + p.code}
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
              <h2>
                {p.room
                  ? "Phòng " + p.room
                  : p.code
                    ? "Chưa nhận phòng"
                    : "Chưa có hồ sơ sinh viên"}
              </h2>
              <p>
                {!p.code
                  ? "Liên hệ ban quản lý để tạo hồ sơ."
                  : p.room
                    ? p.stay
                    : "Chưa có hợp đồng giữ chỗ hoặc đang lưu trú."}
              </p>
            </div>
          </div>
          {p.start_date && (
            <p className="row">
              <CalendarDays size={17} />
              {date(p.start_date)} – {date(p.end_date)}
            </p>
          )}
        </section>
        <section>
          <h2>Thông báo</h2>
          <Notices notices={notices} />
        </section>
      </div>
    </>
  );
}
function App() {
  const [signed, setSigned] = useState(() => !!token()),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  React.useLayoutEffect(() => {
    const clear = (e) => {
      setSigned(false);
      setError(e.detail || "");
    };
    window.addEventListener("sdms-logout", clear);
    return () => window.removeEventListener("sdms-logout", clear);
  }, []);
  async function start(email, password) {
    setBusy(true);
    setError("");
    try {
      await signIn(email, password);
      setSigned(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return signed ? <Session /> : <Login {...{ busy, start, error }} />;
}
function Session() {
  const [account, setAccount] = useState(null),
    [error, setError] = useState(""),
    [version, retry] = useState(0);
  useEffect(() => {
    let current = true;
    request("auth/me")
      .then((row) => {
        if (current) setAccount(person(row));
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [version]);
  useEffect(() => {
    // The server verifies the signature and role. Only use exp to clear stale UI.
    let exp;
    try {
      exp = JSON.parse(
        atob(token().split(".")[1].replaceAll("-", "+").replaceAll("_", "/")),
      ).exp;
    } catch {}
    if (!Number.isFinite(exp)) {
      signOut("Vui lòng đăng nhập lại.");
      return;
    }
    const timer = setTimeout(
      () => signOut("Phiên đã hết hạn. Vui lòng đăng nhập lại."),
      Math.max(0, exp * 1000 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, []);
  if (error)
    return (
      <section>
        <p role="alert">{error}</p>
        <button
          onClick={() => {
            setError("");
            retry((v) => v + 1);
          }}
        >
          Thử lại
        </button>
        <button onClick={() => signOut()}>Đăng xuất</button>
      </section>
    );
  if (!account) return <p className="empty">Đang xác thực tài khoản…</p>;
  return <Workspace account={account} setAccount={setAccount} />;
}
function Workspace({ account, setAccount }) {
  const admin = account.role === "ADMIN",
    staff = account.role === "STAFF";
  const [page, setPage] = useState(admin || staff ? "dashboard" : "home");
  const [invoiceId, setInvoiceId] = useState(null);
  const [people, setPeople] = useState([]),
    [stats, setStats] = useState(null),
    [year, setYear] = useState(null);
  const [menu, open] = useState(false),
    [panel, setPanel] = useState(""),
    [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false),
    [saveError, setSaveError] = useState(""),
    [msg, setMsg] = useState("");
  const [notices, setNotices] = useState([]),
    [loading, setLoading] = useState(true),
    [failure, setFailure] = useState("");
  const [version, refresh] = useState(0);
  const students = page === "students",
    draft = modal?.p,
    me = account;
  function show(value) {
    setSaveError("");
    setModal(value);
  }
  function go(k, billId = null) {
    setInvoiceId(billId);
    setLoading(true);
    setPage(k);
    open(false);
    setPanel("");
    show(null);
    setMsg("");
    refresh((v) => v + 1);
  }
  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(""), 2600);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    let current = true;
    async function load() {
      setLoading(true);
      setFailure("");
      const notifications = request("notifications")
        .then((items) => {
          if (current) setNotices(items);
        })
        .catch(() => {
          if (current)
            setNotices([
              {
                id: -1,
                title: "Không tải được thông báo",
                message: "Hãy thử lại sau.",
                read_at: true,
              },
            ]);
        });
      if (page === "dashboard") {
        const result = await request(
          "dashboard" + (year ? "?year=" + year : ""),
        );
        if (current) setStats({ ...result, recent: result.recent.map(person) });
      } else if (page === "accounts" || page === "students") {
        const rows = await listPeople(
          page === "accounts" ? "users" : "students",
        );
        if (current) setPeople(rows);
      } else if (["home", "profile"].includes(page)) {
        const row = await request("auth/me");
        const student =
          row.role === "STUDENT"
            ? (await request("students?limit=1"))[0]
            : null;
        if (current) setAccount(person({ ...student, ...row }));
      }
      await notifications;
    }
    load()
      .catch((e) => {
        if (current) setFailure(e.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [page, year, version, setAccount]);
  const inspect = (p) => show({ type: "view", p }),
    modify = (p) => show({ type: "edit", p });
  async function save(data) {
    if (busy) return;
    setBusy(true);
    setSaveError("");
    try {
      const own = !students && draft.id === me.id;
      const path = own
        ? "auth/me"
        : (students ? "students" : "users") + (draft.id ? "/" + draft.id : "");
      const saved = await request(path, draft.id ? "PATCH" : "POST", data);
      if (own) setAccount(person({ ...me, ...saved }));
      show(null);
      setMsg("Đã lưu thay đổi.");
      refresh((v) => v + 1);
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const toast = msg && (
    <div className="toast" role="status">
      {msg}
    </div>
  );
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
  const exit = () => signOut();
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
          {(admin
            ? [
                "dashboard",
                "accounts",
                "students",
                "review",
                "facilities",
                "utilities",
                "maintenance",
              ]
            : staff
              ? [
                  "dashboard",
                  "students",
                  "review",
                  "facilities",
                  "utilities",
                  "maintenance",
                ]
              : ["home", "rooms", "registrations", "maintenance"]
          ).map(nav)}
          {nav("payments")}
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
            {roles[me.role]}
            <ChevronRight size={14} />
          </span>
          <b>{pages[page][0]}</b>
          <div className="controls" onClick={(e) => e.stopPropagation()}>
            <button
              className={notices.some((n) => !n.read_at) ? "bell icon" : "icon"}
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
                    <Notices notices={notices} />
                  </>
                )}
              </section>
            )}
          </div>
        </header>
        <main className="workspace">
          {loading ? (
            <section role="status">Đang tải dữ liệu…</section>
          ) : failure ? (
            <section>
              <p role="alert">{failure}</p>
              <button className="link" onClick={() => refresh((v) => v + 1)}>
                Thử lại
              </button>
            </section>
          ) : (
            <>
              {page === "dashboard" && stats && (
                <Dashboard
                  stats={stats}
                  go={go}
                  inspect={inspect}
                  setYear={setYear}
                />
              )}
              {page === "home" && <Student p={me} go={go} notices={notices} />}
              {(page === "rooms" || page === "registrations") &&
                account.role === "STUDENT" && (
                  <Residence key={page} page={page} go={go} />
                )}
              {page === "review" && (admin || staff) && <Review />}
              {page === "facilities" && (admin || staff) && (
                <Facilities admin={admin} />
              )}
              {page === "utilities" && (admin || staff) && (
                <Utilities admin={admin} />
              )}
              {page === "maintenance" && <Maintenance account={account} />}
              {page === "payments" && (
                <Payments account={account} invoiceId={invoiceId} />
              )}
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
                    <ProfileActions manager={admin || staff} />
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
            </>
          )}
          <footer>SDMS · Hệ thống quản lý ký túc xá</footer>
        </main>
      </div>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (!busy && e.target === e.currentTarget) show(null);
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
              if (!busy && e.key === "Escape") show(null);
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
                disabled={busy}
                onClick={() => show(null)}
              >
                <X />
              </button>
            </div>
            {modal.type === "view" ? (
              <Load
                key={draft.id}
                load={() =>
                  request(
                    (page === "accounts" ? "users/" : "students/") + draft.id,
                  )
                }
              >
                {(row) => <Details p={person(row)} />}
              </Load>
            ) : modal.type === "lock" ? (
              <>
                <p className="question">
                  Xác nhận {draft.locked ? "mở khóa" : "khóa"} tài khoản{" "}
                  {draft.name}?
                </p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    save({ status: draft.locked ? "ACTIVE" : "LOCKED" })
                  }
                >
                  Xác nhận
                </button>
              </>
            ) : (
              <Editor
                draft={draft}
                own={!students && draft.id === me.id}
                students={students}
                busy={busy}
                save={save}
              />
            )}
            {saveError && <p role="alert">{saveError}</p>}
          </section>
        </div>
      )}
      {toast}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
