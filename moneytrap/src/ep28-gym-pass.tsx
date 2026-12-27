import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep28_scenes.json';

// الفخ المالي — EP28 «اشتراكٌ بسبعين أم عشرةٌ لكلِّ زيارة… أيُّهما أرخص؟» (gym flat fee vs pay-per-visit; cost per actual visit).
// Base helpers (Bg, Tag, Sami, Head, Badge, Source, Stamp, Check, Coin, Label, Chip, hand) reused from the pilot/EP22–EP27; all EP28 scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep28Frames = Math.ceil(timing.duration * FPS);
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

/* ---------- EP28 objects: gym backdrop, plan cards, member card, visit ticket, calendar, dumbbells, rate box ---------- */
const KEY = '#16306b';   // EP28 key colour: cobalt (EP27 wine, EP26 rust, EP25 teal)
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const RX = 800, LX = 280; // right = monthly plan (read first in RTL), left = pay per visit

/** Dumbbell icon. mode: ghost (planned, dashed), solid (went), miss (planned but skipped). */
const Bell: React.FC<{x: number; y: number; s?: number; color?: string; mode?: 'solid' | 'ghost' | 'miss'; o?: number}> = ({x, y, s = 1, color = C.gold, mode = 'solid', o = 1}) => {
  const st = mode === 'ghost' ? {fill: 'none', stroke: color, strokeWidth: 5, strokeDasharray: '7 6'} : {fill: mode === 'miss' ? '#46566a' : color};
  return (
    <svg width={80} height={44} viewBox="0 0 80 44" style={{position: 'absolute', left: x - 40, top: y - 22, scale: String(s), opacity: o * Math.min(1, s * 1.6), overflow: 'visible'}}>
      <rect x={20} y={18} width={40} height={8} rx={3} {...st} />
      <rect x={6} y={4} width={14} height={36} rx={5} {...st} />
      <rect x={60} y={4} width={14} height={36} rx={5} {...st} />
      <rect x={0} y={11} width={6} height={22} rx={3} {...st} />
      <rect x={74} y={11} width={6} height={22} rx={3} {...st} />
      {mode === 'miss' && <path d="M 24 6 L 56 38 M 56 6 L 24 38" stroke={C.red} strokeWidth={7} strokeLinecap="round" />}
    </svg>
  );
};

/** Gym backdrop: rack of dumbbells and a treadmill silhouette, lit by the key colour. */
const GymBack: React.FC<{f: number; o?: number; y?: number}> = ({f, o = 0.55, y = 1080}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <div style={{position: 'absolute', left: 40, top: y - 220, width: 380, height: 16, borderRadius: 8, background: '#2f4560'}} />
    <div style={{position: 'absolute', left: 40, top: y - 110, width: 380, height: 16, borderRadius: 8, background: '#2f4560'}} />
    {[0, 1, 2, 3].map((i) => <Bell key={i} x={90 + i * 92} y={y - 240} s={0.9} color="#3e5878" />)}
    {[0, 1, 2, 3].map((i) => <Bell key={'b' + i} x={90 + i * 92} y={y - 130} s={1.05} color="#3e5878" />)}
    <svg width={360} height={300} style={{position: 'absolute', left: 690, top: y - 300}}>
      <path d="M 40 270 L 300 220 L 320 250 L 60 300 Z" fill="#2a3d55" />
      <path d="M 280 225 L 250 40 L 275 36 L 306 222 Z" fill="#2f4560" />
      <rect x={220} y={20} width={90} height={40} rx={10} fill="#34506e" />
      <rect x={232} y={30} width={66} height={20} rx={4} fill={C.gold} opacity={0.25 + 0.15 * Math.sin(f / 9)} />
    </svg>
  </div>
);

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
        <div style={{position: 'absolute', left: 0, right: 0, top: 92 * k, textAlign: 'center'}}><Num v={main} size={150 * k} color={C.navy} /></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 234 * k, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 44 * k, color: tone === 'gold' ? C.redD : C.navy}}>{sub}</div>
      </div>
    </div>
  );
};
const MonthCard: React.FC<Omit<React.ComponentProps<typeof Plan>, 'title' | 'main' | 'sub'>> = (p) => <Plan title="اشتراك شهري" main="70" sub="في الشهر" {...p} />;
const VisitCard: React.FC<Omit<React.ComponentProps<typeof Plan>, 'title' | 'main' | 'sub'>> = (p) => <Plan title="بالزيارة" main="10" sub="لكل زيارة" tone="white" {...p} />;

