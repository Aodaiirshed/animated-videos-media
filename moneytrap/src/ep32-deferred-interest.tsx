import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep32_scenes.json';

// الفخ المالي — EP32 «عرضانِ بلا فوائد… لكنّ أحدَهما سيكلّفُ سامي أكثر» (deferred-interest «no interest IF paid in full» vs a true 0% offer).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip, hand) reused from the pilot/EP22–EP31; all EP32 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.6;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep32Frames = Math.ceil(timing.duration * FPS);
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

/* ---------- EP32 objects: TV, two offer cards, blocks of 25, interest block, month tiles, magnifier ---------- */
const KEY = '#5e2750';   // EP32 key colour: plum (EP31 olive, EP30 emerald, EP29 violet, EP28 cobalt, EP27 wine, EP26 rust)
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const ar = (t: string, size: number, color = C.white, extra?: React.CSSProperties) => (
  <span style={{direction: 'rtl', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1.15, whiteSpace: 'nowrap', ...extra}}>{t}</span>
);
const pv = (p: number): React.CSSProperties => ({scale: String(Math.max(0, p)), opacity: Math.min(1, Math.max(0, p) * 1.6)});
/** «12 شهرًا» as an RTL row with an isolated number. */
const Months12: React.FC<{size: number; color?: string; n?: string}> = ({size, color = C.navy, n = '12'}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: size * 0.25, direction: 'rtl'}}>{ar('لمدة', size, color)}<Num v={n} size={size * 1.1} color={color} />{ar('شهرًا', size, color)}</span>
);

/** Flat TV on a stand; screen shows a moving shine. */
const TV: React.FC<{f: number; x: number; y: number; w?: number; s?: number; glow?: number; o?: number}> = ({f, x, y, w = 380, s = 1, glow = 0, o = 1}) => {
  const h = w * 0.6;
  const sh = ((f * 6) % (w * 2.4)) - w * 0.6;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h + w * 0.16, scale: String(s), opacity: Math.min(1, s * 1.6) * o}}>
      <div style={{position: 'absolute', left: w * 0.44, top: h - 4, width: w * 0.12, height: w * 0.1, background: '#2a3644'}} />
      <div style={{position: 'absolute', left: w * 0.28, top: h + w * 0.09, width: w * 0.44, height: w * 0.05, borderRadius: 8, background: '#3a4858'}} />
      <div style={{position: 'absolute', left: 10, top: 12, width: w, height: h, borderRadius: 16, background: '#05090d'}} />
      <div style={{position: 'absolute', inset: 0, height: h, borderRadius: 16, background: '#0c131b', border: '7px solid #2f3e4f', boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${C.gold}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 6, borderRadius: 10, background: `linear-gradient(135deg, ${KEY}, #1d4d6b 55%, ${C.navy2})`}} />
        <div style={{position: 'absolute', top: -20, bottom: -20, left: sh, width: w * 0.22, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)', rotate: '18deg'}} />
        <div style={{position: 'absolute', left: w * 0.12, top: h * 0.55, width: w * 0.76, height: h * 0.3, borderRadius: '50% 50% 0 0', background: 'rgba(245,200,66,0.18)'}} />
      </div>
    </div>
  );
};

