import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep34_scenes.json';

const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.5;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep34Frames = Math.ceil(timing.duration * FPS);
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

/* ---------- EP34 objects: credit card, POS terminal, ATM, notes, two bars on one scale, day strips, % ring, contract ---------- */
// الفخ المالي — EP34 «البطاقةُ نفسُها، والأربعُمئةِ نفسُها… لكنَّ طريقةً واحدةً أغلى» (card purchase vs credit-card cash advance; CFPB example 400 → fee 20 + interest 10).
const KEY = '#5a3a14';   // EP34 key colour: copper (EP33 petrol, EP32 plum, EP31 olive, EP30 emerald, EP29 violet, EP28 cobalt)
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const ar = (t: string, size: number, color = C.white, extra?: React.CSSProperties) => (
  <span style={{direction: 'rtl', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1.15, whiteSpace: 'nowrap', ...extra}}>{t}</span>
);
const pv = (p: number): React.CSSProperties => ({scale: String(Math.max(0, p)), opacity: Math.min(1, Math.max(0, p) * 1.6)});

/** Credit card (no brand): centre (x, y). */
const Card: React.FC<{x: number; y: number; w?: number; rot?: number; o?: number; glow?: number}> = ({x, y, w = 200, rot = 0, o = 1, glow = 0}) => {
  const h = w * 0.63;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, rotate: `${rot}deg`, opacity: o, borderRadius: w * 0.07,
      background: `linear-gradient(135deg, ${C.gold} 0%, #e0a92a 55%, ${C.goldD} 100%)`, boxShadow: `0 ${w * 0.08}px ${w * 0.15}px rgba(0,0,0,0.5), 0 0 ${8 + 40 * glow}px ${C.gold}${glow > 0.05 ? 'ee' : '00'}`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: w * 0.1, top: h * 0.32, width: w * 0.2, height: h * 0.26, borderRadius: w * 0.03, background: '#d9dee4', border: `${Math.max(1, w * 0.008)}px solid #9aa4ae`}} />
      <div style={{position: 'absolute', left: w * 0.1, right: w * 0.1, top: h * 0.7, height: h * 0.07, borderRadius: 6, background: 'rgba(16,24,32,0.45)'}} />
      <div style={{position: 'absolute', right: w * 0.08, top: h * 0.12, width: w * 0.22, height: w * 0.14, borderRadius: 99, background: 'rgba(16,24,32,0.3)'}} />
    </div>
  );
};

/** Shop card terminal with a screen and a receipt that prints. (x, y) = top-centre. */
const POS: React.FC<{x: number; y: number; w?: number; v?: string; receipt?: number; ok?: number; hi?: number; screen?: string}> = ({x, y, w = 230, v = '400', receipt = 0, ok = 0, hi = 0, screen}) => {
  const s = w / 230;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 360 * s, scale: String(1 + 0.08 * hi)}}>
      {receipt > 0.01 && (
        <div style={{position: 'absolute', left: 40 * s, width: 150 * s, top: -150 * s * receipt + 10 * s, height: 160 * s * receipt, background: C.white, borderRadius: 6, overflow: 'hidden', boxShadow: '0 10px 20px rgba(0,0,0,0.4)'}}>
          <div style={{textAlign: 'center', marginTop: 14 * s}}><Num v={v} size={50 * s} color={C.navy} /></div>
          {[0, 1, 2].map((i) => <div key={i} style={{height: 7 * s, margin: `${10 * s}px ${18 * s}px`, borderRadius: 4, background: '#cfd5db', width: `${70 - i * 15}%`}} />)}
        </div>
      )}
      <div style={{position: 'absolute', inset: 0, borderRadius: 34 * s, background: `linear-gradient(160deg, #33485e, ${C.navy3})`, border: `${5 * s}px solid #455d75`, boxShadow: `0 24px 44px rgba(0,0,0,0.55), 0 0 ${10 + 40 * hi}px ${C.green}${hi > 0.05 ? 'cc' : '00'}`}} />
      <div style={{position: 'absolute', left: 24 * s, right: 24 * s, top: 26 * s, height: 120 * s, borderRadius: 16 * s, background: ok > 0.5 ? C.green : '#0b1a14', border: `${4 * s}px solid #0a0f14`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {screen ? ar(screen, 44 * s, ok > 0.5 ? C.white : '#7CFFB2') : <Num v={ok > 0.5 ? '✓' : v} size={78 * s} color={ok > 0.5 ? C.white : '#7CFFB2'} />}
      </div>
      {Array.from({length: 9}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: (38 + (i % 3) * 56) * s, top: (172 + Math.floor(i / 3) * 52) * s, width: 42 * s, height: 34 * s, borderRadius: 9 * s, background: i === 8 ? C.green : '#5b7188'}} />
      ))}
    </div>
  );
};

