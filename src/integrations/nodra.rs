// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

use std::{collections::BTreeMap, fs, sync::Arc, time::Duration};

use anyhow::{bail, Context};
use rumqttc::{AsyncClient, Event, MqttOptions, Packet, QoS, Transport};
use tokio::time::{interval, sleep, MissedTickBehavior};
use tokio_util::sync::CancellationToken;
use tracing::{info, warn};

use crate::config::NodraTlsConfig;
use crate::state::AppState;

pub async fn publisher_loop(
    state: Arc<AppState>,
    shutdown: CancellationToken,
) -> anyhow::Result<()> {
    // Captured once at connection setup: broker/port/credentials/client_id and the
    // telemetry ticker interval below are structural to this MQTT connection and its
    // loop for its lifetime. A config reload (SIGHUP) won't reconnect or re-time
    // this loop - restart to pick up changes to `nodra.*`/`device.telemetry_interval_seconds`.
    let cfg = state.config.load().nodra.clone();
    let initial = state.inventory_snapshot().await;
    let prefix = format!(
        "{}/{}",
        cfg.topic_prefix.trim_end_matches('/'),
        initial.device.serial
    );

    let mut options = MqttOptions::new(&cfg.client_id, &cfg.broker, cfg.port);
    options.set_keep_alive(Duration::from_secs(30));
    if let (Some(username), Some(password)) = (&cfg.username, &cfg.password) {
        options.set_credentials(username.clone(), password.clone());
    }
    if let Some(transport) = mqtt_transport(&cfg.tls)? {
        options.set_transport(transport);
    }

    let (client, mut eventloop) = AsyncClient::new(options, 64);
    let mut ticker = interval(Duration::from_secs(
        state.config.load().device.telemetry_interval_seconds.max(1),
    ));
    ticker.set_missed_tick_behavior(MissedTickBehavior::Skip);
    let mut published_samples: BTreeMap<String, u64> = BTreeMap::new();
    let mut event_rx = state.subscribe_events();
    let mut can_rx = state.subscribe_can_frames();

    loop {
        tokio::select! {
            _ = shutdown.cancelled() => {
                info!("Nodra publisher loop shutting down");
                break;
            }
            event = eventloop.poll() => {
                match event {
                    Ok(Event::Incoming(Packet::ConnAck(_))) => state.set_nodra_connected(true),
                    Ok(Event::Incoming(_)) | Ok(Event::Outgoing(_)) => {},
                    Err(error) => {
                        state.set_nodra_connected(false);
                        warn!(?error, "Nodra MQTT connection error");
                        sleep(Duration::from_secs(2)).await;
                    }
                }
            }
            event = event_rx.recv() => {
                if let Ok(event) = event {
                    let topic = format!("{prefix}/events/{}", topic_segment(&event.kind));
                    let payload = serde_json::to_vec(&event)?;
                    publish(&client, topic, false, payload, &state).await;
                }
            }
            frame = can_rx.recv(), if state.config.load().industrial.can_capture.publish_to_nodra => {
                if let Ok(frame) = frame {
                    let topic = format!(
                        "{prefix}/industrial/can/{}/frames",
                        topic_segment(&frame.interface)
                    );
                    publish(&client, topic, false, serde_json::to_vec(&frame)?, &state).await;
                }
            }
            _ = ticker.tick() => {
                let inventory = state.inventory_snapshot().await;
                let inventory_payload = serde_json::to_vec(&inventory)?;
                publish(
                    &client,
                    format!("{prefix}/inventory"),
                    cfg.retain_inventory,
                    inventory_payload.clone(),
                    &state,
                ).await;
                publish(
                    &client,
                    format!("{prefix}/telemetry"),
                    false,
                    inventory_payload,
                    &state,
                ).await;

                let health = serde_json::to_vec(&serde_json::json!({
                    "status": "online",
                    "agent_version": env!("CARGO_PKG_VERSION"),
                    "inventory_generation": state.status().inventory_generation,
                }))?;
                publish(&client, format!("{prefix}/status"), true, health, &state).await;

                if state.config.load().industrial.publish_to_nodra {
                    let industrial = serde_json::to_vec(&inventory.industrial)?;
                    publish(
                        &client,
                        format!("{prefix}/industrial/status"),
                        true,
                        industrial,
                        &state,
                    ).await;
                    for can in &inventory.industrial.can {
                        publish(
                            &client,
                            format!("{prefix}/industrial/can/{}/status", topic_segment(&can.name)),
                            true,
                            serde_json::to_vec(can)?,
                            &state,
                        ).await;
                    }
                    for port in &inventory.industrial.serial {
                        publish(
                            &client,
                            format!("{prefix}/industrial/serial/{}/status", topic_segment(&port.name)),
                            true,
                            serde_json::to_vec(port)?,
                            &state,
                        ).await;
                    }
                }

                // Health/presence only, per-camera, never frame bytes - this is a
                // deliberate boundary, not an oversight: raw video must never reach
                // Nodra. Do not add a per-frame arm here mirroring `can_rx` above.
                for device in &state.config.load().camera.devices {
                    if !device.publish_to_nodra {
                        continue;
                    }
                    if let Some(camera_status) = state.camera_capture_status(&device.id) {
                        publish(
                            &client,
                            format!("{prefix}/camera/{}/status", topic_segment(&device.id)),
                            true,
                            serde_json::to_vec(&camera_status)?,
                            &state,
                        ).await;
                    }
                }

                for sample in state.latest_samples().await {
                    if !sample.publish_to_nodra {
                        continue;
                    }
                    let last = published_samples.get(&sample.sensor_id).copied().unwrap_or_default();
                    if sample.collected_at_unix_ms <= last {
                        continue;
                    }
                    let payload = serde_json::to_vec(&sample)?;
                    publish(
                        &client,
                        format!("{prefix}/sensors/{}", topic_segment(&sample.sensor_id)),
                        false,
                        payload,
                        &state,
                    ).await;
                    published_samples.insert(sample.sensor_id, sample.collected_at_unix_ms);
                }
            }
        }
    }
    Ok(())
}

