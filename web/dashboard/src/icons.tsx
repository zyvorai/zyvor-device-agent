// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0


/** Device Agent's own icon family: 24px monoline strokes with a soft tinted body, like SF Symbols. */

const dot = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const box = (x: number, y: number, w: number, h: number, r = 2) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

type Def = { t?: string[]; s: string[] };
const pins = (xs: number[], y0: number, y1: number) => xs.map((x) => `M${x} ${y0}V${y1}`);

const D: Record<string, Def> = {
  overview: { t: [box(3.5, 5, 17, 14, 3.5)], s: ['M3.5 13a8.5 8.5 0 0 1 17 0v3.5a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z', 'M12 14l3.4-3.8', dot(12, 14, 0.4), 'M12 7.6v1.2', 'M6.6 9.7l.9.9', 'M17.4 9.7l-.9.9'] },
  passport: { t: [box(4, 4.5, 16, 15, 3)], s: [box(4, 4.5, 16, 15, 3), 'M8.2 9.5h7.6', 'M8.2 13h4', dot(16, 15.5, 1.9)] },
  timeline: { t: [dot(12, 12, 8.5)], s: ['M3.6 12a8.4 8.4 0 1 0 2.5-6', 'M3.6 4.6V8.6h4', 'M12 8v4.2l2.9 1.8'] },
  interfaces: { t: ['M6.5 8h11v5.5a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4z'], s: ['M6.5 8h11v5.5a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4z', 'M9.5 8V4.5', 'M14.5 8V4.5', 'M12 17.5v3'] },
  diagnostics: { t: [box(3.5, 4.5, 17, 15, 4)], s: [box(3.5, 4.5, 17, 15, 4), 'M6.5 12h2.6l1.7-3.6 2.6 7 1.7-3.4h2.4'] },
  support: { t: ['M3.8 8L12 3.8 20.2 8v8.4L12 20.6l-8.2-4.2z'], s: ['M3.8 8L12 3.8 20.2 8v8.4L12 20.6l-8.2-4.2z', 'M3.8 8L12 12.4 20.2 8', 'M12 12.4v8.2'] },
  eth: { t: [box(4.5, 6, 15, 9.5, 2)], s: ['M4.5 6.5h15v9h-3v3h-9v-3h-3z', 'M9 9.5v3', 'M12 9.5v3', 'M15 9.5v3'] },
  wifi: { s: ['M3 9.4a13.4 13.4 0 0 1 18 0', 'M6 12.8a9 9 0 0 1 12 0', 'M9 16.1a4.6 4.6 0 0 1 6 0', 'M12 19.2h.01'] },
  can: { t: [box(8.5, 3.5, 7, 5.5, 1.5), box(3, 15.5, 6, 5, 1.5), box(15, 15.5, 6, 5, 1.5)], s: [box(8.5, 3.5, 7, 5.5, 1.5), box(3, 15.5, 6, 5, 1.5), box(15, 15.5, 6, 5, 1.5), 'M12 9v3.5', 'M6 15.5v-3h12v3'] },
  usb: { s: ['M12 20.5V5', 'M12 3.2l-2 3h4z', 'M12 15.2l-4-2.6V9.8', dot(8, 8.6, 1.3), 'M12 12.5l4-2.6V8', box(14.7, 5.4, 2.6, 2.6, 0.5)] },
  uart: { t: ['M3.8 8.5a1.5 1.5 0 0 1 1.5-1.5h13.4a1.5 1.5 0 0 1 1.5 1.5L18.3 16a1.5 1.5 0 0 1-1.5 1.2H7.2A1.5 1.5 0 0 1 5.7 16z'], s: ['M3.8 8.5a1.5 1.5 0 0 1 1.5-1.5h13.4a1.5 1.5 0 0 1 1.5 1.5L18.3 16a1.5 1.5 0 0 1-1.5 1.2H7.2A1.5 1.5 0 0 1 5.7 16z', 'M8 10.2h.01', 'M11 10.2h.01', 'M14 10.2h.01', 'M17 10.2h.01', 'M9.5 13.6h.01', 'M12.5 13.6h.01', 'M15.5 13.6h.01'] },
  gpio: { t: [box(5, 3.5, 14, 17, 3)], s: [box(5, 3.5, 14, 17, 3), 'M9 7.5h.01', 'M15 7.5h.01', 'M9 11h.01', 'M15 11h.01', 'M9 14.5h.01', 'M15 14.5h.01', 'M9 18h.01', 'M15 18h.01'] },
  i2c: { s: ['M3 8h18', 'M3 16h18', 'M8 8v8', 'M16 8v8', dot(8, 8, 1.2), dot(8, 16, 1.2), dot(16, 8, 1.2), dot(16, 16, 1.2)] },
  spi: { t: [box(13, 4.5, 8, 15, 2)], s: [box(13, 4.5, 8, 15, 2), 'M3 8h10', 'M3 11.2h10', 'M3 14.4h10', 'M3 17.6h10'] },
  sensor: { s: [dot(12, 12, 1.8), 'M8.2 8.2a5.4 5.4 0 0 0 0 7.6', 'M15.8 8.2a5.4 5.4 0 0 1 0 7.6', 'M5.3 5.3a9.5 9.5 0 0 0 0 13.4', 'M18.7 5.3a9.5 9.5 0 0 1 0 13.4'] },
  camera: { t: [box(3, 7, 18, 12, 3)], s: [box(3, 7, 18, 12, 3), dot(12, 13, 3.2), 'M8.4 7l1.2-2.5h4.8L15.6 7'] },
  thermo: { t: [dot(12, 17.5, 3.2)], s: ['M10 14.2V5.2a2 2 0 1 1 4 0v9a4.2 4.2 0 1 1-4 0z', 'M12 9v8', dot(12, 17.5, 1.2)] },
  cpu: { t: [box(6.5, 6.5, 11, 11, 3)], s: [box(6.5, 6.5, 11, 11, 3), box(10, 10, 4, 4, 1), ...pins([9.5, 14.5], 3, 6.5), ...pins([9.5, 14.5], 17.5, 21), 'M3 9.5h3.5', 'M3 14.5h3.5', 'M17.5 9.5H21', 'M17.5 14.5H21'] },
  memory: { t: [box(3, 6.5, 18, 10, 2)], s: [box(3, 6.5, 18, 10, 2), 'M7 10v3', 'M11 10v3', 'M15 10v3', ...pins([6.5, 10.5, 14.5, 18], 16.5, 19.5)] },
  disk: { t: ['M4 7c0 1.7 3.6 3 8 3s8-1.3 8-3-3.6-3-8-3-8 1.3-8 3z'], s: ['M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z', 'M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7', 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'] },
  clock: { t: [dot(12, 12, 8.5)], s: [dot(12, 12, 8.5), 'M12 7.5V12l3 2'] },
  shield: { t: ['M12 3.5l7 2.6v5.4c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6.1z'], s: ['M12 3.5l7 2.6v5.4c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6.1z', 'M8.8 12l2.2 2.2 4.2-4.4'] },
  key: { s: [dot(8, 15.5, 4), 'M11 12.5l8.5-8.5', 'M16.5 7l2.5 2.5', 'M14 9.5l2 2'] },
  lock: { t: [box(5, 10.5, 14, 10, 3)], s: [box(5, 10.5, 14, 10, 3), 'M8 10.5V8a4 4 0 0 1 8 0v2.5', 'M12 15.2h.01'] },
  eye: { s: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', dot(12, 12, 3)] },
  eyeoff: { s: ['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', dot(12, 12, 3), 'M4 4l16 16'] },
  refresh: { s: ['M20 11a8 8 0 0 0-14.3-4.5L4 8.5', 'M4 4v4.5h4.5', 'M4 13a8 8 0 0 0 14.3 4.5L20 15.5', 'M20 20v-4.5h-4.5'] },
  sun: { s: [dot(12, 12, 4), 'M12 2.5v2.2', 'M12 19.3v2.2', 'M2.5 12h2.2', 'M19.3 12h2.2', 'M5.3 5.3l1.6 1.6', 'M17.1 17.1l1.6 1.6', 'M18.7 5.3l-1.6 1.6', 'M6.9 17.1l-1.6 1.6'] },
  moon: { t: ['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'], s: ['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'] },
  signout: { s: ['M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10', 'M15 8l4 4-4 4', 'M19 12H9'] },
  arrow: { s: ['M5 12h14', 'M13 6l6 6-6 6'] },
  terminal: { t: [box(3, 4.5, 18, 15, 3)], s: [box(3, 4.5, 18, 15, 3), 'M7 10l3 2.5L7 15', 'M12.5 15.5h4'] },
  check: { s: ['M5 12.5l4.5 4.5L19 7.5'] },
  alert: { t: ['M12 4l9 16H3z'], s: ['M12 4l9 16H3z', 'M12 10v4', 'M12 17h.01'] },
  activity: { s: ['M3 12h3.5l2.3-6 4 12 2.5-8 1.3 2H21'] },
  network: { s: [dot(12, 5.5, 2), dot(5.5, 18, 2), dot(18.5, 18, 2), 'M12 7.5v4.5', 'M12 12l-5 4.2', 'M12 12l5 4.2'] },
  doc: { t: ['M7 3.5h7l4.5 4.5V18a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18V6A2.5 2.5 0 0 1 7 3.5z'], s: ['M7 3.5h7l4.5 4.5V18a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18V6A2.5 2.5 0 0 1 7 3.5z', 'M14 3.5V8h4.5', 'M8 12.5h8', 'M8 16h5'] },
  bolt: { t: ['M13 3L5 13.5h6l-1 7.5L19 10h-6z'], s: ['M13 3L5 13.5h6l-1 7.5L19 10h-6z'] },
  cloud: { t: ['M7 18.5a4.5 4.5 0 0 1-.6-8.97A6 6 0 0 1 18 9.6a4.5 4.5 0 0 1-.5 8.9z'], s: ['M7 18.5a4.5 4.5 0 0 1-.6-8.97A6 6 0 0 1 18 9.6a4.5 4.5 0 0 1-.5 8.9z'] },
  cloudoff: { s: ['M7 18.5a4.5 4.5 0 0 1-.6-8.97 6 6 0 0 1 3-3.4', 'M18 9.6a4.5 4.5 0 0 1 .5 8.9H9', 'M4 4l16 16'] },
  upload: { s: ['M12 16V5', 'M7.5 9.5L12 5l4.5 4.5', 'M5 19.5h14'] },
  signature: { s: ['M3.5 17.5c2.2-5 3.6-10 5-10 1.6 0 .4 7.5 2 7.5 1.3 0 1.7-3 3-3 1 0 1 2 2.4 2 1 0 1.8-1 2.6-1.8', 'M3.5 21h17'] },
};

export type IconName = keyof typeof D;
export const iconNames = Object.keys(D) as IconName[];

export function Icon({ name, size = 22, className, strokeWidth = 1.7 }: { name: IconName; size?: number; className?: string; strokeWidth?: number }) {
  const def = D[name];
  return (
    <svg className={`ic${className ? ` ${className}` : ''}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {def.t?.map((d, i) => <path key={`t${i}`} d={d} fill="currentColor" fillOpacity="0.16" stroke="none" />)}
      {def.s.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

/** An icon on a glassy tinted tile. `tone` picks the hue. */
export function IconTile({ name, tone = 'orange', size = 38 }: { name: IconName; tone?: 'orange' | 'blue' | 'green' | 'purple' | 'red' | 'teal'; size?: number }) {
  return <span className={`itile itile-${tone}`} style={{ width: size, height: size }}><Icon name={name} size={Math.round(size * 0.58)} /></span>;
}

/** Which hue each bus uses everywhere (matches the interface-mix bar). */
export const busTone: Record<string, 'orange' | 'blue' | 'green' | 'purple' | 'red' | 'teal'> = { gpio: 'orange', i2c: 'blue', spi: 'purple', uart: 'green', can: 'red', usb: 'teal' };

