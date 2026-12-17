import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep18_scenes.json';

// الفخ المالي — EP18 «ألفانِ بخمسةٍ بالمئة… فلماذا أخذَ ستّين؟» (cashback rate capped after the first 1000).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Coin, Lens, Label, Chip, Bill) from the pilot/EP17; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep18Frames = Math.ceil(timing.duration * FPS);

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
const Sami: React.FC<{f: number; x: number; y: number; s?: number; walk?: boolean; flip?: boolean; surprise?: number; bag?: boolean; nod?: number; tired?: number; arm?: number; children?: React.ReactNode}> = ({f, x, y, s = 1, walk = false, flip = false, surprise = 0, bag = false, nod = 0, tired = 0, arm = 0, children}) => {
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
              <ellipse cx={-22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
              <ellipse cx={22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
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

/* ---------- object family: wallet, chips, banknotes, charger, headphones ---------- */
const roll = (f: number, at: number, a: number, b: number, len = 14) => Math.round(lerp(f, [at, at + len], [a, b], inOut));

/** Red minus chip (LTR digits), e.g. «−40». */
const Chip: React.FC<{x: number; y: number; s: number; v: string; size?: number; rot?: number; o?: number; bg?: string}> = ({x, y, s, v, size = 80, rot = 8, o = 1, bg = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`}}>
    <div style={{fontFamily: AR, fontWeight: 1000, fontSize: size, color: C.white, background: bg, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 34px', lineHeight: 1.25, direction: 'ltr', boxShadow: `0 16px 30px rgba(0,0,0,0.5), 0 0 30px ${bg}88`, whiteSpace: 'nowrap'}}>{v}</div>
  </div>
);

/** Banknote (no currency): green-grey paper with a gold medallion. */
const Bill: React.FC<{x: number; y: number; w?: number; rot?: number; o?: number; s?: number}> = ({x, y, w = 200, rot = 0, o = 1, s = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.25, width: w, height: w * 0.5, rotate: `${rot}deg`, opacity: o, scale: String(s), borderRadius: 10, background: 'linear-gradient(135deg,#5fae7f,#3d8a5d)', border: '4px solid #2c6b47', boxShadow: '0 10px 18px rgba(0,0,0,0.4)'}}>
    <div style={{position: 'absolute', left: w * 0.38, top: w * 0.08, width: w * 0.24, height: w * 0.34, borderRadius: '50%', background: C.gold, opacity: 0.85}} />
    <div style={{position: 'absolute', inset: 8, borderRadius: 6, border: '2px dashed rgba(255,255,255,0.35)'}} />
  </div>
);

/* ---------- EP18 objects: cashback card, coin stacks, spend blocks, cap wall, cart, receipt, calendar ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const GREY = '#8a97a6';

/** Rate pill, LTR digits (e.g. "5%"). */
const Rate: React.FC<{v: string; x: number; y: number; s?: number; bg?: string; fg?: string; size?: number; rot?: number; glow?: number; o?: number}> = ({v, x, y, s = 1, bg = C.gold, fg = C.navy, size = 96, rot = -6, glow = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(s), opacity: Math.min(1, s * 1.6) * o, rotate: `${rot}deg`}}>
    <div style={{fontFamily: AR, fontWeight: 1000, fontSize: size, lineHeight: 1.15, color: fg, background: bg, border: `7px solid ${C.white}`, borderRadius: 999, padding: '0 34px', direction: 'ltr', unicodeBidi: 'isolate',
      boxShadow: `0 18px 34px rgba(0,0,0,0.5)${glow > 0.02 ? `, 0 0 ${60 * glow}px ${bg}` : ''}`, whiteSpace: 'nowrap'}}>{v}</div>
  </div>
);

/** 2.5D cashback card (no brand): navy gradient, gold chip, contactless arcs. x,y = centre. */
const CashCard: React.FC<{x: number; y: number; w?: number; rot?: number; tilt?: number; s?: number; glow?: number; o?: number; children?: React.ReactNode}> = ({x, y, w = 520, rot = -6, tilt = 0, s = 1, glow = 0, o = 1, children}) => {
  const h = w * 0.63;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transform: `perspective(1400px) rotateY(${tilt}deg) rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', left: 14, top: 18, width: w, height: h, borderRadius: w * 0.06, background: '#05080c', opacity: 0.6}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: w * 0.06, background: 'linear-gradient(135deg,#2f4a66 0%,#1b2836 55%,#101820 100%)', border: `5px solid ${C.goldD}`,
        boxShadow: glow > 0.02 ? `0 0 ${70 * glow}px ${C.gold}` : '0 30px 60px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -w * 0.2, top: -h * 0.6, width: w * 0.7, height: h * 2, rotate: '25deg', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)'}} />
        <div style={{position: 'absolute', left: w * 0.1, top: h * 0.32, width: w * 0.16, height: h * 0.26, borderRadius: 10, background: `linear-gradient(135deg, ${C.gold}, ${C.goldD})`}}>
          <div style={{position: 'absolute', left: '30%', top: 0, bottom: 0, width: 3, background: C.goldD}} />
          <div style={{position: 'absolute', top: '45%', left: 0, right: 0, height: 3, background: C.goldD}} />
        </div>
        <svg width={w * 0.12} height={h * 0.26} viewBox="0 0 40 60" style={{position: 'absolute', left: w * 0.3, top: h * 0.32}}>
          {[10, 20, 30].map((r) => <path key={r} d={`M ${r * 0.4} ${30 - r * 0.8} Q ${r} 30 ${r * 0.4} ${30 + r * 0.8}`} stroke={C.white} strokeWidth={4} fill="none" opacity={0.7} />)}
        </svg>
        <div style={{position: 'absolute', left: w * 0.1, right: w * 0.1, top: h * 0.7, display: 'flex', gap: w * 0.04}}>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{flex: 1, height: h * 0.07, borderRadius: 6, background: 'rgba(245,245,245,0.35)'}} />)}
        </div>
      </div>
      {children}
    </div>
  );
};

