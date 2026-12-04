import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt05_scenes.json';

// الفخ المالي — EP05 «التوصيل المجاني» (free-shipping threshold). Base helpers from the approved pilot (Money.tsx / EP02).
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', card: '#b98a55', cardD: '#8a6239'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep05Frames = Math.ceil(timing.duration * FPS);

const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const pop = (f: number, at: number, damping = 11) => spring({frame: f - at, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}});
const fadeIn = (f: number, at: number, len = 10) => interpolate(f, [at, at + len], [0, 1], clamp);
const AR = 'Cairo';

const Fonts: React.FC = () => (
  <style>{`@font-face{font-family:'Cairo';src:url(${staticFile('fonts/Cairo-VF.ttf')});font-weight:200 1000;}`}</style>
);

/** Store-floor background: navy gradient, perspective grid floor, gold dust. */
const Bg: React.FC<{f: number; floor?: number; tint?: string; spot?: [number, number]}> = ({f, floor = 1180, tint = C.navy2, spot = [540, 700]}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at ${spot[0]}px ${spot[1]}px, ${tint} 0%, ${C.navy} 70%)`}} />
    <div style={{position: 'absolute', left: -700, right: -700, top: floor, height: 1500, transformOrigin: '50% 0', transform: 'perspective(800px) rotateX(72deg)',
      backgroundImage: 'linear-gradient(rgba(245,200,66,0.22) 3px, transparent 3px), linear-gradient(90deg, rgba(245,200,66,0.22) 3px, transparent 3px)',
      backgroundSize: '130px 130px', backgroundPosition: `0px ${f * 1.6}px`, WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.0), rgba(0,0,0,1) 25%, rgba(0,0,0,0) 85%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: floor - 2, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}55, transparent)`}} />
    <Particles n={34} color={C.gold} seed="dust" speed={0.35} size={[2, 5]} opacity={0.35} />
  </AbsoluteFill>
);

/** 2.5D price tag with thickness, hole and string. Digits always LTR. */
const Tag: React.FC<{v: string; w?: number; color?: string; ink?: string; rot?: number; style?: React.CSSProperties; edge?: string}> = ({v, w = 460, color = C.gold, ink = C.navy, rot = 0, style, edge = C.goldD}) => {
  const h = w * 0.52;
  const path = `M ${w * 0.2} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.2} ${h} L 0 ${h / 2} Z`;
  return (
    <div style={{position: 'absolute', width: w, height: h, transform: `rotate(${rot}deg)`, ...style}}>
      <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(12,14)" fill={edge} />
        <path d={path} transform="translate(6,7)" fill={edge} />
        <path d={path} fill={color} />
        <circle cx={w * 0.13} cy={h / 2} r={w * 0.035} fill={C.navy} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.2, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: h * 0.62, color: ink, letterSpacing: -2}}>{v}</div>
    </div>
  );
};

