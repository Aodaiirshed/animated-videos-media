import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt04_scenes.json';

// الفخ المالي — EP04 «التجربة المجانية» (free trial → auto-renewal). Base helpers from the approved pilot (Money.tsx / EP02).
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', card: '#b98a55', cardD: '#8a6239'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep04Frames = Math.ceil(timing.duration * FPS);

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
      <div style={{position: 'absolute', left: w * 0.16, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: h * 0.52, color: ink}}>{text}</div>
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

/* ---------------- EP04 scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCut = wf('hook', 'تخصم');
  const tMonth = wf('hook', 'شهر');
  const tNot = wf('hook', 'لم');
  const tNothing = wf('hook', 'شيئا');
  const n = [pop(f, -8, 9), pop(f, tCut - 2, 9), pop(f, tMonth - 1, 9)];
  const push = (i: number) => n.slice(i + 1).reduce((a, b) => a + b, 0) * 132;
  const bite = (t: number) => (f > t && f < t + 7 ? Math.sin((f - t) * 2.8) * 10 : 0);
  const shake = bite(-1) + bite(tCut - 2) + bite(tMonth - 1);
  const cart = lerp(f, [tNot - 4, tNothing + 4], [0, 1], ease);
  const empty = pop(f, tNothing - 1, 8);
  const coins = [0, tCut - 2, tMonth - 1];
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 560]} tint="#2c2030" />
      <Cam d={d} from={1.08} to={1.0} y={[30, 0]}>
        <Head text="خصمٌ… كلَّ شهر!" f={f} y={258} size={84} color={C.gold} />
        <CreditCard w={430} rot={-8} glow={0.3 + 0.4 * Math.abs(Math.sin(f / 6))} style={{left: 480 + shake, top: 400}} />
        {/* coins leaving the card on each charge */}
        {coins.map((t, i) => {
          const p = lerp(f, [t, t + 22], [0, 1], (x) => x);
          return p > 0 && p < 1 ? <div key={i} style={{position: 'absolute', left: 640 - p * 240, top: 560 + p * p * 420, width: 70, height: 70, borderRadius: 35, background: `radial-gradient(circle at 35% 35%, #ffe58a, ${C.goldD})`, border: `4px solid ${C.goldD}`, rotate: `${p * 400}deg`}} /> : null;
        })}
        {[0, 1, 2].map((i) => <Notif key={i} x={440} y={690 + push(i)} s={n[i]} />)}
        <Sami f={f} x={210} y={720} s={0.86} surprise={lerp(f, [tCut, tCut + 8], [0.2, 1])} />
        {/* empty shopping cart rolls in: he bought nothing */}
        <div style={{position: 'absolute', left: lerp(cart, [0, 1], [1150, 560]), top: 1080, opacity: Math.min(1, cart * 3)}}>
          <svg width={240} height={190} viewBox="0 0 240 190">
            <path d="M 10 20 L 50 20 L 80 130 L 210 130 L 228 50 L 62 50" stroke={C.white} strokeWidth={10} fill="none" strokeLinejoin="round" />
            <circle cx={95} cy={162} r={18} fill={C.white} style={{rotate: `${cart * -500}deg`}} />
            <circle cx={190} cy={162} r={18} fill={C.white} />
          </svg>
        </div>
        <Stamp text="فارغة" s={empty} x={610} y={990} rot={-10} size={52} />
      </Cam>
    </AbsoluteFill>
  );
};

