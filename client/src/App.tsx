import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./stores/app";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ServerSelect from "./pages/ServerSelect";
import Billing from "./pages/Billing";

export default function App() {
  const token = useAuthStore((s) => s.token);

  if (!token) return <Login />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/servers" element={<ServerSelect />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
