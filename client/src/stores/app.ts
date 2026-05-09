import { create } from "zustand";

interface VpnStatus {
  connected: boolean;
  server: string | null;
  region: string | null;
  mode: "auto" | "manual";
  bandwidth: { used: number; limit: number }; // Mbps
}

interface User {
  id: string;
  email: string;
  plan: "free" | "paid";
}

interface AppState {
  token: string | null;
  user: User | null;
  vpn: VpnStatus;
  setToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  setVpn: (vpn: Partial<VpnStatus>) => void;
}

export const useAuthStore = create<AppState>((set) => ({
  token: null,
  user: null,
  vpn: {
    connected: false,
    server: null,
    region: null,
    mode: "auto",
    bandwidth: { used: 0, limit: 1 },
  },
  setToken: (token) => set({ token }),
  setUser: (user) => set({ user }),
  setVpn: (vpn) => set((s) => ({ vpn: { ...s.vpn, ...vpn } })),
}));
