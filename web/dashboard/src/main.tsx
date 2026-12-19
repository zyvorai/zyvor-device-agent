// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Icon, IconTile, busTone } from './icons';
import type { IconName } from './icons';
import {
  age, AuthRequiredError, bitrate, bytes, cameraSnapshotUrl, cameraStreamUrl, consumeSse, duration,
  getCameras, getCanCaptureStatus, getCommissioning, getDoctor, getFindings, getIntegrations, getInventory,
  getPassport, getRecentCanFrames, getRecentEvents, getRecorder, getSensors, getStatus, getToken,
  previewSupportBundle, setToken, withStreamTicket
} from './api';
import type {
  AgentEvent, AgentStatus, CameraCaptureStatus, CanCaptureStatus, CanFrame, DoctorReport,
  IntegrationStatus, Inventory, SensorSample
} from './types';
import Login from './Login';
import { BoardArt, CloudArt, BusArt, Gauge, Histogram, Mark, PassportCard, Ring, Scope, Spark, SupportArt, ThermalMap, Topology } from './art';
import { useTheme } from './theme';
import './styles.css';

const demoInventory: Inventory = {
  device: { serial: 'ZY-REF-0001', vendor: 'Generic', model: 'ARM64 Edge Gateway', hostname: 'edge-gateway-01', machine_id: 'demo' },
  system: { arch: 'aarch64', kernel: '6.8.0-edge', os: 'Ubuntu 24.04 LTS', cpu_model: '8-core ARM64', cpu_cores: 8, memory_bytes: 8 * 1024 ** 3, storage_bytes: 64 * 1024 ** 3, uptime_seconds: 238401 },
  network: [
    { name: 'eth0', kind: 'ethernet', operstate: 'up', mac: '02:42:ac:11:00:02', mtu: 1500, addresses: ['192.168.10.24/24'], rx_bytes: 123456789, tx_bytes: 38765432 },
    { name: 'wlan0', kind: 'wifi', operstate: 'down', mac: '02:42:ac:11:00:03', mtu: 1500, addresses: [] },
    { name: 'can0', kind: 'can', operstate: 'up', mtu: 16, addresses: [], rx_bytes: 1048576, tx_bytes: 983040, rx_errors: 0, tx_errors: 0 }
  ],
  buses: { gpio_chips: ['gpiochip0', 'gpiochip1'], i2c: ['i2c-0', 'i2c-1'], spi: ['spidev0.0'], uart: ['ttyS0', 'ttyS1', 'ttyUSB0'], can: ['can0', 'can1'], watchdog: ['watchdog0'] },
  industrial: {
    can: [
      { name: 'can0', kind: 'physical', operstate: 'up', driver: 'm_can_platform', mtu: 16, bitrate: 500000, data_bitrate: null, can_state: 'ERROR-ACTIVE', restart_ms: 100, tx_error_counter: 0, rx_error_counter: 0, rx_bytes: 1048576, tx_bytes: 983040, rx_errors: 0, tx_errors: 0, rx_dropped: 0, tx_dropped: 0, controller_modes: [], details_source: 'iproute2+sysfs' },
      { name: 'can1', kind: 'physical', operstate: 'down', driver: 'm_can_platform', mtu: 16, bitrate: 250000, data_bitrate: null, can_state: 'STOPPED', restart_ms: 0, tx_error_counter: 0, rx_error_counter: 0, rx_bytes: 0, tx_bytes: 0, rx_errors: 0, tx_errors: 0, rx_dropped: 0, tx_dropped: 0, controller_modes: [], details_source: 'iproute2+sysfs' }
    ],
    serial: [
      { name: 'ttyS0', path: '/dev/ttyS0', driver: '8250', transport: 'soc', rs485: null },
      { name: 'ttyS1', path: '/dev/ttyS1', driver: '8250', transport: 'soc', rs485: { declared: true, source: 'config+device-tree', enabled_at_boot: true, rts_active_high: true, rx_during_tx: false, delay_before_send_ms: 0, delay_after_send_ms: 0 } },
      { name: 'ttyUSB0', path: '/dev/ttyUSB0', driver: 'ch341', transport: 'usb', rs485: null }
    ]
  },
  usb: [{ path: '1-1', vendor_id: '1a86', product_id: '7523', manufacturer: 'QinHeng', product: 'USB Serial' }],
  thermal: [{ name: 'thermal_zone0', kind: 'soc', celsius: 47.2 }],
  capabilities: ['hardware-inventory', 'system-health', 'gpio', 'i2c', 'spi', 'uart', 'can', 'watchdog', 'sensor-plugin-api']
};

