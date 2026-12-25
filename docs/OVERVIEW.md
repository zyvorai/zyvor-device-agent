---
hero:
  eyebrow: OVERVIEW
  title: Device Agent overview
---

# Device Agent overview

Why it exists, where its boundary is and how it sits in the Zyvor stack.

[Back to the README](https://github.com/zyvorai/zyvor-device-agent#readme)

## Version 0.2.0

**v0.2.0 — trusted hardware passport and flight recorder** ([changelog](https://github.com/zyvorai/zyvor-device-agent/blob/main/CHANGELOG.md), [upgrade notes](UPGRADE-0.2.0.md)):

| Area | What shipped |
|---|---|
| Device passport | `GET /api/v1/passport`, `agentctl passport` / `verify` |
| Flight recorder | Segmented flight recorder and `GET /api/v1/recorder`; redacted support bundles (`agentctl support-bundle`) |
| Signed inventory | Signed Fleet inventory sibling fields (digest, boot id, sequence, signature) |
| Least privilege | Privilege-separated `bus-helper` over authenticated UDS (`--features privsep`); safe signed remediation catalogue (no shell) |
| Enrollment | Enrollment renew / revocation check, zero-touch installer flags (`--enrollment-token`) and `agentctl commission` |
| Field dashboard | Six-screen field-engineer dashboard and first-run wizard; Plugin SDK v2 schema and optional WASI feature |
| Breaking | Default listen is `127.0.0.1:9188`; non-loopback with `auth.mode = "none"` is refused unless explicitly allowed; no long-lived bearer tokens in `?token=` |

<a id="why-this-exists"></a>

## Why Zyvor Device Agent

Zyvor already has higher layers for workload/runtime control and fleet/data-plane responsibilities. What was missing was a small Linux-native hardware foundation that can run directly on an ARM64 gateway without Kubernetes. Device Agent provides that boundary.

It intentionally does **not** interpret Modbus registers, CAN/J1939 PGNs or OPC-UA nodes. It reports physical capabilities and gives sensor drivers a stable local contract. Nodra owns industrial protocol semantics, routing and offline store-and-forward. Fleet owns remote lifecycle and desired state. Axiom can later consume the node capability model but is not required on the device.

## Is this for you?

Device Agent is a small, single-purpose, source-available (Zyvor Production Licence v2.0) hardware
layer for a Linux edge gateway. It is not a home-automation hub, not a
container fleet/OTA platform, and not tied to any one cloud vendor. It is a
lightweight, protocol-agnostic hardware/health layer that hands industrial
protocol semantics and fleet lifecycle to purpose-built systems (Nodra and
Zyvor Fleet) instead of doing everything itself.

**Supported hardware**: [`REFERENCE_HARDWARE.md`](REFERENCE_HARDWARE.md) defines a capability
profile, not a certified SKU list. arm64 is first-class, amd64 works for
development/CI, and any board meeting the minimum bus requirements (1x
ethernet/I2C/UART/CAN; GPIO/SPI/USB/watchdog recommended) is supported.
If your board exposes standard Linux `/dev`/`/sys` interfaces for these
buses, it works.

New to Device Agent? [`docs/FAQ.md`](FAQ.md) covers licensing,
support, production-readiness and data-residency questions, and
[`docs/TROUBLESHOOTING.md`](TROUBLESHOOTING.md) covers the issues
people actually hit.

## How it fits together

<p align="center">
  <img src="assets/architecture.svg" alt="Generic reference Linux edge hardware feeds Zyvor Device Agent, which discovers identity, health, GPIO, I2C, SPI, UART, CAN, read-only CAN capture, USB and watchdog state, then hands that off to Nodra for protocol and data-plane work and to Fleet for control-plane/lifecycle. Nodra in turn owns Modbus, J1939, OPC-UA, BLE, serial and LoRaWAN protocol decoding." width="720">
</p>

## Product boundary

```text
Device Agent: "There is a CAN interface named can0."
Nodra:        "0x18FF50E5 is engine temperature = 82°C."
Fleet:        "Apply config X to device ZY-REF-0001 and restart workload Y."
Axiom:        "This application requires CAN + 4 cores; this node is eligible."
```

This separation is a design rule, not just an implementation detail.

## Repository map

```text
src/                    Rust daemon
  hardware/             Linux/sysfs discovery only (+ optional hotplug.rs)
  auth/                 bearer/mTLS auth, enrollment
  identity/             mTLS private key backends (software, optional tpm)
  integrations/         Nodra and Fleet adapters
  api.rs                 REST API
  plugins.rs             external sensor plugin contract
  tls.rs                 optional plain-TLS listener (self-signed by default)
web/dashboard/           React + TypeScript + Vite UX
config/                  runtime configuration
packaging/systemd/       Linux service (bare-metal)
packaging/container/     Linux service (container, Podman-based)
examples/                plugin examples
scripts/                 packaging helpers
docs/                    architecture, roadmap, reference-hardware profile
docs/guides/             numbered tutorial series (getting started -> production/container)
docs/assets/             banner, mark and diagrams
.github/workflows/       CI and tagged release pipeline
```

---

<a id="quick-start"></a>

## v0.1 scope

- ARM64 Linux first-class support
- CPU / RAM / root storage / OS / kernel / uptime / temperature inventory
- Ethernet / Wi-Fi / CAN network discovery
- read-only SocketCAN health: controller state, bitrate/CAN-FD bitrate and error counters
- passive serial/RS485 awareness from board config + Linux device tree
- disabled-by-default, RX-only SocketCAN frame capture on an explicit interface allowlist
- GPIO / I2C / SPI / UART / CAN / USB / watchdog discovery
- continuous cached inventory refresh + material hardware-change events
- sensor plugin process API + scheduled sampling
- real LM75/TMP102 I²C temperature reference plugin (explicit bus/address; no scanning)
- REST API
- Prometheus metrics endpoint
- Nodra MQTT publishing: retained inventory/status, per-sensor and event topics
- Fleet inventory bridge with hardware metadata and IP addresses
- systemd service
- OCI image with `linux/amd64` + `linux/arm64` CI
- local Apple-inspired dashboard using the same React/Vite family as Axiom
- Generic reference-board profile + acceptance test

## UX principles

The dashboard is a **local hardware cockpit**. It opens on one screen showing device identity, health, CPU/RAM/temperature, detected physical interfaces, and Nodra/Fleet status. The visual language is intentionally minimal: system typography, white space, glass-like navigation, monochrome surfaces, dark diagnostics, and Zyvor orange used only for emphasis.

Pages: **Overview · Hardware · Interfaces · Industrial · Sensors · Integrations · Diagnostics · Settings**.

## First demo acceptance test

A clean ARM64 reference unit must be able to: install one Zyvor package → start the agent → auto-detect hardware → read one real sensor through a plugin → publish through Nodra → keep working during WAN loss → sync after reconnect through Nodra WAL → appear in Fleet through the existing fleet-agent → expose health for remote lifecycle operations.

## Part of the Zyvor stack

| Product | Role next to Device Agent |
|---|---|
| **Zyvor Device Agent** | Hardware inventory, health and bus discovery on the gateway |
| **[Nodra](https://github.com/zyvorai/nodra)** | Receives retained inventory, status, sensor and CAN topics over MQTT; owns protocol decoding and store-and-forward |
| **[Fleet](https://github.com/zyvorai/zyvorai-fleet)** | Consumes the Fleet-compatible inventory; owns remote lifecycle and desired state |
| **[Yard](https://github.com/zyvorai/yard)** | Asset registry; its Device Agent gateway bridges this agent's data into Yard ingest |
| **[Zyvor OTA](https://github.com/zyvorai/ota)** | Signed device updates; the `minewing-gw1-r1` bring-up profile is aligned with OTA's board profile |

→ [zyvor.dev](https://zyvor.dev)