/** Recurring character "سامي" (from the pilot). Optional held item drawn in the right hand. */
const Sami: React.FC<{f: number; x: number; y: number; s?: number; walk?: boolean; surprise?: number; nod?: number; hold?: React.ReactNode}> = ({f, x, y, s = 1, walk = false, surprise = 0, nod = 0, hold}) => {
  const step = walk ? Math.sin(f / 3.2) : 0;
  const bob = walk ? Math.abs(Math.sin(f / 3.2)) * -10 : Math.sin(f / 18) * 3;
  const blink = (f % 95) < 4 ? 0.15 : 1;
  const eye = 7 + surprise * 6;
  const headTilt = Math.sin(nod * Math.PI * 2) * 8;
  return (
    <div style={{position: 'absolute', left: x - 170 * s, top: y - 80 * s, width: 340 * s, height: 600 * s}}>
      <svg width={340 * s} height={600 * s} viewBox="-170 -80 340 600" style={{position: 'absolute', overflow: 'visible'}}>
        <ellipse cx={0} cy={505} rx={95} ry={16} fill="#000" opacity={0.35} />
        <g transform={`translate(0 ${bob})`}>
          <rect x={-42} y={330} width={34} height={150} rx={16} fill="#1c2a39" transform={`rotate(${step * 16} -25 330)`} />
          <rect x={8} y={330} width={34} height={150} rx={16} fill="#22344a" transform={`rotate(${-step * 16} 25 330)`} />
          <ellipse cx={-25 + step * 20} cy={482} rx={30} ry={13} fill={C.white} />
          <ellipse cx={25 - step * 20} cy={482} rx={30} ry={13} fill="#d9d9d9" />
          <path d="M -80 180 Q -85 120 -40 110 L 40 110 Q 85 120 80 180 L 72 345 Q 0 365 -72 345 Z" fill={C.navy3} />
          <path d="M -80 180 Q -85 120 -40 110 L 0 110 L 0 352 Q -40 352 -72 345 Z" fill="#2d4258" />
          <path d="M -48 112 Q 0 150 48 112 L 40 136 Q 0 166 -40 136 Z" fill={C.gold} />
          <rect x={-104} y={128} width={30} height={160} rx={15} fill="#2d4258" transform={`rotate(${8 - step * 12} -90 135)`} />
          <rect x={74} y={128} width={30} height={160} rx={15} fill={C.navy3} transform={`rotate(${-8 + step * 12 - (hold ? 22 : 0)} 90 135)`} />
          <g transform={`rotate(${headTilt} 0 70)`}>
            <rect x={-14} y={88} width={28} height={26} fill={C.skin} />
            <circle cx={0} cy={40} r={64} fill={C.skin} />
            <path d="M -64 34 Q -60 -30 0 -26 Q 62 -28 66 30 Q 40 6 0 8 Q -36 6 -64 34 Z" fill="#2a1d14" />
            <ellipse cx={-22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
            <ellipse cx={22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
            {surprise > 0.3 ? <ellipse cx={0} cy={80} rx={9} ry={12 * surprise} fill={C.navy} /> : <path d="M -14 78 Q 0 88 14 78" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />}
          </g>
        </g>
      </svg>
      {hold && <div style={{position: 'absolute', left: 175 * s, top: 250 * s}}>{hold}</div>}
    </div>
  );
};

const Head: React.FC<{text: React.ReactNode; f: number; at?: number; y?: number; size?: number; color?: string}> = ({text, f, at = 0, y = 250, size = 84, color = C.white}) => (
  <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: size, color, lineHeight: 1.25,
    opacity: at <= 0 ? 1 : fadeIn(f, at, 8), translate: `0px ${at <= 0 ? 0 : lerp(f, [at, at + 12], [30, 0])}px`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
    {text}
  </div>
);

const Badge: React.FC<{text: string; s: number; x?: number; y: number; bg?: string; fg?: string; size?: number; rot?: number; ltr?: boolean}> = ({text, s, x, y, bg = C.gold, fg = C.navy, size = 56, rot = -4, ltr}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: 'center', direction: ltr ? 'ltr' : 'rtl', scale: String(s), opacity: Math.min(1, s * 1.5)}}>
    <span style={{display: 'inline-block', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: '4px 30px', borderRadius: 18, rotate: `${rot}deg`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

const Source: React.FC<{text: string; f: number; at?: number}> = ({text, f, at = 0}) => (
  <div style={{position: 'absolute', top: 1295, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 600, fontSize: 30, color: C.white, opacity: 0.6 * fadeIn(f, at, 12), direction: 'ltr'}}>{text}</div>
);
/** Spotlight cone from above onto x. */
const Spot: React.FC<{x: number; o: number; color?: string; top?: number; bottom?: number}> = ({x, o, color = C.gold, top = 120, bottom = 1100}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none'}}>
    <defs><linearGradient id={`sp${Math.round(x)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.05} /><stop offset="100%" stopColor={color} stopOpacity={0.32} /></linearGradient></defs>
    <path d={`M ${x - 40} ${top} L ${x + 40} ${top} L ${x + 200} ${bottom} L ${x - 200} ${bottom} Z`} fill={`url(#sp${Math.round(x)})`} />
    <ellipse cx={x} cy={bottom} rx={200} ry={26} fill={color} opacity={0.25} />
  </svg>
);

const Stamp: React.FC<{text: string; s: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, s, x, y, rot = -12, size = 72, color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s > 0.01 ? 2 - s : 0), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
    <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 22, padding: '0 30px', lineHeight: 1.35, background: 'rgba(16,24,32,0.78)', direction: 'rtl', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

/* ---------------- EP04 props ---------------- */

/** 2.5D bank card with thickness, chip and masked number (LTR). */
const CreditCard: React.FC<{w?: number; rot?: number; glow?: number; style?: React.CSSProperties; tilt?: number}> = ({w = 420, rot = 0, glow = 0, style, tilt = 0}) => {
  const h = w * 0.63;
  return (
    <div style={{position: 'absolute', width: w, height: h, rotate: `${rot}deg`, transform: `perspective(1100px) rotateY(${tilt}deg)`, ...style}}>
      <div style={{position: 'absolute', left: 10, top: 12, width: w, height: h, borderRadius: w * 0.06, background: C.goldD}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: w * 0.06, background: `linear-gradient(135deg, #ffe58a 0%, ${C.gold} 45%, #d9a92a 100%)`, boxShadow: `0 20px 50px rgba(0,0,0,0.5)${glow ? `, 0 0 ${60 * glow}px ${C.gold}` : ''}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -w * 0.2, top: -h * 0.6, width: w * 0.9, height: h * 1.4, background: 'rgba(255,255,255,0.18)', rotate: '25deg'}} />
        <div style={{position: 'absolute', right: w * 0.1, top: h * 0.3, width: w * 0.16, height: w * 0.12, borderRadius: 8, background: 'linear-gradient(135deg,#c9c9c9,#8d8d8d)', border: '2px solid #6d6d6d'}} />
        <div style={{position: 'absolute', left: w * 0.08, top: h * 0.62, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 800, fontSize: w * 0.085, color: C.navy, letterSpacing: 3}}>•••• •••• 4821</div>
        <div style={{position: 'absolute', left: w * 0.08, top: h * 0.14, width: w * 0.16, height: w * 0.1, display: 'flex'}}>
          <div style={{width: w * 0.1, height: w * 0.1, borderRadius: '50%', background: C.red, opacity: 0.9}} />
          <div style={{width: w * 0.1, height: w * 0.1, borderRadius: '50%', background: '#f0a030', opacity: 0.9, marginLeft: -w * 0.04}} />
        </div>
      </div>
    </div>
  );
};

/** Bank notification: Arabic label and an LTR-isolated amount in separate boxes (no digit inside the Arabic sentence). */
const Notif: React.FC<{y: number; s: number; x?: number; label?: string; amount?: string; color?: string}> = ({y, s, x = 470, label = 'تمّ الخصم', amount = '-9.99', color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 540, height: 116, borderRadius: 28, background: 'rgba(245,245,245,0.96)', boxShadow: '0 18px 40px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', scale: String(s), opacity: Math.min(1, s * 1.6), transformOrigin: '100% 50%'}}>
    <div style={{direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 52, color}}>{amount}</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.navy}}>{label}</div>
      <div style={{width: 70, height: 70, borderRadius: 18, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 38, height: 26, borderRadius: 5, border: `5px solid ${C.white}`}} />
      </div>
    </div>
  </div>
);

/** Phone body. Children are positioned inside the screen. */
const Phone: React.FC<{x: number; y: number; w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties; screen?: string}> = ({x, y, w = 480, h = 860, children, style, screen = '#0b1118'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>
    <div style={{position: 'absolute', left: 12, top: 14, width: w, height: h, borderRadius: 64, background: '#0a0f15'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 64, background: '#2d4258', boxShadow: '0 40px 90px rgba(0,0,0,0.6)'}} />
    <div style={{position: 'absolute', inset: 14, borderRadius: 52, background: screen, overflow: 'hidden'}}>
      {children}
    </div>
    <div style={{position: 'absolute', left: w / 2 - 60, top: 26, width: 120, height: 26, borderRadius: 13, background: '#05080c'}} />
  </div>
);

/** Gift box (the "free" offer); lid lifts with open 0..1. */
const Gift: React.FC<{x: number; y: number; w: number; open?: number; grey?: number}> = ({x, y, w, open = 0, grey = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w, filter: `grayscale(${grey})`}}>
    <div style={{position: 'absolute', left: 0, top: w * 0.3, width: w, height: w * 0.7, borderRadius: 14, background: `linear-gradient(${C.red}, ${C.redD})`, boxShadow: '0 20px 40px rgba(0,0,0,0.45)'}} />
    <div style={{position: 'absolute', left: w * 0.43, top: w * 0.3, width: w * 0.14, height: w * 0.7, background: C.gold}} />
    <div style={{position: 'absolute', left: -w * 0.05, top: w * 0.14 - open * w * 0.5, width: w * 1.1, height: w * 0.2, borderRadius: 12, background: '#f06060', rotate: `${-open * 22}deg`, boxShadow: '0 10px 20px rgba(0,0,0,0.3)'}}>
      <div style={{position: 'absolute', left: w * 0.48, top: 0, width: w * 0.14, height: w * 0.2, background: C.gold}} />
      <div style={{position: 'absolute', left: w * 0.3, top: -w * 0.16, width: w * 0.22, height: w * 0.18, borderRadius: '50% 50% 0 50%', border: `${w * 0.04}px solid ${C.gold}`, rotate: '20deg'}} />
      <div style={{position: 'absolute', left: w * 0.56, top: -w * 0.16, width: w * 0.22, height: w * 0.18, borderRadius: '50% 50% 50% 0', border: `${w * 0.04}px solid ${C.gold}`, rotate: '-20deg'}} />
    </div>
  </div>
);

/** Word tag: same 2.5D tag shape as the price tag, but with an Arabic word (RTL). */
const WordTag: React.FC<{text: string; w?: number; color?: string; ink?: string; edge?: string; style?: React.CSSProperties}> = ({text, w = 520, color = C.gold, ink = C.navy, edge = C.goldD, style}) => {
  const h = w * 0.4;
  const path = `M ${w * 0.16} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.16} ${h} L 0 ${h / 2} Z`;
  return (
    <div style={{position: 'absolute', width: w, height: h, ...style}}>
      <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(12,14)" fill={edge} />
        <path d={path} transform="translate(6,7)" fill={edge} />
        <path d={path} fill={color} />
        <circle cx={w * 0.09} cy={h / 2} r={w * 0.03} fill={C.navy} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.16, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: Math.min(h * 0.52, (w * 0.84) / (text.length * 0.5)), color: ink, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

/** Gear for the auto-renew machine. */
const Gear: React.FC<{cx: number; cy: number; r: number; rot: number; color?: string}> = ({cx, cy, r, rot, color = C.goldD}) => (
  <svg width={r * 2.6} height={r * 2.6} style={{position: 'absolute', left: cx - r * 1.3, top: cy - r * 1.3, rotate: `${rot}deg`}} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`}>
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.25} width={r * 0.32} height={r * 0.4} rx={4} fill={color} transform={`rotate(${i * 36})`} />)}
    <circle r={r} fill={color} />
    <circle r={r * 0.38} fill={C.navy} />
  </svg>
);

/** Little reader icon (head + shoulders). */
const Reader: React.FC<{x: number; y: number; s?: number; color?: string; o?: number}> = ({x, y, s = 1, color = '#5d7690', o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 40 * s, height: 50 * s, opacity: o}}>
    <div style={{position: 'absolute', left: 11 * s, top: 0, width: 18 * s, height: 18 * s, borderRadius: '50%', background: color}} />
    <div style={{position: 'absolute', left: 2 * s, top: 21 * s, width: 36 * s, height: 26 * s, borderRadius: `${18 * s}px ${18 * s}px ${6 * s}px ${6 * s}px`, background: color}} />
  </div>
);

/** Folded newspaper (2.5D). */
const Paper: React.FC<{x: number; y: number; w: number; rot?: number; dust?: number}> = ({x, y, w, rot = 0, dust = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.62, rotate: `${rot}deg`}}>
    <div style={{position: 'absolute', left: 8, top: 10, width: w, height: w * 0.62, borderRadius: 6, background: '#b9b2a0'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 6, background: '#efe9da', boxShadow: '0 12px 26px rgba(0,0,0,0.4)', padding: w * 0.05}}>
      <div style={{height: w * 0.1, background: C.navy, borderRadius: 3, marginBottom: w * 0.04}} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{height: w * 0.035, width: `${90 - i * 12}%`, background: '#9a9384', borderRadius: 3, marginBottom: w * 0.03, marginLeft: 'auto'}} />)}
    </div>
    <div style={{position: 'absolute', inset: 0, borderRadius: 6, background: 'rgba(120,110,90,0.55)', opacity: dust}} />
  </div>
);