/** Wall ATM: hood, screen, card slot, note slot. (x, y) = top-centre. */
const ATM: React.FC<{x: number; y: number; w?: number; v?: string; notes?: number; hi?: number; warn?: number}> = ({x, y, w = 260, v = '400', notes = 0, hi = 0, warn = 0}) => {
  const s = w / 260;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 470 * s, scale: String(1 + 0.08 * hi)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 26 * s, background: `linear-gradient(180deg, #3f566d, #22313f)`, border: `${5 * s}px solid #556f88`, boxShadow: `0 24px 44px rgba(0,0,0,0.55), 0 0 ${10 + 40 * (hi + warn)}px ${warn > 0.05 ? C.red : C.white}${hi + warn > 0.05 ? 'aa' : '00'}`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 44 * s, borderRadius: `${26 * s}px ${26 * s}px 0 0`, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{ar('صرّاف', 30 * s, C.navy)}</div>
      <div style={{position: 'absolute', left: 30 * s, right: 30 * s, top: 70 * s, height: 130 * s, borderRadius: 12 * s, background: warn > 0.5 ? '#3a0f0f' : '#0c1b2b', border: `${4 * s}px solid #0a0f14`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Num v={v} size={80 * s} color={warn > 0.5 ? '#ff8a8a' : '#8fd3ff'} />
      </div>
      <div style={{position: 'absolute', left: 150 * s, top: 230 * s, width: 80 * s, height: 14 * s, borderRadius: 7 * s, background: '#0a0f14', boxShadow: '0 0 10px #8fd3ff'}} />
      {Array.from({length: 6}).map((_, i) => <div key={i} style={{position: 'absolute', left: (34 + (i % 3) * 36) * s, top: (222 + Math.floor(i / 3) * 34) * s, width: 28 * s, height: 24 * s, borderRadius: 6 * s, background: '#6b8299'}} />)}
      <div style={{position: 'absolute', left: 40 * s, right: 40 * s, top: 330 * s, height: 18 * s, borderRadius: 9 * s, background: '#0a0f14'}} />
      {notes > 0.01 && [0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: (56 + i * 8) * s, width: 150 * s, top: 336 * s + 90 * s * notes - i * 6 * s, height: 70 * s, borderRadius: 8 * s, rotate: `${(i - 1) * 5}deg`,
          background: `linear-gradient(90deg, #2e9e5b, #3dbb70)`, border: `${3 * s}px solid #1f6b3e`, boxShadow: '0 8px 16px rgba(0,0,0,0.4)'}}>
          <div style={{position: 'absolute', left: '38%', top: '22%', width: 36 * s, height: 36 * s, borderRadius: 99, border: `${3 * s}px solid #1f6b3e`}} />
        </div>
      ))}
    </div>
  );
};

