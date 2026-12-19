// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

//! A read-only Model Context Protocol (MCP) server for the local agent API.
//!
//! `agentctl mcp` speaks newline-delimited JSON-RPC 2.0 on stdio and answers
//! each tool call by issuing one `GET` to the already-running agent, with the
//! bearer token from the environment. It adds no listener and no write path:
//! the tool table below is the complete list of routes it can reach, every one
//! is a `GET`, and bus control, remediation, plugin execution, camera streams,
//! stream tickets and support-bundle export are deliberately absent.

use std::future::Future;

use serde_json::{json, Value};

pub const SERVER_NAME: &str = "zyvor-device-agent";
const SUPPORTED_VERSIONS: &[&str] = &["2025-06-18", "2025-03-26", "2024-11-05"];
/// Largest tool result returned to the model, in bytes.
pub const MAX_RESULT_BYTES: usize = 64 * 1024;

/// How a tool maps to an agent route.
#[derive(Clone, Copy)]
enum Args {
    None,
    /// `GET <path>?since=<duration>` with an optional `since` such as `15m`, `2h`, `1d`.
    Since,
    /// `GET <path>/<sensor_id>`.
    SensorId,
}

struct Tool {
    name: &'static str,
    description: &'static str,
    path: &'static str,
    args: Args,
}

const TOOLS: &[Tool] = &[
    Tool { name: "agent_status", description: "Agent health, version, uptime and which subsystems are running.", path: "/api/v1/status", args: Args::None },
    Tool { name: "hardware_inventory", description: "Detected hardware: board, CPU, memory, buses (GPIO, I2C, SPI, UART, CAN), USB, network and thermal zones.", path: "/api/v1/inventory", args: Args::None },
    Tool { name: "network_interfaces", description: "Network interfaces with state and counters.", path: "/api/v1/interfaces", args: Args::None },
    Tool { name: "industrial_state", description: "CAN controller and serial/RS485 state, including error counters.", path: "/api/v1/industrial", args: Args::None },
    Tool { name: "thermal_zones", description: "Temperatures from the board's thermal zones.", path: "/api/v1/thermal", args: Args::None },
    Tool { name: "list_sensors", description: "Latest sample from every configured sensor.", path: "/api/v1/sensors", args: Args::None },
    Tool { name: "get_sensor", description: "Latest sample from one sensor. Requires sensor_id.", path: "/api/v1/sensors", args: Args::SensorId },
    Tool { name: "recent_events", description: "The most recent agent events (health changes, hotplug, thresholds).", path: "/api/v1/events/recent", args: Args::None },
    Tool { name: "run_doctor", description: "Local health and interface checks, each passing or failing with detail. Read-only.", path: "/api/v1/doctor", args: Args::None },
    Tool { name: "diagnostic_findings", description: "Rules-based findings with severity and suggested next steps.", path: "/api/v1/diagnostics/findings", args: Args::None },
    Tool { name: "device_passport", description: "The signed device passport: identity, firmware, TPM policy, qualification.", path: "/api/v1/passport", args: Args::None },
    Tool { name: "cloud_integrations", description: "Whether the Nodra and Fleet links are enabled and connected.", path: "/api/v1/integrations", args: Args::None },
    Tool { name: "flight_recorder", description: "Flight-recorder events. Optional since, such as 15m, 2h or 1d.", path: "/api/v1/recorder", args: Args::Since },
    Tool { name: "can_capture_status", description: "Whether bounded CAN capture is running and its counters.", path: "/api/v1/can/capture", args: Args::None },
    Tool { name: "recent_can_frames", description: "The most recent captured CAN frames, if capture is enabled.", path: "/api/v1/can/frames/recent", args: Args::None },
    Tool { name: "commissioning_status", description: "First-run commissioning and enrollment progress.", path: "/api/v1/commissioning", args: Args::None },
];

/// Fetches one agent route. A trait so tests can run without a network.
pub trait Fetcher {
    /// Returns the HTTP status and body of `GET <path_and_query>`.
    fn get(
        &self,
        path_and_query: &str,
    ) -> impl Future<Output = Result<(u16, String), String>> + Send;
}

/// `GET`s the real agent over HTTP with a bearer token.
pub struct HttpFetcher {
    base: String,
    token: Option<String>,
    client: reqwest::Client,
}

impl HttpFetcher {
    pub fn new(base: String, token: Option<String>) -> anyhow::Result<Self> {
        let client = reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(10))
            .redirect(reqwest::redirect::Policy::none())
            .build()?;
        Ok(Self {
            base: base.trim_end_matches('/').to_string(),
            token,
            client,
        })
    }
}

