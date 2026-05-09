const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api/v1";

async function request<T>(
  path: string,
  opts: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: any }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (email: string, password: string) =>
      request<{ token: string; user: any }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
  },
  servers: {
    list: () => request<{ id: string; region: string; host: string; rtt?: number }[]>("/servers"),
    latency: () => request<{ id: string; region: string; rtt: number }[]>("/servers/latency"),
  },
  vpn: {
    connect: (serverId: string) =>
      request<{ config: string }>("/vpn/connect", {
        method: "POST",
        body: JSON.stringify({ serverId }),
      }),
    disconnect: () => request<void>("/vpn/disconnect", { method: "POST" }),
    status: () => request<any>("/vpn/status"),
  },
  payments: {
    createIntent: (plan: "free" | "paid", currency: "usd" | "rub") =>
      request<{ url: string }>("/payments/create-intent", {
        method: "POST",
        body: JSON.stringify({ plan, currency }),
      }),
  },
};
