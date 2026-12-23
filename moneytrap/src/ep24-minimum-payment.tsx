import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep24_scenes.json';

// الفخ المالي — EP24 «دَينُ سامي ألفان… والكشفُ يقول: ادفعْ ستّينَ فقط.» (credit-card minimum payment vs a fixed payment).
// Base helpers (Bg, Tag, Sami, Badge, Source, Stamp, Check, Coin, Label, Chip, Num, Finger) from the pilot/EP22/EP23; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep24Frames = Math.ceil(timing.duration * FPS);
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
const KEY = '#4a2550';
const KEY2 = '#b06ad0';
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

/* ---------- EP24 objects: card statement, padlock, year blocks, payment chip, balance bar, jar, mock bill ---------- */
const fmt = (n: number) => n.toLocaleString('en-US', {maximumFractionDigits: 1});

/** Paper credit-card statement (no bank named). Rows: label (Arabic, own element) + LTR number. */
const Statement: React.FC<{x: number; y: number; w?: number; rot?: number; s?: number; due?: React.ReactNode; min?: React.ReactNode; minGlow?: number; minStrike?: number; minDim?: number; extra?: React.ReactNode; o?: number}> = ({x, y, w = 520, rot = 0, s = 1, due, min, minGlow = 0, minStrike = 0, minDim = 0, extra, o = 1}) => {
  const k = w / 520;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 660 * k, rotate: `${rot}deg`, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transformOrigin: '50% 60%'}}>
      <div style={{position: 'absolute', left: 14 * k, top: 18 * k, width: w, height: 660 * k, borderRadius: 26 * k, background: '#0a0f15', opacity: 0.5}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 26 * k, background: '#f7f4ec', boxShadow: '0 30px 70px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96 * k, background: KEY}} />
        {/* card chip + stripe, no logo */}
        <div style={{position: 'absolute', left: 30 * k, top: 22 * k, width: 92 * k, height: 54 * k, borderRadius: 10 * k, background: 'linear-gradient(135deg,#f5c842,#b8921f)'}} />
        <div style={{position: 'absolute', right: 30 * k, top: 18 * k, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44 * k, color: C.white}}>كشف البطاقة</div>
        {/* due */}
        <div style={{position: 'absolute', right: 34 * k, top: 130 * k, direction: 'rtl', fontFamily: AR, fontWeight: 800, fontSize: 40 * k, color: '#5b6672'}}>المستحق</div>
        <div style={{position: 'absolute', left: 34 * k, top: 116 * k}}>{due}</div>
        <div style={{position: 'absolute', left: 30 * k, right: 30 * k, top: 236 * k, height: 3 * k, background: '#d9d3c4'}} />
        {/* minimum row */}
        <div style={{position: 'absolute', left: 22 * k, right: 22 * k, top: 262 * k, height: 150 * k, borderRadius: 22 * k, background: `rgba(245,200,66,${0.25 + 0.55 * minGlow})`, border: `${5 * k}px solid ${C.gold}`, boxShadow: `0 0 ${50 * minGlow}px ${C.gold}`, opacity: 1 - 0.55 * minDim}}>
          <div style={{position: 'absolute', right: 20 * k, top: 40 * k, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46 * k, color: C.navy}}>الحد الأدنى</div>
          <div style={{position: 'absolute', left: 26 * k, top: 14 * k}}>{min}</div>
          {minStrike > 0.01 && <div style={{position: 'absolute', left: 14 * k, top: 70 * k, height: 12 * k, width: `${minStrike * 94}%`, background: C.red, borderRadius: 6, rotate: '-3deg'}} />}
        </div>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', right: 34 * k, top: (450 + i * 52) * k, width: (300 - i * 70) * k, height: 18 * k, borderRadius: 9 * k, background: '#e3ddcf'}} />)}
        {extra}
      </div>
    </div>
  );
};

