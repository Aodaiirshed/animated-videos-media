import React from 'react';
import {AbsoluteFill, interpolate, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/ep21_scenes.json';

// الفخ المالي — EP21 «حتى لا يخسرَ نقاطًا قيمتُها خمسة… كادَ سامي يدفعُ خمسةً وثلاثين.» (loyalty points expiring tonight).
// Base helpers (Bg, Tag, Sami, Head, Badge, Stamp, Phone, Check, Coin, Lens, Label, Chip, Bill) from the pilot/EP20; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep21Frames = Math.ceil(timing.duration * FPS);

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

/* ---------- EP21 objects: points star-coin with countdown ring, wallet, shirt on hanger, option cards, bars, lens, chart ---------- */
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const KEY = '#3d2c78';
const KEY2 = '#5b46a8';
const POSE = 'B';

/** Points: a purple star-coin with a draining countdown ring (the deadline). v = value shown in LTR. */
const StarCoin: React.FC<{x: number; y: number; r?: number; v?: string; ring?: number; s?: number; o?: number; glow?: number}> = ({x, y, r = 120, v = '5', ring = 1, s = 1, o = 1, glow = 0}) => {
  const R = r + 22;
  const c = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', left: x - R - 12, top: y - R - 12, width: 2 * R + 24, height: 2 * R + 24, scale: String(s), opacity: o}}>
      <svg width={2 * R + 24} height={2 * R + 24} style={{position: 'absolute', overflow: 'visible'}}>
        <circle cx={R + 12} cy={R + 12} r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={14} />
        <circle cx={R + 12} cy={R + 12} r={R} fill="none" stroke={ring < 0.25 ? C.red : C.gold} strokeWidth={14} strokeLinecap="round"
          strokeDasharray={`${c * Math.max(0, ring)} ${c}`} transform={`rotate(-90 ${R + 12} ${R + 12})`} />
        <circle cx={R + 18} cy={R + 20} r={r} fill="#21164a" />
        <circle cx={R + 12} cy={R + 12} r={r} fill={KEY2} stroke={C.gold} strokeWidth={8} style={{filter: glow > 0.02 ? `drop-shadow(0 0 ${40 * glow}px ${C.gold})` : undefined}} />
        <path transform={`translate(${R + 12} ${R + 12 - r * 0.38}) scale(${r / 120})`} d="M 0 -34 L 10 -10 L 36 -10 L 15 5 L 23 30 L 0 15 L -23 30 L -15 5 L -36 -10 L -10 -10 Z" fill={C.gold} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: R + 12 - r * 0.05, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: r * 0.78, color: C.white, lineHeight: 1}}>{v}</div>
    </div>
  );
};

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

