import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep30_scenes.json';

// الفخ المالي — EP30 «زيٌّ بثمانِمئةِ عملة… فكم دفعَ سامي حقًّا؟» (in-game coin packs that never match the item price).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip, hand) reused from the pilot/EP22–EP29; all EP30 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep30Frames = Math.ceil(timing.duration * FPS);
const nrm = (x: string) => stripTashkeel(x).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const wf = (s: string, w: string, n = 0) => {
  if (!timing.words.filter((x) => x.s === s && nrm(x.w) === nrm(w))[n]) throw new Error(`word not found: ${s}/${w}/${n}`);
  return localF(timing, s, wordTime(timing, s, w, n));
};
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
const Tag: React.FC<{v: string; w?: number; color?: string; ink?: string; rot?: number; style?: React.CSSProperties; edge?: string; font?: number; rtl?: boolean}> = ({v, w = 460, color = C.gold, ink = C.navy, rot = 0, style, edge = C.goldD, font, rtl}) => {
  const h = w * 0.52;
  const path = `M ${w * 0.2} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.2} ${h} L 0 ${h / 2} Z`;
  return (
    <div style={{position: 'absolute', width: w, height: h, transform: `rotate(${rot}deg)`, ...style}}>
      <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(14,16)" fill={edge} />
        <path d={path} transform="translate(7,8)" fill={edge} />
        <path d={path} fill={color} />
        <circle cx={w * 0.13} cy={h / 2} r={w * 0.035} fill={C.navy} />
        <path d={`M ${w * 0.13} ${h / 2} C ${-w * 0.1} ${h * 0.2}, ${-w * 0.2} ${-h * 0.3}, ${-w * 0.05} ${-h * 0.6}`} stroke={C.white} strokeWidth={5} fill="none" opacity={0.8} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.2, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: rtl ? 'rtl' : 'ltr', fontFamily: AR, fontWeight: 900, fontSize: font ?? h * 0.62, color: ink, whiteSpace: 'nowrap'}}>{v}</div>
    </div>
  );
};