/** Offer card. zero: «0% فائدة» ; cond: «بلا فوائد» + fine print «إذا سدّدتَ كاملًا». */
const Offer: React.FC<{x: number; y: number; w?: number; kind: 'zero' | 'cond'; s?: number; rot?: number; glow?: number; ifHi?: number; fine?: number; dim?: number; title?: boolean}> = ({x, y, w = 300, kind, s = 1, rot = 0, glow = 0, ifHi = 0, fine = 0, dim = 0, title = true}) => {
  const k = w / 300;
  const bg = kind === 'zero' ? C.white : C.gold;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 330 * k, rotate: `${rot}deg`, ...pv(s), filter: dim > 0.3 ? 'grayscale(0.7) brightness(0.7)' : undefined}}>
      <div style={{position: 'absolute', left: 10 * k, top: 12 * k, width: w, height: 330 * k, borderRadius: 28 * k, background: kind === 'zero' ? '#9aa6b2' : C.goldD}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 28 * k, background: bg, boxShadow: `0 26px 50px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${bg}`, overflow: 'hidden'}}>
        {title && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 70 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ar(kind === 'zero' ? 'العرض الأول' : 'العرض الثاني', 40 * k, bg)}</div>}
        <div style={{position: 'absolute', left: 0, right: 0, top: (title ? 84 : 40) * k, textAlign: 'center'}}>
          {kind === 'zero'
            ? <span style={{display: 'inline-flex', alignItems: 'center', gap: 12 * k, direction: 'rtl'}}>{ar('فائدة', 50 * k, C.navy)}<Num v="0%" size={96 * k} color={C.green} /></span>
            : ar('بلا فوائد', 70 * k, C.navy)}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: (title ? 194 : 150) * k, textAlign: 'center'}}><Months12 size={36 * k} /></div>
        {kind === 'cond' && (
          <div style={{position: 'absolute', left: 0, right: 0, top: (title ? 256 : 214) * k, textAlign: 'center', direction: 'rtl', opacity: 0.55 + 0.45 * Math.max(fine, ifHi)}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 8 * k, direction: 'rtl'}}>
              <span style={{display: 'inline-block', background: ifHi > 0.01 ? C.red : 'transparent', borderRadius: 10 * k, padding: `0 ${8 * k}px`, scale: String(1 + 0.5 * ifHi), boxShadow: `0 0 ${30 * ifHi}px ${C.red}`}}>{ar('إذا', 30 * k, ifHi > 0.3 ? C.white : C.navy)}</span>
              {ar('سدّدتَ كاملًا', 30 * k, C.navy)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

/** Column of 25-blocks (i=0 bottom). gone(i) 0..1 flies the block out; interest = 0..1 grows the red 65 block on top. */
const BH = 46, BW = 200, N = 16;
const Col: React.FC<{x: number; base: number; built: (i: number) => number; gone?: (i: number) => number; interest?: number; ihit?: number; glow?: number; o?: number; flyTo?: [number, number]; red?: number}> = ({x, base, built, gone = () => 0, interest = 0, ihit = 0, glow = 0, o = 1, flyTo = [540, 900], red = 0}) => {
  const kept = Array.from({length: N}).filter((_, i) => built(i) > 0.01 && gone(i) < 0.99).length;
  const ih = (65 / 25) * BH * interest;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x - BW / 2 - 20, top: base - 4, width: BW + 40, height: 14, borderRadius: 7, background: C.navy3}} />
      {Array.from({length: N}).map((_, i) => {
        const p = built(i), g = gone(i);
        if (p < 0.01 || g > 0.99) return null;
        const top0 = base - (i + 1) * BH - (1 - Math.min(1, p)) * 140;
        const left0 = x - BW / 2;
        const l = lerp(g, [0, 1], [left0, flyTo[0] - BW / 4]), t = lerp(g, [0, 1], [top0, flyTo[1]]) - Math.sin(g * Math.PI) * 120;
        return (
          <div key={i} style={{position: 'absolute', left: l, top: t, width: BW, height: BH - 5, scale: String(1 - 0.5 * g), opacity: Math.min(1, p * 3) * (1 - g)}}>
            <div style={{position: 'absolute', left: 6, top: 6, width: BW, height: BH - 5, borderRadius: 10, background: red > 0.5 ? '#6e1f1f' : C.goldD}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: red > 0.5 ? C.red : `linear-gradient(90deg, ${C.gold}, #e2b632)`, boxShadow: `0 0 ${40 * glow}px ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Num v="25" size={32} color={red > 0.5 ? C.white : C.navy} />
            </div>
          </div>
        );
      })}
      {interest > 0.01 && (
        <div style={{position: 'absolute', left: x - BW / 2, top: base - kept * BH - ih - (1 - Math.min(1, interest)) * 0, width: BW, height: ih - 5, translate: `0px ${-ihit * 0}px`}}>
          <div style={{position: 'absolute', left: 6, top: 6, width: BW, height: '100%', borderRadius: 10, background: '#6e1f1f'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: `repeating-linear-gradient(45deg, ${C.red} 0px, ${C.red} 14px, ${C.redD} 14px, ${C.redD} 28px)`, boxShadow: `0 0 ${50 * ihit}px ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${C.white}`}}>
            {interest > 0.6 && <Num v="65" size={44} color={C.white} />}
          </div>
        </div>
      )}
    </div>
  );
};
const colTop = (base: number, kept: number, interest = 0) => base - kept * BH - (65 / 25) * BH * interest;

const Total: React.FC<{x: number; y: number; v: string; s: number; color?: string; bg?: string; border?: string}> = ({x, y, v, s, color = C.navy, bg = C.gold, border}) => (
  <div style={{position: 'absolute', left: x - 140, width: 280, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-block', background: bg, borderRadius: 24, padding: '2px 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)', border: border ? `5px solid ${border}` : undefined}}><Num v={v} size={80} color={color} /></span>
  </div>
);
const Month: React.FC<{x: number; y: number; v: string; s?: number; color?: string; bg?: string}> = ({x, y, v, s = 1, color = C.navy, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 170, width: 340, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, direction: 'rtl', background: bg, borderRadius: 24, padding: '6px 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.45)'}}>{ar('الشهر', 46, color)}<Num v={v} size={58} color={color} /></span>
  </div>
);
const Formula: React.FC<{x: number; y: number; s: number; terms: [React.ReactNode, number][]; bg?: string}> = ({x, y, s, terms, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', ...pv(s)}}>
    <div style={{display: 'inline-flex', direction: 'ltr', alignItems: 'center', gap: 26, background: bg, borderRadius: 30, padding: '8px 38px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p], i) => <span key={i} style={{display: p < 0.02 ? 'none' : 'inline-flex', alignItems: 'center', ...pv(p)}}>{t}</span>)}
    </div>
  </div>
);
const op = (t: string, z = 76) => <Num v={t} size={z} color={C.grey} />;
/** Magnifying glass. */
const Lens: React.FC<{x: number; y: number; r?: number; s?: number; rot?: number}> = ({x, y, r = 90, s = 1, rot = -30}) => (
  <svg width={r * 4} height={r * 4} viewBox={`${-r * 2} ${-r * 2} ${r * 4} ${r * 4}`} style={{position: 'absolute', left: x - r * 2, top: y - r * 2, overflow: 'visible', ...pv(s)}}>
    <g transform={`rotate(${rot})`}>
      <rect x={-12} y={r} width={24} height={r * 1.1} rx={12} fill="#3a2a1a" stroke={C.goldD} strokeWidth={4} />
    </g>
    <circle r={r} fill="rgba(255,255,255,0.12)" stroke={C.white} strokeWidth={12} />
    <circle r={r - 10} fill="none" stroke={C.gold} strokeWidth={4} />
    <path d={`M ${-r * 0.55} ${-r * 0.35} A ${r * 0.65} ${r * 0.65} 0 0 1 ${-r * 0.1} ${-r * 0.65}`} stroke="rgba(255,255,255,0.7)" strokeWidth={8} fill="none" strokeLinecap="round" />
  </svg>
);

/* layout: right (read first) = offer 1 (true 0%), left = offer 2 («إذا»); one floor from 4.3 to 22.8 s */
const BB = 1230, RX = 790, LX = 290;
const ColLabels: React.FC<{o?: number; hiL?: number; hiR?: number}> = ({o = 1, hiL = 0, hiR = 0}) => (
  <div style={{opacity: o}}>
    <div style={{position: 'absolute', left: RX - 180, width: 360, top: BB + 16, textAlign: 'center', scale: String(1 + 0.1 * hiR)}}><span style={{display: 'inline-flex', alignItems: 'center', gap: 10, direction: 'rtl'}}>{ar('العرض الأول', 42, C.white)}<Num v="0%" size={44} color={C.green} /></span></div>
    <div style={{position: 'absolute', left: LX - 180, width: 360, top: BB + 16, textAlign: 'center', scale: String(1 + 0.1 * hiL)}}><span style={{display: 'inline-flex', alignItems: 'center', gap: 10, direction: 'rtl'}}>{ar('العرض الثاني', 42, C.gold)}<span style={{display: 'inline-block', background: C.red, borderRadius: 10, padding: '0 8px'}}>{ar('إذا', 36, C.white)}</span></span></div>
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNo = wf('hook', 'بلا');
  const tBut = wf('hook', 'لكن');
  const tOne = wf('hook', 'أحدهما');
  const tCost = wf('hook', 'سيكلف');
  const tMore = wf('hook', 'أكثر');
  const glowBoth = bump(f, tNo + 6, 10);
  const q = pop(f, tBut - 2, 9);
  // the «+؟» chip swings between the two offers on «أحدهما… سيكلّف», then centres on «أكثر»
  const sw = f < tOne ? 0 : f < tMore ? Math.sin(((f - tOne) / 9) * Math.PI) : 0;
  const hit = bump(f, tMore + 2, 7);
  const shake = hit * Math.sin(f * 2.7) * 8;
  const look = f < tOne ? 0.2 : f < tMore ? -sw : 0;
  if (POSE === 'A') {
    const sx = 540, sy = 600, ss = 1.42;
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1300} spot={[540, 520]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
            <TV f={f} x={540} y={250} w={380} glow={0.3} />
            <Tag v="400" w={230} rot={8 + Math.sin(f / 9) * 4} style={{left: 760, top: 300}} />
            <Offer x={RX + 70} y={650 + lerp(f, [0, 8], [30, 0])} w={290} kind="zero" rot={3} glow={0.6 * glowBoth} />
            <Offer x={LX - 70} y={650 + lerp(f, [0, 8], [50, 0])} w={290} kind="cond" rot={-3} glow={0.6 * glowBoth} />
            <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.3 + 0.6 * fadeIn(f, tCost, 8)} nod={0.1 * bump(f, tMore + 4, 10)} />
            <div style={{position: 'absolute', left: 540 + sw * 290 - 80, top: 1010 + 0, width: 160, textAlign: 'center', scale: String(q * (1 + 0.25 * hit)), opacity: Math.min(1, q * 1.6)}}>
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 2, direction: 'ltr', background: C.red, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 22px', boxShadow: `0 0 30px ${C.red}`}}><Num v="+" size={70} color={C.white} />{ar('؟', 66, C.white)}</span>
            </div>
          </div>
        </Cam>
      </AbsoluteFill>
    );
  }
  // pose B: offers stacked on the left, Sami right, TV small top-right
  const sx = 790, sy = 640, ss = 1.3;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[460, 560]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <TV f={f} x={790} y={250} w={300} />
        <Offer x={290} y={250} w={300} kind="zero" rot={3} glow={0.6 * glowBoth} />
        <Offer x={290} y={640} w={300} kind="cond" rot={-3} glow={0.6 * glowBoth} />
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={-1} surprise={0.3 + 0.6 * fadeIn(f, tCost, 8)} />
      </Cam>
    </AbsoluteFill>
  );
};

/* month m (1..12) removes block 16-m from both columns */
const payGone = (f: number, t25: number, tMonth: number, tYear: number) => (i: number) => {
  const m = N - i; // block 15 → month 1
  if (m < 1 || m > 12) return 0;
  const at = m === 1 ? t25 : tMonth + ((m - 2) * (tYear - tMonth)) / 10;
  return lerp(f, [at, at + 9], [0, 1], inOut);
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tTV = wf('situation', 'التلفاز');
  const t400 = wf('situation', 'بأربعمئة');
  const tPay = wf('situation', 'يدفع');
  const t25 = wf('situation', 'خمسة');
  const tMonth = wf('situation', 'شهر');
  const tStay = wf('situation', 'فيبقى');
  const tYear = wf('situation', 'سنة');
  const t100 = wf('situation', 'مئة');
  const built = (i: number) => pop(f, 2 + i * ((t400 + 4 - 2) / 16), 13);
  const gone = payGone(f, t25, tMonth, tYear);
  const kept = Array.from({length: N}).filter((_, i) => gone(i) < 0.5).length;
  const tot = kept * 25;
  const m = 16 - kept;
  const sx = 540, ss = 0.95, sy = BB - 505 * ss;
  const arm = 0.62 * fadeIn(f, tPay - 4, 8) * (1 - fadeIn(f, t100, 8));
  const [hx, hy] = hand(sx, sy, ss, arm);
  const tv = pop(f, -6, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        {/* the TV with its price, small at the top */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - fadeIn(f, tMonth - 4, 8)}}>
          <TV f={f} x={470} y={250} w={250} s={tv * (1 + 0.06 * bump(f, tTV + 4, 8))} />
          <Tag v="400" w={190} rot={8 + Math.sin(f / 9) * 3} style={{left: 610, top: 280, ...pv(1 + 0.12 * bump(f, t400 + 6, 8))}} />
        </div>
        <Month x={540} y={262} v={`${Math.max(1, m)}`} s={pop(f, tMonth - 4, 9) * (1 + 0.06 * bump(f, tYear + 3, 8))} bg={m >= 12 ? C.gold : C.white} />
        <Col x={RX} base={BB} built={built} gone={gone} glow={0.4 * bump(f, t100 + 4, 8)} flyTo={[hx + 20, hy]} />
        <Col x={LX} base={BB} built={built} gone={gone} glow={0.4 * bump(f, t100 + 4, 8)} flyTo={[hx - 40, hy]} />
        <Total x={RX} y={colTop(BB, kept) - 110} v={`${tot}`} s={pop(f, t400 + 2, 9) * (1 + 0.08 * bump(f, t100 + 3, 8))} bg={C.white} />
        <Total x={LX} y={colTop(BB, kept) - 110} v={`${tot}`} s={pop(f, t400 + 2, 9) * (1 + 0.08 * bump(f, t100 + 3, 8))} />
        <ColLabels o={fadeIn(f, 0, 8)} />
        <Chip x={hx + 10} y={hy - 70} s={pop(f, t25 - 2, 9) * (1 - fadeIn(f, tMonth + 6, 6))} v="−25" size={60} bg={C.green} />
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={f < tStay ? 0.4 : 0} surprise={0.4 * bump(f, t100 + 4, 14)} nod={0.08 * bump(f, t25 + 8, 10)} />
        <Source text="مثال افتراضي" f={f} at={2} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const kept4 = (i: number) => (i < 4 ? 1 : 0);
const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFirst = wf('choice', 'الأول');
  const t100 = wf('choice', 'المئة');
  const tOnly = wf('choice', 'فقط');
  const tSecond = wf('choice', 'الثاني');
  const tHow = wf('choice', 'كم');
  const tPay = wf('choice', 'يدفع', 1);
  const hiR = bump(f, tFirst + 4, 12), hiL = bump(f, tSecond + 4, 12);
  const ok = pop(f, tOnly - 2, 9);
  const qm = pop(f, tHow - 2, 9) * (1 + 0.1 * bump(f, tPay + 6, 6));
  const sx = 540, ss = 0.95, sy = BB - 505 * ss;
  const top = colTop(BB, 4);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Month x={540} y={262} v="12" s={1} bg={C.gold} />
        <Offer x={RX} y={420} w={250} kind="zero" s={pop(f, tFirst - 4, 9)} glow={0.5 * hiR} title={false} />
        <Offer x={LX} y={420} w={250} kind="cond" s={pop(f, tSecond - 4, 9)} glow={0.5 * hiL} title={false} />
        <Col x={RX} base={BB} built={kept4} glow={0.5 * hiR} />
        <Col x={LX} base={BB} built={kept4} glow={0.5 * hiL} />
        <Total x={RX} y={top - 110} v="100" s={1 + 0.12 * bump(f, t100 + 3, 8)} bg={C.white} border={ok > 0.5 ? C.green : undefined} />
        <Check x={RX + 110} y={top - 150} s={ok} size={80} />
        <Total x={LX} y={top - 110} v="100" s={1} />
        {/* the open question: «100 + ؟» on the second offer, no answer shown */}
        <div style={{position: 'absolute', left: LX - 110, width: 220, top: top - 200, textAlign: 'center', ...pv(qm)}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 2, direction: 'ltr', background: C.red, border: `5px solid ${C.white}`, borderRadius: 999, padding: '0 22px'}}><Num v="+" size={60} color={C.white} />{ar('؟', 58, C.white)}</span>
        </div>
        <ColLabels hiL={hiL} hiR={hiR} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tSecond ? 1 : -1} surprise={0.5 * bump(f, tHow + 2, 12)} nod={0.1 * bump(f, tOnly + 4, 10)} />
        <Source text="مثال افتراضي · فائدة 25% سنويًا" f={f} at={-10} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t100 = wf('reveal', 'مئة');
  const t65 = wf('reveal', 'وستين');
  const tSays = wf('reveal', 'يقول');
  const tIf = wf('reveal', 'إذا');
  const tPaid = wf('reveal', 'سددت');
  const tFull = wf('reveal', 'كاملا');
  const drop = lerp(f, [t100 - 2, t100 + 6], [0, 1], inOut);
  const land = bump(f, t100 + 6, 8);
  const tot = roll(f, t100 + 2, 100, 165, Math.max(10, t65 - t100 + 6));
  const card = pop(f, tSays - 8, 10);
  const lens = pop(f, tIf - 8, 10);
  const ifHi = lerp(f, [tIf - 2, tIf + 6], [0, 1]);
  const fine = fadeIn(f, tPaid - 2, 8);
  const shake = land * Math.sin(f * 2.6) * 10;
  const sx = 540, ss = 0.95, sy = BB - 505 * ss;
  const top = colTop(BB, 4, 1);
  const cardW = 430, cardX = 540, cardY = 240;
  // «إذا» sits at the fine-print line of the big card
  const lx = cardX + cardW * 0.25, ly = cardY + (256 + 22) * (cardW / 300) * 0.5 + 150;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04} origin="50% 70%">
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Col x={RX} base={BB} built={kept4} o={1} />
          <Col x={LX} base={BB} built={kept4} interest={drop} ihit={land} red={fine > 0.5 ? 1 : 0} />
          <Total x={RX} y={colTop(BB, 4) - 110} v="100" s={1} bg={C.white} border={C.green} />
          <Total x={LX} y={lerp(drop, [0, 1], [colTop(BB, 4), top]) - 110} v={`${tot}`} s={1 + 0.18 * land + 0.08 * bump(f, t65 + 4, 8)} bg={C.red} color={C.white} border={C.white} />
          <Chip x={LX - 10} y={top - 175} s={pop(f, t100 + 4, 9)} v="+65" size={56} rot={-6} />
          <ColLabels hiL={bump(f, tSays, 12)} />
          {/* the second offer, enlarged: the fine print */}
          <Offer x={cardX} y={cardY} w={cardW} kind="cond" s={card} ifHi={ifHi} fine={fine} rot={-2} title={false} />
          <Lens x={lerp(lens, [0, 1], [cardX + 330, cardX + 128])} y={lerp(lens, [0, 1], [cardY + 520, cardY + 335])} r={62} s={lens} />
          <Sami f={f} x={sx} y={sy} s={ss} look={f < tSays ? -1 : 0} surprise={0.95 * fadeIn(f, t100, 6) * (1 - 0.4 * fadeIn(f, tFull, 10))} tired={0.4 * fadeIn(f, tFull, 8)} />
          <Source text="مثال افتراضي · فائدة 25% سنويًا" f={f} at={-10} y={1318} />
          {void lx}{void ly}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLeft = wf('mechanism', 'بقيت');
  const t100 = wf('mechanism', 'مئة');
  const tBack = wf('mechanism', 'فعادت');
  const tDay = wf('mechanism', 'يوم');
  const tBuy = wf('mechanism', 'الشراء');
  const tAdd = wf('mechanism', 'وأضيفت');
  const tAll = wf('mechanism', 'كلها');
  const tOnce = wf('mechanism', 'واحدة');
  // 12 month tiles, RTL: month 1 at the right (purchase day), month 12 at the left
  const tx = (m: number) => 960 - (m - 1) * 80;
  const row = pop(f, -4, 10);
  const rem = pop(f, t100 - 3, 9);
  // playhead rewinds from month 12 to the purchase day
  const ph = lerp(f, [tBack - 2, tBuy + 4], [12.6, 0.4], inOut);
  const coin = (m: number) => (ph <= m ? 1 : 0);
  const gather = lerp(f, [tAdd - 2, tAll + 6], [0, 1], inOut);
  const fx = 600, fy = 820;
  const fm = pop(f, tOnce - 3, 9);
  const sx = 200, ss = 1.1, sy = 1240 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[600, 600]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        {/* purchase day */}
        <div style={{position: 'absolute', left: 800, width: 240, top: 255, textAlign: 'center', ...pv(row * (1 + 0.1 * bump(f, tDay + 4, 8)))}}>
          <TV f={f} x={120} y={0} w={150} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 120}}>{ar('يوم الشراء', 40, C.gold)}</div>
        </div>
        {/* the rewind clock */}
        <div style={{position: 'absolute', left: 330, top: 260, ...pv(pop(f, tBack - 4, 9))}}>
          <svg width={150} height={150} viewBox="-75 -75 150 150">
            <circle r={66} fill={C.navy2} stroke={C.red} strokeWidth={8} />
            <line x1={0} y1={0} x2={0} y2={-46} stroke={C.white} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-(f - tBack) * 22})`} />
            <line x1={0} y1={0} x2={30} y2={0} stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
            <path d="M -60 -30 L -74 -48 L -46 -46 Z" fill={C.red} />
          </svg>
        </div>
        {/* month track */}
        <div style={{position: 'absolute', left: 60, width: 960, top: 520, height: 10, borderRadius: 5, background: C.navy3, ...pv(row)}} />
        {Array.from({length: 12}).map((_, k) => {
          const m = k + 1;
          const c = coin(m);
          const g = gather;
          const x0 = tx(m), y0 = 560;
          const cx = lerp(g, [0, 1], [x0, fx - 120]), cy = lerp(g, [0, 1], [y0 + 40, fy + 40]) - Math.sin(g * Math.PI) * 140;
          return (
            <React.Fragment key={m}>
              <div style={{position: 'absolute', left: x0 - 34, top: 470, width: 68, height: 100, borderRadius: 14, background: ph <= m ? '#3b1a28' : C.white, border: `4px solid ${ph <= m ? C.red : C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...pv(row)}}>
                <Num v={`${m}`} size={40} color={ph <= m ? C.white : C.navy} />
              </div>
              {c > 0 && g < 0.99 && <div style={{position: 'absolute', left: cx - 22, top: cy, width: 44, height: 44, borderRadius: 22, background: C.red, border: `4px solid ${C.white}`, scale: String(pop(f, tBack + (12 - m) * ((tBuy - tBack) / 12), 9)), opacity: 1 - g * 0.3}} />}
            </React.Fragment>
          );
        })}
        {/* the playhead */}
        <div style={{position: 'absolute', left: 960 - (ph - 1) * 80 - 4, top: 440, width: 8, height: 160, background: C.red, boxShadow: `0 0 20px ${C.red}`, opacity: fadeIn(f, tBack - 4, 6) * (1 - fadeIn(f, tAdd, 8))}} />
        {/* what is left at month 12 */}
        {/* all at once */}
        <Formula x={fx + 80} y={fy} s={rem * (1 + 0.08 * bump(f, t100 + 4, 8))} terms={[[<Num v="100" size={80} color={C.navy} />, 1], [op('+'), pop(f, tAdd - 4, 9)], [<Num v="65" size={80} color={C.red} />, fadeIn(f, tAll + 4, 6) * 1.2], [op('='), fm], [<Num v="165" size={96} color={C.red} />, fm * (1 + 0.15 * bump(f, tOnce + 4, 8))]]} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tBack ? 1 : 1} surprise={0.6 * bump(f, tBack + 6, 14)} tired={0.4 * fadeIn(f, tOnce, 10)} />
        <Source text="مثال الهيئة: الفائدة على الرصيد كل شهر · طريقة الحساب تختلف بين العقود" f={f} at={tBack} y={1318} />
        {void tLeft}
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tReg = wf('evidence', 'هيئة');
  const tUS = wf('evidence', 'أمريكا');
  const tDiff = wf('evidence', 'الفرق');
  const tWarn = wf('evidence', 'وتنبه');
  const tMin = wf('evidence', 'الحد');
  const tNot = wf('evidence', 'يكفي');
  const reg = pop(f, -2, 9) * (1 + 0.08 * bump(f, tReg + 4, 8));
  const us = pop(f, tUS - 3, 9);
  const half2 = lerp(f, [tWarn - 6, tWarn + 4], [0, 1], inOut);
  const diff = pop(f, 4, 10) * (1 + 0.08 * bump(f, tDiff + 4, 8));
  const minBar = lerp(f, [tMin, tNot + 4], [0, 0.75], inOut);
  const no = pop(f, tNot - 2, 9);
  const sx = 230, ss = 0.95, sy = 1260 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[600, 600]} tint={KEY} />
      <Cam d={d} from={1.04} to={1.0}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 255, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, direction: 'rtl', opacity: 1 - 0.5 * half2}}>
          <span style={{...pv(reg), display: 'inline-flex', alignItems: 'center', background: C.gold, borderRadius: 22, padding: '4px 24px'}}>{ar('هيئة حماية المستهلك المالي', 50, C.navy)}</span>
          <span style={{...pv(us), display: 'inline-flex', alignItems: 'center', gap: 10, background: C.white, borderRadius: 22, padding: '2px 22px'}}>
            <svg width={40} height={52} viewBox="-22 -28 44 56"><path d="M 0 26 C -20 2 -20 -6 -20 -8 A 20 20 0 1 1 20 -8 C 20 -6 20 2 0 26 Z" fill={C.red} /><circle cy={-8} r={8} fill={C.white} /></svg>{ar('أمريكا', 46, C.navy)}
          </span>
        </div>
        {/* half 1: the difference, side by side */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - half2}}>
          <Offer x={880} y={520} w={240} kind="zero" s={diff} rot={3} title={false} />
          <Offer x={540} y={520} w={240} kind="cond" s={diff} rot={-3} ifHi={bump(f, tDiff + 6, 14)} title={false} />
          <div style={{position: 'absolute', left: 665, top: 600, width: 90, height: 90, borderRadius: 45, background: C.red, border: `5px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...pv(pop(f, tDiff + 2, 9))}}><Num v="≠" size={62} color={C.white} /></div>
        </div>
        {/* half 2: the minimum payment does not reach the end of the offer */}
        <div style={{position: 'absolute', inset: 0, opacity: half2}}>
          <div style={{position: 'absolute', left: 430, width: 560, top: 520, height: 90, borderRadius: 45, background: C.navy3, border: `4px solid ${C.white}55`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${minBar * 100}%`, background: `linear-gradient(270deg, ${C.gold}, #e2b632)`}} />
            <div style={{position: 'absolute', right: 20, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}>{ar('الحد الأدنى', 44, C.navy)}</div>
          </div>
          {/* finish flag at the end of the offer (left = later in RTL) */}
          <div style={{position: 'absolute', left: 400, top: 430, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <svg width={70} height={90} viewBox="0 0 70 90"><rect x={6} y={0} width={8} height={90} fill={C.white} /><path d="M 14 4 L 64 18 L 14 34 Z" fill={C.green} /></svg>
          </div>
          <div style={{position: 'absolute', left: 340, width: 200, top: 630, textAlign: 'center'}}><span style={{display: 'inline-flex', alignItems: 'center', gap: 8, direction: 'rtl'}}>{ar('نهاية العرض', 36, C.green)}</span></div>
          <Stamp text="لا يكفي غالبًا" s={no} x={520} y={720} rot={-8} size={64} />
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} arm={0.5 * fadeIn(f, tReg, 10)} look={1} surprise={0.5 * bump(f, tNot + 6, 12)} nod={0.12 * bump(f, tDiff + 4, 10)} />
        <Source text="CFPB · Ask CFPB (rev. 22 Jan 2024) · CFPB 8 Jun 2017" f={f} at={tReg} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tLook = wf('payoff', 'فابحث');
  const tIf = wf('payoff', 'إذا');
  const tDiv = wf('payoff', 'واقسم');
  const tPrice = wf('payoff', 'السعر');
  const tMonths = wf('payoff', 'أشهر');
  const tOffer = wf('payoff', 'العرض');
  const tPay = wf('payoff', 'وادفعه');
  const tFull = wf('payoff', 'كاملا');
  const tEnd = wf('payoff', 'نهايته');
  const card = pop(f, tLook - 6, 10) * (1 - fadeIn(f, tDiv - 2, 8) * 0.0);
  const lens = lerp(f, [tLook - 2, tIf], [0, 1], inOut);
  const found = pop(f, tIf, 9);
  const half2 = lerp(f, [tDiv - 6, tDiv + 2], [0, 1], inOut);
  // 12 tiles of 34 fill the track as «وادفعه كاملًا» is spoken
  const tile = (i: number) => pop(f, tPay - 4 + (i * (tFull - tPay + 10)) / 12, 12);
  const done = pop(f, tEnd - 2, 9);
  const sx = 200, ss = 0.92, sy = 1240 - 505 * ss;
  const cardX = 640, cardY = 270, cardW = 480;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        {/* half 1: find «إذا» */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - half2}}>
          <Offer x={cardX} y={cardY} w={cardW} kind="cond" s={card} ifHi={found} fine={lens} rot={-2} title={false} />
          <Lens x={lerp(lens, [0, 1], [cardX - 160, cardX + 120])} y={lerp(lens, [0, 1], [cardY + 120, cardY + 395])} r={78} s={pop(f, tLook - 4, 9)} />
          <div style={{position: 'absolute', left: cardX - 240, width: 480, top: cardY + 560, textAlign: 'center', ...pv(found)}}>{ar('اقرأ الشرط', 56, C.gold)}</div>
        </div>
        {/* half 2: divide the price by the months, pay that each month */}
        <div style={{position: 'absolute', inset: 0, opacity: half2}}>
          <TV f={f} x={640} y={250} w={220} s={half2} />
          <Formula x={640} y={470} s={pop(f, tDiv - 4, 9)} terms={[[<Num v="400" size={84} color={C.navy} />, pop(f, tPrice - 3, 9)], [op('÷', 96), pop(f, tMonths - 4, 9)], [<Num v="12" size={84} color={C.navy} />, pop(f, tMonths - 2, 9)], [op('≈'), pop(f, tOffer - 3, 9)], [<Num v="34" size={96} color={C.green} />, pop(f, tOffer, 9) * (1 + 0.12 * bump(f, tOffer + 6, 8))]]} />
          <div style={{position: 'absolute', left: 400, width: 600, top: 660, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, direction: 'rtl'}}>
            {Array.from({length: 12}).map((_, i) => (
              <div key={i} style={{height: 76, borderRadius: 14, background: C.green, border: `3px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...pv(tile(i))}}><Num v="34" size={40} color={C.white} /></div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 400, width: 600, top: 860, textAlign: 'center', ...pv(pop(f, tFull + 4, 9))}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 12, direction: 'ltr', background: C.navy2, border: `5px solid ${C.green}`, borderRadius: 24, padding: '2px 24px'}}><Num v="34 × 12 = 408 ≥ 400" size={50} color={C.white} /></span>
          </div>
          <Stamp text="قبل نهاية العرض" s={done} x={470} y={980} rot={-6} size={54} color={C.green} />
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={1} surprise={0.5 * bump(f, tIf + 4, 12)} nod={0.12 * bump(f, tEnd + 4, 10)} />
        <Source text="مثال افتراضي · ليست نصيحة مالية فردية" f={f} at={tDiv} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];
const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const sx = 300, sy = 620, ss = 1.0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <TV f={f} x={760} y={560} w={330} />
        <Sami f={f} x={sx} y={sy} s={ss} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={1} />
        <Stamp text="ابحث عن إذا" s={pop(f, 8, 10)} x={560} y={1000} rot={-8} size={56} />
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

export const Ep32Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['فوائد', 'أكثر', 'بأربعمئة', 'خمسة', 'وعشرين', 'مئة', 'المئة', 'الثاني', 'كم', 'وخمسة', 'وستين', 'إذا', 'كاملا', 'الشراء', 'واحدة', 'الفرق', 'يكفي', 'واقسم', 'أشهر', 'نهايته']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
