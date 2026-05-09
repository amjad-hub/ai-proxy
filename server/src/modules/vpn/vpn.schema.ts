export interface ConnectBody {
  serverId: string;
}

export interface ServerInfo {
  id: string;
  region: string;
  host: string;
  rtt?: number;
}

export interface VpnConfig {
  config: string; // WireGuard config content
}
