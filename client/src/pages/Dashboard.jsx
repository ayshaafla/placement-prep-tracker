import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
  const [topics, setTopics] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("DSA");
  const navigate = useNavigate();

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

  const addTopic = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await api.post("/topics", { title, category });
    setTitle("");
    load();
  };

  const toggle = async (id) => {
    await api.put("/topics/" + id + "/toggle");
    load();
  };

  const remove = async (id) => {
    await api.delete("/topics/" + id);
    load();
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const doneCount = topics.filter((t) => t.done).length;

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Welcome, {localStorage.getItem("name")}!</h2>
      <button onClick={logout}>Log out</button>
      <p>{doneCount} of {topics.length} topics done</p>
      <form onSubmit={addTopic}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New topic, e.g. Linked Lists" />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
  <option>DSA</option>
  <option>DBMS</option>
  <option>OS</option>
  <option>CN</option>
  <option>HR</option>
</select>
        <button type="submit">Add</button>
      </form>
      <ul>
        {topics.map((t) => (
          <li key={t._id}>
            <input type="checkbox" checked={t.done} onChange={() => toggle(t._id)} />
            <span style={{ textDecoration: t.done ? "line-through" : "none" }}> <span style={{ textDecoration: t.done ? "line-through" : "none" }}> {t.title} ({t.category}) </span> </span>
            <button onClick={() => remove(t._id)}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}