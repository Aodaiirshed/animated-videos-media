import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep31_scenes.json';

// الفخ المالي — EP31 «سدَّدَ سامي ثمنَ هاتفِه كاملًا… فلماذا ما زالَ يدفعُ خمسين؟» (bundled phone contract that keeps the handset price after it is paid off).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip, hand) reused from the pilot/EP22–EP30; all EP31 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.6;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep31Frames = Math.ceil(timing.duration * FPS);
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


/* ---------- EP31 objects: smartphone, SIM card, unit stacks (10 per block), bill, month counter, notification ---------- */
const KEY = '#44501c';   // EP31 key colour: olive (EP30 emerald, EP29 violet, EP28 cobalt, EP27 wine, EP26 rust, EP25 teal)
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const ar = (t: string, size: number, color = C.white, extra?: React.CSSProperties) => (
  <span style={{direction: 'rtl', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1.1, whiteSpace: 'nowrap', ...extra}}>{t}</span>
);

/** SIM card glyph. */
const Sim: React.FC<{size: number; color?: string}> = ({size, color = C.white}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 100 130" style={{display: 'inline-block', verticalAlign: 'middle', overflow: 'visible'}}>
    <path d="M 8 0 L 70 0 L 100 30 L 100 122 Q 100 130 92 130 L 8 130 Q 0 130 0 122 L 0 8 Q 0 0 8 0 Z" transform="translate(5 6)" fill="#000" opacity={0.3} />
    <path d="M 8 0 L 70 0 L 100 30 L 100 122 Q 100 130 92 130 L 8 130 Q 0 130 0 122 L 0 8 Q 0 0 8 0 Z" fill={color} />
    <rect x={22} y={46} width={56} height={52} rx={8} fill={C.gold} />
    <path d="M 22 64 L 78 64 M 22 80 L 78 80 M 50 46 L 50 98" stroke={C.goldD} strokeWidth={4} />
  </svg>
);
/** Small phone glyph (for labels and blocks). */
const PhoneG: React.FC<{size: number; color?: string; screen?: string}> = ({size, color = '#0c131b', screen = '#2b3e52'}) => (
  <svg width={size * 0.56} height={size} viewBox="0 0 56 100" style={{display: 'inline-block', verticalAlign: 'middle', overflow: 'visible'}}>
    <rect x={0} y={0} width={56} height={100} rx={10} fill={color} stroke="#5d7187" strokeWidth={3} />
    <rect x={5} y={9} width={46} height={78} rx={5} fill={screen} />
    <circle cx={28} cy={93} r={3} fill="#5d7187" />
  </svg>
);

