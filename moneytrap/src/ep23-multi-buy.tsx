import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep23_scenes.json';

// الفخ المالي — EP23 «أرادَ علبةَ زبادي بستّة… فدفعَ عشرين.» (multi-buy: price per unit vs per unit actually used).
// Base helpers (Bg, Tag, Sami, Badge, Source, Stamp, Check, Coin, Label, Chip, Num, Finger) from the pilot/EP22; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep23Frames = Math.ceil(timing.duration * FPS);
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
const KEY = '#1d4f73';
const KEY2 = '#4f9fd1';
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

/* ---------- EP23 objects: yogurt cup, cooler, counter, spoon, bin, cucumber, bars ---------- */
type CupState = 'full' | 'eaten' | 'old';
/** 2.5D yogurt cup (no brand). state: full / eaten (open, empty, spoon) / old (expired, grey-green). w = top width. */
const Cup: React.FC<{x: number; y: number; w?: number; state?: CupState; s?: number; o?: number; rot?: number; f?: number; mix?: number}> = ({x, y, w = 190, state = 'full', s = 1, o = 1, rot = 0, f = 0, mix = 1}) => {
  const h = w * 1.0;
  const old = state === 'old' ? mix : 0;
  const eaten = state === 'eaten' ? mix : 0;
  const body = old > 0.5 ? '#c9cfbf' : C.white;
  const band = old > 0.5 ? '#7f8c7a' : KEY2;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`, transformOrigin: '50% 100%'}}>
      <svg width={w} height={h + 20} viewBox="0 0 100 110" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <ellipse cx={52} cy={104} rx={40} ry={6} fill="#000" opacity={0.35} />
        <path d="M 6 14 L 94 14 L 84 100 Q 50 108 16 100 Z" fill={body} />
        <path d="M 6 14 L 50 14 L 50 104 Q 30 104 16 100 Z" fill="#000" opacity={0.06} />
        <path d="M 9 40 L 91 40 L 87 72 L 13 72 Z" fill={band} />
        <circle cx={50} cy={56} r={11} fill={C.white} opacity={0.9} />
        <path d="M 44 57 Q 50 47 56 57 Q 50 64 44 57 Z" fill={band} />
        {/* lid / opening */}
        <ellipse cx={50} cy={14} rx={46} ry={9} fill={eaten > 0.5 ? '#e9e4d8' : old > 0.5 ? '#9aa28f' : '#d9dee4'} stroke={eaten > 0.5 ? '#c2bba9' : C.goldD} strokeWidth={2.5} />
        {eaten > 0.5 && <ellipse cx={50} cy={15} rx={38} ry={6} fill="#cfc8b6" />}
        {eaten < 0.5 && <ellipse cx={50} cy={13} rx={30} ry={5} fill={old > 0.5 ? '#b3b9a6' : C.white} opacity={0.6} />}
      </svg>
      {eaten > 0.5 && (
        <svg width={w} height={h} viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: -h * 0.42, overflow: 'visible'}}>
          <g transform={`rotate(${18 + Math.sin(f / 9) * 3} 60 60)`}>
            <rect x={56} y={8} width={8} height={62} rx={4} fill="#b9c3cc" />
            <ellipse cx={60} cy={8} rx={10} ry={14} fill="#d6dde3" />
          </g>
        </svg>
      )}
      {old > 0.5 && [0, 1, 2].map((i) => {
        const p = ((f + i * 12) % 36) / 36;
        return <div key={i} style={{position: 'absolute', left: w * (0.22 + i * 0.28), top: -40 - p * 60, width: 14, height: 40, borderRadius: 8, borderLeft: '6px solid #8fae6a', opacity: (1 - p) * 0.8, rotate: `${Math.sin(p * 6 + i) * 20}deg`}} />;
      })}
    </div>
  );
};

/** Cooler / fridge section: glass edges, cold light strips, one shelf at shelfY. */
const Cooler: React.FC<{f: number; shelfY?: number; o?: number}> = ({f, shelfY = 900, o = 1}) => (
  <AbsoluteFill style={{opacity: o}}>
    <div style={{position: 'absolute', left: 40, right: 40, top: 230, bottom: 560, borderRadius: 36, background: `linear-gradient(180deg, ${KEY}cc, #0d1a26 85%)`, border: '10px solid #3a4b5c', boxShadow: `inset 0 0 120px ${KEY2}55, 0 30px 70px rgba(0,0,0,0.5)`}} />
    <div style={{position: 'absolute', left: 70, right: 70, top: 252, height: 14, borderRadius: 7, background: '#dff2ff', boxShadow: `0 0 50px 14px ${KEY2}`, opacity: 0.85 + 0.1 * Math.sin(f / 7)}} />
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 120 + i * 330, top: 280, width: 70, height: 1020, background: 'linear-gradient(100deg, rgba(255,255,255,0.10), transparent)', rotate: '8deg', translate: `${Math.sin(f / 40 + i) * 10}px 0px`}} />)}
    <Shelf y={shelfY} x={60} w={960} />
  </AbsoluteFill>
);