/* two bars on the same scale: K px per unit of money */
const K = 1.1, BB = 1230, RX = 790, LX = 290, CW = 200;
const Bar: React.FC<{x: number; h?: number; v?: number; color?: string; dark?: string; o?: number; glow?: number}> = ({x, h = 1, v = 400, color = C.white, dark = '#c9d1d9', o = 1, glow = 0}) => {
  const H = v * K * h;
  return (
    <div style={{position: 'absolute', left: x - CW / 2, top: BB - H, width: CW, height: H, opacity: o, borderRadius: 14, overflow: 'hidden',
      background: `repeating-linear-gradient(to top, ${color} 0 34px, ${dark} 34px 40px)`, boxShadow: `0 0 ${12 + 40 * glow}px ${color}${glow > 0.05 ? 'cc' : '44'}, inset -14px 0 0 rgba(0,0,0,0.16)`}} />
  );
};
/** Extra block stacked on a bar: starts at `from` units, size `v` units. */
const Extra: React.FC<{x: number; from: number; v: number; p: number; color?: string; label?: string; side?: 1 | -1}> = ({x, from, v, p, color = C.red, label, side = -1}) => {
  const H = v * K;
  const drop = (1 - Math.min(1, p)) * -220;
  return (
    <div style={{position: 'absolute', left: x - CW / 2 - 10, width: CW + 20, top: BB - from * K - H + drop, height: H, borderRadius: 8, background: color, opacity: Math.min(1, p * 2), border: `3px solid ${C.white}`, boxShadow: `0 0 24px ${color}`}}>
      {label && <div style={{position: 'absolute', top: H / 2 - 30, [side < 0 ? 'right' : 'left']: CW + 36, whiteSpace: 'nowrap'}}><span style={{display: 'inline-block', background: color, borderRadius: 14, padding: '0 16px', border: `4px solid ${C.white}`}}><Num v={label} size={48} /></span></div>}
    </div>
  );
};
const Total: React.FC<{x: number; y: number; v: string; s: number; color?: string; bg?: string; size?: number}> = ({x, y, v, s, color = C.navy, bg = C.gold, size = 78}) => (
  <div style={{position: 'absolute', left: x - 170, width: 340, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-block', background: bg, borderRadius: 20, padding: '2px 26px', boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}><Num v={v} size={size} color={color} /></span>
  </div>
);
const ColLabels: React.FC<{o?: number; hiL?: number; hiR?: number; y?: number}> = ({o = 1, hiL = 0, hiR = 0, y = BB + 14}) => (
  <div style={{opacity: o}}>
    <div style={{position: 'absolute', left: RX - 180, width: 360, top: y, textAlign: 'center', scale: String(1 + 0.12 * hiR)}}>{ar('دفعٌ بالبطاقة', 44, C.green)}</div>
    <div style={{position: 'absolute', left: LX - 180, width: 360, top: y, textAlign: 'center', scale: String(1 + 0.12 * hiL)}}>{ar('سحبٌ نقديّ', 44, C.red)}</div>
  </div>
);
/** 30 day cells (2 × 15), filled up to n; grace band optional. */
const Days: React.FC<{y: number; n: number; color: string; label: string; lc: string; grace?: number; cross?: number; s?: number; total?: React.ReactNode}> = ({y, n, color, label, lc, grace = 0, cross = 0, s = 1, total}) => {
  const X0 = 90, CWD = 54, G = 6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...pv(s), transformOrigin: `540px ${y + 60}px`}}>
      <div style={{position: 'absolute', right: 90, top: y - 76}}>{ar(label, 46, lc)}</div>
      {Array.from({length: 30}).map((_, i) => {
        const r = Math.floor(i / 15), c = i % 15;
        const on = Math.max(0, Math.min(1, n - i));
        return <div key={i} style={{position: 'absolute', right: X0 + c * (CWD + G), top: y + r * (CWD + G), width: CWD, height: CWD, borderRadius: 10,
          background: on > 0 ? color : 'rgba(245,245,245,0.1)', border: `3px solid ${on > 0 ? C.white : 'rgba(245,245,245,0.25)'}`, scale: String(on > 0 ? 0.75 + 0.25 * on : 1),
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{(i === 0 || i === 29) && <Num v={`${i + 1}`} size={26} color={on > 0 ? C.white : '#9fb0c2'} />}</div>;
      })}
      {grace > 0.01 && (
        <div style={{position: 'absolute', right: X0 - 10, width: (15 * (CWD + G) + 14) * grace, top: y - 10, height: 2 * (CWD + G) + 14, borderRadius: 16, border: `5px solid ${C.green}`, background: `${C.green}33`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 38, textAlign: 'center', opacity: grace}}><span style={{display: 'inline-block', background: C.green, borderRadius: 12, padding: '0 18px'}}>{ar('فترة سماح', 40, C.white)}</span></div>
        </div>
      )}
      {cross > 0.01 && (
        <svg width={1080} height={200} style={{position: 'absolute', left: 0, top: y - 20, overflow: 'visible'}}>
          <path d={`M ${1080 - X0 - 15 * (CWD + G) * cross} 10 L ${1080 - X0} 150`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          <path d={`M ${1080 - X0} 10 L ${1080 - X0 - 15 * (CWD + G) * cross} 150`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </svg>
      )}
      {total && <div style={{position: 'absolute', left: 14, width: 60, top: y + 20, textAlign: 'center'}}>{total}</div>}
    </div>
  );
};
const Formula: React.FC<{x: number; y: number; s: number; terms: [React.ReactNode, number][]; bg?: string}> = ({x, y, s, terms, bg = C.white}) => (
  <div style={{position: 'absolute', left: x - 500, width: 1000, top: y, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 18, direction: 'ltr', background: bg, borderRadius: 26, padding: '8px 30px', boxShadow: '0 18px 36px rgba(0,0,0,0.5)'}}>
      {terms.map(([t, p], i) => (p < 0.02 ? null : <span key={i} style={{display: 'inline-block', ...pv(p)}}>{t}</span>))}
    </span>
  </div>
);
const op = (t: string, z = 76) => <Num v={t} size={z} color={C.grey} />;
const Q: React.FC<{x: number; y: number; s: number; size?: number}> = ({x, y, s, size = 80}) => (
  <div style={{position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', ...pv(s)}}>
    <span style={{display: 'inline-block', background: C.red, border: `6px solid ${C.white}`, borderRadius: 999, padding: '0 30px', boxShadow: `0 0 30px ${C.red}`}}>{ar('؟', size, C.white)}</span>
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSame = wf('hook', 'نفسها');
  const t400 = wf('hook', 'والأربعمئة');
  const tBut = wf('hook', 'لكن');
  const tOne = wf('hook', 'واحدة');
  const tHi = wf('hook', 'أغلى');
  // the card in Sami's hand swings POS → ATM on «نفسها»/«والأربعمئة»; both screens pulse 400; the «؟» swings and lands on «أغلى»
  const sw = Math.sin(f / 9);
  const both = Math.max(bump(f, t400 + 8, 10), bump(f, tSame + 4, 8), bump(f, wf('hook', 'نفسها', 1) + 4, 8));
  const q = pop(f, tBut - 2, 9);
  const qx = f < tOne ? Math.sin(((f - tBut) / 9) * Math.PI) : Math.sin(((f - tBut) / 9) * Math.PI) * (1 - fadeIn(f, tHi, 8));
  const hit = bump(f, tHi + 3, 7);
  const shake = hit * Math.sin(f * 2.7) * 9;
  if (POSE === 'A') {
    const sx = 540, ss = 1.36, sy = 1290 - 505 * ss;
    const arm = 0.75 + 0.12 * sw;
    const [hx, hy] = hand(sx, sy, ss, arm);
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1290} spot={[540, 560]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
            <ATM x={200} y={420 + lerp(f, [0, 8], [50, 0])} w={280} hi={2 * both} />
            <POS x={880} y={500 + lerp(f, [0, 8], [50, 0])} w={250} hi={2 * both} />
            <div style={{position: 'absolute', left: 880 - 110, width: 220, top: 420, textAlign: 'center'}}><span style={{display: 'inline-block', background: C.green, borderRadius: 12, padding: '0 18px'}}>{ar('المحلّ', 40, C.white)}</span></div>
            <Head text="أيّهما أغلى؟" f={f} at={0} y={250} size={92} color={C.gold} />
            <Sami f={f + 40} x={sx} y={sy} s={ss} arm={arm} look={f < tBut ? 0.9 * sw : -qx} surprise={0.3 + 0.7 * fadeIn(f, tHi, 8)} />
            <Card x={hx - 10} y={hy - 50} w={190} rot={-12 + sw * 10} glow={both} />
            <Q x={540 + qx * 300} y={1010} s={q * (1 + 0.3 * hit)} />
          </div>
        </Cam>
      </AbsoluteFill>
    );
  }
  // pose B: Sami large on the left, POS and ATM stacked on the right
  const sx = 330, ss = 1.3, sy = 1290 - 505 * ss;
  const [hx, hy] = hand(sx, sy, ss, 0.75);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1290} spot={[700, 620]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <POS x={830} y={330} w={200} hi={both} />
        <ATM x={830} y={720} w={220} hi={both} />
        <Head text="أيّهما أغلى؟" f={f} at={0} y={250} size={92} color={C.gold} />
        <Sami f={f + 40} x={sx} y={sy} s={ss} arm={0.75} look={1} surprise={0.3 + 0.7 * fadeIn(f, tHi, 8)} />
        <Card x={hx} y={hy - 50} w={180} rot={-10} />
      </Cam>
    </AbsoluteFill>
  );
};

const DEV_Y = 330;
const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t400 = wf('situation', 'أربعمئة');
  const tCard = wf('situation', 'بالبطاقة');
  const tShop = wf('situation', 'المحل');
  const tDraw = wf('situation', 'يسحبها');
  const tCash = wf('situation', 'نقدا');
  const tAtm = wf('situation', 'الصراف');
  const tSame = wf('situation', 'نفسها');
  const sx = 540, ss = 0.92, sy = BB - 505 * ss;
  const tag = pop(f, t400 - 2, 9);
  // card: hand → POS (on «بالبطاقة»), back, → ATM (on «يسحبها»)
  const toPos = lerp(f, [tCard - 4, tCard + 8], [0, 1], inOut) * (1 - lerp(f, [tShop + 8, tDraw - 2], [0, 1], inOut));
  const toAtm = lerp(f, [tDraw - 2, tDraw + 10], [0, 1], inOut);
  const arm = 0.6;
  const [hx, hy] = hand(sx, sy, ss, arm);
  const cx = hx + (RX - hx) * toPos + (LX - hx) * toAtm, cy = hy - 30 + (DEV_Y + 250 - hy) * toPos + (DEV_Y + 210 - hy) * toAtm;
  const receipt = lerp(f, [tShop - 2, tShop + 12], [0, 1], inOut);
  const notes = lerp(f, [tCash - 2, tCash + 10], [0, 1], inOut);
  const barR = lerp(f, [tShop, tShop + 14], [0, 1], inOut);
  const barL = lerp(f, [tAtm - 2, tAtm + 12], [0, 1], inOut);
  const same = bump(f, tSame + 4, 12);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <POS x={RX} y={DEV_Y + 40} w={170} receipt={receipt} hi={bump(f, tCard + 8, 10)} />
        <ATM x={LX} y={DEV_Y} w={190} notes={notes} hi={bump(f, tDraw + 10, 10)} />
        <Bar x={RX} h={barR} color={C.green} dark="#237a47" glow={bump(f, tShop + 14, 10)} />
        <Bar x={LX} h={barL} color={C.green} dark="#237a47" glow={bump(f, tAtm + 12, 10)} />
        <Total x={RX} y={BB - 400 * K * barR - 100} v="400" s={pop(f, tShop + 6, 9)} bg={C.white} color={C.green} />
        <Total x={LX} y={BB - 400 * K * barL - 100} v="400" s={pop(f, tAtm + 4, 9)} bg={C.white} color={C.green} />
        <ColLabels hiR={bump(f, tShop + 4, 10)} hiL={bump(f, tAtm + 4, 10)} />
        {/* «بالبطاقة نفسها»: the same card icon under both labels */}
        <Card x={RX + 210} y={BB + 42} w={80} o={fadeIn(f, tSame - 2, 6)} glow={same} />
        <Card x={LX - 200} y={BB + 42} w={80} o={fadeIn(f, tSame - 2, 6)} glow={same} />
        <Sami f={f} x={sx} y={sy} s={ss} arm={arm} look={toAtm > 0.5 ? -0.9 : toPos > 0.5 ? 0.9 : 0} surprise={0.2 * same} />
        <div style={{position: 'absolute', left: sx - 110, width: 220, top: sy - 60, textAlign: 'center', ...pv(tag * (1 - fadeIn(f, tCard + 2, 6)))}}><Tag v="400" w={200} rot={-6} style={{position: 'relative'}} /></div>
        <Card x={cx} y={cy} w={120} rot={toAtm * -20 + toPos * 15} />
        <Source text="مثال افتراضي" f={f} at={2} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBill = wf('choice', 'الفاتورة');
  const tFull = wf('choice', 'كاملة');
  const tDue = wf('choice', 'موعدها');
  const tMonth = wf('choice', 'شهر');
  const tHow = wf('choice', 'فكم');
  const tMore = wf('choice', 'زيادة');
  const tEach = wf('choice', 'كل');
  const sx = 540, ss = 0.92, sy = BB - 505 * ss;
  const bill = pop(f, tBill - 4, 10);
  const full = pop(f, tFull, 9);
  const day = Math.round(lerp(f, [tDue - 2, tMonth + 6], [1, 30], inOut));
  const up = 1 - fadeIn(f, tHow - 4, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.06}>
        <Bar x={RX} color={C.green} dark="#237a47" />
        <Bar x={LX} color={C.green} dark="#237a47" />
        <Total x={RX} y={BB - 400 * K - 100} v="400" s={1} bg={C.white} color={C.green} />
        <Total x={LX} y={BB - 400 * K - 100} v="400" s={1} bg={C.white} color={C.green} />
        <ColLabels hiR={bump(f, tEach + 2, 8)} hiL={bump(f, tEach + 8, 8)} />
        {/* bill paid in full on the due date, one month later */}
        <div style={{position: 'absolute', left: 540 - 170, width: 340, top: 250, ...pv(bill * up), rotate: '-3deg'}}>
          <div style={{background: C.white, borderRadius: 24, padding: '18px 24px 22px', textAlign: 'center', boxShadow: '0 22px 44px rgba(0,0,0,0.55)'}}>
            {ar('الفاتورة', 46, C.navy)}
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, direction: 'rtl', marginTop: 6}}>{ar('اليوم', 40, C.grey)}<Num v={`${day}`} size={74} color={day >= 30 ? C.red : C.navy} /></div>
            <div style={{marginTop: 8, ...pv(full)}}><span style={{display: 'inline-block', background: C.green, borderRadius: 12, padding: '0 18px'}}>{ar('سُدِّدت كاملة ✓', 38, C.white)}</span></div>
          </div>
        </div>
        <Q x={RX} y={BB - 400 * K - 230} s={pop(f, tHow, 9) * (1 + 0.15 * bump(f, tMore + 4, 8))} size={70} />
        <Q x={LX} y={BB - 400 * K - 230} s={pop(f, tHow + 4, 9) * (1 + 0.15 * bump(f, tMore + 8, 8))} size={70} />
        <Sami f={f} x={sx} y={sy} s={ss} look={f < tHow ? 0 : Math.sin(f / 8)} surprise={0.35 * fadeIn(f, tHow, 10)} nod={0.12 * bump(f, tMonth + 4, 10)} />
        <Source text="مثال افتراضي" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDirect = wf('reveal', 'بالدفع');
  const tZero = wf('reveal', 'صفر');
  const tDraw = wf('reveal', 'وبالسحب');
  const t30 = wf('reveal', 'ثلاثون');
  const sx = 540, ss = 0.92, sy = BB - 505 * ss;
  const zero = pop(f, tZero - 2, 9);
  const add = pop(f, t30 - 2, 12);
  const slam = bump(f, t30 + 6, 7);
  const shake = slam * Math.sin(f * 2.9) * 10;
  const v = f < t30 - 2 ? 400 : roll(f, t30 - 2, 400, 430, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[420, 700]} tint={KEY} />
      <AbsoluteFill style={{background: C.red, opacity: 0.12 * slam}} />
      <Cam d={d} from={1.06} to={1.0}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <Bar x={RX} color={C.green} dark="#237a47" glow={0.6 * bump(f, tZero + 4, 10)} />
          <Bar x={LX} color={C.green} dark="#237a47" />
          <Extra x={LX} from={400} v={30} p={add} />
          <Total x={RX} y={BB - 400 * K - 100} v="400" s={1} bg={C.white} color={C.green} />
          <Total x={LX} y={BB - (400 + 30 * Math.min(1, add)) * K - 100} v={`${v}`} s={1 + 0.2 * slam} bg={f >= t30 ? C.red : C.white} color={f >= t30 ? C.white : C.green} size={84} />
          <Chip x={RX} y={BB - 400 * K - 190} s={zero} v="+0" size={76} rot={-5} bg={C.green} />
          <Check x={RX + 90} y={BB - 400 * K - 250} s={pop(f, tZero + 4, 9)} size={80} />
          <Chip x={LX} y={BB - 430 * K - 190} s={add} v="+30" size={84} rot={6} />
          <ColLabels hiR={bump(f, tDirect + 4, 12)} hiL={bump(f, tDraw + 4, 12) + slam} />
          <Sami f={f} x={sx} y={sy} s={ss} look={f < tDraw ? 0.9 : -0.9} surprise={0.3 + 0.7 * fadeIn(f, t30, 8)} nod={0.1 * bump(f, tZero + 6, 10)} />
        </div>
        <Source text="مثال افتراضي · سداد كامل في الموعد" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tFee = wf('mechanism', 'رسم');
  const tNow = wf('mechanism', 'فوري');
  const t20 = wf('mechanism', 'عشرون');
  const tInt = wf('mechanism', 'وفوائده');
  const tDay = wf('mechanism', 'اليوم');
  const tFirst = wf('mechanism', 'الأول');
  const tNo = wf('mechanism', 'بلا');
  const tGrace = wf('mechanism', 'سماح');
  const t10 = wf('mechanism', 'عشرة');
  const tMonth = wf('mechanism', 'الشهر');
  // top row: card purchase, grace band covers all 30 days, interest stays 0
  // bottom row: cash advance, 20 fee lands at once; interest cells from day 1, counter reaches 10 on «عشرة»
  const RY = 360, CY = 820;
  const fee = pop(f, tNow - 2, 10);
  const tStart = wf('mechanism', 'تبدأ');
  const n = f < tFirst ? lerp(f, [tStart - 2, tFirst], [0, 1], inOut) : lerp(f, [tFirst, tMonth + 8], [1, 30], (x) => x);
  const interest = f < t10 - 2 ? Math.floor(lerp(f, [tFirst, t10 - 2], [0, 9.4], (x) => x)) : 10;
  const graceTop = lerp(f, [4, 20], [0, 1], inOut);
  const graceBot = lerp(f, [tNo - 4, tNo + 6], [0, 1], inOut);
  const cross = lerp(f, [tGrace - 2, tGrace + 8], [0, 1], inOut);
  const sum = pop(f, t10 + 2, 9);
  const sx = 880, ss = 0.62, sy = 1300 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <Days y={RY} n={30} color="#2a5c44" label="دفعٌ بالبطاقة" lc={C.green} grace={graceTop * (1 + 0.04 * bump(f, tInt + 8, 10))} total={<Num v="0" size={64} color={C.green} />} />
        <Days y={CY} n={n} color={C.red} label="سحبٌ نقديّ" lc={C.red} grace={graceBot * (1 - fadeIn(f, tGrace + 12, 8))} cross={cross * (1 - fadeIn(f, tGrace + 12, 8))}
          total={<Num v={`${interest}`} size={64} color={C.red} style={{scale: String(1 + 0.3 * bump(f, t10 + 2, 8))}} />} />
        {/* the fee: one block of 20, at once («فوري»), before day 1 */}
        <div style={{position: 'absolute', right: 60, top: CY - 190, ...pv(fee * (1 + 0.15 * bump(f, t20 + 4, 8)))}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, direction: 'rtl', background: C.red, borderRadius: 18, padding: '4px 24px', border: `5px solid ${C.white}`, boxShadow: `0 0 30px ${C.red}`}}>
            {ar('رسم فوري', 44, C.white)}<Num v="20" size={66} /> <span style={{fontSize: 52}}>⚡</span>
          </span>
        </div>
        <div style={{position: 'absolute', left: 50, top: CY - 200, ...pv(pop(f, tInt - 2, 9) * (1 + 0.18 * bump(f, tFirst + 2, 8)))}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 12, direction: 'rtl', background: 'rgba(16,24,32,0.85)', borderRadius: 16, padding: '2px 22px', border: `5px solid ${C.red}`, boxShadow: `0 0 24px ${C.red}88`}}>{ar('فوائد من اليوم', 44, C.white)}<Num v="1" size={60} color={C.red} /></span>
        </div>
        <Formula x={400} y={1120} s={sum} terms={[[<Num v="20" size={84} color={C.red} />, 1], [op('+', 64), 1], [<Num v="10" size={84} color={C.red} />, 1], [op('=', 64), 1], [<Num v="30" size={96} color={C.red} />, pop(f, tMonth, 9)]]} />
        <Sami f={f} x={sx} y={sy} s={ss} look={-0.9} surprise={0.5 * fadeIn(f, tNow, 8) + 0.4 * bump(f, tGrace + 4, 14)} tired={0.3 * fadeIn(f, tMonth, 10)} />
        <Source text="FCAC · CFPB · B.C. gov" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Proof: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t30 = wf('proof', 'ثلاثون');
  const t400 = wf('proof', 'أربعمئة');
  const tMonth = wf('proof', 'شهر');
  const tYear = wf('proof', 'سنوية');
  const t90 = wf('proof', 'بتسعين');
  const tPct = wf('proof', 'بالمئة');
  const ring = lerp(f, [tYear - 2, t90 + 10], [0, 0.9], inOut);
  const pct = Math.round(ring * 100);
  const R = 190, L = 2 * Math.PI * R;
  const hit = bump(f, tPct + 4, 8);
  const sx = 880, ss = 0.7, sy = 1300 - 505 * ss;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <AbsoluteFill style={{background: C.red, opacity: 0.1 * hit}} />
      <Cam d={d} from={1.05} to={1.0}>
        <Formula x={540} y={290} s={Math.max(0.55, pop(f, 0, 10))} terms={[[<Num v="30" size={96} color={C.red} />, 1], [op('÷'), pop(f, t400 - 4, 9)], [<Num v="400" size={96} color={C.navy} />, pop(f, t400, 9)], [op('='), pop(f, tMonth, 9)], [<Num v="7.5%" size={96} color={C.red} />, pop(f, tMonth + 4, 9)]]} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', ...pv(pop(f, tMonth + 6, 9))}}>{ar('في شهر واحد', 46, C.white)}</div>
        {/* «ثلاثون على أربعمئة»: the red 30 sitting on the 400 block, until the yearly ring takes over */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: 1 - fadeIn(f, tYear - 8, 8)}}>
          <div style={{position: 'absolute', left: 540 - 130, width: 260, top: 1120 - 400 * 1.2 * pop(f, t400 - 4, 12), height: 400 * 1.2 * pop(f, t400 - 4, 12), borderRadius: 16,
            background: `repeating-linear-gradient(to top, ${C.green} 0 34px, #237a47 34px 40px)`, boxShadow: `0 0 30px ${C.green}55`}} />
          <div style={{position: 'absolute', left: 540 - 140, width: 280, top: 1120 - 400 * 1.2 * pop(f, t400 - 4, 12) - 36 + (1 - pop(f, 0, 10)) * -200, height: 36, borderRadius: 8, background: C.red, border: `3px solid ${C.white}`, boxShadow: `0 0 24px ${C.red}`}} />
          <div style={{position: 'absolute', left: 540 + 150, top: 1120 - 400 * 1.2 * pop(f, t400 - 4, 12) - 50, ...pv(pop(f, 2, 10))}}><span style={{display: 'inline-block', background: C.red, borderRadius: 14, padding: '0 16px', border: `4px solid ${C.white}`}}><Num v="30" size={52} /></span></div>
          <div style={{position: 'absolute', left: 540 - 130, width: 260, top: 1130 - 400 * 0.6, textAlign: 'center', ...pv(pop(f, t400 + 2, 10))}}><Num v="400" size={84} color={C.white} /></div>
          <div style={{position: 'absolute', left: 90, width: 280, top: 820, textAlign: 'center', ...pv(pop(f, tMonth, 10))}}><span style={{display: 'inline-flex', gap: 12, alignItems: 'center', direction: 'rtl', background: 'rgba(16,24,32,0.8)', borderRadius: 16, padding: '2px 22px', border: `4px solid ${C.gold}`}}>{ar('شهر', 44, C.gold)}<Num v="1" size={56} color={C.gold} /></span></div>
        </div>
        <div style={{position: 'absolute', left: 540 - R - 30, top: 560, width: 2 * R + 60, height: 2 * R + 60, ...pv(pop(f, tYear - 6, 10) * (1 + 0.08 * hit))}}>
          <svg width={2 * R + 60} height={2 * R + 60} style={{overflow: 'visible'}}>
            <circle cx={R + 30} cy={R + 30} r={R} stroke="rgba(245,245,245,0.15)" strokeWidth={46} fill="none" />
            <circle cx={R + 30} cy={R + 30} r={R} stroke={C.red} strokeWidth={46} fill="none" strokeDasharray={`${L * ring} ${L}`} transform={`rotate(-90 ${R + 30} ${R + 30})`} strokeLinecap="round" />
            {Array.from({length: 12}).map((_, i) => {
              const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
              return <line key={i} x1={R + 30 + Math.cos(a) * (R - 34)} y1={R + 30 + Math.sin(a) * (R - 34)} x2={R + 30 + Math.cos(a) * (R + 34)} y2={R + 30 + Math.sin(a) * (R + 34)} stroke={C.navy} strokeWidth={5} opacity={ring * 12 > i + 0.5 ? 1 : 0.3} />;
            })}
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <Num v={`${pct}%`} size={130} color={C.white} />
            <div style={{marginTop: 6}}>{ar('سنويًّا', 50, C.gold)}</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 60, top: 1090, ...pv(pop(f, tYear + 4, 9))}}>
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 12, direction: 'ltr', background: 'rgba(16,24,32,0.8)', borderRadius: 16, padding: '2px 20px', border: `4px solid ${C.gold}`}}><Num v="7.5% × 12" size={56} color={C.gold} /></span>
        </div>
        <Sami f={f} x={sx} y={sy} s={ss} look={-0.9} surprise={0.4 + 0.6 * fadeIn(f, t90, 8)} />
        <Source text="CFPB: «equivalent to an annual interest rate of 90%»" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEx = wf('evidence', 'والمثال');
  const tOff = wf('evidence', 'مكتب');
  const tUS = wf('evidence', 'الأمريكي');
  const tFees = wf('evidence', 'والرسوم');
  const tDiff = wf('evidence', 'تختلف');
  const tBank = wf('evidence', 'بنك');
  const card = pop(f, 0, 11);
  const rows: [string, string, string][] = [['سحب نقدي', '400', C.navy], ['الرسم', '20', C.red], ['فوائد شهر', '10', C.red], ['الزيادة', '30', C.red]];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <Badge text="مكتب حماية المستهلك المالي" s={pop(f, tOff - 4, 10) * (1 + 0.06 * bump(f, tUS + 4, 8))} y={270} size={50} rot={-2} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 384, textAlign: 'center', ...pv(pop(f, tUS - 2, 9))}}>{ar('الأمريكي · CFPB', 40, C.white, {opacity: 0.85})}</div>
        <div style={{position: 'absolute', left: 140, width: 800, top: 450, ...pv(card), rotate: `${lerp(f, [0, 20], [-4, -1.5])}deg`}}>
          <div style={{background: C.white, borderRadius: 30, padding: '24px 40px', boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
            <div style={{textAlign: 'center', marginBottom: 8}}>{ar('مثال: شهر واحد', 46, C.grey)}</div>
            {rows.map(([a, b, c], i) => (
              <div key={i} style={{display: 'flex', direction: 'rtl', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: i ? '3px solid #e2e6ea' : undefined, ...pv(pop(f, 2 + i * 6 + (i === 3 ? Math.max(0, tEx - 10) : 0), 10))}}>
                {ar(a, 46, C.navy)}<Num v={b} size={i === 3 ? 84 : 66} color={c} />
              </div>
            ))}
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', ...pv(fadeIn(f, tEx, 10))}}>
          <span style={{display: 'inline-flex', gap: 30, direction: 'rtl', alignItems: 'center'}}>
            <span style={{display: 'inline-flex', gap: 10, alignItems: 'center'}}>{ar('الرسم', 38, C.white)}<Num v="5%" size={48} color={C.gold} /></span>
            <span style={{display: 'inline-flex', gap: 10, alignItems: 'center'}}>{ar('الفائدة', 38, C.white)}<Num v="30%" size={48} color={C.gold} />{ar('سنويًّا', 38, C.white)}</span>
          </span>
        </div>
        <Stamp text="تختلف من بنك لآخر" s={pop(f, tDiff - 2, 10) * (1 + 0.06 * bump(f, tBank + 4, 8))} x={200} y={1140} rot={-5} size={54} />
        <Source text="CFPB Data Spotlight · 16 Dec 2024" f={f} at={6} y={1318} />
        <div style={{opacity: 0.0 * tFees}} />
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tDraw = wf('payoff', 'تسحب');
  const tCredit = wf('payoff', 'الائتمان');
  const tAsk = wf('payoff', 'اسأل');
  const tCan = wf('payoff', 'أستطيع');
  const tPay = wf('payoff', 'الدفع');
  const tDirect = wf('payoff', 'مباشرة');
  const tRead = wf('payoff', 'واقرأ');
  const tFee = wf('payoff', 'رسم');
  const tContract = wf('payoff', 'عقدك');
  // Sami walks toward the ATM, stops on «اسأل», turns to the terminal and pays by card (✓ +0); then the contract with the fee line
  const walk = lerp(f, [tDraw - 6, tCredit + 6], [0, 1], inOut);
  const turn = lerp(f, [tCan - 4, tPay + 4], [0, 1], inOut);
  const x = 540 - 170 * walk + 360 * turn;
  const tap = lerp(f, [tPay, tDirect + 6], [0, 1], inOut);
  const ok = fadeIn(f, tDirect + 6, 4);
  const doc = pop(f, tRead - 2, 10);
  const part1 = 1 - fadeIn(f, tRead - 4, 8);
  const ss = 0.92, sy = BB - 505 * ss;
  const arm = 0.6 * Math.max(fadeIn(f, tDraw, 8) * (1 - turn), tap);
  const [hx, hy] = hand(x, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={BB} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{opacity: part1}}>
          <ATM x={170} y={420} w={260} warn={fadeIn(f, tDraw + 4, 8) * (1 - turn)} v="400" />
          <POS x={910} y={560} w={220} ok={ok} hi={bump(f, tDirect + 6, 10)} />
          <Stamp text="توقّف" s={pop(f, tAsk - 2, 10) * (1 - fadeIn(f, tCan + 6, 6))} x={40} y={300} rot={-8} size={58} />
          <Q x={x} y={sy - 130} s={pop(f, tAsk, 9) * (1 - fadeIn(f, tDirect + 4, 6))} size={70} />
          <Chip x={910} y={470} s={pop(f, tDirect + 8, 9)} v="+0" size={72} rot={-5} bg={C.green} />
          <Sami f={f} x={x} y={sy} s={ss} walk={(walk > 0.02 && walk < 0.98) || (turn > 0.02 && turn < 0.98)} flip={turn > 0.5 ? false : walk > 0.02} arm={arm} look={turn > 0.5 ? 1 : -1} nod={0.12 * bump(f, tDirect + 10, 10)} />
          {turn > 0.2 && <Card x={hx + (870 - hx) * tap} y={hy - 30 + (640 - hy) * tap} w={110} rot={-15} />}
        </div>
        {/* part 2: the card agreement, the cash-advance fee line highlighted */}
        <div style={{position: 'absolute', left: 190, width: 700, top: 330, ...pv(doc), rotate: '-2deg'}}>
          <div style={{background: C.white, borderRadius: 24, padding: '26px 34px 30px', boxShadow: '0 26px 50px rgba(0,0,0,0.55)'}}>
            <div style={{textAlign: 'center'}}>{ar('عقد البطاقة', 54, C.navy)}</div>
            {[0, 1].map((i) => <div key={i} style={{height: 14, borderRadius: 7, background: '#d7dce1', margin: '20px 0', width: `${90 - i * 20}%`}} />)}
            <div style={{display: 'flex', direction: 'rtl', justifyContent: 'space-between', alignItems: 'center', background: `rgba(245,200,66,${0.85 * fadeIn(f, tFee - 2, 8)})`, borderRadius: 12, padding: '6px 14px'}}>
              {ar('رسم السحب النقدي', 44, C.navy)}<Num v="؟" size={56} color={C.red} />
            </div>
            <div style={{display: 'flex', direction: 'rtl', justifyContent: 'space-between', alignItems: 'center', padding: '6px 14px', marginTop: 10, background: `rgba(245,200,66,${0.6 * fadeIn(f, tContract - 2, 8)})`, borderRadius: 12}}>
              {ar('فائدة السحب النقدي', 40, C.navy)}<Num v="؟" size={52} color={C.red} />
            </div>
            {[0, 1].map((i) => <div key={i} style={{height: 14, borderRadius: 7, background: '#d7dce1', margin: '20px 0 0', width: `${80 - i * 25}%`}} />)}
          </div>
        </div>
        <div style={{position: 'absolute', left: 600 + Math.sin(f / 6) * 10, top: 560 + Math.cos(f / 7) * 8, ...pv(pop(f, tFee, 9))}}>
          <svg width={200} height={200} viewBox="0 0 200 200"><circle cx={80} cy={80} r={62} fill="rgba(143,211,255,0.2)" stroke={C.white} strokeWidth={12} /><path d="M 124 124 L 185 185" stroke={C.gold} strokeWidth={22} strokeLinecap="round" /></svg>
        </div>
        <div style={{opacity: 1 - part1}}><Sami f={f} x={540} y={BB - 505 * 0.78 + 40} s={0.78} look={0.5} nod={0.1 * bump(f, tContract + 6, 10)} /></div>
        <Source text="FCAC: check your credit card agreement" f={f} at={0} y={1318} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];
const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const logo = pop(f, 3, 12);
  const tPrice = wf('outro', 'الثمن');
  const sx = 420, sy = 640, ss = 1.0;
  const [hx, hy] = hand(sx, sy, ss, 0.55);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.06} to={1.0}>
        <POS x={820} y={560} w={230} ok={1} hi={bump(f, 10, 10)} />
        <Sami f={f} x={sx} y={sy} s={ss} arm={0.55} nod={lerp(f, [tPrice, tPrice + 20], [0, 1])} look={1} />
        <Card x={hx} y={hy - 40} w={130} rot={-12} />
        <Stamp text="ادفعْ بها مباشرة" s={pop(f, 8, 10)} x={200} y={1150} rot={-5} size={56} />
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, situation: Situation, choice: Choice, reveal: Reveal, mechanism: Mechanism, proof: Proof, evidence: Evidence, payoff: Payoff, outro: Outro};

export const Ep34Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence from={6} durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS) - 6}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['أغلى', 'أربعمئة', 'بالبطاقة', 'نقدا', 'الصراف', 'كاملة', 'شهر', 'فكم', 'زيادة', 'صفر', 'ثلاثون', 'فوري', 'عشرون', 'الأول', 'سماح', 'عشرة', 'بتسعين', 'بالمئة', 'تختلف', 'مباشرة', 'رسم', 'عقدك']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
