import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const DEFAULT_SUBJECTS = [
  { name: "DSA", color: "#6366f1", icon: "🧠" },
  { name: "OOPs", color: "#ec4899", icon: "🧩" },
  { name: "DBMS", color: "#10b981", icon: "🗄️" },
  { name: "OS", color: "#f59e0b", icon: "⚙️" },
  { name: "CN", color: "#06b6d4", icon: "🌐" },
  { name: "HR", color: "#ef4444", icon: "🤝" },
];

export default function Dashboard() {
  const [topics, setTopics] = useState([]);
  const [title, setTitle] = useState("");
  const [entryTitle, setEntryTitle] = useState("");
  const [subject, setSubject] = useState("Home");
  const [selectedId, setSelectedId] = useState(null);
  const [entryId, setEntryId] = useState(null);
  const [tab, setTab] = useState("notes");
  const [notes, setNotes] = useState("");
  const [code, setCode] = useState("");
  const [material, setMaterial] = useState("");
  const [sticky, setSticky] = useState("");
  const [saved, setSaved] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const userName = localStorage.getItem("name") || "Profile";
  const navigate = useNavigate();
  const [customSubjects, setCustomSubjects] = useState(() => JSON.parse(localStorage.getItem("customSubjects") || "[]"));
  const [newSubject, setNewSubject] = useState("");
  const palette = ["#8b5cf6", "#14b8a6", "#f43f5e", "#84cc16", "#0ea5e9", "#d946ef"];
  const extraNames = [...new Set([...customSubjects, ...topics.map((t) => t.category)])].filter((n) => n && !DEFAULT_SUBJECTS.some((s) => s.name === n));
  const [hidden, setHidden] = useState(() => JSON.parse(localStorage.getItem("hiddenSubjects") || "[]"));
  const SUBJECTS = [...DEFAULT_SUBJECTS, ...extraNames.map((n, i) => ({ name: n, color: palette[i % palette.length], icon: "📚" }))].filter((s) => !hidden.includes(s.name));

  const deleteSubject = async (name) => {
    if (!window.confirm("Delete the whole " + name + " workspace with all its topics and entries?")) return;
    for (const t of topics.filter((x) => x.category === name)) await api.delete("/topics/" + t._id);
    const c = customSubjects.filter((n) => n !== name);
    setCustomSubjects(c);
    localStorage.setItem("customSubjects", JSON.stringify(c));
    if (DEFAULT_SUBJECTS.some((s) => s.name === name)) {
      const h = [...hidden, name];
      setHidden(h);
      localStorage.setItem("hiddenSubjects", JSON.stringify(h));
    }
    goSubject("Home");
    load();
  };

  const addSubject = (e) => {
    e.preventDefault();
    const n = newSubject.trim();
    if (!n || SUBJECTS.some((s) => s.name.toLowerCase() === n.toLowerCase())) return;
    const list = [...customSubjects, n];
    setCustomSubjects(list);
    localStorage.setItem("customSubjects", JSON.stringify(list));
    setNewSubject("");
    goSubject(n);
  };

  const load = async () => {
    try {
      const res = await api.get("/topics");
      setTopics(res.data);
    } catch (err) {
      navigate("/login");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const isHome = subject === "Home";
  const current = SUBJECTS.find((s) => s.name === subject) || { name: "Home", color: "#6366f1", icon: "🏠" };
  const inSubject = topics.filter((t) => t.category === subject);
  const selected = topics.find((t) => t._id === selectedId);
  const entries = selected && selected.entries ? selected.entries : [];
  const entry = entries.find((e) => e._id === entryId);
  const doneCount = inSubject.filter((t) => t.done).length;
  const percent = inSubject.length ? Math.round((doneCount / inSubject.length) * 100) : 0;

  const isDue = (t) => {
    if (!t.done) return false;
    const last = new Date(t.lastRevised || t.doneAt);
    return (Date.now() - last) / 86400000 >= 3;
  };

  const totalDone = topics.filter((t) => t.done).length;
  const dueTopics = topics.filter(isDue);
  const totalRevisions = topics.reduce((sum, t) => sum + (t.revisions || 0), 0);
  const revisedText = (t) => {
    if (!t.lastRevised) return "never revised";
    const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t.lastRevised).setHours(0, 0, 0, 0)) / 86400000);
    if (d <= 0) return "revised today";
    if (d === 1) return "revised yesterday";
    return "revised " + d + " days ago";
  };
  const revisedToday = topics.some((t) => revisedText(t) === "revised today");

  const openTopic = (t) => {
    setSelectedId(t._id);
    setEntryId(null);
    setSaved("");
  };

  const openEntry = (e) => {
    setEntryId(e._id);
    setNotes(e.notes || "");
    setCode(e.code || "");
    setMaterial(e.material || "");
    setSticky(e.sticky || "");
    setTab("notes");
    setSaved("");
  };

  const goSubject = (name) => {
    setSubject(name);
    setSelectedId(null);
    setEntryId(null);
  };

  const addTopic = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.post("/topics", { title, category: subject });
    setTitle("");
    load();
  };

  const toggle = async (id) => {
    await api.put("/topics/" + id + "/toggle");
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this topic and everything inside it?")) return;
    await api.delete("/topics/" + id);
    if (id === selectedId) {
      setSelectedId(null);
      setEntryId(null);
    }
    load();
  };

  const revise = async (id) => {
    await api.put("/topics/" + id + "/revise");
    load();
  };

  const addEntry = async (e) => {
    e.preventDefault();
    if (!entryTitle.trim()) return;
    const res = await api.post("/topics/" + selectedId + "/entries", { title: entryTitle });
    setEntryTitle("");
    const list = res.data.entries;
    openEntry(list[list.length - 1]);
    load();
  };