/** Recurring character "سامي": stylized shopper, no realistic face. */
const Sami: React.FC<{f: number; x: number; y: number; s?: number; walk?: boolean; flip?: boolean; surprise?: number; bag?: boolean; nod?: number; tired?: number; arm?: number; look?: number; children?: React.ReactNode}> = ({f, x, y, s = 1, walk = false, flip = false, surprise = 0, bag = false, nod = 0, tired = 0, arm = 0, look = 0, children}) => {
  const step = walk ? Math.sin(f / 3.2) : 0;
  const bob = walk ? Math.abs(Math.sin(f / 3.2)) * -10 : Math.sin(f / 18) * 3 + tired * 26;
  const blink = (f % 95) < 4 ? 0.15 : 1;
  const eye = 7 + surprise * 6;
  const headTilt = Math.sin(nod * Math.PI * 2) * 8 + tired * 14;
  return (
    <svg width={340} height={600} viewBox="-170 -80 340 600" style={{position: 'absolute', left: x - 170 * s, top: y - 80 * s, width: 340 * s, height: 600 * s, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <ellipse cx={0} cy={505} rx={95} ry={16} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${bob})`}>
        <rect x={-42} y={330} width={34} height={150 - tired * 26} rx={16} fill="#1c2a39" transform={`rotate(${step * 16} -25 330)`} />
        <rect x={8} y={330} width={34} height={150 - tired * 26} rx={16} fill="#22344a" transform={`rotate(${-step * 16} 25 330)`} />
        <ellipse cx={-25 + step * 20} cy={482 - tired * 26} rx={30} ry={13} fill={C.white} />
        <ellipse cx={25 - step * 20} cy={482 - tired * 26} rx={30} ry={13} fill="#d9d9d9" />
        <path d="M -80 180 Q -85 120 -40 110 L 40 110 Q 85 120 80 180 L 72 345 Q 0 365 -72 345 Z" fill={C.navy3} />
        <path d="M -80 180 Q -85 120 -40 110 L 0 110 L 0 352 Q -40 352 -72 345 Z" fill="#2d4258" />
        <path d="M -48 112 Q 0 150 48 112 L 40 136 Q 0 166 -40 136 Z" fill={C.gold} />
        <rect x={-104} y={128} width={30} height={160} rx={15} fill="#2d4258" transform={`rotate(${8 - step * 12 + tired * 10} -90 135)`} />
        <g transform={`rotate(${-8 + step * 12 - arm * 70 - tired * 6} 90 135)`}>
          <rect x={74} y={128} width={30} height={160} rx={15} fill={C.navy3} />
          {bag && (
            <g transform="translate(89 290)">
              <path d="M -16 0 Q 0 -34 16 0" stroke={C.white} strokeWidth={5} fill="none" />
              <rect x={-38} y={0} width={76} height={86} rx={8} fill={C.red} />
            </g>
          )}
          {children}
        </g>
        <g transform={`rotate(${headTilt} 0 70)`}>
          <rect x={-14} y={88} width={28} height={26} fill={C.skin} />
          <circle cx={0} cy={40} r={64} fill={C.skin} />
          <path d="M -64 34 Q -60 -30 0 -26 Q 62 -28 66 30 Q 40 6 0 8 Q -36 6 -64 34 Z" fill="#2a1d14" />
          {tired > 0.4 ? (
            <>
              <path d="M -32 50 L -12 50" stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
              <path d="M 12 50 L 32 50" stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
              <path d="M -14 86 Q 0 76 14 86" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx={-22 + look * 7} cy={48 - Math.abs(look) * 2} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
              <ellipse cx={22 + look * 7} cy={48 - Math.abs(look) * 2} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
              {surprise > 0.3 ? <ellipse cx={0} cy={80} rx={9} ry={12 * surprise} fill={C.navy} /> : <path d="M -14 78 Q 0 88 14 78" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />}
            </>
          )}
          {tired > 0.2 && [0, 1].map((i) => {
            const p = ((f + i * 14) % 28) / 28;
            return <path key={i} d={`M ${58 + i * 10} ${10 + p * 50} q 8 14 0 22 q -8 -8 0 -22 Z`} fill="#8fd3ff" opacity={(1 - p) * tired} />;
          })}
        </g>
      </g>
    </svg>
  );
};

const Head: React.FC<{text: React.ReactNode; f: number; at?: number; y?: number; size?: number; color?: string}> = ({text, f, at = 0, y = 250, size = 84, color = C.white}) => (
  <div style={{position: 'absolute', top: y, left: 50, right: 50, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: size, color, lineHeight: 1.25,
    opacity: at <= 0 ? 1 : fadeIn(f, at, 8), translate: `0px ${at <= 0 ? 0 : lerp(f, [at, at + 12], [30, 0])}px`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
    {text}
  </div>
);

const Ltr: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>;

const Badge: React.FC<{text: string; s: number; x?: number; y: number; bg?: string; fg?: string; size?: number; rot?: number; ltr?: boolean}> = ({text, s, x, y, bg = C.gold, fg = C.navy, size = 56, rot = -4, ltr}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: 'center', direction: ltr ? 'ltr' : 'rtl', scale: String(s), opacity: Math.min(1, s * 1.5)}}>
    <span style={{display: 'inline-block', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: '4px 30px', borderRadius: 18, rotate: `${rot}deg`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

const Source: React.FC<{text: string; f: number; at?: number; y?: number; left?: boolean}> = ({text, f, at = 0, y = 1290, left = false}) => (
  <div style={{position: 'absolute', top: y, left: left ? 60 : 0, right: 0, textAlign: left ? 'left' : 'center', fontFamily: AR, fontWeight: 600, fontSize: 28, color: C.white, opacity: 0.55 * fadeIn(f, at, 12), direction: 'ltr'}}>{text}</div>
);

const Stamp: React.FC<{text: string; s: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, s, x, y, rot = -12, size = 72, color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s > 0.01 ? 2 - s : 0), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
    <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 22, padding: '0 30px', lineHeight: 1.35, background: 'rgba(16,24,32,0.82)', direction: 'rtl', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);


const Check: React.FC<{x: number; y: number; s: number; size?: number; color?: string; mark?: string}> = ({x, y, s, size = 110, color = C.green, mark = '✓'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size / 2, background: color, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: size * 0.68, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(s), boxShadow: `0 0 ${40 * s}px ${color}`}}>{mark}</div>
);

const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 30, o = 1}) => (
  <svg width={r * 2 + 8} height={r * 2 + 12} style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible', opacity: o}}>
    <ellipse cx={r + 2} cy={r + 7} rx={r} ry={r} fill={C.goldD} />
    <ellipse cx={r} cy={r} rx={r} ry={r} fill={C.gold} />
    <ellipse cx={r} cy={r} rx={r * 0.62} ry={r * 0.62} fill="none" stroke={C.goldD} strokeWidth={4} />
  </svg>
);

const Label: React.FC<{text: string; x?: number; y: number; w?: number; s?: number; color?: string; size?: number}> = ({text, x, y, w, s = 1, color = C.white, size = 52}) => (
  <div style={{position: 'absolute', left: x ?? 0, width: w, right: x === undefined ? 0 : undefined, top: y, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: size, color, opacity: Math.min(1, s * 1.5), scale: String(0.8 + 0.2 * Math.min(1, s)), textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>{text}</div>
);
const roll = (f: number, at: number, a: number, b: number, len = 14) => Math.round(lerp(f, [at, at + len], [a, b], inOut));

/** Red minus chip (LTR digits), e.g. «−40». */
const Chip: React.FC<{x: number; y: number; s: number; v: string; size?: number; rot?: number; o?: number; bg?: string}> = ({x, y, s, v, size = 80, rot = 8, o = 1, bg = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`}}>
    <div style={{fontFamily: AR, fontWeight: 1000, fontSize: size, color: C.white, background: bg, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 34px', lineHeight: 1.25, direction: 'ltr', boxShadow: `0 16px 30px rgba(0,0,0,0.5), 0 0 30px ${bg}88`, whiteSpace: 'nowrap'}}>{v}</div>
  </div>
);
/** Screen position of Sami's raised (viewer-right) hand for a given arm value. */
const hand = (x: number, y: number, sc: number, arm: number): [number, number] => {
  const th = ((-8 - arm * 70) * Math.PI) / 180;
  const vx = -1, vy = 153;
  return [x + (90 + vx * Math.cos(th) - vy * Math.sin(th)) * sc, y + (135 + vx * Math.sin(th) + vy * Math.cos(th)) * sc];
};


/* ---------- EP30 objects: game shop phone, outfit, coin packs, coin columns, leftover slice, locks, rule cards ---------- */
const KEY = '#0f5a46';   // EP30 key colour: emerald (EP29 violet, EP28 cobalt, EP27 wine, EP26 rust, EP25 teal)
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
/** Flat coin glyph for inline use next to a number. */
const CoinG: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{display: 'inline-block', verticalAlign: 'middle'}}>
    <circle cx={4} cy={6} r={44} fill={C.goldD} />
    <circle r={44} fill={C.gold} />
    <circle r={28} fill="none" stroke={C.goldD} strokeWidth={7} />
    <path d="M -10 -14 L 0 -24 L 10 -14 L 0 14 Z" fill={C.goldD} />
  </svg>
);
/** «800 🪙» — number + coin, always LTR. */
const Coins: React.FC<{v: string; size: number; color?: string}> = ({v, size, color = C.navy}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-flex', alignItems: 'center', gap: size * 0.12}}>
    <Num v={v} size={size} color={color} /><CoinG size={size * 0.8} />
  </span>
);

