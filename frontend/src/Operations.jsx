import React, { useEffect, useRef, useState, useId } from "react";
import { Plus, RefreshCw, Search, X, PenLine, Trash2 } from "lucide-react";
import { facilitiesRequest } from "./api";
import "./operations.css";

// Các màn hình gọi load khi mở hoặc làm mới. Dùng key để tách dữ liệu theo tab và ID.
export function Load({ load, children }) {
  const [version, setVersion] = useState(0);
  const [value, setValue] = useState(null);
  const [error, setError] = useState("");
  function reload() {
    setValue(null);
    setError("");
    setVersion((v) => v + 1);
  }
  useEffect(() => {
    let active = true;
    load()
      .then((data) => {
        if (active) setValue(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [version]);
  if (error)
    return (
      <p role="alert">
        {error}{" "}
        <button className="link" onClick={reload}>
          Thử lại
        </button>
      </p>
    );
  if (value === null) return <p role="status">Đang tải dữ liệu…</p>;
  return children(value, reload);
}

export function Dialog({
  title,
  close,
  children,
  save,
  submit = "Lưu thay đổi",
  danger = false,
  disabled = false,
  allowReplace = false,
}) {
  const ref = useRef(null);
  const titleId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  async function send(e) {
    e.preventDefault();
    if (busy || disabled) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await save(
        form,
        allowReplace && e.nativeEvent.submitter?.value === "replace",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      className="bed-dialog ops-dialog"
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <section>
        <div className="row spread">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            aria-label="Đóng"
            className="icon"
            disabled={busy}
            onClick={close}
          >
            <X />
          </button>
        </div>
        {save ? (
          <form onSubmit={send}>
            <fieldset disabled={busy}>{children}</fieldset>
            {error && <p role="alert">{error}</p>}
            <div className="ops-actions">
              <button type="button" disabled={busy} onClick={close}>
                Quay lại
              </button>
              <button
                className={"primary" + (danger ? " danger" : "")}
                disabled={busy || disabled}
              >
                {busy ? "Đang lưu…" : submit}
              </button>
              {allowReplace && (
                <button
                  value="replace"
                  disabled={busy || disabled}
                  title="Ghi cả các trường không thay đổi"
                >
                  Lưu toàn bộ
                </button>
              )}
            </div>
          </form>
        ) : (
          children
        )}
      </section>
    </dialog>
  );
}

export function Facts({ items }) {
  return (
    <dl className="ops-facts">
      {items
        .filter(([, v]) => v != null && v !== "")
        .map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function Tabs({ title, description, options, children }) {
  const [tab, select] = useState(Object.keys(options)[0]);
  return (
    <div className="ops">
      <div className="heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      <div className="tabs">
        {Object.entries(options).map(([k, label]) => (
          <button
            key={k}
            aria-pressed={k === tab}
            className={k === tab ? "selected" : ""}
            onClick={() => select(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <React.Fragment key={tab}>{children(tab)}</React.Fragment>
    </div>
  );
}

const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
export function Records({
  resource,
  name,
  rows,
  reload,
  admin,
  canCreate = true,
  canEdit = true,
  columns,
  cells,
  searchText,
  renderForm,
  details,
  extra,
  filters,
  filterKey = "status",
}) {
  const [query, search] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const [modal, open] = useState(null);
  const filtered = rows.filter(
    (row) =>
      (!filter || row[filterKey] === filter) &&
      norm([row.id, searchText(row)].join(" ")).includes(norm(query.trim())),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 10)),
    index = Math.min(page, pages - 1);
  function close() {
    open(null);
  }
  function done() {
    close();
    reload();
  }
  function actions(row) {
    return (
      <div className="row">
        {extra?.(row, done)}
        {canEdit && (
          <button
            className="icon"
            title="Chỉnh sửa"
            aria-label={"Sửa " + name + " #" + row.id}
            onClick={() => open({ id: row.id, type: "edit" })}
          >
            <PenLine />
          </button>
        )}
        {admin && (
          <button
            className="icon remove"
            title="Xóa"
            aria-label={"Xóa " + name + " #" + row.id}
            onClick={() => open({ id: row.id, type: "delete" })}
          >
            <Trash2 />
          </button>
        )}
      </div>
    );
  }
  function renderModal(row) {
    if (modal.type === "edit") return renderForm(row, close, done);
    const deleting = modal.type === "delete";
    return (
      <Dialog
        title={(deleting ? "Xóa " : "Chi tiết ") + name + " #" + row.id}
        close={close}
        danger={deleting}
        submit="Xác nhận xóa"
        save={
          deleting
            ? async () => {
                await facilitiesRequest(resource + "/" + row.id, "DELETE");
                done();
              }
            : null
        }
      >
        <Facts items={details(row)} />
        {deleting && <p>Thao tác xóa không thể hoàn tác.</p>}
      </Dialog>
    );
  }
  return (
    <>
      <div className="heading ops-tools">
        <div className="field">
          <Search />
          <input
            aria-label={"Tìm " + name}
            type="search"
            placeholder={"Tìm " + name + "…"}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              setPage(0);
            }}
          />
        </div>
        {filters && (
          <select
            aria-label={"Lọc " + name}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Tất cả</option>
            {Object.entries(filters).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        )}
        <button className="link" onClick={reload}>
          <RefreshCw size={15} />
          Làm mới
        </button>
        {canCreate && (
          <button className="primary" onClick={() => open({ type: "edit" })}>
            <Plus size={17} />
            Thêm {name}
          </button>
        )}
      </div>
      <section className="table">
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                {(canEdit || admin || extra) && <th>Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(index * 10, index * 10 + 10).map((row) => (
                <tr key={row.id}>
                  {cells(row).map((value, i) => (
                    <td key={columns[i]}>
                      {i === 0 ? (
                        <button
                          className="link ops-name"
                          onClick={() => open({ type: "view", id: row.id })}
                        >
                          {value}
                        </button>
                      ) : (
                        value
                      )}
                    </td>
                  ))}
                  {(canEdit || admin || extra) && <td>{actions(row)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && (
          <p className="empty">Không tìm thấy {name} phù hợp.</p>
        )}
        <div className="row pad spread">
          <p>{filtered.length} kết quả</p>
          <div className="row">
            <button disabled={!index} onClick={() => setPage(index - 1)}>
              Trước
            </button>
            <b>
              {index + 1} / {pages}
            </b>
            <button
              disabled={index + 1 === pages}
              onClick={() => setPage(index + 1)}
            >
              Sau
            </button>
          </div>
        </div>
      </section>
      {modal &&
        (modal.id ? (
          <DialogLoader
            load={() => facilitiesRequest(resource + "/" + modal.id)}
            close={close}
          >
            {renderModal}
          </DialogLoader>
        ) : (
          renderModal(null)
        ))}
    </>
  );
}

// Giữ nút đóng khi tải chi tiết thất bại hoặc mạng chậm.
export function DialogLoader({ load, close, children }) {
  const [row, setRow] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    load()
      .then((data) => {
        if (current) setRow(data);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, []);
  if (row) return children(row);
  return (
    <Dialog title="Chi tiết" close={close}>
      {error ? <p role="alert">{error}</p> : <p role="status">Đang tải…</p>}
    </Dialog>
  );
}

export const roomLabel = (r) =>
  r ? r.building_code + " · Phòng " + r.room_number : "—";
export const choices = (rows, label) =>
  rows.map((row) => (
    <option key={row.id} value={row.id}>
      {label(row)}
    </option>
  ));
export const options = (labels) =>
  Object.entries(labels).map(([k, v]) => (
    <option key={k} value={k}>
      {v}
    </option>
  ));