/** Shirt on a hanger with a hanging gold price tag (digits LTR). x,y = hanger hook. */
const Shirt: React.FC<{x: number; y: number; s?: number; rot?: number; price?: string; tagS?: number; o?: number; cross?: number; color?: string}> = ({x, y, s = 1, rot = 0, price = '40', tagS = 1, o = 1, cross = 0, color = '#e2574c'}) => (
  <div style={{position: 'absolute', left: x - 160, top: y, width: 320, height: 380, scale: String(s), rotate: `${rot}deg`, transformOrigin: '50% 0', opacity: o}}>
    <svg width={320} height={380} viewBox="0 0 320 380" style={{position: 'absolute', overflow: 'visible'}}>
      <path d="M 160 0 q 18 0 18 16 q 0 14 -18 22" stroke="#c9d1d9" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M 160 38 L 40 92 L 280 92 Z" stroke="#c9d1d9" strokeWidth={8} fill="none" strokeLinejoin="round" />
      <path d="M 120 70 L 60 88 L 10 160 L 58 190 L 82 160 L 82 360 L 238 360 L 238 160 L 262 190 L 310 160 L 260 88 L 200 70 Q 160 104 120 70 Z" fill={color} stroke="#8e2a22" strokeWidth={5} strokeLinejoin="round" />
      <path d="M 120 70 Q 160 104 200 70" stroke="#8e2a22" strokeWidth={5} fill="none" />
      <path d="M 82 160 L 82 360 L 120 360 L 120 150 Z" fill="#000" opacity={0.12} />
      {[0, 1, 2].map((i) => <circle key={i} cx={160} cy={140 + i * 60} r={7} fill="#f7d9d4" />)}
      <path d="M 236 120 L 270 196" stroke={C.white} strokeWidth={4} />
    </svg>
    <div style={{position: 'absolute', left: 205, top: 180, scale: String(tagS), opacity: Math.min(1, tagS * 1.6), transformOrigin: '20% 50%'}}>
      <Tag v={price} w={190} rot={12} />
    </div>
    {cross > 0.01 && (
      <svg width={320} height={380} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, cross * 1.5)}}>
        <path d={`M 40 90 L ${40 + 240 * Math.min(1, cross * 2)} ${90 + 260 * Math.min(1, cross * 2)}`} stroke={C.navy} strokeWidth={26} strokeLinecap="round" />
        {cross > 0.5 && <path d={`M 280 90 L ${280 - 240 * Math.min(1, (cross - 0.5) * 2)} ${90 + 260 * Math.min(1, (cross - 0.5) * 2)}`} stroke={C.navy} strokeWidth={26} strokeLinecap="round" />}
      </svg>
    )}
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

/** Thought bubble. */
const Bubble: React.FC<{x: number; y: number; w?: number; h?: number; s: number; children?: React.ReactNode}> = ({x, y, w = 360, h = 260, s, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, scale: String(s), opacity: Math.min(1, s * 1.6), transformOrigin: '20% 100%'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.white, boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}} />
    <div style={{position: 'absolute', left: 10, bottom: -40, width: 50, height: 50, borderRadius: 25, background: C.white}} />
    <div style={{position: 'absolute', left: -20, bottom: -80, width: 28, height: 28, borderRadius: 14, background: C.white}} />
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
  </div>
);