/** Game outfit (hoodie with a lightning emblem). */
const Outfit: React.FC<{x: number; y: number; s?: number; color?: string; o?: number; rot?: number; lock?: number}> = ({x, y, s = 1, color = C.red, o = 1, rot = 0, lock = 0}) => (
  <div style={{position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, scale: String(s), opacity: o * Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
    <svg width={220} height={220} viewBox="-110 -110 220 220" style={{overflow: 'visible'}}>
      <path d="M -40 -84 Q 0 -60 40 -84 L 96 -50 L 76 6 L 52 -6 L 52 90 L -52 90 L -52 -6 L -76 6 L -96 -50 Z" transform="translate(8 10)" fill="#000" opacity={0.35} />
      <path d="M -40 -84 Q 0 -60 40 -84 L 96 -50 L 76 6 L 52 -6 L 52 90 L -52 90 L -52 -6 L -76 6 L -96 -50 Z" fill={color} />
      <path d="M -40 -84 Q 0 -40 40 -84 Q 22 -58 0 -54 Q -22 -58 -40 -84 Z" fill="rgba(0,0,0,0.25)" />
      <path d="M 8 -30 L -18 12 L 2 12 L -8 48 L 22 2 L 2 2 Z" fill={C.gold} />
      <rect x={-52} y={74} width={104} height={16} fill="rgba(0,0,0,0.25)" />
    </svg>
    {lock > 0.01 && (
      <div style={{position: 'absolute', left: 60, top: 60, width: 100, height: 100, scale: String(Math.min(1, lock)), opacity: Math.min(1, lock * 1.6)}}>
        <svg width={100} height={100} viewBox="-50 -50 100 100">
          <circle r={48} fill={C.navy} stroke={C.red} strokeWidth={6} />
          <path d="M -14 -6 L -14 -18 Q -14 -32 0 -32 Q 14 -32 14 -18 L 14 -6" stroke={C.white} strokeWidth={7} fill="none" />
          <rect x={-22} y={-8} width={44} height={36} rx={7} fill={C.white} />
        </svg>
      </div>
    )}
  </div>
);

/** Shop card: title band, icon area, big LTR value, Arabic sub line. */
const Card: React.FC<{x: number; y: number; w?: number; title: string; icon: React.ReactNode; value: React.ReactNode; sub?: React.ReactNode; tone?: 'gold' | 'white'; s?: number; glow?: number; rot?: number}> = ({x, y, w = 360, title, icon, value, sub, tone = 'gold', s = 1, glow = 0, rot = 0}) => {
  const k = w / 360;
  const bg = tone === 'gold' ? C.gold : C.white;
  const edge = tone === 'gold' ? C.goldD : '#9aa6b2';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 400 * k, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
      <div style={{position: 'absolute', left: 12 * k, top: 16 * k, width: w, height: 400 * k, borderRadius: 34 * k, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 34 * k, background: bg, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${bg}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44 * k, color: bg}}>{title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 84 * k, height: 170 * k, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 262 * k, textAlign: 'center'}}>{value}</div>
        {sub && <div style={{position: 'absolute', left: 0, right: 0, top: 346 * k, textAlign: 'center'}}>{sub}</div>}
      </div>
    </div>
  );
};
/** Pile of coins (icon). */
const Pile: React.FC<{n?: number; r?: number}> = ({n = 5, r = 34}) => (
  <svg width={r * 6} height={r * 4.4} viewBox={`${-r * 3} ${-r * 3.4} ${r * 6} ${r * 4.4}`}>
    {Array.from({length: n}).map((_, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const cx = (col - 1) * r * 1.5 + row * r * 0.75, cy = -row * r * 1.1;
      return <g key={i}><ellipse cx={cx + 3} cy={cy + 5} rx={r} ry={r * 0.6} fill={C.goldD} /><ellipse cx={cx} cy={cy} rx={r} ry={r * 0.6} fill={C.gold} /><ellipse cx={cx} cy={cy} rx={r * 0.6} ry={r * 0.36} fill="none" stroke={C.goldD} strokeWidth={4} /></g>;
    })}
  </svg>
);
const ItemCard: React.FC<Omit<React.ComponentProps<typeof Card>, 'title' | 'icon' | 'value'> & {f: number}> = ({f, ...p}) => (
  <Card title="الزي" icon={<div style={{position: 'relative', width: 220, height: 220, scale: '0.82', rotate: `${Math.sin(f / 14) * 4}deg`}}><Outfit x={110} y={110} /></div>} value={<Coins v="800" size={92} />} {...p} />
);
const PackCard: React.FC<Omit<React.ComponentProps<typeof Card>, 'title' | 'icon' | 'value'>> = (p) => (
  <Card title="الحزمة" tone="white" icon={<Pile n={5} r={32} />} value={<Coins v="500" size={92} />} {...p} />
);

