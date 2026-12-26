import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep27_scenes.json';

// الفخ المالي — EP27 «خمسونَ بالمئةِ مجانًا أم خصمُ خمسةٍ وثلاثين… أيُّهما أرخص؟» (bonus pack +50% = only 33% off per unit; a 35% discount is cheaper).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip) reused from the pilot/EP22–EP26; all EP27 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep27Frames = Math.ceil(timing.duration * FPS);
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


/* ---------- EP27 objects: coffee bag, offer card, per-100g box, 100g block with coins, storefront, bars ---------- */
const KEY = '#4a1630';   // EP27 key colour: wine (EP26 rust, EP25 teal, EP24 plum)
const KRAFT = '#b98a56';
const BEAN = '#5e3519';
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const half = (v: number) => {
  const x = Math.round(v * 2) / 2;
  return Number.isInteger(x) ? String(x) : x.toFixed(1);
};

const BeanIcon: React.FC<{size?: number}> = ({size = 56}) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 60 44"><ellipse cx={30} cy={22} rx={27} ry={19} fill={BEAN} /><path d="M 8 27 Q 30 8 52 17" stroke="#2b160b" strokeWidth={5} fill="none" strokeLinecap="round" /></svg>
);

/** Kraft coffee bag standing on its base. h = drawn height; base = height of the 200 g bag (for the free band). */
const Bag: React.FC<{x: number; bottom: number; h: number; base?: number; w?: number; label: string; s?: number; o?: number; rot?: number; band?: number; glow?: number}> = ({x, bottom, h, base = h, w = 220, label, s = 1, o = 1, rot = 0, band = 0, glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: bottom - h, width: w, height: h, scale: String(s), opacity: o * Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: -14, right: -14, bottom: -16, height: 30, borderRadius: '50%', background: 'rgba(0,0,0,0.4)'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: '16px 16px 30px 30px', background: `linear-gradient(90deg, #7a522d, ${KRAFT} 32%, #dcae78 52%, #9a6c3e 78%, #7a522d)`, boxShadow: `0 20px 40px rgba(0,0,0,0.45), 0 0 ${70 * glow}px ${C.gold}`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 34, background: 'repeating-linear-gradient(90deg,#6a4423 0 14px,#916639 14px 28px)'}} />
      {band > 0.01 && (
        <div style={{position: 'absolute', left: 8, right: 8, top: 42, height: Math.max(0, h - base - 14), border: `6px dashed ${C.gold}`, borderRadius: 16, background: `rgba(245,200,66,${0.3 * band})`, opacity: band}} />
      )}
      <div style={{position: 'absolute', left: w * 0.12, right: w * 0.12, bottom: base * 0.16, height: 132, background: C.white, borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 6px 0 rgba(0,0,0,0.18)'}}>
        <BeanIcon size={54} />
        <Num v={label} size={48} color={C.navy} />
      </div>
    </div>
  </div>
);

/** Offer card: Arabic title band, big LTR figure, Arabic word underneath (digits never inside Arabic text). */
const Offer: React.FC<{x: number; y: number; w?: number; title: string; main: string; sub: string; tone?: 'gold' | 'white'; s?: number; glow?: number; dim?: number; rot?: number; mainGlow?: number}> = ({x, y, w = 330, title, main, sub, tone = 'gold', s = 1, glow = 0, dim = 0, rot = 0, mainGlow = 0}) => {
  const k = w / 380;
  const bg = tone === 'gold' ? C.gold : C.white;
  const edge = tone === 'gold' ? C.goldD : '#9aa6b2';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 300 * k, scale: String(s), opacity: Math.min(1, s * 1.6) * (1 - 0.55 * dim), rotate: `${rot}deg`}}>
      <div style={{position: 'absolute', left: 12 * k, top: 16 * k, width: w, height: 300 * k, borderRadius: 34 * k, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 34 * k, background: bg, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${bg}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40 * k, color: bg}}>{title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 92 * k, textAlign: 'center', scale: String(1 + 0.12 * mainGlow)}}>
          <Num v={main} size={140 * k} color={C.navy} style={{textShadow: mainGlow > 0.05 ? `0 0 ${30 * mainGlow}px ${C.red}` : undefined}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 232 * k, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44 * k, color: tone === 'gold' ? C.redD : C.navy}}>{sub}</div>
      </div>
    </div>
  );
};

const Strike: React.FC<{x: number; y: number; w: number; p: number; rot?: number}> = ({x, y, w, p, rot = -14}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 12, borderRadius: 6, background: C.red, rotate: `${rot}deg`, scale: `${p} 1`, transformOrigin: '0% 50%', opacity: p > 0.01 ? 1 : 0, boxShadow: '0 0 10px rgba(0,0,0,0.6)'}} />
);

