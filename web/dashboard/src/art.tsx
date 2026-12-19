// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import React from 'react';

/** The Device Agent mark: a chip with pins, on an orange squircle. */
export function Mark({ size = 36 }: { size?: number }) {
  const id = React.useId();
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Zyvor Device Agent" className="mark">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9a3d" /><stop offset="1" stopColor="#f0500a" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".34" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#${id}g)`} />
      <rect width="48" height="48" rx="12" fill={`url(#${id}s)`} />
      <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <rect x="14" y="14" width="20" height="20" rx="4.5" fill="#fff" fillOpacity=".16" />
        <path d="M19 9v5M24 9v5M29 9v5M19 34v5M24 34v5M29 34v5M9 19h5M9 24h5M9 29h5M34 19h5M34 24h5M34 29h5" />
      </g>
      <path d="M20 20.5h8l-8 7h8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/** Top-down board illustration. Ports light up from the real inventory. */
export function BoardArt({ ports }: { ports: { eth: boolean; can: boolean; usb: boolean; uart: boolean; wifi: boolean } }) {
  const id = React.useId();
  const lit = (on: boolean) => (on ? 'port on' : 'port');
  return (
    <svg className="board-art" viewBox="0 0 440 340" role="img" aria-label="Edge gateway board with active interfaces highlighted">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--board-a)" /><stop offset="1" stopColor="var(--board-b)" /></linearGradient>
        <radialGradient id={`${id}glow`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ff7a1a" stopOpacity=".55" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b2b30" /><stop offset="1" stopColor="#101013" /></linearGradient>
      </defs>
      <ellipse cx="220" cy="170" rx="210" ry="150" fill={`url(#${id}glow)`} className="board-glow" />
      <g transform="translate(40 40)">
        <rect x="0" y="0" width="360" height="260" rx="26" fill={`url(#${id}b)`} stroke="var(--board-edge)" strokeWidth="1.5" />
        <rect x="8" y="8" width="344" height="244" rx="20" fill="none" stroke="var(--board-edge)" strokeOpacity=".5" strokeDasharray="3 6" />
        {/* traces */}
        <g className="traces" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M170 130H110V70H40" /><path d="M170 150H96V196H40" /><path d="M250 120H312V60H360" />
          <path d="M250 140H330V186H360" /><path d="M210 190V232H150" /><path d="M230 190V232H300" />
          <path d="M170 110H132V40H88" /><path d="M250 160H288V216H340" />
        </g>
        <g className="pulses" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M170 130H110V70H40" /><path d="M250 120H312V60H360" /><path d="M210 190V232H150" /><path d="M250 140H330V186H360" />
        </g>
        {/* SoC */}
        <rect x="168" y="98" width="84" height="84" rx="14" fill={`url(#${id}d)`} stroke="rgba(255,255,255,.14)" />
        <rect x="180" y="110" width="60" height="60" rx="9" fill="none" stroke="#ff8a2a" strokeOpacity=".7" />
        <text x="210" y="147" textAnchor="middle" className="chip-text">ARM64</text>
        {/* memory */}
        <rect x="84" y="108" width="40" height="64" rx="7" fill={`url(#${id}d)`} stroke="rgba(255,255,255,.1)" />
        <rect x="296" y="108" width="40" height="64" rx="7" fill={`url(#${id}d)`} stroke="rgba(255,255,255,.1)" />
        {/* connectors */}
        <g className={lit(ports.eth)}><rect x="-6" y="52" width="46" height="36" rx="6" /><text x="17" y="74" textAnchor="middle">ETH</text></g>
        <g className={lit(ports.usb)}><rect x="-6" y="170" width="46" height="36" rx="6" /><text x="17" y="192" textAnchor="middle">USB</text></g>
        <g className={lit(ports.can)}><rect x="320" y="42" width="46" height="36" rx="6" /><text x="343" y="64" textAnchor="middle">CAN</text></g>
        <g className={lit(ports.uart)}><rect x="320" y="168" width="46" height="36" rx="6" /><text x="343" y="190" textAnchor="middle">UART</text></g>
        <g className={lit(ports.wifi)}><rect x="124" y="222" width="52" height="28" rx="6" /><text x="150" y="240" textAnchor="middle">WLAN</text></g>
        <g className="port on"><rect x="278" y="222" width="52" height="28" rx="6" /><text x="304" y="240" textAnchor="middle">GPIO</text></g>
        {/* header pins */}
        <g className="pins">{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={60 + i * 9} cy="20" r="2.2" />)}</g>
        <circle cx="26" cy="236" r="4" className="led" /><circle cx="40" cy="236" r="4" className="led led-b" />
      </g>
    </svg>
  );
}

