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

  return (
    <div style={{ maxWidth: 320, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h2>{isSignup ? "Sign up" : "Log in"}</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        {isSignup && <input name="name" placeholder="Name" onChange={handleChange} />}
        <input name="email" placeholder="Email" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} />
        <button type="submit">{isSignup ? "Create account" : "Log in"}</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p style={{ cursor: "pointer", color: "blue" }} onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "Already have an account? Log in" : "New here? Sign up"}
      </p>
    </div>
  );
}