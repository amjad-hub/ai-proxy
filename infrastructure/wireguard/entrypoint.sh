#!/bin/bash
set -e

REGION=${REGION:-us-east}
SERVER_PORT=${SERVER_PORT:-51820}
BANDWIDTH_LIMIT=${BANDWIDTH_LIMIT:-10} # Mbps

# Generate server keys if not exists
if [ ! -f /etc/wireguard/server.key ]; then
  wg genkey | tee /etc/wireguard/server.key | wg pubkey > /etc/wireguard/server.pub
fi

SERVER_PRIV=$(cat /etc/wireguard/server.key)
SERVER_PUB=$(cat /etc/wireguard/server.pub)

# Create WireGuard config
cat > /etc/wireguard/wg0.conf <<EOF
[Interface]
PrivateKey = ${SERVER_PRIV}
Address = 10.0.0.1/24
ListenPort = ${SERVER_PORT}
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
PostUp = tc qdisc add dev wg0 root tbf rate ${BANDWIDTH_LIMIT}mbit burst $((BANDWIDTH_LIMIT * 16))kbit latency 50ms
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o eth0 -j MASQUERADE
PostDown = tc qdisc del dev wg0 root 2>/dev/null || true
EOF

# Enable IP forwarding
echo 1 > /proc/sys/net/ipv4/ip_forward
echo 1 > /proc/sys/net/ipv6/conf/all.forwarding

# Start WireGuard
wg-quick up wg0

# Health endpoint for latency probes
cat > /usr/local/bin/ping-server.sh <<'SCRIPT'
#!/bin/bash
while true; do
  echo -e "HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\n\r\npong" | nc -l -p 8080 -q 1 2>/dev/null
done
SCRIPT
chmod +x /usr/local/bin/ping-server.sh

echo "WireGuard server [${REGION}] started on port ${SERVER_PORT} (limit: ${BANDWIDTH_LIMIT} Mbps)"

# Keep container running and start ping server
ping-server.sh &

# Monitor WG connections
while true; do
  wg show
  sleep 60
done
