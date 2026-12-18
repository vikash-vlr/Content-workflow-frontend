import { useEffect, useState } from "react";
import { api } from "../api";
import StatusBadge from "../components/StatusBadge";

const empty = { title: "", body: "" };

export default function AuthorDashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () => api("/content/mine").then(setItems).catch((e) => setMsg({ type: "error", text: e.message }));
  useEffect(() => { load(); }, []);

  const run = async (fn, okText) => {
    setMsg({ type: "", text: "" });
    try { await fn(); setMsg({ type: "ok", text: okText }); }
    catch (e) { setMsg({ type: "error", text: e.message }); }
    load(); // always re-read real state from the database
  };

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      if (editingId) await api(`/content/${editingId}`, { method: "PUT", body: form });
      else await api("/content", { method: "POST", body: form });
      setForm(empty); setEditingId(null);
    }, editingId ? "Changes saved" : "Draft created");
  };

  const startEdit = (c) => { setEditingId(c._id); setForm({ title: c.title, body: c.body }); };
  const cancel = () => { setEditingId(null); setForm(empty); };

  return (
    <>
      <form className="card" onSubmit={save}>
        <h2>{editingId ? "Edit draft" : "New content"}</h2>
        <label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>Body<textarea required rows={6} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
        <div className="row">
          <button type="submit">{editingId ? "Save changes" : "Save draft"}</button>
          {editingId && <button type="button" className="secondary" onClick={cancel}>Cancel</button>}
        </div>
      </form>

      {msg.text && <p className={msg.type === "error" ? "error" : "ok"}>{msg.text}</p>}

      <h2>My content</h2>
      {items.length === 0 && <p className="muted">Nothing yet. Write a draft above to get started.</p>}
      {items.map((c) => (
        <article className="card" key={c._id}>
          <div className="row between">
            <h3>{c.title}</h3>
            <StatusBadge status={c.status} />
          </div>
          <p className="body">{c.body}</p>
          {c.status === "REJECTED" && c.rejectionReason && <p className="error">Rejected: {c.rejectionReason}</p>}
          {c.status === "PUBLISHED" && <p className="muted">Published and locked. It can no longer be edited.</p>}
          {c.status === "SUBMITTED" && <p className="muted">Waiting for editor review.</p>}
          <div className="row">
            {(c.status === "DRAFT" || c.status === "REJECTED") && (
              <>
                <button className="secondary" onClick={() => startEdit(c)}>Edit</button>
                {c.status === "DRAFT" && (
                  <button onClick={() => run(() => api(`/content/${c._id}/submit`, { method: "POST" }), "Submitted for review")}>Submit for review</button>
                )}
                <button className="danger" onClick={() => run(() => api(`/content/${c._id}`, { method: "DELETE" }), "Deleted")}>Delete</button>
              </>
            )}
            {/* Edit stays visible on published/submitted items so the backend rule can be demonstrated */}
            {(c.status === "PUBLISHED" || c.status === "SUBMITTED") && (
              <button className="secondary" onClick={() => run(() => api(`/content/${c._id}`, { method: "PUT", body: { title: c.title + " (edited)", body: c.body } }), "Edited")}>
                Try to edit
              </button>
            )}
          </div>
        </article>
      ))}
    </>
  );
}