/** Rate box: LTR formula built term by term. terms: [node, progress]. */
const Rate: React.FC<{x: number; y: number; s: number; terms: [React.ReactNode, number][]; bg?: string}> = ({x, y, s, terms, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{display: 'inline-flex', direction: 'ltr', alignItems: 'center', gap: 20, background: bg, borderRadius: 30, padding: '10px 34px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p], i) => <span key={i} style={{display: p < 0.02 ? 'none' : 'inline-flex', alignItems: 'center', scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.6)}}>{t}</span>)}
    </div>
  </div>
);
const op = (t: string, z = 84) => <Num v={t} size={z} color={C.grey} />;

/** Phone with an in-game shop screen. buy = button press; grey = greyed out. */
const GamePhone: React.FC<{f: number; x: number; y: number; s?: number; rot?: number; press?: number; grey?: number; glow?: number; real?: number}> = ({f, x, y, s = 1, rot = 0, press = 0, grey = 0, glow = 0, real = 0}) => (
  <div style={{position: 'absolute', left: x - 115, top: y - 210, width: 230, height: 420, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 10, top: 12, width: 230, height: 420, borderRadius: 40, background: '#05090d'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#0c131b', border: '6px solid #34465a', boxShadow: `0 24px 50px rgba(0,0,0,0.55), 0 0 ${70 * glow}px ${C.gold}`}}>
      <div style={{position: 'absolute', left: 12, right: 12, top: 16, bottom: 16, borderRadius: 30, background: `linear-gradient(180deg, ${KEY}, ${C.navy2})`, overflow: 'hidden', filter: grey > 0.01 ? `grayscale(${grey})` : undefined}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 32, color: C.gold}}>المتجر</div>
        <div style={{position: 'absolute', left: 48, top: 64, width: 110, height: 110}}><div style={{position: 'relative', width: 220, height: 220, scale: '0.5', transformOrigin: '0 0', rotate: `${Math.sin(f / 12) * 5}deg`}}><Outfit x={110} y={110} /></div></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center'}}><Coins v="800" size={52} color={C.white} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 248, textAlign: 'center', opacity: real, scale: String(0.6 + 0.4 * real)}}><Num v="= $8" size={44} color={C.gold} /></div>
        <div style={{position: 'absolute', left: 26, right: 26, top: 300, height: 66, borderRadius: 33, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(1 - 0.12 * press), boxShadow: `0 0 ${30 * (1 - grey)}px ${C.green}88`, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 38, color: C.white}}>اشترِ</div>
      </div>
    </div>
  </div>
);

/* coin columns, aligned on one floor: right = the outfit (800, read first in RTL), left = coins bought (packs of 500). */
const BB = 1225, U = 0.6, ICX = 790, PCX = 290, CW = 210;
const PackBlock: React.FC<{x: number; y: number; glow?: number; o?: number; idx: number}> = ({x, y, glow = 0, o = 1, idx}) => (
  <div style={{position: 'absolute', left: x - CW / 2, top: y, width: CW, height: 500 * U - 6, opacity: o}}>
    <div style={{position: 'absolute', left: 8, top: 8, width: CW, height: 500 * U - 6, borderRadius: 16, background: C.goldD}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 16, background: `repeating-linear-gradient(180deg, ${C.gold} 0px, ${C.gold} 26px, #e2b632 26px, #e2b632 30px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${50 * glow}px ${C.gold}`}}>
      <Coins v="500" size={58} />
    </div>
    <div style={{position: 'absolute', left: -78, top: 500 * U / 2 - 30, width: 66, height: 60, borderRadius: 14, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(0,0,0,0.4)'}}><Num v="$5" size={34} color={C.navy} /></div>
    {idx === 0 && null}
  </div>
);
const Columns: React.FC<{drop: (i: number) => number; n?: number; line?: number; over?: number; pulse?: number; o?: number; itemS?: number}> = ({drop, n = 2, line = 1, over = 0, pulse = 0, o = 1, itemS = 1}) => {
  const IH = 800 * U;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {[ICX, PCX].map((cx, i) => <div key={i} style={{position: 'absolute', left: cx - CW / 2 - 20, top: BB - 4, width: CW + 40, height: 14, borderRadius: 7, background: C.navy3}} />)}
      {/* the outfit bar: 800 */}
      <div style={{position: 'absolute', left: ICX - CW / 2, top: BB - IH, width: CW, height: IH, scale: String(itemS * (1 + 0.05 * pulse)), transformOrigin: '50% 100%'}}>
        <div style={{position: 'absolute', left: 10, top: 10, width: CW, height: IH, borderRadius: '22px 22px 6px 6px', background: '#9aa6b2'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '22px 22px 6px 6px', background: `linear-gradient(90deg, ${C.white}, #d5dce3)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center'}}><Coins v="800" size={66} /></div>
          <div style={{position: 'absolute', left: -5, top: 140, width: 220, height: 220, scale: '0.9'}}><Outfit x={110} y={110} /></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: ICX - 150, width: 300, top: BB + 14, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.white}}>الزي</div>
      <div style={{position: 'absolute', left: PCX - 150, width: 300, top: BB + 14, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.gold}}>ما اشتراه</div>
      {Array.from({length: n}).map((_, i) => {
        const p = drop(i);
        if (p < 0.01) return null;
        const top = BB - (i + 1) * 500 * U + 3;
        return <PackBlock key={i} idx={i} x={PCX} y={top - (1 - Math.min(1, p)) * 320} o={Math.min(1, p * 3)} glow={bump(p * 20, 20, 6)} />;
      })}
      {/* overflow above 800: red hatch */}
      {over > 0.01 && (
        <div style={{position: 'absolute', left: PCX - CW / 2, top: BB - 1000 * U + 3, width: CW, height: 200 * U - 3, borderRadius: '16px 16px 0 0', background: `repeating-linear-gradient(45deg, ${C.red} 0px, ${C.red} 16px, ${C.redD} 16px, ${C.redD} 32px)`, opacity: over, boxShadow: `0 0 ${40 * over}px ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Coins v="200" size={56} color={C.white} />
        </div>
      )}
      {/* the 800 line across both columns */}
      <div style={{position: 'absolute', left: PCX - CW / 2 - 30, width: ICX - PCX + CW + 60, top: BB - IH - 3, height: 0, borderTop: `6px dashed ${C.gold}`, opacity: 0.85 * line}} />
    </div>
  );
};

/** Receipt with the real amount paid. */
const Receipt: React.FC<{x: number; y: number; s?: number; rot?: number; amount: string; strike?: number}> = ({x, y, s = 1, rot = 6, amount, strike = 0}) => (
  <div style={{position: 'absolute', left: x - 130, top: y - 150, width: 260, height: 300, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, background: C.white, borderRadius: '14px 14px 0 0', boxShadow: '0 18px 36px rgba(0,0,0,0.5)', clipPath: 'polygon(0 0,100% 0,100% 94%,92% 100%,83% 94%,75% 100%,67% 94%,58% 100%,50% 94%,42% 100%,33% 94%,25% 100%,17% 94%,8% 100%,0 94%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 34, color: C.navy}}>الإيصال</div>
      {[78, 100].map((t, i) => <div key={i} style={{position: 'absolute', left: 30, right: 30 + i * 40, top: t, height: 7, borderRadius: 4, background: '#c9d1d9'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 136, textAlign: 'center'}}><Num v={amount} size={110} color={C.redD} /></div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 196, height: 8, background: C.red, scale: `${strike} 1`, transformOrigin: '0 50%', rotate: '-8deg', opacity: strike > 0.01 ? 1 : 0}} />
    </div>
  </div>
);

/** Evidence folder: 2025 + ring of stars (generic, not an emblem). */
const Report: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = -4}) => (
  <div style={{position: 'absolute', left: x - 170, top: y - 105, width: 340, height: 210, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 10, top: 12, width: 340, height: 210, borderRadius: 18, background: '#8f7a3a'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(160deg, #f3e2a6, #d9c27a)', boxShadow: '0 18px 36px rgba(0,0,0,0.5)'}}>
      <svg width={120} height={120} viewBox="-60 -60 120 120" style={{position: 'absolute', left: 20, top: 44}}>
        <circle r={56} fill="#1d3f8f" />
        {Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 36} cy={Math.sin(a) * 36} r={6} fill={C.gold} />; })}
      </svg>
      {[44, 74, 104].map((t, i) => <div key={i} style={{position: 'absolute', left: 156, right: 24 + i * 22, top: t, height: 9, borderRadius: 5, background: '#8f7a3a'}} />)}
      <div style={{position: 'absolute', left: 156, right: 20, top: 130}}><Num v="2025" size={52} color={C.navy} /></div>
    </div>
  </div>
);

/** Rule row: number badge + content area; tick when ok. */
const Rule: React.FC<{y: number; s: number; n: string; tick: number; children: React.ReactNode}> = ({y, s, n, tick, children}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: y, height: 200, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: 'rgba(16,24,32,0.85)', border: `4px solid ${tick > 0.5 ? C.green : C.navy3}`}} />
    <div style={{position: 'absolute', right: 26, top: 50, width: 100, height: 100, borderRadius: 50, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Num v={n} size={64} color={C.navy} /></div>
    <div style={{position: 'absolute', left: 30, right: 150, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, direction: 'ltr'}}>{children}</div>
    <div style={{position: 'absolute', left: -20, top: -30}}><Check x={0} y={0} s={tick} size={90} /></div>
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t800 = wf('hook', 'بثمانمئة');
  const tCoin = wf('hook', 'عملة');
  const tHow = wf('hook', 'فكم');
  const tPaid = wf('hook', 'دفع');
  const tReal = wf('hook', 'حقا');
  const pItem = bump(f, 1, 8) + 0.9 * bump(f, t800 + 4, 8);
  const pPack = bump(f, tCoin + 6, 8);
  const q = pop(f, tHow - 2, 9);
  const usd = pop(f, tReal - 2, 9);
  const arm = 0.62;
  const look = f < tCoin + 4 ? 1 : f < tHow ? -1 : 0;
  const press = bump(f, tPaid + 2, 6);
  if (POSE === 'A') {
    const sx = 540, sy = 610, ss = 1.3;
    const [hx, hy] = hand(sx, sy, ss, arm);
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <ItemCard f={f} x={800} y={240 + lerp(f, [0, 8], [30, 0])} w={330} s={1 + 0.12 * Math.min(1, pItem)} rot={-3} glow={0.5 * Math.min(1, pItem)} />
          <PackCard x={280} y={240 + lerp(f, [0, 8], [50, 0])} w={330} s={1 + 0.12 * Math.min(1, pPack)} rot={3} glow={0.5 * Math.min(1, pPack)} />
          {/* the mismatch sign between the two cards */}
          <div style={{position: 'absolute', left: 490, top: 360, width: 100, height: 100, borderRadius: 50, background: C.red, border: `5px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(0.9 + 0.25 * bump(f, tCoin + 6, 8)), boxShadow: `0 0 30px ${C.red}88`}}><Num v="≠" size={70} color={C.white} /></div>
          <div style={{position: 'absolute', left: 40, width: 330, top: 820, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, height: 110, borderRadius: 55, background: C.navy, border: `6px solid ${C.gold}`, padding: '0 30px', direction: 'ltr'}}>
              <Num v="$" size={84} color={C.gold} style={{opacity: usd, display: usd > 0.02 ? 'inline-block' : 'none'}} /><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 90, color: C.gold}}>؟</span>
            </span>
          </div>
          <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.35 + 0.45 * bump(f, tCoin + 6, 12)} nod={0.08 * bump(f, tReal, 10)} arm={arm} />
          <GamePhone f={f} x={hx + 30} y={hy + 40} s={0.72 * (1 + 0.1 * bump(f, t800 + 4, 8))} rot={-8 + Math.sin(f / 10) * 2} glow={0.5 * bump(f, t800 + 4, 10)} press={press} />
        </Cam>
      </AbsoluteFill>
    );
  }
  const sx = 300, sy = 620, ss = 1.35;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[620, 560]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={1} surprise={0.4} arm={arm} />
        <GamePhone f={f} x={hx + 30} y={hy + 30} s={0.72} rot={-8} />
        <ItemCard f={f} x={800} y={240} w={300} s={1 + 0.12 * Math.min(1, pItem)} rot={-3} />
        <PackCard x={800} y={640} w={300} s={1 + 0.12 * Math.min(1, pPack)} rot={3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tGame = wf('situation', 'لعبته');
  const t100 = wf('situation', 'مئة');
  const tCoin = wf('situation', 'عملة');
  const tUsd = wf('situation', 'بدولار');
  const tBut = wf('situation', 'لكن');
  const tSold = wf('situation', 'تباع');
  const tPacks = wf('situation', 'حزما');
  const t500 = wf('situation', 'خمسمئة');
  const tOnly = wf('situation', 'فقط');
  const rate = pop(f, t100 - 4, 9);
  const terms: [React.ReactNode, number][] = [[<Coins key="c" v="100" size={96} />, pop(f, t100 - 1, 9)], [op('='), pop(f, tUsd - 6, 9)], [<Num key="u" v="$1" size={96} color={C.green} />, pop(f, tUsd - 1, 9)]];
  const shelf = pop(f, 0, 10);
  const SIZES = ['100', '300', '800'];
  const gone = (i: number) => lerp(f, [tSold + i * 3, tSold + 8 + i * 3], [0, 1], inOut);
  const big = pop(f, t500 - 3, 9);
  const only = pop(f, tOnly - 2, 9);
  const sx = 880, ss = 0.9, sy = 1290 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <Rate x={540} y={270} s={rate * (1 + 0.06 * bump(f, tUsd + 4, 8))} terms={terms} />
        {/* the bill flying in on «بدولار» */}
        <div style={{position: 'absolute', left: 110, top: lerp(f, [tUsd - 2, tUsd + 8], [180, 400], inOut), width: 180, height: 90, borderRadius: 12, background: '#3f9b62', border: '5px solid #d7f0de', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fadeIn(f, tUsd - 2, 6), rotate: `${-10 + 6 * Math.sin(f / 9)}deg`}}><Num v="$1" size={54} color="#eaffef" /></div>
        {/* shop shelf: the sizes he would want are not for sale, only 500 */}
        <div style={{position: 'absolute', left: 70, width: 700, top: 500, height: 520, opacity: shelf, scale: String(0.9 + 0.1 * shelf)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, height: 26, borderRadius: 10, background: C.navy3}} />
          {SIZES.map((v, i) => {
            const g = gone(i);
            return (
              <div key={i} style={{position: 'absolute', left: 470 - i * 210, top: 250 + 40 * g, width: 180, height: 220, opacity: 1 - 0.75 * g, filter: g > 0.3 ? 'grayscale(1)' : undefined}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 20, background: C.white, border: '4px dashed #9aa6b2', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Coins v={v} size={54} /></div>
                <div style={{position: 'absolute', left: 10, right: 10, top: 100, height: 12, background: C.red, rotate: '-20deg', scale: `${g} 1`, transformOrigin: '0 50%'}} />
              </div>
            );
          })}
          {/* the only real pack */}
          <div style={{position: 'absolute', left: 240, top: -10, width: 230, height: 280, scale: String(big * (1 + 0.1 * bump(f, t500 + 4, 8))), opacity: Math.min(1, big * 1.6)}}>
            <Card x={115} y={0} w={230} title="حزمة" tone="gold" icon={<Pile n={5} r={22} />} value={<Coins v="500" size={64} />} glow={0.5 * bump(f, t500 + 4, 10)} />
          </div>
        </div>
        <Stamp text="فقط" s={only} x={600} y={600} rot={-10} size={84} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tGame + 10 ? 0 : -1} surprise={0.6 * bump(f, tOnly + 2, 14)} />
        <Source text="مثال افتراضي" f={f} at={2} y={1300} />
        {void tGame}{void tCoin}{void tPacks}
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPack = wf('choice', 'حزمة');
  const tNot = wf('choice', 'تكفي');
  const tBought = wf('choice', 'فاشترى');
  const tTwo = wf('choice', 'حزمتين');
  const tDid = wf('choice', 'فهل');
  const t8 = wf('choice', 'ثمانية');
  const t10 = wf('choice', 'عشرة');
  const drop = (i: number) => (i === 0 ? pop(f, tPack - 2, 12) : pop(f, tTwo - 3, 12));
  const short = pop(f, tNot - 2, 9) * (1 - lerp(f, [tTwo - 4, tTwo + 2], [0, 1]));
  const terms: [React.ReactNode, number][] = f < tTwo - 3
    ? [[<Coins key="a" v="500" size={88} />, pop(f, tPack - 2, 9)], [op('<'), pop(f, tNot - 4, 9)], [<Coins key="b" v="800" size={88} color={C.redD} />, pop(f, tNot - 2, 9)]]
    : [[<Coins key="a" v="500" size={88} />, 1], [op('×'), 1], [<Num key="n" v="2" size={88} color={C.navy} />, pop(f, tTwo - 3, 9)], [op('='), pop(f, tTwo + 1, 9)], [<Coins key="c" v="1000" size={88} />, pop(f, tTwo + 4, 9)]];
  // options appear as each is spoken; neither is marked until the reveal
  const o8 = pop(f, t8 - 2, 9), o10 = pop(f, t10 - 2, 9);
  const sx = 540, ss = 0.8, sy = BB - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Rate x={540} y={270} s={pop(f, tPack - 4, 9)} terms={terms} />
        <Columns drop={drop} n={2} line={fadeIn(f, tNot - 6, 8)} />
        {/* «not enough»: red gap from 500 to the 800 line */}
        <div style={{position: 'absolute', left: PCX - CW / 2, top: BB - 800 * U, width: CW, height: 300 * U, border: `5px dashed ${C.red}`, borderRadius: 16, opacity: short, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Num v="−300" size={50} color={C.red} /></div>
        {/* question: 8 or 10? */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', gap: 60, direction: 'rtl', opacity: fadeIn(f, tDid - 2, 8)}}>
          {[['$8', o8], ['$10', o10]].map(([v, p], i) => (
            <span key={i} style={{display: 'inline-flex', alignItems: 'center', gap: 6, scale: String((p as number) * (1 + 0.1 * bump(f, (i ? t10 : t8) + 4, 6))), opacity: Math.min(1, (p as number) * 1.6), background: C.navy2, border: `5px solid ${C.gold}`, borderRadius: 26, padding: '4px 26px'}}><Num v={v as string} size={78} color={C.gold} /><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white}}>؟</span></span>
          ))}
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tNot ? -1 : f < tDid ? -1 : f < t10 ? 1 : 0} surprise={0.5 * bump(f, tNot + 2, 12)} nod={0.1 * bump(f, tBought + 4, 10)} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPaid = wf('reveal', 'عشرة');
  const tNot8 = wf('reveal', 'ثمانية');
  const t200 = wf('reveal', 'والمئتان');
  const tLeft = wf('reveal', 'الباقيتان');
  const tEnough = wf('reveal', 'تكفيان');
  const tAny = wf('reveal', 'لأي');
  const tOther = wf('reveal', 'آخر');
  const rec = pop(f, tPaid - 4, 9);
  const land = bump(f, tPaid + 3, 8);
  const strike = lerp(f, [tNot8 - 2, tNot8 + 6], [0, 1]);
  const over = lerp(f, [t200 - 3, t200 + 4], [0, 1]);
  const fly = lerp(f, [tLeft, tEnough], [0, 1], inOut);
  const cols = 1 - lerp(f, [tEnough - 4, tEnough + 6], [0, 1], inOut) * 0.7;
  const shop = pop(f, tAny - 6, 10);
  const OTH: [string, string][] = [['800', '#2f7ad1'], ['1200', '#9b3bd1'], ['800', C.green]];
  const lock = (i: number) => pop(f, tAny + i * 3, 9);
  const shake = land * Math.sin(f * 2.6) * 9;
  const sx = 540, ss = 0.8, sy = BB - 505 * ss;
  // the leftover 200 slice travels from the stack top to the shop row
  const lx = lerp(fly, [0, 1], [PCX, 540]), ly = lerp(fly, [0, 1], [BB - 1000 * U + 60, 360]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05} y={[0, 30]} origin="50% 70%">
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{position: 'absolute', inset: 0, opacity: cols}}>
            <Columns drop={() => 1} n={2} over={over * (1 - Math.min(1, fly * 5))} pulse={bump(f, t200 + 2, 8)} />
          </div>
          {/* receipts: 10 paid, 8 crossed out */}
          <div style={{opacity: 1 - shop}}>
            <Receipt x={800} y={420} s={rec * (1 + 0.15 * land)} rot={5} amount="$10" />
            <div style={{position: 'absolute', left: 150, top: 330, scale: String(pop(f, tNot8 - 4, 9)), opacity: Math.min(1, pop(f, tNot8 - 4, 9) * 1.6)}}>
              <span style={{position: 'relative', display: 'inline-block', background: C.navy2, border: `5px solid ${C.grey}`, borderRadius: 24, padding: '4px 26px'}}>
                <Num v="$8" size={96} color={C.grey} />
                <span style={{position: 'absolute', left: 10, right: 10, top: '50%', height: 10, background: C.red, rotate: '-14deg', scale: `${strike} 1`, transformOrigin: '0 50%'}} />
              </span>
            </div>
          </div>
          {/* other outfits, all locked */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 240, height: 300, opacity: shop}}>
            {OTH.map(([v, col], i) => (
              <div key={i} style={{position: 'absolute', left: 120 + i * 300, top: 0, width: 240, height: 300, scale: String(pop(f, tAny - 6 + i * 2, 10))}}>
                <Outfit x={120} y={110} s={0.85} color={col} lock={lock(i)} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center'}}><Coins v={v} size={56} color={C.white} /></div>
              </div>
            ))}
          </div>
          {fly > 0.01 && (
            <div style={{position: 'absolute', left: lx - 110, top: ly + (fly > 0.99 ? 230 : 0) * lerp(f, [tAny, tAny + 10], [0, 1]), width: 220, height: 110, borderRadius: 18, background: `repeating-linear-gradient(45deg, ${C.red} 0px, ${C.red} 16px, ${C.redD} 16px, ${C.redD} 32px)`, border: `5px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${C.red}`, scale: String(1 + 0.15 * bump(f, tOther + 2, 8))}}>
              <Coins v="200" size={60} color={C.white} />
            </div>
          )}
          <Sami f={f} x={sx} y={sy} s={ss} look={f < tNot8 ? 1 : f < tLeft ? -1 : 0} surprise={0.95 * fadeIn(f, tPaid - 2, 6) * (1 - 0.5 * shop)} tired={0.5 * fadeIn(f, tOther, 8)} nod={0.12 * bump(f, tOther + 6, 10)} />
          <Source text="2 × 500 = 1000 · 1000 − 800 = 200 · 100 = $1" f={f} at={tPaid} y={1322} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tYear = wf('evidence', 'عام');
  const t25 = wf('evidence', 'وعشرين');
  const tRec = wf('evidence', 'أوصت');
  const tEU = wf('evidence', 'الأوروبية');
  const tShow = wf('evidence', 'تعرض');
  const tMoney = wf('evidence', 'بالمال');
  const tReal = wf('evidence', 'الحقيقي');
  const tForce = wf('evidence', 'تجبر');
  const tBuy = wf('evidence', 'شراء');
  const tMore = wf('evidence', 'أكثر');
  const tNeed = wf('evidence', 'حاجته');
  const rep = pop(f, tYear - 4, 10);
  const r1 = pop(f, tShow - 4, 10);
  const usd = pop(f, tMoney, 9);
  const r2 = pop(f, tForce - 4, 10);
  const fixed = lerp(f, [tBuy, tMore], [0, 1]);
  const exact = pop(f, tNeed - 4, 9);
  const sx = 540, ss = 0.6, sy = 1290 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[540, 600]} tint={KEY} />
      <Cam d={d} from={1.04} to={1.0}>
        <Report x={380} y={360} s={rep * (1 + 0.08 * bump(f, t25 + 4, 8)) * (1 - 0.25 * r1)} />
        <Badge text="هيئات حماية المستهلك" s={pop(f, tRec - 2, 9) * (1 + 0.06 * bump(f, tEU + 4, 8))} x={500} y={300} size={44} rot={3} />
        {/* rule 1: price in real money */}
        <Rule y={520} s={r1} n="1" tick={pop(f, tReal + 2, 9)}>
          <span style={{display: 'inline-flex', alignItems: 'center', background: C.white, borderRadius: 22, padding: '4px 22px'}}><Coins v="800" size={76} /></span>
          <Num v="=" size={76} color={C.grey} style={{opacity: usd}} />
          <span style={{display: 'inline-flex', alignItems: 'center', background: C.green, borderRadius: 22, padding: '4px 22px', scale: String(usd), opacity: Math.min(1, usd * 1.6)}}><Num v="$8" size={76} color={C.white} /></span>
        </Rule>
        {/* rule 2: don't force more coins than needed */}
        <Rule y={745} s={r2} n="2" tick={exact}>
          {['500', '1000'].map((v, i) => (
            <span key={i} style={{position: 'relative', display: 'inline-flex', alignItems: 'center', background: C.navy2, border: `4px solid ${C.gold}`, borderRadius: 22, padding: '4px 18px', opacity: 1 - 0.6 * exact}}>
              <Coins v={v} size={60} color={C.gold} />
              <span style={{position: 'absolute', left: 6, right: 6, top: '50%', height: 8, background: C.red, rotate: '-14deg', scale: `${fixed} 1`, transformOrigin: '0 50%'}} />
            </span>
          ))}
          <span style={{display: 'inline-flex', alignItems: 'center', background: C.white, border: `5px solid ${C.green}`, borderRadius: 22, padding: '4px 18px', scale: String(exact * (1 + 0.1 * bump(f, tNeed + 4, 8))), opacity: Math.min(1, exact * 1.6)}}><Coins v="800" size={66} /></span>
        </Rule>
        <Sami f={f} x={sx} y={sy} s={ss} look={-1} surprise={0.5 * bump(f, tReal + 2, 12)} nod={0.1 * bump(f, tNeed + 4, 10)} />
        <Source text="EU CPC Network · Key Principles · 21 Mar 2025 (non-binding)" f={f} at={tRec} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const tCoin = wf('mechanism', 'العملة');
  const tHide = wf('mechanism', 'تخفي');
  const tPrice = wf('mechanism', 'السعر');
  const tRest = wf('mechanism', 'والبقية');
  const tPush = wf('mechanism', 'تدفعك');
  const tBuy = wf('mechanism', 'الشراء');
  const tAgain = wf('mechanism', 'مرة');
  const half2 = lerp(f, [tRest - 6, tRest + 4], [0, 1], inOut);
  const cover = lerp(f, [tHide - 4, tHide + 6], [0, 1], inOut);
  const hit = bump(f, tPrice + 3, 8);
  const sx = 540, ss = 0.8, sy = 1240 - 505 * ss;
  const arm = 0.7 * lerp(f, [tPush, tBuy], [0, 1], inOut);
  const [hx, hy] = hand(sx, sy, ss, arm);
  const loop = pop(f, tAgain - 2, 9);
  const terms: [React.ReactNode, number][] = [[<Coins key="a" v="200" size={60} color={C.redD} />, pop(f, tRest, 9)], [op('+', 60), pop(f, tBuy - 2, 9)], [<Coins key="b" v="1000" size={60} />, pop(f, tBuy + 2, 9)], [op('−', 60), pop(f, tAgain, 9)], [<Coins key="c" v="800" size={60} />, pop(f, tAgain + 3, 9)], [op('=', 60), pop(f, tAgain + 6, 9)], [<Coins key="d" v="400" size={60} color={C.red} />, pop(f, tAgain + 9, 9)]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 640]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9) * (1 - lerp(f, [tCoin + 6, tCoin + 12], [0, 1]))} y={262} size={70} rot={-3} />
      <Cam d={d} from={1.0} to={1.03}>
        {/* half 1: a giant coin slides over the real-money tag and hides it */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - half2, translate: `${hit * Math.sin(f * 2.6) * 8}px 0px`}}>
          <Tag v="$8" w={420} style={{left: 330, top: 330, opacity: fadeIn(f, tCoin - 6, 6)}} color={C.green} ink={C.white} edge="#1f6e40" />
          <div style={{position: 'absolute', left: lerp(cover, [0, 1], [1100, 420]), top: 290, rotate: `${-360 * (1 - cover)}deg`}}>
            <CoinG size={300} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 610, textAlign: 'center', opacity: cover}}><Coins v="800" size={100} color={C.white} /></div>
        </div>
        {/* half 2: leftover pulls him back to the shop */}
        <div style={{position: 'absolute', inset: 0, opacity: half2}}>
          <Rate x={540} y={300} s={half2} terms={terms} />
          <svg width={160} height={160} viewBox="-80 -80 160 160" style={{position: 'absolute', left: 150, top: 560, scale: String(loop), rotate: `${f * 8}deg`, opacity: Math.min(1, loop * 1.6)}}>
            <circle r={70} fill={C.red} />
            <path d="M -34 -16 A 38 38 0 1 1 -22 28" stroke={C.white} strokeWidth={12} fill="none" strokeLinecap="round" />
            <path d="M -54 -32 L -32 -6 L -12 -34 Z" fill={C.white} />
          </svg>
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={half2 > 0.5 ? 1 : -1} surprise={0.5 * bump(f, tHide + 4, 12)} arm={arm} />
        <GamePhone f={f} x={hx + 40} y={hy + 30} s={0.62 * half2} rot={-6} press={bump(f, tAgain + 2, 6)} />
        <Source text="BEUC complaint · 12 Sep 2024 · hypothetical example" f={f} at={tRest} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tConv = wf('payoff', 'حول');
  const tMoney = wf('payoff', 'مال');
  const tAsk = wf('payoff', 'واسأل');
  const tHowMuch = wf('payoff', 'كم');
  const tStay = wf('payoff', 'سيبقى');
  const tUse = wf('payoff', 'فائدة');
  const ph = pop(f, tBefore - 4, 10);
  const row1 = pop(f, tConv - 2, 9);
  const conv = pop(f, tMoney - 2, 9);
  const q = pop(f, tAsk, 9);
  const row2 = pop(f, tStay - 3, 9);
  const left = pop(f, tUse - 2, 9);
  const sx = 230, ss = 0.92, sy = 1240 - 505 * ss;
  const arm = 0.62 * ph;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 700]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <div style={{position: 'absolute', left: 60, right: 60, top: 262, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 70, lineHeight: 1.3, color: C.white, scale: String(q), opacity: Math.min(1, q * 1.6), textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>
          <span style={{color: C.gold}}>كم</span> سيبقى بلا فائدة؟
        </div>
        {/* row 1: convert */}
        <div style={{position: 'absolute', left: 420, width: 600, top: 470, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, direction: 'ltr', scale: String(row1), opacity: Math.min(1, row1 * 1.6)}}>
          <span style={{background: C.white, borderRadius: 22, padding: '4px 18px', display: 'inline-flex'}}><Coins v="1000" size={70} /></span>
          <Num v="=" size={70} color={C.grey} style={{opacity: conv}} />
          <span style={{background: C.red, borderRadius: 22, padding: '4px 18px', display: 'inline-flex', scale: String(conv), opacity: Math.min(1, conv * 1.6)}}><Num v="$10" size={70} color={C.white} /></span>
        </div>
        {/* row 2: what you use vs what stays */}
        <div style={{position: 'absolute', left: 360, width: 600, top: 640, scale: String(row2), opacity: Math.min(1, row2 * 1.6)}}>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, direction: 'ltr'}}>
            <span style={{background: C.white, borderRadius: 22, padding: '4px 18px'}}><Num v="$10" size={70} color={C.navy} /></span>
            <Num v="−" size={70} color={C.grey} />
            <span style={{background: C.green, borderRadius: 22, padding: '4px 18px'}}><Num v="$8" size={70} color={C.white} /></span>
            <Num v="=" size={70} color={C.grey} style={{opacity: left, margin: '0 6px'}} />
            <span style={{background: C.navy2, border: `5px solid ${C.red}`, borderRadius: 22, padding: '2px 18px', scale: String(left * (1 + 0.15 * bump(f, tUse + 4, 8))), opacity: Math.min(1, left * 1.6), boxShadow: `0 0 ${40 * left}px ${C.red}88`}}><Num v="$2" size={70} color={C.red} /></span>
          </div>
        </div>
        <Label text="سيبقى" x={720} w={300} y={790} s={left} size={52} color={C.red} />
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={1} surprise={0.5 * bump(f, tHowMuch + 4, 12)} nod={0.1 * bump(f, tUse + 6, 10)} />
        <GamePhone f={f} x={hx + 40} y={hy + 30} s={0.7 * ph} rot={-6} real={conv} grey={left * 0.5} />
        <Source text="مثال افتراضي · ليست نصيحة مالية فردية" f={f} at={tAsk} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const sx = 330, sy = 600, ss = 1.0, arm = 0.62;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={1} />
        <GamePhone f={f} x={hx + 30} y={hy + 40} s={0.8} rot={-6} real={1} />
        <Outfit x={800} y={760} s={1.1} lock={1} rot={6} />
        <Stamp text="احسبها أولًا" s={pop(f, 8, 10)} x={560} y={1000} rot={-8} size={56} />
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${C.gold}, transparent 60%)`, opacity: 0.35 * Math.max(0, 1 - Math.abs(f - tPrice - 2) / 8)}} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, choice: Choice, reveal: Reveal, evidence: Evidence, mechanism: Mechanism, payoff: Payoff, outro: Outro};

export const Ep30Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['بثمانمئة', 'حقا', 'بدولار', 'خمسمئة', 'فقط', 'تكفي', 'حزمتين', 'ثمانية', 'عشرة', 'والمئتان', 'الباقيتان', 'الحقيقي', 'أكثر', 'حاجته', 'السر', 'تخفي', 'والبقية', 'مرة', 'حول', 'حقيقي', 'سيبقى', 'فائدة']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