/** Smartphone in hand. paid = progress bar 0..1; tick = paid check. */
const Phone: React.FC<{f: number; x: number; y: number; s?: number; rot?: number; paid?: number; tick?: number; glow?: number; notif?: number; month?: string}> = ({f, x, y, s = 1, rot = 0, paid = 1, tick = 0, glow = 0, notif = 0, month}) => (
  <div style={{position: 'absolute', left: x - 115, top: y - 210, width: 230, height: 420, scale: String(s), rotate: `${rot}deg`, opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 10, top: 12, width: 230, height: 420, borderRadius: 40, background: '#05090d'}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#0c131b', border: '6px solid #34465a', boxShadow: `0 24px 50px rgba(0,0,0,0.55), 0 0 ${70 * glow}px ${C.green}`}}>
      <div style={{position: 'absolute', left: 12, right: 12, top: 16, bottom: 16, borderRadius: 30, background: `linear-gradient(180deg, ${KEY}, ${C.navy2})`, overflow: 'hidden'}}>
        {/* 24 payment segments */}
        <div style={{position: 'absolute', left: 18, right: 18, top: 40, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5}}>
          {Array.from({length: 24}).map((_, i) => <div key={i} style={{height: 22, borderRadius: 5, background: i < Math.round(paid * 24) ? C.green : 'rgba(255,255,255,0.18)'}} />)}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center'}}><Num v={`${Math.round(paid * 24)}/24`} size={50} color={C.white} /></div>
        {month && <div style={{position: 'absolute', left: 0, right: 0, top: 222, textAlign: 'center'}}><Num v={month} size={40} color={C.gold} /></div>}
        <div style={{position: 'absolute', left: 64, top: 268, width: 80, height: 80, borderRadius: 40, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(tick), opacity: Math.min(1, tick * 1.6), boxShadow: `0 0 ${30 * tick}px ${C.green}`, fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.white}}>✓</div>
        {/* notification bubble */}
        <div style={{position: 'absolute', left: 10, right: 10, top: lerp(notif, [0, 1], [-120, 14]), height: 96, borderRadius: 20, background: C.white, boxShadow: '0 10px 20px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, direction: 'rtl', opacity: notif}}>
          <svg width={26} height={30} viewBox="-18 -20 36 40"><path d="M -12 8 L -12 -4 Q -12 -16 0 -16 Q 12 -16 12 -4 L 12 8 L 16 12 L -16 12 Z" fill={C.gold} stroke={C.goldD} strokeWidth={3} /><circle cy={16} r={4} fill={C.goldD} /></svg>
          {ar('عقدُك ينتهي', 24, C.navy)}
        </div>
      </div>
    </div>
    {void f}
  </div>
);

/** Unit stack: n blocks of 10, built bottom-up. phoneFrom = index where the phone share starts; split lifts that share. */
const BH = 80, BW = 210;
const Stack: React.FC<{x: number; base: number; n: number; built: (i: number) => number; phoneFrom?: number; split?: number; lift?: number; glow?: number; o?: number; dim?: number}> = ({x, base, n, built, phoneFrom = 99, split = 0, lift = 0, glow = 0, o = 1, dim = 0}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <div style={{position: 'absolute', left: x - BW / 2 - 20, top: base - 4, width: BW + 40, height: 14, borderRadius: 7, background: C.navy3}} />
    {Array.from({length: n}).map((_, i) => {
      const p = built(i);
      if (p < 0.01) return null;
      const isPhone = i >= phoneFrom;
      const top = base - (i + 1) * BH - (isPhone ? lift : 0);
      const fill = isPhone && split > 0.01
        ? `repeating-linear-gradient(45deg, ${C.red} 0px, ${C.red} 14px, ${C.redD} 14px, ${C.redD} 28px)`
        : `linear-gradient(90deg, ${C.gold}, #e2b632)`;
      return (
        <div key={i} style={{position: 'absolute', left: x - BW / 2, top: top - (1 - Math.min(1, p)) * 160, width: BW, height: BH - 6, opacity: Math.min(1, p * 3) * (1 - 0.6 * dim), filter: dim > 0.3 ? 'grayscale(0.8)' : undefined}}>
          <div style={{position: 'absolute', left: 7, top: 7, width: BW, height: BH - 6, borderRadius: 12, background: isPhone && split > 0.01 ? '#6e1f1f' : C.goldD}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 12, background: fill, boxShadow: `0 0 ${40 * glow}px ${isPhone && split > 0.01 ? C.red : C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Num v="10" size={38} color={isPhone && split > 0.01 ? C.white : C.navy} />
          </div>
        </div>
      );
    })}
  </div>
);

/** Bill card: title + amount (LTR) + optional month row. */
const Bill: React.FC<{x: number; y: number; w?: number; title: React.ReactNode; icon?: React.ReactNode; value: string; s?: number; rot?: number; glow?: number; tone?: 'gold' | 'white' | 'grey'; strike?: number; vColor?: string}> = ({x, y, w = 340, title, icon, value, s = 1, rot = 0, glow = 0, tone = 'gold', strike = 0, vColor}) => {
  const k = w / 340;
  const bg = tone === 'gold' ? C.gold : tone === 'white' ? C.white : '#8a97a5';
  const edge = tone === 'gold' ? C.goldD : '#7d8a98';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 340 * k, scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
      <div style={{position: 'absolute', left: 12 * k, top: 14 * k, width: w, height: 340 * k, borderRadius: 30 * k, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 30 * k, background: bg, boxShadow: `0 28px 56px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${bg}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{typeof title === 'string' ? ar(title, 42 * k, bg === '#8a97a5' ? C.white : bg) : title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 86 * k, height: 110 * k, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 206 * k, textAlign: 'center'}}><Num v={value} size={120 * k} color={vColor ?? C.navy} /></div>
        <div style={{position: 'absolute', left: 40 * k, right: 40 * k, top: 260 * k, height: 12 * k, background: C.red, rotate: '-12deg', scale: `${strike} 1`, transformOrigin: '0 50%', opacity: strike > 0.01 ? 1 : 0}} />
      </div>
    </div>
  );
};
const Plus: React.FC<{size: number}> = ({size}) => <Num v="+" size={size} color={C.white} />;
/** Month chip: «الشهر» + number. */
const Month: React.FC<{x: number; y: number; v: string; s?: number; color?: string; bg?: string}> = ({x, y, v, s = 1, color = C.navy, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 160, width: 320, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, direction: 'rtl', background: bg, borderRadius: 24, padding: '6px 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.45)'}}>{ar('الشهر', 46, color)}<Num v={v} size={58} color={color} /></span>
  </div>
);
const Formula: React.FC<{x: number; y: number; s: number; terms: [React.ReactNode, number][]; bg?: string}> = ({x, y, s, terms, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{display: 'inline-flex', direction: 'ltr', alignItems: 'center', gap: 18, background: bg, borderRadius: 30, padding: '8px 34px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p], i) => <span key={i} style={{display: p < 0.02 ? 'none' : 'inline-flex', alignItems: 'center', scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.6)}}>{t}</span>)}
    </div>
  </div>
);
const op = (t: string, z = 80) => <Num v={t} size={z} color={C.grey} />;

/* layout shared by the comparison scenes: right (read first) = his bill 50, left = the line alone 20 */
const BB = 1230, RX = 790, LX = 290;
const ColLabels: React.FC<{o?: number}> = ({o = 1}) => (
  <div style={{opacity: o}}>
    <div style={{position: 'absolute', left: RX - 170, width: 340, top: BB + 16, textAlign: 'center'}}><span style={{display: 'inline-flex', alignItems: 'center', gap: 10, direction: 'rtl'}}><Sim size={40} color={C.white} />{ar('+', 44, C.white)}<PhoneG size={56} />{ar('فاتورته', 44, C.gold)}</span></div>
    <div style={{position: 'absolute', left: LX - 170, width: 340, top: BB + 16, textAlign: 'center'}}><span style={{display: 'inline-flex', alignItems: 'center', gap: 10, direction: 'rtl'}}><Sim size={40} color={C.white} />{ar('الخط وحده', 44, C.white)}</span></div>
  </div>
);
const Total: React.FC<{x: number; y: number; v: string; s: number; color?: string; bg?: string}> = ({x, y, v, s, color = C.navy, bg = C.gold}) => (
  <div style={{position: 'absolute', left: x - 110, width: 220, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <span style={{display: 'inline-block', background: bg, borderRadius: 24, padding: '2px 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}><Num v={v} size={84} color={color} /></span>
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPaid = wf('hook', 'سدد');
  const tFull = wf('hook', 'كاملا');
  const tWhy = wf('hook', 'فلماذا');
  const tStill = wf('hook', 'زال');
  const t50 = wf('hook', 'خمسين');
  const tick = pop(f, tFull - 2, 9);
  const paid = lerp(f, [tPaid, tFull], [0.83, 1], inOut);
  const hit50 = bump(f, t50 + 3, 8);
  const q = pop(f, tWhy - 2, 9);
  const coin = lerp(f, [tStill, t50 + 2], [0, 1], inOut);
  const arm = 0.62;
  const look = f < tWhy ? 0.2 : f < t50 - 2 ? 1 : -1;
  if (POSE === 'A') {
    const sx = 540, sy = 640, ss = 1.3;
    const [hx, hy] = hand(sx, sy, ss, arm);
    // coin travels from Sami's phone to his bill on «ما زال يدفع»
    const cx = lerp(coin, [0, 1], [hx + 30, RX + 40]), cy = lerp(coin, [0, 1], [hy - 40, 470]) - Math.sin(coin * Math.PI) * 180;
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <Bill x={RX} y={240 + lerp(f, [0, 8], [30, 0])} w={300} title="فاتورته" icon={<span style={{display: 'inline-flex', alignItems: 'center', gap: 12, direction: 'ltr'}}><Sim size={58} color={C.navy} /><Plus size={56} /><PhoneG size={92} /></span>} value="50" vColor={C.redD} s={1 + 0.14 * hit50} rot={-3} glow={0.6 * hit50} />
          <Bill x={LX} y={240 + lerp(f, [0, 8], [50, 0])} w={300} tone="white" title="الخط وحده" icon={<Sim size={70} color={C.navy} />} value="20" rot={3} />
          <div style={{position: 'absolute', left: 490, top: 350, width: 100, height: 100, borderRadius: 50, background: C.red, border: `5px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(0.9 + 0.25 * hit50), boxShadow: `0 0 30px ${C.red}88`}}><Num v="≠" size={70} color={C.white} /></div>
          <div style={{position: 'absolute', left: 40, width: 260, top: 700, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}>
            <span style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 130, height: 130, borderRadius: 65, background: C.navy, border: `6px solid ${C.gold}`}}>{ar('؟', 100, C.gold)}</span>
          </div>
          <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.35 + 0.55 * fadeIn(f, tWhy, 8)} nod={0.08 * bump(f, tFull, 10)} arm={arm} />
          <Phone f={f} x={hx + 30} y={hy + 40} s={0.72 * (1 + 0.08 * bump(f, tFull, 8))} rot={-8 + Math.sin(f / 10) * 2} paid={paid} tick={tick} glow={0.6 * bump(f, tFull, 10)} />
          {coin > 0.01 && coin < 0.99 && <Coin x={cx} y={cy} r={34} />}
        </Cam>
      </AbsoluteFill>
    );
  }
  const sx = 790, sy = 640, ss = 1.3;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[460, 560]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Bill x={290} y={250} w={300} title="فاتورته" value="50" vColor={C.redD} s={1 + 0.14 * hit50} rot={-3} />
        <Bill x={290} y={640} w={300} tone="white" title="الخط وحده" value="20" rot={3} />
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={-1} surprise={0.35 + 0.55 * fadeIn(f, tWhy, 8)} arm={arm} />
        <Phone f={f} x={hx + 30} y={hy + 40} s={0.72} rot={-8} paid={paid} tick={tick} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAgo = wf('situation', 'سنتين');
  const tTook = wf('situation', 'أخذ');
  const tPhone = wf('situation', 'الهاتف');
  const tLine = wf('situation', 'خط');
  const t50 = wf('situation', 'بخمسين');
  const tMonth = wf('situation', 'الشهر');
  const tSame = wf('situation', 'والخط');
  const tNo = wf('situation', 'بلا');
  const t20 = wf('situation', 'بعشرين');
  // calendar flips back two years
  const back = pop(f, 0, 10);
  const yr = 24;
  // bundle: phone + SIM merge into the right column
  const ph = pop(f, tPhone - 3, 9), sim = pop(f, tLine - 3, 9);
  const merge = lerp(f, [t50 - 6, t50 + 2], [0, 1], inOut);
  const b50 = (i: number) => pop(f, t50 - 2 + i * 3, 12);
  const b20 = (i: number) => pop(f, t20 - 2 + i * 4, 12);
  const left = pop(f, tSame - 3, 9);
  const noPh = lerp(f, [tNo - 2, tNo + 6], [0, 1]);
  const sx = 540, ss = 0.95, sy = BB - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        {/* months counted back on «قبل سنتين» */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', scale: String(back * (1 + 0.06 * bump(f, tAgo + 4, 8))), opacity: Math.min(1, back * 1.6) * (1 - fadeIn(f, tTook + 4, 8))}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 16, direction: 'rtl', background: C.white, borderRadius: 26, padding: '6px 30px'}}>{ar('قبل', 56, C.navy)}<Num v={`${yr}`} size={70} color={C.redD} />{ar('شهرًا', 56, C.navy)}</span>
        </div>
        {/* the bundle: phone + SIM above the right column */}
        <div style={{position: 'absolute', left: RX - 160, width: 320, top: lerp(merge, [0, 1], [340, 460]), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: lerp(merge, [0, 1], [26, 6]), direction: 'ltr', scale: String(lerp(merge, [0, 1], [1, 0.7]))}}>
          <span style={{scale: String(sim), opacity: Math.min(1, sim * 1.6), display: 'inline-flex'}}><Sim size={90} /></span>
          <span style={{scale: String(sim), opacity: Math.min(1, sim * 1.6), display: 'inline-flex'}}><Plus size={70} /></span>
          <span style={{scale: String(ph), opacity: Math.min(1, ph * 1.6), display: 'inline-flex', rotate: `${-6 + 4 * Math.sin(f / 12)}deg`}}><PhoneG size={170} /></span>
        </div>
        <Stack x={RX} base={BB} n={5} built={b50} glow={0.4 * bump(f, t50 + 14, 8)} />
        <Total x={RX} y={BB - 5 * BH - 120} v="50" s={pop(f, t50 + 10, 9) * (1 + 0.08 * bump(f, tMonth + 4, 8))} />
        <div style={{position: 'absolute', left: RX - 160, width: 320, top: BB - 5 * BH - 190, textAlign: 'center', opacity: fadeIn(f, tMonth - 2, 8)}}>{ar('كل شهر', 44, C.white)}</div>
        {/* the same line alone */}
        <div style={{position: 'absolute', left: LX - 160, width: 320, top: 560, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, direction: 'ltr', scale: String(left), opacity: Math.min(1, left * 1.6)}}>
          <Sim size={90} />
          <span style={{position: 'relative', display: 'inline-flex', opacity: 1 - 0.5 * noPh}}><PhoneG size={140} color="#3a4652" screen="#53606d" />
            <span style={{position: 'absolute', left: -14, right: -14, top: '48%', height: 12, background: C.red, rotate: '-35deg', scale: `${noPh} 1`, transformOrigin: '0 50%'}} /></span>
        </div>
        <Stack x={LX} base={BB} n={2} built={b20} />
        <Total x={LX} y={BB - 2 * BH - 120} v="20" s={pop(f, t20 + 6, 9)} bg={C.white} />
        <ColLabels o={fadeIn(f, tLine, 10)} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tSame ? 1 : -1} surprise={0.5 * bump(f, t20 + 6, 14)} nod={0.08 * bump(f, t50 + 8, 10)} />
        <Source text="مثال افتراضي" f={f} at={2} y={1310} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEnd = wf('choice', 'انتهت');
  const tYears = wf('choice', 'السنتان');
  const tOwn = wf('choice', 'ملكه');
  const tHow = wf('choice', 'فكم');
  const tNext = wf('choice', 'التالي');
  const t20 = wf('choice', 'عشرين');
  const t50 = wf('choice', 'خمسين');
  const paid = lerp(f, [tEnd - 6, tYears + 10], [0, 1], inOut);
  const tick = pop(f, tOwn - 3, 9);
  const m25 = pop(f, tNext - 4, 9);
  const o20 = pop(f, t20 - 2, 9), o50 = pop(f, t50 - 2, 9);
  const sx = 540, ss = 0.95, sy = BB - 505 * ss;
  const arm = 0.62;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Stack x={RX} base={BB} n={5} built={() => 1} o={0.9} />
        <Stack x={LX} base={BB} n={2} built={() => 1} o={0.9} />
        <ColLabels />
        {/* the 24 payments fill on the big phone, then «owned» */}
        <Phone f={f} x={540} y={470} s={1.0 * (1 + 0.06 * bump(f, tOwn, 8)) * (1 - 0.45 * fadeIn(f, tHow - 4, 10))} rot={0} paid={paid} tick={tick} glow={0.6 * bump(f, tOwn, 10)} />
        <Stamp text="مِلْكُه" s={pop(f, tOwn, 9) * (1 - fadeIn(f, tHow - 2, 6))} x={620} y={560} rot={-10} size={70} color={C.green} />
        <Month x={540} y={262} v="25" s={m25 * (1 + 0.08 * bump(f, tNext + 4, 8))} bg={C.gold} />
        {/* the prediction: options appear as spoken, neither marked */}
        {[[RX, '50', o50], [LX, '20', o20]].map(([x, v, p], i) => (
          <div key={i} style={{position: 'absolute', left: (x as number) - 120, width: 240, top: 400, textAlign: 'center', scale: String((p as number) * (1 + 0.1 * bump(f, (i ? t20 : t50) + 4, 6))), opacity: Math.min(1, (p as number) * 1.6)}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, background: C.navy2, border: `5px solid ${C.gold}`, borderRadius: 26, padding: '4px 24px', direction: 'ltr'}}><Num v={v as string} size={80} color={C.gold} />{ar('؟', 62, C.white)}</span>
          </div>
        ))}
        <Sami f={f} x={sx} y={sy} s={ss} arm={0} look={f < t20 ? 0 : f < t50 ? -1 : 1} surprise={0.5 * bump(f, tHow + 2, 12)} nod={0.1 * bump(f, tOwn + 4, 10)} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1310} />
        {void hx}{void hy}{void arm}
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t50 = wf('reveal', 'خمسين');
  const tBill = wf('reveal', 'الفاتورة');
  const tSame = wf('reveal', 'تتغير');
  const t30 = wf('reveal', 'فالثلاثون');
  const tPrice = wf('reveal', 'ثمن');
  const tPhone = wf('reveal', 'الهاتف');
  const tStill = wf('reveal', 'زالت');
  const tPay = wf('reveal', 'تدفع');
  const rec = pop(f, -4, 9);
  const land = bump(f, 3, 8);
  const dim20 = fadeIn(f, 6, 10);
  const pair = pop(f, tBill - 3, 9);
  const eq = pop(f, tSame - 2, 9);
  const split = fadeIn(f, t30 - 3, 6);
  const lift = lerp(f, [t30 - 2, t30 + 8], [0, 40], inOut);
  const phTag = pop(f, tPhone - 3, 9);
  const flow = lerp(f, [tStill - 2, tPay + 20], [0, 1]);
  const shake = land * Math.sin(f * 2.6) * 9;
  const sx = 540, ss = 0.95, sy = BB - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.05} y={[0, 30]} origin="50% 70%">
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Stack x={RX} base={BB} n={5} built={() => 1} phoneFrom={2} split={split} lift={lift} glow={0.5 * bump(f, t30 + 4, 8)} />
          <Stack x={LX} base={BB} n={2} built={() => 1} dim={dim20 * (1 - split)} />
          <ColLabels />
          {/* x-ray labels on the split */}
          <div style={{position: 'absolute', left: RX + BW / 2 + 6, top: BB - 5 * BH - lift + 40, scale: String(phTag), opacity: Math.min(1, phTag * 1.6)}}>
            <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', background: C.red, borderRadius: 18, padding: '6px 10px', border: `4px solid ${C.white}`}}><PhoneG size={70} /><Num v="30" size={56} color={C.white} /></span>
          </div>
          <div style={{position: 'absolute', left: RX + BW / 2 + 6, top: BB - 2 * BH + 2, opacity: split}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 4, background: C.white, borderRadius: 16, padding: '2px 10px'}}><Sim size={30} color={C.navy} /><Num v="20" size={44} color={C.navy} /></span>
          </div>
          {/* coins still flowing out of the phone share */}
          {flow > 0.01 && flow < 1 && [0, 1, 2].map((i) => {
            const p = (flow * 3 + i / 3) % 1;
            return <Coin key={i} x={RX - 60 + i * 50} y={BB - 5 * BH - lift - 40 - p * 160} r={22} o={(1 - p) * Math.min(1, flow * 8)} />;
          })}
          {/* receipts: month 24 = month 25 */}
          <div style={{opacity: 1 - split}}>
            <Bill x={RX} y={250} w={260} title={<span style={{display: 'inline-flex', gap: 10, direction: 'rtl', alignItems: 'center'}}>{ar('الشهر', 34, C.gold)}<Num v="25" size={40} color={C.gold} /></span>} value="50" vColor={C.redD} s={rec * (1 + 0.15 * land)} rot={4} />
            <Bill x={LX} y={250} w={260} tone="grey" title={<span style={{display: 'inline-flex', gap: 10, direction: 'rtl', alignItems: 'center'}}>{ar('الشهر', 34, C.white)}<Num v="24" size={40} color={C.white} /></span>} value="50" s={pair} rot={-4} />
            <div style={{position: 'absolute', left: 490, top: 360, width: 100, height: 100, borderRadius: 50, background: C.navy, border: `5px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(eq)}}><Num v="=" size={70} color={C.gold} /></div>
          </div>
          {/* phone owned but still paid for */}
          <Phone f={f} x={300} y={470} s={0.75 * split} paid={1} tick={1} />
          <Stamp text="ما زالت تُدفَع" s={pop(f, tStill - 2, 9)} x={470} y={560} rot={-8} size={60} />
          <Sami f={f} x={sx} y={sy} s={ss} look={f < tBill ? 1 : f < t30 ? -1 : 1} surprise={0.95 * fadeIn(f, -2, 6) * (1 - 0.4 * split)} tired={0.45 * fadeIn(f, tPay, 8)} nod={0.12 * bump(f, tPay + 6, 10)} />
          <Source text="50 − 20 = 30 · مثال افتراضي" f={f} at={t30} y={1310} />
          {void tPrice}
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tUK = wf('evidence', 'بريطانيا');
  const tReg = wf('evidence', 'هيئة');
  const tSome = wf('evidence', 'بعض');
  const tStay = wf('evidence', 'يبقون');
  const tPrice = wf('evidence', 'السعر');
  const tEnd = wf('evidence', 'انتهاء');
  const tSince = wf('evidence', 'ومنذ');
  const t2020 = wf('evidence', 'وعشرين');
  const tNotif = wf('evidence', 'إشعارهم');
  const tMust = wf('evidence', 'إلزاميا');
  const uk = pop(f, 0, 9) * (1 + 0.1 * bump(f, tUK + 4, 8));
  const reg = pop(f, tReg - 2, 9);
  const half2 = lerp(f, [tSince - 6, tSince + 4], [0, 1], inOut);
  // timeline: 24 months then the contract end, bills keep coming at 50
  const tl = pop(f, 2, 10);
  const endMark = pop(f, tEnd - 3, 9);
  const after = (i: number) => pop(f, tPrice - 2 + i * 5, 10);
  const yr = pop(f, t2020 - 6, 9);
  const notif = lerp(f, [tNotif - 4, tNotif + 6], [0, 1]);
  const must = pop(f, tMust - 2, 9);
  const sx = 300, ss = 0.95, sy = 1260 - 505 * ss;
  const arm = 0.62 * half2;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 600]} tint={KEY} />
      <Cam d={d} from={1.04} to={1.0}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 255, display: 'flex', justifyContent: 'center', gap: 24, direction: 'rtl', opacity: 1 - 0.6 * half2}}>
          <span style={{scale: String(uk), opacity: Math.min(1, uk * 1.6), display: 'inline-flex', alignItems: 'center', gap: 10, background: C.white, borderRadius: 22, padding: '4px 24px'}}>
            <svg width={44} height={56} viewBox="-22 -28 44 56"><path d="M 0 26 C -20 2 -20 -6 -20 -8 A 20 20 0 1 1 20 -8 C 20 -6 20 2 0 26 Z" fill={C.red} /><circle cy={-8} r={8} fill={C.white} /></svg>{ar('بريطانيا', 52, C.navy)}
          </span>
          <span style={{scale: String(reg), opacity: Math.min(1, reg * 1.6), display: 'inline-flex', alignItems: 'center', background: C.gold, borderRadius: 22, padding: '4px 24px'}}>{ar('هيئة الاتصالات', 52, C.navy)}</span>
        </div>
        {/* half 1: timeline beyond the end of the contract */}
        <div style={{position: 'absolute', inset: 0, opacity: tl * (1 - half2)}}>
          <div style={{position: 'absolute', left: 80, right: 80, top: 600, height: 14, borderRadius: 7, background: C.navy3}} />
          <div style={{position: 'absolute', left: 520, width: 480, top: 600, height: 14, borderRadius: 7, background: C.green, scale: `${lerp(f, [2, tStay], [0, 1])} 1`, transformOrigin: '100% 50%'}} />
          <div style={{position: 'absolute', left: 520 - 4, top: 520, width: 8, height: 170, background: C.gold, scale: `1 ${endMark}`}} />
          <div style={{position: 'absolute', left: 400, width: 240, top: 450, textAlign: 'center', scale: String(endMark), opacity: Math.min(1, endMark * 1.6)}}>{ar('نهاية العقد', 44, C.gold)}</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 390 - i * 150, top: 650, scale: String(after(i)), opacity: Math.min(1, after(i) * 1.6)}}>
              <span style={{display: 'inline-block', background: C.white, borderRadius: 16, padding: '4px 18px', border: `4px solid ${C.red}`, rotate: `${(i - 1) * 4}deg`}}><Num v="50" size={64} color={C.redD} /></span>
            </div>
          ))}
          <div style={{position: 'absolute', left: 740, top: 650, opacity: fadeIn(f, tStay - 2, 8)}}><span style={{display: 'inline-block', background: C.green, borderRadius: 16, padding: '4px 18px'}}><Num v="24/24" size={56} color={C.white} /></span></div>
        </div>
        {/* half 2: since 2020, an end-of-contract notice is required */}
        <div style={{position: 'absolute', inset: 0, opacity: half2}}>
          <div style={{position: 'absolute', left: 560, width: 440, top: 420, textAlign: 'center', scale: String(yr * (1 + 0.08 * bump(f, t2020 + 4, 8)))}}>
            <span style={{display: 'inline-block', background: C.navy2, border: `6px solid ${C.gold}`, borderRadius: 28, padding: '4px 34px'}}><Num v="2020" size={110} color={C.gold} /></span>
          </div>
          <Stamp text="إلزامي" s={must} x={610} y={640} rot={-10} size={80} color={C.green} />
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={half2 > 0.5 ? 1 : 0.5} surprise={0.5 * bump(f, tNotif + 6, 12)} nod={0.12 * bump(f, tMust + 4, 10)} />
        <Phone f={f} x={hx + 30} y={hy + 40} s={0.78 * half2} rot={-6} paid={1} tick={1} notif={notif} />
        <Source text="Ofcom · 22 Jul 2019 · notices from 15 Feb 2020 · CMA 19 Dec 2018" f={f} at={tReg} y={1310} />
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const tPrice = wf('mechanism', 'ثمن');
  const tHidden = wf('mechanism', 'مخفي');
  const tInside = wf('mechanism', 'الفاتورة');
  const tNot = wf('mechanism', 'تلاحظ');
  const tWhen = wf('mechanism', 'متى');
  const tEnds = wf('mechanism', 'ينتهي');
  const bill = pop(f, 0, 10) * (1 + 0.06 * bump(f, tPrice + 4, 8));
  // x-ray window opens on «مخفي», closes on «داخل الفاتورة»
  const xray = lerp(f, [tHidden - 4, tHidden + 4], [0, 1], inOut) * (1 - lerp(f, [tInside + 4, tInside + 12], [0, 1], inOut));
  const months = Math.round(lerp(f, [tNot, tEnds + 16], [25, 30]));
  const cnt = pop(f, tNot - 4, 9);
  const sx = 230, ss = 0.95, sy = 1240 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 640]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9) * (1 - lerp(f, [tPrice + 4, tPrice + 10], [0, 1]))} y={262} size={70} rot={-3} />
      <Cam d={d} from={1.0} to={1.03}>
        {/* the bill: one number on the outside */}
        <div style={{position: 'absolute', left: 430, top: 330, width: 520, height: 640, scale: String(bill), opacity: Math.min(1, bill * 1.6)}}>
          <div style={{position: 'absolute', left: 14, top: 16, width: 520, height: 640, borderRadius: 30, background: '#9aa6b2'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: C.white, overflow: 'hidden', boxShadow: '0 28px 56px rgba(0,0,0,0.5)'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ar('الفاتورة', 54, C.gold)}</div>
            {[150, 190, 230].map((t, i) => <div key={i} style={{position: 'absolute', right: 40, left: 40 + i * 70, top: t, height: 14, borderRadius: 7, background: '#c9d1d9'}} />)}
            <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center'}}><Num v="50" size={140} color={C.navy} /></div>
            {/* x-ray window */}
            <div style={{position: 'absolute', left: 50, right: 50, top: 270, height: 180, borderRadius: 22, background: '#0b1622', opacity: xray, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, direction: 'ltr', boxShadow: `inset 0 0 40px ${C.red}`}}>
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 8}}><Sim size={50} /><Num v="20" size={70} color={C.white} /></span>
              <Num v="+" size={70} color={C.grey} />
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, background: C.red, borderRadius: 16, padding: '4px 12px'}}><PhoneG size={86} /><Num v="30" size={70} color={C.white} /></span>
            </div>
          </div>
        </div>
        {/* months keep ticking, the number stays */}
        <Month x={690} y={1010} v={`${months}`} s={cnt} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tNot ? 1 : -1} surprise={0.55 * bump(f, tHidden + 4, 12)} tired={0.35 * fadeIn(f, tWhen, 10)} />
        <Source text="مثال افتراضي" f={f} at={tPrice} y={1310} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tYear = wf('payoff', 'سنة');
  const t360 = wf('payoff', 'ثلاثمئة');
  const t60 = wf('payoff', 'وستون');
  const tOwn = wf('payoff', 'تملكه');
  const tBefore = wf('payoff', 'فقبل');
  const tEnd = wf('payoff', 'عقدك');
  const tCmp = wf('payoff', 'قارن');
  const tLine = wf('payoff', 'الخط');
  const tAlone = wf('payoff', 'وحده');
  const tDecide = wf('payoff', 'قرر');
  // 12 month tiles of 30 appear one at a time between «سنة» and «وستون»
  const tile = (i: number) => pop(f, tYear - 4 + (i * (t360 - tYear + 6)) / 12, 12);
  const sum = roll(f, t360 - 2, 0, 360, Math.max(8, t60 - t360 + 8));
  const half2 = lerp(f, [tBefore - 6, tBefore + 4], [0, 1], inOut);
  const cmp = pop(f, tBefore - 2, 9) * (1 + 0.08 * bump(f, tCmp + 4, 8));
  const alone = pop(f, tAlone - 3, 9);
  const dec = pop(f, tDecide - 2, 9);
  const sx = 230, ss = 0.92, sy = 1240 - 505 * ss;
  const arm = 0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[620, 700]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        {/* half 1: one year of the phone share */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - half2}}>
          <div style={{position: 'absolute', left: 420, width: 600, top: 270, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, direction: 'rtl'}}>
            {Array.from({length: 12}).map((_, i) => (
              <div key={i} style={{height: 96, borderRadius: 16, background: `repeating-linear-gradient(45deg, ${C.red} 0px, ${C.red} 14px, ${C.redD} 14px, ${C.redD} 28px)`, border: `3px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(tile(i)), opacity: Math.min(1, tile(i) * 1.6)}}><Num v="30" size={50} color={C.white} /></div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 420, width: 600, top: 640, textAlign: 'center', scale: String(pop(f, t360 - 4, 9) * (1 + 0.1 * bump(f, t60 + 6, 8)))}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, direction: 'ltr', background: C.navy2, border: `6px solid ${C.red}`, borderRadius: 28, padding: '4px 28px', boxShadow: `0 0 40px ${C.red}66`}}><Num v="30 × 12 =" size={56} color={C.grey} /><Num v={`${sum}`} size={96} color={C.red} /></span>
          </div>
          <div style={{position: 'absolute', left: 560, top: 800, scale: String(pop(f, tOwn - 4, 9)), display: 'inline-flex', alignItems: 'center', gap: 10}}>
            <PhoneG size={110} /><Check x={0} y={0} s={pop(f, tOwn, 9)} size={70} />
          </div>
        </div>
        {/* half 2: the decision, before the contract ends */}
        <div style={{position: 'absolute', inset: 0, opacity: half2}}>
          <Month x={720} y={262} v="23" s={pop(f, tBefore - 4, 9) * (1 + 0.08 * bump(f, tEnd + 4, 8))} bg={C.gold} />
          <Bill x={885} y={400} w={290} title="فاتورته" value="50" vColor={C.redD} s={cmp} rot={-3} />
          <Bill x={545} y={400} w={290} tone="white" title="الخط وحده" icon={<Sim size={60} color={C.navy} />} value="20" s={alone * (1 + 0.1 * bump(f, tAlone + 4, 8))} rot={3} glow={0.5 * bump(f, tAlone + 4, 10)} />
          <div style={{position: 'absolute', left: 420, width: 600, top: 800, textAlign: 'center', scale: String(dec), opacity: Math.min(1, dec * 1.6)}}>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, direction: 'rtl', background: C.green, borderRadius: 24, padding: '6px 30px'}}>{ar('قارِن ثم قرِّر', 56, C.white)}</span>
          </div>
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={1} surprise={0.5 * bump(f, t60 + 4, 12)} nod={0.12 * bump(f, tDecide + 4, 10)} />
        <Source text="مثال افتراضي · ليس كل عرض أرخص: قارِن · ليست نصيحة مالية فردية" f={f} at={tCmp} y={1310} />
        {void tLine}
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
        <Phone f={f} x={hx + 30} y={hy + 40} s={0.8} rot={-6} paid={1} tick={1} />
        <div style={{position: 'absolute', left: 700, top: 640, rotate: '6deg'}}><Sim size={170} /></div>
        <Stamp text="قارِن أولًا" s={pop(f, 8, 10)} x={600} y={1000} rot={-8} size={56} />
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

export const Ep31Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['سدد', 'كاملا', 'خمسين', 'سنتين', 'بخمسين', 'بعشرين', 'ملكه', 'التالي', 'عشرين', 'تتغير', 'فالثلاثون', 'الهاتف', 'تدفع', 'نفسه', 'إشعارهم', 'إلزاميا', 'السر', 'مخفي', 'ينتهي', 'ثلاثمئة', 'وستون', 'تملكه', 'قارن', 'وحده', 'قرر']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
