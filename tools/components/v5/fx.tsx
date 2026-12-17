import React from 'react';
import {interpolate, random} from 'remotion';

/* Growth v5 (17 Dec 2026): motion that hits. All functions take the scene's local frame `f`. */

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

/** Camera shake offset in px, decaying over `dur` frames from `at`. Spread it on a wrapper: translate(x, y). */
export const shake = (f: number, at: number, dur = 8, amp = 16, seed = 'shake') => {
  if (f < at || f > at + dur) return {x: 0, y: 0, r: 0};
  const k = 1 - (f - at) / dur;
  return {x: (random(`${seed}x${f}`) - 0.5) * 2 * amp * k, y: (random(`${seed}y${f}`) - 0.5) * 2 * amp * k, r: (random(`${seed}r${f}`) - 0.5) * 1.6 * k};
};

/** Zoom punch: a quick push-in that settles. Multiply your camera scale by it. */
export const punch = (f: number, at: number, amount = 0.09, dur = 12) =>
  1 + amount * interpolate(f, [at, at + 2, at + dur], [0, 1, 0.25], cl);

/** Wraps a shot with shake + punch applied together. */
export const Hit: React.FC<{f: number; at: number; amp?: number; zoom?: number; children: React.ReactNode}> = ({f, at, amp = 16, zoom = 0.09, children}) => {
  const s = shake(f, at, 8, amp);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg) scale(${punch(f, at, zoom)})`, transformOrigin: '50% 45%'}}>
      {children}
    </div>
  );
};

/** Whip transition: the outgoing shot smears left, the incoming one arrives from the right. Use around the cut frame. */
export const whip = (f: number, cut: number, dir: 1 | -1 = 1) => {
  const tOut = interpolate(f, [cut - 5, cut], [0, 1], cl);
  const tIn = interpolate(f, [cut, cut + 6], [1, 0], cl);
  const out = f < cut;
  const x = out ? -dir * 1200 * tOut * tOut : dir * 1200 * tIn * tIn;
  const blur = out ? 26 * tOut : 26 * tIn;
  return {transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined} as React.CSSProperties;
};

/** Full-frame flash on an impact. */
export const Flash: React.FC<{f: number; at: number; color?: string; peak?: number; dur?: number}> = ({f, at, color = '#ffffff', peak = 0.85, dur = 7}) => {
  const o = interpolate(f, [at - 1, at, at + dur], [0, peak, 0], cl);
  return o > 0 ? <div style={{position: 'absolute', inset: 0, background: color, opacity: o, mixBlendMode: 'screen'}} /> : null;
};

/** Radial speed lines toward a focus point: energy for frame 0 and impacts (keep opacity low behind text). */
export const SpeedLines: React.FC<{f: number; cx?: number; cy?: number; n?: number; color?: string; opacity?: number; inner?: number}> = ({f, cx = 540, cy = 860, n = 46, color = '#ffffff', opacity = 0.22, inner = 360}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    {Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + random(`sl${i}`) * 0.12;
      const flick = random(`sl${i}-${Math.floor(f / 2)}`);
      const r0 = inner + flick * 120;
      const r1 = 1500;
      const w = 2 + random(`slw${i}`) * 7;
      return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={color} strokeWidth={w} opacity={opacity * (0.4 + flick * 0.6)} />;
    })}
  </svg>
);

/** Soft key light behind the subject so frame 0 reads bright on a dark set (luma lift without flattening the look). */
export const KeyLight: React.FC<{cx?: number; cy?: number; r?: number; color?: string; strength?: number}> = ({cx = 540, cy = 820, r = 760, color = '255,236,200', strength = 0.55}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle ${r}px at ${cx}px ${cy}px, rgba(${color},${strength}) 0%, rgba(${color},${strength * 0.35}) 45%, rgba(${color},0) 100%)`}} />
);

/** Freeze-frame accent: a white outline flash + tilt on the key moment (slow-mo feel without retiming). */
export const freeze = (f: number, at: number, dur = 14) => {
  const t = interpolate(f, [at, at + 3, at + dur], [0, 1, 0], cl);
  return {transform: `scale(${1 + 0.04 * t}) rotate(${-1.5 * t}deg)`, filter: t > 0.02 ? `contrast(${1 + 0.25 * t}) saturate(${1 + 0.3 * t})` : undefined} as React.CSSProperties;
};
