import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep33_scenes.json';

// الفخ المالي — EP33 «كنبةٌ واحدة، وطريقتانِ للدفع… إحداهما أغلى بكثير» (rent-to-own weekly plan vs cash; FCAC example 22 × 104 = 2288 vs 800).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip, hand) reused from the pilot/EP22–EP32; all EP33 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.6;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep33Frames = Math.ceil(timing.duration * FPS);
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


/* ---------- EP33 objects: sofa, two pay cards, cash bar vs weekly coin stack (same scale), week grid, lock, jar ---------- */
const KEY = '#0e4a5a';   // EP33 key colour: petrol (EP32 plum, EP31 olive, EP30 emerald, EP29 violet, EP28 cobalt, EP27 wine, EP26 rust)
const SOFA = '#2f8f9d';
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const ar = (t: string, size: number, color = C.white, extra?: React.CSSProperties) => (
  <span style={{direction: 'rtl', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1.15, whiteSpace: 'nowrap', ...extra}}>{t}</span>
);
const pv = (p: number): React.CSSProperties => ({scale: String(Math.max(0, p)), opacity: Math.min(1, Math.max(0, p) * 1.6)});

/** 2.5D sofa: back, seat cushions, arms, legs, floor shadow. (x, y) = top-centre. */
const Sofa: React.FC<{x: number; y: number; w?: number; color?: string; o?: number; rot?: number; lock?: number; unlock?: number}> = ({x, y, w = 520, color = SOFA, o = 1, rot = 0, lock = 0, unlock = 0}) => {
  const s = w / 400;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 250 * s, opacity: o, rotate: `${rot}deg`}}>
      <svg width={w} height={250 * s} viewBox="0 0 400 250" style={{overflow: 'visible'}}>
        <ellipse cx={200} cy={236} rx={190} ry={14} fill="#000" opacity={0.4} />
        <rect x={40} y={200} width={16} height={34} rx={4} fill="#3a2a1c" />
        <rect x={344} y={200} width={16} height={34} rx={4} fill="#3a2a1c" />
        <rect x={38} y={14} width={324} height={120} rx={34} fill={color} />
        <rect x={38} y={14} width={324} height={40} rx={30} fill="#ffffff" opacity={0.13} />
        <rect x={52} y={40} width={146} height={96} rx={26} fill="#000" opacity={0.08} />
        <rect x={202} y={40} width={146} height={96} rx={26} fill="#000" opacity={0.08} />
        <rect x={20} y={118} width={360} height={86} rx={26} fill={color} />
        <rect x={20} y={118} width={360} height={86} rx={26} fill="#000" opacity={0.18} />
        <rect x={46} y={112} width={150} height={54} rx={20} fill={color} />
        <rect x={204} y={112} width={150} height={54} rx={20} fill={color} />
        <rect x={46} y={112} width={150} height={18} rx={10} fill="#fff" opacity={0.12} />
        <rect x={204} y={112} width={150} height={18} rx={10} fill="#fff" opacity={0.12} />
        <rect x={0} y={80} width={62} height={128} rx={26} fill={color} />
        <rect x={338} y={80} width={62} height={128} rx={26} fill={color} />
        <rect x={0} y={80} width={62} height={30} rx={20} fill="#fff" opacity={0.14} />
        <rect x={338} y={80} width={62} height={30} rx={20} fill="#fff" opacity={0.14} />
      </svg>
      {lock > 0.01 && (
        <div style={{position: 'absolute', left: w / 2 - 70 * s, top: 20 * s, width: 140 * s, height: 160 * s, scale: String(lock), opacity: Math.min(1, lock * 1.6)}}>
          <svg width={140 * s} height={160 * s} viewBox="0 0 140 160" style={{overflow: 'visible'}}>
            <path d={`M 34 70 L 34 ${44 - unlock * 24} Q 34 4 70 4 Q 106 4 106 44 L 106 70`} transform={`rotate(${unlock * 28} 106 70)`} stroke="#d9dee4" strokeWidth={16} fill="none" strokeLinecap="round" />
            <rect x={14} y={64} width={112} height={90} rx={18} fill={unlock > 0.5 ? C.green : C.red} stroke={C.white} strokeWidth={5} />
            <circle cx={70} cy={100} r={12} fill={C.navy} />
            <rect x={65} y={104} width={10} height={28} rx={4} fill={C.navy} />
          </svg>
        </div>
      )}
    </div>
  );
};