const Check: React.FC<{x: number; y: number; s: number; size?: number; color?: string; mark?: string}> = ({x, y, s, size = 110, color = '#2e9e5b', mark = '✓'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: color, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: size * 0.68, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(s), boxShadow: `0 0 ${40 * s}px ${color}`}}>{mark}</div>
);

/* ---------------- EP05 props ---------------- */

const Coin: React.FC<{x: number; y: number; r?: number; rot?: number; o?: number}> = ({x, y, r = 30, rot = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, opacity: o, background: `radial-gradient(circle at 35% 35%, #ffe58a, ${C.goldD})`, border: `${Math.max(2, r * 0.12)}px solid ${C.goldD}`, rotate: `${rot}deg`, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}} />
);

/** 2.5D product box (front + top + side). */
const Box: React.FC<{x: number; y: number; w: number; h: number; color: string; dark: string; rot?: number; o?: number; children?: React.ReactNode}> = ({x, y, w, h, color, dark, rot = 0, o = 1, children}) => {
  const dpt = w * 0.18;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w + dpt, height: h + dpt, rotate: `${rot}deg`, opacity: o}}>
      <svg width={w + dpt} height={h + dpt} style={{position: 'absolute', overflow: 'visible'}}>
        <polygon points={`0,${dpt} ${dpt},0 ${w + dpt},0 ${w},${dpt}`} fill={color} style={{filter: 'brightness(1.25)'}} />
        <polygon points={`${w},${dpt} ${w + dpt},0 ${w + dpt},${h} ${w},${h + dpt}`} fill={dark} />
        <rect x={0} y={dpt} width={w} height={h} fill={color} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: dpt, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
    </div>
  );
};

/** Phone charger brick with cable (the item Sami didn't need). */
const Charger: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 150 * s, height: 190 * s, rotate: `${rot}deg`, opacity: o}}>
    <svg width={150 * s} height={190 * s} viewBox="0 0 150 190" style={{overflow: 'visible'}}>
      <path d="M 75 120 C 75 170 130 150 140 185" stroke="#d8dde3" strokeWidth={8} fill="none" strokeLinecap="round" />
      <rect x={42} y={0} width={10} height={26} rx={3} fill="#b9c0c8" />
      <rect x={98} y={0} width={10} height={26} rx={3} fill="#b9c0c8" />
      <rect x={28} y={26} width={104} height={104} rx={18} fill="#9aa3ad" />
      <rect x={20} y={20} width={104} height={104} rx={18} fill={C.white} />
      <path d="M 78 44 L 58 76 L 74 76 L 66 102 L 92 66 L 76 66 Z" fill={C.gold} />
    </svg>
  </div>
);

/** Shopping cart outline; children (items) sit inside the basket. */
const Cart: React.FC<{x: number; y: number; s?: number; spin?: number; children?: React.ReactNode; color?: string}> = ({x, y, s = 1, spin = 0, children, color = C.white}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 380 * s, height: 320 * s}}>
    <div style={{position: 'absolute', left: 90 * s, top: -40 * s, width: 260 * s, height: 190 * s, overflow: 'visible'}}>{children}</div>
    <svg width={380 * s} height={320 * s} viewBox="0 0 380 320" style={{position: 'absolute', overflow: 'visible'}}>
      <path d="M 92 70 L 350 70 L 322 200 L 118 200 Z" fill="rgba(245,245,245,0.08)" />
      <path d="M 10 30 L 70 30 L 118 220 L 322 220 M 92 70 L 350 70 L 322 200 L 118 200" stroke={color} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {[150, 200, 250, 300].map((xx) => <line key={xx} x1={xx} y1={74} x2={xx - 6} y2={198} stroke={color} strokeWidth={5} opacity={0.5} />)}
      <g transform={`translate(140 262) rotate(${spin})`}><circle r={26} fill={color} /><circle r={9} fill={C.navy} /><rect x={-3} y={-24} width={6} height={14} fill={C.navy} /></g>
      <g transform={`translate(300 262) rotate(${spin})`}><circle r={26} fill={color} /><circle r={9} fill={C.navy} /><rect x={-3} y={-24} width={6} height={14} fill={C.navy} /></g>
    </svg>
  </div>
);