const Signup: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('signup', 'قبل');
  const tSaw = wf('signup', 'رأى');
  const tOffer = wf('signup', 'عرضا');
  const tFree = wf('signup', 'مجاني');
  const tFull = wf('signup', 'كامل');
  const tEnter = wf('signup', 'أدخل');
  const tCard = wf('signup', 'بطاقتك');
  const rew = pop(f, tBefore - 3, 10) * (1 - lerp(f, [tSaw, tSaw + 8], [0, 1]));
  const phoneIn = lerp(f, [tSaw - 8, tSaw + 8], [0, 1], ease);
  const gift = pop(f, tOffer - 2, 9);
  const lid = lerp(f, [tFree - 6, tFree + 8], [0, 1], ease);
  const free = pop(f, tFree - 2, 8);
  const ring = lerp(f, [tFull - 4, tFull + 14], [0, 1], inOut);
  const form = lerp(f, [tEnter - 6, tEnter + 6], [0, 1], ease);
  const fly = lerp(f, [tCard - 10, tCard + 8], [0, 1], inOut);
  const ok = pop(f, tCard + 6, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[620, 760]} tint="#1f2c40" />
      <Cam d={d} from={1.0} to={1.05} origin="60% 55%">
        {/* rewind: pages fly back */}
        <div style={{position: 'absolute', top: 262, left: 0, right: 0, textAlign: 'center', scale: String(rew), opacity: Math.min(1, rew * 1.5)}}>
          <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.navy, background: C.white, borderRadius: 18, padding: '0 32px', direction: 'rtl'}}>⏪ قبل شهرين</span>
        </div>
        <Phone x={440} y={lerp(phoneIn, [0, 1], [1500, 360])} w={500} h={880}>
          <div style={{height: 110, background: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, direction: 'rtl'}}>تطبيق أفلام</div>
          <div style={{position: 'absolute', left: 30, right: 30, top: 140, height: 330, borderRadius: 30, background: `linear-gradient(160deg, #3a2240, ${C.navy3})`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 62, color: C.gold, scale: String(free), textShadow: `0 0 ${30 * free}px ${C.gold}`}}>شهرٌ مجّاني</div>
            <div style={{scale: String(gift), transformOrigin: '50% 90%', position: 'absolute', inset: 0}}>
              <Gift x={150} y={172} w={150} open={lid * 0.55} />
            </div>
            {/* full-month ring */}
            <svg width={120} height={120} style={{position: 'absolute', left: 300, top: 205, opacity: ring > 0 ? 1 : 0}}>
              <circle cx={60} cy={60} r={46} stroke="#ffffff22" strokeWidth={12} fill="none" />
              <circle cx={60} cy={60} r={46} stroke={C.gold} strokeWidth={12} fill="none" strokeDasharray={289} strokeDashoffset={289 * (1 - ring)} transform="rotate(-90 60 60)" strokeLinecap="round" />
            </svg>
          </div>
          {/* card form */}
          <div style={{position: 'absolute', left: 30, right: 30, top: 500 + (1 - form) * 400, opacity: form}}>
            <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 38, color: C.white, marginBottom: 14}}>أدخل بطاقتك</div>
            <div style={{height: 90, borderRadius: 20, background: '#1b2836', border: `4px solid ${fly > 0.9 ? C.gold : '#3a5370'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 800, fontSize: 40, color: C.white, letterSpacing: 3}}>{fly > 0.9 ? '•••• 4821' : '____ ____'}</div>
            <div style={{marginTop: 22, height: 90, borderRadius: 45, background: ok > 0.5 ? '#2e9e5b' : C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 42, color: C.navy}}>{ok > 0.5 ? '✓' : 'ابدأ مجاناً'}</div>
          </div>
        </Phone>
        <Sami f={f} x={190} y={740} s={0.82} surprise={free * 0.5} />
        {/* the card flies from Sami into the phone */}
        <CreditCard w={lerp(fly, [0, 1], [230, 120])} rot={lerp(fly, [0, 1], [-20, 0])} style={{left: lerp(fly, [0, 1], [230, 640]), top: lerp(fly, [0, 1], [960, 960]) - Math.sin(fly * Math.PI) * 220, opacity: form > 0 && fly < 0.97 ? 1 : 0}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Forget: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWatch = wf('forget', 'شاهد');
  const tTwo = wf('forget', 'حلقتين');
  const tForgot = wf('forget', 'نسي');
  const tFully = wf('forget', 'تماما');
  const e1 = lerp(f, [tWatch - 4, tWatch + 10], [0, 1], (x) => x);
  const e2 = lerp(f, [tTwo - 2, tTwo + 10], [0, 1], (x) => x);
  const off = lerp(f, [tForgot - 2, tForgot + 6], [0, 1], inOut);
  const bubble = pop(f, tWatch, 10) * (1 - lerp(f, [tForgot, tForgot + 6], [0, 1]));
  const poof = lerp(f, [tForgot, tForgot + 14], [0, 1], (x) => x);
  const leave = lerp(f, [tFully - 6, tFully + 20], [0, 1], inOut);
  const dust = lerp(f, [tFully - 2, tFully + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 640]} tint="#202a3c" />
      <Cam d={d} from={1.04} to={1.0}>
        {/* TV on the wall */}
        <div style={{position: 'absolute', left: 150, top: 300, width: 780, height: 460, borderRadius: 26, background: '#05080c', border: `14px solid #2d4258`, boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 ${60 * (1 - off)}px #5aa9e655`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, transform: `scaleY(${1 - off * 0.98})`, background: `linear-gradient(160deg, #2a3e5a, #3a2240)`}}>
            {[e1, e2].map((p, i) => (
              <div key={i} style={{position: 'absolute', top: 70, right: 50 + i * 350, width: 300, height: 290, borderRadius: 20, background: '#1b2836', overflow: 'hidden', boxShadow: '0 10px 20px rgba(0,0,0,0.4)'}}>
                <div style={{height: 180, background: i === 0 ? 'linear-gradient(135deg,#e94b4b88,#f5c84288)' : 'linear-gradient(135deg,#5aa9e688,#2e9e5b88)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <div style={{width: 0, height: 0, borderTop: '28px solid transparent', borderBottom: '28px solid transparent', borderLeft: `46px solid ${C.white}`}} />
                </div>
                <div style={{margin: '26px 20px 0', height: 14, borderRadius: 7, background: '#3a5370'}}><div style={{height: 14, borderRadius: 7, width: `${p * 100}%`, background: C.red}} /></div>
                <Check x={210} y={196} s={pop(f, (i === 0 ? tWatch : tTwo) + 10, 9)} size={70} />
              </div>
            ))}
          </div>
        </div>
        {/* Sami walks away after forgetting */}
        <Sami f={f} x={lerp(leave, [0, 1], [270, -300])} y={760} s={0.86} walk={leave > 0 && leave < 1} />
        {/* thought bubble with the app; it bursts on «نسي» */}
        <div style={{position: 'absolute', left: 330, top: 700, width: 220, height: 170, scale: String(bubble), opacity: Math.min(1, bubble * 1.5), transformOrigin: '0% 100%'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 85, background: C.white}} />
          <div style={{position: 'absolute', left: 70, top: 35, width: 100, height: 100, borderRadius: 24, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: `36px solid ${C.white}`}} />
          </div>
        </div>
        {poof > 0 && poof < 1 && Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <div key={i} style={{position: 'absolute', left: 440 + Math.cos(a) * poof * 160, top: 780 + Math.sin(a) * poof * 120, width: 34 * (1 - poof), height: 34 * (1 - poof), borderRadius: '50%', background: C.white, opacity: 1 - poof}} />;
        })}
        {/* the phone left on the table, gathering dust */}
        <div style={{position: 'absolute', left: 560, top: 1080, width: 400, height: 40, borderRadius: 12, background: '#3a5370'}} />
        <div style={{position: 'absolute', left: 640, top: 950, width: 240, height: 130, borderRadius: 24, background: '#0b1118', border: '8px solid #2d4258', transform: 'perspective(600px) rotateX(55deg)', transformOrigin: '50% 100%'}}>
          <div style={{position: 'absolute', inset: 0, background: 'rgba(150,140,120,0.6)', opacity: dust}} />
        </div>
        <div style={{position: 'absolute', left: 800, top: 870, fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.white, opacity: dust * 0.8, translate: `0px ${-dust * 30}px`}}>z z</div>
      </Cam>
    </AbsoluteFill>
  );
};

