import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep25_scenes.json';

// الفخ المالي — EP25 «خمسةٌ بالمئة أم ثمانية… أيُّهما أرخصُ لسيّارةِ سامي؟» (flat-rate vs reducing-balance loan interest).
// Base helpers (Bg, Tag, Sami, Badge, Source, Stamp, Check, Coin, Label, Chip, Num, Finger) from the pilot/EP22/EP23; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep25Frames = Math.ceil(timing.duration * FPS);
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

const Source: React.FC<{text: string; f: number; at?: number; y?: number}> = ({text, f, at = 0, y = 1290}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 600, fontSize: 28, color: C.white, opacity: 0.55 * fadeIn(f, at, 12), direction: 'ltr'}}>{text}</div>
);

const Stamp: React.FC<{text: string; s: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, s, x, y, rot = -12, size = 72, color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s > 0.01 ? 2 - s : 0), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
    <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 22, padding: '0 30px', lineHeight: 1.35, background: 'rgba(16,24,32,0.82)', direction: 'rtl', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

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

/** Magnifying glass; lens content optional. */
const Lens: React.FC<{x: number; y: number; r?: number; rot?: number; children?: React.ReactNode; o?: number}> = ({x, y, r = 110, rot = 40, children, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, opacity: o}}>
    <div style={{position: 'absolute', left: r * 1.55, top: r * 1.55, width: r * 0.34, height: r * 1.3, borderRadius: r * 0.17, background: C.goldD, rotate: `${-rot}deg`, transformOrigin: '50% 0'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: r, border: `${r * 0.14}px solid ${C.gold}`, background: 'rgba(245,245,245,0.12)', overflow: 'hidden', boxShadow: `0 0 40px ${C.gold}55, inset 0 0 30px rgba(255,255,255,0.15)`}}>
      {children}
    </div>
  </div>
);
const Shelf: React.FC<{y: number; x?: number; w?: number}> = ({y, x = 30, w = 1020}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 60}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, borderRadius: 6, background: 'linear-gradient(#8a96a3, #56626e)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, height: 34, background: '#2b3846', borderBottom: `4px solid ${C.goldD}`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 60, height: 70, background: 'linear-gradient(rgba(0,0,0,0.45), transparent)'}} />
  </div>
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

/* ---------- EP22 objects: checkbox, checkout panel, boarding pass, finger, receipt, gavel ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const KEY = '#17413f';
const KEY2 = '#3fb3a6';
let POSE = 'A';
/** LTR number span (digits never inside an Arabic run). */
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
/** Pointing finger (cursor hand) — tip at (x, y). press 0..1 squashes. */
const Finger: React.FC<{x: number; y: number; s?: number; press?: number; o?: number; color?: string}> = ({x, y, s = 1, press = 0, o = 1, color = C.skin}) => (
  <svg width={160} height={220} viewBox="0 0 160 220" style={{position: 'absolute', left: x - 52 * s, top: y - 6 * s, width: 160 * s, height: 220 * s, opacity: o, overflow: 'visible', scale: `1 ${1 - 0.12 * press}`, transformOrigin: '30% 0%'}}>
    <path d="M 40 120 L 40 30 Q 40 6 56 6 Q 72 6 72 30 L 72 90 Q 76 76 92 78 Q 106 80 106 96 Q 112 86 124 90 Q 136 94 134 110 Q 142 104 150 112 Q 156 120 154 140 L 148 178 Q 140 212 100 214 L 70 214 Q 40 212 28 186 L 6 140 Q 0 122 16 116 Q 30 112 40 130 Z" fill={color} stroke="#a7795a" strokeWidth={5} strokeLinejoin="round" />
    <path d="M 46 22 Q 56 14 66 22" stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />
  </svg>
);


/* ---------- EP25 objects: offer card, car, money brick, year blocks, interest bar, document, pen, scale ---------- */
const fmt = (n: number) => n.toLocaleString('en-US', {maximumFractionDigits: 1});