/** Delivery scooter with a box on the back. */
const Scooter: React.FC<{x: number; y: number; s?: number; f: number; box?: boolean}> = ({x, y, s = 1, f, box = true}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 360 * s, height: 280 * s}}>
    <svg width={360 * s} height={280 * s} viewBox="0 0 360 280" style={{overflow: 'visible'}}>
      {box && <g><rect x={196} y={40} width={130} height={110} rx={10} fill={C.gold} /><rect x={196} y={40} width={130} height={26} rx={8} fill={C.goldD} /><rect x={252} y={40} width={18} height={110} fill={C.goldD} /></g>}
      <path d="M 70 150 L 330 150 L 320 205 L 120 205 Z" fill={C.red} />
      <path d="M 70 150 L 40 60 L 70 60" stroke="#c9d1da" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={120} cy={70} r={34} fill={C.skin} />
      <path d="M 86 64 Q 90 28 122 30 Q 156 30 156 66 Z" fill={C.red} />
      <path d="M 104 104 L 180 104 L 200 150 L 96 150 Z" fill={C.navy3} />
      {[90, 290].map((cx) => <g key={cx} transform={`translate(${cx} 222) rotate(${f * 14})`}><circle r={38} fill="#0d141c" /><circle r={18} fill="#9aa3ad" /><rect x={-4} y={-34} width={8} height={18} fill="#9aa3ad" /></g>)}
    </svg>
  </div>
);

/** Threshold progress bar; numbers in LTR chips outside any Arabic label. */
const Bar: React.FC<{x: number; y: number; w: number; p: number; glow?: number; gapPulse?: number; done?: number}> = ({x, y, w, p, glow = 0, gapPulse = 0, done = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 56}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: '#26384a', boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)'}} />
    {/* the missing part, pulsing */}
    <div style={{position: 'absolute', right: 0, top: 0, width: w * 0.15, height: 56, borderRadius: '0 28px 28px 0', background: C.gold, opacity: 0.25 + 0.45 * gapPulse * (0.5 + 0.5 * Math.sin(gapPulse * 30))}} />
    {/* fill grows right-to-left (RTL progress) */}
    <div style={{position: 'absolute', right: w * (1 - Math.min(1, p)), top: 0, width: w * Math.min(1, p), height: 56, borderRadius: 28, background: done > 0.5 ? '#2e9e5b' : `linear-gradient(90deg, ${C.goldD}, ${C.gold})`, boxShadow: glow ? `0 0 ${40 * glow}px ${C.gold}` : undefined, left: 0}} />
  </div>
);

/** Small Arabic label + LTR number chip side by side (never mixed in one string). */
const Row: React.FC<{label: string; num: string; s: number; y: number; numColor?: string; x?: number; w?: number; ls?: number}> = ({label, num, s, y, numColor = C.navy, x = 30, w = 400, ls = 46}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 92, display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: Math.min(1, s * 1.5), translate: `${(1 - Math.min(1, s)) * 60}px 0px`}}>
    <div style={{direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: numColor, background: numColor === C.navy ? C.gold : 'rgba(233,75,75,0.15)', borderRadius: 16, padding: '0 18px', scale: String(0.7 + 0.3 * s)}}>{num}</div>
    <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: ls, color: C.white, whiteSpace: 'nowrap'}}>{label}</div>
  </div>
);

/** Balance scale; tilt in degrees (+ = left pan down). */
const Scale: React.FC<{x: number; y: number; tilt: number; left?: React.ReactNode; right?: React.ReactNode}> = ({x, y, tilt, left, right}) => {
  const arm = 300;
  const rad = (tilt * Math.PI) / 180;
  const ly = Math.sin(rad) * arm, ry = -Math.sin(rad) * arm;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
      <div style={{position: 'absolute', left: -14, top: 0, width: 28, height: 420, background: C.goldD, borderRadius: 10}} />
      <div style={{position: 'absolute', left: -110, top: 400, width: 220, height: 40, background: C.goldD, borderRadius: 16}} />
      <div style={{position: 'absolute', left: -arm, top: -10, width: arm * 2, height: 20, background: C.gold, borderRadius: 10, rotate: `${-tilt}deg`}} />
      <div style={{position: 'absolute', left: -30, top: -30, width: 60, height: 60, borderRadius: 30, background: C.gold}} />
      {[[-arm, ly, left], [arm, ry, right]].map(([px, py, node], i) => (
        <div key={i} style={{position: 'absolute', left: (px as number) - 130, top: (py as number) - 10}}>
          <svg width={260} height={190} style={{position: 'absolute', overflow: 'visible'}}>
            <line x1={130} y1={0} x2={20} y2={150} stroke={C.gold} strokeWidth={4} />
            <line x1={130} y1={0} x2={240} y2={150} stroke={C.gold} strokeWidth={4} />
            <path d="M 0 150 L 260 150 Q 240 190 130 190 Q 20 190 0 150 Z" fill={C.gold} />
          </svg>
          <div style={{position: 'absolute', left: 0, width: 260, top: 40, height: 110, display: 'flex', justifyContent: 'center', alignItems: 'flex-end'}}>{node as React.ReactNode}</div>
        </div>
      ))}
    </div>
  );
};

const Confetti: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  const t = f - at;
  if (t < 0 || t > 40) return null;
  return (
    <>
      {Array.from({length: 26}).map((_, i) => {
        const a = random(`c${i}`) * Math.PI * 2, v = 10 + random(`v${i}`) * 16;
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * v * t, top: y + Math.sin(a) * v * t + 0.6 * t * t, width: 18, height: 10, background: [C.gold, C.white, '#2e9e5b', C.red][i % 4], rotate: `${t * 20 + i * 40}deg`, opacity: 1 - t / 40}} />;
      })}
    </>
  );
};

/* ---------------- EP05 scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNo = wf('hook', 'لا');
  const tDel = wf('hook', 'التوصيل');
  const tFree = wf('hook', 'المجاني');
  const drop = lerp(f, [-6, 10], [0, 1], (x) => x * x);
  const land = f > 10 && f < 18 ? Math.sin((f - 10) * 1.6) * 8 : 0;
  const x = pop(f, tNo - 2, 8);
  const scoot = lerp(f, [tDel - 10, tDel + 8], [1150, 560]);
  const tagS = pop(f, tFree - 2, 9);
  const swing = Math.sin(f / 9) * 5;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[600, 700]} tint="#2a2416" />
      <Cam d={d} from={1.1} to={1.0} y={[40, 0]}>
        {/* hanging "free delivery" tag, already lit on frame 0 */}
        <div style={{position: 'absolute', left: 538, top: 200, width: 4, height: 110, background: C.gold, opacity: 0.6}} />
        <WordTag text="توصيل مجّاني" w={560} style={{left: 270, top: 300, rotate: `${swing}deg`, transformOrigin: '50% -60px', scale: String(1 + 0.12 * tagS), filter: `drop-shadow(0 0 ${20 + 30 * tagS}px ${C.gold}88)`}} />
        <Spot x={640} o={0.7} top={200} bottom={1180} />
        <Cart x={460} y={900} s={1.05}>
          <Box x={20} y={40} w={90} h={90} color="#3f7cc7" dark="#2a5a96" />
          <Box x={120} y={20} w={110} h={110} color={C.red} dark={C.redD} />
        </Cart>
        <Charger x={640} y={lerp(drop, [0, 1], [520, 800]) + land} s={1.1} rot={lerp(drop, [0, 1], [-30, 8])} />
        {/* red "not needed" cross over the charger */}
        <div style={{position: 'absolute', left: 610, top: 770, width: 230, height: 230, borderRadius: 115, border: `14px solid ${C.red}`, scale: String(x), opacity: Math.min(1, x * 1.5)}}>
          <div style={{position: 'absolute', left: 95, top: -10, width: 14, height: 230, background: C.red, rotate: '45deg'}} />
        </div>
        <Sami f={f} x={250} y={760} s={0.9} surprise={0} hold={<div style={{fontSize: 0}} />} />
        <div style={{position: 'absolute', left: Math.max(scoot, 720), top: 1140, opacity: scoot < 1100 ? 1 : 0}}><Scooter x={0} y={0} s={0.55} f={f} /></div>
      </Cam>
    </AbsoluteFill>
  );
};

