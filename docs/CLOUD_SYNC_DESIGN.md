# Cloud sync: design proposal

Status: **proposal, nothing implemented.** For discussion before any code.

## Today

The agent reports four booleans: `nodra_enabled`, `nodra_connected`, `fleet_enabled`, `fleet_projection_ready`
(`GET /api/v1/integrations`). It publishes to Nodra over MQTT and exposes a signed inventory for Fleet.
It does not report when it last published, how much data is waiting, or why a link is down. The dashboard's
Cloud page therefore shows link state only.

## Goals

1. An operator can tell at a glance whether data is reaching the cloud, and if not, why.
2. A network outage does not lose telemetry or events, within a stated bound.
3. No new inbound ports and no weakening of the identity or redaction rules.

Non-goals: a new transport, remote shell, or any write path from the cloud to the buses.

## Proposal

### 1. Sync status (smallest, do first)

Extend `GET /api/v1/integrations` with an optional object per link, additive so old clients keep working:

```json
{
  "nodra_connected": true,
  "nodra": {
    "last_publish_at": "2026-12-20T09:14:02Z",
    "last_error": null,
    "last_error_at": null,
    "queued_messages": 0,
    "dropped_messages": 0,
    "reconnects": 3
  }
}
```

`last_error` is a short fixed category (`dns`, `tls`, `auth`, `refused`, `timeout`, `other`), never a raw
error string, so a broker URL or credential cannot leak through the dashboard. The Cloud page then shows
last upload, queue depth and the category.

### 2. Store-and-forward queue

A bounded on-disk queue in front of the publisher: append-only segments (reusing the flight recorder's
segment format), a size cap (default 64 MiB) and an age cap (default 24 h). When full, drop the oldest
telemetry first and never drop events or passport changes. Count drops in `dropped_messages`.
Replay in order after reconnect, with the original timestamps and a sequence number so Nodra can
de-duplicate. MQTT QoS 1 on replay.

### 3. Optional relay for remote access

For devices behind NAT, an outbound-only WebSocket to a relay that proxies the read-only dashboard API.
Authenticated with the device's enrolled identity (mTLS or TPM-backed key), off by default, per-session
tokens, and an allow-list of read-only routes. The relay never reaches the bus helpers, camera streams or
support-bundle export.

## Open questions

- Where does the relay run: Fleet, Yard, or a standalone service?
- Is replay with original timestamps acceptable to Nodra's ingest, or does it need a replay flag?
- Disk budget on the smallest supported boards.
- Should queue limits be per topic class (telemetry, events, inventory)?

## Order and checks

1. Sync status fields, with unit tests for each error category and a dashboard update.
2. Queue behind a feature flag, tested with a broker that is stopped and restarted, and with a full disk.
3. Relay: threat model first; security review before any code.

Each step ships on its own and works without the later ones.