/** "?" or price-per-100g box with LTR "/100g" unit underneath. */
const PerBox: React.FC<{x: number; y: number; s: number; v: string; color?: string; fg?: string; q?: boolean}> = ({x, y, s, v, color = C.white, fg = C.navy, q = false}) => (
  <div style={{position: 'absolute', left: x - 150, width: 300, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{display: 'inline-block', minWidth: 170, background: color, borderRadius: 26, padding: '6px 26px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: `0 18px 40px rgba(0,0,0,0.5), 0 0 30px ${color}66`}}>
      {q ? <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 96, color: fg, lineHeight: 1}}>؟</span> : <Num v={v} size={88} color={fg} />}
    </div>
    <div style={{marginTop: 6}}><Num v="/100g" size={38} color={C.white} style={{opacity: 0.85}} /></div>
  </div>
);

const RX = 830, LX = 250; // right = offer 1 (read first in RTL), left = offer 2
const BOT = 1000, H200 = 300, H300 = 450;

/** Thought bubble with an LTR comparison built term by term. */
const Thought: React.FC<{x: number; y: number; s: number; terms: [string, number][]; w?: number}> = ({x, y, s, terms, w = 520}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 170, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 85, background: C.white, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: w * 0.46, top: 176, width: 40, height: 40, borderRadius: 20, background: C.white}} />
    <div style={{position: 'absolute', left: w * 0.5, top: 224, width: 22, height: 22, borderRadius: 11, background: C.white}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', gap: 16}}>
      {terms.map(([t, p], i) => <span key={i} style={{display: 'inline-block', scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.6)}}><Num v={t} size={80} color={i === 1 ? C.red : C.navy} /></span>)}
    </div>
  </div>
);