const PhoneCart: React.FC<{f: number; items: number; sub: number; del: number; delShake?: number; children?: React.ReactNode}> = ({f, items, sub, del, delShake = 0, children}) => (
  <Phone x={480} y={290} w={500} h={1010}>
    <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.gold}}>سلّة المشتريات</div>
    {[0, 1, 2].map((i) => {
      const s = Math.min(1, Math.max(0, items - i));
      const col = ['#3f7cc7', C.red, '#2e9e5b'][i];
      return (
        <div key={i} style={{position: 'absolute', left: 30, right: 30, top: 160 + i * 120, height: 100, borderRadius: 20, background: '#1b2836', opacity: s, translate: `${(1 - s) * 200}px 0px`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 20px'}}>
          <div style={{width: 200, height: 18, borderRadius: 9, background: '#3a4f66', marginRight: 24}} />
          <div style={{width: 70, height: 70, borderRadius: 14, background: col}} />
        </div>
      );
    })}
    <div style={{position: 'absolute', left: 30, right: 30, top: 540, height: 4, background: '#3a4f66'}} />
    <Row label="المشتريات" num="85" s={sub} y={570} />
    <div style={{position: 'absolute', left: 0, top: 0, translate: `${delShake}px 0px`}}>
      <Row label="التوصيل" num="+10" s={del} y={680} numColor={C.red} />
    </div>
    {children}
  </Phone>
);

const CartScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tC = wf('cart', 'سلته');
  const t85 = wf('cart', 'بخمسة');
  const tDel = wf('cart', 'والتوصيل');
  const t10 = wf('cart', 'بعشرة');
  const items = lerp(f, [tC - 6, tC + 14], [0, 3], (x) => x);
  const shake = f > t10 && f < t10 + 10 ? Math.sin((f - t10) * 2.4) * 12 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[640, 700]} />
      <Cam d={d} from={1.0} to={1.05} origin="60% 50%">
        <PhoneCart f={f} items={items} sub={pop(f, t85 - 2)} del={pop(f, tDel)} delShake={shake}>
          <div style={{position: 'absolute', left: 30, right: 30, top: 820, height: 110, borderRadius: 26, background: C.gold, opacity: 0.25 + 0.2 * pop(f, t10), display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.white}}>إتمام الطلب</div>
        </PhoneCart>
        <Sami f={f} x={230} y={780} s={0.86} surprise={lerp(f, [t10, t10 + 6], [0, 0.7])} />
        {/* coin leaves Sami toward the delivery fee */}
        {(() => {
          const p = lerp(f, [t10 - 2, t10 + 16], [0, 1], (x) => x);
          return p > 0 && p < 1 ? <Coin x={330 + p * 420} y={900 - Math.sin(p * Math.PI) * 260} r={34} rot={p * 360} /> : null;
        })()}
      </Cam>
    </AbsoluteFill>
  );
};

const Nudge: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tMsg = wf('nudge', 'رسالة');
  const tAdd = wf('nudge', 'أضف');
  const t15 = wf('nudge', 'خمسة');
  const tFree = wf('nudge', 'مجاني');
  const banner = pop(f, tMsg - 3, 12);
  const bar = lerp(f, [tAdd - 4, tAdd + 12], [0, 0.85]);
  const gap = lerp(f, [t15 - 2, t15 + 30], [0, 1], (x) => x);
  const free = pop(f, tFree - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[640, 600]} tint="#2a2416" />
      <Cam d={d} from={1.0} to={1.06} origin="60% 30%">
        <PhoneCart f={f} items={3} sub={1} del={1}>
          {/* threshold bar inside the phone */}
          <div style={{position: 'absolute', left: 30, right: 30, top: 830, opacity: fadeIn(f, tAdd - 4, 8)}}>
            <Bar x={0} y={0} w={442} p={bar} gapPulse={gap} />
            <div style={{position: 'absolute', left: -6, top: 66, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.gold, opacity: gap > 0 ? 1 : 0}}>+15</div>
            <div style={{position: 'absolute', right: 0, top: 66, direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 800, fontSize: 34, color: '#9fb0c2'}}>85</div>
          </div>
        </PhoneCart>
        {/* notification banner drops over the phone top */}
        <div style={{position: 'absolute', left: 60, top: lerp(banner, [0, 1], [120, 300]), width: 960, height: 150, borderRadius: 34, background: 'rgba(245,245,245,0.97)', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', opacity: Math.min(1, banner * 1.5), display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: 22, padding: '0 30px'}}>
          <div style={{position: 'relative', width: 96, height: 96, borderRadius: 24, background: C.gold, overflow: 'hidden'}}><Scooter x={4} y={14} s={0.24} f={f} /></div>
          <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy}}>أضِف</div>
          <div style={{direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white, background: C.red, borderRadius: 16, padding: '0 16px', scale: String(0.8 + 0.2 * pop(f, t15 - 2))}}>15</div>
          <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy, whiteSpace: 'nowrap', opacity: fadeIn(f, tFree - 4, 6)}}>والتوصيل مجّاني</div>
        </div>
        <Sami f={f} x={230} y={780} s={0.86} surprise={0.25 * free} nod={lerp(f, [tFree, tFree + 18], [0, 1])} />
        <Badge text="مجّاني!" s={free} x={130} y={480} size={64} rot={-8} />
      </Cam>
    </AbsoluteFill>
  );
};

