import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep29_scenes.json';

// الفخ المالي — EP29 «قرضُ سامي مئة، ورسومُه خمسةَ عشرَ كلَّ أسبوعين…» (short-term loan rollovers: fees repeat, principal stays).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip, hand) reused from the pilot/EP22–EP28; all EP29 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep29Frames = Math.ceil(timing.duration * FPS);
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

/* ---------- EP29 objects: phone loan offer, broken car, repair bill, wallet, fee blocks, loan/fee columns, report ---------- */
const KEY = '#3b1f5c';   // EP29 key colour: violet (EP28 cobalt, EP27 wine, EP26 rust, EP25 teal)
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const RX = 800, LX = 280; // right = the loan (read first in RTL), left = the fee

/** Plan card: Arabic title band, big LTR figure, Arabic word under it (digits never inside Arabic text). */
const Plan: React.FC<{x: number; y: number; w?: number; title: string; main: string; sub: string; tone?: 'gold' | 'white'; s?: number; glow?: number; dim?: number; rot?: number}> = ({x, y, w = 330, title, main, sub, tone = 'gold', s = 1, glow = 0, dim = 0, rot = 0}) => {
  const k = w / 380;
  const bg = tone === 'gold' ? C.gold : C.white;
  const edge = tone === 'gold' ? C.goldD : '#9aa6b2';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 300 * k, scale: String(s), opacity: Math.min(1, s * 1.6) * (1 - 0.55 * dim), rotate: `${rot}deg`}}>
      <div style={{position: 'absolute', left: 12 * k, top: 16 * k, width: w, height: 300 * k, borderRadius: 34 * k, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 34 * k, background: bg, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${bg}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 78 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 42 * k, color: bg}}>{title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 92 * k, textAlign: 'center'}}><Num v={main} size={150 * k} color={tone === 'gold' ? C.navy : C.redD} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 234 * k, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: (sub.length > 8 ? 36 : 44) * k, color: tone === 'gold' ? C.navy : C.redD, whiteSpace: 'nowrap'}}>{sub}</div>
      </div>
    </div>
  );
};
const LoanCard: React.FC<Omit<React.ComponentProps<typeof Plan>, 'title' | 'main' | 'sub'>> = (p) => <Plan title="القرض" main="100" sub="قرض سريع" {...p} />;
const FeeCard: React.FC<Omit<React.ComponentProps<typeof Plan>, 'title' | 'main' | 'sub'>> = (p) => <Plan title="الرسوم" main="15" sub="كل أسبوعين" tone="white" {...p} />;

