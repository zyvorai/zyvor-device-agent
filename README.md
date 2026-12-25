<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/social/device-agent-banner-dark.png">
  <img src="docs/social/device-agent-banner-light.png" width="840" alt="Zyvor Device Agent: Discover the box. Report what is real.">
</picture>

[![CI](https://github.com/zyvorai/zyvor-device-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/zyvorai/zyvor-device-agent/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/zyvorai/zyvor-device-agent?label=release&color=0071e3)](https://github.com/zyvorai/zyvor-device-agent/releases)
[![License: Zyvor Production Licence v2.0](https://img.shields.io/badge/license-Zyvor_Production_Licence_v2.0-0071e3)](LICENSE)

[Quickstart](#quickstart) &nbsp;·&nbsp; [Documentation](#documentation) &nbsp;·&nbsp; [FAQ](docs/FAQ.md) &nbsp;·&nbsp; [Changelog](CHANGELOG.md)

</div>

![How it fits together: the agent discovers Linux hardware, serves a local API and dashboard, publishes to Nodra and exposes Fleet-compatible inventory](docs/ux/readme-how-it-works.jpg)

A small Linux hardware edge agent for ARM64 and amd64 gateways. It discovers the box, reports its physical interfaces and health, and serves a local REST API and dashboard. No Kubernetes and no cloud required.

<a id="quick-start"></a>

## Quickstart

Needs Rust **1.85** or later, and Node.js to build the dashboard. Linux is the target (arm64 first-class, amd64 for development).

```bash
git clone https://github.com/zyvorai/zyvor-device-agent.git && cd zyvor-device-agent
(cd web/dashboard && npm ci && npm run build)
cargo run --bin zyvor-device-agent -- --config config/device-agent.dev.toml serve
```

Open the dashboard at <http://127.0.0.1:9188>. The development config listens on loopback with no authentication. In a second terminal:

```bash
cargo run --bin agentctl -- --config config/device-agent.dev.toml status
cargo run --bin agentctl -- --config config/device-agent.dev.toml inventory
cargo run --bin agentctl -- --config config/device-agent.dev.toml doctor
```

For a systemd install with bearer auth, follow [docs/QUICKSTART.md](docs/QUICKSTART.md).

<a id="why-this-exists"></a>

## What you get

| When this happens… | Device Agent gives you… |
|---|---|
| Nobody can say what hardware is actually on a gateway in the field | Cached CPU / RAM / storage / OS / kernel / temperature inventory plus Ethernet, Wi-Fi, CAN, GPIO, I2C, SPI, UART, USB and watchdog discovery, refreshed on change |
| A CAN bus goes bus-off and you find out from the line operator | Read-only SocketCAN health — controller state, bitrates, error counters — and threshold events on the edge transition |
| You need raw CAN frames for diagnosis but can't risk transmitting | Disabled-by-default, RX-only capture on an explicit interface allowlist, over REST/SSE |
| Every vendor's edge runtime wants its own cloud | No cloud required; Nodra MQTT publishing and the Fleet inventory bridge are optional |
| Someone asks you to prove what a device is and what happened on it | A device passport you can verify, a flight recorder and redacted support bundles |
| The agent's API on the gateway is an open door | Bearer, mTLS (optionally TPM2-backed) or a Unix socket with peer-credential checks; loopback by default |

It does **not** decode Modbus registers, CAN/J1939 PGNs or OPC-UA nodes. Nodra owns protocol meaning; Fleet owns remote lifecycle. See the [overview](docs/OVERVIEW.md#product-boundary).

## Documentation

| Topic | Pages |
|---|---|
| Start | [Tutorials](docs/guides/README.md) · [Overview](docs/OVERVIEW.md) · [FAQ](docs/FAQ.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) |
| Operate | [API and configuration](docs/OPERATIONS.md) · [Build and package](docs/INSTALL.md) · [Production](docs/PRODUCTION.md) |
| Hardware and buses | [Reference hardware](docs/REFERENCE_HARDWARE.md) · [Permissions](docs/HARDWARE_PERMISSIONS.md) · [Industrial buses](docs/INDUSTRIAL_BUSES.md) · [CAN capture](docs/CAN_CAPTURE.md) · [Camera](docs/CAMERA.md) |
| Security and design | [Architecture](docs/ARCHITECTURE.md) · [mTLS enrollment](docs/MTLS_ENROLLMENT.md) · [TPM2](docs/TPM2_IDENTITY.md) · [Plugins](docs/PLUGIN_PROTOCOL.md) · [Security policy](SECURITY.md) |

## Maturity

From the [FAQ](docs/FAQ.md):

> **Is this production-ready?** Status is **v0.1.6 production-hardening** — not
> GA, and **not** Minewing-silicon-qualified. The Linux agent (packages,
> auth/TLS, emulator/`hil-ci-emulator`, lab-surrogate) is shippable for
> hardened installs; physical Minewing HIL remains unsigned
> (`minewing_claimable=false` on surrogate evidence).

| Surface | Status |
|---|---|
| Inventory, health, REST API, dashboard, Prometheus metrics | Core |
| Nodra publishing, Fleet inventory bridge | Optional integrations, configured per device |
| CAN frame capture, thresholds, TLS, CORS | Opt-in, disabled by default (rate limiting is on by default) |
| Hotplug, camera, TPM2 identity, privsep | Opt-in Cargo features (`hotplug`, `camera`, `tpm2`, `privsep`) |
| Edge AI | Scaffold only: `GET /api/v1/inference/events` returns 501 |

Production and qualification detail: [PRODUCTION.md](docs/PRODUCTION.md) · [HIL.md](docs/HIL.md) · [QUALIFICATION.md](docs/QUALIFICATION.md).

## Support

Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed. If it helps you, you can donate any amount you like: <https://rzp.io/rzp/utwdYh3>. A donation is voluntary and supports development and maintenance. It is not a purchase: it buys no support, SLA, features, priority or license, and it is not tax-deductible (Zyvor AI Labs Private Limited is a company, not a charity). Support contracts are separate: [sales@zyvor.dev](mailto:sales@zyvor.dev).

## License

**Free, with no order** ([Device Agent Free Use Addendum](FREE-USE-ADDENDUM.md)): evaluate on any number of nodes for 60 days (no production use), or run up to 3 nodes, production included. This applies where other text here says a paid order is needed.

Zyvor Device Agent is source-available under the **[Zyvor Production Licence v2.0](LICENSE)** (SPDX `LicenseRef-Zyvor-Production-2.0`, also in [LICENSES/](LICENSES/LicenseRef-Zyvor-Production-2.0.txt); see [NOTICE](NOTICE)). Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed.

**Zyvor Enterprise** adds what production teams ask for: supported releases, deployment and upgrade guidance, priority incident triage, a named technical contact and 24x7 critical intake. Production support, SLAs, and Zyvor Enterprise products are licensed separately. Plans and terms: [docs/SUBSCRIPTION-MODEL.md](docs/SUBSCRIPTION-MODEL.md) · [Pricing](https://zyvor.dev/pricing?utm_source=github&utm_medium=device-agent&utm_campaign=readme_license) · [sales@zyvor.dev](mailto:sales@zyvor.dev). Support from USD 8-18 per device per year (INR 793-1,784 incl. GST in India), USD 5,000 (INR 495,600) annual minimum; buy / get a quote at [zyvor.dev/buy](https://zyvor.dev/buy). Orders of USD 5,000 or more and quotes are invoiced in USD through Skydo.

Report vulnerabilities per [SECURITY.md](SECURITY.md). Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).