const Add: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCh = wf('add', 'شاحنا');
  const t25 = wf('add', 'بخمسة');
  const tNo = wf('add', 'لا');
  const tNeed = wf('add', 'يحتاجه');
  const fly = lerp(f, [tCh - 4, t25 + 4], [0, 1], inOut);
  const bar = lerp(f, [t25 + 2, t25 + 12], [0.85, 1.0]);
  const done = f > t25 + 12 ? 1 : 0;
  const cut = f >= tNo - 3; // cut to the drawer
  const drawer = lerp(f, [tNo - 3, tNo + 8], [0, 1]);
  const drop = lerp(f, [tNeed - 6, tNeed + 6], [0, 1], (x) => x * x);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 700]} />
      {!cut ? (
        <Cam d={d} from={1.0} to={1.06}>
          {/* shelf of products */}
          <div style={{position: 'absolute', left: -40, right: -40, top: 640, height: 26, background: '#3a2a1a', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Box key={i} x={40 + i * 210 - f * 1.2} y={470} w={130} h={150} color={['#3f7cc7', '#7a5cc7', '#2e9e5b', '#c77a3f', '#3f7cc7'][i]} dark="#1b2836" />
          ))}
          <Charger x={lerp(fly, [0, 1], [480, 640])} y={lerp(fly, [0, 1], [450, 860]) - Math.sin(fly * Math.PI) * 220} s={1.1} rot={fly * 380} />
          <Tag v="25" w={230} style={{left: lerp(fly, [0, 1], [700, 790]), top: lerp(fly, [0, 1], [300, 780]) - Math.sin(fly * Math.PI) * 200, opacity: pop(f, t25 - 3)}} rot={-10} />
          <Cart x={520} y={940} s={1.05} spin={f * 4}>
            <Box x={20} y={40} w={90} h={90} color="#3f7cc7" dark="#2a5a96" />
            <Box x={120} y={20} w={110} h={110} color={C.red} dark={C.redD} />
          </Cart>
          <div style={{position: 'absolute', left: 90, right: 90, top: 300}}>
            <Bar x={0} y={0} w={900} p={bar} glow={done} done={done} />
          </div>
          <Badge text="✓ توصيل مجّاني" s={pop(f, t25 + 12)} y={380} size={54} bg="#2e9e5b" fg={C.white} rot={-3} />
          <Confetti f={f} at={t25 + 12} x={540} y={330} />
          <Sami f={f} x={230} y={800} s={0.86} nod={lerp(f, [t25 + 12, t25 + 30], [0, 1])} />
        </Cam>
      ) : (
        <Cam d={d} from={1.12} to={1.0}>
          {/* the drawer already full of chargers */}
          <div style={{position: 'absolute', left: 120, top: 520, width: 840, height: 120, background: '#6b4a2a', borderRadius: 14}} />
          <div style={{position: 'absolute', left: 140, top: lerp(drawer, [0, 1], [560, 640]), width: 800, height: 380, background: '#8a6239', borderRadius: 18, boxShadow: '0 30px 60px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 30, right: 30, top: 24, bottom: 90, background: '#4a321c', borderRadius: 12}} />
            {[0, 1, 2].map((i) => <Charger key={i} x={60 + i * 170} y={70 + (i % 2) * 20} s={0.9} rot={[-14, 10, -4][i]} />)}
            <Charger x={580} y={lerp(drop, [0, 1], [-260, 80])} s={0.9} rot={18} />
            <div style={{position: 'absolute', left: 340, bottom: 26, width: 120, height: 30, borderRadius: 15, background: C.gold}} />
          </div>
          <Head text="شاحنٌ… رابع!" f={f} at={tNeed} y={300} size={80} color={C.gold} />
          <Sami f={f} x={170} y={1000} s={0.6} surprise={lerp(f, [tNeed, tNeed + 6], [0, 1])} />
        </Cam>
      )}
    </AbsoluteFill>
  );
};

const MathScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t110 = wf('math', 'مئة');
  const tB = wf('math', 'بدل');
  const t95 = wf('math', 'خمسة');
  const l = pop(f, t110 - 3, 10), r = pop(f, tB, 10);
  const tilt = lerp(f, [t110, t110 + 12], [0, 6]) + lerp(f, [tB + 4, tB + 18], [0, 6]);
  const diff = pop(f, t95 + 6, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 650]} tint="#2c2030" />
      <Cam d={d} from={1.06} to={1.0}>
        <Scale x={540} y={560} tilt={tilt}
          left={<div style={{scale: String(l), opacity: Math.min(1, l * 2)}}><Tag v="110" w={240} color={C.red} ink={C.white} edge={C.redD} /></div>}
          right={<div style={{scale: String(r), opacity: Math.min(1, r * 2)}}><Tag v="95" w={240} /></div>} />
        <div style={{position: 'absolute', left: 110, top: 880, width: 260, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, opacity: l}}>مع الشاحن</div>
        <div style={{position: 'absolute', left: 710, top: 760, width: 260, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, opacity: r}}>بلا شاحن</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, flexDirection: 'row-reverse', scale: String(diff), opacity: Math.min(1, diff * 1.5)}}>
          <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.white}}>دفع زيادة</div>
          <div style={{direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 72, color: C.white, background: C.red, borderRadius: 18, padding: '0 22px'}}>+15</div>
        </div>
        <Head text="وفّر عشرة… ودفع أكثر" f={f} at={2} y={260} size={70} color={C.gold} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tLimit = wf('reveal', 'حد');
  const tPush = wf('reveal', 'يدفعنا');
  const tBig = wf('reveal', 'تكبير');
  const game = pop(f, tGame - 2, 9);
  const lim = pop(f, tLimit - 2, 10);
  const grow = lerp(f, [tBig - 4, tBig + 14], [1, 1.45]);
  const flash = f > tGame - 2 && f < tGame + 6 ? 1 - (f - tGame + 2) / 8 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f * 4} floor={1080} spot={[540, 620]} tint="#2a2416" />
      <Cam d={d} from={1.0} to={1.08} origin="50% 60%">
        {/* the finish ribbon: the threshold line that always sits just ahead */}
        <div style={{position: 'absolute', left: 120, right: 120, top: 760, height: 16, background: `repeating-linear-gradient(90deg, ${C.gold} 0 40px, ${C.navy} 40px 80px)`, boxShadow: `0 0 ${50 * lim}px ${C.gold}`, opacity: lim}} />
        <div style={{position: 'absolute', left: 110, top: 600, width: 18, height: 180, background: C.goldD, opacity: lim}} />
        <div style={{position: 'absolute', right: 110, top: 600, width: 18, height: 180, background: C.goldD, opacity: lim}} />
        <WordTag text="حدّ التوصيل المجّاني" w={600} style={{left: 240, top: lerp(lim, [0, 1], [380, 450]), opacity: lim}} />
        {/* a hand-like arrow pushing the cart */}
        <div style={{position: 'absolute', left: lerp(f, [tPush - 4, tPush + 10], [40, 150]), top: 1000, opacity: fadeIn(f, tPush - 4, 6), fontFamily: AR, fontWeight: 1000, fontSize: 120, color: C.gold, direction: 'ltr'}}>➜</div>
        <div style={{position: 'absolute', left: 400, top: 900, scale: String(grow), transformOrigin: '30% 100%'}}>
          <Cart x={0} y={0} s={0.95} spin={f * 10}>
            <Box x={10} y={50} w={80} h={80} color="#3f7cc7" dark="#2a5a96" />
            <Box x={100} y={30} w={100} h={100} color={C.red} dark={C.redD} />
            {grow > 1.15 && <Box x={50} y={-50} w={90} h={90} color="#2e9e5b" dark="#1e6e3e" />}
            {grow > 1.3 && <Box x={150} y={-70} w={80} h={110} color="#7a5cc7" dark="#4f3a86" />}
          </Cart>
        </div>
        <Sami f={f} x={260} y={820} s={0.78} walk />
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.gold, scale: String(game), opacity: Math.min(1, game * 1.4), textShadow: `0 0 50px ${C.gold}66, 0 8px 30px rgba(0,0,0,0.7)`}}>اللعبة</div>
      <AbsoluteFill style={{background: C.gold, opacity: flash * 0.25}} />
    </AbsoluteFill>
  );
};

