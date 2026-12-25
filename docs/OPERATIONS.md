---
hero:
  eyebrow: OPERATIONS
  title: API and configuration
---

# API and configuration

The REST endpoints and each optional capability.

[Back to the README](https://github.com/zyvorai/zyvor-device-agent#readme)

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/health` | daemon liveness — process is up, always 200 |
| `GET /api/v1/ready` | readiness — 200 once the background inventory refresh loop is ticking, 503 if it has stalled |
| `GET /api/v1/status` | agent generation/sample counters |
| `GET /api/v1/inventory` | cached full device inventory |
| `GET /api/v1/hardware` | alias for `/api/v1/inventory` |
| `POST /api/v1/inventory/refresh` | force an immediate Linux inventory refresh |
| `GET /api/v1/interfaces` | network, buses, industrial state and USB |
| `GET /api/v1/industrial` | CAN + serial/RS485 hardware state |
| `GET /api/v1/industrial/can` | SocketCAN controller/netdevice health |
| `GET /api/v1/industrial/serial` | UART/USB serial and RS485 declarations |
| `GET /api/v1/can/capture` | read-only CAN capture status/counters |
| `GET /api/v1/can/frames/recent` | bounded recent captured CAN frame history |
| `GET /api/v1/can/frames/stream` | live Server-Sent Events stream of captured CAN frames |
| `GET /api/v1/thermal` | Linux thermal zones |
| `GET /api/v1/integrations` | Nodra/Fleet connection state |
| `GET /api/v1/integrations/fleet/inventory` | the same projection as the `fleet-inventory` CLI command, over HTTP |
| `GET /api/v1/plugins` | plugin manifests + validation state |
| `POST /api/v1/plugins/{name}/sample` | execute one plugin sample |
| `GET /api/v1/sensors` | latest canonical samples |
| `GET /api/v1/sensors/{sensor_id}` | latest sample for one sensor |
| `GET /api/v1/events` | live Server-Sent Events stream |
| `GET /api/v1/events/recent` | bounded recent event history |
| `GET /api/v1/doctor` | field diagnostics |
| `GET /metrics` | Prometheus text exposition |

## Industrial bus layer

Device Agent now enriches SocketCAN from Linux sysfs and optional read-only `ip -j -details -statistics` output. It surfaces `BUS-OFF`, nominal bitrate, CAN-FD data bitrate, controller error counters, netdevice counters, driver and physical/virtual classification. It never opens or decodes CAN frames.

RS485 discovery is deliberately passive. Declare the board port explicitly, or let Linux device-tree properties identify it:

```toml
[industrial]
can_ip_command = "ip"
rs485_ports = ["ttyS1"]
publish_to_nodra = true
```

Protocol meaning still belongs to Nodra. The proposed Modbus RTU adapter seam is documented in [`NODRA_MODBUS_RTU_CONTRACT.md`](NODRA_MODBUS_RTU_CONTRACT.md).

## Read-only CAN capture

Disabled by default. When enabled, Device Agent binds only the explicitly allowlisted SocketCAN interfaces on a receive-only raw socket — there is no transmit endpoint and capture never changes bitrate, CAN-FD mode, restart policy or controller state. Accepted frames are rate-limited per interface and kept in a bounded in-memory history.

```toml
[industrial.can_capture]
enabled = true
interfaces = ["can0"]
history_limit = 512
max_frames_per_second = 200
include_error_frames = false
publish_to_nodra = true
```

Raw frames (classic, extended, and CAN-FD with BRS/ESI flags) are available over REST/SSE and, when enabled, published to per-interface Nodra topics. Device Agent does not decode J1939 PGNs — see [`CAN_CAPTURE.md`](CAN_CAPTURE.md) and [`NODRA_J1939_HANDOFF.md`](NODRA_J1939_HANDOFF.md) for the hand-off to Nodra's `j1939-device-agent` connector.

## API auth and Unix socket

The API is unauthenticated by default (`auth.mode = "none"`), matching v0.1.0–v0.1.3. Set
`auth.mode = "bearer"` to require `Authorization: Bearer <token>` on every `/api/*` route
and on `/metrics`, except `auth.exempt_paths` (`/api/v1/health` and `/api/v1/ready` by
default, so probes never need a token — note
`/metrics` is **not** exempt). The bundled dashboard's static shell (everything outside
`/api/*`/`/metrics`) is always unauthenticated, regardless of `auth.mode` — it carries no
device data, and needs to load before it can show its own token prompt. The daemon never
stores the raw token, only its SHA-256 hash:

```toml
[auth]
mode = "bearer"
exempt_paths = ["/api/v1/health", "/api/v1/ready"]

[auth.bearer]
token_hash_file = "/etc/zyvor/device-agent/auth/bearer.sha256"
```

`./scripts/deploy-remote.sh HOST --auth-mode bearer` generates the token and installs the
hash automatically (same pattern as `../fabric`'s admin-password bootstrap), and prints a
ready-to-paste Prometheus scrape-config snippet for `/metrics` (which requires the same
bearer token — Prometheus supports this natively via the `authorization:` scrape-config
block, no code-side change needed):

```yaml
scrape_configs:
  - job_name: zyvor-device-agent
    static_configs:
      - targets: ['HOST:9188']
    authorization:
      type: Bearer
      credentials: <token>
```

The bundled dashboard (`web/dashboard`) also understands bearer auth: it prompts for a token
on first load against a bearer-protected agent (stored in that browser's `localStorage`
only), and re-sends it on every request. SSE uses authenticated `fetch()` with the
`Authorization` header. Camera `<img>` routes use short-lived stream tickets from
`POST /api/v1/stream-tickets` (`?ticket=`), never the long-lived bearer on a query string.

A second, additive API listener over a Unix domain socket is available for same-host callers
(Fleet, Nodra) that would rather use kernel peer-credential checks than carry a token:

```toml
[server.unix_socket]
enabled = true
path = "/run/zyvor-device-agent/api.sock"
allow_uids = [1000]
allow_gids = []
```

Empty `allow_uids`/`allow_gids` deny everyone — both must be explicitly populated.

## mTLS enrollment

`auth.mode = "mtls"` moves auth to the TLS layer: the daemon terminates TLS with its own
issued certificate and, with `require_client_cert = true`, rejects any connection whose
client certificate isn't signed by `auth.mtls.client_ca_file` — at the handshake, before
the request reaches application code. `zyvor-device-agent enroll` generates a keypair and
CSR and submits them to `enrollment.server_url`; Device Agent implements only this client
side of the handshake and never signs certificates itself — see
[`MTLS_ENROLLMENT.md`](MTLS_ENROLLMENT.md) for the protocol and why. `serve` refuses to start in `mtls` mode
until `enroll` has run; `zyvor-device-agent identity` prints the current certificate's
subject, issuer and validity, plus which key backend produced it.

`identity.backend = "tpm"` (optional, `--features tpm2`) generates and signs that private
key inside a TPM2 instead of a PKCS#8 file, falling back to software at runtime if the TPM
can't be opened — see [`TPM2_IDENTITY.md`](TPM2_IDENTITY.md).

## CORS and rate limiting

Both apply only to the TCP listener (not the Unix socket, where neither concept applies):

```toml
[server.cors]
enabled = false          # off by default — the bundled dashboard is same-origin
allowed_origins = []

[server.rate_limit]
enabled = true           # on by default — pure DoS protection, no behavior change
requests_per_second = 20 # per peer IP
burst = 40
```

CORS is opt-in: only needed for a dashboard/integration served from a different origin
than the agent itself. Rate limiting defaults on with generous limits since it only ever
affects abusive traffic, not normal usage.

## TLS

Off by default. `server.tls.enabled` serves plain HTTPS on the same TCP listener — unlike
`auth.mode = "mtls"`, no client certificate is ever required, so an ordinary browser can
reach `https://<host>:9188/` directly with no extra setup:

```toml
[server.tls]
enabled = true
cert_path = "/etc/zyvor/device-agent/tls/server.crt"
key_path = "/etc/zyvor/device-agent/tls/server.key"
```

If no cert exists at those paths, one is generated automatically on first start (a
self-signed cert covering `localhost`/`127.0.0.1`/`::1`/hostname/detected local IP) — a
browser will show a trust warning until you accept it or replace the cert with a real one
by mounting it at the same paths, which is never overwritten if already present.
Independent of `auth.mode`: enabling TLS doesn't change who can call the API, only
whether the connection is encrypted, so pair `server.tls.enabled = true` with
`auth.mode = "bearer"` for anything beyond a loopback bind. `auth.mode = "mtls"` still
takes its own separate TLS path (see the mTLS section above) rather than this one, since
that mode ties TLS to client-certificate verification.

`scripts/deploy-remote.sh`'s and `scripts/verify-deployment.sh`'s built-in health checks
only speak plain `http://` — with `server.tls.enabled = true` they report `HEALTH_FAIL`/
`FAIL` even on a perfectly healthy daemon, because the daemon is now correctly TLS-only.
That's expected, not a broken deployment; verify by hand instead:

```bash
curl -sSk https://127.0.0.1:9188/api/v1/health
```

(`-k` accepts the self-signed cert unless you've mounted a real one).

## Health thresholds

Off by default. When enabled, thermal zones and SocketCAN controller error counters are
checked against configured levels once per inventory-refresh tick, emitting
`threshold.breached`/`threshold.recovered` on the SSE event stream (and the Nodra
agent-event topic, if `nodra.enabled`) only on the edge transition — not every tick a
value stays over/under a level:

```toml
[thresholds]
enabled = true
thermal_warn_celsius = 75.0
thermal_critical_celsius = 90.0
can_error_counter_warn = 96      # CAN error-warning, per the CAN spec
can_error_counter_critical = 128 # CAN error-passive, per the CAN spec
```

## Config hot-reload

`SIGHUP` re-reads the config file and applies `auth.*`, `thresholds.*`,
`plugins.*`, `fleet.*`, and the parts of `industrial.*`/`nodra.*` that are
read fresh on each request/tick — without a restart:

```bash
sudo systemctl kill -s HUP zyvor-device-agent
```

`server.listen`, `server.unix_socket.*`, and `server.dashboard_dir` are bound
once at startup and can't be rebound live; changing one of those and sending
`SIGHUP` applies everything else but logs a warning that a full restart is
still needed for those specific fields. Likewise, `nodra.*` (the MQTT
connection itself) and `industrial.can_capture.*` (which interfaces the
capture threads have open) are only read once at their own startup — a
reload updates `state.config` for everything else, but reconnecting Nodra or
re-opening CAN capture sockets still needs a restart. A malformed config file
is logged and ignored on `SIGHUP`, keeping the daemon on its last-known-good
config rather than crashing or half-applying a broken reload.

## Hotplug

`--features hotplug` adds a raw `NETLINK_KOBJECT_UEVENT` socket alongside the existing
polling inventory refresh (`device.inventory_refresh_seconds`, default 5s): a kernel uevent
for a bus the inventory tracks (`gpio`/`i2c`/`spidev`/`net`/`usb`/`tty`) triggers an
immediate re-scan instead of waiting for the next poll tick. Deliberately **not**
`udev`/`libudev.so` — this reads the same kernel-generated events udev does, without adding
a runtime library dependency the container image/`.deb`/`.rpm` don't otherwise need.
Off by default; opening the netlink socket is never fatal to the daemon — if it fails for
any reason, a warning is logged once and the daemon falls back to polling-only.

## Camera

`--features camera` adds live snapshot + live MJPEG video streaming from an explicitly
allowlisted `/dev/video*` — the device-discovery and live-viewing half of the "Edge AI
bridge" line item in [`ROADMAP.md`](ROADMAP.md) (local inference/accelerator support is a separate,
still-unscoped future increment). Same posture as CAN capture: disabled by default, never
auto-opens an undeclared device, per-camera rate cap, bounded to the single newest frame:

```toml
[camera]
devices = []

[[camera.devices]]
id = "front-dock"
path = "/dev/video0"
enabled = true
max_frames_per_second = 10
```

```text
GET /api/v1/camera                    # status per configured camera
GET /api/v1/camera/{id}/snapshot      # latest frame, image/jpeg
GET /api/v1/camera/{id}/stream        # multipart/x-mixed-replace MJPEG, works in a plain <img>
```

Cameras offering native MJPG have those bytes passed straight through; others fall back to
a pure-Rust YUYV→RGB→JPEG software encode (`jpeg-encoder`, no `libjpeg`/`ffmpeg` dependency).
`publish_to_nodra` sends only health/presence to Nodra, never frame bytes. See
[8. Camera streaming](guides/08-camera-streaming.md) and [`CAMERA.md`](CAMERA.md).