/** One of the two ways to pay: «نقدًا 800» or «كل أسبوع 22». */
const PayCard: React.FC<{x: number; y: number; kind: 'cash' | 'week'; w?: number; rot?: number; glow?: number; s?: number; hi?: number; sub?: boolean}> = ({x, y, kind, w = 270, rot = 0, glow = 0, s = 1, hi = 0, sub = false}) => {
  const cash = kind === 'cash';
  const col = cash ? C.green : C.gold;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, rotate: `${rot}deg`, ...pv(s * (1 + 0.08 * hi))}}>
      <div style={{background: C.white, borderRadius: 30, padding: '18px 0 20px', textAlign: 'center', border: `7px solid ${col}`, boxShadow: `0 22px 40px rgba(0,0,0,0.5), 0 0 ${10 + 50 * glow}px ${col}${glow > 0.05 ? 'cc' : '55'}`}}>
        <div>{ar(cash ? 'نقدًا' : 'كل أسبوع', 50, C.navy)}</div>
        <div style={{marginTop: 4}}><Num v={cash ? '800' : '22'} size={116} color={cash ? C.green : C.navy} /></div>
        {sub && <div style={{marginTop: 2, display: 'flex', justifyContent: 'center', gap: 10, direction: 'rtl'}}>{ar('خذها اليوم', 34, C.grey)}</div>}
      </div>
    </div>
  );
};