/** 2.5D loan-offer card: big LTR percentage + Arabic label row (separate elements, no digits inside Arabic). */
const Offer: React.FC<{x: number; y: number; w?: number; pct: string; label?: string; labelO?: number; s?: number; glow?: number; tone?: 'gold' | 'white'; rot?: number; dim?: number; title?: string}> = ({x, y, w = 400, pct, label, labelO = 0, s = 1, glow = 0, tone = 'gold', rot = 0, dim = 0, title = 'عرض قرض'}) => {
  const k = w / 400;
  const bg = tone === 'gold' ? C.gold : C.white;
  const edge = tone === 'gold' ? C.goldD : '#9aa6b2';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 330 * k, scale: String(s), opacity: Math.min(1, s * 1.6) * (1 - 0.5 * dim), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', left: 12 * k, top: 16 * k, width: w, height: 330 * k, borderRadius: 34 * k, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 34 * k, background: bg, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${70 * glow}px ${bg}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 70 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 38 * k, color: bg}}>{title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 76 * k, textAlign: 'center'}}><Num v={pct} size={160 * k} color={C.navy} /></div>
        {label && <div style={{position: 'absolute', left: 0, right: 0, top: 250 * k, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46 * k, color: C.navy, opacity: labelO}}>{label}</div>}
      </div>
    </div>
  );
};

/** Simple 2.5D hatchback, side view. */
const Car: React.FC<{x: number; y: number; s?: number; o?: number; light?: number}> = ({x, y, s = 1, o = 1, light = 0}) => (
  <svg width={520} height={260} viewBox="0 0 520 260" style={{position: 'absolute', left: x - 260 * s, top: y - 200 * s, width: 520 * s, height: 260 * s, opacity: o, overflow: 'visible'}}>
    <ellipse cx={260} cy={232} rx={250} ry={22} fill="#000" opacity={0.4} />
    <path d="M 30 190 L 30 140 Q 34 118 70 112 L 150 104 L 210 52 Q 226 40 250 40 L 380 40 Q 404 40 418 60 L 452 108 Q 494 116 500 146 L 502 190 Z" fill={C.red} />
    <path d="M 30 172 L 502 172 L 502 190 L 30 190 Z" fill={C.redD} />
    <path d="M 168 104 L 220 60 Q 230 54 246 54 L 300 54 L 300 104 Z" fill="#9fd4f0" opacity={0.85} />
    <path d="M 314 54 L 376 54 Q 394 54 404 68 L 430 104 L 314 104 Z" fill="#9fd4f0" opacity={0.85} />
    <rect x={302} y={54} width={10} height={118} fill={C.redD} />
    <circle cx={128} cy={194} r={40} fill="#11161c" /><circle cx={128} cy={194} r={18} fill="#9aa6b2" />
    <circle cx={404} cy={194} r={40} fill="#11161c" /><circle cx={404} cy={194} r={18} fill="#9aa6b2" />
    <rect x={480} y={128} width={22} height={16} rx={5} fill={C.gold} />
    <path d="M 502 136 L 620 100 L 620 172 Z" fill={C.gold} opacity={0.35 * light} />
  </svg>
);

/** Banknote brick labelled 100,000 (LTR). */
const Brick: React.FC<{x: number; y: number; s: number; w?: number}> = ({x, y, s, w = 420}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: w * 0.42, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    {[3, 2, 1, 0].map((i) => <div key={i} style={{position: 'absolute', left: i * 8, top: i * 9, width: w, height: w * 0.32, borderRadius: 16, background: i === 0 ? '#3d9a6a' : '#2a7a52', border: '4px solid #1d5a3c'}} />)}
    <div style={{position: 'absolute', left: w * 0.36, top: -4, width: w * 0.16, height: w * 0.36, background: C.gold, borderRadius: 6}} />
    <div style={{position: 'absolute', left: 0, top: w * 0.07, width: w, textAlign: 'center'}}><Num v="100,000" size={w * 0.17} color={C.white} style={{textShadow: '0 3px 8px rgba(0,0,0,0.6)'}} /></div>
  </div>
);

/** Interest bar growing bottom-up with value on top. */
const IBar: React.FC<{cx: number; bottom: number; h: number; color: string; value: string; vs?: number; w?: number}> = ({cx, bottom, h, color, value, vs = 1, w = 230}) => (
  <>
    <div style={{position: 'absolute', left: cx - w / 2, top: bottom - h, width: w, height: h, borderRadius: '22px 22px 0 0', background: `linear-gradient(90deg, ${color}, ${color}bb)`, boxShadow: `0 0 30px ${color}55`, borderTop: '8px solid rgba(255,255,255,0.35)'}} />
    <div style={{position: 'absolute', left: cx - 200, width: 400, top: bottom - h - 92, textAlign: 'center', scale: String(vs), opacity: Math.min(1, vs * 1.6)}}><Num v={value} size={74} color={C.white} style={{textShadow: '0 4px 12px rgba(0,0,0,0.8)'}} /></div>
  </>
);

