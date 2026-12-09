import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isSignup) {
        await api.post("/auth/signup", form);
      }
      const res = await api.post("/auth/login", { email: form.email, password: form.password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("name", res.data.name);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const input = { padding: "14px 16px", borderRadius: 12, border: "2px solid #e5e7eb", fontSize: 16, outline: "none", fontFamily: "inherit", width: "100%", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Poppins, Segoe UI, sans-serif", background: "linear-gradient(135deg, #312e81, #6366f1 50%, #ec4899)", padding: 20, boxSizing: "border-box" }}>
      <div style={{ width: "100%", maxWidth: 400, background: "white", borderRadius: 24, padding: 36, boxShadow: "0 20px 50px rgba(0,0,0,0.3)", boxSizing: "border-box" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 48 }}>📚</div>
          <h1 style={{ margin: "8px 0 4px", color: "#312e81", fontSize: 28 }}>Prep Tracker</h1>
          <p style={{ margin: 0, color: "#6b7280", fontSize: 15 }}>{isSignup ? "Create your account and start preparing" : "Welcome back, keep the streak going 🔥"}</p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          {isSignup && <input name="name" placeholder="Your name" onChange={handleChange} style={input} />}
          <input name="email" placeholder="Email" onChange={handleChange} style={input} />
          <input name="password" type="password" placeholder="Password" onChange={handleChange} style={input} />
          <button type="submit" style={{ padding: 14, borderRadius: 12, border: "none", color: "white", fontSize: 16, fontWeight: 700, cursor: "pointer", background: "linear-gradient(90deg, #6366f1, #ec4899)", fontFamily: "inherit" }}>
            {isSignup ? "Create account" : "Log in"}
          </button>
        </form>
        {error && <p style={{ color: "#dc2626", background: "#fee2e2", padding: "10px 14px", borderRadius: 10, fontSize: 14 }}>{error}</p>}
        <p style={{ cursor: "pointer", color: "#6366f1", textAlign: "center", fontWeight: 600, marginBottom: 0 }} onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? "Already have an account? Log in" : "New here? Sign up"}
        </p>
      </div>
    </div>
  );
}