/* money columns on the same scale: K px per unit */
const K = 0.36, BB = 1230, RX = 800, LX = 280, CW = 210;
const slice = 22 * K; // one week = one coin slice
/** Cash: one block of 800 as a stack of notes. */
const CashBar: React.FC<{x?: number; base?: number; h?: number; o?: number; glow?: number}> = ({x = RX, base = BB, h = 1, o = 1, glow = 0}) => {
  const H = 800 * K * h;
  return (
    <div style={{position: 'absolute', left: x - CW / 2, top: base - H, width: CW, height: H, opacity: o, borderRadius: 14, overflow: 'hidden',
      background: `repeating-linear-gradient(to top, ${C.green} 0 30px, #237a47 30px 36px)`, boxShadow: `0 0 ${12 + 40 * glow}px ${C.green}${glow > 0.05 ? 'ee' : '55'}, inset -14px 0 0 rgba(0,0,0,0.18)`}} />
  );
};
/** Weekly plan: n coin slices of 22 (fractional n grows the top slice). */
const WeekStack: React.FC<{x?: number; base?: number; n: number; o?: number; glow?: number; red?: number}> = ({x = LX, base = BB, n, o = 1, glow = 0, red = 0}) => {
  const H = Math.max(0, n) * slice;
  const c1 = red > 0.5 ? '#c24040' : C.gold, c2 = red > 0.5 ? '#7d2424' : C.goldD;
  return (
    <div style={{position: 'absolute', left: x - CW / 2, top: base - H, width: CW, height: H, opacity: o, borderRadius: 12, overflow: 'hidden',
      background: `repeating-linear-gradient(to top, ${c1} 0 ${slice - 2}px, ${c2} ${slice - 2}px ${slice}px)`, boxShadow: `0 0 ${12 + 40 * glow}px ${C.gold}${glow > 0.05 ? 'ee' : '44'}, inset -14px 0 0 rgba(0,0,0,0.16)`}} />
  );
};
const Total: React.FC<{x: number; y: number; v: string; s: number; color?: string; bg?: string; size?: number}> = ({x, y, v, s, color = C.navy, bg = C.gold, size = 78}) => (
  <div style={{position: 'absolute', left: x - 170, width: 340, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-block', background: bg, borderRadius: 20, padding: '2px 26px', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}><Num v={v} size={size} color={color} /></span>
  </div>
);
/** «أسبوع N» tile: Arabic word and isolated number as separate spans. */
const Week: React.FC<{x: number; y: number; n: number; s?: number; bg?: string; color?: string; plural?: boolean}> = ({x, y, n, s = 1, bg = C.white, color = C.navy, plural}) => (
  <div style={{position: 'absolute', left: x - 200, width: 400, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, direction: 'rtl', background: bg, borderRadius: 18, padding: '4px 26px', boxShadow: '0 12px 28px rgba(0,0,0,0.45)'}}>
      {ar(plural ? 'أسبوعًا' : 'الأسبوع', 46, color)}<Num v={`${n}`} size={62} color={color} />
    </span>
  </div>
);
const ColLabels: React.FC<{o?: number; hiL?: number; hiR?: number}> = ({o = 1, hiL = 0, hiR = 0}) => (
  <div style={{opacity: o}}>
    <div style={{position: 'absolute', left: RX - 180, width: 360, top: BB + 14, textAlign: 'center', scale: String(1 + 0.12 * hiR)}}>{ar('نقدًا', 46, C.green)}</div>
    <div style={{position: 'absolute', left: LX - 180, width: 360, top: BB + 14, textAlign: 'center', scale: String(1 + 0.12 * hiL)}}>{ar('كل أسبوع', 46, C.gold)}</div>
  </div>
);
/** 104 small coins, 8 × 13, filled row by row up to n. */
const WeekGrid: React.FC<{x: number; y: number; n: number; fly?: number; to?: [number, number]; o?: number}> = ({x, y, n, fly = 0, to = [LX, BB - 100], o = 1}) => (
  <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
    {Array.from({length: 104}).map((_, i) => {
      const r = Math.floor(i / 8), c = i % 8;
      const gx = x - 4 * 34 + c * 34 + 17, gy = y + (12 - r) * 34 + 17;
      const on = Math.max(0, Math.min(1, n - i));
      const fp = Math.max(0, Math.min(1, fly * 1.6 - (i / 104) * 0.6));
      const px = gx + (to[0] - gx) * fp, py = gy + (to[1] - (104 - i) * 0 - gy) * fp;
      return (
        <div key={i} style={{position: 'absolute', left: px - 13, top: py - 13, width: 26, height: 26, borderRadius: 13, background: on > 0 ? C.gold : 'transparent', border: `3px solid ${on > 0 ? C.goldD : 'rgba(245,245,245,0.25)'}`,
          scale: String(on > 0 ? 0.6 + 0.4 * on : 0.8), opacity: fp > 0.95 ? 0 : 1}} />
      );
    })}
  </div>
);
const Formula: React.FC<{x: number; y: number; s: number; terms: [React.ReactNode, number][]; bg?: string}> = ({x, y, s, terms, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 480, width: 960, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 18, direction: 'ltr', background: bg, borderRadius: 26, padding: '8px 30px', boxShadow: '0 18px 36px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p], i) => <span key={i} style={{display: 'inline-block', ...pv(p)}}>{t}</span>)}
    </span>
  </div>
);
const op = (t: string, z = 76) => <Num v={t} size={z} color={C.grey} />;

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTwo = wf('hook', 'وطريقتان');
  const tOne = wf('hook', 'إحداهما');
  const tHi = wf('hook', 'أغلى');
  const tMuch = wf('hook', 'بكثير');
  const both = bump(f, tTwo + 6, 10);
  // the question chip swings between the two ways to pay on «إحداهما أغلى», then slams on «بكثير»
  const sw = f < tOne ? 0 : Math.sin(((f - tOne) / 10) * Math.PI) * (1 - fadeIn(f, tMuch + 4, 8));
  const q = pop(f, tOne - 3, 9);
  const hit = bump(f, tMuch + 2, 7);
  const shake = hit * Math.sin(f * 2.7) * 9;
  const look = f < tTwo ? 0 : f < tOne ? 0.9 * Math.sin(f / 7) : -sw;
  if (POSE === 'A') {
    const sx = 540, ss = 1.36, sy = 1290 - 505 * ss;
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1290} spot={[540, 520]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
            <Sofa x={540} y={262 + lerp(f, [0, 10], [-20, 0])} w={560} />
            <Tag v="800" w={220} rot={8 + Math.sin(f / 9) * 4} style={{left: 760, top: 250}} />
            <PayCard x={RX + 20} y={650 + lerp(f, [0, 8], [40, 0])} kind="cash" rot={4} glow={0.7 * both} />
            <PayCard x={LX - 20} y={650 + lerp(f, [0, 8], [60, 0])} kind="week" rot={-4} glow={0.7 * both} />
            <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.3 + 0.7 * fadeIn(f, tHi, 8)} nod={0.1 * bump(f, tMuch + 4, 10)} />
            <div style={{position: 'absolute', left: 540 + sw * 280 - 90, top: 880, width: 180, textAlign: 'center', ...pv(q * (1 + 0.3 * hit))}}>
              <span style={{display: 'inline-block', background: C.red, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 30px', boxShadow: `0 0 30px ${C.red}`}}>{ar('؟', 80, C.white)}</span>
            </div>
          </div>
        </Cam>
      </AbsoluteFill>
    );
  }
  // pose B: sofa big on the left, cards stacked right, Sami small right of centre
  const sx = 760, ss = 1.2, sy = 1290 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[400, 620]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Sofa x={330} y={700} w={560} />
        <Tag v="800" w={200} rot={8} style={{left: 160, top: 560}} />
        <PayCard x={800} y={260} kind="cash" w={250} rot={3} glow={0.7 * both} />
        <PayCard x={480} y={300} kind="week" w={250} rot={-3} glow={0.7 * both} />
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={-1} surprise={0.3 + 0.7 * fadeIn(f, tHi, 8)} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSofa = wf('situation', 'الكنبة');
  const t800 = wf('situation', 'بثمانمئة');
  const tCash = wf('situation', 'نقدا');
  const tOther = wf('situation', 'محل');
  const tTake = wf('situation', 'خذها');
  const tPay = wf('situation', 'وادفع');
  const t22 = wf('situation', 'اثنين');
  const tWeek = wf('situation', 'الأسبوع');
  const cash = fadeIn(f, t800 - 2, 14);
  const coin1 = pop(f, t22, 10);
  const sx = 540, ss = 0.92, sy = BB - 505 * ss;
  // «خذها اليوم»: the sofa slides from the right store to Sami's side
  const take = lerp(f, [tTake, tTake + 16], [0, 1], inOut);
  const arm = 0.55 * fadeIn(f, tPay - 4, 8);
  const [hx, hy] = hand(sx, sy, ss, arm);
  const fall = lerp(f, [t22 + 6, t22 + 20], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <Sofa x={lerp(take, [0, 1], [540, LX + 20])} y={lerp(take, [0, 1], [290, 330])} w={lerp(take, [0, 1], [430, 330])} o={1} rot={take * -4} />
        <Tag v="800" w={170} rot={8 + Math.sin(f / 9) * 3} style={{left: lerp(take, [0, 1], [700, 760]), top: 270, ...pv(1 + 0.15 * bump(f, t800 + 6, 8) + 0.1 * bump(f, tSofa + 4, 8))}} />
        <CashBar h={cash} glow={0.5 * bump(f, tCash + 4, 8)} />
        <Total x={RX} y={BB - 800 * K * cash - 110} v="800" s={pop(f, t800 + 4, 9)} bg={C.white} color={C.green} />
        <WeekStack n={fall} glow={0.5 * bump(f, tWeek + 2, 8)} />
        <Total x={LX} y={BB - slice * fall - 110} v="22" s={pop(f, tWeek - 4, 9)} />
        <Week x={LX} y={BB - slice - 200} n={1} s={pop(f, tWeek - 2, 9)} />
        <ColLabels o={1} hiR={bump(f, tCash + 2, 10)} hiL={bump(f, tOther + 4, 10)} />
        <div style={{position: 'absolute', left: hx - 30 + (LX - hx + 30) * fall, top: hy - 20 + (BB - slice - hy + 20) * fall, ...pv(coin1 * (1 - fadeIn(f, t22 + 18, 3)))}}>
          <Coin x={0} y={0} r={34} />
          <div style={{position: 'absolute', left: -34, top: -26, width: 68, textAlign: 'center'}}><Num v="22" size={32} color={C.navy} /></div>
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={f < tOther ? 0.6 : -0.7} surprise={0.25 * bump(f, tTake + 6, 14)} nod={0.1 * bump(f, tTake + 10, 10)} />
        <Source text="مثال افتراضي" f={f} at={2} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t100 = wf('choice', 'مئة');
  const tWeeks = wf('choice', 'أسابيع');
  const tHow = wf('choice', 'فكم');
  const tEnd = wf('choice', 'النهاية');
  // 104 coins fill row by row while «مئةٍ وأربعةِ أسابيع» is spoken; the week tile counts with them
  const n = lerp(f, [t100 - 2, tWeeks + 10], [1, 104], inOut);
  const q = pop(f, tHow - 2, 9);
  const sx = 540, ss = 0.92, sy = BB - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.06}>
        <CashBar />
        <Total x={RX} y={BB - 800 * K - 110} v="800" s={1} bg={C.white} color={C.green} />
        <WeekGrid x={LX} y={BB - 13 * 34 - 20} n={n} />
        <Week x={LX} y={BB - 13 * 34 - 130} n={Math.round(n)} s={1 + 0.1 * bump(f, tWeeks + 10, 8)} bg={n >= 104 ? C.gold : C.white} />
        <Total x={LX} y={BB - 13 * 34 - 250} v="؟" s={q * (1 + 0.15 * bump(f, tEnd + 4, 8))} bg={C.red} color={C.white} size={84} />
        <ColLabels hiL={bump(f, tHow + 2, 10)} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tHow ? -0.8 : 0} surprise={0.35 * fadeIn(f, tHow, 10)} nod={0.12 * bump(f, tEnd + 4, 10)} />
        <Source text="مثال افتراضي" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t2000 = wf('reveal', 'ألفين');
  const t200 = wf('reveal', 'ومئتين');
  const t8 = wf('reveal', 'وثمانية');
  const t80 = wf('reveal', 'وثمانين');
  const tThree = wf('reveal', 'ثلاثة');
  const tTimes = wf('reveal', 'أضعاف');
  // the grid coins fly into the column; the total rolls with the spoken number
  const fly = lerp(f, [0, t200 + 4], [0, 1], inOut);
  const n = lerp(f, [4, t80 + 6], [0, 104], inOut);
  const v = f < t2000 - 2 ? 0 : f < t200 ? roll(f, t2000 - 2, 0, 2000, 14) : f < t8 ? roll(f, t200, 2000, 2200, 8) : f < t80 ? roll(f, t8, 2200, 2208, 6) : roll(f, t80, 2208, 2288, 8);
  const slam = bump(f, t80 + 8, 7);
  const shake = slam * Math.sin(f * 2.9) * 10;
  const g = [0, 1, 2].map((i) => pop(f, tThree + i * 5 - 2, 10));
  const sx = 540, ss = 0.92, sy = BB - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[420, 700]} tint={KEY} />
      <AbsoluteFill style={{background: C.red, opacity: 0.12 * slam}} />
      <Cam d={d} from={1.06} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <CashBar glow={0.6 * bump(f, tTimes + 4, 10)} />
          <Total x={RX} y={BB - 800 * K - 110} v="800" s={1} bg={C.white} color={C.green} />
          <WeekGrid x={LX} y={BB - 13 * 34 - 20} n={104} fly={fly} to={[LX, BB - 10]} o={1 - fadeIn(f, t200 + 6, 6)} />
          <WeekStack n={n} glow={0.7 * slam} />
          {/* signature: three copies of the 800 block drawn over the weekly column */}
          {g.map((p, i) => (
            <div key={i} style={{position: 'absolute', left: LX - CW / 2 - 14, width: CW + 28, top: BB - 800 * K * (i + 1), height: 800 * K - 4, border: `6px dashed ${C.white}`, borderRadius: 16, ...pv(p)}}>
              <div style={{position: 'absolute', left: -128, top: 800 * K / 2 - 36, width: 120, textAlign: 'right'}}><span style={{display: 'inline-block', background: C.green, borderRadius: 14, padding: '0 14px'}}><Num v="800" size={50} /></span></div>
            </div>
          ))}
          <Total x={LX} y={BB - slice * n - 116} v={`${v}`} s={pop(f, t2000 - 4, 9) * (1 + 0.2 * slam)} bg={C.red} color={C.white} size={90} />
          <Chip x={LX + 250} y={BB - slice * 104 - 60} s={pop(f, tTimes - 2, 9)} v="≈ ×3" size={64} rot={-6} />
          <ColLabels hiL={slam} />
          <Sami f={f} x={sx + 20} y={sy} s={ss} look={-0.9} surprise={0.4 + 0.6 * fadeIn(f, t2000, 8)} />
        </div>
        <Source text="مثال افتراضي · قبل الضرائب" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSofa = wf('mechanism', 'الكنبة');
  const tLast = wf('mechanism', 'آخر');
  const tPayment = wf('mechanism', 'دفعة');
  const tStop = wf('mechanism', 'توقف');
  const tTaken = wf('mechanism', 'تستعاد');
  const tNot = wf('mechanism', 'يسترد');
  const tPaid = wf('mechanism', 'دفعه');
  // progress of payments: runs on its own until «توقف», freezes at week 60 and turns red
  const wk = f < tStop ? lerp(f, [0, tStop], [8, 60], (x) => x) : 60;
  const stop = fadeIn(f, tStop, 6);
  const gone = lerp(f, [tTaken - 2, tTaken + 16], [0, 1], inOut);
  const lock = pop(f, tSofa - 2, 9);
  const flag = pop(f, tLast - 2, 9);
  const keyHi = bump(f, tPayment + 4, 10);
  const coinsGo = lerp(f, [tNot - 2, tPaid + 10], [0, 1], inOut);
  const sx = 250, ss = 1.1, sy = 1100 - 505 * ss;
  const PX = 110, PW = 860, PY = 1165;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04} x={[0, -10]}>
        <Sofa x={660 + gone * 700} y={430} w={560} lock={lock} unlock={0} rot={gone * 8} />
        {/* progress bar: 104 weeks, key at the end */}
        <div style={{position: 'absolute', left: PX, top: PY, width: PW, height: 46, borderRadius: 23, background: 'rgba(245,245,245,0.14)', border: `4px solid ${C.white}55`}} />
        <div style={{position: 'absolute', right: 1080 - PX - PW, top: PY, width: (PW * wk) / 104, height: 46, borderRadius: 23, background: stop > 0.5 ? C.red : C.gold}} />
        <div style={{position: 'absolute', left: PX - 60, top: PY - 20, ...pv(flag * (1 + 0.25 * keyHi))}}>
          <svg width={90} height={90} viewBox="0 0 90 90"><circle cx={45} cy={45} r={42} fill={C.green} stroke={C.white} strokeWidth={5} /><circle cx={32} cy={45} r={12} fill="none" stroke={C.white} strokeWidth={7} /><path d="M 44 45 L 70 45 M 62 45 L 62 57 M 70 45 L 70 55" stroke={C.white} strokeWidth={7} strokeLinecap="round" /></svg>
        </div>
        <div style={{position: 'absolute', left: PX - 60, width: 190, top: PY + 76, textAlign: 'center', ...pv(flag)}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, direction: 'rtl'}}>{ar('أسبوع', 40, C.white)}<Num v="104" size={48} color={C.gold} /></span>
        </div>
        <div style={{position: 'absolute', right: 1080 - PX - (PW * wk) / 104 - 0, top: PY - 76, translate: '50% 0', ...pv(stop)}}>
          <span style={{display: 'inline-block', background: C.red, borderRadius: 14, padding: '0 20px', border: `5px solid ${C.white}`}}>{ar('توقّف', 44, C.white)}</span>
        </div>
        {/* what he paid stays with the store: coins leave Sami's side and fly off with the sofa */}
        {Array.from({length: 10}).map((_, i) => {
          const p = Math.max(0, Math.min(1, coinsGo * 1.5 - i * 0.05));
          return <Coin key={i} x={400 + (i % 5) * 30 + p * 760} y={1080 - Math.floor(i / 5) * 26 - Math.sin(p * Math.PI) * 180} r={22} o={1 - fadeIn(p * 30, 24, 6)} />;
        })}
        <Stamp text="لا يعود" s={pop(f, tNot + 2, 9)} x={560} y={830} rot={-10} size={64} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tTaken ? 1 : 1} surprise={0.8 * fadeIn(f, tTaken, 8)} tired={0.5 * fadeIn(f, tNot, 12)} arm={0.4 * fadeIn(f, tTaken + 4, 8)} />
        <Source text="FCAC · NH DOJ · Wisconsin DATCP" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEx = wf('evidence', 'مثال');
  const tAg = wf('evidence', 'الوكالة');
  const tCa = wf('evidence', 'الكندية');
  const card = pop(f, 0, 11);
  const rows: [string, string, string][] = [['محل تجزئة', '800', C.green], ['استأجر حتى تتملك', '22 × 104', C.navy], ['المجموع', '2288', C.red]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.08} to={1.0}>
        <Badge text="الوكالة الكندية للمستهلك المالي" s={pop(f, tAg - 4, 10) * (1 + 0.06 * bump(f, tCa + 4, 8))} y={300} size={54} rot={-2} />
        <div style={{position: 'absolute', left: 120, width: 840, top: 450, ...pv(card), rotate: `${lerp(f, [0, 20], [-4, -1.5])}deg`}}>
          <div style={{background: C.white, borderRadius: 30, padding: '30px 40px', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
            <div style={{textAlign: 'center', marginBottom: 14}}>{ar('مثال: كنبة', 50, C.grey)}</div>
            {rows.map(([a, b, c], i) => (
              <div key={i} style={{display: 'flex', direction: 'rtl', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderTop: i ? '3px solid #e2e6ea' : undefined, ...pv(pop(f, 3 + i * 8 + (i === 2 ? Math.max(0, tEx - 19) : 0), 10))}}>
                {ar(a, 46, C.navy)}<span style={{display: 'inline-flex', direction: 'ltr', gap: 14, alignItems: 'center'}}>{b.split(' ').map((t, k) => <Num key={k} v={t} size={i === 2 ? 84 : 66} color={t === '×' ? C.grey : c} />)}</span>
              </div>
            ))}
          </div>
        </div>
        <Label text="قبل الضرائب · الشروط تختلف بين البلدان" y={1150} size={38} s={fadeIn(f, 20, 10)} color={C.white} />
        <Source text="FCAC, canada.ca · Rent to own retail plans · 2025" f={f} at={6} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSign = wf('payoff', 'التوقيع');
  const tMul = wf('payoff', 'اضرب');
  const tPay = wf('payoff', 'الدفعة');
  const tNum = wf('payoff', 'عدد');
  const tPays = wf('payoff', 'الدفعات');
  const tWait = wf('payoff', 'انتظر');
  const tSave = wf('payoff', 'وجمع');
  const tBuy = wf('payoff', 'لاشترى');
  const tCash = wf('payoff', 'نقدا');
  const t37 = wf('payoff', 'سبعة');
  const tWk = wf('payoff', 'أسبوعا');
  const part1 = 1 - fadeIn(f, tWait - 4, 8);
  const contract = pop(f, -2, 10);
  // jar: 22 per week until 37 weeks (814 ≥ 800)
  const weeks = lerp(f, [tSave, t37 + 4], [0, 37], (x) => x);
  const jar = fadeIn(f, tWait - 4, 8);
  const full = weeks >= 36.9;
  const sx = 840, ss = 0.9, sy = BB - 505 * ss;
  const JX = 430, JW = 280;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        {/* part 1: the contract and the multiplication */}
        <div style={{opacity: part1}}>
          <div style={{position: 'absolute', left: 240, width: 600, top: 330, ...pv(contract), rotate: '-3deg'}}>
            <div style={{background: C.white, borderRadius: 24, padding: '26px 34px 30px', boxShadow: '0 26px 50px rgba(0,0,0,0.55)'}}>
              <div style={{textAlign: 'center'}}>{ar('عقد', 56, C.navy)}</div>
              {[0, 1, 2].map((i) => <div key={i} style={{height: 14, borderRadius: 7, background: '#d7dce1', margin: '18px 0', width: `${90 - i * 18}%`}} />)}
              <div style={{height: 4, background: C.navy, width: '60%', marginTop: 40, opacity: 0.6}} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 620 + Math.sin(f / 5) * 8, top: 560, rotate: '35deg', ...pv(pop(f, tSign - 2, 9))}}>
            <div style={{width: 26, height: 200, borderRadius: 10, background: C.gold, boxShadow: '0 10px 20px rgba(0,0,0,0.4)'}} />
            <div style={{width: 0, height: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: `34px solid ${C.navy}`}} />
          </div>
          <Stamp text="قبل التوقيع" s={pop(f, tSign, 10) * (1 - fadeIn(f, tMul - 2, 6))} x={300} y={250} rot={-6} size={58} />
          <Formula x={540} y={860} s={pop(f, tMul - 2, 10)} terms={[[<Num v="22" size={96} color={C.navy} />, pop(f, tPay - 2, 9)], [op('×'), pop(f, tNum - 4, 9)], [<Num v="104" size={96} color={C.navy} />, pop(f, tNum, 9)], [op('='), pop(f, tPays + 2, 9)], [<Num v="2288" size={104} color={C.red} />, pop(f, tPays + 6, 9)]]} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', ...pv(pop(f, tPays + 10, 9))}}>
            <span style={{display: 'inline-flex', gap: 14, alignItems: 'center', direction: 'rtl'}}>{ar('بدل', 56, C.white)}<Num v="800" size={70} color={C.green} /></span>
          </div>
        </div>
        {/* part 2: same 22 a week, saved first → reaches the same 800 line */}
        <div style={{opacity: jar}}>
          <div style={{position: 'absolute', left: JX - JW / 2 - 60, width: JW + 120, top: BB - 800 * K - 6, borderTop: `6px dashed ${C.green}`}} />
          <div style={{position: 'absolute', left: JX - JW / 2 - 150, top: BB - 800 * K - 44}}><span style={{display: 'inline-block', background: C.green, borderRadius: 14, padding: '0 14px'}}><Num v="800" size={52} /></span></div>
          <div style={{position: 'absolute', left: JX - JW / 2, top: BB - 800 * K - 90, width: JW, height: 800 * K + 90, borderRadius: '30px 30px 40px 40px', border: `7px solid ${C.white}cc`, background: 'rgba(245,245,245,0.08)'}} />
          <div style={{position: 'absolute', left: JX - JW / 2 + 14, width: JW - 28, top: BB - Math.min(814 / 800, weeks * 22 / 800) * 800 * K - 7, height: Math.min(814 / 800, weeks * 22 / 800) * 800 * K, borderRadius: '6px 6px 30px 30px',
            background: `repeating-linear-gradient(to top, ${C.gold} 0 ${slice - 2}px, ${C.goldD} ${slice - 2}px ${slice}px)`}} />
          <Coin x={JX} y={lerp((f - tSave) % 9, [0, 8], [BB - 800 * K - 160, BB - 800 * K - 40])} r={26} o={f > tSave && !full ? 1 : 0} />
          <Week x={JX} y={BB - 800 * K - 230} n={Math.max(1, Math.floor(weeks))} s={pop(f, tSave - 2, 9) * (1 + 0.15 * bump(f, t37 + 6, 8))} bg={full ? C.green : C.white} color={full ? C.white : C.navy} />
          <Check x={JX + JW / 2 - 40} y={BB - 800 * K - 80} s={pop(f, t37 + 6, 9)} size={100} />
          <Sofa x={sx - 40} y={BB - 230} w={lerp(pop(f, tBuy + 2, 10), [0, 1], [10, 300])} o={fadeIn(f, tBuy, 6)} />
          <Sami f={f} x={sx} y={sy - 60} s={ss} look={-0.8} nod={0.15 * bump(f, tCash + 6, 12)} arm={0.3 * fadeIn(f, tBuy + 4, 8)} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...pv(pop(f, tWk - 2, 9))}}>
            <span style={{display: 'inline-flex', gap: 30, alignItems: 'center', direction: 'rtl', background: 'rgba(16,24,32,0.75)', borderRadius: 24, padding: '6px 30px'}}>
              <span style={{display: 'inline-flex', gap: 10, alignItems: 'center'}}><Num v="37" size={76} color={C.green} />{ar('أسبوعًا', 46, C.green)}</span>
              {ar('بدل', 44, C.white)}
              <span style={{display: 'inline-flex', gap: 10, alignItems: 'center', opacity: 0.8}}><Num v="104" size={76} color={C.red} />{ar('أسابيع', 46, C.red)}</span>
            </span>
          </div>
          <Formula x={540} y={420} s={pop(f, tWk + 4, 9) * 0.62} bg={C.white} terms={[[<Num v="22" size={80} color={C.navy} />, 1], [op('×', 64), 1], [<Num v="37" size={80} color={C.navy} />, 1], [op('=', 64), 1], [<Num v="814" size={84} color={C.green} />, 1]]} />
        </div>
        <Source text="FTC: save up and buy if you can wait · FCAC: compare with buying outright" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];
const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const sx = 740, sy = 620, ss = 1.0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <Sofa x={330} y={800} w={480} />
        <Tag v="800" w={170} rot={-8} style={{left: 110, top: 700}} />
        <Sami f={f} x={sx} y={sy} s={ss} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={-1} />
        <Stamp text="اضرب قبل أن توقّع" s={pop(f, 8, 10)} x={200} y={1140} rot={-6} size={56} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, choice: Choice, reveal: Reveal, mechanism: Mechanism, evidence: Evidence, payoff: Payoff, outro: Outro};

export const Ep33Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['أغلى', 'بكثير', 'بثمانمئة', 'نقدا', 'اثنين', 'وعشرين', 'الأسبوع', 'مئة', 'وأربعة', 'فكم', 'ألفين', 'ومئتين', 'وثمانية', 'وثمانين', 'أضعاف', 'آخر', 'تستعاد', 'يسترد', 'الكندية', 'اضرب', 'عدد', 'نقدا', 'سبعة', 'وثلاثين']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