/** Rate box: LTR formula built term by term. terms: [text, progress, colour?]. */
const Rate: React.FC<{x: number; y: number; s: number; terms: [string, number, string?][]; size?: number; bg?: string}> = ({x, y, s, terms, size = 92, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 460, width: 920, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{display: 'inline-flex', direction: 'ltr', alignItems: 'center', gap: 22, background: bg, borderRadius: 30, padding: '10px 34px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p, col], i) => <span key={i} style={{display: p < 0.02 ? 'none' : 'inline-block', scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.6)}}><Num v={t} size={size} color={col ?? C.navy} /></span>)}
    </div>
  </div>
);

/** Phone showing an instant-loan offer: amount + one green button. */
const Phone: React.FC<{x: number; y: number; s?: number; rot?: number; press?: number; grey?: number; glow?: number; o?: number}> = ({x, y, s = 1, rot = 0, press = 0, grey = 0, glow = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - 115, top: y - 210, width: 230, height: 420, scale: String(s), rotate: `${rot}deg`, opacity: o * Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 10, top: 12, width: 230, height: 420, borderRadius: 40, background: '#05090d'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#0c131b', border: '6px solid #34465a', boxShadow: `0 24px 50px rgba(0,0,0,0.55), 0 0 ${70 * glow}px ${C.gold}`}}>
      <div style={{position: 'absolute', left: 12, right: 12, top: 16, bottom: 16, borderRadius: 30, background: `linear-gradient(180deg, ${KEY}, ${C.navy2})`, overflow: 'hidden', filter: grey > 0.01 ? `grayscale(${grey})` : undefined}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 34, color: C.gold}}>قرض فوري</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center'}}><Num v="100" size={104} color={C.white} /></div>
        <div style={{position: 'absolute', left: 30, right: 30, top: 228, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.18)'}} />
        <div style={{position: 'absolute', left: 30, right: 70, top: 248, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.12)'}} />
        <div style={{position: 'absolute', left: 26, right: 26, top: 290, height: 70, borderRadius: 35, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(1 - 0.12 * press), boxShadow: `0 0 ${30 * (1 - grey)}px ${C.green}88`, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 40, color: C.white}}>اقترض</div>
      </div>
    </div>
  </div>
);

/** Side-view hatchback with raised bonnet and smoke. */
const Car: React.FC<{f: number; x: number; y: number; s?: number; smoke?: number; shake?: number; o?: number}> = ({f, x, y, s = 1, smoke = 0, shake = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - 230, top: y - 150, width: 460, height: 300, scale: String(s), opacity: o, translate: `${Math.sin(f * 2.3) * 6 * shake}px ${Math.cos(f * 3.1) * 3 * shake}px`}}>
    <svg width={460} height={300} viewBox="0 0 460 300" style={{overflow: 'visible'}}>
      <ellipse cx={230} cy={272} rx={210} ry={18} fill="#000" opacity={0.35} />
      <path d="M 30 230 L 30 170 Q 34 140 70 134 L 130 128 L 180 74 Q 196 58 222 58 L 330 58 Q 356 58 372 80 L 410 132 Q 440 140 440 172 L 440 230 Z" fill="#9b2c2c" />
      <path d="M 30 196 L 440 196 L 440 230 L 30 230 Z" fill="#7a2222" />
      <path d="M 196 80 Q 206 70 224 70 L 268 70 L 268 126 L 160 126 Z" fill="#9fd0ea" opacity={0.85} />
      <path d="M 282 70 L 326 70 Q 346 70 358 86 L 388 126 L 282 126 Z" fill="#9fd0ea" opacity={0.85} />
      <rect x={34} y={160} width={26} height={16} rx={6} fill={C.gold} />
      <path d={`M 40 132 L ${140 - 20 * smoke} ${132 - 70 * smoke}`} stroke="#5e1b1b" strokeWidth={12} strokeLinecap="round" />
      {[[110, 230], [360, 230]].map(([cx, cy], i) => (
        <g key={i}><circle cx={cx} cy={cy} r={42} fill="#11161c" /><circle cx={cx} cy={cy} r={18} fill="#6c7a89" /></g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((f * 0.9 + i * 13) % 60) / 60;
        return <circle key={i} cx={80 + Math.sin(i * 2 + f / 9) * 18} cy={128 - p * 170} r={22 + p * 40} fill="#c9d1d9" opacity={smoke * (1 - p) * 0.55} />;
      })}
    </svg>
  </div>
);

/** Repair bill (receipt) with a big LTR amount. */
const Bill: React.FC<{x: number; y: number; s?: number; rot?: number; paid?: number}> = ({x, y, s = 1, rot = 6, paid = 0}) => (
  <div style={{position: 'absolute', left: x - 120, top: y - 150, width: 240, height: 300, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, background: C.white, borderRadius: '14px 14px 0 0', boxShadow: '0 18px 36px rgba(0,0,0,0.5)', clipPath: 'polygon(0 0,100% 0,100% 94%,92% 100%,83% 94%,75% 100%,67% 94%,58% 100%,50% 94%,42% 100%,33% 94%,25% 100%,17% 94%,8% 100%,0 94%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 30, color: C.navy, whiteSpace: 'nowrap'}}>فاتورة الإصلاح</div>
      {[86, 108, 130].map((t, i) => <div key={i} style={{position: 'absolute', left: 28, right: 28 + i * 30, top: t, height: 7, borderRadius: 4, background: '#c9d1d9'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center'}}><Num v="100" size={96} color={C.redD} /></div>
    </div>
    <div style={{position: 'absolute', left: 30, top: 236, rotate: '-10deg', opacity: paid, scale: String(2 - paid)}}><span style={{display: 'inline-block', border: `6px solid ${C.green}`, color: C.green, fontFamily: AR, fontWeight: 1000, fontSize: 46, borderRadius: 14, padding: '0 16px', background: 'rgba(245,245,245,0.9)', direction: 'rtl'}}>مدفوعة</span></div>
  </div>
);

/** Wallet that opens empty: only dust comes out. */
const Wallet: React.FC<{f: number; x: number; y: number; s?: number; open?: number; o?: number}> = ({f, x, y, s = 1, open = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - 120, top: y - 80, width: 240, height: 160, scale: String(s), opacity: o * Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 8, top: 12, width: 240, height: 150, borderRadius: 22, background: '#3c2414'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: 'linear-gradient(160deg, #8a5a32, #5b371b)', boxShadow: '0 16px 30px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', left: 14, right: 14, top: 14, height: 70 * open, borderRadius: 12, background: '#1b120b', opacity: open}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 80, borderRadius: '22px 22px 10px 10px', background: 'linear-gradient(180deg, #9c6a3d, #6e4424)', transformOrigin: '50% 0', transform: `perspective(500px) rotateX(${-150 * open}deg)`}} />
      <div style={{position: 'absolute', right: 20, top: 66, width: 40, height: 26, borderRadius: 8, background: C.gold, opacity: 1 - open}} />
    </div>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const p = ((f + i * 9) % 50) / 50;
      return <div key={i} style={{position: 'absolute', left: 50 + i * 28 + Math.sin(f / 7 + i) * 10, top: 20 - p * 120, width: 9, height: 9, borderRadius: 5, background: '#b9a58f', opacity: open * (1 - p) * 0.8}} />;
    })}
  </div>
);

/* loan vs fee columns, aligned on one floor. 100 → 520 px; one fee of 15 → 78 px. */
const BB = 1225, U = 5.2, LCX = 790, FCX = 290, CWID = 200;
const FeeBlock: React.FC<{x: number; y: number; w?: number; glow?: number; red?: number; o?: number}> = ({x, y, w = CWID, glow = 0, red = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 15 * U - 6, opacity: o}}>
    <div style={{position: 'absolute', left: 8, top: 8, width: w, height: 15 * U - 6, borderRadius: 14, background: red > 0.5 ? C.redD : C.goldD}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: red > 0.5 ? C.red : C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${40 * glow}px ${red > 0.5 ? C.red : C.gold}`}}>
      <Num v="15" size={52} color={red > 0.5 ? C.white : C.navy} />
    </div>
  </div>
);
const Columns: React.FC<{f: number; drop: (i: number) => number; n?: number; loanPulse?: number; loanRed?: number; line?: number; cross?: number; stamp?: number; o?: number}> = ({f, drop, n = 7, loanPulse = 0, loanRed = 0, line = 1, cross = 0, stamp = 0, o = 1}) => {
  const LH = 100 * U;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* floor plates */}
      {[LCX, FCX].map((cx, i) => <div key={i} style={{position: 'absolute', left: cx - CWID / 2 - 20, top: BB - 4, width: CWID + 40, height: 14, borderRadius: 7, background: C.navy3}} />)}
      {/* loan bar: fixed 100 */}
      <div style={{position: 'absolute', left: LCX - CWID / 2, top: BB - LH, width: CWID, height: LH, scale: String(1 + 0.05 * loanPulse), transformOrigin: '50% 100%'}}>
        <div style={{position: 'absolute', left: 10, top: 10, width: CWID, height: LH, borderRadius: '22px 22px 6px 6px', background: '#9aa6b2'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '22px 22px 6px 6px', background: `linear-gradient(90deg, ${C.white}, #d5dce3)`, boxShadow: `0 0 ${50 * loanRed}px ${C.red}`, border: `${Math.round(8 * loanRed)}px solid ${C.red}`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center'}}><Num v="100" size={96} color={C.navy} /></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: LCX - 150, width: 300, top: BB + 14, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.white}}>القرض</div>
      <div style={{position: 'absolute', left: FCX - 150, width: 300, top: BB + 14, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.gold}}>الرسوم</div>
      {/* fee stack */}
      {Array.from({length: n}).map((_, i) => {
        const p = drop(i);
        if (p < 0.01) return null;
        const top = BB - (i + 1) * 15 * U + 3;
        return <FeeBlock key={i} x={FCX} y={top - (1 - Math.min(1, p)) * 280} o={Math.min(1, p * 3)} glow={bump(p * 20, 20, 6)} red={cross > 0.5 ? 1 : 0} />;
      })}
      {/* 100 line across both columns */}
      <div style={{position: 'absolute', left: FCX - CWID / 2 - 30, width: LCX - FCX + CWID + 60, top: BB - LH - 3, height: 0, borderTop: `6px dashed ${cross > 0.5 ? C.red : C.gold}`, opacity: 0.85 * line}} />
      {/* extension stamp on the loan bar */}
      <div style={{position: 'absolute', left: LCX - 120, top: BB - LH + 200, rotate: '-10deg', scale: String(stamp > 0.01 ? 2 - Math.min(1, stamp) : 0), opacity: Math.min(1, stamp * 1.6)}}>
        <span style={{display: 'inline-block', border: `7px solid ${C.red}`, color: C.red, fontFamily: AR, fontWeight: 1000, fontSize: 56, borderRadius: 16, padding: '0 20px', background: 'rgba(245,245,245,0.92)', direction: 'rtl', whiteSpace: 'nowrap'}}>تمديد</span>
      </div>
    </div>
  );
};

/** Small loan card for the evidence row. state 0 = neutral, renewed (red loop) or repaid (green check). */
const MiniLoan: React.FC<{x: number; y: number; s: number; renew: number; repaid: number; f: number}> = ({x, y, s, renew, repaid, f}) => (
  <div style={{position: 'absolute', left: x - 82, top: y - 105, width: 164, height: 210, scale: String(s * (1 + 0.12 * bump(renew * 20, 20, 5) + 0.12 * bump(repaid * 20, 20, 5))), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 8, top: 10, width: 164, height: 210, borderRadius: 22, background: renew > 0.5 ? C.redD : repaid > 0.5 ? '#1f6e40' : '#9aa6b2'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 22, background: renew > 0.5 ? '#ffd9d9' : repaid > 0.5 ? '#dff3e7' : C.white, overflow: 'hidden', boxShadow: '0 16px 30px rgba(0,0,0,0.45)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 52, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 30, color: C.gold}}>قرض</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}><Num v="100" size={60} color={C.navy} /></div>
    </div>
    {renew > 0.01 && (
      <svg width={110} height={110} viewBox="-55 -55 110 110" style={{position: 'absolute', left: 27, top: 120, scale: String(Math.min(1, renew)), rotate: `${f * 6}deg`}}>
        <circle r={44} fill={C.red} />
        <path d="M -22 -10 A 24 24 0 1 1 -14 18" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M -34 -20 L -20 -4 L -8 -22 Z" fill={C.white} />
      </svg>
    )}
    {repaid > 0.01 && <div style={{position: 'absolute', left: 32, top: 125, width: 100, height: 100, borderRadius: 50, background: C.green, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(Math.min(1, repaid))}}>✓</div>}
  </div>
);

/** 14-day strip (two weeks). fill: 0..14 days passed; due marks day 14. */
const TwoWeeks: React.FC<{x: number; y: number; s?: number; fill: number; due?: number; o?: number}> = ({x, y, s = 1, fill, due = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - 470, top: y, width: 940, height: 150, scale: String(s), opacity: o * Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'rgba(16,24,32,0.8)', border: `4px solid ${C.navy3}`}} />
    {Array.from({length: 14}).map((_, i) => {
      const col = i % 7, row = Math.floor(i / 7);
      const on = fill > i + 0.5;
      const last = i === 13;
      return <div key={i} style={{position: 'absolute', right: 26 + col * 128, top: 16 + row * 64, width: 112, height: 54, borderRadius: 12, background: last && due > 0.01 ? C.red : on ? '#46356a' : C.navy2, border: last ? `4px solid ${due > 0.01 ? C.white : C.gold}` : '3px solid rgba(255,255,255,0.08)', scale: String(1 + 0.25 * bump(fill * 10, i * 10 + 5, 6) + (last ? 0.2 * bump(due * 20, 20, 6) : 0))}} />;
    })}
  </div>
);

/** Report folder (evidence). */
const Report: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = -4}) => (
  <div style={{position: 'absolute', left: x - 150, top: y - 100, width: 300, height: 200, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 10, top: 12, width: 300, height: 200, borderRadius: 18, background: '#8f7a3a'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(160deg, #f3e2a6, #d9c27a)', boxShadow: '0 18px 36px rgba(0,0,0,0.5)'}}>
      <svg width={90} height={100} viewBox="-45 -50 90 100" style={{position: 'absolute', left: 22, top: 40}}><path d="M 0 -44 L 38 -30 L 34 12 Q 26 36 0 46 Q -26 36 -34 12 L -38 -30 Z" fill={KEY} /><path d="M -16 2 L -4 14 L 18 -12" stroke={C.gold} strokeWidth={8} fill="none" strokeLinecap="round" /></svg>
      {[50, 80, 110].map((t, i) => <div key={i} style={{position: 'absolute', left: 130, right: 24 + i * 22, top: t, height: 9, borderRadius: 5, background: '#8f7a3a'}} />)}
      <div style={{position: 'absolute', left: 130, right: 20, top: 134}}><Num v="2014" size={46} color={C.navy} /></div>
    </div>
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t100 = wf('hook', 'مئة');
  const t15 = wf('hook', 'خمسة');
  const tWeeks = wf('hook', 'أسبوعين');
  const tWhen = wf('hook', 'متى');
  const tExceed = wf('hook', 'تتجاوز');
  const tLoan = wf('hook', 'القرض');
  const p1 = bump(f, 2, 8) + 0.9 * bump(f, t100 + 4, 8) + 0.6 * bump(f, tLoan + 4, 8);
  const p2 = bump(f, t15 + 3, 8) + 0.6 * bump(f, tWeeks + 3, 8);
  const look = f < t15 ? 1 : f < tWhen ? -1 : f < tLoan ? -1 : 1;
  const q = pop(f, tWhen - 2, 9);
  const arm = 0.62;
  const loop = pop(f, tWeeks - 2, 9);
  const nudge = lerp(f, [tExceed - 2, tExceed + 10], [0, 1], inOut) * (1 - lerp(f, [tLoan + 6, tLoan + 16], [0, 1]));
  if (POSE === 'A') {
    const sx = 540, sy = 640, ss = 1.38;
    const [hx, hy] = hand(sx, sy, ss, arm);
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <Car f={f} x={190} y={1150} s={0.85} smoke={1} o={0.7} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <LoanCard x={RX} y={250 + lerp(f, [0, 8], [30, 0])} s={1 + 0.12 * Math.min(1, p1)} rot={-3} glow={0.5 * Math.min(1, p1)} />
          <FeeCard x={LX + 60 * nudge} y={250 + lerp(f, [0, 8], [50, 0])} s={1 + 0.12 * Math.min(1, p2)} rot={3} glow={0.5 * Math.min(1, p2)} />
          {/* repeating loop under the fee card on «كل أسبوعين» */}
          <svg width={110} height={110} viewBox="-55 -55 110 110" style={{position: 'absolute', left: LX - 55, top: 520, scale: String(loop), rotate: `${f * 8}deg`, opacity: Math.min(1, loop * 1.6)}}>
            <circle r={46} fill={C.red} />
            <path d="M -22 -10 A 24 24 0 1 1 -14 18" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M -34 -20 L -20 -4 L -8 -22 Z" fill={C.white} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 310, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}><span style={{display: 'inline-block', width: 130, height: 130, borderRadius: 65, background: C.navy, border: `6px solid ${C.gold}`, lineHeight: '130px'}}><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 104, color: C.gold}}>؟</span></span></div>
          <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.35 + 0.45 * bump(f, t15 + 2, 12)} nod={0.08 * bump(f, tLoan, 10)} arm={arm} />
          <Phone x={hx + 30} y={hy + 30} s={0.72 * (1 + 0.1 * bump(f, t100 + 4, 8))} rot={-8 + Math.sin(f / 10) * 2} glow={0.5 * bump(f, t100 + 4, 10)} />
        </Cam>
      </AbsoluteFill>
    );
  }
  const sx = 300, sy = 600, ss = 1.35;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[620, 560]} tint={KEY} />
      <Car f={f} x={820} y={1150} s={0.85} smoke={1} o={0.7} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={1} surprise={0.4} arm={arm} />
        <Phone x={hx + 30} y={hy + 30} s={0.72} rot={-8} />
        <LoanCard x={810} y={260} s={1 + 0.12 * Math.min(1, p1)} rot={-3} />
        <FeeCard x={810} y={620} s={1 + 0.12 * Math.min(1, p2)} rot={3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBroke = wf('situation', 'تعطلت');
  const tCar = wf('situation', 'سيارته');
  const tAfter = wf('situation', 'وبعد');
  const tWeeks = wf('situation', 'أسبوعين');
  const tRepay = wf('situation', 'يرد');
  const t100 = wf('situation', 'مئة');
  const t15 = wf('situation', 'وخمسة');
  const tOnce = wf('situation', 'دفعة');
  const tOne = wf('situation', 'واحدة');
  const smoke = lerp(f, [tBroke - 4, tBroke + 6], [0.25, 1]);
  const shake = bump(f, tBroke + 2, 10);
  const bill = pop(f, tCar - 2, 9);
  const coins = (i: number) => lerp(f, [3 + i * 4, 18 + i * 4], [0, 1], inOut);
  const paid = pop(f, 26, 10);
  const strip = pop(f, tAfter - 4, 9);
  const fill = lerp(f, [tAfter, tWeeks + 10], [0, 14]);
  const rate = pop(f, tRepay - 3, 9);
  const terms: [string, number, string?][] = [['100', pop(f, t100 - 1, 9)], ['+', pop(f, t15 - 2, 9), C.grey], ['15', pop(f, t15 + 2, 9), C.redD], ['=', pop(f, tOnce - 6, 9), C.grey], ['115', pop(f, tOnce - 1, 9), C.red]];
  const stamp = pop(f, tOne - 3, 9);
  const sx = 800, sy = 800, ss = 0.82;
  const [hx, hy] = hand(sx, sy, ss, 0.55);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[540, 820]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <Car f={f} x={300} y={1120} s={1.05} smoke={smoke} shake={shake} />
        <Bill x={290} y={760} s={bill} rot={-6} paid={paid} />
        {[0, 1, 2].map((i) => {
          const p = coins(i);
          if (p <= 0 || p >= 1) return null;
          return <Coin key={i} x={lerp(p, [0, 1], [hx, 330])} y={lerp(p, [0, 1], [hy, 760]) - 120 * Math.sin(Math.PI * p)} r={26} />;
        })}
        <TwoWeeks x={540} y={270} s={strip} fill={fill} due={pop(f, tRepay - 2, 9)} />
        <Rate x={540} y={460} s={rate * (1 + 0.08 * bump(f, tOnce + 4, 8))} terms={terms} size={96} />
        <Stamp text="دفعة واحدة" s={stamp} x={330} y={600} rot={-6} size={66} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tAfter ? -1 : 0} surprise={0.6 * bump(f, tOnce + 2, 14)} arm={0.55} />
        <Phone x={hx + 18} y={hy + 18} s={0.45} rot={-8} />
        <Source text="مثال افتراضي" f={f} at={2} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNo = wf('choice', 'يملكها');
  const tPaid = wf('choice', 'فدفع');
  const tAlone = wf('choice', 'وحدها');
  const tExt = wf('choice', 'ومدد');
  const tRep = wf('choice', 'تكرر');
  const tThat = wf('choice', 'ذلك');
  const tHow = wf('choice', 'كم');
  const tTimes = wf('choice', 'مرة');
  const wal = pop(f, 0, 10);
  const open = lerp(f, [tNo - 4, tNo + 8], [0, 1], inOut);
  const walOut = lerp(f, [tPaid + 4, tPaid + 14], [0, 1], inOut);
  const drop = (i: number) => (i === 0 ? pop(f, tAlone - 4, 12) : i === 1 ? pop(f, tThat - 4, 12) : 0);
  const stamp = pop(f, tExt, 9) * (1 - lerp(f, [tRep - 2, tRep + 6], [0, 1]));
  const terms: [string, number, string?][] = f < tThat - 4
    ? [['15', pop(f, tAlone - 4, 9), C.redD]]
    : [['15', 1, C.redD], ['×', pop(f, tThat - 4, 9), C.grey], ['2', pop(f, tThat - 2, 9), C.navy], ['=', pop(f, tThat + 2, 9), C.grey], ['30', pop(f, tThat + 5, 9), C.red]];
  const optAt = tTimes + 8; // only after the question is finished
  const opts = ['4', '6', '8'];
  const sx = 540, sy = BB - 505 * 0.8, ss = 0.8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Rate x={540} y={300} s={pop(f, tAlone - 6, 9)} terms={terms} size={100} />
        <Columns f={f} drop={drop} n={2} stamp={stamp} line={fadeIn(f, tHow - 4, 8)} />
        <div style={{position: 'absolute', left: FCX - 40, top: BB - 100 * U - 110, scale: String(pop(f, tHow, 9)), opacity: Math.min(1, pop(f, tHow, 9) * 1.6)}}><span style={{display: 'inline-block', width: 90, height: 90, borderRadius: 45, background: C.navy, border: `5px solid ${C.gold}`, lineHeight: '90px', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.gold}}>؟</span></div>
        {/* options: how many renewals? */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 40, direction: 'rtl'}}>
          {opts.map((o, i) => {
            const p = pop(f, optAt + i * 3, 9);
            return <span key={i} style={{display: 'inline-flex', alignItems: 'center', gap: 6, scale: String(p * (1 + 0.1 * bump(f, optAt + i * 3 + 4, 6))), opacity: Math.min(1, p * 1.6), background: C.navy2, border: `5px solid ${C.gold}`, borderRadius: 26, padding: '4px 26px'}}><Num v={o} size={78} color={C.gold} /><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 60, color: C.white}}>؟</span></span>;
          })}
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tAlone ? 0 : f < tExt ? -1 : f < tHow ? 1 : -1} tired={0.6 * open * (1 - walOut)} surprise={0.5 * bump(f, tHow + 2, 12)} arm={0} />
        <Wallet f={f} x={sx} y={sy + 230 * ss} s={0.62 * wal * (1 - walOut)} open={open} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSix = wf('reveal', 'ست');
  const tSeven = wf('reveal', 'سبع');
  const tFees = wf('reveal', 'رسوم');
  const t100 = wf('reveal', 'مئة');
  const t105 = wf('reveal', 'وخمسة');
  const tStill = wf('reveal', 'والمئة');
  const tOn = wf('reveal', 'عليه');
  const at = (i: number) => (i < 2 ? -40 : lerp(i, [2, 6], [tSix - 3, tFees + 2]));
  const drop = (i: number) => pop(f, at(i), 12);
  const nNow = [0, 1, 2, 3, 4, 5, 6].filter((i) => f > at(i) + 2).length;
  const cross = f > at(6) + 4 ? 1 : 0;
  const land = bump(f, t105 + 3, 8);
  const shake = land * Math.sin(f * 2.6) * 9;
  const loanRed = lerp(f, [tStill - 2, tStill + 8], [0, 1]);
  const terms: [string, number, string?][] = [['15', 1, C.redD], ['×', 1, C.grey], [String(Math.max(2, nNow)), 1 + 0.2 * bump(f, at(Math.max(2, nNow - 1)) + 3, 6), C.navy], ['=', pop(f, t100 - 4, 9), C.grey], [f < t100 - 1 ? '' : '105', pop(f, t100 - 1, 9) * (1 + 0.2 * land), C.red]];
  const sx = 540, sy = BB - 505 * 0.8, ss = 0.8;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05} y={[0, 30]} origin="50% 70%">
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Rate x={540} y={300} s={1} terms={terms} size={100} bg={cross ? '#ffe5e5' : C.white} />
          <Columns f={f} drop={drop} n={7} cross={cross} loanRed={loanRed} loanPulse={bump(f, tStill + 4, 10)} />
          <Chip x={FCX} y={BB - 100 * U - 150} s={pop(f, t105 + 2, 9)} v="> 100" size={64} rot={-5} />
          <Badge text="ما زالت عليه" s={pop(f, tStill + 2, 9) * (1 + 0.1 * bump(f, tOn + 4, 8))} x={LCX - 290} y={BB - 100 * U - 200} size={50} bg={C.red} fg={C.white} rot={4} />
          <Sami f={f} x={sx} y={sy} s={ss} look={f < tStill ? -1 : 1} surprise={0.95 * fadeIn(f, t105 - 2, 6)} nod={0.12 * bump(f, tOn + 6, 10)} />
          <Source text="15 × 6 = 90 < 100 · 15 × 7 = 105 > 100" f={f} at={t105} y={1300} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFound = wf('evidence', 'ووجدت');
  const tUS = wf('evidence', 'أمريكية');
  const tFour = wf('evidence', 'أربعة');
  const tEvery = wf('evidence', 'كل');
  const tFive = wf('evidence', 'خمسة');
  const tLoans = wf('evidence', 'قروض');
  const tRenew = wf('evidence', 'تجدد');
  const tWeeks = wf('evidence', 'أسبوعين');
  const rep = pop(f, tFound - 2, 10);
  const XS = [880, 710, 540, 370, 200];
  const card = (i: number) => pop(f, tFound + 4 + i * 2.5, 10);
  const renew = (i: number) => (i < 4 ? pop(f, lerp(i, [0, 3], [tFour - 2, tFive - 2]), 9) : 0);
  const repaid = pop(f, tLoans, 9);
  const big = pop(f, tFour - 2, 9);
  const clock = pop(f, tRenew - 2, 9);
  const sweep = lerp(f, [tRenew, tWeeks + 14], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint={KEY} />
      <Cam d={d} from={1.04} to={1.0}>
        <Report x={540} y={330} s={rep * (1 + 0.08 * bump(f, tUS + 4, 8))} />
        {XS.map((x, i) => <MiniLoan key={i} f={f} x={x} y={620} s={card(i) * 0.95} renew={renew(i)} repaid={i === 4 ? repaid : 0} />)}
        {/* 4 of 5 */}
        <div style={{position: 'absolute', left: 0, width: 640, top: 770, textAlign: 'center', direction: 'rtl', scale: String(big * (1 + 0.12 * bump(f, tFive + 4, 8))), opacity: Math.min(1, big * 1.6)}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 22, background: C.red, border: `6px solid ${C.white}`, borderRadius: 30, padding: '4px 36px', boxShadow: `0 0 40px ${C.red}88`}}>
            <Num v="4" size={110} color={C.white} />
            <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 72, color: C.white}}>من</span>
            <Num v="5" size={110} color={C.white} style={{opacity: fadeIn(f, tFive - 2, 6)}} />
          </span>
        </div>
        {/* two-week clock */}
        <div style={{position: 'absolute', left: 120, top: 950, width: 220, height: 220, scale: String(clock), opacity: Math.min(1, clock * 1.6)}}>
          <svg width={220} height={220} viewBox="-110 -110 220 220">
            <circle r={96} fill={C.navy2} stroke={C.gold} strokeWidth={8} />
            <path d={`M 0 0 L 0 -86 A 86 86 0 ${sweep > 0.5 ? 1 : 0} 1 ${86 * Math.sin(sweep * 2 * Math.PI)} ${-86 * Math.cos(sweep * 2 * Math.PI)} Z`} fill={C.red} opacity={0.85} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}><Num v="14" size={72} color={C.white} /></div>
        </div>
        <div style={{position: 'absolute', left: 90, width: 280, top: 1178, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white, opacity: clock}}>يومًا</div>
        <Sami f={f} x={830} y={1240 - 505 * 0.78} s={0.78} look={f < tFour ? 0 : -1} surprise={0.7 * fadeIn(f, tFour, 6)} nod={0.1 * bump(f, tWeeks, 10)} />
        <Source text="CFPB (US Consumer Financial Protection Bureau) · 25 Mar 2014 · payday loans" f={f} at={tFound} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const tDue = wf('mechanism', 'يستحق');
  const tFull = wf('mechanism', 'كاملا');
  const tOnce = wf('mechanism', 'دفعة');
  const tWho = wf('mechanism', 'ومن');
  const t100 = wf('mechanism', 'المئة');
  const tToday = wf('mechanism', 'اليوم');
  const tMore = wf('mechanism', 'أكثر');
  const tWeeks = wf('mechanism', 'أسبوعين');
  const strip = pop(f, tSecret + 2, 9);
  const slam = lerp(f, [tFull - 6, tFull + 2], [0, 1]);
  const hit = bump(f, tFull + 3, 8);
  const half2 = lerp(f, [tWho - 6, tWho + 6], [0, 1], inOut);
  const tag100 = pop(f, t100 - 2, 9);
  const tag115 = pop(f, tMore - 2, 9);
  const open = lerp(f, [tToday - 4, tToday + 8], [0, 1], inOut);
  const sx = 540, ss = 0.9, sy = 1240 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 640]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9) * (1 - lerp(f, [tWho - 8, tWho - 2], [0, 1]))} y={262} size={70} rot={-3} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${hit * Math.sin(f * 2.6) * 8}px 0px`, opacity: 1 - half2, scale: String(1 - 0.1 * half2), transformOrigin: '50% 20%'}}>
          <TwoWeeks x={540} y={420} s={strip} fill={lerp(f, [tSecret, tDue + 10], [0, 13])} due={slam} />
          {/* 115 block slams onto day 14 */}
          <div style={{position: 'absolute', left: 90, top: lerp(slam, [0, 1], [180, 580]), opacity: Math.min(1, slam * 3)}}>
            <span style={{display: 'inline-block', background: C.red, border: `6px solid ${C.white}`, borderRadius: 26, padding: '4px 30px', boxShadow: `0 0 ${50 * hit}px ${C.red}`}}><Num v="115" size={110} color={C.white} /></span>
          </div>
          <Stamp text="دفعة واحدة" s={pop(f, tOnce - 2, 9)} x={450} y={620} rot={-5} size={66} />
        </div>
        {/* today vs in two weeks, aligned */}
        <div style={{position: 'absolute', inset: 0, opacity: half2}}>
          <Label text="اليوم" x={600} w={400} y={300} s={tag100} size={60} color={C.white} />
          <Tag v="100" w={330} style={{left: 640, top: 400, opacity: Math.min(1, tag100 * 1.6), scale: String(tag100)}} color={C.white} edge="#9aa6b2" />
          <Label text="بعد أسبوعين" x={80} w={420} y={300} s={tag115} size={60} color={C.gold} />
          <Tag v="115" w={380} style={{left: 110, top: 390, opacity: Math.min(1, tag115 * 1.6), scale: String(tag115 * (1 + 0.1 * bump(f, tWeeks + 4, 8)))}} color={C.red} ink={C.white} edge={C.redD} />
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={half2 > 0.5 ? (f < tMore ? 1 : -1) : -1} tired={0.55 * open} surprise={0.5 * bump(f, tFull + 4, 12)} arm={0.5 * half2} />
        <Wallet f={f} x={hand(sx, sy, ss, 0.5 * half2)[0] + 30} y={hand(sx, sy, ss, 0.5 * half2)[1]} s={0.75 * half2} open={open} />
        <Source text="CFPB 2014: only 15% of borrowers repay when due without re-borrowing within 14 days" f={f} at={tWho} y={1300} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tAsk = wf('payoff', 'اسأل');
  const tCan = wf('payoff', 'أستطيع');
  const tAll = wf('payoff', 'كله');
  const tDate = wf('payoff', 'موعده');
  const tElse = wf('payoff', 'وإلا');
  const tRepeat = wf('payoff', 'ستتكرر');
  const ph = pop(f, tBefore - 4, 10);
  const reach = lerp(f, [tBefore, tAsk], [0, 1], inOut);
  const back = lerp(f, [tElse - 2, tElse + 10], [0, 1], inOut);
  const q = pop(f, tAsk + 2, 9);
  const tag = pop(f, tAll - 2, 9);
  const cal = pop(f, tDate - 2, 9);
  const ring = pop(f, tElse, 9);
  const grey = lerp(f, [tRepeat, tRepeat + 12], [0, 0.9]);
  const sx = 250, ss = 0.92, sy = 1240 - 505 * ss;
  const arm = 0.9 * reach * (1 - back);
  const [hx, hy] = hand(sx, sy, ss, arm); void hx; void hy;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[400, 760]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <div style={{position: 'absolute', left: 60, right: 60, top: 262, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 64, lineHeight: 1.3, color: C.white, scale: String(q), opacity: Math.min(1, q * 1.6), textShadow: '0 6px 20px rgba(0,0,0,0.7)'}}>
          هل أستطيع ردّ المبلغ <span style={{color: C.gold}}>كله</span> في موعده؟
        </div>
        <Phone x={660} y={830} s={1.15 * ph} press={bump(f, tAsk - 2, 8) * (1 - back)} grey={grey} />
        {/* total due + date */}
        <div style={{position: 'absolute', left: 300, top: 470, scale: String(tag), opacity: Math.min(1, tag * 1.6)}}>
          <span style={{display: 'inline-block', background: C.white, borderRadius: 24, padding: '2px 26px', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}><Num v="115" size={90} color={C.redD} /></span>
        </div>
        <div style={{position: 'absolute', left: 560, top: 470, width: 120, height: 104, borderRadius: 16, background: C.white, overflow: 'hidden', scale: String(cal), opacity: Math.min(1, cal * 1.6), boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>
          <div style={{height: 30, background: C.red}} />
          <div style={{textAlign: 'center', marginTop: 4}}><Num v="14" size={56} color={C.navy} /></div>
        </div>
        {/* «else the fees repeat»: a ring of 15s spinning around the phone */}
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + f / 14;
          return <div key={i} style={{position: 'absolute', left: 660 + Math.cos(a) * 250 - 50, top: 850 + Math.sin(a) * 260 - 50, width: 100, height: 100, borderRadius: 50, background: C.red, border: `5px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(pop(f, tElse + i * 2, 9)), opacity: ring}}><Num v="15" size={46} color={C.white} /></div>;
        })}
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={1} surprise={0.5 * bump(f, tElse + 4, 12)} nod={0.1 * bump(f, tRepeat + 6, 10)} />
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
        <Wallet f={f} x={hx + 30} y={hy + 30} s={0.8} open={0} />
        <Phone x={800} y={760} s={0.95} rot={6} grey={0.9} />
        <Stamp text="ليس الآن" s={pop(f, 8, 10)} x={620} y={900} rot={-10} size={56} />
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

export const Ep29Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['مئة', 'خمسة', 'أسبوعين', 'متى', 'تتجاوز', 'تعطلت', 'مئة', 'وخمسة', 'دفعة', 'واحدة', 'يملكها', 'وحدها', 'ومدد', 'تكرر', 'كم', 'ست', 'سبع', 'والمئة', 'أربعة', 'خمسة', 'تجدد', 'السر', 'كاملا', 'أكثر', 'كله', 'موعده', 'وإلا', 'ستتكرر']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