/** Stack of coins growing upward from (x, bottom). n may be fractional (the top coin drops in). ghost = dashed outline height in coins. */
const COIN_H = 26;
const CoinStack: React.FC<{x: number; bottom: number; n: number; ghost?: number; rx?: number; color?: string; f: number; o?: number}> = ({x, bottom, n, ghost = 0, rx = 78, color = C.gold, f, o = 1}) => {
  const full = Math.floor(n + 1e-6);
  const frac = n - full;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x - rx - 10, top: bottom - 6, width: rx * 2 + 20, height: 30, borderRadius: '50%', background: '#000', opacity: 0.35}} />
      {ghost > 0 && <div style={{position: 'absolute', left: x - rx, top: bottom - ghost * COIN_H - 22, width: rx * 2, height: ghost * COIN_H + 22, borderRadius: `${rx}px / 22px`, border: `5px dashed ${C.gold}`, opacity: 0.55 + 0.15 * Math.sin(f / 6)}} />}
      {Array.from({length: full + (frac > 0.01 ? 1 : 0)}).map((_, i) => {
        const drop = i === full ? (1 - frac) * 160 : 0;
        const op = i === full ? Math.min(1, frac * 2) : 1;
        const y = bottom - (i + 1) * COIN_H - drop;
        return (
          <svg key={i} width={rx * 2 + 4} height={COIN_H + 26} style={{position: 'absolute', left: x - rx, top: y, overflow: 'visible', opacity: op}}>
            <ellipse cx={rx} cy={COIN_H + 4} rx={rx} ry={20} fill={color === C.gold ? C.goldD : '#5d6874'} />
            <rect x={0} y={14} width={rx * 2} height={COIN_H - 10} fill={color === C.gold ? C.goldD : '#5d6874'} />
            <ellipse cx={rx} cy={14} rx={rx} ry={20} fill={color} />
            <ellipse cx={rx} cy={14} rx={rx * 0.62} ry={12} fill="none" stroke={color === C.gold ? C.goldD : '#5d6874'} strokeWidth={4} />
          </svg>
        );
      })}
    </div>
  );
};

/** Block of spending: a 2.5D stack of banknotes. x,y = top-left. hl = highlight 0..1. */
const SpendBlock: React.FC<{x: number; y: number; w?: number; h?: number; s?: number; hl?: number; dim?: number; hlColor?: string}> = ({x, y, w = 330, h = 250, s = 1, hl = 0, dim = 0, hlColor = C.gold}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), transformOrigin: '50% 100%'}}>
    {Array.from({length: 9}).map((_, i) => (
      <div key={i} style={{position: 'absolute', left: 14 + (i % 2) * 6, right: 14 - (i % 2) * 6, top: h - 34 - i * 24, height: 34, borderRadius: 6, background: `linear-gradient(90deg,#4f9a6d,#3d8a5d)`, border: '3px solid #2c6b47', boxShadow: '0 4px 6px rgba(0,0,0,0.35)'}}>
        <div style={{position: 'absolute', left: '44%', top: 4, width: 22, height: 20, borderRadius: '50%', background: C.gold, opacity: 0.8}} />
      </div>
    ))}
    <div style={{position: 'absolute', inset: -14, borderRadius: 24, border: `6px solid ${hlColor}`, opacity: hl, boxShadow: `0 0 ${40 * hl}px ${hlColor}`}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: C.navy, opacity: 0.55 * dim}} />
  </div>
);

/** The cap: a red wall with hazard stripes. x = centre, y0..y1 vertical extent. */
const CapWall: React.FC<{x: number; y0: number; y1: number; s: number; hit?: number}> = ({x, y0, y1, s, hit = 0}) => (
  <div style={{position: 'absolute', left: x - 17, top: y0, width: 34, height: (y1 - y0), scale: `1 ${s}`, transformOrigin: '50% 0', opacity: s > 0.01 ? 1 : 0,
    background: `repeating-linear-gradient(45deg, ${C.red} 0 22px, ${C.redD} 22px 44px)`, borderRadius: 10, border: `4px solid ${C.white}`, boxShadow: `0 0 ${20 + 50 * hit}px ${C.red}`, translate: `${Math.sin(hit * 20) * 6 * hit}px 0px`}} />
);

