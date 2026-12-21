import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep22_scenes.json';

// الفخ المالي — EP22 «علامتانِ لم يضعْهما سامي… أخذتا منه أربعين.» (pre-ticked paid add-ons at checkout).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Check, Coin, Lens, Label, Chip, Bill) from the pilot/EP21; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep22Frames = Math.ceil(timing.duration * FPS);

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
/** Wallet (brown leather) with bills peeking; out = 0..1 bills sliding out. */
const Wallet: React.FC<{x: number; y: number; w?: number; s?: number; out?: number; rot?: number; f?: number; glow?: number}> = ({x, y, w = 260, s = 1, out = 0, rot = 0, f = 0, glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.36, width: w, height: w * 0.72, scale: String(s), rotate: `${rot}deg`}}>
    {[0, 1, 2].map((i) => (
      <Bill key={i} x={w / 2 + (i - 1) * 30 + Math.sin(f / 6 + i) * 8 * out} y={w * 0.08 - out * (60 + i * 40)} w={w * 0.7} rot={(i - 1) * 14 + Math.sin(f / 5 + i * 2) * 10 * out} o={Math.min(1, out * 3) * (1 - Math.max(0, out - 0.8) * 4)} />
    ))}
    <div style={{position: 'absolute', left: 10, top: 12, right: -10, bottom: -12, borderRadius: 28, background: '#05080c', opacity: 0.45}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: 'linear-gradient(160deg,#8a5a34,#5a361c)', border: '5px solid #3d2410', boxShadow: glow > 0.02 ? `0 0 ${70 * glow}px ${C.red}` : undefined}} />
    <div style={{position: 'absolute', left: w * 0.55, right: -8, top: w * 0.2, height: w * 0.3, borderRadius: '20px 0 0 20px', background: '#6e4426', border: '4px solid #3d2410'}}>
      <div style={{position: 'absolute', left: 16, top: '50%', width: 22, height: 22, marginTop: -11, borderRadius: 11, background: C.gold}} />
    </div>
    <div style={{position: 'absolute', left: 14, right: 14, top: 14, bottom: 14, borderRadius: 20, border: '3px dashed rgba(255,220,180,0.35)'}} />
  </div>
);
/** A comparison card: header label (Arabic word, no digits) + slot for content. */
const Card: React.FC<{x: number; y: number; w?: number; h?: number; title?: string; s?: number; glow?: number; dim?: number; children?: React.ReactNode; rot?: number; color?: string}> = ({x, y, w = 440, h = 560, title, s = 1, glow = 0, dim = 0, children, rot = 0, color = KEY}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6) * (1 - dim * 0.55), rotate: `${rot}deg`}}>
    <div style={{position: 'absolute', left: 12, top: 16, width: w, height: h, borderRadius: 40, background: '#05080c', opacity: 0.5}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: `linear-gradient(170deg, ${color}ee, #141a2a)`, border: `5px solid ${glow > 0.05 ? C.gold : 'rgba(245,200,66,0.35)'}`, boxShadow: glow > 0.02 ? `0 0 ${80 * glow}px ${C.gold}99` : '0 30px 60px rgba(0,0,0,0.45)', overflow: 'hidden'}}>
      {title && <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.gold}}>{title}</div>}
      {children}
    </div>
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
const KEY = '#6b3418';
const KEY2 = '#c06a2c';
const POSE = 'A';

