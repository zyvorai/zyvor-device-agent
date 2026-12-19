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