impl Fetcher for HttpFetcher {
    async fn get(&self, path_and_query: &str) -> Result<(u16, String), String> {
        let mut request = self.client.get(format!("{}{}", self.base, path_and_query));
        if let Some(token) = &self.token {
            request = request.bearer_auth(token);
        }
        let response = request
            .send()
            .await
            .map_err(|_| "the agent is not reachable".to_string())?;
        let status = response.status().as_u16();
        let body = response
            .text()
            .await
            .map_err(|_| "could not read the agent's reply".to_string())?;
        Ok((status, body))
    }
}

fn valid_since(value: &str) -> bool {
    let value = value.trim();
    value.len() >= 2
        && value.len() <= 8
        && value[..value.len() - 1].chars().all(|c| c.is_ascii_digit())
        && matches!(value.chars().last(), Some('s' | 'm' | 'h' | 'd'))
}

fn valid_sensor_id(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 96
        && value
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.' | ':'))
}

fn tool_listing() -> Value {
    let tools: Vec<Value> = TOOLS
        .iter()
        .map(|tool| {
            let (properties, required): (Value, Vec<&str>) = match tool.args {
                Args::None => (json!({}), vec![]),
                Args::Since => (json!({"since": {"type": "string", "description": "Look-back window, for example 15m, 2h, 1d."}}), vec![]),
                Args::SensorId => (json!({"sensor_id": {"type": "string", "description": "Sensor id from list_sensors."}}), vec!["sensor_id"]),
            };
            json!({
                "name": tool.name,
                "description": tool.description,
                "inputSchema": {"type": "object", "properties": properties, "required": required, "additionalProperties": false},
                "annotations": {"readOnlyHint": true, "destructiveHint": false, "idempotentHint": true, "openWorldHint": false}
            })
        })
        .collect();
    json!({ "tools": tools })
}

fn text_result(text: String, is_error: bool) -> Value {
    json!({"content": [{"type": "text", "text": text}], "isError": is_error})
}

fn truncate(mut body: String) -> String {
    if body.len() > MAX_RESULT_BYTES {
        let mut cut = MAX_RESULT_BYTES;
        while !body.is_char_boundary(cut) {
            cut -= 1;
        }
        body.truncate(cut);
        body.push_str("\n… truncated");
    }
    body
}

async fn call_tool<F: Fetcher>(fetcher: &F, params: &Value) -> Result<Value, (i64, String)> {
    let name = params
        .get("name")
        .and_then(Value::as_str)
        .unwrap_or_default();
    let Some(tool) = TOOLS.iter().find(|tool| tool.name == name) else {
        return Err((-32602, format!("unknown tool: {name}")));
    };
    let args = params
        .get("arguments")
        .cloned()
        .unwrap_or_else(|| json!({}));
    let path = match tool.args {
        Args::None => tool.path.to_string(),
        Args::Since => match args.get("since").and_then(Value::as_str) {
            None | Some("") => tool.path.to_string(),
            Some(since) if valid_since(since) => format!("{}?since={}", tool.path, since.trim()),
            Some(_) => {
                return Ok(text_result(
                    "since must look like 15m, 2h or 1d".into(),
                    true,
                ))
            }
        },
        Args::SensorId => match args.get("sensor_id").and_then(Value::as_str) {
            Some(id) if valid_sensor_id(id) => format!("{}/{}", tool.path, id),
            _ => {
                return Ok(text_result(
                    "sensor_id is required and may only contain letters, digits, - _ . :".into(),
                    true,
                ))
            }
        },
    };
    Ok(match fetcher.get(&path).await {
        Ok((200..=299, body)) => {
            let pretty = serde_json::from_str::<Value>(&body)
                .and_then(|v| serde_json::to_string_pretty(&v))
                .unwrap_or(body);
            text_result(truncate(pretty), false)
        }
        Ok((401 | 403, _)) => text_result(
            "the agent rejected the token: set ZYVOR_DEVICE_AGENT_TOKEN to a valid bearer token"
                .into(),
            true,
        ),
        Ok((404, _)) => text_result(
            "not available on this device (feature off or no such item)".into(),
            true,
        ),
        Ok((status, _)) => text_result(format!("the agent answered HTTP {status}"), true),
        Err(message) => text_result(message, true),
    })
}