/** Gold membership card held by Sami. */
const Member: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number; grey?: number}> = ({x, y, s = 1, rot = -8, o = 1, glow = 0, grey = 0}) => (
  <div style={{position: 'absolute', left: x - 120, top: y - 76, width: 240, height: 152, scale: String(s), rotate: `${rot}deg`, opacity: o * Math.min(1, s * 1.6), filter: grey > 0.01 ? `grayscale(${grey})` : undefined}}>
    <div style={{position: 'absolute', left: 8, top: 10, width: 240, height: 152, borderRadius: 18, background: C.goldD}} />
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: `linear-gradient(135deg, #ffe27a, ${C.gold} 45%, #d9a92a)`, boxShadow: `0 16px 30px rgba(0,0,0,0.45), 0 0 ${60 * glow}px ${C.gold}`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 26, height: 30, background: C.navy}} />
      <svg width={70} height={40} viewBox="0 0 80 44" style={{position: 'absolute', left: 18, top: 78}}><rect x={20} y={18} width={40} height={8} rx={3} fill={C.navy} /><rect x={6} y={4} width={14} height={36} rx={5} fill={C.navy} /><rect x={60} y={4} width={14} height={36} rx={5} fill={C.navy} /></svg>
      <div style={{position: 'absolute', right: 16, top: 78, direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 36, color: C.navy}}>عضوية</div>
    </div>
  </div>
);