const Science: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStudy = wf('science', 'ودراسات');
  const tOffer = wf('science', 'العروض');
  const tUp = wf('science', 'ترفع');
  const p1 = pop(f, tStudy - 2, 11), p2 = pop(f, tStudy + 6, 11);
  const up = lerp(f, [tUp - 3, tUp + 18], [0, 1]);
  const offer = pop(f, tOffer - 2, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 640]} />
      <Cam d={d} from={1.0} to={1.05}>
        <div style={{position: 'absolute', left: 80, top: 330, scale: String(p1), opacity: Math.min(1, p1 * 1.5)}}><Paper x={0} y={0} w={330} rot={-6} /></div>
        <div style={{position: 'absolute', left: 660, top: 340, scale: String(p2), opacity: Math.min(1, p2 * 1.5)}}><Paper x={0} y={0} w={330} rot={6} /></div>
        <div style={{position: 'absolute', left: 60, top: 560, width: 380, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 800, fontSize: 30, color: C.white, opacity: 0.8 * p1}}>Marketing Science</div>
        <div style={{position: 'absolute', left: 640, top: 560, width: 380, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 800, fontSize: 30, color: C.white, opacity: 0.8 * p2}}>Harvard Business School</div>
        {/* an order receipt that keeps growing */}
        <div style={{position: 'absolute', left: 590, top: 660, width: 330, height: lerp(up, [0, 1], [200, 560]), background: '#fbfbfb', borderRadius: '10px 10px 0 0', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', opacity: offer, overflow: 'hidden', padding: 22, transformOrigin: '50% 0'}}>
          <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 38, color: C.navy, marginBottom: 12}}>قيمة الطلب</div>
          {Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 14, width: `${80 - (i % 3) * 18}%`, background: i % 4 === 3 ? C.gold : '#c5cad3', borderRadius: 7, marginBottom: 26, marginLeft: 'auto'}} />)}
        </div>
        <div style={{position: 'absolute', left: 820, top: lerp(up, [0, 1], [900, 720]), fontSize: 120, color: '#2e9e5b', fontFamily: AR, fontWeight: 1000, opacity: up, direction: 'ltr'}}>▲</div>
        <WordTag text="توصيل مجّاني" w={380} style={{left: 140, top: 820, rotate: '-6deg', opacity: offer, scale: String(0.8 + 0.2 * offer)}} />
        <Sami f={f} x={300} y={980} s={0.55} nod={lerp(f, [tUp, tUp + 20], [0, 1])} />
        <Source text="Lewis, Singh & Fay 2006 · Ngwe & Chen (HBS)" f={f} at={tStudy} />
      </Cam>
    </AbsoluteFill>
  );
};

const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCost = wf('cost', 'تكلفة');
  const tA = wf('cost', 'الحدود');
  const tB = wf('cost', 'الاشتراكات');
  const tC2 = wf('cost', 'أرباح');
  const drive = lerp(f, [0, 30], [-380, 330]);
  const tagS = pop(f, tCost - 2, 9);
  const srcs = [
    {t: tA, label: 'الحدّ الأدنى', x: 790, y: 360, icon: <div style={{width: 120, height: 26, borderRadius: 13, background: `linear-gradient(90deg, #26384a 15%, ${C.gold} 15%)`}} />},
    {t: tB, label: 'اشتراك', x: 470, y: 330, icon: <div style={{width: 110, height: 70, borderRadius: 12, background: `linear-gradient(135deg, #ffe58a, ${C.gold})`, border: `3px solid ${C.goldD}`}} />},
    {t: tC2, label: 'ربح البائع', x: 150, y: 360, icon: <div style={{width: 110, height: 80, position: 'relative'}}><div style={{position: 'absolute', left: 0, top: 0, width: 110, height: 30, background: `repeating-linear-gradient(90deg, ${C.red} 0 22px, ${C.white} 22px 44px)`, borderRadius: 6}} /><div style={{position: 'absolute', left: 10, top: 30, width: 90, height: 50, background: '#3a4f66'}} /></div>},
  ];
  return (
    <AbsoluteFill>
      <Bg f={f * 3} spot={[540, 800]} />
      <Cam d={d} from={1.04} to={1.0}>
        {srcs.map((s, i) => {
          const p = pop(f, s.t - 3, 10);
          return (
            <div key={i}>
              <div style={{position: 'absolute', left: s.x - 30, top: s.y, width: 240, height: 200, borderRadius: 26, background: 'rgba(38,56,74,0.9)', border: `4px solid ${C.gold}`, scale: String(p), opacity: Math.min(1, p * 1.5), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
                {s.icon}
                <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, whiteSpace: 'nowrap'}}>{s.label}</div>
              </div>
              {/* coins flowing from the source down into the delivery box */}
              {Array.from({length: 5}).map((_, k) => {
                const q = ((f - s.t - k * 5) / 24);
                if (q < 0 || f < s.t) return null;
                const qq = q % 1;
                return <Coin key={k} x={lerp(qq, [0, 1], [s.x + 90, 640], (x) => x)} y={lerp(qq, [0, 1], [s.y + 210, 900], (x) => x)} r={22} rot={qq * 300} o={1 - qq * 0.3} />;
              })}
            </div>
          );
        })}
        <Scooter x={drive} y={830} s={1.1} f={f} />
        <div style={{position: 'absolute', left: drive + 200, top: 700, scale: String(tagS), opacity: Math.min(1, tagS * 1.5)}}><WordTag text="تكلفة" w={260} color={C.red} ink={C.white} edge={C.redD} style={{rotate: '-8deg'}} /></div>
      </Cam>
    </AbsoluteFill>
  );
};