/** Steady comparison board: both offers + their bags + prices stay readable from the situation to the reveal. */
type BoardP = {f: number; p1?: number; p2?: number; g1?: number; g2?: number; dim1?: number; dim2?: number; grow?: number; band?: number; bags?: number; from?: [number, number]; strike?: number; v2?: number; tagP1?: number; tagP2?: number; bagGlow1?: number; bagGlow2?: number};
const Board: React.FC<BoardP> = ({f, p1 = 0, p2 = 0, g1 = 0, g2 = 0, dim1 = 0, dim2 = 0, grow = 1, band = 1, bags = 1, from = [540, 700], strike = 1, v2 = 39, tagP1 = 0, tagP2 = 0, bagGlow1 = 0, bagGlow2 = 0}) => {
  const bx = (cx: number) => lerp(bags, [0, 1], [from[0], cx], inOut);
  const by = lerp(bags, [0, 1], [from[1], BOT], inOut);
  const h1 = lerp(grow, [0, 1], [H200, H300], inOut);
  return (
    <>
      <Offer x={RX} y={250} title="العرض الأول" main="+50%" sub="مجانًا" s={1 + 0.14 * p1} rot={-3 * p1} glow={Math.max(g1, 0.6 * p1)} dim={dim1} />
      <Offer x={LX} y={250} title="العرض الثاني" main="35%" sub="خصم" tone="white" s={1 + 0.14 * p2} rot={3 * p2} glow={Math.max(g2, 0.6 * p2)} dim={dim2} />
      {bags > 0.01 && (
        <>
          <Bag x={bx(RX)} bottom={by} h={h1} base={H200} label={grow > 0.5 ? '300g' : '200g'} band={band * grow} s={0.7 + 0.3 * bags} o={1 - 0.5 * dim1} glow={bagGlow1} />
          <Bag x={bx(LX)} bottom={by} h={H200} label="200g" s={0.7 + 0.3 * bags} o={1 - 0.5 * dim2} glow={bagGlow2} />
          <div style={{opacity: Math.min(1, bags * 2) * (1 - 0.5 * dim1)}}><Tag v="60" w={170 * (1 + 0.2 * tagP1)} rot={-8} style={{left: bx(RX) - 70, top: BOT - 18}} /></div>
          <div style={{opacity: Math.min(1, bags * 2) * (1 - 0.5 * dim2)}}>
            <Tag v={String(v2 === 60 ? 60 : Math.round(v2))} w={170 * (1 + 0.2 * tagP2)} rot={8} color={strike > 0.5 && v2 !== 60 ? C.white : C.gold} edge={strike > 0.5 && v2 !== 60 ? '#9aa6b2' : C.goldD} style={{left: bx(LX) - 100, top: BOT - 18}} />
          </div>
        </>
      )}
    </>
  );
};

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFree = wf('hook', 'مجانا');
  const tDisc = wf('hook', 'خصم');
  const tWhich = wf('hook', 'أيهما');
  const tCof = wf('hook', 'لقهوة');
  const tSami = wf('hook', 'سامي');
  const p1 = bump(f, 2, 8) + 0.6 * bump(f, tFree + 3, 8);
  const p2 = bump(f, tDisc + 3, 8);
  const look = f < tDisc ? 1 : f < tWhich + 4 ? -1 : Math.sin(f / 7);
  const q = pop(f, tWhich - 3, 9);
  const arm = 0.62;
  const shake = Math.sin(f * 2.4) * 5 * bump(f, tCof + 3, 8);
  if (POSE === 'A') {
    const sx = 470, sy = 640, ss = 1.3;
    const [hx, hy] = hand(sx, sy, ss, arm);
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <Offer x={RX - 20} y={250 + lerp(f, [0, 8], [30, 0])} title="العرض الأول" main="+50%" sub="مجانًا" s={1 + 0.12 * p1} rot={-3} glow={0.5 * Math.min(1, p1)} />
          <Offer x={LX + 20} y={250 + lerp(f, [0, 8], [50, 0])} title="العرض الثاني" main="35%" sub="خصم" tone="white" s={1 + 0.12 * p2} rot={3} glow={0.5 * p2} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}><span style={{display: 'inline-block', width: 130, height: 130, borderRadius: 65, background: C.navy, border: `6px solid ${C.gold}`, lineHeight: '130px'}}><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 104, color: C.gold}}>؟</span></span></div>
          <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.5 * bump(f, tDisc + 2, 12)} nod={0.08 * bump(f, tSami, 10)} arm={arm} />
          <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
            <Bag x={hx + 10} bottom={hy + 270} h={H200} label="200g" s={0.95} rot={6 + Math.sin(f / 10) * 2} />
            <Tag v="60" w={180} rot={-8} style={{left: hx + 70, top: hy + 250}} />
          </div>
        </Cam>
      </AbsoluteFill>
    );
  }
  const sx = 300, sy = 560, ss = 1.4;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[620, 560]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={1} surprise={0.5 * bump(f, tDisc + 2, 12)} arm={arm} />
        <Bag x={hx + 10} bottom={hy + 300} h={H200} label="200g" s={0.95} rot={6} />
        <Offer x={810} y={270} title="العرض الأول" main="+50%" sub="مجانًا" s={1 + 0.12 * p1} rot={-3} />
        <Offer x={810} y={640} title="العرض الثاني" main="35%" sub="خصم" tone="white" s={1 + 0.12 * p2} rot={3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBag = wf('situation', 'الكيس');
  const t200 = wf('situation', 'مئتا');
  const t60 = wf('situation', 'بستين');
  const tO1 = wf('situation', 'العرض');
  const t300 = wf('situation', 'ثلاثمئة');
  const tSame = wf('situation', 'بالسعر');
  const tO2 = wf('situation', 'والثاني');
  const tSameBag = wf('situation', 'الكيس', 1);
  const t39 = wf('situation', 'بتسعة');
  const t30 = wf('situation', 'وثلاثين');
  const sx = 540, sy = 700, ss = 0.95;
  const split = lerp(f, [tO1 - 4, tO1 + 10], [0, 1], inOut);
  const arm = 0.62 * (1 - split);
  const [hx, hy] = hand(sx, sy, ss, 0.62);
  const look = f < tO1 ? 0 : f < tO2 ? 1 : -1;
  const grow = lerp(f, [t300 - 2, t300 + 12], [0, 1], inOut);
  const strike = lerp(f, [t39 - 4, t39 + 2], [0, 1]);
  const v2 = f < t39 ? 60 : roll(f, t39, 60, 39, Math.max(8, t30 + 6 - t39));
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <Board f={f} p1={bump(f, tO1 + 3, 10)} p2={bump(f, tO2 + 4, 10)} dim2={f > tO1 && f < tO2 - 4 ? 0.45 : 0} dim1={f > tO2 ? 0.4 * lerp(f, [tO2, tO2 + 6], [0, 1]) * (1 - lerp(f, [t30 + 8, t30 + 16], [0, 1])) : 0}
          grow={grow} bags={split} from={[hx + 10, hy + 300]} strike={strike} v2={v2} tagP1={bump(f, tSame + 4, 9)} tagP2={bump(f, t39 + 4, 9) + bump(f, t30 + 6, 9)} bagGlow1={0.8 * bump(f, t300 + 8, 12)} bagGlow2={0.6 * bump(f, tSameBag + 3, 10)} />
        {/* old price 60 shown struck above the new 39 on offer 2 */}
        <div style={{position: 'absolute', left: LX - 60, top: BOT + 118, scale: String(strike), opacity: Math.min(1, strike * 1.6)}}>
          <span style={{position: 'relative', display: 'inline-block'}}><Num v="60" size={64} color="#c9d1d9" /><Strike x={-10} y={28} w={100} p={lerp(f, [t39, t39 + 6], [0, 1])} /></span>
        </div>
        {/* same-price ribbon on offer 1 */}
        <Label text="السعر نفسه" x={RX - 200} w={400} y={BOT + 100} s={pop(f, tSame - 2, 9)} size={46} color={C.gold} />
        {split < 0.98 && (
          <>
            <Bag x={hx + 10} bottom={hy + 300} h={H200} label="200g" s={0.95 * (1 + 0.1 * bump(f, tBag + 3, 9) + 0.12 * bump(f, t200 + 3, 9))} rot={6} o={1 - split} glow={0.6 * bump(f, t200 + 4, 10)} />
            <div style={{opacity: 1 - split}}><Tag v="60" w={180 * (1 + 0.22 * bump(f, t60 + 3, 8))} rot={-8} style={{left: hx + 70, top: hy + 250}} /></div>
          </>
        )}
        <Sami f={f} x={sx} y={sy} s={ss} look={look} surprise={0.4 * bump(f, t300 + 6, 10)} nod={0.06 * bump(f, tBag + 2, 10)} arm={arm} />
        <Source text="مثال افتراضي" f={f} at={2} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCmp = wf('choice', 'قارن');
  const t50 = wf('choice', 'خمسون');
  const tBig = wf('choice', 'أكبر');
  const t35 = wf('choice', 'خمسة');
  const tWhich = wf('choice', 'فأيهما');
  const tCheap = wf('choice', 'أرخص');
  const tReally = wf('choice', 'فعلا');
  const bub = pop(f, tCmp - 4, 10) * (1 - lerp(f, [tWhich - 4, tWhich + 4], [0, 1], inOut));
  const terms: [string, number][] = [['50', pop(f, t50 - 2, 9)], ['>', pop(f, tBig, 9)], ['35', pop(f, t35, 9)]];
  const lean = lerp(f, [tBig, tBig + 10], [0, 1]) * (1 - lerp(f, [tWhich, tWhich + 8], [0, 1]));
  const q = (k: number) => pop(f, tCheap - 4 + k * 5, 8);
  const qPulse = 1 + 0.06 * Math.sin(f / 3);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Board f={f} g1={0.6 * lean} dim2={0.35 * lean} />
        <Thought x={540} y={540} s={bub} terms={terms} />
        <Sami f={f} x={540} y={800} s={0.85} look={f < tWhich ? lean : lerp(f, [tWhich, tReally], [1, -1]) * (f > tReally + 6 ? Math.sin(f / 8) : 1)} arm={0.4 * lean} nod={0.08 * bump(f, tBig + 2, 10)} surprise={0.45 * lerp(f, [tWhich, tReally], [0, 1])} />
        <PerBox x={RX} y={1100} s={q(0) * qPulse} v="" q color={C.gold} />
        <PerBox x={LX} y={1100} s={q(1) * qPulse} v="" q color={C.white} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1292} left />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDisc = wf('reveal', 'الخصم');
  const tEach = wf('reveal', 'كل');
  const t19 = wf('reveal', 'بتسعة');
  const tHalf = wf('reveal', 'ونصف');
  const tInc = wf('reveal', 'الزيادة');
  const t20 = wf('reveal', 'بعشرين');
  const win = pop(f, tDisc - 2, 9);
  const vL = lerp(f, [t19 - 2, tHalf + 8], [30, 19.5], inOut);
  const vR = lerp(f, [t20 - 4, t20 + 10], [30, 20], inOut);
  const sL = pop(f, tEach - 2, 9);
  const sR = pop(f, tInc - 2, 9);
  const land = bump(f, tHalf + 8, 8);
  const shake = land * Math.sin(f * 2.6) * 7;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[400, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{position: 'absolute', left: LX - 185, top: 230, width: 370, height: 1050, borderRadius: 36, background: `rgba(46,158,91,${0.16 * win})`, border: `4px solid rgba(46,158,91,${0.75 * win})`}} />
          <Board f={f} g2={0.6 * win} dim1={0.3 * win * (1 - sR)} bagGlow2={0.6 * bump(f, tEach + 4, 12)} bagGlow1={0.5 * bump(f, tInc + 4, 12)} />
          <Check x={LX - 205} y={205} s={win} size={100} />
          <PerBox x={LX} y={1100} s={sL * (1 + 0.15 * land)} v={half(vL)} color={vL < 20 ? C.green : C.white} fg={vL < 20 ? C.white : C.navy} />
          <PerBox x={RX} y={1100} s={sR} v={half(vR)} color={C.white} />
          <Sami f={f} x={540} y={800} s={0.85} look={f < tInc ? -1 : 1} surprise={0.9 * fadeIn(f, tDisc, 6) * (1 - 0.5 * sR)} nod={0.1 * bump(f, tHalf + 6, 10)} />
          <Source text="مثال افتراضي" f={f} at={-10} y={1292} left />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