/** Shopping cart (2.5D). x,y = bottom-centre. items = 0..1 fill. */
const ITEM_COLORS = [C.red, '#5fae7f', C.gold, '#e98b3a', '#8fd3ff', C.white];
const Cart: React.FC<{x: number; y: number; s?: number; items?: number; f: number; o?: number}> = ({x, y, s = 1, items = 1, f, o = 1}) => (
  <div style={{position: 'absolute', left: x - 200, top: y - 330, width: 400, height: 330, scale: String(s), opacity: Math.min(1, s * 1.6) * o, transformOrigin: '50% 100%'}}>
    {Array.from({length: 8}).map((_, i) => {
      const vis = interpolate(items * 8 - i, [0, 1], [0, 1], clamp);
      const col = ITEM_COLORS[i % ITEM_COLORS.length];
      const left = 80 + (i % 4) * 62 + (i > 3 ? 26 : 0);
      const top = (i > 3 ? 40 : 90) - (1 - vis) * 120;
      return i % 3 === 0
        ? <div key={i} style={{position: 'absolute', left, top, width: 56, height: 56, borderRadius: '50%', background: col, opacity: vis, boxShadow: 'inset -8px -8px 0 rgba(0,0,0,0.2)'}} />
        : <div key={i} style={{position: 'absolute', left, top: top - 20, width: 52, height: 78, borderRadius: 8, background: col, opacity: vis, boxShadow: 'inset -8px -8px 0 rgba(0,0,0,0.2)', border: '3px solid rgba(0,0,0,0.25)'}} />;
    })}
    <svg width={400} height={330} viewBox="0 0 400 330" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d="M 10 40 L 60 40 L 100 230 L 340 230 L 380 100 L 70 100" stroke="#cfd6dd" strokeWidth={12} fill="none" strokeLinejoin="round" />
      <path d="M 75 125 L 365 125 M 85 160 L 355 160 M 92 195 L 345 195" stroke="#9aa6b2" strokeWidth={5} />
      {[140, 200, 260, 320].map((xx) => <line key={xx} x1={xx} y1={100} x2={xx - 6} y2={230} stroke="#9aa6b2" strokeWidth={5} />)}
      <path d="M 100 230 L 110 270 L 330 270" stroke="#cfd6dd" strokeWidth={10} fill="none" />
      <circle cx={140} cy={296} r={22} fill={C.navy} stroke="#cfd6dd" strokeWidth={6} />
      <circle cx={300} cy={296} r={22} fill={C.navy} stroke="#cfd6dd" strokeWidth={6} />
      <line x1={140} y1={296} x2={140 + 14 * Math.cos(f / 3)} y2={296 + 14 * Math.sin(f / 3)} stroke="#cfd6dd" strokeWidth={4} />
      <line x1={300} y1={296} x2={300 + 14 * Math.cos(f / 3)} y2={296 + 14 * Math.sin(f / 3)} stroke="#cfd6dd" strokeWidth={4} />
    </svg>
  </div>
);