/** Padlock; close 0..1 drops the shackle. */
const Lock: React.FC<{x: number; y: number; s?: number; close?: number; size?: number}> = ({x, y, s = 1, close = 1, size = 120}) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{position: 'absolute', left: x - size / 2, top: y - size * 0.6, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <path d={`M 28 ${58 - (1 - close) * 22} L 28 ${36 - (1 - close) * 22} Q 28 ${10 - (1 - close) * 22} 50 ${10 - (1 - close) * 22} Q 72 ${10 - (1 - close) * 22} 72 ${36 - (1 - close) * 22} L 72 58`} stroke="#c9d1d9" strokeWidth={12} fill="none" strokeLinecap="round" />
    <rect x={12} y={52} width={76} height={62} rx={14} fill={C.gold} stroke={C.goldD} strokeWidth={5} />
    <circle cx={50} cy={78} r={9} fill={C.navy} />
    <rect x={46} y={80} width={8} height={18} rx={3} fill={C.navy} />
  </svg>
);

/** Round payment chip with LTR amount. */
const Pay: React.FC<{x: number; y: number; v: string; s: number; d?: number; bg?: string; fg?: string; o?: number}> = ({x, y, v, s, d = 130, bg = C.gold, fg = C.navy, o = 1}) => (
  <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, background: bg, border: `${Math.max(4, d * 0.05)}px solid ${bg === C.gold ? C.goldD : '#00000055'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(s), opacity: Math.min(1, s * 1.6) * o, boxShadow: '0 12px 26px rgba(0,0,0,0.45)'}}>
    <Num v={v} size={d * (v.length > 3 ? 0.3 : 0.4)} color={fg} />
  </div>
);

/** One year = one calendar block, stacked bottom-up. part: fraction of the last block. */
const YearStack: React.FC<{cx: number; bottom: number; n: number; color: string; w?: number; h?: number}> = ({cx, bottom, n, color, w = 170, h = 27}) => (
  <>
    {Array.from({length: Math.ceil(n)}).map((_, i) => {
      const fr = Math.min(1, n - i);
      return (
        <div key={i} style={{position: 'absolute', left: cx - w / 2, top: bottom - (i + 1) * (h + 5), width: w * fr, height: h, borderRadius: 7, background: color, boxShadow: '0 4px 10px rgba(0,0,0,0.35)', borderTop: '6px solid rgba(255,255,255,0.35)'}} />
      );
    })}
  </>
);

/** Column header card. */
const ColHead: React.FC<{cx: number; text: string; s: number; color?: string; bg?: string; y?: number}> = ({cx, text, s, color = C.navy, bg = C.gold, y = 262}) => (
  <div style={{position: 'absolute', left: cx - 220, top: y, width: 440, height: 96, borderRadius: 24, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color, scale: String(s), opacity: Math.min(1, s * 1.6), boxShadow: '0 16px 34px rgba(0,0,0,0.45)'}}>{text}</div>
);

/** Mock bill for the experiment (two versions). */
const Bill: React.FC<{x: number; y: number; s: number; withMin: boolean; glow?: number}> = ({x, y, s, withMin, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 400, height: 430, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 24, background: '#f7f4ec', boxShadow: '0 22px 50px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 70, borderRadius: '24px 24px 0 0', background: '#5b6672'}} />
    <div style={{position: 'absolute', right: 28, top: 98, direction: 'rtl', fontFamily: AR, fontWeight: 800, fontSize: 34, color: '#5b6672'}}>المستحق</div>
    <div style={{position: 'absolute', left: 28, top: 92}}><Num v="2000" size={50} color={C.navy} /></div>
    {withMin ? (
      <div style={{position: 'absolute', left: 18, right: 18, top: 170, height: 96, borderRadius: 18, background: `rgba(245,200,66,${0.35 + 0.5 * glow})`, border: `4px solid ${C.gold}`, boxShadow: `0 0 ${40 * glow}px ${C.gold}`}}>
        <div style={{position: 'absolute', right: 16, top: 22, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 36, color: C.navy}}>الحد الأدنى</div>
        <div style={{position: 'absolute', left: 22, top: 14}}><Num v="60" size={56} color={C.navy} /></div>
      </div>
    ) : (
      <div style={{position: 'absolute', left: 18, right: 18, top: 170, height: 96, borderRadius: 18, border: '4px dashed #c9c1b0'}} />
    )}
    {[0, 1].map((i) => <div key={i} style={{position: 'absolute', right: 28, top: 300 + i * 46, width: 240 - i * 80, height: 16, borderRadius: 8, background: '#e3ddcf'}} />)}
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const RX = 780, LX = 300; // right column = minimum (read first), left column = fixed 60
const SEQ_MIN = ['60', '59.4', '58.8'];

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t2000 = wf('hook', 'ألفان');
  const tSays = wf('hook', 'يقول');
  const tPay = wf('hook', 'ادفع');
  const t60 = wf('hook', 'ستين');
  const tOnly = wf('hook', 'فقط');
  const A = POSE === 'A';
  const land = Math.max(bump(f, 0, 6), bump(f, t2000 + 4, 6));
  const shake = land * Math.sin(f * 2.6) * 9;
  const due = 1;
  const minG = lerp(f, [t60 - 4, t60 + 6], [0, 1]) * (0.75 + 0.25 * Math.sin(f / 3));
  const smile = lerp(f, [tPay, tOnly], [0, 1]);
  const fx = lerp(f, [tSays - 4, t60], [A ? 1080 : 1100, A ? 480 : 520], inOut);
  // pose A: Sami left, big, holding the statement toward camera; pose B: statement full-width, Sami peeking bottom-left
  const SX = A ? 250 : 170, SY = A ? 560 : 980, SS = A ? 1.45 : 0.8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[620, 560]} tint={KEY} />
      <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Sami f={f + 40} x={SX} y={SY} s={SS} arm={A ? 0.9 : 0.5} look={1} surprise={0.5 * land} nod={0.08 * bump(f, tOnly, 10)} />
          <Statement x={A ? 405 : 230} y={A ? 300 + lerp(f, [0, 10], [60, 0]) : 280} w={A ? 590 : 640} rot={A ? 4 - 3 * smile : 2}
            due={<Num v={due > 0.05 ? '2000' : ''} size={(A ? 92 : 104)} color={C.red} style={{scale: String(Math.max(0.01, due) * (1 + 0.15 * land))}} />}
            min={<Num v="60" size={A ? 110 : 124} color={C.navy} style={{scale: String(1 + 0.18 * bump(f, t60 + 3, 8))}} />} minGlow={minG} />
          <div style={{position: 'absolute', left: fx, top: (A ? 700 : 700) + Math.sin(f / 6) * 6, opacity: lerp(f, [tSays - 6, tSays], [0, 1])}}><Finger x={0} y={0} s={0.95} press={bump(f, tOnly + 2, 6)} /></div>
          <Badge text="فقط؟" s={pop(f, tOnly - 2, 9)} x={A ? 600 : 640} y={A ? 1060 : 1110} size={70} rot={-5} bg={C.red} fg={C.white} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

/** Shared two-column board (situation → choice → reveal). */
const Board: React.FC<{f: number; head: number; chips: (i: number) => number; fixed: (i: number) => number; chipY?: number; chipScale?: number}> = ({f, head, chips, fixed, chipY = 450, chipScale = 1}) => (
  <>
    <div style={{position: 'absolute', left: 539, top: 262, width: 3, height: 980, background: `linear-gradient(${C.gold}00, ${C.gold}66, ${C.gold}00)`, opacity: head}} />
    <ColHead cx={RX} text="الحد الأدنى" s={head} />
    <ColHead cx={LX} text="مبلغ ثابت" s={head} bg={C.white} />
    {SEQ_MIN.map((v, i) => <Pay key={i} x={RX + 130 - i * 130} y={chipY} v={v} s={chips(i) * chipScale} d={130 * (1 - i * 0.07)} />)}
    {[0, 1, 2].map((i) => <Pay key={i} x={LX + 130 - i * 130} y={chipY} v="60" s={fixed(i) * chipScale} d={130} bg={C.white} />)}
  </>
);

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTwo = wf('situation', 'طريقان');
  const tMin = wf('situation', 'الأدنى');
  const tEvery = wf('situation', 'كل', 0);
  const tMonth = wf('situation', 'شهر', 0);
  const tFix = wf('situation', 'يثبت');
  const tSame = wf('situation', 'نفسها');
  const tEvery2 = wf('situation', 'كل', 1);
  const tMonth2 = wf('situation', 'شهر', 1);
  const tInt = wf('situation', 'والفائدة');
  const tPct = wf('situation', 'بالمئة');
  const tMonthly = wf('situation', 'شهريا');
  const head = pop(f, Math.max(1, tTwo - 6), 10);
  const chipAt = [tMin - 2, tEvery, tMonth + 2];
  const fixAt = [tFix + 2, tSame + 2, tEvery2 + 4];
  const chips = (i: number) => pop(f, chipAt[i], 9);
  const fixed = (i: number) => pop(f, fixAt[i], 9);
  const pct = pop(f, tPct - 6, 9);
  const cal = (k: number) => pop(f, tMonthly - 4 + k * 3, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        {/* the statement shrinks to the bottom-centre: both paths start from it */}
        <Statement x={420} y={lerp(f, [0, 12], [520, 960], inOut)} w={lerp(f, [0, 12], [420, 240], inOut)} rot={2}
          due={<Num v="2000" size={92} color={C.red} />} min={<Num v="60" size={110} color={C.navy} />} minGlow={0.3} />
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M 540 960 C 540 780 ${RX} 700 ${RX} 560`} stroke={C.gold} strokeWidth={10} strokeDasharray="22 18" fill="none" opacity={lerp(f, [tMin - 8, tMin], [0, 0.8])} strokeDashoffset={-f * 2} />
          <path d={`M 540 960 C 540 780 ${LX} 700 ${LX} 560`} stroke={C.white} strokeWidth={10} strokeDasharray="22 18" fill="none" opacity={lerp(f, [tFix - 8, tFix], [0, 0.8])} strokeDashoffset={-f * 2} />
        </svg>
        <Board f={f} head={head} chips={chips} fixed={fixed} />
        {/* shrinking hint under the minimum chips; "same" under the fixed */}
        <div style={{position: 'absolute', left: RX - 210, top: 540, width: 420, textAlign: 'center', fontSize: 70, color: C.gold, fontFamily: AR, fontWeight: 1000, direction: 'ltr', opacity: fadeIn(f, tMonth + 8, 8)}}>↘</div>
        <div style={{position: 'absolute', left: LX - 210, top: 545, width: 420, textAlign: 'center', fontSize: 64, color: C.white, fontFamily: AR, fontWeight: 1000, direction: 'ltr', opacity: fadeIn(f, tMonth2 + 4, 8)}}>=</div>
        {/* interest: 2% per month, ticking calendar pages */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', scale: String(pct), opacity: Math.min(1, pct * 1.6)}}>
          <span style={{display: 'inline-block', background: C.red, borderRadius: 26, padding: '2px 34px', border: `5px solid ${C.white}`, boxShadow: `0 0 40px ${C.red}88`}}>
            <Num v="+2%" size={84} color={C.white} />
          </span>
        </div>
        <Label text="فائدة كل شهر" y={760} s={pop(f, tMonthly - 2, 9)} size={50} color={C.white} />
        {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 420 + k * 90, top: 840, width: 66, height: 60, borderRadius: 10, background: C.white, borderTop: `14px solid ${C.red}`, scale: String(cal(k)), opacity: Math.min(1, cal(k) * 1.6) * (1 - lerp(f, [tMonthly + 30, tMonthly + 40], [0, 1]))}} />)}
        <Source text="مثال افتراضي" f={f} at={2} y={1292} />
        <Sami f={f} x={150} y={930} s={0.62} look={f < tFix ? 1 : -1} nod={0.06 * bump(f, tInt, 10)} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStart = wf('choice', 'يبدآن');
  const t60 = wf('choice', 'بستين');
  const tHow = wf('choice', 'فكم');
  const tYear = wf('choice', 'سنة');
  const tEach = wf('choice', 'كل');
  const tThem = wf('choice', 'منهما');
  const first = 1 + 0.25 * bump(f, t60 + 2, 8);
  const rest = 1 - lerp(f, [tStart - 6, tStart + 4], [0, 1]);
  const q = (k: number) => pop(f, tYear - 2 + k * 5, 8);
  const qPulse = 1 + 0.06 * Math.sin(f / 3);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Board f={f} head={1} chips={(i) => (i === 0 ? first : rest)} fixed={(i) => (i === 0 ? first : rest)} />
        {/* both paths start with the same 60: equals sign between them */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 395, textAlign: 'center', scale: String(pop(f, t60 - 2, 9)), opacity: 1 - lerp(f, [tHow, tHow + 8], [0, 1])}}><Num v="=" size={110} color={C.gold} /></div>
        {/* finish flags with a hidden number of years */}
        {[RX, LX].map((cx, k) => (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: cx - 110, top: 600, width: 220, height: 220, borderRadius: 34, background: C.gold, scale: String(q(k) * qPulse), opacity: Math.min(1, q(k) * 1.6), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${C.gold}99`}}>
              <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.navy}}>؟</span>
            </div>
            <Label text="سنة" x={cx - 150} w={300} y={830} s={q(k)} size={54} color={C.gold} />
          </React.Fragment>
        ))}
        <Sami f={f} x={540} y={930} s={0.6} look={Math.sin(f / 10)} surprise={0.4 * lerp(f, [tHow, tThem], [0, 1])} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1292} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, wf('choice', 'منهما') + 14, 4) * 0.05}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tMin = wf('reveal', 'الحد');
  const tAbout = wf('reveal', 'قرابة');
  const tYear = wf('reveal', 'سنة');
  const tPays = wf('reveal', 'ويدفع');
  const t900 = wf('reveal', 'وتسعمئة');
  const tFixed = wf('reveal', 'الستون');
  const tLess = wf('reveal', 'أقل');
  const t5 = wf('reveal', 'خمس');
  const tYears = wf('reveal', 'سنوات');
  const tAnd = wf('reveal', 'ونحو');
  const t300 = wf('reveal', 'وثلاثمئة');
  const yrsR = lerp(f, [tAbout - 4, tYear + 2], [0, 143 / 12], inOut);
  const yrsL = lerp(f, [tLess - 4, tYears + 2], [0, 56 / 12], inOut);
  const totR = roll(f, tPays, 0, 4887, Math.max(8, t900 + 8 - tPays));
  const totL = roll(f, tAnd - 2, 0, 3329, Math.max(8, t300 + 8 - tAnd));
  const hlR = pop(f, tMin - 2, 9), hlL = pop(f, tFixed - 2, 9);
  const landR = bump(f, tYear + 4, 8), landL = bump(f, tYears + 4, 8);
  const shake = landR * Math.sin(f * 2.6) * 8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* spotlight panel on the column being read: right (minimum) first, then left (fixed) */}
          <div style={{position: 'absolute', left: RX - 235, top: 380, width: 470, height: 890, borderRadius: 36, background: `rgba(233,75,75,${0.16 * (1 - lerp(f, [tFixed - 6, tFixed + 2], [0, 1]))})`, border: `4px solid rgba(233,75,75,${0.6 * (1 - lerp(f, [tFixed - 6, tFixed + 2], [0, 1]))})`}} />
          <div style={{position: 'absolute', left: LX - 235, top: 380, width: 470, height: 890, borderRadius: 36, background: `rgba(46,158,91,${0.18 * lerp(f, [tFixed - 6, tFixed + 2], [0, 1])})`, border: `4px solid rgba(46,158,91,${0.7 * lerp(f, [tFixed - 6, tFixed + 2], [0, 1])})`}} />
          <Board f={f} head={1} chips={(i) => (i === 0 ? 1 : 0)} fixed={(i) => (i === 0 ? 1 : 0)} chipY={420} chipScale={0.7} />
          {/* coins pour into the total as it is spoken */}
          {[0, 1, 2, 3, 4].map((k) => {
            const p = lerp(f, [tPays + k * 5, tPays + 14 + k * 5], [0, 1], inOut);
            return p > 0.01 && p < 0.99 ? <Coin key={k} x={RX + 60 - k * 30} y={lerp(p, [0, 1], [1000, 790])} r={30} o={1 - p} /> : null;
          })}
          {/* years: one block per year, stacked as the count is spoken */}
          <YearStack cx={RX} bottom={1250} n={yrsR} color={C.red} />
          <YearStack cx={LX} bottom={1250} n={yrsL} color={C.green} />
          {/* year number + total paid */}
          <div style={{position: 'absolute', left: RX - 210, top: 500, width: 420, textAlign: 'center', scale: String(hlR * (1 + 0.15 * landR)), opacity: Math.min(1, hlR * 1.6) * fadeIn(f, wf('reveal', 'اثنتي') - 2, 4)}}>
            <Num v="12" size={120} color={C.red} />
          </div>
          <Label text="سنة" x={RX - 210} w={420} y={630} s={pop(f, tYear - 2, 9)} size={50} color={C.white} />
          <div style={{position: 'absolute', left: RX - 210, top: 750, width: 420, textAlign: 'center', opacity: fadeIn(f, tPays - 2, 6)}}>
            <span style={{display: 'inline-block', background: 'rgba(233,75,75,0.18)', border: `4px solid ${C.red}`, borderRadius: 22, padding: '0 24px'}}><Num v={fmt(totR)} size={78} color={C.white} /></span>
          </div>
          <div style={{position: 'absolute', left: LX - 210, top: 500, width: 420, textAlign: 'center', scale: String(hlL * (1 + 0.15 * landL)), opacity: Math.min(1, hlL * 1.6) * fadeIn(f, t5 - 2, 4)}}>
            <Num v="5" size={120} color={C.green} />
          </div>
          <Label text="سنوات" x={LX - 210} w={420} y={630} s={pop(f, tYears - 2, 9)} size={50} color={C.white} />
          <Label text="أقل من" x={LX - 210} w={420} y={425} s={pop(f, tLess - 2, 9)} size={44} color={C.green} />
          <Label text="قرابة" x={RX - 210} w={420} y={425} s={pop(f, tAbout - 2, 9)} size={44} color={C.red} />
          <div style={{position: 'absolute', left: LX - 210, top: 750, width: 420, textAlign: 'center', opacity: fadeIn(f, tAnd - 4, 6)}}>
            <span style={{display: 'inline-block', background: 'rgba(46,158,91,0.18)', border: `4px solid ${C.green}`, borderRadius: 22, padding: '0 24px'}}><Num v={fmt(totL)} size={78} color={C.white} /></span>
          </div>
          <Label text="المدفوع كله" y={690} s={pop(f, tPays, 9)} size={40} color={C.gold} />
          <Sami f={f} x={540} y={930} s={0.6} look={f < tFixed ? 1 : -1} surprise={landR > 0 || (f > tYear && f < tFixed) ? 1 : 0.2} nod={0.1 * bump(f, tYears + 4, 10)} />
          <Source text="مثال افتراضي · بلا مشتريات جديدة" f={f} at={-10} y={1292} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const tShare = wf('mechanism', 'نسبة');
  const tBal = wf('mechanism', 'الرصيد');
  const tShrink = wf('mechanism', 'فيصغر');
  const tWhen = wf('mechanism', 'كلما');
  const tPaid = wf('mechanism', 'سددت');
  const tFirst = wf('mechanism', 'أول');
  const t60 = wf('mechanism', 'ستين');
  const t40 = wf('mechanism', 'أربعون');
  const tGo = wf('mechanism', 'تذهب');
  const tInt = wf('mechanism', 'فائدة');
  // balance steps: 2000 → 1500 → 1000, slice (3%) = 60 → 45 → 30
  const st = f < tWhen ? 0 : f < tPaid ? 1 : 2;
  const bal = [2000, 1500, 1000][st], mn = [60, 45, 30][st];
  const barH = lerp(f, [tShrink - 4, tShrink + 6, tWhen, tWhen + 6, tPaid, tPaid + 6], [560, 560, 420, 420, 280, 280]);
  const part1 = 1 - lerp(f, [tFirst - 6, tFirst], [0, 1], inOut);
  const bar = pop(f, 1, 10);
  const pct = pop(f, tShare - 4, 9);
  const slice = pop(f, tBal - 2, 9);
  const coinsIn = (i: number) => pop(f, tFirst - 2 + i * 2, 10);
  const toJar = (i: number) => lerp(f, [t40 - 4 + i * 3, t40 + 8 + i * 3], [0, 1], inOut);
  const toDebt = (i: number) => lerp(f, [tGo + 6 + i * 3, tGo + 18 + i * 3], [0, 1], inOut);
  const jarN = [0, 1, 2, 3].filter((i) => toJar(i) > 0.98).length * 10;
  const jar = pop(f, tFirst, 10);
  const COIN = (i: number): [number, number] => [300 + i * 96, 520];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9) * part1} y={262} size={72} rot={-3} />
      <Cam d={d} from={1.02} to={1.0}>
        {/* part 1: balance bar with its 3% slice */}
        <div style={{position: 'absolute', inset: 0, opacity: part1}}>
          <div style={{position: 'absolute', left: 560, top: 1180 - barH, width: 300, height: barH, borderRadius: '24px 24px 0 0', background: `linear-gradient(90deg, ${C.red}, ${C.redD})`, scale: String(bar), transformOrigin: '50% 100%', boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: Math.max(26, barH * 0.06), borderRadius: '24px 24px 0 0', background: C.gold, opacity: slice, boxShadow: `0 0 ${40 * slice}px ${C.gold}`}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: barH / 2 - 50, textAlign: 'center'}}><Num v={fmt(bal)} size={86} color={C.white} /></div>
          </div>
          <Label text="الرصيد" x={560} w={300} y={1190} s={bar} size={48} color={C.white} />
          {/* slice → minimum chip */}
          <div style={{position: 'absolute', left: 140, top: 1180 - barH - 40, scale: String(slice), opacity: Math.min(1, slice * 1.6)}}>
            <Pay x={140} y={60} v={String(mn)} s={1 + 0.2 * bump(f, [tShrink, tWhen, tPaid][st] + 8, 8)} d={170} />
            <div style={{position: 'absolute', left: 250, top: 40, width: 120, height: 8, background: C.gold, borderRadius: 4}} />
          </div>
          <div style={{position: 'absolute', left: 120, top: 1180 - barH - 200, width: 320, textAlign: 'center', scale: String(pct), opacity: Math.min(1, pct * 1.6)}}>
            <Num v="3%" size={90} color={C.gold} />
          </div>
          <Label text="الحد الأدنى" x={80} w={420} y={1180 - barH + 140} s={slice} size={48} color={C.gold} />
        </div>
        {/* part 2 (signature): the first 60 splits — 40 to interest, 20 to the debt */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part1}}>
          <Label text="أول دفعة" y={300} s={pop(f, tFirst - 6, 9)} size={56} color={C.white} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', scale: String(pop(f, tFirst - 4, 9) * (1 + 0.2 * bump(f, t60 + 3, 8)))}}><Num v="60" size={100} color={C.gold} /></div>
          {Array.from({length: 6}).map((_, i) => {
            const [cx, cy] = COIN(i);
            const isInt = i < 4;
            const p = isInt ? toJar(i) : toDebt(i - 4);
            const tx = isInt ? 760 : 300, ty = 1010;
            const x = lerp(p, [0, 1], [cx, tx]);
            const y = lerp(p, [0, 1], [cy + 100, ty]) - Math.sin(p * Math.PI) * 160;
            return p < 0.98 ? <Coin key={i} x={x} y={y} r={40} o={coinsIn(i)} /> : null;
          })}
          {/* interest jar (right) and debt block (left) */}
          <div style={{position: 'absolute', left: 620, top: 900, width: 280, height: 300, scale: String(jar), opacity: Math.min(1, jar * 1.6)}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 30, bottom: 0, borderRadius: '30px 30px 60px 60px', background: 'rgba(233,75,75,0.22)', border: `7px solid ${C.red}`, boxShadow: `0 0 ${50 * bump(f, tInt + 4, 12)}px ${C.red}`}} />
            <div style={{position: 'absolute', left: 30, right: 30, top: 0, height: 44, borderRadius: 16, background: C.red}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}><Num v={String(jarN)} size={110} color={C.white} /></div>
          </div>
          <Label text="فائدة" x={600} w={320} y={1200} s={jar} size={56} color={C.red} />
          <div style={{position: 'absolute', left: 160, top: 960, width: 280, height: 240, borderRadius: 26, background: 'rgba(245,245,245,0.1)', border: `6px solid ${C.white}`, scale: String(jar), opacity: Math.min(1, jar * 1.6)}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}><Num v={String([0, 1].filter((i) => toDebt(i) > 0.98).length * 10)} size={100} color={C.white} /></div>
          </div>
          <Label text="من الدين" x={140} w={320} y={1200} s={jar} size={56} color={C.white} />
          <Sami f={f} x={540} y={700} s={0.5} look={f > t40 ? 1 : 0} surprise={0.9 * lerp(f, [t40, tInt + 6], [0, 1])} />
        </div>
        <Source text="مثال افتراضي · الحد الأدنى نسبة من الرصيد" f={f} at={tShare} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('evidence', 'تجربة');
  const tUni = wf('evidence', 'بجامعة');
  const tPaid = wf('evidence', 'دفع');
  const tLess = wf('evidence', 'أقل');
  const tShown = wf('evidence', 'ظهر');
  const tMin = wf('evidence', 'الحد');
  const tBill = wf('evidence', 'الكشف');
  const a = pop(f, 0, 10), b = pop(f, 4, 10);
  const grow = lerp(f, [tPaid - 2, tLess + 8], [0, 1], inOut);
  const glow = bump(f, tMin + 4, 14) + bump(f, tShown + 2, 8) * 0.5;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[540, 620]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <Label text="جامعة وارويك" y={262} s={pop(f, tUni - 3, 9)} size={56} color={C.gold} />
        {/* right (read first): bill showing the minimum; left: same bill without it */}
        <Bill x={580} y={370} s={a} withMin glow={glow} />
        <Bill x={100} y={370} s={b} withMin={false} />
        {/* what people chose to repay (direction only) */}
        <div style={{position: 'absolute', left: 680, top: 1240 - 180 * grow, width: 200, height: 180 * grow, borderRadius: '18px 18px 0 0', background: C.red}} />
        <div style={{position: 'absolute', left: 200, top: 1240 - 360 * grow, width: 200, height: 360 * grow, borderRadius: '18px 18px 0 0', background: '#8fa1b3'}} />
        <div style={{position: 'absolute', left: 120, right: 120, top: 1240, height: 6, background: C.white, opacity: 0.6 * a}} />
        <Badge text="دفعوا أقل" s={pop(f, tLess + 4, 9)} x={620} y={950} size={54} rot={-3} bg={C.red} fg={C.white} />
        <Source text="Stewart, Psychological Science 2009 · FCA 2018" f={f} at={tExp} y={1272} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, tBill + 2, 4) * 0.04}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tChoose = wf('payoff', 'فاختر');
  const tFixed = wf('payoff', 'ثابتا');
  const tCan = wf('payoff', 'تقدر');
  const tDont = wf('payoff', 'ولا');
  const tNum = wf('payoff', 'الرقم');
  const tSmall = wf('payoff', 'الأصغر');
  const tPicks = wf('payoff', 'يختار');
  const lockS = pop(f, tFixed - 4, 10);
  const close = lerp(f, [tFixed + 2, tFixed + 8], [0, 1]);
  const strike = lerp(f, [tSmall, tPicks + 4], [0, 1]);
  const row = pop(f, tChoose, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <Statement x={290} y={270} w={650} rot={-2}
          due={<Num v="2000" size={92} color={C.red} />}
          min={<Num v="60" size={110} color={C.navy} style={{scale: String(1 - 0.35 * strike)}} />} minGlow={0.4 * bump(f, tNum + 2, 10)} minStrike={strike} minDim={strike}
          extra={
            <div style={{position: 'absolute', left: 26, right: 26, top: 545, height: 170, borderRadius: 24, background: '#dff1e5', border: `6px solid ${C.green}`, scale: String(row), opacity: Math.min(1, row * 1.6)}}>
              <div style={{position: 'absolute', right: 24, top: 18, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.navy}}>مبلغ ثابت</div>
              <div style={{position: 'absolute', right: 24, top: 90, direction: 'rtl', fontFamily: AR, fontWeight: 800, fontSize: 36, color: '#3c4650', opacity: fadeIn(f, tCan - 2, 8)}}>كل شهر · تقدر عليه</div>
              <div style={{position: 'absolute', left: 120, top: 30}}><Num v="60" size={110} color={C.green} /></div>
            </div>
          } />
        <Lock x={380} y={960} s={lockS} close={close} size={110} />
        <Sami f={f} x={170} y={760} s={0.85} arm={0.5 + 0.4 * bump(f, tFixed + 4, 10)} look={1} nod={0.12 * bump(f, tCan, 10)} />
        <Source text="مثال افتراضي · ليست نصيحة مالية فردية" f={f} at={tDont} y={1292} />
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
        <Sami f={f} x={380} y={620} s={0.95} arm={0.6} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={1} />
        <Statement x={560} y={640} w={360} rot={6} due={<Num v="2000" size={92} color={C.red} />} min={<Num v="60" size={110} color={C.navy} />} minGlow={0.2} />
        <Lock x={740} y={1080} s={1} close={1} size={110} />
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

export const Ep24Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['ألفان', 'ستين', 'فقط', 'طريقان', 'الأدنى', 'نفسها', 'شهريا', 'بستين', 'سنة', 'عشرة', 'وتسعمئة', 'خمس', 'وثلاثمئة', 'السر', 'نسبة', 'فيصغر', 'أربعون', 'فائدة', 'أقل', 'ثابتا', 'الأصغر']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