/// Build rumqttc transport for Nodra MQTTS when `[nodra.tls] enabled = true`.
pub fn mqtt_transport(tls: &NodraTlsConfig) -> anyhow::Result<Option<Transport>> {
    if !tls.enabled {
        return Ok(None);
    }
    if !tls.cert_file.is_empty() && tls.key_file.is_empty() {
        bail!("nodra.tls.cert_file set but nodra.tls.key_file is empty");
    }
    if tls.ca_file.is_empty() && tls.cert_file.is_empty() {
        return Ok(Some(Transport::tls_with_default_config()));
    }
    let ca = if tls.ca_file.is_empty() {
        Vec::new()
    } else {
        fs::read(&tls.ca_file)
            .with_context(|| format!("reading nodra.tls.ca_file {}", tls.ca_file))?
    };
    let client_auth = if tls.cert_file.is_empty() {
        None
    } else {
        let cert = fs::read(&tls.cert_file)
            .with_context(|| format!("reading nodra.tls.cert_file {}", tls.cert_file))?;
        let key = fs::read(&tls.key_file)
            .with_context(|| format!("reading nodra.tls.key_file {}", tls.key_file))?;
        Some((cert, key))
    };
    if ca.is_empty() {
        if client_auth.is_some() {
            bail!("nodra.tls client certificates require nodra.tls.ca_file to be set");
        }
        return Ok(Some(Transport::tls_with_default_config()));
    }
    Ok(Some(Transport::tls(ca, client_auth, None)))
}

async fn publish(
    client: &AsyncClient,
    topic: String,
    retain: bool,
    payload: Vec<u8>,
    state: &AppState,
) {
    if let Err(error) = client
        .publish(topic, QoS::AtLeastOnce, retain, payload)
        .await
    {
        state.set_nodra_connected(false);
        warn!(?error, "Nodra publish failed");
    }
}

