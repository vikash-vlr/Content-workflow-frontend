import { useEffect, useState } from "react";
import { api } from "../api";
import StatusBadge from "../components/StatusBadge";

const FILTERS = ["SUBMITTED", "PUBLISHED", "REJECTED", "ALL"];

export default function EditorDashboard() {
  const [filter, setFilter] = useState("SUBMITTED");
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () => api(`/content?status=${filter}`).then(setItems).catch((e) => setMsg({ type: "error", text: e.message }));
  useEffect(() => { load(); }, [filter]);

  const act = async (id, action, okText) => {
    setMsg({ type: "", text: "" });
    let body;
    if (action === "reject") {
      const reason = window.prompt("Reason for rejection (optional):") ?? "";
      body = { reason };
    }
    try { await api(`/content/${id}/${action}`, { method: "POST", body }); setMsg({ type: "ok", text: okText }); }
    catch (e) { setMsg({ type: "error", text: e.message }); }
    load();
  };

  return (
    <>
      <h2>Review queue</h2>
      <div className="row tabs">
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? "" : "secondary"} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      {msg.text && <p className={msg.type === "error" ? "error" : "ok"}>{msg.text}</p>}
      {items.length === 0 && <p className="muted">No content in this view.</p>}
      {items.map((c) => (
        <article className="card" key={c._id}>
          <div className="row between">
            <h3>{c.title}</h3>
            <StatusBadge status={c.status} />
          </div>
          <p className="muted">By {c.author?.name} ({c.author?.email})</p>
          <p className="body">{c.body}</p>
          {c.status === "REJECTED" && c.rejectionReason && <p className="error">Reason: {c.rejectionReason}</p>}
          {c.status === "SUBMITTED" && (
            <div className="row">
              <button onClick={() => act(c._id, "publish", "Published")}>Publish</button>
              <button className="danger" onClick={() => act(c._id, "reject", "Rejected")}>Reject</button>
            </div>
          )}
          {c.status === "PUBLISHED" && (
            <div className="row">
              <button className="secondary" onClick={() => act(c._id, "reject", "Rejected")}>Try to reject (should fail)</button>
            </div>
          )}
        </article>
      ))}
    </>
  );
}