/// Handles one JSON-RPC message. Returns `None` for notifications.
pub async fn handle<F: Fetcher>(fetcher: &F, message: &Value) -> Option<Value> {
    let id = message.get("id").cloned();
    let method = message
        .get("method")
        .and_then(Value::as_str)
        .unwrap_or_default();
    let reply = |result: Result<Value, (i64, String)>| -> Option<Value> {
        let id = id.clone()?;
        Some(match result {
            Ok(result) => json!({"jsonrpc": "2.0", "id": id, "result": result}),
            Err((code, message)) => {
                json!({"jsonrpc": "2.0", "id": id, "error": {"code": code, "message": message}})
            }
        })
    };
    match method {
        "initialize" => {
            let requested = message
                .pointer("/params/protocolVersion")
                .and_then(Value::as_str)
                .unwrap_or_default();
            let version = SUPPORTED_VERSIONS
                .iter()
                .find(|v| **v == requested)
                .unwrap_or(&SUPPORTED_VERSIONS[0]);
            reply(Ok(json!({
                "protocolVersion": version,
                "capabilities": {"tools": {"listChanged": false}},
                "serverInfo": {"name": SERVER_NAME, "version": env!("CARGO_PKG_VERSION")},
                "instructions": "Read-only access to one Zyvor edge device. Start with agent_status, run_doctor and diagnostic_findings. Nothing here changes the device."
            })))
        }
        "ping" => reply(Ok(json!({}))),
        "tools/list" => reply(Ok(tool_listing())),
        "tools/call" => {
            let params = message.get("params").cloned().unwrap_or(Value::Null);
            reply(call_tool(fetcher, &params).await)
        }
        _ if id.is_none() => None,
        _ => reply(Err((-32601, format!("method not found: {method}")))),
    }
}

