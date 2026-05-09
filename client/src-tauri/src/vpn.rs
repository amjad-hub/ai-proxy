use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use serde::Serialize;
use tauri::State;
use tokio::sync::Mutex;

use crate::tun_device::TunHandle;

#[derive(Serialize, Clone)]
pub struct VpnStatus {
    pub connected: bool,
    pub bytes_in: u64,
    pub bytes_out: u64,
}

pub struct VpnState {
    pub tun: TunHandle,
    pub connected: AtomicBool,
    pub bytes_in: Arc<Mutex<u64>>,
    pub bytes_out: Arc<Mutex<u64>>,
}

impl VpnState {
    pub fn new() -> Self {
        Self {
            tun: TunHandle::new(),
            connected: AtomicBool::new(false),
            bytes_in: Arc::new(Mutex::new(0)),
            bytes_out: Arc::new(Mutex::new(0)),
        }
    }
}

#[tauri::command]
pub async fn vpn_connect(state: State<'_, VpnState>, config: String) -> Result<(), String> {
    if state.connected.load(Ordering::SeqCst) {
        return Err("Already connected".into());
    }

    let (device, name) = TunHandle::create().await?;
    *state.tun.device.lock().await = Some(device);
    *state.tun.name.lock().await = Some(name);
    state.connected.store(true, Ordering::SeqCst);

    println!("VPN connected with config: {}", &config[..64.min(config.len())]);
    Ok(())
}

#[tauri::command]
pub async fn vpn_disconnect(state: State<'_, VpnState>) -> Result<(), String> {
    let mut dev = state.tun.device.lock().await;
    if let Some(d) = dev.take() {
        drop(d);
    }
    state.connected.store(false, Ordering::SeqCst);
    Ok(())
}

#[tauri::command]
pub async fn vpn_status(state: State<'_, VpnState>) -> Result<VpnStatus, String> {
    Ok(VpnStatus {
        connected: state.connected.load(Ordering::SeqCst),
        bytes_in: *state.bytes_in.lock().await,
        bytes_out: *state.bytes_out.lock().await,
    })
}

#[tauri::command]
pub async fn ping_server(state: State<'_, VpnState>, host: String) -> Result<f64, String> {
    let start = std::time::Instant::now();
    let output = std::process::Command::new("ping")
        .arg("-n")
        .arg("1")
        .arg(&host)
        .output()
        .map_err(|e| format!("Ping failed: {}", e))?;

    if output.status.success() {
        Ok(start.elapsed().as_secs_f64() * 1000.0)
    } else {
        Err("Ping timeout".into())
    }
}