const saveEntry = async () => {
    await api.put("/topics/" + selectedId + "/entries/" + entryId, { notes, code, material, sticky });
    setSaved("Saved");
    load();
    setTimeout(() => {
      setSaved("");
      setEntryId(null);
    }, 900);
  };

  const removeEntry = async (id) => {
    if (!window.confirm("Delete this entry with its notes, code and material?")) return;
    await api.delete("/topics/" + selectedId + "/entries/" + id);
    if (id === entryId) setEntryId(null);
    load();
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };const card = { background: "white", borderRadius: 18, padding: 22, boxShadow: "0 6px 20px rgba(79,70,229,0.10)" };
  const area = { width: "100%", boxSizing: "border-box", padding: 14, borderRadius: 12, border: "2px solid #e5e7eb", fontSize: 15, outline: "none", resize: "vertical", lineHeight: 1.5 };
  const btn = { border: "none", color: "white", padding: "9px 16px", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14 };
  const iconBtn = { border: "none", width: 34, height: 34, borderRadius: 10, cursor: "pointer", fontSize: 15, color: "white" };

  const stats = [
    { label: "Total topics", value: topics.length, color: "#6366f1", icon: "📘" },
    { label: "Topics done", value: totalDone, color: "#10b981", icon: "✅" },
    { label: "Due for revision", value: dueTopics.length, color: "#f97316", icon: "⏰" },
    { label: "Revisions done", value: totalRevisions, color: "#8b5cf6", icon: "🔁" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Poppins, Segoe UI, sans-serif", fontSize: 16, background: "linear-gradient(135deg, #eef2ff, #fdf2f8)", textAlign: "left" }}>
      <style>{"button, input, textarea { font-family: inherit; } button { transition: 0.15s; } button:hover { filter: brightness(1.12); transform: translateY(-1px); }"}</style>

      <div style={{ width: 250, background: "linear-gradient(180deg, #312e81, #1e1b4b)", color: "white", padding: 20, flexShrink: 0, display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", boxSizing: "border-box", overflowY: "auto" }}>
        <h2 style={{ margin: "0 0 20px", color: "white", textAlign: "left" }}>📚 Prep Tracker</h2>
        <div
          onClick={() => goSubject("Home")}
          style={{ padding: "12px 14px", borderRadius: 12, cursor: "pointer", marginBottom: 8, background: isHome ? "#6366f1" : "rgba(255,255,255,0.08)", fontWeight: 600 }}
        >
          🏠 Home
        </div>
        {SUBJECTS.map((s) => {
          const all = topics.filter((t) => t.category === s.name);
          const done = all.filter((t) => t.done).length;
          return (
            <div
              key={s.name}
              onClick={() => goSubject(s.name)}
              style={{ padding: "12px 14px", borderRadius: 12, cursor: "pointer", marginBottom: 8, background: s.name === subject ? s.color : "rgba(255,255,255,0.08)", fontWeight: 600 }}
            >
              {s.icon} {s.name}
              <span style={{ float: "right", fontSize: 13, opacity: 0.9 }}>{done}/{all.length}</span>
            </div>
          );
        })}
        <div style={{ marginTop: "auto", position: "relative", paddingTop: 16 }}>
          {menuOpen && (
            <div style={{ position: "absolute", bottom: 74, left: 0, right: 0, background: "white", color: "#111827", borderRadius: 14, padding: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
              <div style={{ padding: "6px 8px 10px", fontSize: 13, color: "#6b7280" }}>Signed in as<br /><b style={{ color: "#111827", fontSize: 16 }}>{userName}</b></div>
              <button onClick={logout} style={{ ...btn, background: "#ef4444", width: "100%" }}>Log out</button>
            </div>
          )}
          <div onClick={() => setMenuOpen(!menuOpen)} style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, borderRadius: 14, background: "rgba(255,255,255,0.12)", cursor: "pointer" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #f472b6, #818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 }}>{userName[0].toUpperCase()}</div>
            <div style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{userName}</div>
            <span>⌃</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, padding: 30, minWidth: 0 }}>
        {isHome && (
          <div>
            <h1 style={{ margin: 0, color: "#312e81", textAlign: "left" }}>🏠 Your placement prep</h1>
            <p style={{ color: "#6b7280" }}>Hi {localStorage.getItem("name")}, here is where you stand 🚀</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 24 }}>
              {stats.map((s) => (
                <div key={s.label} style={{ ...card, borderTop: "6px solid " + s.color }}>
                  <div style={{ fontSize: 26 }}>{s.icon}</div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ color: "#6b7280" }}>{s.label}</div>
                </div>
              ))}
            </div><h3 style={{ textAlign: "left" }}>Subjects</h3>
            <form onSubmit={addSubject} style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <input value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="Create a new subject, e.g. ADA" style={{ flex: 1, padding: 12, borderRadius: 10, border: "2px solid #e5e7eb", fontSize: 15, outline: "none" }} />
              <button type="submit" style={{ ...btn, background: "#6366f1" }}>＋ Create subject</button>
            </form>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
              {SUBJECTS.map((s) => {
                const all = topics.filter((t) => t.category === s.name);
                const done = all.filter((t) => t.done).length;
                const p = all.length ? Math.round((done / all.length) * 100) : 0;
                return (
                  <div key={s.name} onClick={() => goSubject(s.name)} style={{ ...card, cursor: "pointer", borderLeft: "6px solid " + s.color }}>
                    <b>{s.icon} {s.name}</b>
                    <div style={{ color: "#6b7280", margin: "6px 0" }}>{done} of {all.length} topics done</div>
                    <div style={{ background: "#e5e7eb", borderRadius: 10, height: 10 }}>
                      <div style={{ width: p + "%", background: s.color, height: 10, borderRadius: 10 }} />
                    </div>
                  </div>
                );
              })}
            </div>
<h3 style={{ textAlign: "left" }}>🔁 Revision log</h3>
            <div style={{ ...card, marginBottom: 24 }}>
              <p style={{ margin: "0 0 10px", fontWeight: 700, color: revisedToday ? "#15803d" : "#b45309" }}>
                {revisedToday ? "✅ You revised something today" : "😴 Today you didn't revise anything"}
              </p>
              {topics.length === 0 && <p style={{ margin: 0 }}>No topics yet.</p>}
              {topics.map((t) => (
                <div key={t._id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #eee" }}>
                  <span style={{ fontWeight: 600 }}>{t.title} <span style={{ color: "#6b7280", fontWeight: 400 }}>({t.category})</span></span>
                  <span style={{ color: "#6b7280" }}>{revisedText(t)}</span>
                </div>
              ))}
            </div>
            <h3 style={{ textAlign: "left" }}>⏰ Due for revision</h3>
            <div style={card}>
              {dueTopics.length === 0 && <p style={{ margin: 0 }}>Nothing due. Tick topics as done and they will show up here when it is time to revise 🎯</p>}
              {dueTopics.map((t) => (
                <div key={t._id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid #eee" }}>
                  <span style={{ flex: 1, fontWeight: 600 }}>{t.title} <span style={{ color: "#6b7280", fontWeight: 400 }}>({t.category})</span></span>
                  <button onClick={() => { setSubject(t.category); openTopic(t); }} style={{ ...btn, background: "#6366f1" }}>Open</button>
                  <button onClick={() => revise(t._id)} style={{ ...btn, background: "#8b5cf6" }}>Mark revised</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isHome && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h1 style={{ margin: 0, color: current.color, textAlign: "left" }}>{current.icon} {subject}</h1>
              <button onClick={() => deleteSubject(subject)} style={{ ...btn, background: "#ef4444" }}>🗑️ Delete workspace</button>
            </div>
            <div style={{ ...card, margin: "16px 0", borderTop: "6px solid " + current.color }}>
              <b>Progress: {doneCount} of {inSubject.length} topics done ({percent}%)</b>
              <div style={{ background: "#e5e7eb", borderRadius: 10, height: 12, marginTop: 10 }}>
                <div style={{ width: percent + "%", background: current.color, height: 12, borderRadius: 10, transition: "0.3s" }} />
              </div>
            </div><div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 320px", maxWidth: 400 }}>
                <form onSubmit={addTopic} style={{ ...card, display: "flex", gap: 10, marginBottom: 16 }}>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={"Add a " + subject + " topic"} style={{ ...area, flex: 1, resize: "none", padding: 10 }} />
                  <button type="submit" style={{ ...btn, background: current.color }}>＋ Add</button>
                </form>
                <div style={card}>
                  {inSubject.length === 0 && <p style={{ margin: 0 }}>No topics yet. Add your first one above 👆</p>}
                  {inSubject.map((t) => (
                    <div key={t._id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px", borderRadius: 12, marginBottom: 8, background: t._id === selectedId ? current.color + "22" : "#f9fafb", border: "2px solid " + (t._id === selectedId ? current.color : "transparent") }}>
                      <input type="checkbox" checked={t.done} onChange={() => toggle(t._id)} style={{ width: 18, height: 18 }} />
                      <span onClick={() => openTopic(t)} style={{ flex: 1, cursor: "pointer", fontWeight: 600, textDecoration: t.done ? "line-through" : "none", color: t.done ? "#9ca3af" : "#111827" }}>
                        {t.title}
                        {isDue(t) && <span style={{ background: "#f97316", color: "white", padding: "2px 8px", borderRadius: 12, fontSize: 11, marginLeft: 8 }}>Due</span>}
                        <div style={{ fontSize: 12, fontWeight: 400, color: "#6b7280" }}>{revisedText(t)}</div>
                      </span>
                      <button onClick={() => revise(t._id)} title="Mark as revised" style={{ ...iconBtn, background: "#8b5cf6", width: 52 }}>🔁 {t.revisions || 0}</button>
                      <button onClick={() => remove(t._id)} title="Delete topic" style={{ ...iconBtn, background: "#ef4444" }}>🗑️</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ flex: "2 1 400px", minWidth: 0 }}>
                {!selected && (
                  <div style={{ ...card, textAlign: "center", padding: 40, borderTop: "6px solid " + current.color }}>
                    <div style={{ fontSize: 56 }}>{current.icon}</div>
                    <h2 style={{ margin: "10px 0", textAlign: "center", color: current.color }}>Pick a topic to start studying</h2>
                    <p style={{ color: "#6b7280" }}>Open a topic, add an entry for each problem or concept, and each entry gets its own workspace.</p>
                  </div>
                )}{selected && (
                  <div>
                    <div style={{ ...card, marginBottom: 16, borderTop: "6px solid " + current.color }}>
                      <h2 style={{ marginTop: 0, textAlign: "left" }}>{selected.title}</h2>
                      <form onSubmit={addEntry} style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                        <input value={entryTitle} onChange={(e) => setEntryTitle(e.target.value)} placeholder="Add an entry, e.g. Largest sum" style={{ ...area, flex: 1, resize: "none", padding: 10 }} />
                        <button type="submit" style={{ ...btn, background: current.color }}>＋ Add entry</button>
                      </form>
                      {entries.length === 0 && <p style={{ margin: 0, color: "#6b7280" }}>No entries yet. Add one above, like "Largest sum" 👆</p>}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
                        {entries.map((e) => (
                          <div
                            key={e._id}
                            onClick={() => openEntry(e)}
                            style={{ position: "relative", cursor: "pointer", padding: "14px 12px", borderRadius: 12, background: e._id === entryId ? current.color : current.color + "18", color: e._id === entryId ? "white" : "#111827", fontWeight: 600 }}
                          >
                            📄 {e.title}
                            <span
  onClick={(ev) => { ev.stopPropagation(); removeEntry(e._id); }}
  title="Delete entry"
  style={{ position: "absolute", top: -8, right: -8, width: 24, height: 24, borderRadius: "50%", background: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }}
>🗑️</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {entry && (
                      <div style={{ ...card, borderTop: "6px solid " + current.color }}>
                        <h3 style={{ marginTop: 0, textAlign: "left" }}>📄 {entry.title}</h3>
                        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                          {[["notes", "📝 Notes"], ["code", "💻 Code"], ["material", "📚 Study material"]].map(([key, text]) => (
                            <button key={key} onClick={() => setTab(key)} style={{ ...btn, borderRadius: 20, background: tab === key ? current.color : "#e5e7eb", color: tab === key ? "white" : "#374151" }}>{text}</button>
                          ))}
                        </div>

                        {tab === "notes" && (
                          <textarea rows={12} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Write what you learned..." style={area} />
                        )}
                        {tab === "code" && (
                          <textarea rows={12} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste your code here..." style={{ ...area, fontFamily: "monospace", background: "#0f172a", color: "#e2e8f0" }} />
                        )}
                        {tab === "material" && (
                          <div>
                            <input type="file" accept=".txt,.md" style={{ display: "block", marginBottom: 10 }} onChange={(e) => {
                              const f = e.target.files[0];
                              if (!f) return;
                              const r = new FileReader();
                              r.onload = () => setMaterial((material ? material + "\n\n" : "") + r.result);
                              r.readAsText(f);
                            }} />
                            <textarea rows={10} value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Paste text from Wikipedia or any source here, or upload a .txt file above..." style={area} />
                          </div>
                          
                        )}<div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                          <div style={{ flexBasis: "100%", background: "#fef08a", padding: 12, borderRadius: 12, boxShadow: "0 4px 10px rgba(0,0,0,0.12)" }}>
                            
  <b>📌 Sticky note</b>
  <textarea value={sticky} onChange={(e) => setSticky(e.target.value)} placeholder="Something important to remember..." rows={3} style={{ width: "100%", boxSizing: "border-box", marginTop: 6, background: "transparent", border: "none", outline: "none", resize: "vertical", fontSize: 15 }} />
</div>
                          <button onClick={saveEntry} style={{ ...btn, background: current.color }}>💾 Save</button>
                          <button onMouseDown={(e) => e.preventDefault()} onClick={() => document.execCommand("undo")} style={{ ...btn, background: "#64748b" }}>↩ Undo</button>
<button onMouseDown={(e) => e.preventDefault()} onClick={() => document.execCommand("redo")} style={{ ...btn, background: "#64748b" }}>↪ Redo</button>
                          {saved && (
  <span style={{ background: "#dcfce7", color: "#15803d", padding: "6px 14px", borderRadius: 999, fontWeight: 700, fontSize: 14, boxShadow: "0 2px 8px rgba(21,128,61,0.2)" }}>
    ✓ Saved
  </span>
)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}