/// Reads one JSON-RPC message per line from stdin and writes replies to stdout.
pub async fn serve_stdio<F: Fetcher>(fetcher: F) -> anyhow::Result<()> {
    use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
    let mut lines = BufReader::new(tokio::io::stdin()).lines();
    let mut stdout = tokio::io::stdout();
    while let Some(line) = lines.next_line().await? {
        if line.trim().is_empty() {
            continue;
        }
        let reply = match serde_json::from_str::<Value>(&line) {
            Ok(message) if message.is_array() => Some(
                json!({"jsonrpc": "2.0", "id": null, "error": {"code": -32600, "message": "batches are not supported"}}),
            ),
            Ok(message) => handle(&fetcher, &message).await,
            Err(_) => Some(
                json!({"jsonrpc": "2.0", "id": null, "error": {"code": -32700, "message": "parse error"}}),
            ),
        };
        if let Some(reply) = reply {
            stdout.write_all(reply.to_string().as_bytes()).await?;
            stdout.write_all(b"\n").await?;
            stdout.flush().await?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Mutex;

    struct Stub {
        seen: Mutex<Vec<String>>,
        reply: (u16, String),
    }
    impl Stub {
        fn ok(body: &str) -> Self {
            Self {
                seen: Mutex::new(vec![]),
                reply: (200, body.into()),
            }
        }
    }
    impl Fetcher for Stub {
        async fn get(&self, path: &str) -> Result<(u16, String), String> {
            self.seen.lock().unwrap().push(path.to_string());
            Ok(self.reply.clone())
        }
    }

    async fn call(stub: &Stub, name: &str, args: Value) -> Value {
        let message = json!({"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": name, "arguments": args}});
        handle(stub, &message).await.unwrap()
    }

    #[test]
    fn every_tool_is_a_read_only_api_route() {
        let mut names = std::collections::HashSet::new();
        for tool in TOOLS {
            assert!(names.insert(tool.name), "duplicate tool {}", tool.name);
            assert!(tool.path.starts_with("/api/v1/"), "{}", tool.path);
            for banned in [
                "refresh",
                "remediation",
                "stream",
                "snapshot",
                "support-bundle",
                "verify",
                "sample",
                "camera",
                "metrics",
            ] {
                assert!(
                    !tool.path.contains(banned),
                    "{} reaches {banned}",
                    tool.name
                );
            }
        }
    }

    #[tokio::test]
    async fn initialize_negotiates_a_supported_version() {
        let stub = Stub::ok("{}");
        let reply = handle(&stub, &json!({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2024-11-05"}})).await.unwrap();
        assert_eq!(reply["result"]["protocolVersion"], "2024-11-05");
        let reply = handle(&stub, &json!({"jsonrpc": "2.0", "id": 2, "method": "initialize", "params": {"protocolVersion": "1999-01-01"}})).await.unwrap();
        assert_eq!(reply["result"]["protocolVersion"], SUPPORTED_VERSIONS[0]);
        assert_eq!(reply["result"]["serverInfo"]["name"], SERVER_NAME);
    }

    #[tokio::test]
    async fn notifications_get_no_reply_and_unknown_methods_error() {
        let stub = Stub::ok("{}");
        assert!(handle(
            &stub,
            &json!({"jsonrpc": "2.0", "method": "notifications/initialized"})
        )
        .await
        .is_none());
        let reply = handle(
            &stub,
            &json!({"jsonrpc": "2.0", "id": 3, "method": "resources/list"}),
        )
        .await
        .unwrap();
        assert_eq!(reply["error"]["code"], -32601);
    }

    #[tokio::test]
    async fn tools_list_marks_everything_read_only() {
        let stub = Stub::ok("{}");
        let reply = handle(
            &stub,
            &json!({"jsonrpc": "2.0", "id": 1, "method": "tools/list"}),
        )
        .await
        .unwrap();
        let tools = reply["result"]["tools"].as_array().unwrap();
        assert_eq!(tools.len(), TOOLS.len());
        assert!(tools
            .iter()
            .all(|t| t["annotations"]["readOnlyHint"] == true
                && t["annotations"]["destructiveHint"] == false));
    }

    #[tokio::test]
    async fn a_call_fetches_exactly_the_mapped_path() {
        let stub = Stub::ok(r#"{"ok":true}"#);
        let reply = call(&stub, "run_doctor", json!({})).await;
        assert_eq!(reply["result"]["isError"], false);
        assert_eq!(stub.seen.lock().unwrap().as_slice(), ["/api/v1/doctor"]);
        assert!(reply["result"]["content"][0]["text"]
            .as_str()
            .unwrap()
            .contains("\"ok\": true"));
    }

    #[tokio::test]
    async fn arguments_are_validated_before_any_request() {
        let stub = Stub::ok("{}");
        for (tool, args) in [
            ("get_sensor", json!({})),
            ("get_sensor", json!({"sensor_id": "../../etc/passwd"})),
            ("get_sensor", json!({"sensor_id": "a?b=c"})),
            ("flight_recorder", json!({"since": "1h&x=1"})),
            ("flight_recorder", json!({"since": "forever"})),
        ] {
            let reply = call(&stub, tool, args).await;
            assert_eq!(reply["result"]["isError"], true, "{tool}");
        }
        assert!(stub.seen.lock().unwrap().is_empty());
        call(&stub, "get_sensor", json!({"sensor_id": "lm75-0x48"})).await;
        call(&stub, "flight_recorder", json!({"since": "15m"})).await;
        assert_eq!(
            stub.seen.lock().unwrap().as_slice(),
            ["/api/v1/sensors/lm75-0x48", "/api/v1/recorder?since=15m"]
        );
    }

    #[tokio::test]
    async fn unknown_tools_and_bad_status_are_reported_without_leaking_bodies() {
        let stub = Stub {
            seen: Mutex::new(vec![]),
            reply: (401, "secret detail".into()),
        };
        let reply = call(&stub, "nope", json!({})).await;
        assert_eq!(reply["error"]["code"], -32602);
        let reply = call(&stub, "agent_status", json!({})).await;
        let text = reply["result"]["content"][0]["text"].as_str().unwrap();
        assert_eq!(reply["result"]["isError"], true);
        assert!(text.contains("ZYVOR_DEVICE_AGENT_TOKEN") && !text.contains("secret detail"));
    }

    #[tokio::test]
    async fn large_results_are_truncated() {
        let stub = Stub::ok(&format!("\"{}\"", "x".repeat(MAX_RESULT_BYTES * 2)));
        let reply = call(&stub, "agent_status", json!({})).await;
        let text = reply["result"]["content"][0]["text"].as_str().unwrap();
        assert!(text.len() < MAX_RESULT_BYTES + 32 && text.ends_with("truncated"));
    }

    #[test]
    fn since_and_sensor_id_validation() {
        for ok in ["30s", "15m", "2h", "7d"] {
            assert!(valid_since(ok), "{ok}");
        }
        for bad in ["", "h", "2", "2w", "1h;x", "-5m", "99999999h"] {
            assert!(!valid_since(bad), "{bad}");
        }
        assert!(valid_sensor_id("lm75-0x48") && !valid_sensor_id("a/b") && !valid_sensor_id(""));
    }
}
