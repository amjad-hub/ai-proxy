// Tauri IPC calls — only available inside Tauri shell
import { invoke } from "@tauri-apps/api/core";

export const vpnNative = {
  connect: async (config: string) => invoke<void>("vpn_connect", { config }),
  disconnect: async () => invoke<void>("vpn_disconnect"),
  status: async () => invoke<{ connected: boolean; bytesIn: number; bytesOut: number }>("vpn_status"),
  ping: async (host: string) => invoke<number>("ping_server", { host }),
};