const Charge: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEnd = wf('charge', 'انتهى');
  const tMonth = wf('charge', 'الشهر');
  const tTurn = wf('charge', 'فتحولت');
  const tAlone = wf('charge', 'وحدها');
  const tSub = wf('charge', 'اشتراك');
  const tPaid = wf('charge', 'مدفوع');
  const day = Math.max(1, Math.min(30, Math.round(lerp(f, [0, tMonth + 4], [1, 30], (x) => x))));
  const last = pop(f, tMonth + 4, 8);
  const flip = lerp(f, [tTurn - 2, tTurn + 14], [0, 180], inOut);
  const gear = (f - tAlone) * 6 * (f > tAlone - 10 ? 1 : 0);
  const gearIn = pop(f, tAlone - 8, 10);
  const slot = lerp(f, [tSub - 4, tPaid + 4], [0, 1], inOut);
  const coin = lerp(f, [tPaid, tPaid + 16], [0, 1], (x) => x * x);
  const ching = pop(f, tPaid + 2, 7);
  const sand = lerp(f, [0, tEnd + 4], [0, 1], (x) => x);
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 700]} tint="#2a1f2c" />
      <Cam d={d} from={1.0} to={1.05}>
        {/* calendar racing to day 30 */}
        <div style={{position: 'absolute', left: 600, top: 270, width: 330, height: 330, borderRadius: 28, background: C.white, boxShadow: '0 24px 50px rgba(0,0,0,0.5)', overflow: 'hidden', rotate: '4deg'}}>
          <div style={{height: 80, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, direction: 'rtl'}}>التجربة</div>
          <div style={{height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 1000, fontSize: 150, color: day === 30 ? C.red : C.navy}}>{day}</div>
          <div style={{position: 'absolute', left: 60, top: 110, width: 210, height: 200, borderRadius: '50%', border: `10px solid ${C.red}`, scale: String(last), opacity: Math.min(1, last * 1.5)}} />
        </div>
        {/* hourglass running out */}
        <svg width={170} height={260} style={{position: 'absolute', left: 230, top: 300}} viewBox="0 0 170 260">
          <rect x={10} y={0} width={150} height={18} rx={6} fill={C.goldD} />
          <rect x={10} y={242} width={150} height={18} rx={6} fill={C.goldD} />
          <path d="M 25 18 L 145 18 L 95 130 L 145 242 L 25 242 L 75 130 Z" fill="rgba(245,245,245,0.12)" stroke={C.white} strokeWidth={5} />
          <path d={`M ${25 + sand * 45} ${18 + sand * 100} L ${145 - sand * 45} ${18 + sand * 100} L 88 128 L 82 128 Z`} fill={C.gold} opacity={sand < 1 ? 1 : 0} />
          <path d={`M 40 242 L 130 242 L ${85 + 45 * (1 - sand)} ${242 - sand * 80} L ${85 - 45 * (1 - sand)} ${242 - sand * 80} Z`} fill={C.gold} />
        </svg>
        {/* signature: the «مجاني» tag flips by itself into «مدفوع» */}
        <div style={{position: 'absolute', left: 250, top: 660, width: 580, height: 240, transform: `perspective(1200px) rotateY(${flip}deg)`, transformOrigin: '290px 120px'}}>
          {flip < 90 ? <WordTag text="مجّاني" w={560} /> : <div style={{transform: 'scaleX(-1)', position: 'absolute', inset: 0}}><WordTag text="مدفوع" w={560} color={C.red} ink={C.white} edge={C.redD} /></div>}
        </div>
        <div style={{scale: String(gearIn), opacity: Math.min(1, gearIn * 1.5), position: 'absolute', inset: 0, transformOrigin: '160px 1000px'}}>
          <Gear cx={150} cy={980} r={70} rot={gear} />
          <Gear cx={265} cy={1060} r={46} rot={-gear * 1.5 + 18} color={C.gold} />
        </div>
        {/* payment slot eats the card, a coin drops */}
        <div style={{position: 'absolute', left: 520, top: 1010, width: 420, height: 230, borderRadius: 30, background: `linear-gradient(${C.navy3}, #16222e)`, border: `6px solid ${C.gold}`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
          <div style={{position: 'absolute', left: 40, right: 40, top: 40, height: 22, borderRadius: 11, background: '#05080c'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, direction: 'rtl'}}>اشتراك شهري</div>
        </div>
        {/* the card is pulled down into the slot (clipped at the slot mouth) */}
        <div style={{position: 'absolute', left: 520, top: 0, width: 420, height: 1048, overflow: 'hidden'}}>
          <CreditCard w={300} style={{left: 60, top: lerp(slot, [0, 1], [905, 1060])}} />
        </div>
        {coin > 0 && coin < 1 && <div style={{position: 'absolute', left: 690, top: 1240 + coin * 30, width: 80, height: 80, borderRadius: 40, background: `radial-gradient(circle at 35% 35%, #ffe58a, ${C.goldD})`, opacity: 1 - coin}} />}
        <Badge text="بدون أي ضغطة منك" s={pop(f, tAlone - 2, 9)} x={40} y={1110} size={40} bg={C.navy3} fg={C.gold} rot={-3} />
        <Particles n={16} color={C.gold} seed="ching" speed={1.6} size={[4, 9]} opacity={0.8 * ching} area={[540, 950, 400, 300]} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('reveal', 'اللعبة');
  const tRenew = wf('reveal', 'التجديد');
  const tNeed = wf('reveal', 'يحتاج');
  const tOk = wf('reveal', 'موافقتك');
  const tGo = wf('reveal', 'ليستمر');
  const tEnough = wf('reveal', 'يكفي');
  const tForget = wf('reveal', 'تنسى');
  const sw = lerp(f, [tRenew - 2, tRenew + 8], [0, 1], inOut);
  const speed = 2 + sw * 4 + lerp(f, [tGo - 2, tGo + 10], [0, 6]);
  const belt = f * 1 + (f > tRenew ? (f - tRenew) * speed * 0.6 : 0);
  const dlg = pop(f, tOk - 4, 10);
  const dlgGone = lerp(f, [tGo - 2, tGo + 12], [0, 1], inOut);
  const sleep = lerp(f, [tEnough - 6, tEnough + 6], [0, 1]);
  const big = pop(f, tForget - 2, 7);
  const head = pop(f, tGame - 3, 10);
  const shake = f > tForget + 1 && f < tForget + 8 ? Math.sin(f * 2.6) * 8 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 760]} tint="#2c2233" floor={1210} />
      <Cam d={d} from={1.06} to={1.0} x={[shake, 0]}>
        <div style={{position: 'absolute', top: 258, left: 0, right: 0, textAlign: 'center', scale: String(head), opacity: Math.min(1, head * 1.5), fontFamily: AR, fontWeight: 1000, fontSize: 92, color: C.gold, direction: 'rtl', textShadow: `0 0 30px ${C.gold}66`}}>وهنا اللعبة</div>
        {/* the auto-renew machine: month blocks ride a belt into the card's coin chute */}
        <div style={{position: 'absolute', left: 60, right: 60, top: 640, height: 190, borderRadius: 30, background: '#16222e', border: `6px solid ${C.navy3}`, overflow: 'hidden'}}>
          {Array.from({length: 8}).map((_, i) => {
            const x = ((i * 190 + belt * 4) % 1520) - 260;
            return (
              <div key={i} style={{position: 'absolute', left: x, top: 30, width: 150, height: 130, borderRadius: 16, background: C.white, overflow: 'hidden', boxShadow: '0 8px 16px rgba(0,0,0,0.4)'}}>
                <div style={{height: 36, background: C.red}} />
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 94}}>
                  <div style={{width: 56, height: 56, borderRadius: 28, background: `radial-gradient(circle at 35% 35%, #ffe58a, ${C.goldD})`}} />
                </div>
              </div>
            );
          })}
        </div>
        <Gear cx={150} cy={505} r={52} rot={belt * 3} />
        <Gear cx={930} cy={505} r={52} rot={-belt * 3} />
        {/* big switch: «تجديد تلقائي» ON */}
        <div style={{position: 'absolute', left: 250, top: 430, width: 580, height: 150, borderRadius: 75, background: sw > 0.5 ? '#2e9e5b' : '#3a5370', boxShadow: `0 0 ${50 * sw}px #2e9e5b88, 0 18px 40px rgba(0,0,0,0.5)`}}>
          <div style={{position: 'absolute', top: 15, left: lerp(sw, [0, 1], [15, 445]), width: 120, height: 120, borderRadius: 60, background: C.white}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: lerp(sw, [0, 1], [150, 30]), right: lerp(sw, [0, 1], [20, 150]), display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.white, whiteSpace: 'nowrap'}}>تجديد تلقائي</div>
        </div>
        {/* «هل توافق؟» dialog appears and slides away unanswered */}
        <div style={{position: 'absolute', left: 560, top: 900 + dlgGone * 60, width: 420, height: 230, borderRadius: 30, background: C.white, boxShadow: '0 30px 60px rgba(0,0,0,0.55)', scale: String(dlg), opacity: Math.min(1, dlg * 1.5) * (1 - dlgGone), translate: `${dlgGone * 500}px 0px`, filter: `grayscale(${dlgGone})`}}>
          <div style={{textAlign: 'center', marginTop: 28, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.navy}}>هل توافق؟</div>
          <div style={{display: 'flex', justifyContent: 'center', gap: 24, marginTop: 24}}>
            <div style={{width: 150, height: 74, borderRadius: 37, background: '#2e9e5b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 38, color: C.white}}>نعم</div>
            <div style={{width: 150, height: 74, borderRadius: 37, background: '#d0d4da', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 38, color: C.navy}}>لا</div>
          </div>
        </div>
        <Stamp text="لا حاجة" s={pop(f, tNeed - 1, 8) * (1 - dlgGone)} x={610} y={1150} rot={-8} size={48} />
        {/* Sami asleep: forgetting is all it takes */}
        <Sami f={f} x={175} y={900} s={0.72} nod={0} />
        <div style={{position: 'absolute', left: 270, top: 860, fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white, opacity: sleep, translate: `${Math.sin(f / 8) * 8}px ${-sleep * 30 - (f % 40) * 0.6}px`}}>z Z</div>
        <Badge text="يكفي أن تنسى" s={big} x={330} y={1150} size={72} bg={C.red} fg={C.white} rot={-3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Science: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('science', 'تجربة');
  const tMillion = wf('science', 'مليون');
  const tPaper = wf('science', 'لصحيفة');
  const tStay = wf('science', 'ظل');
  const tPay = wf('science', 'يدفعون');
  const tDidnt = wf('science', 'لم');
  const chip = pop(f, tExp - 4, 10);
  const count = Math.round(lerp(f, [tExp, tMillion + 8], [0, 1000000], (x) => x));
  const paper = pop(f, tPaper - 3, 10);
  const pay = lerp(f, [tStay - 2, tPay + 8], [0, 1], (x) => x);
  const unread = pop(f, tDidnt - 2, 8);
  const cols = 12, rows = 6;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 760]} tint="#1c3247" />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', top: 258, left: 0, right: 0, textAlign: 'center', scale: String(chip), opacity: Math.min(1, chip * 1.5)}}>
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 54, color: C.white, direction: 'rtl'}}>تجربة ميدانية على القرّاء</div>
          <div style={{display: 'inline-block', marginTop: 8, fontFamily: AR, fontWeight: 1000, fontSize: 80, color: C.navy, background: C.gold, borderRadius: 18, padding: '0 30px', direction: 'ltr', unicodeBidi: 'isolate'}}>{count.toLocaleString('en-US')}+</div>
        </div>
        {/* readers grid fills in waves */}
        {Array.from({length: cols * rows}).map((_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const appear = pop(f, tExp + (c + r) * 0.9, 12);
          const payer = random(`p${i}`) < 0.5;
          const gold = payer ? pay : 0;
          return <Reader key={i} x={80 + c * 78} y={520 + r * 70} s={1.15 * appear} o={Math.min(1, appear * 1.5)} color={gold > 0.5 ? C.gold : '#5d7690'} />;
        })}
        {/* coins rising from the paying readers */}
        {pay > 0 && Array.from({length: 14}).map((_, i) => {
          const ph = ((f - tStay) * 1.6 + i * 23) % 80;
          return <div key={i} style={{position: 'absolute', left: 100 + random(`cx${i}`) * 880, top: 1000 - ph * 6, width: 30, height: 30, borderRadius: 15, background: `radial-gradient(circle at 35% 35%, #ffe58a, ${C.goldD})`, opacity: (1 - ph / 80) * Math.min(1, pay * 2)}} />;
        })}
        {/* the newspaper they kept paying for, unread */}
        <div style={{scale: String(paper), transformOrigin: '540px 1120px', position: 'absolute', inset: 0}}>
          <div style={{position: 'absolute', left: 300, top: 955, width: 480, height: 70, borderRadius: 14, background: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white}}>صحيفة أوروبية كبرى</div>
          {[0, 1, 2].map((i) => <Paper key={i} x={360 + i * 40} y={1100 - i * 20} w={280} rot={-6 + i * 5} dust={unread * 0.8} />)}
        </div>
        <Stamp text="لم تُقرأ" s={unread} x={640} y={1150} rot={-10} size={52} />
      </Cam>
      <Source text="Miller, Sahni & Strulov-Shlain · field experiment, 2018–2020" f={f} at={tPaper} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWow = wf('twist', 'والمفاجأة');
  const tLost = wf('twist', 'خسرت');
  const tSubs = wf('twist', 'مشتركين');
  const tLong = wf('twist', 'المدى');
  const wow = pop(f, tWow - 2, 7);
  const lost = lerp(f, [tLost - 2, tSubs + 16], [0, 1], (x) => x);
  const road = lerp(f, [tLong - 6, tLong + 16], [0, 1], inOut);
  const longB = pop(f, tLong - 1, 9);
  const dim = lerp(f, [tLost, tLost + 20], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1160} spot={[540, 700]} tint="#2a2030" />
      <Cam d={d} from={1.0} to={1.08} origin="50% 60%">
        <div style={{position: 'absolute', top: 258, left: 0, right: 0, textAlign: 'center', scale: String(wow), opacity: Math.min(1, wow * 1.5)}}>
          <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 88, color: C.navy, background: C.gold, borderRadius: 20, padding: '0 36px', direction: 'rtl', rotate: '-3deg'}}>المفاجأة!</span>
        </div>
        {/* road to the horizon = the long run */}
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M 380 1300 L 700 1300 L ${560 + 20} ${1160 - road * 300} L ${540 - 20} ${1160 - road * 300} Z`} fill="#2d4258" />
          {[0, 1, 2, 3].map((i) => { const t = i / 4; const y = 1290 - t * 300 * road; return road > t ? <rect key={i} x={540 - 8 * (1 - t)} y={y - 30 * (1 - t)} width={16 * (1 - t) + 2} height={24 * (1 - t) + 2} fill={C.gold} /> : null; })}
        </svg>
        {/* the newspaper building */}
        <div style={{position: 'absolute', left: 300, top: 470, width: 480, height: 520, filter: `brightness(${1 - dim * 0.4})`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 90, background: C.navy3, borderRadius: '20px 20px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 48, color: C.gold}}>الصحيفة</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 90, bottom: 0, background: '#1f3044', border: `6px solid ${C.navy3}`}}>
            {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 40 + (i % 3) * 140, top: 40 + Math.floor(i / 3) * 110, width: 100, height: 70, borderRadius: 8, background: random(`w${i}`) < 0.6 - dim * 0.4 ? '#ffe58a' : '#2d4258'}} />)}
            <div style={{position: 'absolute', left: 185, bottom: 0, width: 110, height: 100, borderRadius: '50px 50px 0 0', background: '#0b1118'}} />
          </div>
        </div>
        {/* subscribers walk out of the door and away */}
        {Array.from({length: 9}).map((_, i) => {
          const st = i * 0.07;
          const p = Math.max(0, Math.min(1, (lost - st) / 0.5));
          const side = i % 2 ? 1 : -1;
          return <Reader key={i} x={520 + side * p * (200 + i * 40)} y={930 + p * 160 - (i % 3) * 10} s={1.6} color={p > 0.05 ? '#9aa3ad' : C.gold} o={p > 0 ? 1 - p * 0.7 : 0} />;
        })}
        {/* the subscriber tag drops */}
        <div style={{position: 'absolute', left: 760, top: 560 + lost * 80, rotate: `${lost * 20}deg`, opacity: Math.min(1, pop(f, tSubs - 4, 9) * 1.5)}}>
          <Tag v="↓" w={190} color={C.red} ink={C.white} edge={C.redD} style={{left: 0, top: 0}} />
        </div>
        <Badge text="على المدى البعيد" s={longB} y={1170} size={64} bg={C.navy3} fg={C.gold} rot={-2} />
      </Cam>
      <Source text="Miller, Sahni & Strulov-Shlain (Stanford GSB 2023; 2026 version)" f={f} at={tLost} />
    </AbsoluteFill>
  );
};

const Law: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tUS = wf('law', 'أمريكا');
  const tMust = wf('law', 'يلزم');
  const tTerms = wf('law', 'بشروط');
  const tClear = wf('law', 'واضحة');
  const tCancel = wf('law', 'وإلغاء');
  const tEasy = wf('law', 'سهل');
  const reg = pop(f, tUS - 4, 10);
  const gavel = lerp(f, [tMust - 6, tMust, tMust + 6], [-40, 10, 0], inOut);
  const hit = f > tMust && f < tMust + 7 ? Math.sin(f * 2.8) * 7 : 0;
  const doc = pop(f, tTerms - 4, 10);
  const zoom = lerp(f, [tClear - 4, tClear + 10], [0, 1], ease);
  const btn = pop(f, tCancel - 4, 9);
  const press = lerp(f, [tEasy - 6, tEasy, tEasy + 5], [0, 1, 0.3], inOut);
  const done = pop(f, tEasy + 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 760]} tint="#1f2c40" />
      <Cam d={d} from={1.0} to={1.04} x={[hit, 0]}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 255, display: 'flex', flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 26, scale: String(reg), opacity: Math.min(1, reg * 1.5)}}>
          <svg width={150} height={140} viewBox="0 0 150 140">
            <path d="M 10 40 L 75 5 L 140 40 Z" fill={C.gold} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={22 + i * 30} y={48} width={16} height={68} fill={C.white} />)}
            <rect x={6} y={118} width={138} height={16} fill={C.gold} />
          </svg>
          <div style={{textAlign: 'right'}}>
            <div style={{fontFamily: AR, fontWeight: 900, fontSize: 52, color: C.white, lineHeight: 1.2, direction: 'rtl'}}>القانون الأمريكي</div>
            <div style={{fontFamily: AR, fontWeight: 800, fontSize: 34, color: C.gold, direction: 'ltr', unicodeBidi: 'isolate', textAlign: 'right'}}>FTC · ROSCA</div>
          </div>
        </div>
        {/* gavel */}
        <div style={{position: 'absolute', left: 820, top: 440, rotate: `${gavel}deg`, transformOrigin: '20px 120px', opacity: Math.min(1, reg * 1.5)}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 120, height: 60, borderRadius: 12, background: '#8a6239'}} />
          <div style={{position: 'absolute', left: 50, top: 50, width: 20, height: 130, borderRadius: 8, background: '#b98a55'}} />
        </div>
        {/* the contract: lines become big, clear terms */}
        <div style={{position: 'absolute', left: 170, top: 470, width: 600, height: 470, borderRadius: 20, background: '#fbfbfb', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', scale: String(doc), opacity: Math.min(1, doc * 1.5), padding: 40, rotate: '-2deg'}}>
          <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy, marginBottom: 20}}>شروط الاشتراك</div>
          {zoom < 0.5 ? [0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{height: 12, width: `${95 - (i % 3) * 15}%`, background: '#c5cad3', borderRadius: 6, marginBottom: 22, marginLeft: 'auto'}} />) : (
            <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.navy, lineHeight: 1.65, scale: String(0.8 + zoom * 0.2), transformOrigin: '100% 0'}}>
              <div>• متى يبدأ الدفع</div>
              <div>• كم ستدفع</div>
              <div>• كيف تُلغي</div>
            </div>
          )}
        </div>
        <Check x={110} y={430} s={pop(f, tClear + 4, 8)} size={110} />
        {/* the cancel button: one easy tap */}
        <div style={{position: 'absolute', left: 300, top: 1010, width: 480, height: 150, borderRadius: 75, background: done > 0.5 ? '#2e9e5b' : C.red, boxShadow: `0 ${16 - press * 12}px 0 ${done > 0.5 ? '#1f6e3f' : C.redD}, 0 30px 50px rgba(0,0,0,0.5)`, translate: `0px ${press * 12}px`, scale: String(btn), display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 66, color: C.white}}>{done > 0.5 ? 'تمّ الإلغاء ✓' : 'إلغاء'}</div>
        <div style={{position: 'absolute', left: 620, top: lerp(press, [0, 1], [1220, 1090]), width: 80, height: 80, borderRadius: 40, background: 'rgba(245,245,245,0.85)', boxShadow: '0 0 0 14px rgba(245,245,245,0.25)', opacity: btn > 0.5 && done < 0.9 ? 1 : 0}} />
        <Badge text="بضغطة واحدة" s={done} x={60} y={1185} size={44} bg={C.gold} fg={C.navy} rot={-4} />
      </Cam>
      <Source text="FTC · Restore Online Shoppers' Confidence Act" f={f} at={tMust} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStart = wf('payoff', 'تبدأ');
  const tPut = wf('payoff', 'ضع');
  const tRem = wf('payoff', 'تذكيرا');
  const tEnd = wf('payoff', 'نهايتها');
  const tCheck = wf('payoff', 'وراجع');
  const tStmt = wf('payoff', 'كشف');
  const span = lerp(f, [tStart - 4, tStart + 16], [0, 1], inOut);
  const bell = lerp(f, [tPut - 6, tRem + 4], [0, 1], (x) => 1 - Math.pow(1 - x, 3));
  const ring = f > tRem + 4 ? Math.sin((f - tRem) * 1.4) * 14 * Math.max(0, 1 - (f - tRem) / 40) : 0;
  const banner = lerp(f, [tEnd - 4, tEnd + 8], [0, 1], ease);
  const slide = lerp(f, [tCheck - 8, tCheck + 8], [0, 1], ease);
  const scan = lerp(f, [tStmt - 4, tStmt + 20], [0, 1], inOut);
  const found = pop(f, tStmt + 14, 8);
  const cell = 70, gx = 54, gy = 230;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 760]} tint="#23331f" />
      <Cam d={d} from={1.02} to={1.0} x={[0, -40]}>
        <Phone x={lerp(slide, [0, 1], [290, 470])} y={290} w={500} h={880} screen="#101820">
          <div style={{height: 110, background: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white}}>التقويم</div>
          {/* reminder banner drops from the top */}
          <div style={{position: 'absolute', left: 20, right: 20, top: lerp(banner, [0, 1], [-160, 120]), height: 100, borderRadius: 24, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 36, color: C.navy, boxShadow: '0 16px 30px rgba(0,0,0,0.5)', zIndex: 3}}>🔔 تذكير: ألغِ التجربة</div>
          {Array.from({length: 35}).map((_, i) => {
            const c = i % 7, r = Math.floor(i / 7);
            const inTrial = i >= 3 && i <= 32;
            const isEnd = i === 31;
            const on = inTrial && (i - 3) / 30 < span;
            return <div key={i} style={{position: 'absolute', right: gx + c * (cell - 6) - 30, top: gy + 30 + r * (cell + 12), width: cell - 14, height: cell, borderRadius: 14, background: isEnd && bell > 0.9 ? C.red : on ? `${C.gold}cc` : '#26384a'}} />;
          })}
          {/* bell lands on the day before the end */}
          <div style={{position: 'absolute', left: 90, top: lerp(bell, [0, 1], [-100, gy + 30 + 4 * 82 - 76]), fontSize: 80, rotate: `${ring}deg`, transformOrigin: '50% 10%', opacity: bell > 0 ? 1 : 0}}>🔔</div>
        </Phone>
        {/* the card statement with a magnifier */}
        <div style={{position: 'absolute', left: lerp(slide, [0, 1], [-520, 50]), top: 470, width: 430, height: 600, borderRadius: 16, background: '#fbfbfb', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', rotate: '-4deg', padding: 30}}>
          <div style={{direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.navy, marginBottom: 18}}>كشف البطاقة</div>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 64, borderBottom: '3px solid #e2e5ea', background: i === 3 ? `rgba(233,75,75,${0.25 * found})` : undefined}}>
              <div style={{width: 80, height: 14, borderRadius: 7, background: i === 3 ? C.red : '#c5cad3'}} />
              <div style={{width: 180 - (i % 2) * 40, height: 14, borderRadius: 7, background: '#c5cad3'}} />
            </div>
          ))}
          <div style={{position: 'absolute', left: 30, right: 30, top: 286, height: 70, borderRadius: 35, border: `6px solid ${C.red}`, scale: String(found), opacity: Math.min(1, found * 1.5)}} />
        </div>
        <div style={{position: 'absolute', left: lerp(scan, [0, 1], [300, 180]), top: lerp(scan, [0, 1], [560, 760]), width: 170, height: 170, opacity: slide, pointerEvents: 'none'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `14px solid ${C.gold}`, background: 'rgba(245,245,245,0.12)'}} />
          <div style={{position: 'absolute', left: 140, top: 140, width: 26, height: 90, borderRadius: 13, background: C.gold, rotate: '-45deg', transformOrigin: '13px 0'}} />
        </div>
        <Badge text="اشتراك منسيّ؟" s={found} x={40} y={1110} size={50} bg={C.red} fg={C.white} rot={-4} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEnd = wf('outro', 'الثمن');
  const logo = pop(f, 4, 12);
  const safe = lerp(f, [4, 26], [0, 1], inOut);
  const lock = pop(f, tEnd - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[420, 760]} tint="#2a2416" />
      <Cam d={d} from={1.0} to={1.06} origin="40% 60%">
        <Gift x={640} y={860} w={230} open={0} grey={0.5} />
        <WordTag text="مجّاني؟" w={300} color={C.white} ink={C.navy} edge="#9aa3ad" style={{left: 620, top: 700, rotate: '6deg'}} />
        <Sami f={f} x={240} y={720} s={0.86} nod={lerp(f, [6, 30], [0, 1])} />
        {/* the card goes back into a wallet and locks */}
        <div style={{position: 'absolute', left: 390, top: 900, width: 230, height: 160, borderRadius: 22, background: '#6b4a2a', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', left: 380, top: 900, width: 260, height: 200, overflow: 'hidden'}}>
          <CreditCard w={200} style={{left: 30, top: lerp(safe, [0, 1], [-140, 40])}} />
        </div>
        <div style={{position: 'absolute', left: 380, top: 980, width: 260, height: 120, borderRadius: 22, background: '#8a6239'}} />
        <div style={{position: 'absolute', left: 470, top: 1000, width: 80, height: 80, borderRadius: 40, background: C.gold, scale: String(lock), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44}}>🔒</div>
      </Cam>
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, signup: Signup, forget: Forget, charge: Charge, reveal: Reveal, science: Science, twist: Twist, law: Law, payoff: Payoff, outro: Outro};

export const Ep04Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['تخصم', 'شيئا', 'مجاني', 'بطاقتك', 'نسي', 'مدفوع', 'اللعبة', 'التلقائي', 'تنسى', 'مليون', 'يدفعون', 'خسرت', 'واضحة', 'سهل', 'تذكيرا', 'كشف']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