fn topic_segment(value: &str) -> String {
    value
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.') {
                c
            } else {
                '_'
            }
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::NodraConfig;

    #[test]
    fn mqtt_transport_disabled_is_plain() {
        let tls = NodraTlsConfig::default();
        assert!(mqtt_transport(&tls).unwrap().is_none());
    }

    #[test]
    fn mqtt_transport_enabled_uses_default_roots() {
        let tls = NodraTlsConfig {
            enabled: true,
            ..NodraTlsConfig::default()
        };
        assert!(mqtt_transport(&tls).unwrap().is_some());
    }

    #[test]
    fn nodra_tls_deserializes_from_toml() {
        let raw = r#"
enabled = true
broker = "mqtt.example"
port = 8883
client_id = "da"
topic_prefix = "zyvor/device"
retain_inventory = true
[tls]
enabled = true
ca_file = "/etc/zyvor/mqtt-ca.pem"
"#;
        let cfg: NodraConfig = toml::from_str(raw).unwrap();
        assert!(cfg.tls.enabled);
        assert_eq!(cfg.tls.ca_file, "/etc/zyvor/mqtt-ca.pem");
        assert_eq!(cfg.port, 8883);
    }

    // Real handshakes against a local TLS broker, so that a change in the TLS
    // stack under rumqttc cannot silently stop verifying certificates.
    mod handshake {
        use super::*;
        use rcgen::{
            BasicConstraints, CertificateParams, CertifiedIssuer, ExtendedKeyUsagePurpose, IsCa,
            KeyPair,
        };
        use rumqttc::ConnectReturnCode;
        use tokio::{
            io::{AsyncReadExt, AsyncWriteExt},
            net::TcpListener,
        };
        use tokio_rustls::{
            rustls::{
                crypto::aws_lc_rs, pki_types::PrivateKeyDer, server::WebPkiClientVerifier,
                RootCertStore, ServerConfig,
            },
            TlsAcceptor,
        };

        type Ca = CertifiedIssuer<'static, KeyPair>;

        fn ca() -> Ca {
            let mut params = CertificateParams::new(Vec::new()).unwrap();
            params.is_ca = IsCa::Ca(BasicConstraints::Unconstrained);
            CertifiedIssuer::self_signed(params, KeyPair::generate().unwrap()).unwrap()
        }

        fn leaf(
            ca: &Ca,
            name: &str,
            usage: ExtendedKeyUsagePurpose,
        ) -> (rcgen::Certificate, KeyPair) {
            let mut params = CertificateParams::new(vec![name.to_string()]).unwrap();
            params.extended_key_usages = vec![usage];
            let key = KeyPair::generate().unwrap();
            (params.signed_by(&key, ca).unwrap(), key)
        }

        /// A broker that requires a client certificate from `client_ca`.
        async fn broker(server_ca: &Ca, server_name: &str, client_ca: &Ca) -> u16 {
            let (cert, key) = leaf(server_ca, server_name, ExtendedKeyUsagePurpose::ServerAuth);
            let mut roots = RootCertStore::empty();
            roots.add(client_ca.der().clone()).unwrap();
            let provider = Arc::new(aws_lc_rs::default_provider());
            let verifier =
                WebPkiClientVerifier::builder_with_provider(Arc::new(roots), provider.clone())
                    .build()
                    .unwrap();
            let config = ServerConfig::builder_with_provider(provider)
                .with_safe_default_protocol_versions()
                .unwrap()
                .with_client_cert_verifier(verifier)
                .with_single_cert(
                    vec![cert.der().clone()],
                    PrivateKeyDer::try_from(key.serialize_der()).unwrap(),
                )
                .unwrap();
            let acceptor = TlsAcceptor::from(Arc::new(config));
            let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
            let port = listener.local_addr().unwrap().port();
            tokio::spawn(async move {
                let (tcp, _) = listener.accept().await.unwrap();
                let Ok(mut stream) = acceptor.accept(tcp).await else {
                    return;
                };
                let mut connect = [0u8; 256];
                if stream.read(&mut connect).await.unwrap_or(0) == 0 {
                    return;
                }
                let _ = stream.write_all(&[0x20, 0x02, 0x00, 0x00]).await;
                let _ = stream.read(&mut connect).await;
            });
            port
        }

        /// Writes the PEM files and connects the way `publisher_loop` does.
        async fn connect(
            port: u16,
            trusted_ca: Option<&Ca>,
            client_ca: Option<&Ca>,
        ) -> Result<(), String> {
            static NEXT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
            let dir = std::env::temp_dir().join(format!(
                "da-mqtt-tls-{}-{}",
                std::process::id(),
                NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
            ));
            fs::create_dir_all(&dir).unwrap();
            let write = |name: &str, pem: String| {
                let path = dir.join(name);
                fs::write(&path, pem).unwrap();
                path.to_string_lossy().into_owned()
            };
            let mut tls = NodraTlsConfig {
                enabled: true,
                ..NodraTlsConfig::default()
            };
            if let Some(ca) = trusted_ca {
                tls.ca_file = write("ca.pem", ca.pem());
            }
            if let Some(ca) = client_ca {
                let (cert, key) = leaf(ca, "device", ExtendedKeyUsagePurpose::ClientAuth);
                tls.cert_file = write("client.pem", cert.pem());
                tls.key_file = write("client.key", key.serialize_pem());
            }
            let mut options = MqttOptions::new("tls-test", "localhost", port);
            options.set_transport(mqtt_transport(&tls).unwrap().unwrap());
            fs::remove_dir_all(&dir).unwrap();
            let (_client, mut eventloop) = AsyncClient::new(options, 4);
            let event = tokio::time::timeout(Duration::from_secs(10), eventloop.poll())
                .await
                .expect("MQTT connect timed out");
            match event.map_err(|error| format!("{error:?}"))? {
                Event::Incoming(Packet::ConnAck(ack)) => {
                    assert_eq!(ack.code, ConnectReturnCode::Success);
                    Ok(())
                }
                other => panic!("expected ConnAck, got {other:?}"),
            }
        }

        fn tls_error(result: Result<(), String>) -> String {
            result.expect_err("connection must be refused")
        }

        #[tokio::test]
        async fn client_certificate_connects() {
            let (server_ca, client_ca) = (ca(), ca());
            let port = broker(&server_ca, "localhost", &client_ca).await;
            connect(port, Some(&server_ca), Some(&client_ca))
                .await
                .unwrap();
        }

        #[tokio::test]
        async fn missing_client_certificate_is_refused() {
            let (server_ca, client_ca) = (ca(), ca());
            let port = broker(&server_ca, "localhost", &client_ca).await;
            let error = tls_error(connect(port, Some(&server_ca), None).await);
            assert!(error.contains("CertificateRequired"), "{error}");
        }

        #[tokio::test]
        async fn client_certificate_from_another_ca_is_refused() {
            let (server_ca, client_ca) = (ca(), ca());
            let port = broker(&server_ca, "localhost", &client_ca).await;
            tls_error(connect(port, Some(&server_ca), Some(&ca())).await);
        }

        #[tokio::test]
        async fn untrusted_broker_is_refused() {
            let (server_ca, client_ca) = (ca(), ca());
            let port = broker(&server_ca, "localhost", &client_ca).await;
            let error = tls_error(connect(port, Some(&ca()), Some(&client_ca)).await);
            assert!(error.contains("InvalidCertificate"), "{error}");

            let port = broker(&server_ca, "localhost", &client_ca).await;
            let error = tls_error(connect(port, None, None).await);
            assert!(error.contains("InvalidCertificate"), "{error}");
        }

        #[tokio::test]
        async fn wrong_broker_name_is_refused() {
            let (server_ca, client_ca) = (ca(), ca());
            let port = broker(&server_ca, "other.example", &client_ca).await;
            let error = tls_error(connect(port, Some(&server_ca), Some(&client_ca)).await);
            assert!(error.contains("NotValidForName"), "{error}");
        }
    }
}