/** Month page (calendar leaf) with dots; no digits. */
const Month: React.FC<{x: number; y: number; s: number; on?: number}> = ({x, y, s, on = 1}) => (
  <div style={{position: 'absolute', left: x - 80, top: y, width: 160, height: 170, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${(1 - Math.min(1, s)) * -30}deg`, transformOrigin: '50% 0'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: '#f3efe6', boxShadow: '0 14px 26px rgba(0,0,0,0.45)', overflow: 'hidden'}}>
      <div style={{height: 42, background: C.red}} />
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, padding: 14}}>
        {Array.from({length: 15}).map((_, i) => <div key={i} style={{height: 16, borderRadius: 4, background: i < Math.round(on * 15) ? C.goldD : '#cfc8b8'}} />)}
      </div>
    </div>
    {[40, 120].map((xx) => <div key={xx} style={{position: 'absolute', left: xx - 6, top: -12, width: 12, height: 30, borderRadius: 6, background: '#55606b'}} />)}
  </div>
);

/** Thought bubble. */
const Bubble: React.FC<{x: number; y: number; w: number; h: number; s: number; children?: React.ReactNode; tailX?: number}> = ({x, y, w, h, s, children, tailX = 0.2}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), transformOrigin: `${tailX * 100}% 110%`}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: h / 2, background: 'rgba(245,245,245,0.95)', boxShadow: '0 20px 40px rgba(0,0,0,0.45)'}} />
    <div style={{position: 'absolute', left: w * tailX, top: h + 8, width: 34, height: 34, borderRadius: '50%', background: 'rgba(245,245,245,0.95)'}} />
    <div style={{position: 'absolute', left: w * tailX - 26, top: h + 50, width: 20, height: 20, borderRadius: '50%', background: 'rgba(245,245,245,0.95)'}} />
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
  </div>
);

/** Terms sheet with fine-print lines. blur blurs the lines; hide covers them. */
const Terms: React.FC<{x: number; y: number; w: number; h: number; s: number; title: string; blur?: number; hide?: number; children?: React.ReactNode; lines?: number}> = ({x, y, w, h, s, title, blur = 0, hide = 0, children, lines = 9}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), transformOrigin: '50% 0'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: '#f3efe6', boxShadow: '0 26px 50px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 52, color: C.navy}}>{title}</div>
    <div style={{position: 'absolute', left: 50, right: 50, top: 110, filter: blur > 0.02 ? `blur(${7 * blur}px)` : undefined}}>
      {Array.from({length: lines}).map((_, i) => <div key={i} style={{height: 13, marginBottom: 17, marginLeft: (i * 37) % 90, borderRadius: 6, background: '#9a9384'}} />)}
    </div>
    <div style={{position: 'absolute', left: 30, right: 30, top: 100, bottom: 30, borderRadius: 14, background: 'linear-gradient(#26384a,#1b2836)', opacity: hide, scale: `1 ${0.2 + 0.8 * hide}`, transformOrigin: '50% 0'}} />
    {children}
  </div>
);

/* ---------------- scenes ---------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t5 = wf('hook', 'بخمسة');
  const tWhy = wf('hook', 'فلماذا');
  const tTook = wf('hook', 'أخذ');
  const t60 = wf('hook', 'ستين');
  const tag = pop(f, -8, 9);
  const rate = pop(f, -6, 8) * (1 + 0.25 * bump(f, t5 + 2, 6));
  const ghost = pop(f, -4, 10) * (1 + 0.12 * bump(f, tWhy + 4, 6));
  const n = lerp(f, [0, t60], [1.2, 6], inOut);
  const chip60 = pop(f, t60 - 2, 8);
  const shake = bump(f, t60 + 2, 5) * Math.sin(f * 2.6) * 7;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 620]} tint="#22324a" />
      <Cam d={d} from={1.08} to={1.0} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <CashCard x={560} y={520} w={540} rot={-6 + Math.sin(f / 14) * 2} tilt={Math.sin(f / 20) * 10} s={pop(f, -10, 10)} glow={0.3 + 0.5 * rate} />
          <Rate v="5%" x={760} y={400} s={rate} size={100} glow={0.4 + 0.6 * bump(f, t5 + 2, 8)} />
          <Tag v="2000" w={300} rot={lerp(f, [0, 18], [-14, -5], ease) + Math.sin(f / 9) * 2} style={{left: 70, top: 270, scale: String(tag)}} />
          {/* coins pour out of the card into the stack Sami actually got */}
          {[0, 1, 2, 3].map((i) => {
            const p = ((f + i * 7) % 28) / 28;
            const live = f < t60 + 4;
            return <Coin key={i} x={lerp(p, [0, 1], [500, 380])} y={lerp(p, [0, 1], [640, 1000]) - Math.sin(p * Math.PI) * 60} r={24} o={live && p > 0.05 && p < 0.92 ? 1 : 0} />;
          })}
          <CoinStack x={380} bottom={1240} n={n} f={f} />
          <CoinStack x={760} bottom={1240} n={0} ghost={10 * ghost} f={f} o={ghost > 0.01 ? 1 : 0} />
          <Chip x={760} y={890} s={ghost} v="100" bg={C.navy3} rot={-4} size={70} o={0.85} />
          <Label text="انتظر" x={600} w={320} y={790} size={44} color={C.gold} s={ghost} />
          <Chip x={380} y={985} s={chip60} v="60" rot={6} size={84} />
          <Label text="أخذ" x={220} w={320} y={845} size={44} color={C.red} s={pop(f, tTook - 2, 9)} />
        </div>
      </Cam>
      <AbsoluteFill style={{background: C.red, opacity: bump(f, t60 + 2, 6) * 0.14}} />
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCard = wf('situation', 'بطاقة');
  const tBack = wf('situation', 'ترجع');
  const t5 = wf('situation', 'خمسة');
  const tGroc = wf('situation', 'البقالة');
  const tIn = wf('situation', 'وفي');
  const tThree = wf('situation', 'ثلاثة');
  const tMonths = wf('situation', 'أشهر');
  const tPaid = wf('situation', 'دفع');
  const t2000 = wf('situation', 'ألفين');
  const tUsual = wf('situation', 'كعادته');
  const tWait = wf('situation', 'وانتظر');
  const t100 = wf('situation', 'مئة');
  const walk = lerp(f, [0, tCard], [0, 1], inOut);
  const card = pop(f, tCard - 3, 10);
  const back = (i: number) => lerp(f, [tBack + i * 3, tBack + 16 + i * 3], [0, 1], inOut);
  const rate = pop(f, t5 - 2, 8);
  const cart = lerp(f, [tGroc - 10, tGroc + 6], [0, 1], inOut);
  const phase = lerp(f, [tIn - 6, tIn + 8], [0, 1], inOut);       // phase B: three months of spending
  const m = [pop(f, tIn - 1, 9), pop(f, tThree, 9), pop(f, tMonths, 9)];
  const meter = roll(f, tPaid - 2, 0, 2000, Math.max(8, t2000 + 6 - tPaid));
  const items = lerp(f, [tGroc, tGroc + 12], [0, 0.6], inOut) + lerp(f, [tUsual - 4, tUsual + 12], [0, 0.4], inOut);
  const bubble = pop(f, tWait - 3, 10);
  const hope = lerp(f, [tWait, t100 + 4], [0, 10], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 660]} tint="#22324a" />
      <Cam d={d} from={1.0} to={1.03}>
        <Sami f={f} x={lerp(walk, [0, 1], [1180, 270])} y={lerp(phase, [0, 1], [700, 820])} s={0.6} walk={walk < 0.98} flip={walk < 0.98} arm={0.5 * card} surprise={0.25 * bubble} nod={rate * 0.3} />
        {/* phase A: the card that promises 5% back, used on groceries */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - phase, translate: `${-120 * phase}px ${-60 * phase}px`, scale: String(1 - 0.1 * phase)}}>
          <CashCard x={640} y={560} w={420} rot={-8 + Math.sin(f / 12) * 2} tilt={lerp(card, [0, 1], [70, 0])} s={card} glow={0.4 * rate} />
          <Rate v="5%" x={800} y={450} s={rate} size={84} glow={0.5} />
          <Label text="ترجع لك" x={560} w={400} y={240} size={48} color={C.gold} s={pop(f, tBack - 2, 9)} />
          {[0, 1, 2].map((i) => {
            const p = back(i);
            return <Coin key={i} x={lerp(p, [0, 1], [640, 330])} y={lerp(p, [0, 1], [640, 760]) - Math.sin(p * Math.PI) * 140} r={24} o={p > 0.02 && p < 0.97 ? 1 : 0} />;
          })}
          <Cart x={lerp(cart, [0, 1], [1300, 760])} y={1220} s={0.95} items={items} f={f} />
          <Label text="البقالة" x={560} w={400} y={1240} size={46} color={C.white} s={pop(f, tGroc, 9)} />
        </div>
        {/* phase B: three months, 2000 spent as usual, he expects 100 back */}
        <div style={{position: 'absolute', inset: 0, opacity: phase}}>
          {m.map((s, i) => <Month key={i} x={820 - i * 190} y={270} s={s} on={lerp(f, [tMonths, tPaid], [0.3, 1], inOut)} />)}
          <Label text="ثلاثة أشهر" x={300} w={720} y={460} size={50} color={C.white} s={m[2]} />
          <Cart x={800} y={1230} s={0.8} items={items} f={f} />
          <div style={{position: 'absolute', left: 600, top: 560, width: 400, height: 260, borderRadius: 22, background: '#f3efe6', boxShadow: '0 24px 50px rgba(0,0,0,0.5)', scale: String(pop(f, tPaid - 4, 10)), opacity: Math.min(1, pop(f, tPaid - 4, 10) * 1.6)}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.navy}}>دفع بالبطاقة</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.navy, direction: 'ltr'}}>{meter}</div>
          </div>
          <Bubble x={60} y={400} w={360} h={250} s={bubble} tailX={0.55}>
            <CoinStack x={180} bottom={215} n={0} ghost={hope > 0.1 ? 4.5 : 0} rx={60} f={f} />
            <CoinStack x={180} bottom={215} n={Math.min(4.5, hope * 0.45)} rx={60} f={f} />
          </Bubble>
          <Chip x={250} y={400} s={pop(f, t100 - 3, 8)} v="100" bg={C.gold} rot={-6} size={70} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const BX1 = 600, BX2 = 150, BY = 600, BW = 330, BH = 250; // spend blocks: first 1000 on the right, second on the left
const WALLX = 540;

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBut = wf('reveal', 'لكن');
  const tGame = wf('reveal', 'اللعبة');
  const t5 = wf('reveal', 'للخمسة');
  const tCap = wf('reveal', 'سقف');
  const tFirst = wf('reveal', 'أول');
  const tGave1 = wf('reveal', 'أعطاه');
  const t50 = wf('reveal', 'خمسين');
  const tAfter = wf('reveal', 'وبعد');
  const tCap2 = wf('reveal', 'السقف');
  const tBecame = wf('reveal', 'صار');
  const tOne = wf('reveal', 'واحدا');
  const tSecond = wf('reveal', 'والألف');
  const tGave2 = wf('reveal', 'أعطاه', 1);
  const t10 = wf('reveal', 'عشرة');
  const tOnly = wf('reveal', 'فقط');
  const flash = bump(f, tBut, 7);
  const blocks = pop(f, 2, 10);
  const rate = pop(f, t5 - 3, 9);
  const wall = lerp(f, [tCap - 6, tCap + 4], [0, 1], ease);
  const hl1 = lerp(f, [tFirst - 4, tFirst + 4], [0, 1]) * (1 - lerp(f, [tAfter - 2, tAfter + 6], [0, 1]));
  const pour1 = lerp(f, [tGave1 - 4, t50 + 4], [0, 5], inOut);
  const slide = lerp(f, [tAfter, tCap2 + 6], [0, 1], inOut);           // badge pushes toward the cap
  const hit = bump(f, tCap2 + 6, 8);
  const toOne = lerp(f, [tBecame, tOne + 4], [0, 1], inOut);          // 5% → 1% past the wall
  const hl2 = lerp(f, [tSecond - 4, tSecond + 4], [0, 1]);
  const pour2 = lerp(f, [tGave2 - 2, t10 + 4], [0, 1], inOut);
  const total = pop(f, tOnly - 3, 9);
  const rateX = slide < 1 ? lerp(slide, [0, 0.85, 1], [BX1 + BW / 2, WALLX + 90, WALLX + 70]) : lerp(toOne, [0, 1], [WALLX + 70, BX2 + BW / 2]);
  const shake = hit * Math.sin(f * 2.6) * 8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1270} spot={[540, 700]} tint="#2b2a1a" />
      <AbsoluteFill style={{background: C.red, opacity: flash * 0.2}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{opacity: 1 - total}}><Head text="هذه هي اللعبة" f={f} at={Math.max(1, tGame - 6)} y={252} size={76} color={C.gold} /></div>
          {/* total: 60, not the 100 he expected */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, height: 130, scale: String(total), opacity: Math.min(1, total * 1.6)}}>
            <Chip x={660} y={60} s={1} v="60" size={96} rot={-3} />
            <Chip x={400} y={60} s={1} v="100" size={70} bg={C.navy3} rot={4} o={0.8} />
            <div style={{position: 'absolute', left: 300, top: 56, width: 200, height: 10, background: C.red, rotate: '-12deg', borderRadius: 5}} />
          </div>
          <SpendBlock x={BX1} y={BY} w={BW} h={BH} s={blocks} hl={hl1} />
          <SpendBlock x={BX2} y={BY} w={BW} h={BH} s={blocks} hl={hl2} hlColor={GREY} dim={toOne * (1 - hl2) * 0.6} />
          <Chip x={BX1 + BW / 2} y={BY - 40} s={blocks} v="1000" bg={C.navy3} rot={0} size={54} />
          <Chip x={BX2 + BW / 2} y={BY - 40} s={blocks} v="1000" bg={C.navy3} rot={0} size={54} />
          <Label text="أول ألف" x={BX1 - 35} w={BW + 70} y={BY + BH + 24} size={46} color={C.gold} s={pop(f, tFirst - 2, 9)} />
          <Label text="الألف الثاني" x={BX2 - 35} w={BW + 70} y={BY + BH + 24} size={46} color="#cfd6dd" s={pop(f, tSecond - 2, 9)} />
          {/* the cap */}
          <CapWall x={WALLX} y0={470} y1={1240} s={wall} hit={hit} />
          <Label text="السقف" x={WALLX - 160} w={320} y={400} size={50} color={C.red} s={pop(f, tCap - 2, 9)} />
          {/* rate badge rides along the spending, hits the cap, drops to 1% */}
          <Rate v={toOne > 0.5 ? '1%' : '5%'} x={rateX} y={BY + 80} s={rate * (1 + 0.2 * bump(f, tOne, 6))} size={toOne > 0.5 ? 78 : 92} bg={toOne > 0.5 ? GREY : C.gold} fg={toOne > 0.5 ? C.white : C.navy} glow={toOne > 0.5 ? 0 : 0.5} rot={-6 + hit * 20} />
          {/* rewards */}
          <CoinStack x={BX1 + BW / 2} bottom={1235} n={pour1} f={f} />
          <Chip x={BX1 + BW / 2 + 140} y={1080} s={pop(f, t50 - 2, 8)} v="+50" bg={C.green} rot={-6} size={62} />
          <CoinStack x={BX2 + BW / 2} bottom={1235} n={pour2} f={f} color="#cfd6dd" />
          <Chip x={BX2 + BW / 2 - 130} y={1150} s={pop(f, t10 - 2, 8)} v="+10" bg={GREY} rot={6} size={62} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTerms = wf('evidence', 'شروط');
  const tCards = wf('evidence', 'بطاقات');
  const tReal = wf('evidence', 'حقيقية');
  const t5 = wf('evidence', 'خمسة');
  const tLimit = wf('evidence', 'حد');
  const tOne = wf('evidence', 'واحد');
  const tWarn = wf('evidence', 'وتحذر');
  const tAgency = wf('evidence', 'هيئة');
  const tVague = wf('evidence', 'غامضة');
  const tHidden = wf('evidence', 'مخفية');
  const tDeny = wf('evidence', 'تحرم');
  const tPeople = wf('evidence', 'الناس');
  const tRewards = wf('evidence', 'مكافآتهم');
  const doc = pop(f, -4, 10);
  const cards = [0, 1, 2].map((i) => pop(f, tCards - 4 + i * 4, 9));
  const p2 = lerp(f, [tWarn - 6, tWarn + 8], [0, 1], inOut);
  const lens = lerp(f, [t5 - 8, tOne + 6], [0, 1], inOut);
  const blur = lerp(f, [tVague - 4, tVague + 10], [0, 1], inOut);
  const hide = lerp(f, [tHidden - 4, tHidden + 10], [0, 1], inOut);
  const coins = (i: number) => lerp(f, [tDeny + i * 4, tDeny + 18 + i * 4], [0, 1]);
  const sad = lerp(f, [tPeople, tRewards], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint="#1f2c22" />
      <Cam d={d} from={1.02} to={1.05}>
        {/* part 1: real card terms — 5% up to a limit, then 1% */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2, translate: `${-300 * p2}px 0px`}}>
          {cards.map((s, i) => <CashCard key={i} x={300 + i * 240} y={340} w={260} rot={-14 + i * 14} s={s * 0.95} tilt={0} o={0.95} />)}
          <Terms x={110} y={470} w={860} h={560} s={doc} title="شروط البطاقة" lines={10}>
            <div style={{position: 'absolute', left: 40, right: 40, top: 270, height: 150, borderRadius: 18, background: 'rgba(245,200,66,0.18)', border: `4px solid ${C.goldD}`, opacity: pop(f, t5 - 4, 10)}} />
            <Rate v="5%" x={700} y={345} s={pop(f, t5 - 2, 8)} size={70} rot={-3} />
            <div style={{position: 'absolute', left: 455, top: 300, width: 34, height: 90, borderRadius: 8, background: `repeating-linear-gradient(45deg, ${C.red} 0 14px, ${C.redD} 14px 28px)`, border: `3px solid ${C.white}`, scale: `1 ${pop(f, tLimit - 2, 8)}`, transformOrigin: '50% 100%'}} />
            <div style={{position: 'absolute', left: 345, top: 312, fontSize: 60, color: C.navy, fontWeight: 1000, opacity: pop(f, tLimit, 8), direction: 'ltr'}}>{'←'}</div>
            <div style={{position: 'absolute', left: 545, top: 312, fontSize: 60, color: C.navy, fontWeight: 1000, opacity: pop(f, t5 + 6, 8), direction: 'ltr'}}>{'←'}</div>
            <Rate v="1%" x={200} y={345} s={pop(f, tOne - 2, 8)} size={70} bg={GREY} fg={C.white} rot={3} />
            <Label text="حتى حدّ معيّن" x={262} w={420} y={432} size={40} color={C.red} s={pop(f, tLimit, 9)} />
          </Terms>
          <Lens x={lerp(lens, [0, 1], [780, 260])} y={820 - Math.sin(lens * Math.PI) * 40} r={95} o={lens > 0.01 && lens < 0.99 ? 0.9 : 0} />
          <Source text="Card terms, e.g. Chase Freedom Flex · U.S. Bank Cash+" f={f} at={tReal} y={1200} />
        </div>
        {/* part 2: CFPB — vague or hidden conditions keep people from rewards */}
        <div style={{position: 'absolute', inset: 0, opacity: p2, translate: `${300 * (1 - p2)}px 0px`}}>
          <div style={{position: 'absolute', left: 70, right: 70, top: 262, scale: String(pop(f, tAgency - 2, 10))}}>
            <div style={{background: '#f3efe6', borderRadius: 16, padding: '10px 20px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', direction: 'rtl', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 42, color: C.navy, lineHeight: 1.3}}>هيئة حماية المستهلك المالي الأمريكية</div>
          </div>
          <Terms x={330} y={440} w={620} h={520} s={pop(f, tWarn + 4, 10)} title="الشروط" blur={blur} hide={hide} lines={11} />
          <Label text="غامضة" x={560} w={300} y={600} size={60} color={C.red} s={pop(f, tVague, 9) * (1 - hide)} />
          <Label text="مخفية" x={500} w={420} y={700} size={64} color={C.gold} s={pop(f, tHidden, 9)} />
          {/* rewards fly toward Sami but bounce off the hidden terms */}
          {[0, 1, 2].map((i) => {
            const p = coins(i);
            const x = p < 0.6 ? lerp(p, [0, 0.6], [640, 330]) : lerp(p, [0.6, 1], [330, 520]);
            const y = p < 0.6 ? lerp(p, [0, 0.6], [900, 1000]) - Math.sin((p / 0.6) * Math.PI) * 120 : lerp(p, [0.6, 1], [1000, 1300]);
            return <Coin key={i} x={x} y={y} r={26} o={p > 0.02 && p < 0.97 ? 1 : 0} />;
          })}
          <div style={{position: 'absolute', left: 290, top: 900, width: 12, height: 260, borderRadius: 6, background: 'rgba(143,211,255,0.6)', boxShadow: '0 0 20px #8fd3ff', opacity: pop(f, tDeny - 2, 9)}} />
          <Sami f={f} x={160} y={880} s={0.5} tired={sad * 0.6} surprise={bump(f, tDeny + 10, 10)} />
          <Source text="CFPB · Credit Card Rewards issue spotlight · May 2024" f={f} at={tAgency} y={1220} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Fair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNot = wf('fair', 'ليس');
  const tDecept = wf('fair', 'خداعا');
  const tBut = wf('fair', 'لكنه');
  const tChange = wf('fair', 'يغير');
  const tCalc = wf('fair', 'الحساب');
  const wall = pop(f, -4, 10);
  const ok = pop(f, tDecept - 2, 8);
  const calc = lerp(f, [tChange - 4, tCalc + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1270} spot={[540, 640]} tint="#22324a" />
      <Cam d={d} from={1.0} to={1.05}>
        <Label text="مكتوب في الشروط" y={262} size={64} color={C.white} s={pop(f, tNot - 4, 9)} />
        <Label text="ليس خداعًا" y={360} size={74} color={C.green} s={ok} />
        <Terms x={160} y={500} w={420} h={380} s={wall} title="الشروط" lines={7}>
          <div style={{position: 'absolute', left: 190, top: 230, width: 34, height: 100, borderRadius: 8, background: `repeating-linear-gradient(45deg, ${C.red} 0 14px, ${C.redD} 14px 28px)`, border: `3px solid ${C.white}`}} />
        </Terms>
        <Check x={480} y={500} s={ok} size={100} />
        {/* the sum changes: 100 → 60 */}
        <div style={{position: 'absolute', left: 640, top: 560, width: 320, height: 300, borderRadius: 26, background: '#26384a', border: `5px solid ${C.navy}`, boxShadow: '0 24px 50px rgba(0,0,0,0.5)', scale: String(pop(f, tBut - 4, 10)), opacity: Math.min(1, pop(f, tBut - 4, 10) * 1.6)}}>
          <div style={{position: 'absolute', left: 24, right: 24, top: 24, height: 130, borderRadius: 14, background: '#0c1a12', border: `4px solid ${calc > 0.5 ? C.red : '#55606b'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 96, color: calc > 0.5 ? C.red : '#7dffa8', direction: 'ltr'}}>{calc > 0.5 ? '60' : '100'}</div>
          {Array.from({length: 6}).map((_, i) => <div key={i} style={{position: 'absolute', left: 30 + (i % 3) * 92, top: 176 + Math.floor(i / 3) * 56, width: 76, height: 42, borderRadius: 10, background: i === 5 ? C.gold : '#5a6d80'}} />)}
        </div>
        <Label text="لكنه يغيّر الحساب" y={940} size={58} color={C.gold} s={pop(f, tChange - 2, 9)} />
        <Sami f={f} x={170} y={1000} s={0.32} nod={ok * 0.3} surprise={bump(f, tCalc + 4, 10) * 0.5} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAsk = wf('payoff', 'فاسأل');
  const tAt = wf('payoff', 'عند');
  const tLimit = wf('payoff', 'حد');
  const tStops = wf('payoff', 'يتوقف');
  const tNo = wf('payoff', 'ولا');
  const tSpend = wf('payoff', 'تنفق');
  const tMore = wf('payoff', 'أكثر');
  const tChase = wf('payoff', 'لتطارد');
  const tReward = wf('payoff', 'المكافأة');
  const q = pop(f, tAt - 3, 9);
  const meter = lerp(f, [tLimit - 4, tStops + 6], [0, 1], inOut);
  const p2 = lerp(f, [tNo - 6, tNo + 6], [0, 1], inOut);
  const extra = lerp(f, [tSpend - 2, tMore + 8], [0, 1], inOut);
  const stop = pop(f, tMore - 2, 8);
  const bounce = lerp(f, [tMore + 2, tMore + 20], [0, 1], inOut);
  const dangle = Math.sin(f / 6) * 14;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1270} spot={[540, 640]} tint="#22324a" />
      <Cam d={d} from={1.0} to={1.04}>
        <Head text="قبل أن تختار" f={f} at={Math.max(1, tAsk - 4)} y={262} size={72} color={C.gold} />
        {/* question 1: where does the rate stop? */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2}}>
          <div style={{position: 'absolute', left: 80, top: 390, width: 920, height: 150, borderRadius: 26, background: '#f3efe6', scale: String(q), opacity: Math.min(1, q * 1.6), boxShadow: '0 24px 50px rgba(0,0,0,0.5)'}}>
            <Label text="عند أي حدّ يتوقف المعدّل؟" x={20} w={880} y={36} size={56} color={C.navy} s={1} />
          </div>
          <CashCard x={540} y={760} w={420} rot={-4} s={pop(f, tAsk - 2, 10)} />
          {/* spending bar: the 5% badge slides until a "?" marker */}
          <div style={{position: 'absolute', left: 140, top: 1000, width: 800, height: 40, borderRadius: 20, background: '#26384a', border: `3px solid ${C.navy}`}}>
            <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${meter * 52}%`, borderRadius: 20, background: C.gold}} />
          </div>
          <Rate v="5%" x={940 - meter * 290} y={960} s={pop(f, tLimit - 4, 8)} size={58} />
          <div style={{position: 'absolute', left: 500, top: 950, width: 30, height: 140, borderRadius: 8, background: `repeating-linear-gradient(45deg, ${C.red} 0 14px, ${C.redD} 14px 28px)`, border: `3px solid ${C.white}`, opacity: pop(f, tStops - 2, 8)}} />
          <Check x={460} y={1110} s={pop(f, tStops, 8)} size={100} color={C.red} mark="؟" />
          <Lens x={lerp(meter, [0, 1], [820, 520])} y={1020} r={80} o={meter > 0.02 ? 0.85 : 0} />
        </div>
        {/* question 2: don't spend more to chase the reward */}
        <div style={{position: 'absolute', inset: 0, opacity: p2}}>
          <Cart x={lerp(bounce, [0, 1], [600, 640])} y={1180} s={1.05} items={0.5 + 0.5 * extra} f={f} />
          {[0, 1, 2].map((i) => {
            const p = lerp(f, [tSpend + i * 4, tSpend + 14 + i * 4], [0, 1], inOut);
            const out = bounce;
            const x = lerp(p, [0, 1], [1100, 620 + i * 40]) + out * (180 + i * 60);
            const y = lerp(p, [0, 1], [560, 880]) - Math.sin(p * Math.PI) * 120 - out * 200 + out * out * 420;
            return <div key={i} style={{position: 'absolute', left: x, top: y, width: 60, height: 80, borderRadius: 8, background: ITEM_COLORS[(i + 2) % 6], opacity: p > 0.02 && out < 0.95 ? 1 : 0, rotate: `${out * 120}deg`, boxShadow: 'inset -8px -8px 0 rgba(0,0,0,0.2)'}} />;
          })}
          {/* reward dangling on a stick in front of the cart */}
          <div style={{position: 'absolute', left: 140, top: 560, width: 380, height: 8, background: '#9aa6b2', rotate: '-12deg', transformOrigin: '100% 50%', opacity: pop(f, tChase - 6, 9)}} />
          <div style={{position: 'absolute', left: 150, top: 560 - 40, width: 3, height: 180 + dangle, background: C.white, opacity: pop(f, tChase - 6, 9)}} />
          <div style={{opacity: pop(f, tChase - 6, 9)}}><Coin x={152} y={740 + dangle} r={44} /></div>
          <Stamp text="لا تُنفق أكثر" s={stop} x={300} y={420} rot={-8} size={70} />
          <Check x={100} y={680 + dangle} s={pop(f, tReward, 8)} size={120} color={C.red} mark="✕" />
        </div>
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
      <Bg f={f} floor={1260} spot={[540, 640]} tint="#22324a" />
      <Cam d={d} from={1.06} to={1.0}>
        <CashCard x={540} y={640} w={460} rot={-6 + Math.sin(f / 12) * 2} s={pop(f, 2, 10)} glow={0.4} />
        <Rate v="5%" x={720} y={520} s={pop(f, 6, 9)} size={74} />
        <CapWall x={540} y0={860} y1={1180} s={lerp(f, [8, 20], [0, 1], ease)} />
        <CoinStack x={760} bottom={1220} n={lerp(f, [4, 20], [0, 5], inOut)} f={f} />
        <CoinStack x={320} bottom={1220} n={lerp(f, [10, 24], [0, 1], inOut)} f={f} color="#cfd6dd" />
        <Sami f={f} x={170} y={830} s={0.36} arm={0.4} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, reveal: Reveal, evidence: Evidence, fair: Fair, payoff: Payoff, outro: Outro};

export const Ep18Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['ستين', 'مئة', 'اللعبة', 'سقف', 'خمسين', 'السقف', 'عشرة', 'فقط', 'غامضة', 'مخفية', 'خداعا', 'الحساب', 'حد', 'أكثر']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
