# MCP server for AI agents

`agentctl mcp` lets an AI assistant (Claude Desktop, Claude Code, any
[Model Context Protocol](https://modelcontextprotocol.io) client) look at a device and answer
questions like "why is CAN erroring?" or "is this board healthy?".

It is **read-only**. It runs as a stdio process, calls the already-running agent's local API with
`GET`, and opens no port of its own.

## Use it

The agent must be running and you need its bearer token (see the dashboard sign-in help).

```json
{
  "mcpServers": {
    "edge-device": {
      "command": "agentctl",
      "args": ["mcp"],
      "env": {
        "ZYVOR_DEVICE_AGENT_TOKEN": "<bearer token>",
        "ZYVOR_DEVICE_AGENT_URL": "http://127.0.0.1:9188"
      }
    }
  }
}
```

For a device on another machine, run the client over SSH, for example
`"command": "ssh", "args": ["edge-01", "agentctl", "mcp"]`, so the token never crosses the network
in clear text. `ZYVOR_DEVICE_AGENT_URL` defaults to the configured listen address on loopback
(`https` when `server.tls.enabled`). Keep the token in the client's secret store, not in a shared file.

## Tools

| Tool | Returns |
| --- | --- |
| `agent_status` | Health, version, uptime |
| `hardware_inventory` | Board, CPU, memory, buses, USB, network, thermal |
| `network_interfaces`, `industrial_state`, `thermal_zones` | Interface state, CAN/serial state with error counters, temperatures |
| `list_sensors`, `get_sensor` (`sensor_id`) | Latest sensor samples |
| `recent_events`, `flight_recorder` (`since`: `15m`, `2h`, `1d`) | Events and recorder history |
| `run_doctor`, `diagnostic_findings` | Health checks and rules-based findings |
| `device_passport` | Signed identity, firmware, TPM policy |
| `cloud_integrations` | Nodra and Fleet link state |
| `can_capture_status`, `recent_can_frames` | CAN capture state and recent frames, if enabled |
| `commissioning_status` | First-run and enrollment progress |

Every tool is marked `readOnlyHint` and maps to exactly one `GET /api/v1/...` route.

## What it will not do

It cannot refresh inventory, run a plugin, apply remediation, export a support bundle, open a camera
stream, issue stream tickets, or reach the bus helpers. Those routes are not in the tool table, and a
unit test fails if a tool path ever contains one of them. Tool arguments are validated before any
request (`sensor_id` allows letters, digits and `- _ . :`; `since` must look like `15m`).
Results are capped at 64 KiB. If the agent rejects the token, the model sees a fixed message, not the
agent's reply.

## Limits

- Tool results are device data, which an attacker with write access to a sensor name or event text
  could try to phrase as instructions. Treat them as data. The server cannot change the device, but
  an assistant connected to other tools could still be misled.
- stdio only; no HTTP transport, resources or prompts yet.
- Checked against a mock of the agent API and unit tests, not yet against a long-running real device.
