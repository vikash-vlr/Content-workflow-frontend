import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "AUTHOR" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const u = await register(form);
      nav(u.role === "EDITOR" ? "/editor" : "/author");
    } catch (err) { setError(err.message); }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Create an account</h2>
      {error && <p className="error">{error}</p>}
      <label>Name<input required value={form.name} onChange={set("name")} /></label>
      <label>Email<input type="email" required value={form.email} onChange={set("email")} /></label>
      <label>Password<input type="password" minLength={6} required value={form.password} onChange={set("password")} /></label>
      <label>Role
        <select value={form.role} onChange={set("role")}>
          <option value="AUTHOR">Author</option>
          <option value="EDITOR">Editor</option>
        </select>
      </label>
      <button type="submit">Register</button>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