/** Kitchen counter (home). */
const Counter: React.FC<{y?: number}> = ({y = 1000}) => (
  <div style={{position: 'absolute', left: -20, right: -20, top: y, height: 260}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 34, background: 'linear-gradient(#d8c9ad, #a8977a)', borderRadius: 8}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 34, height: 226, background: 'linear-gradient(#6e5a40, #3c2f20)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 34, height: 60, background: 'linear-gradient(rgba(0,0,0,0.45), transparent)'}} />
  </div>
);

/** X mark (red) with glow. */
const XMark: React.FC<{x: number; y: number; s: number; size?: number}> = ({x, y, s, size = 96}) => <Check x={x} y={y} s={s} size={size} color={C.red} mark="✕" />;

/** Cucumber. */
const Cuc: React.FC<{x: number; y: number; rot?: number; w?: number; o?: number}> = ({x, y, rot = 0, w = 150, o = 1}) => (
  <svg width={w} height={w * 0.36} viewBox="0 0 100 36" style={{position: 'absolute', left: x - w / 2, top: y - w * 0.18, rotate: `${rot}deg`, overflow: 'visible', opacity: o}}>
    <rect x={2} y={4} width={96} height={28} rx={14} fill="#3f8a3a" stroke="#2a5f27" strokeWidth={3} />
    {[18, 34, 50, 66, 82].map((cx) => <circle key={cx} cx={cx} cy={12 + (cx % 3) * 4} r={2.2} fill="#a9d88f" />)}
    <rect x={10} y={8} width={70} height={6} rx={3} fill="#fff" opacity={0.18} />
  </svg>
);

/** Produce crate with cucumbers and a sign (LTR count + Arabic word on its own line). */
const Crate: React.FC<{x: number; y: number; sign: string; word: string; n: number; s?: number; glow?: number}> = ({x, y, sign, word, n, s = 1, glow = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 420, height: 420, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 30, right: 30, top: 0, height: 170, borderRadius: 22, background: C.white, border: `6px solid ${glow > 0.05 ? C.gold : '#c7cdd4'}`, boxShadow: glow > 0.02 ? `0 0 ${60 * glow}px ${C.gold}` : '0 14px 30px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center'}}><Num v={sign} size={86} color={C.red} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.navy}}>{word}</div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 170, borderRadius: 18, background: 'linear-gradient(#a8703f, #6e4426)', border: '6px solid #4b2e16'}} />
    {Array.from({length: n}).map((_, i) => <Cuc key={i} x={90 + (i % 3) * 120} y={262 - Math.floor(i / 3) * 34} rot={(i * 37) % 30 - 15} w={140} />)}
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 290 + i * 42, height: 8, background: '#4b2e16', opacity: 0.5}} />)}
  </div>
);

/** A big LTR formula strip, e.g. 20 ÷ 2 = 10. */
const Formula: React.FC<{parts: [string, string][]; s: number; x?: number; y: number; size?: number; strike?: number; bg?: string}> = ({parts, s, x, y, size = 96, strike = 0, bg = 'rgba(16,24,32,0.85)'}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <span style={{display: 'inline-block', position: 'relative', direction: 'ltr', unicodeBidi: 'isolate', background: bg, border: `5px solid ${C.gold}88`, borderRadius: 28, padding: '6px 36px', whiteSpace: 'nowrap', boxShadow: '0 20px 40px rgba(0,0,0,0.45)'}}>
      {parts.map(([v, c], i) => <span key={i} style={{fontFamily: AR, fontWeight: 1000, fontSize: size, color: c, margin: '0 14px'}}>{v}</span>)}
      {strike > 0.01 && <span style={{position: 'absolute', left: 20, top: '50%', height: 12, marginTop: -6, width: `${Math.min(1, strike) * 90}%`, background: C.red, borderRadius: 6, rotate: '-4deg'}} />}
    </span>
  </div>
);