const demoIntegrations: IntegrationStatus = { nodra_enabled: true, nodra_connected: true, fleet_enabled: true, fleet_projection_ready: true };
const demoSensors: SensorSample[] = [{
  sensor_id: 'cabinet-temperature', plugin: 'i2c-temperature', collected_at_unix_ms: Date.now() - 1800,
  ok: true, quality: 'good', publish_to_nodra: true, readings: [{ name: 'cabinet-temperature', kind: 'temperature', value: 31.5, unit: 'celsius' }],
  labels: { bus: '/dev/i2c-1', address: '0x48', sensor_family: 'lm75' }, raw: {}
}];
const demoDoctor: DoctorReport = { ok: true, checks: [
  { name: 'machine-id', ok: true, detail: 'demo' }, { name: 'network-up', ok: true, detail: 'eth0, can0' },
  { name: 'profile.i2c', ok: true, detail: 'minimum 1, found 2' }, { name: 'profile.can', ok: true, detail: 'minimum 1, found 2' }
] };
const demoStatus: AgentStatus = { version: '0.1.3', inventory_generation: 12, last_inventory_refresh_unix_ms: Date.now() - 900, sensor_samples_total: 4210, sensor_sample_failures: 2, event_subscribers: 1, can_capture_frames_total: 18420, can_capture_dropped_total: 0 };
const demoCapture: CanCaptureStatus = { enabled: true, interfaces: ['can0'], frames_total: 18420, dropped_total: 0, decode_errors_total: 0, history_len: 6, subscribers: 1, last_error: null };
const demoFrames: CanFrame[] = [
  { sequence: 18420, interface: 'can0', captured_at_unix_ms: Date.now() - 150, can_id: 0x18ff50e5, extended: true, remote: false, error: false, fd: false, bitrate_switch: false, error_state_indicator: false, dlc: 8, data: [0,82,0,0,0,0,0,0], data_hex: '0052000000000000' },
  { sequence: 18419, interface: 'can0', captured_at_unix_ms: Date.now() - 420, can_id: 0x0cf00400, extended: true, remote: false, error: false, fd: false, bitrate_switch: false, error_state_indicator: false, dlc: 8, data: [255,125,80,0,0,0,0,0], data_hex: 'FF7D500000000000' }
];
const demoCameras: CameraCaptureStatus[] = [];
const demoTemps = [44.1, 44.6, 45.2, 44.9, 45.8, 46.3, 46.0, 46.9, 47.4, 47.0, 47.2];

/** One bucket per minute for the last `n` minutes, newest last. */
function perMinute(items: Array<{ at_unix_ms?: unknown }>, n = 15): number[] {
  const out = new Array<number>(n).fill(0);
  const now = Date.now();
  for (const item of items) {
    if (typeof item.at_unix_ms !== 'number') continue;
    const back = Math.floor((now - item.at_unix_ms) / 60000);
    if (back >= 0 && back < n) out[n - 1 - back] += 1;
  }
  return out;
}


type Page = 'Overview' | 'Passport' | 'Timeline' | 'Interfaces' | 'Diagnostics' | 'Cloud' | 'Support';
const pages: Array<[Page, React.ReactNode]> = [
  ['Overview', <Icon name="overview" size={24} />], ['Passport', <Icon name="passport" size={24} />], ['Timeline', <Icon name="timeline" size={24} />],
  ['Interfaces', <Icon name="interfaces" size={24} />], ['Diagnostics', <Icon name="diagnostics" size={24} />], ['Cloud', <Icon name="cloud" size={24} />], ['Support', <Icon name="support" size={24} />]
];

