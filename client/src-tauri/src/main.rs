#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod tun_device;
mod vpn;

use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let state = vpn::VpnState::new();
            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            vpn::vpn_connect,
            vpn::vpn_disconnect,
            vpn::vpn_status,
            vpn::ping_server,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri");
}