/** One 100 g block of coffee beans. */
const Block: React.FC<{x: number; y: number; w: number; h: number; s?: number; o?: number; gold?: boolean; glow?: number}> = ({x, y, w, h, s = 1, o = 1, gold = false, glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, scale: String(s), opacity: o * Math.min(1, s * 1.6), borderRadius: 18,
    background: `linear-gradient(180deg, ${gold ? '#e6b96a' : KRAFT}, ${gold ? '#b8862f' : '#8a5f34'})`, border: `5px solid ${gold ? C.gold : 'rgba(0,0,0,0.35)'}`,
    boxShadow: `0 10px 0 rgba(0,0,0,0.35), 0 0 ${50 * glow}px ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
    <BeanIcon size={60} />
    <Num v="100g" size={62} color={C.white} style={{textShadow: '0 3px 8px rgba(0,0,0,0.6)'}} />
  </div>
);

const Coin10: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 34}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <Coin x={r} y={r} r={r} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Num v="10" size={30} color={C.navy} /></div>
  </div>
);

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const t50 = wf('mechanism', 'الخمسون');
  const tCalc = wf('mechanism', 'تحسب');
  const tSmall = wf('mechanism', 'الصغير');
  const t60 = wf('mechanism', 'فالستون');
  const tSpread = wf('mechanism', 'تتوزع');
  const t300 = wf('mechanism', 'ثلاثمئة');
  const tDown = wf('mechanism', 'وتنزل');
  const t30 = wf('mechanism', 'ثلاثين');
  const t20 = wf('mechanism', 'عشرين');
  const tCut = wf('mechanism', 'خصم');
  const tThird = wf('mechanism', 'ثلث');
  const tOnly = wf('mechanism', 'فقط');
  const BX = 360, BW = 360, BH = 130, GAP = 12, SB = 1180;
  const rowY = (i: number) => SB - (i + 1) * (BH + GAP);
  const rowC = (i: number) => rowY(i) + BH / 2;
  const drop = lerp(f, [tSmall + 4, tSmall + 16], [0, 1], inOut);
  const bracket = pop(f, tCalc - 2, 9) * (1 - lerp(f, [t60 - 6, t60], [0, 1]));
  // coin slots: x by slot, row by block
  const SX = [620, 700, 780];
  const move2 = lerp(f, [tSpread, tSpread + 12], [0, 1], inOut);
  const move5 = lerp(f, [t300, t300 + 12], [0, 1], inOut);
  const coinPos = (i: number): [number, number] => {
    if (i === 2) return [lerp(move2, [0, 1], [SX[2], SX[0]]), lerp(move2, [0, 1], [rowC(0), rowC(2)], inOut) - 80 * Math.sin(Math.PI * move2)];
    if (i === 5) return [lerp(move5, [0, 1], [SX[2], SX[1]]), lerp(move5, [0, 1], [rowC(1), rowC(2)], inOut) - 80 * Math.sin(Math.PI * move5)];
    return [SX[i % 3], rowC(i < 3 ? 0 : 1)];
  };
  const per = f < t20 - 2 ? 30 : roll(f, t20 - 2, 30, 20, 10);
  const stA = lerp(f, [tSpread + 10, tSpread + 16], [0, 1]);
  const stB = lerp(f, [t300 + 10, t300 + 16], [0, 1]);
  const perGlow = bump(f, t30 + 3, 10) + bump(f, t20 + 6, 10);
  const chip50 = pop(f, t50 - 2, 9) * (1 - lerp(f, [tCut - 6, tCut], [0, 1]));
  const res = pop(f, tThird - 4, 9);
  const vs = pop(f, tOnly - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[440, 760]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9)} y={262} size={70} rot={-3} />
      <Cam d={d} from={1.02} to={1.0}>
        {[0, 1].map((i) => <Block key={i} x={BX} y={rowY(i)} w={BW} h={BH} s={pop(f, 1 + i * 3, 10)} />)}
        <div style={{position: 'absolute', inset: 0, translate: `0px ${(1 - drop) * -420}px`, opacity: Math.min(1, drop * 2)}}>
          <Block x={BX} y={rowY(2)} w={BW} h={BH} gold glow={bump(f, tSmall + 18, 10)} />
        </div>
        {/* the 50% is measured on the small bag (200 g) */}
        <div style={{position: 'absolute', left: BX - BW / 2 - 16, top: rowY(1) - 14, width: BW + 32, height: 2 * (BH + GAP) + 16, borderRadius: 24, border: `6px dashed ${C.white}`, opacity: 0.85 * bracket}} />
        <div style={{position: 'absolute', left: BX - 200, width: 400, top: rowY(1) - 90, textAlign: 'center', scale: String(bracket), opacity: Math.min(1, bracket * 1.6)}}><Num v="200g" size={58} color={C.white} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', scale: String(chip50 * (1 + 0.12 * bump(f, tSmall + 18, 8))), opacity: Math.min(1, chip50 * 1.6)}}>
          <span style={{display: 'inline-block', background: C.gold, borderRadius: 24, padding: '4px 26px', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}><Num v="+50% = +100g" size={60} color={C.navy} /></span>
        </div>
        {/* six 10-coins = 60: three per 100 g, then two per 100 g */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const [cx, cy] = coinPos(i);
          return <Coin10 key={i} x={cx} y={cy} s={pop(f, t60 - 4 + i * 1.5, 10) * (1 + 0.2 * bump(f, (i === 2 ? tSpread + 12 : i === 5 ? t300 + 12 : -99), 6))} />;
        })}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 860, width: 180, top: rowC(i) - 46, textAlign: 'center', opacity: i === 2 ? fadeIn(f, t20 - 2, 6) : fadeIn(f, t60 + 6, 8), scale: String(1 + 0.35 * perGlow)}}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              <Num v={String(per)} size={84} color={per <= 20 ? C.gold : (i === 0 ? stA : i === 1 ? stB : 0) > 0.5 ? '#8a97a5' : C.white} style={{textShadow: perGlow > 0.1 ? `0 0 26px ${C.gold}` : '0 4px 10px rgba(0,0,0,0.7)'}} />
              {i < 2 && f < t20 - 2 && <Strike x={-8} y={36} w={110} p={i === 0 ? stA : stB} />}
            </span>
          </div>
        ))}
        {/* «كل مئة»: one 100 g row lit with its price, then all rows drop 30 → 20 */}
        <div style={{position: 'absolute', left: BX - BW / 2 - 20, top: rowY(0) - 12, width: 1040 - (BX - BW / 2 - 20), height: BH + 24, borderRadius: 26, border: `7px solid ${C.gold}`, background: 'rgba(245,200,66,0.12)', opacity: pop(f, tDown - 2, 9) * (1 - lerp(f, [t20 + 10, t20 + 18], [0, 1])), boxShadow: `0 0 40px ${C.gold}88`}} />
        <AbsoluteFill style={{background: C.gold, opacity: 0.12 * bump(f, t20 + 2, 6)}} />
        {/* result: a third off, not a half */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', scale: String(res * (1 + 0.12 * bump(f, tThird + 4, 8))), opacity: Math.min(1, res * 1.6)}}>
          <span style={{display: 'inline-block', background: C.gold, borderRadius: 30, padding: '6px 34px', boxShadow: `0 0 ${50 * bump(f, tThird + 4, 12)}px ${C.gold}`}}><Num v="−33%" size={120} color={C.navy} /></span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', scale: String(vs), opacity: Math.min(1, vs * 1.6)}}>
          <span style={{display: 'inline-block', background: C.white, borderRadius: 999, padding: '2px 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}><Num v="33% < 35%" size={56} color={C.navy} /></span>
        </div>
        <Sami f={f} x={950} y={300} s={0.4} look={-1} surprise={0.8 * fadeIn(f, t20, 6)} nod={0.1 * bump(f, tThird + 4, 10)} />
        <Source text="60 ÷ 3 = 20 · 30 → 20 = −33%" f={f} at={t20} y={1292} left />
      </Cam>
    </AbsoluteFill>
  );
};

/** Pump bottle of hand lotion (the product in the field study). */
const Lotion: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#f2d7e0'}) => (
  <svg width={70 * s} height={150 * s} viewBox="0 0 70 150" style={{position: 'absolute', left: x - 35 * s, top: y - 150 * s}}>
    <rect x={30} y={0} width={26} height={8} rx={3} fill="#cfd6dd" /><rect x={30} y={0} width={8} height={26} fill="#cfd6dd" /><rect x={24} y={22} width={22} height={18} rx={4} fill="#cfd6dd" />
    <rect x={8} y={40} width={54} height={110} rx={14} fill={c} /><rect x={14} y={70} width={42} height={40} rx={6} fill={C.white} opacity={0.85} />
  </svg>
);

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStore = wf('evidence', 'محلا');
  const tTried = wf('evidence', 'جرب');
  const tBoth = wf('evidence', 'العرضين');
  const tSold = wf('evidence', 'فباع');
  const tInc = wf('evidence', 'بالزيادة');
  const tMore = wf('evidence', 'أكثر');
  const t73 = wf('evidence', 'ثلاثة');
  const tPct = wf('evidence', 'بالمئة');
  const part2 = lerp(f, [tSold - 6, tSold + 2], [0, 1], inOut);
  const store = pop(f, 0, 12);
  // the window sign alternates between the two offers (weekly in the study)
  const flip = f < tTried ? 0 : Math.floor((f - tTried) / 9);
  const sideA = flip % 2 === 0;
  const flipS = Math.abs(Math.cos(((f - tTried) / 9) * Math.PI)) * (f < tTried ? 1 : 1);
  const BB = 1200, MAXH = 440;
  const hA = MAXH * lerp(f, [tInc - 2, tMore + 6], [0, 1], inOut);
  const hB = MAXH * (1.88 / 3.38) * lerp(f, [tSold, tInc + 6], [0, 1], inOut);
  const chip = pop(f, t73 - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part2, scale: String(store * (1 - 0.08 * part2))}}>
          {/* storefront */}
          <div style={{position: 'absolute', left: 140, top: 300, width: 800, height: 90, borderRadius: '24px 24px 0 0', background: `repeating-linear-gradient(90deg, ${KEY} 0 80px, ${C.white} 80px 160px)`, boxShadow: '0 16px 30px rgba(0,0,0,0.45)'}} />
          <div style={{position: 'absolute', left: 160, top: 390, width: 760, height: 520, background: `linear-gradient(180deg, ${C.navy3}, ${C.navy2})`, border: `10px solid #3a2a20`, borderTop: 'none'}}>
            <div style={{position: 'absolute', left: 30, right: 30, top: 360, height: 14, background: '#6b4a32', borderRadius: 6}} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <Lotion key={i} x={80 + i * 100} y={360} s={0.95} c={i % 2 ? '#f2d7e0' : '#d8e8f2'} />)}
          </div>
          <div style={{position: 'absolute', left: 340, top: 430, width: 400, scale: `${Math.max(0.05, flipS)} 1`}}>
            {sideA ? <Offer x={200} y={0} w={330} title="أسبوع" main="+50%" sub="مجانًا" s={1} /> : <Offer x={200} y={0} w={330} title="أسبوع" main="35%" sub="خصم" tone="white" s={1} />}
          </div>
          <Sami f={f} x={880} y={880} s={0.55} look={-1} nod={0.08 * bump(f, tBoth, 10)} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: part2}}>
          {[[LX + 80, hB, '1.88', '35%', C.white, C.navy], [RX - 80, hA, '3.38', '+50%', C.gold, C.navy]].map(([cx, h, v, lab, col, fg], i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: (cx as number) - 120, top: BB - (h as number), width: 240, height: h as number, borderRadius: '22px 22px 0 0', background: `linear-gradient(90deg, ${col}, ${col}cc)`, boxShadow: `0 0 30px ${col}55`}} />
              <div style={{position: 'absolute', left: (cx as number) - 150, width: 300, top: BB - (h as number) - 96, textAlign: 'center', opacity: fadeIn(f, i === 0 ? tSold : tInc, 6)}}><Num v={v as string} size={72} color={C.white} /></div>
              <Lotion x={cx as number} y={BB - 20} s={0.9} />
              <div style={{position: 'absolute', left: (cx as number) - 150, width: 300, top: BB + 14, textAlign: 'center'}}>
                <span style={{display: 'inline-block', background: col as string, borderRadius: 18, padding: '0 20px'}}><Num v={lab as string} size={52} color={fg as string} /></span>
              </div>
            </React.Fragment>
          ))}
          <div style={{position: 'absolute', left: RX - 80 - 200, width: 400, top: BB - MAXH - 230, textAlign: 'center', scale: String(chip * (1 + 0.15 * bump(f, tPct + 2, 8))), opacity: Math.min(1, chip * 1.6)}}>
            <span style={{display: 'inline-block', background: C.red, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 30px', boxShadow: `0 0 40px ${C.red}88`}}><Num v="+73%" size={100} color={C.white} /></span>
          </div>
          <Sami f={f} x={560} y={950} s={0.5} look={1} surprise={0.7 * fadeIn(f, t73, 6)} />
        </div>
        <Source text="Chen, Marmorstein, Tsiros & Rao · Journal of Marketing 2012 · 1 US store, hand lotion" f={f} at={tStore - 6} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSplit = wf('payoff', 'اقسم');
  const tPrice = wf('payoff', 'السعر');
  const tQty = wf('payoff', 'الكمية');
  const tCheap = wf('payoff', 'الأرخص');
  const tPer = wf('payoff', 'لكل');
  const step = (at: number) => pop(f, at, 9);
  const win = pop(f, tCheap, 9);
  const take = lerp(f, [tPer - 2, tPer + 12], [0, 1], inOut);
  const sx = 540, sy = 860, ss = 0.75;
  const [hx, hy] = hand(sx, sy, ss, 0.62 * take);
  const Row: React.FC<{cx: number; a: string; b: string; at: number; good?: boolean}> = ({cx, a, b, at, good}) => (
    <>
      <div style={{position: 'absolute', left: cx - 200, width: 400, top: 470, textAlign: 'center', scale: String(step(at)), opacity: Math.min(1, step(at) * 1.6) * (good === false ? 1 - 0.45 * win : 1)}}>
        <span style={{display: 'inline-block', background: C.white, borderRadius: 24, padding: '4px 24px', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}><Num v={a} size={70} color={C.navy} /></span>
      </div>
      <div style={{position: 'absolute', left: cx - 200, width: 400, top: 600, textAlign: 'center', scale: String(step(at + 6) * (good ? 1 + 0.15 * bump(f, tCheap + 4, 8) : 1)), opacity: Math.min(1, step(at + 6) * 1.6) * (good === false ? 1 - 0.45 * win : 1)}}>
        <span style={{display: 'inline-block', background: good && win > 0.5 ? C.green : C.navy3, border: '4px solid rgba(255,255,255,0.8)', borderRadius: 24, padding: '4px 24px'}}><Num v={b} size={76} color={C.white} /></span>
      </div>
    </>
  );
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <Label text="السعر ÷ الكمية" y={280} s={step(tSplit - 2) * (1 + 0.1 * bump(f, tQty + 4, 8))} size={84} color={C.gold} />
        <Row cx={RX - 20} a="60 ÷ 3" b="= 20" at={tPrice - 2} good={false} />
        <Row cx={LX + 20} a="39 ÷ 2" b="= 19.5" at={tQty - 2} good />
        <Check x={LX + 120} y={570} s={win} size={90} />
        <Bag x={RX + 60} bottom={1150} h={H300 * 0.62} base={H200 * 0.62} w={150} label="300g" s={step(1)} o={1 - 0.45 * win} />
        <div style={{opacity: Math.min(1, step(2) * 1.6) * (1 - 0.45 * win)}}><Tag v="60" w={130} rot={-8} style={{left: RX + 30, top: 1150}} /></div>
        <div style={{opacity: Math.min(1, step(6) * 1.6) * (1 - take)}}><Tag v="39" w={130} rot={8} color={C.white} edge="#9aa6b2" style={{left: LX - 30, top: 1150}} /></div>
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tSplit ? Math.sin(f / 6) : -1} arm={0.62 * take} nod={0.1 * bump(f, tPer + 14, 10)} />
        <Bag x={lerp(take, [0, 1], [LX + 20, hx + 6])} bottom={lerp(take, [0, 1], [1150, hy + 210])} h={H200 * 0.62} w={150} label="200g" s={step(4)} rot={6 * take} glow={0.6 * win} />
        <Source text="مثال افتراضي · ليست نصيحة مالية فردية" f={f} at={tSplit} y={1292} />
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
        <Bag x={hx + 8} bottom={hy + 250} h={H200 * 0.8} w={180} label="200g" rot={6} />
        <Offer x={800} y={560} w={300} title="العرض الثاني" main="35%" sub="خصم" tone="white" rot={5} glow={0.3} />
        <Check x={610} y={520} s={1} size={90} />
        <PerBox x={800} y={880} s={pop(f, 6, 9)} v="19.5" color={C.green} fg={C.white} />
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

export const Ep27Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['خمسون', 'مجانا', 'وثلاثين', 'أرخص', 'بستين', 'ثلاثمئة', 'نفسه', 'بتسعة', 'أكبر', 'فعلا', 'الخصم', 'ونصف', 'بعشرين', 'السر', 'الصغير', 'تتوزع', 'ثلاثين', 'عشرين', 'ثلث', 'فقط', 'نفسيهما', 'أكثر', 'وسبعين', 'اقسم', 'الكمية', 'الأرخص']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