/** Radial progress. `value` in 0..1. */
export function Ring({ value, size = 92, label, tone = 'ok' }: { value: number; size?: number; label: string; tone?: 'ok' | 'warn' | 'bad' }) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <svg className={`ring ring-${tone}`} width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="9" />
      <circle className="ring-bar" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="9" strokeLinecap="round"
        strokeDasharray={`${c * v} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" className="ring-text">{label}</text>
    </svg>
  );
}

/** A half-circle gauge for temperature. */
export function Gauge({ value, min = 20, max = 100, unit = '°C' }: { value: number | null; min?: number; max?: number; unit?: string }) {
  const w = 160, h = 96, r = 66, cx = w / 2, cy = 84;
  const frac = value == null ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)));
  const a = Math.PI * (1 - frac);
  const x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
  const tone = frac > 0.8 ? 'bad' : frac > 0.6 ? 'warn' : 'ok';
  return (
    <svg className={`gauge gauge-${tone}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={value == null ? 'No temperature' : `${value.toFixed(1)} ${unit}`}>
      <path className="gauge-track" d={`M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" strokeWidth="10" strokeLinecap="round" />
      {value != null && frac > 0.01 && <path className="gauge-bar" d={`M${cx - r} ${cy}A${r} ${r} 0 0 1 ${x} ${y}`} fill="none" strokeWidth="10" strokeLinecap="round" />}
      {value != null && <circle className="gauge-knob" cx={x} cy={y} r="6" />}
    </svg>
  );
}

/** Sparkline with a soft area fill. */
export function Spark({ data, width = 160, height = 44 }: { data: number[]; width?: number; height?: number }) {
  const id = React.useId();
  if (data.length < 2) return <svg className="spark" width={width} height={height} aria-hidden="true" />;
  const lo = Math.min(...data), hi = Math.max(...data);
  const span = hi - lo || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - 4 - ((v - lo) / span) * (height - 10)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return (
    <svg className="spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".32" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
      <path d={`${line}L${width} ${height}L0 ${height}Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Bars over time, newest on the right. */
export function Histogram({ buckets, height = 70 }: { buckets: number[]; height?: number }) {
  const max = Math.max(1, ...buckets);
  return (
    <div className="histo" style={{ height }} role="img" aria-label="Events per minute">
      {buckets.map((n, i) => <i key={i} style={{ height: `${Math.max(6, (n / max) * 100)}%` }} className={n ? 'has' : ''} title={`${n}`} />)}
    </div>
  );
}

/** Spot illustration for empty or locked states. */
export function SpotArt({ kind }: { kind: 'lock' | 'chip' | 'doc' }) {
  const glyph = kind === 'lock'
    ? <><rect x="-16" y="-6" width="32" height="26" rx="7" /><path d="M-9 -6v-7a9 9 0 0 1 18 0v7" fill="none" /></>
    : kind === 'doc'
      ? <><rect x="-14" y="-18" width="28" height="36" rx="6" /><path d="M-7 -6h14M-7 2h14M-7 10h8" fill="none" /></>
      : <><rect x="-15" y="-15" width="30" height="30" rx="7" /><path d="M-6 -22v7M0 -22v7M6 -22v7M-6 15v7M0 15v7M6 15v7" fill="none" /></>;
  return (
    <svg className="spot" width="132" height="132" viewBox="-66 -66 132 132" aria-hidden="true">
      <circle r="58" className="spot-disc" /><circle r="58" fill="none" className="spot-ring" />
      <g className="spot-glyph" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{glyph}</g>
      <circle cx="40" cy="-38" r="5" className="spot-dot" />
    </svg>
  );
}

/* ------------------------------------------------------------------ bus signal art */

type Bus = 'gpio' | 'i2c' | 'spi' | 'uart' | 'can' | 'usb';

/** Square wave from a bit string, drawn on a 0..w grid between yHigh and yLow. */
function square(bits: string, x0: number, w: number, yHigh: number, yLow: number): string {
  const step = w / bits.length;
  let d = '';
  let prev = '';
  for (let i = 0; i < bits.length; i += 1) {
    const y = bits[i] === '1' ? yHigh : yLow;
    const x = x0 + i * step;
    d += i === 0 ? `M${x} ${y}` : prev !== bits[i] ? `L${x} ${prev === '1' ? yHigh : yLow}L${x} ${y}` : '';
    prev = bits[i];
  }
  return `${d}L${x0 + w} ${bits[bits.length - 1] === '1' ? yHigh : yLow}`;
}

/** A small signal illustration for each bus: pins for GPIO, waveforms for the serial buses. `count` is how many controllers or devices exist. */
export function BusArt({ kind, count }: { kind: Bus; count: number }) {
  const on = count > 0;
  const lines: Array<{ d: string; cls?: string }> = [];
  let extra: React.ReactNode;
  if (kind === 'i2c') {
    lines.push({ d: square('1010011010110010', 36, 158, 14, 26), cls: 'sig-a' }, { d: square('1101001011001101', 36, 158, 36, 48), cls: 'sig-b' });
    extra = <><text x="2" y="24" className="sig-label">SCL</text><text x="2" y="46" className="sig-label">SDA</text></>;
  } else if (kind === 'spi') {
    lines.push({ d: square('10101010101010101', 36, 158, 8, 16), cls: 'sig-a' }, { d: square('11001010011010011', 36, 158, 20, 28), cls: 'sig-b' }, { d: square('10011100101100110', 36, 158, 32, 40), cls: 'sig-b' }, { d: square('11000000000000011', 36, 158, 44, 52), cls: 'sig-c' });
    extra = <><text x="2" y="14" className="sig-label">CLK</text><text x="2" y="26" className="sig-label">MOSI</text><text x="2" y="38" className="sig-label">MISO</text><text x="2" y="50" className="sig-label">CS</text></>;
  } else if (kind === 'uart') {
    lines.push({ d: square('1110101100111011101', 36, 158, 14, 44), cls: 'sig-a' });
    extra = <><text x="2" y="22" className="sig-label">TX</text><text x="38" y="58" className="sig-label">start</text><text x="92" y="58" className="sig-label">8 data bits</text><text x="168" y="58" className="sig-label">stop</text></>;
  } else if (kind === 'can') {
    lines.push({ d: square('1100101110010110', 36, 158, 12, 26), cls: 'sig-a' }, { d: square('1100101110010110'.replace(/./g, (c) => (c === '1' ? '0' : '1')), 36, 158, 36, 50), cls: 'sig-b' });
    extra = <><text x="2" y="22" className="sig-label">CAN_H</text><text x="2" y="46" className="sig-label">CAN_L</text></>;
  } else if (kind === 'usb') {
    lines.push({ d: square('1011010011101011', 36, 158, 14, 26), cls: 'sig-a' }, { d: square('0100101100010100', 36, 158, 36, 48), cls: 'sig-b' });
    extra = <><text x="2" y="24" className="sig-label">D+</text><text x="2" y="46" className="sig-label">D−</text></>;
  } else {
    // GPIO: a 2 x 10 pin header, the first `count` columns lit.
    const lit = Math.min(10, Math.max(count * 3, count ? 2 : 0));
    extra = (
      <g>
        <rect x="14" y="10" width="172" height="40" rx="8" className="hdr" />
        {Array.from({ length: 20 }).map((_, i) => {
          const col = Math.floor(i / 2);
          return <circle key={i} cx={30 + col * 16.5} cy={i % 2 ? 40 : 20} r="3.6" className={col < lit ? 'pin on' : 'pin'} />;
        })}
      </g>
    );
  }
  return (
    <svg className={`bus-art bus-${kind}${on ? ' on' : ''}`} viewBox="0 0 200 60" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${kind.toUpperCase()} signal illustration`}>
      <g className="sig-grid">{[50, 100, 150].map((x) => <path key={x} d={`M${x} 0V60`} />)}</g>
      {lines.map((l, i) => <path key={i} d={l.d} className={`sig ${l.cls ?? ''}`} fill="none" strokeLinejoin="round" />)}
      {extra}
    </svg>
  );
}

/* ------------------------------------------------------------------ thermal map */

/** Board outline with a heat blob per thermal zone. Position is illustrative: zones are spread across the board. */
export function ThermalMap({ zones }: { zones: Array<{ name: string; celsius?: number | null }> }) {
  const id = React.useId();
  const spots = [[150, 90], [260, 120], [120, 160], [290, 70], [200, 150], [80, 90]];
  return (
    <svg className="thermal" viewBox="0 0 360 220" role="img" aria-label="Thermal map of the board">
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
        <clipPath id={`${id}c`}><rect x="14" y="14" width="332" height="192" rx="22" /></clipPath>
      </defs>
      <rect x="14" y="14" width="332" height="192" rx="22" className="thermal-board" />
      <g clipPath={`url(#${id}c)`}>
        <g filter={`url(#${id}b)`}>
          {zones.map((z, i) => {
            const t = z.celsius ?? 25;
            const k = Math.max(0, Math.min(1, (t - 25) / 60));
            const [cx, cy] = spots[i % spots.length];
            return <circle key={z.name} cx={cx} cy={cy} r={34 + k * 30} className={k > 0.66 ? 'heat-hot' : k > 0.4 ? 'heat-warm' : 'heat-cool'} opacity={0.5 + k * 0.45} />;
          })}
        </g>
        <g className="thermal-grid">{Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${14 + i * 48} 14V206`} />)}{Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M14 ${14 + i * 48}H346`} />)}</g>
      </g>
      {zones.map((z, i) => {
        const [cx, cy] = spots[i % spots.length];
        return <g key={z.name}><circle cx={cx} cy={cy} r="4" className="thermal-dot" /><text x={cx + 9} y={cy + 4} className="thermal-label">{z.celsius == null ? '—' : `${z.celsius.toFixed(0)}°`} {z.name.replace('thermal_zone', 'zone ')}</text></g>;
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ connectivity topology */

type Link = { label: string; ok: boolean };

/** Device in the middle; the physical links on the left, the platforms it reports to on the right. */
export function Topology({ left, right }: { left: Link[]; right: Link[] }) {
  const h = 230, cx = 210, cy = h / 2;
  const place = (n: number, i: number) => (n === 1 ? cy : 36 + (i * (h - 72)) / (n - 1));
  return (
    <svg className="topo" viewBox={`0 0 420 ${h}`} role="img" aria-label="Connectivity map">
      <g className="topo-links">
        {left.map((l, i) => <path key={`l${l.label}`} d={`M92 ${place(left.length, i)}C150 ${place(left.length, i)} 150 ${cy} ${cx - 34} ${cy}`} className={l.ok ? 'on' : ''} />)}
        {right.map((l, i) => <path key={`r${l.label}`} d={`M${cx + 34} ${cy}C270 ${cy} 270 ${place(right.length, i)} 328 ${place(right.length, i)}`} className={l.ok ? 'on' : ''} />)}
      </g>
      <g className="topo-pulses">
        {left.map((l, i) => l.ok && <path key={`lp${l.label}`} d={`M92 ${place(left.length, i)}C150 ${place(left.length, i)} 150 ${cy} ${cx - 34} ${cy}`} style={{ animationDelay: `${-i * 0.7}s` }} />)}
        {right.map((l, i) => l.ok && <path key={`rp${l.label}`} d={`M${cx + 34} ${cy}C270 ${cy} 270 ${place(right.length, i)} 328 ${place(right.length, i)}`} style={{ animationDelay: `${-1.4 - i * 0.7}s` }} />)}
      </g>
      <rect x={cx - 34} y={cy - 34} width="68" height="68" rx="18" className="topo-core" />
      <text x={cx} y={cy + 5} textAnchor="middle" className="topo-core-text">AGENT</text>
      {left.map((l, i) => <g key={`ln${l.label}`}><rect x="6" y={place(left.length, i) - 15} width="86" height="30" rx="15" className={`topo-node${l.ok ? ' on' : ''}`} /><text x="49" y={place(left.length, i) + 4} textAnchor="middle" className="topo-text">{l.label}</text></g>)}
      {right.map((l, i) => <g key={`rn${l.label}`}><rect x="328" y={place(right.length, i) - 15} width="86" height="30" rx="15" className={`topo-node${l.ok ? ' on' : ''}`} /><text x="371" y={place(right.length, i) + 4} textAnchor="middle" className="topo-text">{l.label}</text></g>)}
    </svg>
  );
}

/* ------------------------------------------------------------------ passport card */

function hash(text: string): number[] {
  let h = 2166136261;
  const out: number[] = [];
  for (let i = 0; i < 169; i += 1) {
    h ^= text.charCodeAt(i % Math.max(1, text.length)) + i * 31;
    h = Math.imul(h, 16777619);
    out.push((h >>> 16) & 1);
  }
  return out;
}

/** A device passport rendered as a credential card. The pattern is a decorative fingerprint of the id, not a scannable code. */
export function PassportCard({ id, model, serial, signed, firmware }: { id: string; model: string; serial: string; signed: boolean; firmware?: string }) {
  const grid = hash(id);
  return (
    <div className="pcard" role="img" aria-label={`Device passport for ${id}, ${signed ? 'signed' : 'unsigned'}`}>
      <div className="pcard-sheen" />
      <div className="pcard-top"><Mark size={30} /><span>DEVICE PASSPORT</span></div>
      <div className="pcard-mid">
        <svg className="pcard-qr" viewBox="0 0 13 13" shapeRendering="crispEdges" aria-hidden="true">
          {grid.map((b, i) => b ? <rect key={i} x={i % 13} y={Math.floor(i / 13)} width="1" height="1" rx=".15" /> : null)}
        </svg>
        <div><b>{model}</b><span>{serial}</span><small>{firmware ? `firmware ${firmware}` : 'firmware unknown'}</small></div>
      </div>
      <div className="pcard-foot"><code>{id}</code><span className={`seal${signed ? ' signed' : ''}`}>{signed ? 'SIGNED' : 'UNSIGNED'}</span></div>
    </div>
  );
}

/* ------------------------------------------------------------------ flight recorder scope */

/** Oscilloscope-style trace of events per minute. */
export function Scope({ buckets }: { buckets: number[] }) {
  const id = React.useId();
  const w = 600, h = 150, max = Math.max(2, ...buckets);
  const pts = buckets.map((n, i) => [(i / Math.max(1, buckets.length - 1)) * w, h - 14 - (n / max) * (h - 36)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return (
    <svg className="scope" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Events per minute over the last 15 minutes">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".4" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
      <g className="scope-grid">{Array.from({ length: 11 }).map((_, i) => <path key={`v${i}`} d={`M${(i * w) / 10} 0V${h}`} />)}{Array.from({ length: 5 }).map((_, i) => <path key={`h${i}`} d={`M0 ${(i * h) / 4}H${w}`} />)}</g>
      <path d={`${line}L${w} ${h}L0 ${h}Z`} fill={`url(#${id})`} />
      <path d={line} className="scope-line" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([x, y], i) => buckets[i] > 0 && <circle key={i} cx={x} cy={y} r="3.2" className="scope-dot" />)}
    </svg>
  );
}

/* ------------------------------------------------------------------ support bundle */

/** A support bundle: stacked pages with redacted lines and a shield. */
export function SupportArt() {
  return (
    <svg className="support-art" viewBox="0 0 280 200" role="img" aria-label="Redacted support bundle">
      <g className="sup-page sup-3"><rect x="70" y="26" width="140" height="150" rx="16" /></g>
      <g className="sup-page sup-2"><rect x="56" y="18" width="140" height="150" rx="16" /></g>
      <g className="sup-page sup-1">
        <rect x="42" y="10" width="140" height="150" rx="16" />
        <rect x="60" y="34" width="60" height="9" rx="4.5" className="sup-line" />
        <rect x="60" y="56" width="104" height="9" rx="4.5" className="sup-redact" />
        <rect x="60" y="76" width="82" height="9" rx="4.5" className="sup-line" />
        <rect x="60" y="96" width="96" height="9" rx="4.5" className="sup-redact" />
        <rect x="60" y="116" width="70" height="9" rx="4.5" className="sup-line" />
      </g>
      <g className="sup-badge" transform="translate(190 120)">
        <path d="M0-26l24 9v18c0 14-10 26-24 31-14-5-24-17-24-31v-18z" />
        <path d="M-9 4l7 7 13-15" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ cloud */

/** The device on the left, a cloud on the right, with a link between them that reflects the state. */
export function CloudArt({ state, label }: { state: 'off' | 'connecting' | 'connected'; label: string }) {
  return (
    <svg className={`cloud-art cloud-${state}`} viewBox="0 0 320 130" role="img" aria-label={`${label}: ${state}`}>
      <rect x="14" y="40" width="64" height="50" rx="14" className="ca-dev" />
      <path d="M32 58h28M32 66h28M32 74h18" className="ca-dev-line" />
      <path d="M78 65H236" className="ca-link" />
      {state !== 'off' && <path d="M78 65H236" className="ca-pulse" />}
      <g className="ca-cloud">
        <path d="M238 98a22 22 0 0 1-3-43.8A30 30 0 0 1 293 62a22 22 0 0 1-3 36z" />
        {state === 'connected' && <path d="M250 78l8 8 16-17" className="ca-check" />}
        {state === 'connecting' && <g className="ca-dots"><circle cx="252" cy="78" r="3.5" /><circle cx="265" cy="78" r="3.5" /><circle cx="278" cy="78" r="3.5" /></g>}
        {state === 'off' && <path d="M250 70l26 16M276 70l-26 16" className="ca-x" />}
      </g>
    </svg>
  );
}