function Dot({ on }: { on: boolean }) { return <span className={`dot ${on ? 'dot-on' : 'dot-off'}`} />; }
function StatusPill({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return <span className={`pill ${ok ? 'ok' : 'idle'}`}><Dot on={ok}/>{children}</span>;
}
function BusCard({ title, kind, values }: { title: string; kind: 'gpio' | 'i2c' | 'spi' | 'uart' | 'can' | 'usb'; values: string[] }) {
  return <div className={`card bus-card bus-card-${kind}`}><div className="card-title"><IconTile name={kind} tone={busTone[kind]} /><span>{title}</span><b>{values.length}</b></div><BusArt kind={kind} count={values.length} /><div className="chips">{values.length ? values.map(v => <span key={v}>{v}</span>) : <em>Not detected</em>}</div></div>;
}
function ReadingValue({ sample }: { sample: SensorSample }) {
  const reading = sample.readings[0];
  if (!sample.ok) return <strong className="sensor-value sensor-error">Error</strong>;
  if (!reading) return <strong className="sensor-value">Sampled</strong>;
  const rounded = Number.isInteger(reading.value) ? reading.value.toString() : reading.value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  const unit = reading.unit === 'celsius' ? '°C' : reading.unit === 'percent' ? '%' : reading.unit;
  return <strong className="sensor-value">{rounded}{unit ? ` ${unit}` : ''}</strong>;
}

function App() {
  const [theme, toggleTheme] = useTheme();
  const [page, setPage] = React.useState<Page>('Overview');
  const [inventory, setInventory] = React.useState<Inventory>(demoInventory);
  const [integrations, setIntegrations] = React.useState<IntegrationStatus>(demoIntegrations);
  const [sensors, setSensors] = React.useState<SensorSample[]>(demoSensors);
  const [doctor, setDoctor] = React.useState<DoctorReport>(demoDoctor);
  const [status, setStatus] = React.useState<AgentStatus>(demoStatus);
  const [events, setEvents] = React.useState<AgentEvent[]>([]);
  const [capture, setCapture] = React.useState<CanCaptureStatus>(demoCapture);
  const [canFrames, setCanFrames] = React.useState<CanFrame[]>(demoFrames);
  const [cameras, setCameras] = React.useState<CameraCaptureStatus[]>(demoCameras);
  const [live, setLive] = React.useState(false);
  const [streamLive, setStreamLive] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [authRequired, setAuthRequired] = React.useState(false);
  const [booted, setBooted] = React.useState(false);
  const [demo, setDemo] = React.useState(false);
  const [tempHist, setTempHist] = React.useState<number[]>(demoTemps);
  const [tokenInput, setTokenInput] = React.useState(getToken());
  const [wizard, setWizard] = React.useState(false);
  const [passport, setPassport] = React.useState<Record<string, unknown> | null>(null);
  const [findings, setFindings] = React.useState<Array<Record<string, unknown>>>([]);
  const [timeline, setTimeline] = React.useState<Array<Record<string, unknown>>>([]);
  const [bundlePreview, setBundlePreview] = React.useState<string>('');
  const [cameraUrls, setCameraUrls] = React.useState<Record<string, string>>({});

  const refresh = React.useCallback(async (): Promise<'ok' | 'auth' | 'down'> => {
    if (demo) return 'ok';
    setRefreshing(true);
    try {
      const [inv, ints, samples, checks, agent, recent, captureStatus, frames, cameraStatuses, pass, found, recorded, commissioning] = await Promise.all([
        getInventory(), getIntegrations(), getSensors(), getDoctor(), getStatus(), getRecentEvents(), getCanCaptureStatus(), getRecentCanFrames(), getCameras(),
        getPassport().catch(() => null), getFindings().catch(() => []), getRecorder('15m').catch(() => []), getCommissioning().catch(() => null)
      ]);
      setInventory(inv); setIntegrations(ints); setSensors(samples); setDoctor(checks); setStatus(agent); setEvents(recent.slice(-40)); setCapture(captureStatus); setCanFrames(frames.slice(-32)); setCameras(cameraStatuses); setPassport(pass); setFindings(found); setTimeline(recorded); setLive(true); setAuthRequired(false);
      const hottest = inv.thermal.map(z => z.celsius).filter((v): v is number => v != null).sort((a, b) => b - a)[0];
      if (hottest != null) setTempHist(history => [...(live ? history : []), hottest].slice(-30));
      if (commissioning?.needsWizard && window.localStorage.getItem('zyvor-wizard-dismissed') !== '1') setWizard(true);
      return 'ok';
    } catch (error) {
      setLive(false);
      const needsAuth = error instanceof AuthRequiredError;
      setAuthRequired(needsAuth);
      return needsAuth ? 'auth' : 'down';
    }
    finally { setRefreshing(false); setBooted(true); }
  }, [demo, live]);

  const saveToken = React.useCallback((value: string) => {
    setToken(value.trim());
    setTokenInput(value.trim());
    refresh();
  }, [refresh]);

  const signIn = React.useCallback(async (value: string) => {
    setToken(value.trim());
    setTokenInput(value.trim());
    return (await refresh()) === 'ok';
  }, [refresh]);

  const signOut = React.useCallback(() => {
    setToken('');
    setTokenInput('');
    setLive(false);
    setAuthRequired(true);
  }, []);

  React.useEffect(() => {
    // Standard fetch-on-mount: refresh() sets a "refreshing" flag synchronously
    // before its first await, which is what the lint rule below flags - the
    // actual data-driven state updates all happen after the async API calls.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  React.useEffect(() => {
    if (authRequired || demo) return;
    const controller = new AbortController();
    consumeSse('/api/v1/events', (_event, data) => {
      try {
        const event = JSON.parse(data) as AgentEvent;
        setEvents(current => [...current.slice(-39), event]);
        setStreamLive(true);
        if (event.kind === 'inventory.changed' || event.kind === 'sensor.sample' || event.kind.startsWith('nodra.')) refresh();
      } catch { /* ignore malformed event */ }
    }, controller.signal).catch(() => setStreamLive(false));
    return () => controller.abort();
  }, [refresh, authRequired, demo, tokenInput]);

  React.useEffect(() => {
    if (!capture.enabled || authRequired || demo) return;
    const controller = new AbortController();
    consumeSse('/api/v1/can/frames/stream', (event, data) => {
      if (event !== 'can.frame') return;
      try {
        const frame = JSON.parse(data) as CanFrame;
        setCanFrames(current => [...current.slice(-31), frame]);
      } catch { /* ignore malformed frame */ }
    }, controller.signal).catch(() => undefined);
    return () => controller.abort();
  }, [capture.enabled, authRequired, demo, tokenInput]);

  React.useEffect(() => {
    let cancel = false;
    Promise.all(cameras.map(async (camera) => [camera.id, await withStreamTicket(cameraStreamUrl(camera.id))] as const))
      .then((pairs) => { if (!cancel) setCameraUrls(Object.fromEntries(pairs)); })
      .catch(() => undefined);
    return () => { cancel = true; };
  }, [cameras, tokenInput]);

  if (authRequired && !demo) {
    return <Login initialToken={getToken()} onSubmit={signIn} onDemo={() => { setDemo(true); setAuthRequired(false); setBooted(true); }} theme={theme} onToggleTheme={toggleTheme} />;
  }
  if (!booted) return <div className="splash" role="status" aria-label="Connecting"><Mark size={58} /><span>Connecting…</span></div>;

  const temp = inventory.thermal.map(z => z.celsius).filter((v): v is number => v != null).sort((a, b) => b - a)[0];
  const busGroups: Array<[string, number]> = [
    ['GPIO', inventory.buses.gpio_chips.length], ['I²C', inventory.buses.i2c.length], ['SPI', inventory.buses.spi.length],
    ['UART', inventory.buses.uart.length], ['CAN', inventory.buses.can.length]
  ];
  const busCount = busGroups.reduce((sum, [, n]) => sum + n, 0);
  const checksOk = doctor.checks.filter(c => c.ok).length;
  const checksTotal = doctor.checks.length;
  const ports = {
    eth: inventory.network.some(n => n.kind === 'ethernet' && n.operstate === 'up'),
    can: inventory.buses.can.length > 0, usb: inventory.usb.length > 0, uart: inventory.buses.uart.length > 0,
    wifi: inventory.network.some(n => n.kind === 'wifi' && n.operstate === 'up')
  };
  const feed = (timeline.length ? timeline : events) as Array<Record<string, unknown>>;
  const minutes = perMinute(feed as Array<{ at_unix_ms?: unknown }>);
  const mode = demo || !live ? 'Preview · demo data' : authRequired ? 'Authentication required' : streamLive ? 'Live device' : 'API live';
  const links = {
    left: [
      { label: 'Ethernet', ok: ports.eth }, { label: 'Wi-Fi', ok: ports.wifi }, { label: 'CAN', ok: inventory.network.some(n => n.kind === 'can' && n.operstate === 'up') }, { label: 'USB', ok: ports.usb }
    ],
    right: [{ label: 'Nodra', ok: integrations.nodra_connected }, { label: 'Fleet', ok: integrations.fleet_projection_ready }]
  };
  const maxIO = Math.max(1, ...inventory.network.map(n => Math.max(n.rx_bytes ?? 0, n.tx_bytes ?? 0)));

  return <div className="shell">
    <header className="appbar">
      <div className="appbar-brand"><Mark size={32} /><b>Device Agent</b></div>
      <div className="appbar-right">
        <StatusPill ok={live && !demo}>{mode}</StatusPill>
        <span className="serial">{inventory.device.serial}</span>
        <button className="icon-btn" onClick={() => refresh()} aria-label="Refresh" title="Refresh"><Icon name="refresh" size={18} className={refreshing ? 'spin' : ''} /></button>
        <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title="Theme">{theme === 'dark' ? <Icon name="sun" size={18} /> : <Icon name="moon" size={18} />}</button>
        {(getToken() || demo) && <button className="icon-btn" onClick={demo ? () => { setDemo(false); setBooted(false); refresh(); } : signOut} aria-label={demo ? 'Leave demo' : 'Sign out'} title={demo ? 'Leave demo' : 'Sign out'}><Icon name="signout" size={18} /></button>}
      </div>
    </header>

    <nav className="dock" aria-label="Sections">
      {pages.map(([name, icon]) => <button key={name} className={page === name ? 'active' : ''} onClick={() => setPage(name)} aria-label={name} aria-current={page === name ? 'page' : undefined}>{icon}<span className="tip">{name}</span></button>)}
    </nav>

    <main>
      <div className="page-head"><span className="eyebrow">{inventory.device.vendor} · {inventory.system.arch}</span><h1>{page}</h1></div>

      {wizard && <section className="card notice" role="dialog" aria-label="First run">
        <div><span className="eyebrow">FIRST RUN</span><h3>Commission this device without editing TOML first</h3><p className="muted">Review the Overview, then set a bearer token or enroll with Fleet. Minew silicon is not certified until a physical HIL run is signed.</p></div>
        <button type="button" className="btn-primary" onClick={() => { window.localStorage.setItem('zyvor-wizard-dismissed', '1'); setWizard(false); }}>Continue</button>
      </section>}

      {page === 'Overview' && <>
        <section className="hero card">
          <div className="hero-copy"><span className="eyebrow">TRUSTED HARDWARE PASSPORT</span><h2>{inventory.device.model}</h2><p>{inventory.device.hostname} reports health, identity, Fleet and Nodra status for remote diagnosis.</p><div className="hero-pills"><StatusPill ok={doctor.ok}>Healthy</StatusPill><StatusPill ok={integrations.nodra_connected}>Nodra</StatusPill><StatusPill ok={integrations.fleet_projection_ready}>Fleet</StatusPill><StatusPill ok={Boolean(passport?.signature)}>Passport signed</StatusPill></div></div>
          <div className="hero-art"><BoardArt ports={ports} /></div>
        </section>

        <section className="tiles">
          <div className="tile"><span className="tile-label">Health</span><div className="tile-body"><Ring value={checksTotal ? checksOk / checksTotal : 0} label={`${checksOk}/${checksTotal}`} tone={doctor.ok ? 'ok' : 'warn'} /></div><small>{doctor.ok ? 'All checks passing' : `${checksTotal - checksOk} check${checksTotal - checksOk === 1 ? '' : 's'} failing`}</small></div>
          <div className="tile"><span className="tile-label">Temperature</span><div className="tile-body gauge-wrap"><Gauge value={temp ?? null} /><strong className="gauge-value">{temp == null ? '—' : `${temp.toFixed(1)}°C`}</strong></div><Spark data={tempHist} width={190} height={34} /></div>
          <div className="tile"><span className="tile-label">Uptime</span><strong className="tile-big">{duration(inventory.system.uptime_seconds)}</strong><div className="cores" aria-label={`${inventory.system.cpu_cores} CPU cores`}>{Array.from({ length: Math.min(inventory.system.cpu_cores, 32) }).map((_, i) => <i key={i} />)}</div><small>{inventory.system.cpu_cores} cores · {bytes(inventory.system.memory_bytes)} RAM · {bytes(inventory.system.storage_bytes)} disk</small></div>
          <div className="tile"><span className="tile-label">Interfaces</span><strong className="tile-big">{busCount}</strong><div className="stack" role="img" aria-label="Interfaces by type">{busGroups.map(([name, n]) => n > 0 && <i key={name} style={{ flexGrow: n }} className={`seg seg-${name === 'I²C' ? 'i2c' : name.toLowerCase()}`} title={`${name} ${n}`} />)}</div><small>{busGroups.filter(([, n]) => n > 0).map(([name, n]) => `${name} ${n}`).join(' · ')} · {sensors.filter(s => s.ok).length} sensors ok</small></div>
        </section>

        <section className="duo">
          <div className="card"><div className="section-head"><div><span className="eyebrow">NETWORK</span><h3>Traffic by interface</h3></div><Icon name="wifi" /></div>{inventory.network.map(n => <div className="net-row" key={n.name}><div className="net-name"><Dot on={n.operstate === 'up'}/><b>{n.name}</b><span>{n.kind}</span></div><div className="net-bars"><div><i style={{ width: `${Math.max(2, ((n.rx_bytes ?? 0) / maxIO) * 100)}%` }} /><small>RX {bytes(n.rx_bytes)}</small></div><div><i className="tx" style={{ width: `${Math.max(2, ((n.tx_bytes ?? 0) / maxIO) * 100)}%` }} /><small>TX {bytes(n.tx_bytes)}</small></div></div></div>)}</div>
          <div className="card"><div className="section-head"><div><span className="eyebrow">ACTIVITY</span><h3>Last 15 minutes</h3></div><Icon name="activity" /></div><Histogram buckets={minutes} />{feed.length ? <div className="mini-feed">{feed.slice(-5).reverse().map((event, index) => <div key={`${String(event.kind)}-${index}`}><Dot on={!String(event.kind).includes('disconnected')}/><b>{String(event.kind)}</b><span>{typeof event.at_unix_ms === 'number' ? age(event.at_unix_ms as number) : ''}</span></div>)}</div> : <p className="muted">No events yet. They appear here as the agent observes changes.</p>}</div>
        </section>
        <section className="strip"><div><b>{status.sensor_samples_total.toLocaleString()}</b><span>sensor samples</span></div><div><b>{status.sensor_sample_failures}</b><span>sample failures</span></div><div><b>{status.can_capture_frames_total.toLocaleString()}</b><span>CAN frames</span></div><div><b>{status.inventory_generation}</b><span>inventory generation</span></div><div><b>{status.event_subscribers}</b><span>event subscribers</span></div></section>
      </>}

      {page === 'Passport' && <section className="content-grid">
        <div className="card wide passport-hero"><PassportCard id={String(passport?.deviceId || inventory.device.serial)} model={inventory.device.model} serial={inventory.device.serial} signed={Boolean(passport?.signature)} firmware={typeof passport?.firmware === 'string' ? passport.firmware : undefined} />
          <div className="passport-facts"><span className="eyebrow">DEVICE PASSPORT</span><h2>{String(passport?.deviceId || inventory.device.serial)}</h2><p className="muted">Hardware identity, firmware, TPM policy and qualification for Fleet, Yard and support.</p>
            <div className="facts">{([['shield', 'Signature', passport?.signature ? 'present' : 'none'], ['lock', 'TPM', String(passport?.tpm ?? 'unknown')], ['cpu', 'Machine id', inventory.device.machine_id], ['clock', 'Uptime', duration(inventory.system.uptime_seconds)]] as Array<[IconName, string, string]>).map(([icon, label, value]) => <div key={label}><IconTile name={icon} tone={label === 'Signature' ? 'green' : 'orange'} size={34} /><span>{label}</span><b>{value}</b></div>)}</div>
          </div>
        </div>
        <div className="card wide"><span className="eyebrow">PASSPORT JSON</span><pre className="mono">{passport ? JSON.stringify(passport, null, 2) : 'Passport unavailable'}</pre></div></section>}

      {page === 'Timeline' && <section className="diagnostic-layout"><div className="card event-card wide"><div className="section-head"><div><span className="eyebrow">FLIGHT RECORDER</span><h3>Last 15 minutes</h3></div><Icon name="activity" /></div><Scope buckets={minutes} /><div className="event-list">{(timeline.length ? timeline : events).slice().reverse().map((event, index) => <div className="event-row" key={`${String(event.kind)}-${index}`}><Dot on={!String(event.kind).includes('disconnected')}/><div><b>{String(event.kind)}</b><span>{typeof event.at_unix_ms === 'number' ? age(event.at_unix_ms as number) : ''}</span></div></div>)}</div></div></section>}

      {page === 'Interfaces' && <section className="content-grid">
        <div className="card wide topo-card"><div className="section-head"><div><span className="eyebrow">CONNECTIVITY</span><h3>How this device is connected</h3></div><Icon name="network" /></div><Topology left={links.left} right={links.right} /></div>
        <BusCard title="GPIO" kind="gpio" values={inventory.buses.gpio_chips}/>
        <BusCard title="I²C" kind="i2c" values={inventory.buses.i2c}/>
        <BusCard title="SPI" kind="spi" values={inventory.buses.spi}/>
        <BusCard title="UART / Serial" kind="uart" values={inventory.buses.uart}/>
        <BusCard title="CAN" kind="can" values={inventory.buses.can}/>
        <BusCard title="USB" kind="usb" values={inventory.usb.map(u => `${u.product || 'USB device'} · ${u.path}`)}/>
        <div className="card wide"><div className="section-head"><div><span className="eyebrow">NETWORK</span><h3>Interfaces</h3></div><Icon name="wifi" /></div>{inventory.network.map(n => <div className="network-row network-rich" key={n.name}><div><Dot on={n.operstate === 'up'}/><b>{n.name}</b><span>{n.kind}</span><span>{n.addresses?.join(' · ') || 'no address'}</span></div><div><span>RX {bytes(n.rx_bytes)}</span><span>TX {bytes(n.tx_bytes)}</span><b>{n.operstate}</b></div></div>)}</div>
        <div className="card wide"><div className="section-head"><div><span className="eyebrow">CAN HEALTH</span><h3>{capture.enabled ? 'Capture running' : 'Capture off'}</h3></div><StatusPill ok={capture.enabled && !capture.last_error}>{capture.enabled ? 'RX only' : 'off'}</StatusPill></div>{inventory.industrial.can.map(can => <div className="io-line" key={can.name}><span>{can.name}</span><b>{can.can_state || can.operstate} · {bitrate(can.bitrate)}</b></div>)}<div className="can-frame-list">{canFrames.slice(-6).reverse().map(frame => <div className="can-frame-row" key={`${frame.interface}-${frame.sequence}`}><span>{frame.interface}</span><code>{frame.data_hex || '—'}</code><small>{age(frame.captured_at_unix_ms)}</small></div>)}</div></div>
        <div className="card wide"><div className="section-head"><div><span className="eyebrow">SENSORS</span><h3>{sensors.length} {sensors.length === 1 ? 'sample' : 'samples'}</h3></div><Icon name="thermo" /></div>{sensors.length ? sensors.map(sample => <div className="io-line" key={sample.sensor_id}><span>{sample.sensor_id}</span><b>{sample.ok ? sample.quality : 'failed'}</b></div>) : <p className="muted">No sensor plugins have reported yet.</p>}</div>
        <div className="card wide"><div className="section-head"><div><span className="eyebrow">CAMERAS</span><h3>{cameras.length} devices</h3></div><Icon name="camera" /></div>{cameras.length ? cameras.map(camera => <article key={camera.id}><StatusPill ok={camera.capturing}>{camera.id}</StatusPill>{camera.capturing ? <img className="camera-stream" src={cameraUrls[camera.id] || cameraStreamUrl(camera.id)} alt={camera.id}/> : <a className="link-button" href={cameraSnapshotUrl(camera.id)} target="_blank" rel="noreferrer">Snapshot</a>}</article>) : <p className="muted">No cameras configured.</p>}</div>
      </section>}

      {page === 'Diagnostics' && <><section className="duo diag-top"><div className="card"><div className="section-head"><div><span className="eyebrow">THERMAL</span><h3>{temp == null ? 'No thermal zone' : `${temp.toFixed(1)}°C hottest`}</h3></div><Icon name="thermo" /></div><ThermalMap zones={inventory.thermal} /></div><div className="card checks-card"><div className="section-head"><div><span className="eyebrow">DOCTOR</span><h3>{checksOk} of {checksTotal} checks passing</h3></div><Icon name="shield" /></div><div className="checks-body"><Ring value={checksTotal ? checksOk / checksTotal : 0} label={`${checksOk}/${checksTotal}`} tone={doctor.ok ? 'ok' : 'warn'} size={128} /><ul>{doctor.checks.map(c => <li key={c.name} className={c.ok ? 'ok' : 'bad'}><Icon name={c.ok ? 'check' : 'alert'} size={16} />{c.name}</li>)}</ul></div></div></section><section className="diagnostic-layout"><div className="terminal card"><div className="terminal-head"><div className="lights"><i/><i/><i/></div><span>zyvor-device-agent doctor</span></div><pre>{doctor.checks.map(check => `${check.ok ? '✓' : '✕'} ${check.name.padEnd(22)} ${check.detail}`).join('\n') || 'No diagnostic checks returned.'}</pre></div><div className="card event-card"><div className="section-head"><div><span className="eyebrow">FINDINGS</span><h3>{findings.length || 'None'}</h3></div><Icon name="activity" /></div>{findings.length ? findings.map((finding, index) => <div className="event-row" key={index}><div><b>{String(finding.observation)}</b><span>{String(finding.confidence)}</span><p className="muted">{Array.isArray(finding.likelyCauses) ? (finding.likelyCauses as string[]).join(', ') : ''}</p></div></div>) : <p className="muted">No rules matched. Edge AI inference remains not-configured.</p>}</div></section></>}

      {page === 'Cloud' && <section className="content-grid">
        <div className="card wide cloud-intro"><span className="eyebrow">CLOUD</span><h2>{integrations.nodra_connected && integrations.fleet_projection_ready ? 'Connected to the cloud' : 'Cloud links need attention'}</h2><p className="muted">Where this device reports to. The agent works on its own; these links are optional.</p></div>
        {([
          ['Nodra', 'MQTT telemetry and events', integrations.nodra_enabled, integrations.nodra_connected, 'nodra_connected', 'Enable Nodra in the agent config to publish telemetry.', 'Enabled but not connected. Check the broker address, credentials and network.'],
          ['Fleet', 'Signed inventory for fleet management', integrations.fleet_enabled, integrations.fleet_projection_ready, 'fleet_projection_ready', 'Enable the Fleet projection in the agent config.', 'Enabled but the projection is not ready. Check the passport and enrollment.']
        ] as Array<[string, string, boolean, boolean, string, string, string]>).map(([name, what, enabled, ready, key, offHelp, waitHelp]) => {
          const state = !enabled ? 'off' : ready ? 'connected' : 'connecting';
          return <div className="card cloud-card" key={name}><div className="card-title"><IconTile name={state === 'off' ? 'cloudoff' : 'cloud'} tone={state === 'connected' ? 'green' : state === 'off' ? 'orange' : 'blue'} /><span>{name}</span><b className={`cstate cs-${state}`}>{state === 'off' ? 'Off' : state === 'connected' ? 'Connected' : 'Connecting'}</b></div><CloudArt state={state} label={name} /><p>{what}</p><p className="muted small">{state === 'off' ? offHelp : state === 'connecting' ? waitHelp : 'Reporting normally.'}</p><code className="muted small">{key}: {String(ready)}</code></div>;
        })}
        <div className="card wide cloud-note"><IconTile name="upload" tone="purple" /><div><b>Not reported yet</b><p className="muted">The agent does not yet expose the last upload time, the queue of unsent data or the last error, so they are not shown here rather than guessed.</p></div></div>
      </section>}
      {page === 'Support' && <section className="content-grid"><div className="card wide"><div className="support-art-wrap"><SupportArt /></div><span className="eyebrow">SUPPORT BUNDLE</span><h2>Redacted evidence for remote diagnosis</h2><p className="muted">Preview the manifest before export. Secrets, IPs, MACs and hostnames are redacted by default.</p><button type="button" onClick={() => previewSupportBundle().then((manifest) => setBundlePreview(JSON.stringify(manifest, null, 2))).catch((error) => setBundlePreview(String(error)))}>Preview manifest</button><pre className="mono">{bundlePreview || 'Click preview to inspect the signed manifest.'}</pre></div>
        <div className="card"><span className="eyebrow">AUTHENTICATION</span><h3>Bearer token</h3><form className="auth-banner-form" onSubmit={(event) => { event.preventDefault(); saveToken(tokenInput); }}><input type="password" placeholder="Bearer token" value={tokenInput} onChange={(event) => setTokenInput(event.target.value)} aria-label="Bearer token" /><button type="submit">Save</button></form>{getToken() && <button className="link-button" onClick={() => saveToken('')}>Clear stored token</button>}</div></section>}
    </main>
  </div>;
}

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