/* ---------------------------------- scenes ---------------------------------- */
const RX = 820, LX = 260; // right column = 5% flat (read first), left column = 8% reducing

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t8 = wf('hook', 'ثمانية');
  const tWhich = wf('hook', 'أيهما');
  const tCar = wf('hook', 'لسيارة');
  const tSami = wf('hook', 'سامي');
  const A = POSE === 'A';
  const p5 = 1 + 0.12 * bump(f, 3, 8);
  const p8 = 1 + 0.12 * bump(f, t8 + 3, 8);
  const look = f < t8 ? 1 : f < tWhich + 4 ? -1 : Math.sin(f / 7);
  const carX = lerp(f, [0, tCar + 6], [700, 600], inOut);
  const q = pop(f, tWhich - 3, 9);
  if (A) {
    // pose A: both offers side by side at the top, Sami big below between them, looking from one to the other
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <Car x={carX} y={1235} s={1.15} light={bump(f, tCar + 8, 10)} />
          <Offer x={RX - 20} y={262 + lerp(f, [0, 8], [30, 0])} w={400} pct="5%" s={p5} glow={0.5 * bump(f, 3, 12)} rot={-3} />
          <Offer x={LX + 20} y={262 + lerp(f, [0, 8], [50, 0])} w={400} pct="8%" s={p8} glow={0.5 * bump(f, t8 + 3, 12)} tone="white" rot={3} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}><span style={{display: "inline-block", width: 150, height: 150, borderRadius: 75, background: C.navy, border: `6px solid ${C.gold}`, lineHeight: "150px"}}><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 120, color: C.gold}}>؟</span></span></div>
          <Sami f={f + 40} x={540} y={645} s={1.33} look={look} surprise={0.5 * bump(f, t8 + 2, 12)} nod={0.08 * bump(f, tSami, 10)} arm={0.25 + 0.35 * bump(f, tCar + 4, 14)} />
        </Cam>
      </AbsoluteFill>
    );
  }
  // pose B: Sami large on the left, offers stacked on the right
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[620, 560]} tint={KEY} />
      <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Car x={carX} y={1260} s={0.8} light={bump(f, tCar + 8, 10)} />
        <Sami f={f + 40} x={250} y={560} s={1.45} look={1} surprise={0.5 * bump(f, t8 + 2, 12)} />
        <Offer x={740} y={290} w={420} pct="5%" s={p5} rot={-3} />
        <Offer x={740} y={680} w={420} pct="8%" s={p8} tone="white" rot={3} />
      </Cam>
    </AbsoluteFill>
  );
};