/** Countdown clock (the deadline). a = 0..1 hand sweep. */
const Clock: React.FC<{x: number; y: number; r?: number; a: number; s?: number; red?: number}> = ({x, y, r = 90, a, s = 1, red = 0}) => (
  <svg width={r * 2 + 20} height={r * 2 + 20} style={{position: 'absolute', left: x - r - 10, top: y - r - 10, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <circle cx={r + 10} cy={r + 10} r={r} fill={C.white} stroke={red > 0.5 ? C.red : C.gold} strokeWidth={12} />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={r + 10} y1={22} x2={r + 10} y2={36} stroke={C.navy} strokeWidth={5} transform={`rotate(${i * 30} ${r + 10} ${r + 10})`} />)}
    <line x1={r + 10} y1={r + 10} x2={r + 10} y2={r * 0.45} stroke={C.navy} strokeWidth={9} strokeLinecap="round" transform={`rotate(${330 + a * 30} ${r + 10} ${r + 10})`} />
    <line x1={r + 10} y1={r + 10} x2={r + 10} y2={30} stroke={C.red} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a * 360 * 3} ${r + 10} ${r + 10})`} />
    <circle cx={r + 10} cy={r + 10} r={10} fill={C.navy} />
  </svg>
);

/** Shopping cart (simple). */
const Cart: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={200} height={170} viewBox="0 0 200 170" style={{position: 'absolute', left: x - 100, top: y - 85, scale: String(s), opacity: Math.min(1, s * 1.6), overflow: 'visible'}}>
    <path d="M 10 20 L 40 20 L 64 110 L 170 110 L 186 44 L 50 44" stroke={C.white} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx={76} cy={142} r={14} fill={C.white} /><circle cx={156} cy={142} r={14} fill={C.white} />
  </svg>
);

/** Screen position of Sami's raised (viewer-right) hand for a given arm value. */
const hand = (x: number, y: number, sc: number, arm: number): [number, number] => {
  const th = ((-8 - arm * 70) * Math.PI) / 180;
  const vx = -1, vy = 153;
  return [x + (90 + vx * Math.cos(th) - vy * Math.sin(th)) * sc, y + (135 + vx * Math.sin(th) + vy * Math.cos(th)) * sc];
};

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t5 = wf('hook', 'خمسة', 0);
  const tSami = wf('hook', 'سامي');
  const tPay = wf('hook', 'يدفع');
  const t35 = wf('hook', 'خمسة', 1);
  const t30 = wf('hook', 'وثلاثين');
  const ring = lerp(f, [0, d], [0.62, 0.18]);
  const out = lerp(f, [0, t30 + 4], [0.25, 1]);
  const v = f < t35 ? 0 : roll(f, t35 - 2, 5, 35, Math.max(6, t30 - t35 + 6));
  const chip = pop(f, t35 - 3, 9);
  const land = bump(f, t30 + 6, 6);
  const shake = land * Math.sin(f * 2.6) * 9;
  const q = pop(f, t30 + 12, 8);
  const surprise = 0.5 + 0.5 * lerp(f, [tPay, t30 + 6], [0, 1]);
  const armUp = POSE === 'B' ? 1.6 : 0.45;
  const SX = POSE === 'B' ? 400 : 470, SY = POSE === 'B' ? 830 : 760, SS = POSE === 'B' ? 1.65 : 1.75;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 520]} tint={KEY} />
      <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.16}} />
      <Cam d={d} from={1.08} to={1.0} y={[30, 0]}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          {/* right (read first): the points, deadline ring draining */}
          <StarCoin x={790} y={420} r={120} v="5" ring={ring} glow={bump(f, t5 + 3, 9)} s={1 + 0.12 * bump(f, t5 + 3, 9)} />
          {/* left: the wallet, bills already slipping out; −35 lands on «وثلاثين» */}
          <Wallet x={290} y={440} w={280} out={out} f={f} glow={land} rot={-5} />
          <Chip x={290} y={620} s={chip} v={`−${v}`} size={110} rot={-4} />
          <div style={{position: 'absolute', left: 470, top: 330, width: 140, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.red, scale: String(q), opacity: Math.min(1, q * 1.6), textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>؟</div>
          {/* Sami, big, holding the shirt he did not plan to buy */}
          <Sami f={f + 40} x={SX} y={SY} s={SS} surprise={surprise} arm={armUp} nod={0.05 * bump(f, tSami, 10)} />
          {(() => { const [hx, hy] = hand(SX, SY, SS, armUp); return <Shirt x={hx} y={hy - 12} s={POSE === 'B' ? 0.85 : 0.75} rot={Math.sin(f / 9) * 6} />; })()}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tMsg = wf('situation', 'رسالة');
  const tPts = wf('situation', 'نقاطك');
  const tEnd = wf('situation', 'تنتهي');
  const tNight = wf('situation', 'الليلة');
  const tHand = wf('situation', 'يده');
  const tShirt = wf('situation', 'قميص');
  const t40 = wf('situation', 'بأربعين');
  const tNot = wf('situation', 'ينوي');
  const tBuy = wf('situation', 'شراءه');
  const phoneIn = lerp(f, [-8, 6], [0, 1], inOut);
  const phoneOut = lerp(f, [tHand - 8, tShirt + 2], [0, 1], inOut);
  const note = pop(f, -6, 9);
  const clock = pop(f, tEnd - 2, 9);
  const moon = pop(f, tNight - 2, 9);
  const shirtIn = pop(f, tShirt - 4, 10);
  const tag = pop(f, t40 - 2, 8);
  const bub = pop(f, tNot - 8, 10);
  const cross = lerp(f, [tNot + 4, tNot + 18], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[540, 620]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05}>
        {/* phase 1: the phone notification with the countdown */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - phoneOut, translate: `${-700 * phoneOut}px 0px`}}>
          <Phone x={290} y={lerp(phoneIn, [0, 1], [1900, 300])} w={500} h={880}>
            <div style={{position: 'absolute', left: 20, right: 20, top: 90, height: 260, borderRadius: 30, background: '#eef1f4', scale: String(note), opacity: Math.min(1, note * 1.6), boxShadow: '0 20px 40px rgba(0,0,0,0.4)'}}>
              <div style={{position: 'absolute', right: 24, top: 18, width: 70, height: 70, borderRadius: 20, background: KEY2, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={50} height={50} viewBox="-40 -40 80 80"><path d="M 0 -34 L 10 -10 L 36 -10 L 15 5 L 23 30 L 0 15 L -23 30 L -15 5 L -36 -10 L -10 -10 Z" fill={C.gold} /></svg>
              </div>
              <div style={{position: 'absolute', right: 30, left: 20, top: 100, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.navy, lineHeight: 1.35}}>
                نقاطُك <span style={{color: tEnd > 0 && f >= tEnd - 2 ? C.red : C.navy}}>تنتهي</span>
                <br /><span style={{opacity: fadeIn(f, tNight - 3, 6), color: C.red}}>الليلة</span>
              </div>
            </div>
            <Clock x={236} y={560} r={110} a={lerp(f, [tEnd, d], [0, 1])} s={clock} red={moon} />
          </Phone>
          {/* moon outside the phone */}
          <svg width={160} height={160} style={{position: 'absolute', left: 820, top: 300, scale: String(moon), opacity: Math.min(1, moon * 1.6), overflow: 'visible'}}>
            <path d="M 110 20 A 70 70 0 1 0 140 120 A 56 56 0 1 1 110 20 Z" fill={C.gold} style={{filter: `drop-shadow(0 0 20px ${C.gold})`}} />
          </svg>
          <Sami f={f} x={900} y={900} s={0.55} surprise={0.3 + 0.4 * moon} />
        </div>
        {/* phase 2: the shirt in his hand, tag 40, and the plan in his head without it */}
        <div style={{position: 'absolute', inset: 0, opacity: phoneOut}}>
          <Sami f={f} x={560} y={660} s={1.25} arm={1.6 * shirtIn} surprise={0.2} nod={0.15 * bump(f, tNot, 10)} />
          {(() => { const [hx, hy] = hand(560, 660, 1.25, 1.6 * shirtIn); return <Shirt x={hx} y={hy - 12} s={0.8 * shirtIn} rot={Math.sin(f / 9) * 6} tagS={tag} />; })()}
          {/* thought bubble: his plan, the shirt crossed out */}
          <Bubble x={70} y={300} w={400} h={330} s={bub}>
            <div style={{position: 'absolute', left: 40, top: 30, width: 320, height: 300, scale: '0.7'}}>
              <Shirt x={160} y={0} s={0.85} price="" tagS={0} cross={cross} color="#e2574c" />
            </div>
          </Bubble>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

/** The two option cards, shared by choice / reveal so the comparison stays put. */
const Options: React.FC<{f: number; sR: number; sL: number; gR?: number; gL?: number; dimR?: number; dimL?: number; ring?: number; childrenR?: React.ReactNode; childrenL?: React.ReactNode; y?: number; h?: number}> = ({f, sR, sL, gR = 0, gL = 0, dimR = 0, dimL = 0, ring = 0.3, childrenR, childrenL, y = 300, h = 700}) => (
  <>
    <Card x={560} y={y} w={460} h={h} title="يتركها" s={sR} glow={gR} dim={dimR} rot={1.5 + Math.sin(f / 20)}>
      <StarCoin x={230} y={260} r={105} v="5" ring={ring} />
      {childrenR}
    </Card>
    <Card x={60} y={y} w={460} h={h} title="يشتري" s={sL} glow={gL} dim={dimL} rot={-1.5 - Math.sin(f / 22)}>
      <div style={{position: 'absolute', left: 0, top: 120, width: 460, height: 400}}>
        <Shirt x={230} y={0} s={0.82} rot={Math.sin(f / 11) * 3} />
      </div>
      {childrenL}
    </Card>
  </>
);

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tWhich = wf('choice', 'فأيهما');
  const tMore = wf('choice', 'أكثر');
  const tLeave = wf('choice', 'يترك');
  const tOr = wf('choice', 'أم');
  const tBuy = wf('choice', 'يشتري');
  const sR = pop(f, -2, 10);
  const sL = pop(f, 3, 10);
  const pick = pop(f, tBuy + 10, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.04} to={1.0}>
        <Options f={f} sR={sR * (1 + 0.09 * lerp(f, [tLeave - 4, tLeave + 6], [0, 1]) * (1 - lerp(f, [tBuy - 6, tBuy + 4], [0, 1])))} sL={sL * (1 + 0.09 * lerp(f, [tBuy - 4, tBuy + 6], [0, 1]))}
          dimL={lerp(f, [tLeave - 4, tLeave + 6], [0, 1]) * (1 - lerp(f, [tBuy - 6, tBuy + 2], [0, 1]))} dimR={lerp(f, [tBuy - 4, tBuy + 6], [0, 0.6])}
          gR={bump(f, tLeave + 3, 10) + 0.3 * bump(f, tWhich, 8)} gL={bump(f, tBuy + 3, 10) + 0.3 * bump(f, tWhich, 8)} ring={lerp(f, [0, d], [0.3, 0.2])} />
        <Badge text="أيّهما أغلى؟" s={pop(f, tWhich - 2, 9)} y={1050} size={70} rot={-2} />
        <Badge text="اختر" s={pick} y={1170} size={52} rot={3} bg={C.white} fg={C.navy} />
        <Sami f={f} x={900} y={1080} s={0.5} surprise={0.2} nod={0.2 * bump(f, tOr, 10)} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLeft = wf('reveal', 'تركها');
  const tLost = wf('reveal', 'خسر');
  const t5 = wf('reveal', 'خمسة', 0);
  const tBought = wf('reveal', 'اشترى');
  const tPaid = wf('reveal', 'دفع');
  const tPocket = wf('reveal', 'جيبه');
  const t35 = wf('reveal', 'خمسة', 1);
  const t30 = wf('reveal', 'وثلاثين');
  const tNeed = wf('reveal', 'يحتاجه');
  const tGame = wf('reveal', 'اللعبة');
  const tDate = wf('reveal', 'الموعد');
  const tSmall = wf('reveal', 'الصغيرة');
  const tSeem = wf('reveal', 'تبدو');
  const tBig = wf('reveal', 'كبيرة');
  // right: −5 when he leaves them
  const c5 = pop(f, t5 - 3, 9);
  // left: star hops onto the tag (40 − 5), then −35 from the wallet
  const hop = lerp(f, [tPaid - 4, tPocket + 2], [0, 1], inOut);
  const c35 = pop(f, t35 - 3, 9);
  const v35 = f < t35 ? 0 : roll(f, t35 - 2, 5, 35, Math.max(6, t30 - t35 + 6));
  const cross = lerp(f, [tNeed - 2, tNeed + 12], [0, 1]);
  // phase 2: bars + lens (the small loss looks big)
  const p2 = lerp(f, [tGame - 12, tGame + 4], [0, 1], inOut);
  const clock = pop(f, tDate - 3, 9);
  const lens = lerp(f, [tSmall - 4, tSeem + 2], [0, 1], inOut);
  const grow = lerp(f, [tSeem, tBig + 8], [1, 3.2], inOut);
  const gameS = pop(f, tGame - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - p2 * 0.0, translate: `0px ${-120 * p2}px`, scale: String(1 - 0.12 * p2)}}>
          <Options f={f} sR={1} sL={1} gR={bump(f, tLeft + 3, 10) + bump(f, t5 + 3, 10)} gL={bump(f, tBought + 3, 10) + bump(f, t30 + 4, 10)} ring={lerp(f, [0, tLost + 10], [0.2, 0])}
            childrenR={<>
              <div style={{position: 'absolute', left: 0, top: 120, width: 460, height: 300, opacity: 1 - 0.6 * Math.min(1, c5)}} />
              <Chip x={230} y={560} s={c5} v="−5" size={120} rot={-3} />
            </>}
            childrenL={<>
              {/* star hops onto the 40 tag: 40 − 5 */}
              <div style={{position: 'absolute', left: lerp(hop, [0, 1], [560, 300]) - 50, top: lerp(hop, [0, 1], [180, 330]) - 50 - Math.sin(hop * Math.PI) * 120, opacity: hop > 0.02 && hop < 0.99 ? 1 : (hop >= 0.99 ? 0.95 : 0)}}>
                <StarCoin x={50} y={50} r={44} v="−5" ring={0} />
              </div>
              <svg width={460} height={700} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.min(1, cross * 1.5)}}>
                <path d={`M 80 160 L ${80 + 300 * Math.min(1, cross * 2)} ${160 + 300 * Math.min(1, cross * 2)}`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
                {cross > 0.5 && <path d={`M 380 160 L ${380 - 300 * Math.min(1, (cross - 0.5) * 2)} ${160 + 300 * Math.min(1, (cross - 0.5) * 2)}`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />}
              </svg>
              <Chip x={230} y={600} s={c35} v={`−${v35}`} size={120} rot={3} />
              <div style={{position: 'absolute', left: 30, top: 540, scale: String(c35 * 0.5), opacity: Math.min(1, c35 * 1.6)}}><Wallet x={60} y={60} w={160} f={f} out={0.5} /></div>
            </>} />
        </div>
        {/* phase 2: the deadline clock and the lens that makes −5 look huge */}
        <Badge text="هذه هي اللعبة" s={gameS * (1 - lerp(f, [tDate, tDate + 8], [0, 1]))} y={1060} size={70} rot={-2} />
        <Clock x={540} y={1110} r={90} a={lerp(f, [tDate, d], [0, 1])} s={clock} red={1} />
        <div style={{position: 'absolute', left: 0, top: 0, opacity: lens}}>
          <Lens x={lerp(lens, [0, 1], [900, 790])} y={lerp(lens, [0, 1], [1100, 640])} r={150} o={1}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 1000, fontSize: 70 * grow, color: C.red, lineHeight: 1, translate: `0px ${-(grow - 1) * 30}px`}}>−5</div>
          </Lens>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStud = wf('evidence', 'دراسات');
  const tDead = wf('evidence', 'المواعيد');
  const tPush = wf('evidence', 'تدفع');
  const tSome = wf('evidence', 'بعض');
  const tUse = wf('evidence', 'الاستعمال');
  const tBuy = wf('evidence', 'والشراء');
  const tBefore = wf('evidence', 'قبل');
  const tEnds = wf('evidence', 'تنتهي');
  const papers = pop(f, 1, 10);
  const chartIn = lerp(f, [tStud - 6, tDead], [0, 1], inOut);
  const draw = lerp(f, [tStud, tBefore + 6], [0, 1], inOut);
  const flag = pop(f, tDead + 2, 9);
  // chart path: flat-ish usage, spike just before the deadline (illustrative shape only)
  const W0 = 820, H0 = 420;
  const pts: [number, number][] = Array.from({length: 41}).map((_, i) => {
    const x = i / 40;
    const base = 0.18 + 0.04 * Math.sin(i * 1.3);
    const spike = Math.exp(-Math.pow((x - 0.86) / 0.05, 2)) * 0.62;
    return [x * W0, H0 - (base + spike) * H0];
  });
  const n = Math.max(2, Math.round(draw * pts.length));
  const path = pts.slice(0, n).map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const people = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05}>
        {/* two research papers */}
        {[0, 1].map((i) => (
          <div key={i} style={{position: 'absolute', left: 300 + i * 260, top: 270 + i * 20, width: 200, height: 250, rotate: `${(i ? 7 : -6) + Math.sin(f / 15 + i) * 2}deg`, scale: String(papers * (1 - 0.35 * chartIn)), opacity: Math.min(1, papers * 1.6), translate: `${(i ? 1 : -1) * 260 * chartIn}px ${-60 * chartIn}px`, borderRadius: 12, background: '#f3efe6', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
            {[0, 1, 2, 3, 4, 5, 6].map((k) => <div key={k} style={{position: 'absolute', left: 22, right: k % 3 === 2 ? 70 : 22, top: 30 + k * 28, height: 10, borderRadius: 5, background: k === 0 ? KEY2 : '#b9b3a6'}} />)}
          </div>
        ))}
        {/* chart: use rises just before the deadline */}
        <div style={{position: 'absolute', left: 130, top: 470, width: W0, height: H0 + 80, opacity: chartIn, scale: String(0.9 + 0.1 * chartIn)}}>
          <div style={{position: 'absolute', left: -30, top: -30, right: -30, bottom: -10, borderRadius: 30, background: 'rgba(16,24,32,0.75)', border: `3px solid ${C.gold}55`}} />
          <svg width={W0} height={H0 + 20} style={{position: 'absolute', overflow: 'visible'}}>
            <line x1={0} y1={H0} x2={W0} y2={H0} stroke={C.white} strokeWidth={5} opacity={0.6} />
            <path d={path} stroke={C.gold} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{filter: `drop-shadow(0 0 12px ${C.gold})`}} />
            <line x1={W0 * 0.92} y1={0} x2={W0 * 0.92} y2={H0} stroke={C.red} strokeWidth={8} strokeDasharray="18 12" opacity={Math.min(1, flag)} />
          </svg>
          <div style={{position: 'absolute', left: W0 * 0.92 - 50, top: -100, scale: String(flag), opacity: Math.min(1, flag * 1.6)}}>
            <Clock x={50} y={50} r={46} a={0.95} s={1} red={1} />
          </div>
          <div style={{position: 'absolute', left: W0 * 0.92 - 150, top: H0 + 14, width: 300, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.red, opacity: flag}}>الموعد</div>
        </div>
        {/* some people: 2 of 5 rush toward the deadline (some, not all) */}
        {people.map((i) => {
          const rush = i === 1 || i === 3;
          const go = rush ? lerp(f, [tSome + i * 2, tBuy + 10], [0, 1], inOut) : 0;
          return <Sami key={i} f={f + i * 17} x={150 + i * 190 + go * 120} y={1060 - go * 20} s={0.34} walk={go > 0.02 && go < 0.98} surprise={rush ? 0.4 * go : 0} />;
        })}
        <Badge text="بعض الناس" s={pop(f, tSome - 2, 9)} y={1190} size={48} rot={-2} bg={C.white} />
        <div style={{position: 'absolute', left: 170, top: 1210, scale: String(pop(f, tUse - 2, 9)), opacity: Math.min(1, pop(f, tUse - 2, 9) * 1.6)}}><StarCoin x={0} y={0} r={36} v="" ring={0} /></div>
        <div style={{position: 'absolute', left: 900, top: 1210, scale: String(pop(f, tBuy - 2, 9)), opacity: Math.min(1, pop(f, tBuy - 2, 9) * 1.6)}}><Cart x={0} y={0} s={0.6} /></div>
        <Source text="Inman & McAlister, JMR 1994 · Breugelmans & Liu-Thompkins, Marketing Letters 2017" f={f} at={tStud} y={1290} />
        <Badge text="شكل توضيحي" s={pop(f, tDead + 6, 9) * 0.75} x={700} y={420} size={36} rot={3} bg={C.navy3} fg={C.white} />
        <div style={{position: 'absolute', opacity: bump(f, tEnds + 3, 10) * 0.5, inset: 0, background: `radial-gradient(circle at 80% 45%, ${C.red}, transparent 40%)`}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tAsk = wf('payoff', 'اسأل');
  const tWould = wf('payoff', 'سأشتريه');
  const tNo = wf('payoff', 'بلا');
  const tIf = wf('payoff', 'إن');
  const tYes = wf('payoff', 'نعم');
  const tUse = wf('payoff', 'فاستعملها');
  const qS = pop(f, Math.min(tAsk - 3, 4), 9);
  const noS = pop(f, tNo + 4, 9);
  const yesS = pop(f, tYes - 3, 9);
  const apply = lerp(f, [tUse - 2, tUse + 12], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05}>
        {/* the question card */}
        <div style={{position: 'absolute', left: 70, right: 70, top: 280, height: 220, borderRadius: 36, background: C.white, scale: String(qS), opacity: Math.min(1, qS * 1.6), boxShadow: '0 30px 60px rgba(0,0,0,0.5)', rotate: `${-1 + Math.sin(f / 18)}deg`}}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, color: C.navy, textAlign: 'center', lineHeight: 1.3, padding: '0 30px'}}>
            هل كنتُ سأشتريه <span style={{color: KEY2, margin: '0 14px'}}>بلا نقاط؟</span>
          </div>
        </div>
        {/* Sami with the shirt, thinking */}
        {(() => {
          const lift = lerp(f, [tWould - 6, tWould + 8], [0, 1], inOut) * (1 - lerp(f, [tIf - 4, tIf + 8], [0, 1], inOut));
          const arm = 1.6 - 0.5 * lift;
          const [hx, hy] = hand(420, 660, 0.9, arm);
          return <>
            <Sami f={f} x={420} y={660} s={0.9} arm={arm} nod={0.2 * bump(f, tWould, 12)} surprise={0.5 * bump(f, tAsk + 4, 12)} />
            <Shirt x={hx} y={hy - 10} s={0.55 + 0.25 * lift} rot={Math.sin(f / 9) * 5} />
            <div style={{position: 'absolute', left: 300, top: 520, fontFamily: AR, fontWeight: 1000, fontSize: 110, color: C.gold, scale: String(pop(f, tAsk - 2, 8) * (1 - lerp(f, [tWould, tWould + 8], [0, 1]))), textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>؟</div>
          </>;
        })()}
        {/* two answers, aligned: right = yes → use them; left = no → let them go */}
        <Card x={600} y={1000} w={400} h={300} s={yesS} glow={bump(f, tUse + 4, 12)} color="#1e5a3c">
          <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white}}>نعم ← استعملها</div>
          <StarCoin x={110 + 150 * apply} y={205} r={50} v="" ring={0} s={1 - 0.3 * apply} />
          <Check x={270} y={160} s={pop(f, tUse + 6, 9)} size={90} />
        </Card>
        <Card x={80} y={1000} w={400} h={300} s={noS} dim={0.1} color="#4a2330">
          <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white}}>لا ← اتركها</div>
          <Wallet x={200} y={200} w={170} f={f} out={0} />
        </Card>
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
        <Wallet x={340} y={760} w={300} f={f} out={0} rot={-4 + Math.sin(f / 14) * 2} />
        <Check x={430} y={600} s={pop(f, 8, 9)} size={100} />
        <StarCoin x={760} y={720} r={90} v="5" ring={lerp(f, [0, d], [0.15, 0])} o={1 - 0.6 * lerp(f, [0, d], [0, 1])} />
        <Sami f={f} x={540} y={900} s={0.62} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} />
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

export const Ep21Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={3} />
    <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['خمسة', 'وثلاثين', 'تنتهي', 'الليلة', 'بأربعين', 'أكثر', 'اللعبة', 'كبيرة', 'بعض', 'قبل', 'بلا', 'نعم']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    </Sequence>
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