/** White per-visit ticket. */
const Ticket: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number}> = ({x, y, s = 1, rot = 8, o = 1, glow = 0}) => (
  <div style={{position: 'absolute', left: x - 110, top: y - 70, width: 220, height: 140, scale: String(s), rotate: `${rot}deg`, opacity: o * Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 16, background: C.white, boxShadow: `0 16px 30px rgba(0,0,0,0.45), 0 0 ${60 * glow}px ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
      <Num v="10" size={64} color={C.navy} />
      <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 34, color: C.navy, direction: 'rtl'}}>زيارة</span>
    </div>
    <div style={{position: 'absolute', left: 64, top: -10, width: 0, height: 160, borderLeft: `5px dashed ${C.navy}55`}} />
  </div>
);

/** Rate box: LTR formula built term by term. terms: [text, progress, colour?]. */
const Rate: React.FC<{x: number; y: number; s: number; terms: [string, number, string?][]; size?: number; bg?: string}> = ({x, y, s, terms, size = 92, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 420, width: 840, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{display: 'inline-flex', direction: 'ltr', alignItems: 'center', gap: 22, background: bg, borderRadius: 30, padding: '10px 34px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p, col], i) => <span key={i} style={{display: p < 0.02 ? 'none' : 'inline-block', scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.6)}}><Num v={t} size={size} color={col ?? C.navy} /></span>)}
    </div>
  </div>
);

/* calendar: 4 weeks × 7 days, day 0 at top-right (RTL). Planned: 3 days a week; went: 4 of them. */
const CW = 96, CH = 84, CG = 10, CX0 = 906, CY0 = 590;
const cellXY = (w: number, d: number): [number, number] => [CX0 - CW / 2 - d * (CW + CG), CY0 + CH / 2 + w * (CH + CG)];
const PLAN: [number, number][] = [[0, 0], [0, 2], [0, 4], [1, 0], [1, 2], [1, 4], [2, 0], [2, 2], [2, 4], [3, 0], [3, 2], [3, 4]];
const WENT = new Set(['0-0', '0-2', '1-2', '2-4']);
/** plan: 0..12 planned slots shown; day: cursor day 0..28 (−1 = no cursor yet). */
const Calendar: React.FC<{f: number; plan: number; day: number; s?: number; o?: number; planPop?: (i: number) => number}> = ({f, plan, day, s = 1, o = 1, planPop}) => (
  <div style={{position: 'absolute', inset: 0, scale: String(s), opacity: o * Math.min(1, s * 1.6), transformOrigin: '540px 780px'}}>
    <div style={{position: 'absolute', left: CX0 - 7 * (CW + CG) - 14, top: CY0 - 16, width: 7 * (CW + CG) + 18, height: 4 * (CH + CG) + 22, borderRadius: 28, background: 'rgba(16,24,32,0.78)', border: `4px solid ${C.navy3}`, boxShadow: '0 24px 50px rgba(0,0,0,0.5)'}} />
    {Array.from({length: 28}).map((_, i) => {
      const w = Math.floor(i / 7), d = i % 7;
      const [cx, cy] = cellXY(w, d);
      const past = day >= 0 && i < day;
      const cur = day >= 0 && Math.floor(day) === i;
      return <div key={i} style={{position: 'absolute', left: cx - CW / 2, top: cy - CH / 2, width: CW, height: CH, borderRadius: 14, background: cur ? 'rgba(245,200,66,0.35)' : past ? '#1f2e3f' : C.navy2, border: cur ? `4px solid ${C.gold}` : '3px solid rgba(255,255,255,0.08)'}} />;
    })}
    {PLAN.map(([w, d], i) => {
      if (i >= plan) return null;
      const [cx, cy] = cellXY(w, d);
      const idx = w * 7 + d;
      const passed = day > idx + 0.5;
      const went = WENT.has(`${w}-${d}`);
      const hit = bump(f * 0 + day * 10, idx * 10 + 6, 6);
      const mode = !passed ? 'ghost' : went ? 'solid' : 'miss';
      return <Bell key={i} x={cx} y={cy} s={(planPop ? planPop(i) : 1) * (1 + 0.35 * hit)} color={mode === 'solid' ? C.green : C.gold} mode={mode} />;
    })}
  </div>
);
const wentBefore = (day: number) => PLAN.filter(([w, d]) => WENT.has(`${w}-${d}`) && day > w * 7 + d + 0.5).length;

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t70 = wf('hook', 'بسبعين');
  const t10 = wf('hook', 'عشرة');
  const tVisit = wf('hook', 'زيارة');
  const tWhich = wf('hook', 'أيهما');
  const tSami = wf('hook', 'لسامي');
  const p1 = bump(f, 2, 8) + 0.7 * bump(f, t70 + 4, 8);
  const p2 = bump(f, t10 + 3, 8);
  const look = f < t10 ? 1 : f < tWhich + 4 ? -1 : Math.sin(f / 7);
  const q = pop(f, tWhich - 3, 9);
  const arm = 0.62;
  const shake = Math.sin(f * 2.4) * 5 * bump(f, tSami + 3, 8);
  const tk = pop(f, tVisit - 6, 9);
  if (POSE === 'A') {
    const sx = 540, sy = 620, ss = 1.42;
    const [hx, hy] = hand(sx, sy, ss, arm);
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <GymBack f={f} y={1300} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <MonthCard x={RX} y={250 + lerp(f, [0, 8], [30, 0])} s={1 + 0.12 * Math.min(1, p1)} rot={-3} glow={0.5 * Math.min(1, p1)} />
          <VisitCard x={LX} y={250 + lerp(f, [0, 8], [50, 0])} s={1 + 0.12 * p2} rot={3} glow={0.5 * p2} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 310, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}><span style={{display: 'inline-block', width: 130, height: 130, borderRadius: 65, background: C.navy, border: `6px solid ${C.gold}`, lineHeight: '130px'}}><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 104, color: C.gold}}>؟</span></span></div>
          <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.5 * bump(f, t10 + 2, 12)} nod={0.08 * bump(f, tSami, 10)} arm={arm} />
          <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
            <Member x={hx + 40} y={hy + 40} s={1.05 * (1 + 0.15 * bump(f, t70 + 4, 8))} rot={-10 + Math.sin(f / 10) * 2} glow={0.5 * bump(f, t70 + 4, 10)} />
            <Ticket x={300} y={1080} s={tk * (1 + 0.15 * bump(f, tVisit + 4, 8))} rot={10} />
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
      <GymBack f={f} y={1300} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={1} surprise={0.5 * bump(f, t10 + 2, 12)} arm={arm} />
        <Member x={hx + 40} y={hy + 40} s={1.05} rot={-10} />
        <MonthCard x={810} y={270} s={1 + 0.12 * Math.min(1, p1)} rot={-3} />
        <VisitCard x={810} y={640} s={1 + 0.12 * p2} rot={3} />
      </Cam>
    </AbsoluteFill>
  );
};

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPlan = wf('situation', 'نوى');
  const t3 = wf('situation', 'ثلاث');
  const tWeek = wf('situation', 'أسبوع');
  const tBecome = wf('situation', 'فتصبح');
  const tLess = wf('situation', 'بأقل');
  const t6 = wf('situation', 'ستة');
  const tJoin = wf('situation', 'فاشترك');
  const cal = pop(f, 1, 11);
  const planPop = (i: number) => pop(f, t3 + i * 2.2, 9);
  const rate = pop(f, tBecome - 2, 9);
  const join = pop(f, tJoin - 1, 9);
  const terms: [string, number, string?][] = [['70', pop(f, tBecome, 9)], ['÷', pop(f, tBecome + 4, 9), C.grey], ['12', pop(f, tBecome + 8, 9)], ['<', pop(f, tLess, 9), C.green], ['6', pop(f, t6 - 2, 9), C.green]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 760]} tint={KEY} />
      <GymBack f={f} y={1300} o={0.35} />
      <Cam d={d} from={1.0} to={1.03}>
        <MonthCard x={RX} y={250} s={1 + 0.1 * bump(f, tJoin + 4, 10)} rot={-3} glow={0.8 * join} />
        <VisitCard x={LX} y={250} rot={3} dim={0.35 * join} />
        <Check x={RX + 110} y={225} s={join} size={96} />
        <Calendar f={f} plan={PLAN.length} day={-1} s={cal} planPop={planPop} />
        <Rate x={430} y={1040} s={rate * (1 + 0.08 * bump(f, t6 + 4, 8))} terms={terms} size={84} />
        <Sami f={f} x={905} y={1010} s={0.5} look={-1} nod={0.1 * bump(f, tWeek, 10) + 0.1 * bump(f, tJoin + 4, 10)} arm={0.55 * join} />
        <Member x={hand(905, 1010, 0.5, 0.55 * join)[0] + 18} y={hand(905, 1010, 0.5, 0.55 * join)[1] + 16} s={0.55 * Math.max(0.6, join)} rot={-10} glow={0.6 * bump(f, tJoin + 4, 10)} />
        <Source text="مثال افتراضي" f={f} at={2} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAfter = wf('choice', 'بعد');
  const t4 = wf('choice', 'أربع');
  const tOnly = wf('choice', 'فقط');
  const tHow = wf('choice', 'فكم');
  const tOne = wf('choice', 'الواحدة');
  const day = lerp(f, [Math.max(2, tAfter - 14), t4 + 6], [0, 28]);
  const n = wentBefore(day);
  const tired = lerp(f, [tOnly - 4, tOnly + 8], [0, 0.6]);
  const cnt = pop(f, t4 - 4, 9);
  const calOut = lerp(f, [tHow - 6, tHow + 6], [0, 1], inOut);
  const rate = pop(f, tHow - 2, 9);
  const terms: [string, number, string?][] = [['70', 1], ['÷', 1, C.grey], ['4', pop(f, tHow + 6, 9), C.redD], ['=', pop(f, tOne - 4, 9), C.grey], ['؟', pop(f, tOne + 2, 9) * (1 + 0.08 * Math.sin(f / 3)), C.red]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <GymBack f={f} y={1300} o={0.35} />
      <Cam d={d} from={1.03} to={1.0}>
        <MonthCard x={RX} y={250} rot={-3} glow={0.3} />
        <VisitCard x={LX} y={250} rot={3} dim={0.35} />
        <Calendar f={f} plan={PLAN.length} day={day} s={1 - 0.12 * calOut} o={1 - 0.85 * calOut} />
        {/* visits counter */}
        <div style={{position: 'absolute', left: 60, top: 1010, width: 300, textAlign: 'center', scale: String(cnt * (1 + 0.2 * bump(f, t4 + 4, 8))), opacity: Math.min(1, cnt * 1.6) * (1 - calOut)}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, background: C.green, borderRadius: 26, padding: '6px 26px', border: '5px solid rgba(255,255,255,0.85)'}}><Num v={String(Math.max(n, f > t4 ? 4 : n))} size={92} color={C.white} /><svg width={80} height={44} viewBox="0 0 80 44"><rect x={20} y={18} width={40} height={8} rx={3} fill={C.white} /><rect x={6} y={4} width={14} height={36} rx={5} fill={C.white} /><rect x={60} y={4} width={14} height={36} rx={5} fill={C.white} /></svg></span>
        </div>
        <Rate x={540} y={700} s={rate * (1 + 0.06 * bump(f, tOne + 6, 8))} terms={terms} size={110} />
        <Sami f={f} x={lerp(calOut, [0, 1], [905, 540])} y={lerp(calOut, [0, 1], [1010, 870])} s={lerp(calOut, [0, 1], [0.5, 0.78])} look={calOut > 0.5 ? 0 : -1} tired={tired} surprise={0.5 * bump(f, t4 + 2, 10)} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t17 = wf('reveal', 'سبعة');
  const tHalf = wf('reveal', 'ونصفا');
  const tMore = wf('reveal', 'أغلى');
  const tPay = wf('reveal', 'بالزيارة');
  const t75 = wf('reveal', 'بسبعة');
  const v = f < t17 - 2 ? 0 : 17.5;
  const shown = v === 0 ? '؟' : v === 17 ? '17' : '17.5';
  const land = Math.max(bump(f, tHalf + 2, 8), 0.6 * bump(f, t17 + 2, 6));
  const shake = land * Math.sin(f * 2.6) * 8;
  const bars = lerp(f, [tMore - 4, tMore + 10], [0, 1], inOut);
  const BB = 1210, MAXH = 400;
  const hM = MAXH * bars, hV = MAXH * (10 / 17.5) * lerp(f, [tPay - 6, tPay + 8], [0, 1], inOut);
  const gap = pop(f, t75 - 2, 9);
  const win = pop(f, tPay + 2, 9);
  const terms: [string, number, string?][] = [['70', 1], ['÷', 1, C.grey], ['4', 1, C.redD], ['=', 1, C.grey], [shown, 1 + 0.25 * land, v === 0 ? C.red : C.red]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[700, 700]} tint={KEY} />
      <GymBack f={f} y={1300} o={0.3} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <MonthCard x={RX} y={250} rot={-3} dim={0.3 * win} />
          <VisitCard x={LX} y={250} rot={3} glow={0.6 * win} s={1 + 0.08 * bump(f, tPay + 4, 10)} />
          <Check x={LX - 205} y={225} s={win} size={96} />
          <Rate x={540} y={lerp(bars, [0, 1], [700, 560])} s={1 - 0.25 * bars} terms={terms} size={110} />
          {/* cost per visit: monthly 17.5 vs per-visit 10 */}
          {[[RX, hM, '17.5', C.red], [LX, hV, '10', C.white]].map(([cx, h, val, col], i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: (cx as number) - 115, top: BB - (h as number), width: 230, height: h as number, borderRadius: '22px 22px 0 0', background: `linear-gradient(90deg, ${col}, ${col}bb)`, boxShadow: `0 0 30px ${col}55`}} />
              <div style={{position: 'absolute', left: (cx as number) - 150, width: 300, top: BB - (h as number) - 92, textAlign: 'center', opacity: Math.min(1, (h as number) / 120)}}><Num v={val as string} size={78} color={C.white} /></div>
            </React.Fragment>
          ))}
          <div style={{position: 'absolute', left: RX - 115, width: 230, top: BB + 12, textAlign: 'center', opacity: bars}}><Num v="/visit" size={1} color="transparent" /><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.white, direction: 'rtl'}}>بالاشتراك</span></div>
          <div style={{position: 'absolute', left: LX - 115, width: 230, top: BB + 12, textAlign: 'center', opacity: bars}}><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 44, color: C.white, direction: 'rtl'}}>بالزيارة</span></div>
          {/* the 7.5 gap */}
          <div style={{position: 'absolute', left: LX + 130, width: RX - LX - 260, top: BB - MAXH, height: MAXH * (7.5 / 17.5), borderTop: `5px dashed ${C.red}`, borderBottom: `5px dashed ${C.red}`, opacity: gap}} />
          <Chip x={540} y={BB - MAXH + MAXH * (7.5 / 17.5) / 2} s={gap * (1 + 0.15 * bump(f, t75 + 10, 8))} v="+7.5" size={78} rot={-4} />
          <Sami f={f} x={540} y={1010} s={0.38} look={1} surprise={0.9 * fadeIn(f, t17, 6)} nod={0.1 * bump(f, tHalf + 6, 10)} />
          <Source text="70 ÷ 4 = 17.5 · 17.5 − 10 = 7.5" f={f} at={tMore} y={1292} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

/** Small gym building. */
const Club: React.FC<{x: number; y: number; s: number; glow?: number}> = ({x, y, s, glow = 0}) => (
  <div style={{position: 'absolute', left: x - 140, top: y, width: 280, height: 250, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 60, borderRadius: '18px 18px 0 0', background: `repeating-linear-gradient(90deg, ${KEY} 0 40px, ${C.white} 40px 80px)`}} />
    <div style={{position: 'absolute', left: 10, right: 10, top: 60, bottom: 0, background: `linear-gradient(180deg, ${C.navy3}, ${C.navy2})`, border: '6px solid #0c131b', borderTop: 'none', boxShadow: `0 0 ${50 * glow}px ${C.gold}`}}>
      <div style={{position: 'absolute', left: 92, width: 84, bottom: 0, height: 110, background: '#0c131b', borderRadius: '10px 10px 0 0'}} />
      <div style={{position: 'absolute', left: 18, top: 24, width: 60, height: 50, background: `${C.gold}55`, borderRadius: 8}} />
      <div style={{position: 'absolute', right: 18, top: 24, width: 60, height: 50, background: `${C.gold}55`, borderRadius: 8}} />
    </div>
    <div style={{position: 'absolute', left: 100, top: 10}}><svg width={80} height={44} viewBox="0 0 80 44"><rect x={20} y={18} width={40} height={8} rx={3} fill={C.gold} /><rect x={6} y={4} width={14} height={36} rx={5} fill={C.gold} /><rect x={60} y={4} width={14} height={36} rx={5} fill={C.gold} /></svg></div>
  </div>
);

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t3 = wf('evidence', 'ثلاثة');
  const tClubs = wf('evidence', 'نواد');
  const tUS = wf('evidence', 'أمريكية');
  const tMembers = wf('evidence', 'المشتركون');
  const t70 = wf('evidence', 'سبعين');
  const tMonthly = wf('evidence', 'شهريا');
  const tCost = wf('evidence', 'فكلفتهم');
  const t17 = wf('evidence', 'سبعة');
  const tTen = wf('evidence', 'عشر');
  const club = (i: number) => pop(f, [t3, tClubs, tUS][i] - 2, 10);
  const cards = (i: number) => lerp(f, [tMembers + i * 3, tMembers + i * 3 + 14], [0, 1], inOut);
  const tag70 = pop(f, t70 - 3, 9);
  const box17 = pop(f, t17 - 3, 9);
  const land = bump(f, tTen + 4, 8);
  const CXs = [810, 540, 270];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 600]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        <div style={{position: 'absolute', inset: 0, translate: `${land * Math.sin(f * 2.6) * 7}px 0px`}}>
          {[0, 1, 2].map((i) => <Club key={i} x={CXs[i]} y={300} s={club(i) * 0.95} glow={0.6 * bump(f, [t3, tClubs, tUS][i] + 4, 10)} />)}
          {/* member cards flow from each club into the monthly fee */}
          {[0, 1, 2].map((i) => {
            const p = cards(i);
            return <Member key={i} x={lerp(p, [0, 1], [CXs[i], RX])} y={lerp(p, [0, 1], [600, 760]) - 90 * Math.sin(Math.PI * p)} s={0.85 * Math.min(1, p * 4) * (p >= 1 ? 1 - lerp(f, [tMembers + i * 3 + 14, tMembers + i * 3 + 20], [0, 1]) : 1)} rot={-10 + 20 * p} />;
          })}
          <div style={{position: 'absolute', left: RX - 220, width: 440, top: 700, textAlign: 'center', scale: String(tag70 * (1 + 0.12 * bump(f, tMonthly + 4, 8))), opacity: Math.min(1, tag70 * 1.6)}}>
            <span style={{display: 'inline-block', background: C.gold, borderRadius: 28, padding: '4px 30px', boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}><Num v="> 70" size={110} color={C.navy} /></span>
            <div style={{marginTop: 10, fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.gold, direction: 'rtl'}}>في الشهر</div>
          </div>
          <div style={{position: 'absolute', left: LX - 220, width: 440, top: 700, textAlign: 'center', scale: String(box17 * (1 + 0.2 * land)), opacity: Math.min(1, box17 * 1.6)}}>
            <span style={{display: 'inline-block', background: C.red, border: `6px solid ${C.white}`, borderRadius: 28, padding: '4px 30px', boxShadow: `0 0 40px ${C.red}88`}}><Num v="> 17" size={110} color={C.white} /></span>
            <div style={{marginTop: 10, fontFamily: AR, fontWeight: 1000, fontSize: 50, color: C.white, direction: 'rtl'}}>للزيارة</div>
          </div>
          {/* arrow monthly → per visit */}
          <div style={{position: 'absolute', left: LX + 175, top: 750, width: RX - LX - 350, height: 12, borderRadius: 6, background: C.white, opacity: 0.8 * fadeIn(f, tCost, 8), scale: `${lerp(f, [tCost, tCost + 12], [0, 1])} 1`, transformOrigin: '100% 50%'}} />
          <div style={{position: 'absolute', left: LX + 160, top: 730, width: 0, height: 0, borderTop: '26px solid transparent', borderBottom: '26px solid transparent', borderRight: `34px solid ${C.white}`, opacity: 0.8 * fadeIn(f, tCost + 10, 4)}} />
          <Sami f={f} x={540} y={960} s={0.5} look={f < tCost ? 1 : -1} surprise={0.7 * fadeIn(f, t17, 6)} />
        </div>
        <Source text="DellaVigna & Malmendier · American Economic Review 2006 · 3 US health clubs" f={f} at={t3 - 4} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const tChoose = wf('mechanism', 'نختار');
  const tExpect = wf('mechanism', 'نتوقعها');
  const tNot = wf('mechanism', 'لا');
  const tDo = wf('mechanism', 'نقوم');
  const tStudy = wf('mechanism', 'ودراسة');
  const tCan = wf('mechanism', 'كندية');
  const tGap = wf('mechanism', 'الفجوة');
  const tSame = wf('mechanism', 'نفسها');
  const RW = 12, X0 = 950, DX = 78;
  const exp = (i: number) => pop(f, tExpect - 6 + i * 1.3, 9);
  const real = (i: number) => (i < 4 ? pop(f, tDo - 4 + i * 2.5, 9) : 0);
  const empty = (i: number) => (i >= 4 ? pop(f, tNot + (i - 4) * 1.6, 9) : 0);
  const gapP = pop(f, tDo + 10, 9);
  const panel2 = lerp(f, [tStudy - 4, tStudy + 10], [0, 1], inOut);
  const barE = 380 * lerp(f, [tCan - 2, tCan + 12], [0, 1], inOut);
  const barA = 165 * lerp(f, [tCan + 6, tCan + 18], [0, 1], inOut);
  const gap2 = pop(f, tGap - 2, 9) * (1 + 0.12 * bump(f, tSame + 2, 8));
  const BB = 1210;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9)} y={262} size={70} rot={-3} />
      <Cam d={d} from={1.02} to={1.0}>
        <Label text="ما نتوقّعه" y={405} s={pop(f, tChoose, 9)} size={52} color={C.gold} />
        {Array.from({length: RW}).map((_, i) => <Bell key={i} x={X0 - i * DX} y={505} s={exp(i) * 0.72} color={C.gold} />)}
        <Label text="ما نفعله" y={585} s={pop(f, tNot - 2, 9)} size={52} color={C.white} />
        {Array.from({length: RW}).map((_, i) => i < 4 ? <Bell key={i} x={X0 - i * DX} y={685} s={real(i) * 0.72} color={C.green} /> : <Bell key={i} x={X0 - i * DX} y={685} s={empty(i) * 0.72} color="#5b6b7e" mode="miss" />)}
        <div style={{position: 'absolute', left: X0 - 11 * DX - 46, width: 8 * DX + 12, top: 728, height: 0, borderTop: `7px solid ${C.red}`, opacity: gapP}} />
        <div style={{position: 'absolute', left: X0 - 11 * DX - 46, width: 8 * DX + 12, top: 740, textAlign: 'center', scale: String(gapP), opacity: Math.min(1, gapP * 1.6), fontFamily: AR, fontWeight: 1000, fontSize: 56, color: C.red, direction: 'rtl'}}>الفجوة</div>
        {/* Sami thinks, then makes room for the Canadian study */}
        <Sami f={f} x={lerp(panel2, [0, 1], [540, 270])} y={900} s={0.6} look={panel2 > 0.5 ? -1 : 1} tired={0.35 * fadeIn(f, tDo, 10) * (1 - panel2)} surprise={0.6 * bump(f, tExpect + 4, 12)} />
        <div style={{position: 'absolute', inset: 0, opacity: panel2}}>
          {[[860, barE, C.gold, 'متوقَّع'], [640, barA, C.green, 'فعلي']].map(([cx, h, col, lab], i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: (cx as number) - 90, top: BB - (h as number), width: 180, height: h as number, borderRadius: '20px 20px 0 0', background: col as string, boxShadow: `0 0 30px ${col}55`}} />
              <div style={{position: 'absolute', left: (cx as number) - 120, width: 240, top: BB + 10, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 46, color: C.white, direction: 'rtl'}}>{lab}</div>
            </React.Fragment>
          ))}
          <div style={{position: 'absolute', left: 560, width: 380, top: BB - 380 - 4, height: 380 - 165, borderTop: `5px dashed ${C.red}`, borderBottom: `5px dashed ${C.red}`, opacity: Math.min(1, gap2)}} />
          <div style={{position: 'absolute', left: 520, width: 200, top: BB - 380 + 60, textAlign: 'center', scale: String(gap2), opacity: Math.min(1, gap2 * 1.6)}}>
            <span style={{display: 'inline-block', background: C.red, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 44, borderRadius: 999, padding: '0 20px', direction: 'rtl'}}>الفجوة</span>
          </div>
        </div>
        <Source text={panel2 > 0.5 ? 'Garon, Masse & Michaud · J. Econ. Behavior & Organization 2015 · Montreal clubs' : 'DellaVigna & Malmendier 2006: members overestimate attendance'} f={f} at={tChoose} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBefore = wf('payoff', 'فقبل');
  const tRenew = wf('payoff', 'تجدد');
  const tSplit = wf('payoff', 'اقسم');
  const tSub = wf('payoff', 'الاشتراك');
  const tVis = wf('payoff', 'زياراتك');
  const tLast = wf('payoff', 'الماضي');
  const tExceed = wf('payoff', 'زاد');
  const tPrice = wf('payoff', 'سعر');
  const tCheap = wf('payoff', 'فالأرخص');
  const tEach = wf('payoff', 'لكل');
  const renew = pop(f, tBefore - 2, 9);
  const rule = pop(f, tSplit - 2, 9);
  const t1: [string, number, string?][] = [['70', pop(f, tSub, 9)], ['÷', pop(f, tVis - 4, 9), C.grey], ['4', pop(f, tVis + 2, 9), C.redD], ['=', pop(f, tLast - 2, 9), C.grey], ['17.5', pop(f, tLast + 4, 9), C.red]];
  const t2: [string, number, string?][] = [['17.5', pop(f, tExceed - 2, 9), C.red], ['>', pop(f, tExceed + 6, 9), C.grey], ['10', pop(f, tPrice, 9)]];
  const win = pop(f, tCheap, 9);
  const take = lerp(f, [tEach - 6, tEach + 8], [0, 1], inOut);
  const sx = 540, sy = 880, ss = 0.62;
  const [hx, hy] = hand(sx, sy, ss, 0.62 * take);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <GymBack f={f} y={1300} o={0.3} />
      <Cam d={d} from={1.02} to={1.0}>
        <Label text="الاشتراك ÷ زياراتك" y={270} s={rule * (1 + 0.08 * bump(f, tLast + 4, 8))} size={78} color={C.gold} />
        <Rate x={540} y={400} s={rule} terms={t1} size={88} />
        <Rate x={540} y={560} s={pop(f, tExceed - 4, 9)} terms={t2} size={88} bg={win > 0.5 ? '#e8f6ee' : C.white} />
        {/* renewal: membership card with a red «تجديد» band, greys out once the ticket wins */}
        <div style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, renew * 1.6), translate: `${lerp(rule, [0, 1], [540 - RX - 40, 0])}px ${lerp(rule, [0, 1], [560 - 1060, 0])}px`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, scale: String(lerp(rule, [0, 1], [1.9, 1]) * (0.6 + 0.4 * renew)), transformOrigin: `${RX + 40}px 1060px`}}>
          <Member x={RX + 40} y={1060} s={1 + 0.1 * bump(f, tRenew + 4, 8)} rot={-8} grey={0.8 * win} o={1 - 0.6 * win} />
          <div style={{position: 'absolute', left: RX - 50, top: 940, rotate: '-8deg', opacity: (1 - 0.6 * win)}}><span style={{display: 'inline-block', background: C.red, color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 40, borderRadius: 14, padding: '0 18px', direction: 'rtl'}}>تجديد</span></div>
        </div>
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tCheap ? 1 : -1} arm={0.62 * take} nod={0.1 * bump(f, tEach + 10, 10)} />
        <Ticket x={lerp(take, [0, 1], [LX - 20, hx + 20])} y={lerp(take, [0, 1], [1080, hy + 30])} s={pop(f, tPrice - 2, 9) * (1 + 0.1 * take)} rot={lerp(take, [0, 1], [10, -6])} glow={0.8 * win} />
        <Check x={LX + 40} y={940} s={win * (1 - take)} size={90} />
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
      <GymBack f={f} y={1260} o={0.3} />
      <Cam d={d} from={1.06} to={1.0}>
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={1} />
        <Ticket x={hx + 30} y={hy + 40} s={1.05} rot={-6} glow={0.4} />
        <VisitCard x={820} y={470} w={300} rot={5} glow={0.3} />
        <Check x={630} y={430} s={1} size={90} />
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

export const Ep28Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['بسبعين', 'عشرة', 'أرخص', 'ثلاث', 'ستة', 'فاشترك', 'أربع', 'فقط', 'الواحدة', 'سبعة', 'ونصفا', 'أغلى', 'بسبعة', 'ثلاثة', 'سبعين', 'السر', 'نتوقعها', 'نقوم', 'كندية', 'الفجوة', 'اقسم', 'زياراتك', 'زاد', 'فالأرخص', 'زيارة']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
