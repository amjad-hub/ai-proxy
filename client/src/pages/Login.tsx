import { FormEvent, useState } from "react";
import { api } from "../services/api";
import { useAuthStore } from "../stores/app";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const fn = isRegister ? api.auth.register : api.auth.login;
      const res = await fn(email, password);
      localStorage.setItem("token", res.token);
      setToken(res.token);
      setUser(res.user);
    } catch (err) {
      alert("Error: " + (err as Error).message);
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", width: 320 }}>
        <h1 style={{ color: "#38bdf8" }}>ProxyVPN</h1>
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        <button type="submit" style={{ background: "#38bdf8", color: "#0f172a", fontWeight: 600 }}>
          {isRegister ? "Register" : "Login"}
        </button>
        <button type="button" onClick={() => setIsRegister(!isRegister)} style={{ background: "transparent", color: "#94a3b8" }}>
          {isRegister ? "Already have an account? Login" : "No account? Register"}
        </button>
      </form>
    </div>
  );
}