const Legit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tOk = wf('legit', 'مشروع');
  const tFees = wf('legit', 'الرسوم');
  const tHidden = wf('legit', 'المخفية');
  const tPay = wf('legit', 'الدفع');
  const tBan = wf('legit', 'فحظرتها');
  const tUK = wf('legit', 'بريطانيا');
  const ok = pop(f, tOk - 2, 9);
  const fee = lerp(f, [tHidden - 2, tHidden + 10], [0, 1]);
  const ban = pop(f, tBan - 2, 8);
  const dim = lerp(f, [tFees - 4, tFees + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 700]} />
      <Cam d={d} from={1.0} to={1.04}>
        {/* right: legitimate offer, clear condition */}
        <div style={{position: 'absolute', left: 560, top: 330, width: 460, height: 640, borderRadius: 34, background: 'rgba(46,158,91,0.14)', border: '5px solid #2e9e5b', opacity: 1 - 0.45 * dim}}>
          <div style={{position: 'absolute', top: 26, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: '#5fd38d'}}>شرطٌ واضح</div>
          <WordTag text="توصيل مجّاني" w={330} style={{left: 55, top: 150}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 16, flexDirection: 'row-reverse', alignItems: 'center'}}>
            <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 42, color: C.white}}>للطلبات فوق</div>
            <div style={{direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.navy, background: C.gold, borderRadius: 14, padding: '0 14px'}}>100</div>
          </div>
          <Check x={175} y={450} s={ok} />
        </div>
        {/* left: a checkout where a mandatory fee drips in at the end */}
        <Phone x={60} y={330} w={440} h={720} screen="#0b1118">
          <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.gold}}>الدفع</div>
          <Row label="السعر" num="85" s={1} y={140} x={22} w={368} />
          <div style={{position: 'absolute', left: 0, top: 0, translate: `0px ${(1 - fee) * -60}px`, opacity: fee}}>
            <Row label="رسوم إلزامية" num="+?" s={fee} y={250} numColor={C.red} x={22} w={368} ls={38} />
          </div>
          <div style={{position: 'absolute', left: 22, right: 22, top: 380, height: 100, borderRadius: 24, background: C.gold, opacity: 0.25 + 0.5 * pop(f, tPay - 2), display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 42, color: C.white}}>ادفع الآن</div>
          <div style={{position: 'absolute', inset: 0, background: `rgba(233,75,75,${0.18 * ban})`}} />
        </Phone>
        <Stamp text="محظور" s={ban} x={110} y={760} rot={-14} size={80} />
        <Badge text="بريطانيا" s={pop(f, tUK - 2, 10)} y={1110} size={48} bg={C.white} fg={C.navy} rot={3} />
        <Source text="UK DMCC Act 2024 · drip-pricing ban in force 6 Apr 2025" f={f} at={tBan} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAdd = wf('payoff', 'تضيف');
  const tCmp = wf('payoff', 'قارن');
  const tFee = wf('payoff', 'برسوم');
  const tPay = wf('payoff', 'وادفع');
  const tLess = wf('payoff', 'الأقل');
  const ch = pop(f, tAdd - 2, 10);
  const del = pop(f, tFee - 2, 10);
  const tilt = lerp(f, [tCmp, tFee + 10], [0, 7]);
  const win = pop(f, tLess - 2, 8);
  const out = lerp(f, [tPay, tPay + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 640]} tint="#1f2e26" />
      <Cam d={d} from={1.04} to={1.0}>
        <Scale x={540} y={560} tilt={tilt}
          left={<div style={{scale: String(ch), opacity: Math.min(1, ch * 2) * (1 - 0.6 * out), position: 'relative', width: 240, height: 110}}><Charger x={70} y={-150} s={0.7} /><Tag v="25" w={220} style={{left: 10, top: 0}} color={C.red} ink={C.white} edge={C.redD} /></div>}
          right={<div style={{scale: String(del), opacity: Math.min(1, del * 2), position: 'relative', width: 240, height: 110}}><Tag v="10" w={220} style={{left: 10, top: 0, filter: win ? `drop-shadow(0 0 ${30 * win}px ${C.gold})` : undefined}} /></div>} />
        <div style={{position: 'absolute', left: 110, top: 880, width: 300, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, opacity: ch}}>منتجٌ إضافيّ</div>
        <div style={{position: 'absolute', left: 660, top: 760, width: 300, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, opacity: del}}>رسوم التوصيل</div>
        <Check x={790} y={330} s={win} size={130} />
        <Head text="قارِن قبل أن تضيف" f={f} at={tCmp - 4} y={250} size={66} color={C.gold} />
        <Sami f={f} x={150} y={1030} s={0.5} nod={lerp(f, [tLess, tLess + 20], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const arrive = lerp(f, [0, 22], [1150, 640]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[480, 760]} tint="#2a2416" />
      <Cam d={d} from={1.0} to={1.06} origin="40% 60%">
        <Sami f={f} x={260} y={720} s={0.86} nod={lerp(f, [8, 30], [0, 1])} />
        <Cart x={360} y={930} s={0.8}>
          <Box x={20} y={40} w={90} h={90} color="#3f7cc7" dark="#2a5a96" />
          <Box x={120} y={20} w={110} h={110} color={C.red} dark={C.redD} />
        </Cart>
        <div style={{position: 'absolute', left: arrive, top: 980}}><Scooter x={0} y={0} s={0.8} f={f} /></div>
        <Tag v="10" w={200} style={{left: 760, top: 760, rotate: `${6 + 360 * lerp(f, [wf('outro', 'الثمن') - 2, wf('outro', 'الثمن') + 14], [0, 1])}deg`}} />
        {/* the parcel lands at Sami's feet */}
        {(() => {
          const t = wf('outro', 'قبل');
          const p = lerp(f, [t - 8, t + 4], [0, 1], (x) => x * x);
          const b2 = f > t + 4 && f < t + 12 ? Math.sin((f - t - 4) * 1.5) * 10 : 0;
          return <Box x={lerp(p, [0, 1], [760, 120])} y={lerp(p, [0, 1], [880, 1090]) - Math.sin(p * Math.PI) * 220 - b2} w={110} h={90} color={C.gold} dark={C.goldD} o={p > 0 ? 1 : 0} />;
        })()}
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${C.gold}, transparent 60%)`, opacity: 0.35 * Math.max(0, 1 - Math.abs(f - wf('outro', 'الثمن') - 2) / 8)}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', direction: 'rtl', scale: String(logo), opacity: Math.min(1, logo * 1.4), fontFamily: AR, fontWeight: 1000, fontSize: 96, color: C.gold, textShadow: `0 0 40px ${C.gold}55, 0 8px 30px rgba(0,0,0,0.7)`}}>الفخ المالي</div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 1330, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 64, color: C.white, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}}>
        {SLOGAN.map((w, i) => {
          const p = pop(f, wf('outro', w) - 2, 10);
          return <span key={i} style={{display: 'inline-block', margin: '0 8px', opacity: 0.25 + 0.75 * Math.min(1, p), scale: String(0.85 + 0.15 * p), color: i === 5 ? C.gold : C.white}}>{w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, cart: CartScene, nudge: Nudge, add: Add, math: MathScene, reveal: Reveal, science: Science, cost: Cost, legit: Legit, payoff: Payoff, outro: Outro};

export const Ep05Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['يحتاجه', 'المجاني', 'مجاني', 'بعشرة', 'شاحنا', 'وعشرة', 'اللعبة', 'تكبير', 'السلة', 'ترفع', 'تكلفة', 'مشروع', 'المخفية', 'فحظرتها', 'قارن', 'الأقل']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