/** Shared steady board (situation → choice → reveal): offer cards at the top of each column. */
const Board: React.FC<{f: number; head: number; lab5: number; lab8: number; y?: number; w?: number; dim5?: number; dim8?: number; glow8?: number; p5?: number; p8?: number}> = ({f, head, lab5, lab8, y = 270, w = 330, dim5 = 0, dim8 = 0, glow8 = 0, p5 = 0, p8 = 0}) => (
  <>
    <Offer x={RX} y={y} w={w} pct="5%" label="ثابتة" labelO={lab5} s={head * (1 + 0.18 * p5)} dim={dim5} glow={0.8 * p5} rot={-4 * p5} />
    <Offer x={LX} y={y} w={w} pct="8%" label="متناقصة" labelO={lab8} s={head * (1 + 0.18 * p8)} tone="white" dim={dim8} glow={Math.max(glow8, 0.8 * p8)} rot={4 * p8} />
  </>
);

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLoan = wf('situation', 'القرض');
  const t100 = wf('situation', 'مئة');
  const t5y = wf('situation', 'لخمس');
  const tYears = wf('situation', 'سنوات');
  const tFirst = wf('situation', 'الأول');
  const tFixed = wf('situation', 'ثابتة');
  const tSecond = wf('situation', 'والثاني');
  const tBal = wf('situation', 'الرصيد');
  const tRed = wf('situation', 'المتناقص');
  const brick = pop(f, Math.min(t100 - 4, 2), 10);
  const yr = (i: number) => pop(f, t5y - 2 + i * ((tYears + 8 - t5y) / 5), 9);
  const toBoard = lerp(f, [tFirst - 10, tFirst + 2], [0, 1], inOut);
  const head = 1; // the two offers stay on screen from the hook: one steady comparison
  const lab5 = fadeIn(f, tFixed - 2, 6), lab8 = fadeIn(f, tBal - 2, 6);
  // reducing-balance hint: a bar that shrinks under the 8% card; flat: a bar that stays full under the 5% card
  const red = lerp(f, [tRed - 2, tRed + 20], [1, 0.35], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <Board f={f} head={head} lab5={lab5} lab8={lab8} p5={bump(f, tFixed + 2, 12)} p8={bump(f, tSecond + 14, 12)} />
        {/* loan brick + five year blocks, centre, then they slide down under Sami */}
        <Brick x={540} y={lerp(toBoard, [0, 1], [565, 300])} s={brick * (1 + 0.1 * bump(f, t100 + 4, 8))} w={lerp(toBoard, [0, 1], [380, 200])} />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - toBoard, translate: `0px ${toBoard * 120}px`}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', left: 755 - i * 110, top: 738, width: 90, height: 86, borderRadius: 14, background: C.white, borderTop: `20px solid ${C.red}`, scale: String(yr(i)), opacity: Math.min(1, yr(i) * 1.6), boxShadow: '0 10px 20px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Num v={String(i + 1)} size={44} color={C.navy} />
            </div>
          ))}
        </div>
        {/* what each rate is charged on */}
        <div style={{position: 'absolute', left: RX - 130, top: 690, width: 260 * lerp(f, [tFixed, tFixed + 10], [0, 1]), height: 56, borderRadius: 14, background: C.red, opacity: lab5, boxShadow: `0 0 ${20 + 40 * bump(f, tFixed + 10, 10)}px ${C.red}`}} />
        <div style={{position: 'absolute', left: LX - 130, top: 690, width: 260 * red * lerp(f, [tBal - 4, tBal + 6], [0, 1]), height: 56, borderRadius: 14, background: C.red, opacity: lab8}} />
        <div style={{position: 'absolute', left: LX - 130, top: 690, width: 260, height: 56, borderRadius: 12, border: '4px dashed #9fb0c2', opacity: lab8 * 0.7}} />
        <Label text="على الرصيد" x={LX - 200} w={400} y={760} s={pop(f, tBal - 2, 9)} size={42} color={C.gold} />
        <Label text="على القرض كله" x={RX - 200} w={400} y={760} s={pop(f, tFixed + 4, 9)} size={42} color={C.gold} />
        <Sami f={f} x={540} y={lerp(toBoard, [0, 1], [850, 720])} s={0.95} look={f < tFirst ? Math.sin(f / 9) * 0.4 : f < tSecond ? 1 : -1} surprise={0.5 * bump(f, t100 + 4, 10)} nod={0.06 * bump(f, tLoan + 2, 10)} />
        <Source text="مثال افتراضي" f={f} at={2} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLean = wf('choice', 'يميل');
  const t5 = wf('choice', 'الخمسة');
  const tWhich = wf('choice', 'فأيهما');
  const tInt = wf('choice', 'فوائد');
  const tLess = wf('choice', 'أقل');
  const lean = lerp(f, [tLean - 4, t5 + 4], [0, 1], inOut);
  const q = (k: number) => pop(f, tInt - 2 + k * 5, 8);
  const qPulse = 1 + 0.06 * Math.sin(f / 3);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Board f={f} head={1} lab5={1} lab8={1} />
        <Brick x={540} y={300} s={1} w={210} />
        <div style={{position: 'absolute', left: RX - 175, top: 255, width: 350, height: 370, borderRadius: 40, border: `6px solid ${C.gold}`, opacity: lean * (1 - lerp(f, [tWhich, tWhich + 8], [0, 0.6])), boxShadow: `0 0 40px ${C.gold}88`}} />
        {[RX, LX].map((cx, k) => (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: cx - 110, top: 720, width: 220, height: 220, borderRadius: 34, background: k === 0 ? C.gold : C.white, scale: String(q(k) * qPulse), opacity: Math.min(1, q(k) * 1.6), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${C.gold}99`}}>
              <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.navy}}>؟</span>
            </div>
            <Label text="الفوائد" x={cx - 150} w={300} y={950} s={q(k)} size={50} color={C.gold} />
          </React.Fragment>
        ))}
        <Sami f={f} x={540 + 60 * lean} y={720} s={0.95} look={lerp(f, [tWhich, tLess], [1, -1]) * (f > tLess + 6 ? Math.sin(f / 8) : 1)} arm={0.55 * lean} surprise={0.4 * lerp(f, [tWhich, tLess], [0, 1])} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t8 = wf('reveal', 'الثمانية');
  const tAbout = wf('reveal', 'نحو');
  const t700 = wf('reveal', 'وسبعمئة');
  const tFive = wf('reveal', 'الخمسة');
  const t25 = wf('reveal', 'خمسة');
  const tFull = wf('reveal', 'كاملة');
  const BOT = 1230, MAXH = 400;
  const h8 = lerp(f, [tAbout - 2, t700 + 6], [0, MAXH * 21658 / 25000], inOut);
  const h5 = lerp(f, [t25 - 4, tFull + 2], [0, MAXH], inOut);
  const v8 = roll(f, tAbout - 2, 0, 21658, Math.max(8, t700 + 6 - tAbout));
  const v5 = roll(f, t25 - 4, 0, 25000, Math.max(8, tFull + 2 - t25));
  const win = pop(f, t8 - 2, 9);
  const land = bump(f, tFull + 4, 8);
  const diff = pop(f, tFull + 10, 9);
  const shake = land * Math.sin(f * 2.6) * 8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{position: 'absolute', left: LX - 200, top: 250, width: 400, height: 1010, borderRadius: 36, background: `rgba(46,158,91,${0.16 * win})`, border: `4px solid rgba(46,158,91,${0.7 * win})`}} />
          <div style={{position: 'absolute', left: RX - 200, top: 250, width: 400, height: 1010, borderRadius: 36, background: `rgba(233,75,75,${0.14 * fadeIn(f, tFive - 4, 6)})`, border: `4px solid rgba(233,75,75,${0.6 * fadeIn(f, tFive - 4, 6)})`}} />
          <Board f={f} head={0.82} lab5={1} lab8={1} y={235} glow8={0.6 * win} />
          <Check x={LX + 70} y={235} s={win} size={100} />
          <Brick x={540} y={270} s={1} w={190} />
          <Label text="الفوائد" y={545} s={1} size={46} color={C.gold} />
          {[0, 1, 2, 3, 4].map((k) => {
            const p = lerp(f, [tAbout + k * 4, tAbout + 12 + k * 4], [0, 1], inOut);
            return p > 0.01 && p < 0.99 ? <Coin key={k} x={LX + 50 - k * 25} y={lerp(p, [0, 1], [680, BOT - h8 + 10])} r={28} o={1 - p} /> : null;
          })}
          <IBar cx={LX} bottom={BOT} h={h8} color={C.green} value={fmt(v8)} vs={fadeIn(f, tAbout - 2, 4)} />
          <IBar cx={RX} bottom={BOT} h={h5} color={C.red} value={fmt(v5)} vs={fadeIn(f, t25 - 4, 4) * (1 + 0.15 * land)} />
          <div style={{position: 'absolute', left: RX - 200, width: 400, top: 640, textAlign: 'center', scale: String(diff), opacity: Math.min(1, diff * 1.6)}}>
            <span style={{display: 'inline-block', background: C.red, border: `5px solid ${C.white}`, borderRadius: 999, padding: '0 28px', boxShadow: `0 0 30px ${C.red}88`}}><Num v="+3,342" size={64} color={C.white} /></span>
          </div>
          <Sami f={f} x={540} y={760} s={0.85} look={f < tFive ? -1 : 1} surprise={f > tFive ? 0.9 * fadeIn(f, tFull, 6) : 0.2} nod={0.1 * bump(f, t8 + 4, 10)} />
          <Source text="مثال افتراضي · بلا رسوم أخرى" f={f} at={-10} y={1292} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const tCalc = wf('mechanism', 'تحسب');
  const t100 = wf('mechanism', 'المئة');
  const tYear = wf('mechanism', 'سنة');
  const tPaid = wf('mechanism', 'يسدد');
  const tHalf = wf('mechanism', 'نصفها');
  const tEq = wf('mechanism', 'تعادل');
  const t9 = wf('mechanism', 'تسعة');
  const tRed = wf('mechanism', 'متناقصة');
  // five yearly balance bars (flat schedule repays principal evenly): 100k, 80k, 60k, 40k, 20k at the start of each year
  const BOT = 1150, FULL = 520;
  const yr = (i: number) => pop(f, 4 + i * 3, 9);
  const chipS = (i: number) => pop(f, tYear - 8 + i * 4, 9);
  const shrink = lerp(f, [tPaid - 4, tHalf + 6], [0, 1], inOut);
  const balH = (i: number) => FULL * (1 - (i * 0.2) * shrink);
  const part2 = lerp(f, [tEq - 8, tEq + 2], [0, 1], inOut);
  const xs = (i: number) => 880 - i * 175;
  const halfGlow = bump(f, tHalf + 4, 14);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9) * (1 - part2)} y={262} size={72} rot={-3} />
      <Cam d={d} from={1.02} to={1.0}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part2}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', scale: String(pop(f, tCalc - 2, 9))}}>
            <span style={{display: 'inline-block', background: C.gold, borderRadius: 22, padding: '0 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.45)'}}><Num v="5% × 100,000 = 5,000" size={60} color={C.navy} /></span>
          </div>
          {[0, 1, 2, 3, 4].map((i) => (
            <React.Fragment key={i}>
              {/* full original loan (dashed ghost): what the flat rate is charged on */}
              <div style={{position: 'absolute', left: xs(i) - 65, top: BOT - FULL, width: 130, height: FULL, borderRadius: '16px 16px 0 0', border: `4px dashed ${C.gold}`, opacity: yr(i) * (0.8 + 0.2 * bump(f, t100 + 3, 10)), boxShadow: i === 2 ? `0 0 ${40 * halfGlow}px ${C.gold}` : undefined}} />
              {/* actual remaining balance */}
              <div style={{position: 'absolute', left: xs(i) - 55, top: BOT - balH(i) * yr(i), width: 110, height: balH(i) * yr(i), borderRadius: '12px 12px 0 0', background: `linear-gradient(90deg, #8fa1b3, #5f7184)`}} />
              {/* interest chip: same 5,000 every year */}
              <div style={{position: 'absolute', left: xs(i) - 80, top: BOT - FULL - 80, width: 160, height: 64, borderRadius: 32, background: C.red, border: `4px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(chipS(i) * (1 + 0.15 * bump(f, tYear - 4 + i * 4, 6))), opacity: Math.min(1, chipS(i) * 1.6)}}><Num v="5,000" size={38} color={C.white} /></div>
              <div style={{position: 'absolute', left: xs(i) - 60, top: BOT + 12, width: 120, textAlign: 'center', opacity: yr(i)}}><Num v={String(i + 1)} size={44} color={C.white} /></div>
            </React.Fragment>
          ))}
          <Label text="الباقي من الدين" x={0} w={1080} y={BOT + 70} s={pop(f, tPaid - 2, 9)} size={44} color="#c9d4de" />
          <Badge text="نصفُها مدفوع" s={pop(f, tHalf, 9)} x={xs(2) - 150} y={BOT - FULL * 0.6 - 70} size={42} rot={-3} bg={C.white} fg={C.navy} />
        </div>
        {/* part 2: 5% flat = about 9% reducing */}
        <div style={{position: 'absolute', inset: 0, opacity: part2}}>
          <Offer x={RX - 40} y={430} w={340} pct="5%" label="ثابتة" labelO={1} s={pop(f, tEq - 6, 10)} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', scale: String(pop(f, tEq + 2, 9))}}><Num v="=" size={130} color={C.gold} /></div>
          <Offer x={LX + 40} y={430} w={340} pct={t9 > f ? '?' : '≈9%'} label="متناقصة" labelO={fadeIn(f, tRed - 2, 6)} s={pop(f, tEq + 4, 10) * (1 + 0.15 * bump(f, t9 + 3, 8))} tone="white" glow={0.6 * bump(f, t9 + 3, 14)} />
          <Sami f={f} x={540} y={810} s={0.8} surprise={0.9 * fadeIn(f, t9, 6)} look={-1} />
        </div>
        <Source text="مثال افتراضي · 5% ثابتة ≈ 9.15% على الرصيد المتناقص (حساب)" f={f} at={tCalc} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

/** Generic regulator notice (no logo). */
const Notice: React.FC<{x: number; y: number; s: number; w?: number; hl?: number; title: string}> = ({x, y, s, w = 760, hl = 0, title}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 620, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: '-2deg'}}>
    <div style={{position: 'absolute', left: 14, top: 18, width: w, height: 620, borderRadius: 26, background: '#0a0f15', opacity: 0.5}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#f7f4ec', boxShadow: '0 30px 70px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 110, background: KEY, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.white}}>{title}</div>
      {[0, 1].map((i) => <div key={i} style={{position: 'absolute', right: 44, top: 150 + i * 50, width: 560 - i * 140, height: 20, borderRadius: 10, background: '#ddd6c6'}} />)}
      <div style={{position: 'absolute', left: 30, right: 30, top: 270, height: 150, borderRadius: 20, background: `rgba(245,200,66,${0.25 + 0.6 * hl})`, border: `5px solid ${C.gold}`, boxShadow: `0 0 ${50 * hl}px ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy}}>النسبة على الرصيد المتناقص</div>
      {[0, 1].map((i) => <div key={i} style={{position: 'absolute', right: 44, top: 460 + i * 50, width: 500 - i * 160, height: 20, borderRadius: 10, background: '#ddd6c6'}} />)}
    </div>
  </div>
);

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tOblige = wf('evidence', 'تلزم');
  const tBodies = wf('evidence', 'جهات');
  const tUAE = wf('evidence', 'كمصرف');
  const tAnn = wf('evidence', 'بإعلان');
  const tBal = wf('evidence', 'الرصيد');
  const doc = pop(f, 2, 10);
  const hl = lerp(f, [tAnn, tBal + 4], [0, 1]);
  const stamp = pop(f, tBal + 6, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[540, 620]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <Notice x={560} y={300} s={doc} hl={hl} title={f < tUAE - 2 ? 'جهة رقابية' : 'مصرف الإمارات المركزي'} />
        <Stamp text="إلزامي" s={stamp} x={560} y={800} rot={-10} size={72} color={C.red} />
        {/* the loan offer card gets its true rate written next to it */}
        <Offer x={760} y={960} w={260} pct="5%" label="ثابتة" labelO={1} s={pop(f, tBodies - 2, 9)} rot={6} />
        <div style={{position: 'absolute', left: 470, top: 1010, scale: String(pop(f, tBal + 2, 9))}}>
          <span style={{display: 'inline-block', background: C.white, border: `5px solid ${C.green}`, borderRadius: 22, padding: '0 22px', rotate: '-4deg'}}><Num v="≈9%" size={70} color={C.green} /></span>
        </div>
        <Sami f={f} x={190} y={860} s={0.85} look={1} nod={0.1 * bump(f, tOblige + 4, 10)} />
        <Source text="u.ae · CBUAE rulebook · Bank Negara Malaysia" f={f} at={tBodies} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

/** Two-pan balance scale; tilt > 0 = right pan lower. */
const Scale: React.FC<{x: number; y: number; s: number; tilt: number; right: React.ReactNode; left: React.ReactNode}> = ({x, y, s, tilt, right, left}) => {
  const a = tilt * 12;
  const dy = Math.sin((a * Math.PI) / 180) * 300;
  return (
    <div style={{position: 'absolute', left: x - 400, top: y, width: 800, height: 600, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
      <div style={{position: 'absolute', left: 390, top: 40, width: 20, height: 470, background: C.goldD, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 300, top: 500, width: 200, height: 30, background: C.goldD, borderRadius: 12}} />
      <div style={{position: 'absolute', left: 100, top: 40, width: 600, height: 16, background: C.gold, borderRadius: 8, rotate: `${a}deg`}} />
      {[1, -1].map((side) => (
        <div key={side} style={{position: 'absolute', left: side === 1 ? 600 : 0, top: 60 + side * dy, width: 200, height: 200}}>
          <div style={{position: 'absolute', left: 98, top: 0, width: 4, height: 110, background: '#c9d1d9'}} />
          <div style={{position: 'absolute', left: 0, top: 110, width: 200, height: 40, borderRadius: '0 0 100px 100px', background: C.gold}} />
          <div style={{position: 'absolute', left: -60, width: 320, top: 30, textAlign: 'center'}}>{side === 1 ? right : left}</div>
        </div>
      ))}
    </div>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSign = wf('payoff', 'توقع');
  const tAsk = wf('payoff', 'اسأل');
  const tReal = wf('payoff', 'الفعلية');
  const tCmp = wf('payoff', 'وقارن');
  const tSum = wf('payoff', 'الفوائد');
  const part2 = lerp(f, [tCmp - 6, tCmp + 4], [0, 1], inOut);
  const penStop = lerp(f, [tSign - 6, tSign + 4], [0, 1], inOut);
  const ask = pop(f, tAsk - 2, 9);
  const tilt = lerp(f, [tSum - 2, tSum + 12], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part2}}>
          {/* contract with signature line; the pen stops above it */}
          <div style={{position: 'absolute', left: 430, top: 330, width: 520, height: 680, rotate: '3deg', borderRadius: 24, background: '#f7f4ec', boxShadow: '0 30px 70px rgba(0,0,0,0.55)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 90, borderRadius: '24px 24px 0 0', background: KEY, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white}}>عقد القرض</div>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', right: 40, top: 130 + i * 50, width: 400 - i * 60, height: 18, borderRadius: 9, background: '#ddd6c6'}} />)}
            <div style={{position: 'absolute', left: 30, right: 30, top: 350, height: 130, borderRadius: 18, border: `5px dashed ${C.red}`, background: `rgba(233,75,75,${0.12 + 0.2 * ask})`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.navy}}>النسبة السنوية الفعلية</div>
            <div style={{position: 'absolute', left: 60, top: 580, width: 300, height: 5, background: C.navy}} />
          </div>
          <div style={{position: 'absolute', left: lerp(penStop, [0, 1], [700, 560]), top: lerp(penStop, [0, 1], [700, 760]) + (penStop > 0.99 ? Math.sin(f / 4) * 4 : 0), width: 26, height: 220, background: C.gold, borderRadius: 13, rotate: '35deg', boxShadow: '0 10px 20px rgba(0,0,0,0.4)'}} />
          <div style={{position: 'absolute', left: 690, top: 1030, scale: String(ask * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, ask * 1.6)}}><span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 130, color: C.gold, textShadow: `0 0 30px ${C.gold}`}}>؟</span></div>
          <Sami f={f} x={220} y={680} s={0.95} arm={0.55} look={1} nod={0.1 * bump(f, tReal, 10)} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: part2}}>
          <Label text="مجموع الفوائد" y={300} s={pop(f, tCmp, 9)} size={62} color={C.gold} />
          <Scale x={540} y={430} s={pop(f, tCmp - 2, 10)} tilt={tilt}
            right={<><Num v="25,000" size={70} color={C.red} /><div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 36, color: C.white}}>ثابتة</div></>}
            left={<><Num v="21,658" size={70} color={C.green} /><div style={{direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 36, color: C.white}}>متناقصة</div></>} />
        </div>
        <Source text="مثال افتراضي · ليست نصيحة مالية فردية" f={f} at={tAsk} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <Car x={700} y={1180} s={0.9} light={bump(f, tPrice + 2, 10)} />
        <Sami f={f} x={300} y={600} s={1.0} arm={0.6} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={1} />
        <Offer x={760} y={500} w={300} pct="8%" label="متناقصة" labelO={1} s={1} tone="white" rot={5} glow={0.3} />
        <Check x={850} y={470} s={1} size={90} />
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

export const Ep25Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['خمسة', 'ثمانية', 'أرخص', 'ألف', 'ثابتة', 'المتناقص', 'الخمسة', 'أقل', 'الثمانية', 'وسبعمئة', 'كاملة', 'السر', 'المئة', 'نصفها', 'تسعة', 'متناقصة', 'المركزي', 'الفعلية', 'الفوائد']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
