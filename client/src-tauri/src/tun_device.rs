use std::sync::Arc;
use tokio::sync::Mutex;
use tun::{AsyncDevice, Device};

pub struct TunHandle {
    pub device: Arc<Mutex<Option<AsyncDevice>>>,
    pub name: Arc<Mutex<Option<String>>>,
}

impl TunHandle {
    pub fn new() -> Self {
        Self {
            device: Arc::new(Mutex::new(None)),
            name: Arc::new(Mutex::new(None)),
        }
    }

    pub async fn create() -> Result<(AsyncDevice, String), String> {
        let mut config = tun::Configuration::default();
        config
            .name("proxyvpn")
            .tun(true)
            .mtu(1400)
            .up();

        #[cfg(target_os = "linux")]
        config.platform(|p| {
            p.packet_information(true);
        });

        let device = Device::new(&config).map_err(|e| format!("TUN create: {}", e))?;
        let name = device.name().to_string();
        let async_dev = AsyncDevice::new(device).map_err(|e| format!("TUN async: {}", e))?;

        Ok((async_dev, name))
    }
}