/** Speech bubble with one Arabic word. */
const Bubble: React.FC<{text: string; x: number; y: number; s: number; size?: number}> = ({text, x, y, s, size = 70}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s), opacity: Math.min(1, s * 1.6), transformOrigin: '20% 100%'}}>
    <div style={{position: 'relative', background: C.white, borderRadius: 40, padding: '6px 40px', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: size, color: C.navy, boxShadow: '0 16px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>
      {text}
      <div style={{position: 'absolute', left: 50, bottom: -30, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: `34px solid ${C.white}`}} />
    </div>
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
// shared layout for the store pair: single cup (right, read first) vs four-pack (left)
const SINGLE_X = 800, PACK_X = [130, 245, 360, 475], SHELF = 900;

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t6 = wf('hook', 'بستة');
  const tPaid = wf('hook', 'فدفع');
  const t20 = wf('hook', 'عشرين');
  const A = POSE === 'A';
  const land = bump(f, t20 + 6, 6);
  const shake = land * Math.sin(f * 2.6) * 10;
  const surprise = lerp(f, [tPaid - 4, t20 + 4], [0.4, 1]);
  const fly = (k: number) => lerp(f, [tPaid + k * 4, tPaid + 14 + k * 4], [0, 1], inOut);
  const cupPop = (i: number) => 1 + 0.25 * bump(f, t20 - 4 + i * 4, 5);
  // pose A: Sami left holding the one cup he wanted; pose B: Sami centred behind the counter
  const SX = A ? 290 : 540, SY = A ? 600 : 720, SS = A ? 1.5 : 1.25, arm = A ? 1.05 : 0.6;
  const [hx, hy] = hand(SX, SY, SS, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[600, 560]} tint={KEY} />
      <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.16}} />
      <Cam d={d} from={1.07} to={1.0} y={[24, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* aligned pair: wanted 6 (right) → paid 20 (left) */}
          <div style={{position: 'absolute', left: 620, top: 250, width: 360, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.white}}>أراد</div>
          <Tag v="6" w={300} style={{left: 650, top: 345, scale: String(1 + 0.12 * bump(f, t6 + 3, 8))}} />
          <div style={{position: 'absolute', left: 470, top: 352, fontSize: 110, color: C.gold, fontFamily: AR, fontWeight: 1000, direction: 'ltr', opacity: 0.9}}>←</div>
          <div style={{position: 'absolute', left: 90, top: 250, width: 360, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.red}}>دفع</div>
          <Tag v="20" w={300} color={C.red} ink={C.white} edge={C.redD} style={{left: 120, top: 345, scale: String(1 + 0.12 * land)}} />
          {/* the four cups he carried out — appear one at a time on «عشرين» */}
          {A ? (
            <div style={{position: 'absolute', left: 560, top: 760, width: 470, height: 420}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 230, height: 190, borderRadius: '20px 20px 60px 60px', background: C.red, border: `6px solid ${C.redD}`}} />
              {[0, 1, 2, 3].map((i) => <Cup key={i} x={80 + i * 104} y={300} w={120} s={cupPop(i)} f={f} />)}
            </div>
          ) : (
            [0, 1, 2, 3].map((i) => <Cup key={i} x={200 + i * 230} y={1250} w={170} s={cupPop(i)} f={f} />)
          )}
          {[0, 1, 2].map((k) => {
            const p = fly(k);
            return p > 0.01 && p < 0.99 ? <Coin key={k} x={lerp(p, [0, 1], [A ? 700 : 640, 270])} y={lerp(p, [0, 1], [A ? 980 : 950, 720]) - Math.sin(p * Math.PI) * 90} r={32} o={1 - Math.max(0, p - 0.7) * 3.3} /> : null;
          })}
          <Sami f={f + 40} x={SX} y={SY} s={SS} surprise={surprise} arm={arm} look={A ? 1 : 0.4} />
          {/* the one cup he wanted, in his raised hand */}
          <Cup x={hx} y={hy + 40} w={A ? 150 : 130} f={f} rot={-6} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tShelf = wf('situation', 'الرف');
  const tCup = wf('situation', 'العلبة');
  const t6 = wf('situation', 'بستة');
  const tFour = wf('situation', 'والأربع');
  const t20 = wf('situation', 'بعشرين');
  const t5 = wf('situation', 'خمسة');
  const tEach = wf('situation', 'للواحدة');
  const tSaid = wf('situation', 'فقال');
  const tDeal = wf('situation', 'صفقة');
  const tTook = wf('situation', 'وأخذ');
  const single = pop(f, 1, 11) * (1 + 0.12 * bump(f, tCup + 3, 8));
  const tag6 = pop(f, t6 - 3, 9);
  const pack = (i: number) => pop(f, 4 + i * 3, 11) * (1 + 0.15 * bump(f, tFour + 2 + (3 - i) * 3, 6));
  const tag20 = pop(f, t20 - 3, 9);
  const small = (i: number) => pop(f, t5 - 2 + i * 4, 9);
  const shrink = lerp(f, [tSaid - 8, tSaid + 6], [0, 1], inOut);
  const sami = pop(f, tSaid - 6, 12);
  const take = (i: number) => lerp(f, [tTook - 2 + i * 3, tTook + 10 + i * 3], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, scale: String(1 - 0.28 * shrink), translate: `${150 * shrink}px ${-40 * shrink}px`, transformOrigin: '50% 30%'}}>
          <Cooler f={f} shelfY={SHELF} o={fadeIn(f, 0, 6)} />
          {/* single cup + 6 (right) */}
          <Cup x={SINGLE_X} y={SHELF + 4} w={200} s={single} f={f} o={1 - 0.45 * lerp(f, [tTook, tTook + 10], [0, 1])} />
          <Tag v="6" w={230} style={{left: SINGLE_X - 90, top: SHELF - 420, scale: String(tag6), opacity: Math.min(1, tag6 * 1.6)}} rot={-4} />
          {/* four-pack + 20 (left), each cup later gets its own 5 */}
          {PACK_X.map((x, i) => {
            const p = take(i);
            return p < 0.99 ? <Cup key={i} x={lerp(p, [0, 1], [x, 160])} y={lerp(p, [0, 1], [SHELF + 4, 1540]) - Math.sin(p * Math.PI) * 200} w={130} s={pack(i)} f={f} o={1 - p * 0.3} /> : null;
          })}
          <Tag v="20" w={230} color={C.red} ink={C.white} edge={C.redD} style={{left: 200, top: SHELF - 420, scale: String(tag20 * (1 + 0.1 * bump(f, t20 + 4, 8))), opacity: Math.min(1, tag20 * 1.6) * (1 - take(0))}} rot={4} />
          {PACK_X.map((x, i) => (
            <div key={i} style={{position: 'absolute', left: x - 48, top: SHELF - 255, width: 96, height: 70, borderRadius: 16, background: C.gold, scale: String(small(3 - i)), opacity: Math.min(1, small(3 - i) * 1.6) * (1 - take(0)), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${30 * bump(f, tEach + 4, 10)}px ${C.gold}`}}>
              <Num v="5" size={58} color={C.navy} />
            </div>
          ))}
        </div>
        {/* Sami: «صفقة!» then sweeps the four into his basket */}
        <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, sami * 1.5), translate: `${-260 * (1 - sami)}px 0px`}}>
          <Sami f={f} x={240} y={640} s={1.2} surprise={0.3 * bump(f, tDeal, 10)} arm={0.4 + 0.6 * bump(f, tDeal + 4, 14)} look={1} nod={0.1 * bump(f, tDeal + 6, 10)} />
          <div style={{position: 'absolute', left: 70, top: 1130, width: 260, height: 150, borderRadius: '16px 16px 50px 50px', background: C.red, border: `6px solid ${C.redD}`}} />
          {PACK_X.map((_, i) => take(i) >= 0.99 ? <Cup key={i} x={110 + i * 55} y={1170} w={90} f={f} /> : null)}
          <Bubble text="صفقة!" x={40} y={330} s={pop(f, tDeal - 2, 8)} size={62} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// home counter row (choice → reveal): two eaten (right), two expired (left)
const ROW = [820, 600, 380, 160];
const CROW_Y = 1000;

const HomeRow: React.FC<{f: number; eat: (i: number) => number; old: (i: number) => number; dimOld?: number; marks?: boolean; slide?: number}> = ({f, eat, old, dimOld = 0, marks = true, slide = 0}) => (
  <>
    {ROW.map((x, i) => {
      const isEat = i < 2;
      const m = isEat ? eat(i) : old(i);
      const out = !isEat ? slide : 0;
      return (
        <React.Fragment key={i}>
          <Cup x={x - out * 500} y={CROW_Y + 4} w={190} f={f} state={isEat ? 'eaten' : 'old'} mix={m} o={(isEat ? 1 : 1 - dimOld * 0.55) * (1 - out)} />
          {marks && (isEat ? <Check x={x - 48} y={CROW_Y + 50} s={pop(f, 0, 9) * (m > 0.5 ? 1 : 0)} size={96} /> : <div style={{opacity: (1 - dimOld * 0.4) * (1 - out)}}><XMark x={x - 48 - out * 500} y={CROW_Y + 50} s={m > 0.5 ? 1 : 0} /></div>)}
        </React.Fragment>
      );
    })}
  </>
);

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAte = wf('choice', 'أكل');
  const tTwo = wf('choice', 'اثنتين', 0);
  const tExp = wf('choice', 'وانتهت');
  const tTwo2 = wf('choice', 'اثنتين', 1);
  const tHow = wf('choice', 'فكم');
  const tEach = wf('choice', 'كل');
  const tAteQ = wf('choice', 'أكلها');
  const eat = (i: number) => (f >= (i === 0 ? tAte + 6 : tTwo + 4) ? 1 : 0);
  const old = (i: number) => (f >= (i === 2 ? tExp + 4 : tTwo2 + 2) ? 1 : 0);
  const cal = pop(f, tExp - 4, 9);
  const q = (k: number) => pop(f, tEach - 2 + k * 4, 8);
  const qPulse = 1 + 0.06 * Math.sin(f / 3);
  const spoonX = f < tTwo ? ROW[0] : ROW[1];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[600, 600]} tint="#3b3020" />
      <Cam d={d} from={1.04} to={1.0}>
        <Counter y={CROW_Y} />
        {/* 20 paid, top right */}
        <Tag v="20" w={240} color={C.red} ink={C.white} edge={C.redD} style={{left: 700, top: 290, scale: String(pop(f, 1, 10) * (1 + 0.1 * bump(f, tHow + 4, 8)))}} rot={4} />
        {/* Sami eating, top left */}
        <Sami f={f} x={260} y={330} s={0.85} arm={0.5 + 0.35 * Math.abs(Math.sin(f / 5)) * (f < tExp ? 1 : 0)} look={f > tHow ? 1 : 0.3} surprise={0.5 * bump(f, tExp + 6, 12)} nod={0.08 * bump(f, tTwo, 8)} />
        <HomeRow f={f} eat={eat} old={old} dimOld={lerp(f, [tHow - 4, tHow + 6], [0, 1])} />
        {/* expiry: calendar page with a red ring */}
        <div style={{position: 'absolute', left: 430, top: 300, width: 200, height: 220, scale: String(cal), opacity: Math.min(1, cal * 1.6) * (1 - lerp(f, [tHow - 4, tHow + 4], [0, 1]))}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: C.white, boxShadow: '0 16px 30px rgba(0,0,0,0.45)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 56, borderRadius: '22px 22px 0 0', background: C.red}} />
          {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 24 + (i % 3) * 56, top: 76 + Math.floor(i / 3) * 46, width: 36, height: 30, borderRadius: 6, background: i === 7 ? C.red : '#d5dbe1'}} />)}
          <div style={{position: 'absolute', left: 64, top: 156, width: 72, height: 50, borderRadius: 30, border: `6px solid ${C.red}`, scale: String(lerp(f, [tTwo2 - 4, tTwo2 + 4], [0, 1]))}} />
        </div>
        {/* the question: price per cup he ate — hidden until the question is finished */}
        {[0, 1].map((k) => (
          <div key={k} style={{position: 'absolute', left: ROW[k] - 70, top: CROW_Y - 380, width: 140, height: 120, borderRadius: 24, background: C.gold, scale: String(q(k) * qPulse), opacity: Math.min(1, q(k) * 1.6), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${C.gold}99`}}>
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 96, color: C.navy}}>؟</span>
          </div>
        ))}
        <AbsoluteFill style={{background: C.white, opacity: bump(f, tAteQ + 2, 4) * 0.06}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t10 = wf('reveal', 'عشرة');
  const t20 = wf('reveal', 'عشرون');
  const tTwo = wf('reveal', 'علبتين');
  const tOnly = wf('reveal', 'فقط');
  const tInstead = wf('reveal', 'بدل');
  const t6 = wf('reveal', 'ستة');
  const tOne = wf('reveal', 'واحدة');
  const tThis = wf('reveal', 'هذه');
  const tGame = wf('reveal', 'اللعبة');
  const tOffer = wf('reveal', 'العرض');
  const tUnit = wf('reveal', 'الواحدة');
  const tNot = wf('reveal', 'لا');
  const tEat = wf('reveal', 'ستأكله');
  // phase 1: the 20 splits into two 10s that land on the two eaten cups
  const split = lerp(f, [-2, 10], [0, 1], inOut);
  const land = bump(f, 12, 6);
  const shake = land * Math.sin(f * 2.6) * 9;
  const form = pop(f, t20 - 3, 9);
  const slide = lerp(f, [tInstead - 8, tInstead + 6], [0, 1], inOut);
  const six = pop(f, t6 - 6, 10);
  const p2 = lerp(f, [tThis - 8, tThis + 4], [0, 1], inOut);
  // phase 2 (signature): the offer's 5-per-unit tag flips to 10 per cup actually eaten
  const flip = lerp(f, [tNot - 2, tEat + 4], [0, 1], inOut);
  const tagS = pop(f, tThis + 2, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[600, 600]} tint={p2 > 0.5 ? KEY : '#3b3020'} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2, translate: `${shake}px 0px`}}>
          <Counter y={CROW_Y} />
          <HomeRow f={f} eat={() => 1} old={() => 1} dimOld={1} slide={slide} marks />
          {[0, 1].map((k) => {
            const x = lerp(split, [0, 1], [760, ROW[k] - 120]);
            const y = lerp(split, [0, 1], [300, CROW_Y - 400]) - Math.sin(split * Math.PI) * 80;
            return <Tag key={k} v={split < 0.5 ? '20' : '10'} w={240} color={C.red} ink={C.white} edge={C.redD} rot={k ? -5 : 5} style={{left: x, top: y, scale: String(1 + 0.15 * land)}} />;
          })}
          <Formula parts={[['20', C.red], ['÷', C.white], ['2', C.white], ['=', C.white], ['10', C.red]]} s={form * (1 - slide)} y={360} size={92} />
          {/* instead: one cup at 6 slides in where the expired ones were */}
          <Cup x={300} y={CROW_Y + 4} w={190} f={f} s={six} />
          <Tag v="6" w={240} rot={-5} style={{left: 190, top: CROW_Y - 400, scale: String(six), opacity: Math.min(1, six * 1.6)}} />
          <Check x={252} y={CROW_Y + 50} s={pop(f, tOne - 2, 9)} size={96} />
          <Label text="لو أخذ واحدة" y={340} s={pop(f, tInstead, 10)} size={64} color={C.gold} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: p2}}>
          <Badge text="هذه هي اللعبة" s={pop(f, tThis - 4, 9)} y={270} size={72} rot={-2} />
          {/* the shelf tag he did the maths on */}
          <div style={{position: 'absolute', left: 290, top: 470, width: 500, height: 420, perspective: 1200}}>
            <div style={{position: 'absolute', inset: 0, scale: String(tagS * (1 + 0.08 * bump(f, tUnit + 3, 10))), transform: `rotateY(${flip * 180}deg)`, transformStyle: 'preserve-3d'}}>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 40, background: C.gold, border: `8px solid ${C.goldD}`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.navy, whiteSpace: 'nowrap'}}>للواحدة في العرض</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}><Num v="5" size={240} color={C.navy} /></div>
              </div>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 40, background: C.red, border: `8px solid ${C.redD}`, boxShadow: `0 0 ${60 * bump(f, tEat + 6, 14)}px ${C.red}`}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 54, color: C.white, whiteSpace: 'nowrap'}}>لكل علبة أكلها</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}><Num v="10" size={240} color={C.white} /></div>
              </div>
            </div>
          </div>
          <Cup x={540} y={1250} w={200} f={f} state={flip > 0.5 ? 'eaten' : 'full'} s={pop(f, tThis + 6, 10)} />
          <Sami f={f} x={900} y={850} s={0.75} look={-1} surprise={0.8 * lerp(f, [tNot, tEat + 6], [0, 1])} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tExp = wf('evidence', 'تجربة');
  const tSE = wf('evidence', 'سويدية');
  const tSold = wf('evidence', 'باع');
  const tOffer = wf('evidence', 'القطعتين');
  const tUnits = wf('evidence', 'وحدات');
  const tMore = wf('evidence', 'أكثر');
  const tDisc = wf('evidence', 'تخفيض');
  const tSame = wf('evidence', 'نفسه');
  const tSingle = wf('evidence', 'القطعة');
  const se = pop(f, tSE - 3, 9);
  const a = pop(f, Math.max(1, tExp - 10), 10), b = pop(f, Math.max(4, tExp - 4), 10);
  const grow = lerp(f, [tSold - 4, tMore + 10], [0, 1]);
  const growB = lerp(f, [tSold - 4, tMore + 10], [0, 1]);
  const flow = (k: number) => lerp(f, [tSold + k * 5, tSold + 14 + k * 5], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[540, 620]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', left: 430, top: 260, scale: String(se), opacity: Math.min(1, se * 1.6)}}>
          <div style={{width: 220, height: 140, borderRadius: 18, background: '#1f5fa8', position: 'relative', overflow: 'hidden', border: `5px solid ${C.white}`}}>
            <div style={{position: 'absolute', left: 64, top: 0, width: 32, height: 140, background: '#f2c230'}} />
            <div style={{position: 'absolute', left: 0, top: 54, width: 220, height: 32, background: '#f2c230'}} />
          </div>
        </div>
        {/* right (read first): multi-unit offer; left: single-unit discount at the same unit price */}
        <Crate x={580} y={450} sign="2×" word="عرض القطعتين" n={6} s={a} glow={bump(f, tOffer + 2, 12)} />
        <Crate x={80} y={450} sign="1×" word="تخفيض للقطعة" n={6} s={b} glow={bump(f, tDisc + 2, 12)} />
        <Label text="بالسعر نفسه" y={540} s={pop(f, tSame - 4, 9)} size={46} color={C.gold} />
        {/* units sold: bars grow (direction only, no figure) */}
        <div style={{position: 'absolute', left: 660, top: 1250 - 330 * grow, width: 260, height: 330 * grow, borderRadius: '18px 18px 0 0', background: C.gold, boxShadow: `0 0 40px ${C.gold}66`}} />
        <div style={{position: 'absolute', left: 160, top: 1250 - 250 * growB, width: 260, height: 250 * growB, borderRadius: '18px 18px 0 0', background: '#8fa1b3'}} />
        <div style={{position: 'absolute', left: 120, right: 120, top: 1250, height: 6, background: C.white, opacity: 0.6 * a}} />
        <Badge text="أكثر" s={pop(f, tMore + 6, 9)} x={640} y={890} size={60} rot={-3} />
        {[0, 1, 2].map((k) => {
          const p = flow(k);
          return p > 0.01 && p < 0.99 ? <Cuc key={k} x={lerp(p, [0, 1], [790, 790])} y={lerp(p, [0, 1], [720, 1150])} rot={p * 200} w={120} /> : null;
        })}
        <Source text="Gravert & Mormann, Scientific Reports 2025" f={f} at={tExp} y={1272} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, tSingle, 4) * 0.0}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSaves = wf('payoff', 'يوفر');
  const tAll = wf('payoff', 'الكل');
  const tBefore = wf('payoff', 'فقبل');
  const tDivide = wf('payoff', 'اقسم');
  const tUse = wf('payoff', 'ستستخدمه');
  const tTruly = wf('payoff', 'حقا');
  const tNot = wf('payoff', 'لا', 0);
  const tPack = wf('payoff', 'العبوة');
  const ok = (i: number) => pop(f, tSaves - 2 + i * 4, 9);
  const stop = pop(f, tBefore - 2, 9) * (1 - lerp(f, [tDivide - 4, tDivide + 4], [0, 1]));
  const card = pop(f, tDivide - 3, 10);
  const shrink = lerp(f, [tDivide - 8, tDivide + 4], [0, 1], inOut);
  const strike = lerp(f, [tNot, tPack + 4], [0, 1]);
  const pick = lerp(f, [tPack + 2, tPack + 16], [0, 1], inOut);
  const fx = lerp(f, [tBefore - 6, tBefore + 6], [1100, 400], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <div style={{position: 'absolute', inset: 0, scale: String(1 - 0.55 * shrink), translate: `0px ${720 * shrink}px`, transformOrigin: '50% 0%'}}>
          <Cooler f={f} shelfY={SHELF} />
          <Cup x={SINGLE_X} y={SHELF + 4 - 160 * pick} w={200} f={f} s={1 + 0.1 * pick} />
          <Tag v="6" w={230} style={{left: SINGLE_X - 90, top: SHELF - 420}} rot={-4} />
          <Check x={SINGLE_X - 55} y={SHELF - 150 - 160 * pick} s={pop(f, tPack + 12, 9)} size={110} />
          {PACK_X.map((x, i) => (
            <React.Fragment key={i}>
              <Cup x={x} y={SHELF + 4} w={130} f={f} />
              <div style={{position: 'absolute', left: x - 48, top: SHELF - 300, width: 96, height: 70, borderRadius: 16, background: ok(3 - i) > 0.5 ? C.green : C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(1 + 0.2 * bump(f, tSaves - 2 + (3 - i) * 4 + 4, 6))}}>
                <Num v="5" size={58} color={ok(3 - i) > 0.5 ? C.white : C.navy} />
              </div>
              <Check x={x - 32} y={SHELF - 130} s={ok(3 - i) * (1 - shrink)} size={64} />
            </React.Fragment>
          ))}
          <Tag v="20" w={230} color={C.red} ink={C.white} edge={C.redD} style={{left: 200, top: SHELF - 420}} rot={4} />
          <div style={{position: 'absolute', left: fx, top: SHELF - 180, opacity: lerp(f, [tBefore - 6, tBefore], [0, 1]) * (1 - shrink)}}><Finger x={0} y={0} s={0.9} /></div>
        </div>
        <Stamp text="لحظة!" s={stop} x={360} y={300} rot={-6} size={70} color={C.gold} />
        {/* the rule: divide by what you'll really use, not by what's in the pack */}
        <div style={{position: 'absolute', left: 80, right: 80, top: 260, height: 520, borderRadius: 40, background: 'rgba(16,24,32,0.9)', border: `5px solid ${C.gold}`, scale: String(card), opacity: Math.min(1, card * 1.6)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 58, color: C.gold}}>اقسم على ما ستستخدمه</div>
          <Formula parts={[['20', C.red], ['÷', C.white], ['2', C.gold], ['=', C.white], ['10', C.red]]} s={pop(f, tDivide + 4, 9)} y={130} size={88} bg="transparent" />
          <Formula parts={[['20', C.grey], ['÷', C.grey], ['4', C.grey], ['=', C.grey], ['5', C.grey]]} s={pop(f, tNot - 6, 9)} y={290} size={70} strike={strike} bg="transparent" />
          <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white, opacity: fadeIn(f, tPack - 2, 8) * 0.85}}>لا على ما في العبوة</div>
        </div>
        <div style={{opacity: shrink}}><Sami f={f} x={900} y={850} s={0.75} look={-1} nod={0.1 * bump(f, tTruly, 10)} surprise={0.3 * bump(f, tNot, 10)} /></div>
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const [hx, hy] = hand(540, 640, 0.95, 1.0);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <Sami f={f} x={540} y={640} s={0.95} arm={1.0} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={0} />
        <Cup x={hx} y={hy + 30} w={120} f={f} rot={-6} />
        <Tag v="6" w={180} rot={-6} style={{left: 760, top: 520}} />
        <Check x={250} y={600} s={0.6 + 0.4 * pop(f, 6, 9)} size={110} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, choice: Choice, reveal: Reveal, evidence: Evidence, payoff: Payoff, outro: Outro};

export const Ep23Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['عشرين', 'بستة', 'بعشرين', 'خمسة', 'صفقة', 'اثنتين', 'أكلها', 'عشرة', 'ستة', 'اللعبة', 'ستأكله', 'سويدية', 'أكثر', 'الكل', 'اقسم', 'حقا', 'العبوة']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