/** Checkbox with a drawn tick. tick 0..1 = how much of the tick is drawn; mine = ticked by Sami himself (green). */
const Box: React.FC<{x: number; y: number; size?: number; tick: number; glow?: number; mine?: boolean; s?: number; o?: number}> = ({x, y, size = 100, tick, glow = 0, mine = false, s = 1, o = 1}) => {
  const col = mine ? C.green : C.red;
  const L = 150;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, height: size, scale: String(s), opacity: o}}>
      <div style={{position: 'absolute', left: 6, top: 8, width: size, height: size, borderRadius: size * 0.2, background: '#05080c', opacity: 0.45}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: size * 0.2, background: tick > 0.02 ? col : C.white, border: `${size * 0.07}px solid ${tick > 0.02 ? C.white : '#9aa7b4'}`,
        boxShadow: glow > 0.02 ? `0 0 ${60 * glow}px ${col}, 0 0 ${20 * glow}px ${C.white}` : undefined}} />
      <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d="M 22 52 L 42 72 L 80 28" stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * Math.max(0, Math.min(1, tick))} ${L}`} />
      </svg>
    </div>
  );
};

/** LTR number span (digits never inside an Arabic run). */
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);

/** Small plane glyph. */
const Plane: React.FC<{x: number; y: number; size?: number; color?: string; rot?: number}> = ({x, y, size = 70, color = C.gold, rot = -30}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x, top: y, rotate: `${rot}deg`, overflow: 'visible'}}>
    <path d="M 0 -46 Q 7 -46 7 -30 L 7 -8 L 44 14 L 44 24 L 7 12 L 7 32 L 18 42 L 18 48 L 0 42 L -18 48 L -18 42 L -7 32 L -7 12 L -44 24 L -44 14 L -7 -8 L -7 -30 Q -7 -46 0 -46 Z" fill={color} />
  </svg>
);

/** Shield glyph (cancellation insurance). */
const Shield: React.FC<{x: number; y: number; size?: number}> = ({x, y, size = 64}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <path d="M 0 -44 L 38 -30 L 38 2 Q 38 32 0 46 Q -38 32 -38 2 L -38 -30 Z" fill={C.gold} stroke={C.goldD} strokeWidth={5} />
    <path d="M -16 0 L -4 12 L 18 -12" stroke={C.navy} strokeWidth={9} fill="none" strokeLinecap="round" />
  </svg>
);

/** Seat glyph (priority boarding). */
const Seat: React.FC<{x: number; y: number; size?: number}> = ({x, y, size = 64}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
    <rect x={-22} y={-44} width={34} height={60} rx={10} fill={C.gold} />
    <rect x={-30} y={10} width={56} height={22} rx={8} fill={C.gold} />
    <rect x={-26} y={30} width={8} height={18} fill={C.goldD} /><rect x={14} y={30} width={8} height={18} fill={C.goldD} />
  </svg>
);

/** Pointing finger (cursor hand) — tip at (x, y). press 0..1 squashes. */
const Finger: React.FC<{x: number; y: number; s?: number; press?: number; o?: number; color?: string}> = ({x, y, s = 1, press = 0, o = 1, color = C.skin}) => (
  <svg width={160} height={220} viewBox="0 0 160 220" style={{position: 'absolute', left: x - 52 * s, top: y - 6 * s, width: 160 * s, height: 220 * s, opacity: o, overflow: 'visible', scale: `1 ${1 - 0.12 * press}`, transformOrigin: '30% 0%'}}>
    <path d="M 40 120 L 40 30 Q 40 6 56 6 Q 72 6 72 30 L 72 90 Q 76 76 92 78 Q 106 80 106 96 Q 112 86 124 90 Q 136 94 134 110 Q 142 104 150 112 Q 156 120 154 140 L 148 178 Q 140 212 100 214 L 70 214 Q 40 212 28 186 L 6 140 Q 0 122 16 116 Q 30 112 40 130 Z" fill={color} stroke="#a7795a" strokeWidth={5} strokeLinejoin="round" />
    <path d="M 46 22 Q 56 14 66 22" stroke="#fff" strokeWidth={4} fill="none" opacity={0.6} />
  </svg>
);

/** One checkout row. RTL: icon + Arabic label on the right, LTR amount on the left. */
const Row: React.FC<{y: number; w: number; label: string; amt: string; icon?: React.ReactNode; s?: number; hl?: number; amtColor?: string; box?: React.ReactNode; strike?: number; ps?: number}> = ({y, w, label, amt, icon, s = 1, hl = 0, amtColor = C.white, box, strike = 0, ps = 0}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: w, height: 140, opacity: Math.min(1, s * 1.6), translate: `${(1 - Math.min(1, s)) * 120}px 0px`}}>
    <div style={{position: 'absolute', inset: '0 20px', borderRadius: 26, background: hl > 0.02 ? `rgba(245,200,66,${0.22 * hl})` : 'rgba(255,255,255,0.05)', border: `3px solid rgba(245,200,66,${0.15 + 0.6 * hl})`}} />
    {box}
    <div style={{position: 'absolute', right: box ? 170 : 120, top: 0, height: 140, display: 'flex', alignItems: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.white, whiteSpace: 'nowrap'}}>{label}</div>
    {icon}
    <div style={{position: 'absolute', left: 60, top: 0, height: 140, display: 'flex', alignItems: 'center'}}>
      <Num v={amt} size={72} color={amtColor} style={{scale: String(1 + 0.35 * ps)}} />
      {strike > 0.01 && <div style={{position: 'absolute', left: -10, top: 66, height: 10, width: `${Math.min(1, strike) * 140}%`, background: C.white, borderRadius: 5}} />}
    </div>
  </div>
);

type PanelP = {f: number; x?: number; y?: number; s?: number; w?: number; rows?: number[]; t1?: number; t2?: number; mine1?: boolean; g1?: number; g2?: number; hl0?: number; hl1?: number; hl2?: number;
  total: string; totalColor?: string; totalGlow?: number; showTotal?: number; btn?: number; btnPress?: number; children?: React.ReactNode; o?: number; s1?: number; s2?: number; totalS?: number};

/** The checkout page — the same object from situation to payoff so the amounts stay put. */
const Panel: React.FC<PanelP> = ({f, x = 100, y = 270, s = 1, w = 880, rows = [1, 1, 1], t1 = 1, t2 = 1, mine1 = false, g1 = 0, g2 = 0, hl0 = 0, hl1 = 0, hl2 = 0, total, totalColor = C.white, totalGlow = 0, showTotal = 1, btn = 1, btnPress = 0, children, o = 1, s1 = 0, s2 = 0, totalS = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 940, scale: String(s), opacity: o, transformOrigin: '50% 0%'}}>
    <div style={{position: 'absolute', left: 14, top: 18, width: w, height: 940, borderRadius: 48, background: '#05080c', opacity: 0.5}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 48, background: `linear-gradient(170deg, ${KEY}f2, #161c28 70%)`, border: `5px solid rgba(245,200,66,0.45)`, boxShadow: '0 40px 80px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.gold}}>صفحة الدفع</div>
    <Row y={120} w={w} label="رحلة" amt="200" s={rows[0]} hl={hl0} icon={<Plane x={w - 120} y={36} size={70} />} />
    <Row y={280} w={w} label="تأمين إلغاء" amt="+25" s={rows[1]} hl={hl1} amtColor={t1 > 0.5 ? (mine1 ? '#7fe0a6' : '#ff8a8a') : '#7f8c99'} strike={t1 > 0.5 ? 0 : 1} ps={s1}
      box={<Box x={w - 150} y={20} size={100} tick={t1} glow={g1} mine={mine1} s={1 + 0.15 * s1} />} icon={<div style={{position: 'absolute', left: 250, top: 38}}><Shield x={0} y={0} size={64} /></div>} />
    <Row y={440} w={w} label="أولوية صعود" amt="+15" s={rows[2]} hl={hl2} amtColor={t2 > 0.5 ? '#ff8a8a' : '#7f8c99'} strike={t2 > 0.5 ? 0 : 1} ps={s2}
      box={<Box x={w - 150} y={20} size={100} tick={t2} glow={g2} s={1 + 0.15 * s2} />} icon={<div style={{position: 'absolute', left: 250, top: 38}}><Seat x={0} y={0} size={64} /></div>} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 610, height: 5, borderRadius: 3, background: 'rgba(245,200,66,0.5)'}} />
    <div style={{position: 'absolute', left: 0, top: 630, width: w, height: 150, opacity: showTotal}}>
      <div style={{position: 'absolute', right: 60, top: 0, height: 150, display: 'flex', alignItems: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.gold}}>المجموع</div>
      <div style={{position: 'absolute', left: 50, top: 10, height: 130, minWidth: 330, borderRadius: 30, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: totalGlow > 0.02 ? `0 0 ${70 * totalGlow}px ${C.red}` : undefined, border: `4px solid ${totalGlow > 0.05 ? C.red : 'transparent'}`}}>
        <Num v={total} size={110} color={totalColor} style={{scale: String(totalS)}} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 160, right: 160, top: 800, height: 110, borderRadius: 55, background: C.gold, opacity: btn, scale: String(1 - 0.08 * btnPress), boxShadow: `0 ${14 - 10 * btnPress}px 0 ${C.goldD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 62, color: C.navy}}>ادفع</div>
    {children}
  </div>
);

/** Boarding pass with a gold 200 tag. */
const Pass: React.FC<{x: number; y: number; s?: number; rot?: number; tagS?: number}> = ({x, y, s = 1, rot = 0, tagS = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 420, height: 230, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 10, top: 14, width: 420, height: 230, borderRadius: 26, background: '#05080c', opacity: 0.45}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: C.white}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: 420, height: 64, borderRadius: '26px 26px 0 0', background: KEY2}} />
    <Plane x={180} y={-2} size={66} color={C.white} rot={90} />
    {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 30, top: 96 + i * 30, width: 180 - (i % 2) * 60, height: 12, borderRadius: 6, background: '#c7cdd4'}} />)}
    <div style={{position: 'absolute', left: 300, top: 64, bottom: 0, borderLeft: '5px dashed #c7cdd4'}} />
    <div style={{position: 'absolute', left: 190, top: 120, scale: String(tagS), opacity: Math.min(1, tagS * 1.6)}}><Tag v="200" w={230} rot={-6} /></div>
  </div>
);

/** Gavel (law). */
const Gavel: React.FC<{x: number; y: number; s?: number; swing?: number}> = ({x, y, s = 1, swing = 0}) => (
  <svg width={260} height={260} viewBox="-130 -130 260 260" style={{position: 'absolute', left: x - 130, top: y - 130, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <g transform={`rotate(${-35 + swing * 35} 40 40)`}>
      <rect x={-10} y={-20} width={20} height={150} rx={8} fill="#8a5a34" transform="rotate(-45 0 0)" />
      <rect x={-70} y={-60} width={130} height={60} rx={14} fill="#a8703f" transform="rotate(-45 0 0)" />
      <rect x={-78} y={-60} width={18} height={60} rx={6} fill={C.gold} transform="rotate(-45 0 0)" />
      <rect x={52} y={-60} width={18} height={60} rx={6} fill={C.gold} transform="rotate(-45 0 0)" />
    </g>
    <rect x={-40} y={92} width={150} height={30} rx={10} fill="#6e4426" />
  </svg>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTick = wf('hook', 'علامتان');
  const tPut = wf('hook', 'يضعهما');
  const tSami = wf('hook', 'سامي');
  const tTook = wf('hook', 'أخذتا');
  const t40 = wf('hook', 'أربعين');
  const chip = pop(f, t40 - 3, 9);
  const land = bump(f, t40 + 5, 6);
  const shake = land * Math.sin(f * 2.6) * 10;
  const surprise = 0.55 + 0.45 * lerp(f, [tSami, tTook + 4], [0, 1]);
  const g1 = 0.5 + 0.5 * Math.max(bump(f, 2, 8), bump(f, tPut + 2, 10));
  const g2 = 0.5 + 0.5 * Math.max(bump(f, 5, 8), bump(f, tPut + 6, 10));
  // two coins (25, 15) fly out of the wallet toward the red 240 tag on «أخذتا»
  const fly = (k: number) => lerp(f, [tTook - 2 + k * 5, tTook + 12 + k * 5], [0, 1], inOut);
  const A = POSE === 'A';
  const SX = A ? 300 : 540, SY = A ? 560 : 700, SS = A ? 1.55 : 1.3;
  const arm = A ? 0.9 + 0.15 * Math.sin(f / 10) : 0.2;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[600, 560]} tint={KEY} />
      <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.16}} />
      <Cam d={d} from={1.07} to={1.0} y={[24, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* aligned pair: chose 200 (right, read first) → paid 240 (left) */}
          <div style={{position: 'absolute', left: 620, top: 250, width: 360, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white}}>اختار</div>
          <Tag v="200" w={330} style={{left: 640, top: 340}} />
          <div style={{position: 'absolute', left: 470, top: 360, fontSize: 110, color: C.gold, fontFamily: AR, fontWeight: 1000, direction: 'ltr', opacity: 0.9}}>←</div>
          <div style={{position: 'absolute', left: 90, top: 250, width: 360, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.red}}>دفع</div>
          <Tag v="240" w={330} color={C.red} ink={C.white} edge={C.redD} style={{left: 110, top: 340, scale: String(1 + 0.1 * land)}} />
          <Chip x={455} y={498} s={chip} v="−40" size={70} rot={-6} />
          {/* the two boxes he never ticked, already ticked, glowing */}
          <div style={{position: 'absolute', left: A ? 600 : 620, top: A ? 640 : 650, width: 420, height: 420, borderRadius: 40, background: 'rgba(16,24,32,0.78)', border: `4px solid ${C.gold}66`}}>
            <Box x={260} y={50} size={130} tick={1} glow={g1} />
            <Box x={260} y={240} size={130} tick={1} glow={g2} />
            <div style={{position: 'absolute', left: 30, top: 80}}><Num v="+25" size={84} color="#ff8a8a" /></div>
            <div style={{position: 'absolute', left: 30, top: 270}}><Num v="+15" size={84} color="#ff8a8a" /></div>
          </div>
          {[0, 1].map((k) => {
            const p = fly(k);
            return p > 0.01 && p < 0.99 ? <Coin key={k} x={lerp(p, [0, 1], [700, 280])} y={lerp(p, [0, 1], [720 + k * 190, 430]) - Math.sin(p * Math.PI) * 160} r={34} /> : null;
          })}
          <Sami f={f + 40} x={SX} y={SY} s={SS} surprise={surprise} arm={arm} look={A ? 1 : 0.6} nod={0.05 * bump(f, tSami, 10)} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBook = wf('situation', 'حجز');
  const t200 = wf('situation', 'بمئتين');
  const tPage = wf('situation', 'صفحة');
  const tBoxes = wf('situation', 'مربعان');
  const tSet = wf('situation', 'محددان');
  const tIns = wf('situation', 'تأمين');
  const t25 = wf('situation', 'بخمسة', 0);
  const tPri = wf('situation', 'وأولوية');
  const t15 = wf('situation', 'بخمسة', 1);
  const tNot = wf('situation', 'ولم');
  const tNotice = wf('situation', 'ينتبه');
  const passIn = pop(f, tBook - 6, 11);
  const tag = pop(f, t200 - 3, 9);
  const toPanel = lerp(f, [tPage - 10, tPage + 6], [0, 1], inOut);
  const r1 = pop(f, tBoxes - 4, 11), r2 = pop(f, tBoxes + 2, 11), r0 = pop(f, tPage - 2, 11);
  const draw1 = lerp(f, [tSet - 2, tSet + 8], [0, 1]), draw2 = lerp(f, [tSet + 4, tSet + 14], [0, 1]);
  const toSami = lerp(f, [tNot - 8, tNot + 4], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        {/* phase 1: he books the flight (pass + 200) */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - toPanel, translate: `${700 * toPanel}px 0px`}}>
          <Sami f={f} x={330} y={520} s={1.35} arm={0.5} look={1} surprise={0.15} nod={0.1 * bump(f, t200, 10)} />
          <Phone x={420} y={700} w={200} h={340} style={{rotate: '-8deg'}}><Plane x={50} y={100} size={80} color={C.gold} /></Phone>
          <Pass x={560} y={380} s={passIn} rot={6 + Math.sin(f / 14) * 2} tagS={tag} />
        </div>
        {/* phase 2: the checkout page, two boxes already ticked */}
        <div style={{position: 'absolute', inset: 0, opacity: toPanel * (1 - toSami * 0.45), scale: String(1 - 0.5 * toSami), translate: `${-230 * toSami}px ${400 * toSami}px`}}>
          <Panel f={f} rows={[r0, r1, r2]} t1={1} t2={1} g1={bump(f, tSet + 4, 10) + bump(f, t25 + 3, 10)} g2={bump(f, tSet + 10, 10) + bump(f, t15 + 3, 10)}
            hl0={bump(f, tPage + 6, 12)} hl1={lerp(f, [tIns - 4, tIns + 4], [0, 1]) * (1 - lerp(f, [tPri - 4, tPri + 2], [0, 1]))} hl2={lerp(f, [tPri - 4, tPri + 4], [0, 1])}
            s1={bump(f, t25 + 4, 10)} s2={bump(f, t15 + 4, 10)} total="؟" totalColor={C.gold} />
        </div>
        {/* phase 3: he is looking at the 200 ticket, not at the boxes */}
        <div style={{position: 'absolute', inset: 0, opacity: toSami}}>
          <Sami f={f} x={520} y={380} s={1.2} arm={1.3} look={1} surprise={0} nod={0.12 * bump(f, tNotice, 12)} />
          {(() => { const [hx, hy] = hand(520, 380, 1.2, 1.3); return <Pass x={Math.min(hx - 60, 560)} y={hy - 150} s={0.8 * toSami} rot={8} tagS={1} />; })()}
          <div style={{position: 'absolute', left: 520, top: 230, fontFamily: AR, fontWeight: 1000, fontSize: 100, color: C.gold, opacity: pop(f, tNotice - 2, 9), textShadow: '0 8px 30px rgba(0,0,0,0.6)', direction: 'ltr'}}>♪</div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPress = wf('choice', 'ضغط');
  const tBtn = wf('choice', 'زر');
  const tHow = wf('choice', 'فكم');
  const tPaid = wf('choice', 'دفع');
  const fx = lerp(f, [0, tPress], [760, 560], inOut), fy = lerp(f, [0, tPress], [1350, 1120], inOut);
  const press = bump(f, tPress + 3, 5);
  const q = pop(f, tHow - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.08} y={[0, -40]}>
        <Panel f={f} t1={1} t2={1} g1={0.25} g2={0.25} total="؟" totalColor={C.gold} totalGlow={q * 0.8} btnPress={press} totalS={1 + 0.25 * q * (1 + 0.2 * Math.sin(f / 3))} />
        <Finger x={fx} y={fy} s={1.15} press={press} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, tPress + 3, 4) * 0.12}} />
        <div style={{display: 'none', position: 'absolute', left: 380, top: 760, fontFamily: AR, fontWeight: 1000, fontSize: 220, color: C.gold, scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6), textShadow: '0 10px 40px rgba(0,0,0,0.7)'}}>؟</div>
        <Sami f={f} x={930} y={1040} s={0.42} surprise={0.4 * pop(f, tPaid, 9)} look={-1} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t200 = wf('reveal', 'مئتين');
  const t40 = wf('reveal', 'وأربعين');
  const tNo = wf('reveal', 'يزل');
  const tTicks = wf('reveal', 'العلامتين');
  const tAdd = wf('reveal', 'فأضيف');
  const tBill = wf('reveal', 'الفاتورة');
  const tGame = wf('reveal', 'اللعبة');
  const tMany = wf('reveal', 'كثيرون');
  const tLeave = wf('reveal', 'يتركون');
  const tReady = wf('reveal', 'الجاهز');
  // one amount at a time: 200 lands on «مئتين», +25 then +15 on «وأربعين»
  const c25 = lerp(f, [t40 - 6, t40 + 4], [0, 1], inOut), c15 = lerp(f, [t40 + 3, t40 + 13], [0, 1], inOut);
  const total = f < t200 - 2 ? '؟' : c15 >= 1 ? '240' : c25 >= 1 ? '225' : '200';
  const tg = bump(f, t40 + 14, 10) + 0.4 * lerp(f, [t40 + 14, tNo], [0, 1]);
  const p2 = lerp(f, [tAdd - 8, tAdd + 6], [0, 1], inOut);
  const print = lerp(f, [tAdd, tBill + 8], [0, 1]);
  const p3 = lerp(f, [tGame - 6, tGame + 6], [0, 1], inOut);
  const crowd = [0, 1, 2, 3];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p3}}>
          <Panel f={f} x={100 - 200 * p2} y={270} s={1 - 0.3 * p2} t1={1} t2={1} g1={bump(f, t40 - 2, 8) + bump(f, tTicks + 2, 10)} g2={bump(f, t40 + 6, 8) + bump(f, tTicks + 6, 10)}
            s1={bump(f, t40 - 2, 6)} s2={bump(f, t40 + 6, 6)} total={total} totalColor={total === '240' ? '#ff8a8a' : C.white} totalGlow={tg} hl0={bump(f, t200 + 2, 10)} />
          {/* chips fly from the rows into the total, one unit at a time */}
          {c25 > 0.01 && c25 < 0.99 && <Chip x={lerp(c25, [0, 1], [260, 330]) - 200 * p2} y={lerp(c25, [0, 1], [420, 760])} s={1} v="+25" size={64} />}
          {c15 > 0.01 && c15 < 0.99 && <Chip x={lerp(c15, [0, 1], [260, 330]) - 200 * p2} y={lerp(c15, [0, 1], [580, 760])} s={1} v="+15" size={64} />}
          {/* his hand never touched the boxes: a crossed-out finger */}
          <div style={{position: 'absolute', left: 820 - 280 * p2, top: 300, opacity: pop(f, tNo - 2, 9) * (1 - p2)}}>
            <Finger x={60} y={0} s={0.6} o={0.9} />
            <svg width={160} height={160} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><path d="M 10 10 L 140 140" stroke={C.red} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${190 * lerp(f, [tNo, tNo + 8], [0, 1])} 200`} /></svg>
          </div>
          {/* receipt prints: 200 / +25 / +15 = 240 */}
          <div style={{position: 'absolute', left: 660, top: 300, width: 360, height: 640 * print, overflow: 'hidden', opacity: p2}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 360, height: 640, background: '#f7f3ea', borderRadius: '10px 10px 0 0', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 20, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.navy}}>الفاتورة</div>
              {[['رحلة', '200', C.navy], ['تأمين', '+25', C.red], ['أولوية', '+15', C.red]].map(([l, v, c], i) => (
                <div key={i} style={{position: 'absolute', left: 24, right: 24, top: 110 + i * 100, height: 80, borderBottom: '3px dashed #c4bcaa'}}>
                  <div style={{position: 'absolute', right: 0, top: 10, direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 44, color: C.navy}}>{l}</div>
                  <div style={{position: 'absolute', left: 0, top: 10}}><Num v={v} size={50} color={c} /></div>
                </div>
              ))}
              <div style={{position: 'absolute', left: 24, right: 24, top: 430, height: 110, borderRadius: 16, background: C.red}}>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Num v="240" size={84} color={C.white} /></div>
              </div>
            </div>
          </div>
        </div>
        {/* the game: most people leave the ready-made option as it is (illustrative) */}
        <div style={{position: 'absolute', inset: 0, opacity: p3}}>
          <Badge text="هذه هي اللعبة" s={pop(f, tGame - 2, 9)} y={280} size={72} rot={-2} />
          {crowd.map((i) => {
            const walk = lerp(f, [tMany + i * 4, tReady + 10 + i * 3], [0, 1]);
            const removed = i === 2 && f > tReady;
            return (
              <div key={i} style={{position: 'absolute', left: 60 + i * 245, top: 520 + (i % 2) * 40}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: 210, height: 300, borderRadius: 28, background: 'rgba(16,24,32,0.8)', border: `3px solid ${C.gold}55`}}>
                  <Box x={55} y={40} size={100} tick={removed ? lerp(f, [tReady, tReady + 6], [1, 0]) : 1} glow={bump(f, tLeave + i * 3, 10)} />
                  <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center'}}><Num v="+25" size={56} color={removed && f > tReady + 6 ? '#7f8c99' : '#ff8a8a'} /></div>
                </div>
                <Sami f={f + i * 13} x={100 + walk * 40} y={330} s={0.4} walk={walk > 0.02 && walk < 0.98} look={-1} />
              </div>
            );
          })}
          <Badge text="كثيرون" s={pop(f, tMany - 2, 9)} y={1110} size={64} rot={2} bg={C.white} />
          <Badge text="شكل توضيحي" s={pop(f, tMany + 6, 9) * 0.75} x={720} y={440} size={34} rot={3} bg={C.navy3} fg={C.white} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEU = wf('evidence', 'الاتحاد');
  const tUK = wf('evidence', 'وبريطانيا');
  const tNo = wf('evidence', 'لا');
  const tBox = wf('evidence', 'المربع');
  const tConsent = wf('evidence', 'موافقة');
  const tExtra = wf('evidence', 'إضافي');
  const tRight = wf('evidence', 'حق');
  const tBack = wf('evidence', 'استرداده');
  const eu = pop(f, tEU - 3, 9), uk = pop(f, tUK - 3, 9);
  const gav = pop(f, Math.max(2, tNo - 6), 10);
  const swing = bump(f, tConsent + 2, 5);
  const stamp = pop(f, tConsent - 1, 8);
  const back = lerp(f, [tRight - 2, tBack + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 620]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05}>
        {/* jurisdiction chips (LTR codes, not a claim about the region) */}
        <div style={{position: 'absolute', left: 560, top: 270, scale: String(eu), opacity: Math.min(1, eu * 1.6)}}>
          <div style={{width: 200, height: 200, borderRadius: 100, background: '#1d3f8f', border: `6px solid ${C.gold}`, position: 'relative'}}>
            {Array.from({length: 12}).map((_, i) => <div key={i} style={{position: 'absolute', left: 100 + 62 * Math.sin(i * Math.PI / 6) - 9, top: 100 - 62 * Math.cos(i * Math.PI / 6) - 9, width: 18, height: 18, borderRadius: 9, background: C.gold}} />)}
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Num v="EU" size={60} /></div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 300, top: 270, scale: String(uk), opacity: Math.min(1, uk * 1.6)}}>
          <div style={{width: 200, height: 200, borderRadius: 100, background: '#8f1d2c', border: `6px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Num v="UK" size={60} /></div>
        </div>
        {/* the pre-ticked box under the gavel: «not consent» */}
        <div style={{position: 'absolute', left: 230, top: 560, width: 620, height: 380, borderRadius: 40, background: 'rgba(16,24,32,0.8)', border: `4px solid ${C.gold}66`, scale: String(pop(f, 1, 10) * (1 + 0.06 * bump(f, tBox + 2, 10)))}}>
          <Box x={420} y={70} size={150} tick={1} glow={bump(f, tBox + 2, 10)} />
          <div style={{position: 'absolute', left: 50, top: 100}}><Num v="+40" size={100} color="#ff8a8a" style={{opacity: 1 - 0.5 * back}} /></div>
          {back > 0.01 && <div style={{position: 'absolute', left: 40, top: 150, height: 12, width: 220 * Math.min(1, back * 2), background: C.white, borderRadius: 6}} />}
        </div>
        <Gavel x={880} y={500} s={gav} swing={swing} />
        <Stamp text="ليس موافقة" s={stamp} x={250} y={830} rot={-8} size={70} />
        {/* refund: coins return to the wallet */}
        <Wallet x={540} y={1120} w={220} f={f} out={0} glow={bump(f, tBack + 8, 10)} s={pop(f, tRight - 6, 9)} />
        {[0, 1, 2].map((k) => {
          const p = lerp(f, [tRight + k * 4, tBack + 6 + k * 4], [0, 1], inOut);
          return p > 0.01 && p < 0.99 ? <Coin key={k} x={lerp(p, [0, 1], [300 + k * 40, 540])} y={lerp(p, [0, 1], [680, 1100]) - Math.sin(p * Math.PI) * 120} r={30} /> : null;
        })}
        <div style={{position: 'absolute', left: 700, top: 1060, fontFamily: AR, fontWeight: 1000, fontSize: 100, color: C.green, opacity: pop(f, tBack, 9), direction: 'ltr'}}>↩</div>
        <Source text="EU Directive 2011/83 Art. 22 · UK CMA guidance, 2025" f={f} at={tEU} y={1290} />
        <AbsoluteFill style={{background: C.white, opacity: swing * 0.1}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tDown = wf('payoff', 'انزل');
  const tFinal = wf('payoff', 'النهائي');
  const tRemove = wf('payoff', 'وأزل');
  const tMark = wf('payoff', 'علامة');
  const tSelf = wf('payoff', 'بنفسك');
  const tWant = wf('payoff', 'أردت');
  const tChoose = wf('payoff', 'فاخترها');
  const tYou = wf('payoff', 'أنت');
  const stop = pop(f, tBefore - 2, 9) * (1 - lerp(f, [tDown - 6, tDown + 2], [0, 1]));
  const scroll = lerp(f, [tDown - 2, tFinal + 4], [0, 1], inOut);
  const un1 = lerp(f, [tRemove, tRemove + 6], [1, 0]);
  const un2 = lerp(f, [tMark + 2, tMark + 8], [1, 0]);
  const my1 = lerp(f, [tChoose - 2, tChoose + 6], [0, 1]);
  const t1 = f < tChoose - 2 ? un1 : my1;
  const total = f >= tChoose + 2 ? '225' : f >= tMark + 6 ? '200' : f >= tRemove + 4 ? '215' : '240';
  // the finger visits box 1, box 2, then Sami's own tick on box 1
  const fx = f < tMark - 4 ? 840 : f < tWant ? 840 : 840;
  const fy = f < tRemove - 8 ? 1300 : f < tMark - 2 ? 470 - 60 * scroll : f < tChoose - 6 ? 630 - 60 * scroll : 470 - 60 * scroll;
  const fyS = f < tRemove - 8 ? fy : fy;
  const press = Math.max(bump(f, tRemove + 2, 4), bump(f, tMark + 4, 4), bump(f, tChoose, 4));
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <Panel f={f} y={270 - 60 * scroll} t1={t1} t2={un2} mine1={f >= tChoose - 2} g1={bump(f, tRemove + 2, 10) + bump(f, tChoose + 4, 12)} g2={bump(f, tMark + 4, 10)}
          total={total} totalColor={total === '240' ? '#ff8a8a' : total === '200' ? C.white : '#7fe0a6'} totalGlow={bump(f, tFinal + 2, 12) * 0.9} btnPress={bump(f, tYou + 10, 5)} />
        <div style={{position: 'absolute', left: 880, top: 0, opacity: lerp(f, [tDown - 6, tDown + 2], [0, 1])}}>
          <Finger x={0} y={fyS} s={0.9} press={press} />
        </div>
        {/* «stop» before pressing pay */}
        <Stamp text="لحظة!" s={stop} x={380} y={1215} rot={-6} size={64} color={C.gold} />
        <Check x={830} y={1120 - 60 * scroll} s={pop(f, tYou - 2, 9)} size={110} />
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
        <Pass x={420} y={560} s={0.9} rot={-6 + Math.sin(f / 14) * 2} tagS={1} />
        <Box x={250} y={600} size={120} tick={1} mine glow={0.5 + 0.5 * bump(f, 10, 10)} />
        <Sami f={f} x={540} y={820} s={0.6} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={0} />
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

export const Ep22Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={3} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['علامتان', 'أربعين', 'بمئتين', 'مسبقا', 'وعشرين', 'عشر', 'ينتبه', 'دفع', 'وأربعين', 'اللعبة', 'كثيرون', 'موافقة', 'استرداده', 'النهائي', 'بنفسك', 'أنت']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
