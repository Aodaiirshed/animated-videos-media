import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, wordTime, FPS, stripTashkeel, clamp} from './lib';
import T from '../public/audio/ep26_scenes.json';

// الفخ المالي — EP26 «خصمانِ أم خصمٌ واحد… أيُّهما أرخصُ لمعطفِ سامي؟» (stacked percentage discounts: 50% + extra 20% = 60%, not 70%).
// Base helpers (Bg, Tag, Sami, Badge, Source, Stamp, Check, Coin, Label, Chip, Num) from the pilot/EP22–EP25; all scenes and objects below are new.
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', green: '#2e9e5b', grey: '#6c7a89'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep26Frames = Math.ceil(timing.duration * FPS);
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



/* ---------- EP26 objects: coat on hanger, store deal card, 100-unit blocks, price box, people grid ---------- */
const KEY = '#4a2416';   // EP26 key colour: rust (EP25 teal, EP24 plum, EP23 blue)
const KEY2 = '#c8743a';  // camel coat
let POSE = 'A';
const bump = (f: number, at: number, len = 12) => Math.max(0, 1 - Math.abs(f - at) / len);
const Num: React.FC<{v: string; size: number; color?: string; style?: React.CSSProperties}> = ({v, size, color = C.white, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>{v}</span>
);
const fmt = (n: number) => n.toLocaleString('en-US', {maximumFractionDigits: 0});

/** Camel coat on a hanger. (x, y) = top of the hanger hook. */
const Coat: React.FC<{x: number; y: number; s?: number; sway?: number; o?: number}> = ({x, y, s = 1, sway = 0, o = 1}) => (
  <svg width={300} height={420} viewBox="-150 0 300 420" style={{position: 'absolute', left: x - 150 * s, top: y, width: 300 * s, height: 420 * s, overflow: 'visible', opacity: o, transform: `rotate(${sway}deg)`, transformOrigin: '50% 0%'}}>
    <path d="M 0 30 Q 0 4 16 4 Q 30 4 28 18" stroke="#c9d1d9" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M 0 30 L -110 78 L 110 78 Z" stroke="#c9d1d9" strokeWidth={7} fill="none" strokeLinejoin="round" />
    <path d="M -100 74 Q -130 84 -138 130 L -146 330 L -104 336 L -96 170 L -92 400 L 92 400 L 96 170 L 104 336 L 146 330 L 138 130 Q 130 84 100 74 Q 60 64 0 70 Q -60 64 -100 74 Z" fill={KEY2} />
    <path d="M 0 70 L 92 400 L 0 400 Z" fill="#a85d2c" opacity={0.55} />
    <path d="M -40 70 L 0 190 L 40 70 L 22 70 L 0 140 L -22 70 Z" fill="#7e421d" />
    <path d="M -40 70 L -66 150 L -14 120 Z" fill="#e08b50" />
    <path d="M 40 70 L 66 150 L 14 120 Z" fill="#8f4c22" />
    {[220, 280, 340].map((cy) => <circle key={cy} cx={-14} cy={cy} r={9} fill="#5a2e14" />)}
    <rect x={-80} y={300} width={56} height={10} rx={5} fill="#7e421d" />
    <rect x={30} y={300} width={56} height={10} rx={5} fill="#7e421d" />
  </svg>
);

/** Store deal card: Arabic title band + big LTR discount + optional "+20%" sticker. */
const Deal: React.FC<{x: number; y: number; w?: number; title: string; main: string; extra?: string; extraS?: number; s?: number; glow?: number; tone?: 'gold' | 'white'; rot?: number; dim?: number; mainGlow?: number}> = ({x, y, w = 380, title, main, extra, extraS = 1, s = 1, glow = 0, tone = 'gold', rot = 0, dim = 0, mainGlow = 0}) => {
  const k = w / 380;
  const bg = tone === 'gold' ? C.gold : C.white;
  const edge = tone === 'gold' ? C.goldD : '#9aa6b2';
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 300 * k, scale: String(s), opacity: Math.min(1, s * 1.6) * (1 - 0.55 * dim), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', left: 12 * k, top: 16 * k, width: w, height: 300 * k, borderRadius: 34 * k, background: edge}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 34 * k, background: bg, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${80 * glow}px ${bg}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74 * k, background: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: 40 * k, color: bg}}>{title}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 96 * k, textAlign: 'center', scale: String(1 + 0.12 * mainGlow)}}>
          <Num v={main} size={150 * k} color={C.navy} style={{textShadow: mainGlow > 0.05 ? `0 0 ${30 * mainGlow}px ${C.red}` : undefined}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250 * k, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 1000, fontSize: 36 * k, color: C.navy, opacity: 0.75}}>خصم</div>
      </div>
      {extra && (
        <div style={{position: 'absolute', left: -54 * k, top: 222 * k, scale: String(extraS), opacity: Math.min(1, extraS * 1.6), rotate: '-10deg'}}>
          <span style={{display: 'inline-block', background: C.red, border: `6px solid ${C.white}`, borderRadius: 26 * k, padding: `0 ${20 * k}px`, boxShadow: '0 12px 28px rgba(0,0,0,0.5)'}}><Num v={extra} size={66 * k} color={C.white} /></span>
        </div>
      )}
    </div>
  );
};

/** One 100-unit money block (LTR "100"). */
const Block: React.FC<{x: number; y: number; w?: number; h?: number; color?: string; o?: number; ghost?: boolean; label?: boolean; glow?: number}> = ({x, y, w = 300, h = 60, color = '#3d9a6a', o = 1, ghost = false, label = true, glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, opacity: o, borderRadius: 12,
    background: ghost ? 'transparent' : `linear-gradient(180deg, ${color}, ${color}cc)`, border: ghost ? '4px dashed #9fb0c2' : '4px solid rgba(0,0,0,0.35)',
    boxShadow: ghost ? undefined : `0 8px 0 rgba(0,0,0,0.35), 0 0 ${40 * glow}px ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    {label && !ghost && <Num v="100" size={h * 0.62} color={C.white} style={{textShadow: '0 2px 6px rgba(0,0,0,0.6)'}} />}
  </div>
);

/** Price box: big LTR amount on a card, optional colour. */
const PriceBox: React.FC<{x: number; y: number; v: string; s?: number; color?: string; fg?: string; size?: number; rot?: number}> = ({x, y, v, s = 1, color = C.white, fg = C.navy, size = 96, rot = 0}) => (
  <div style={{position: 'absolute', left: x - 200, width: 400, top: y, textAlign: 'center', scale: String(s), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`}}>
    <span style={{display: 'inline-block', background: color, borderRadius: 26, padding: '6px 34px', border: '5px solid rgba(255,255,255,0.85)', boxShadow: `0 18px 40px rgba(0,0,0,0.5), 0 0 30px ${color}66`}}><Num v={v} size={size} color={fg} /></span>
  </div>
);

/** Thought bubble with an LTR sum built term by term. */
const Thought: React.FC<{x: number; y: number; s: number; terms: [string, number][]; w?: number}> = ({x, y, s, terms, w = 860}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: 190, scale: String(s), opacity: Math.min(1, s * 1.6)}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 95, background: C.white, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}} />
    <div style={{position: 'absolute', left: w * 0.42, top: 196, width: 46, height: 46, borderRadius: 23, background: C.white}} />
    <div style={{position: 'absolute', left: w * 0.38, top: 252, width: 26, height: 26, borderRadius: 13, background: C.white}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', gap: 14}}>
      {terms.map(([t, p], i) => <span key={i} style={{display: 'inline-block', scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.6)}}><Num v={t} size={84} color={i === terms.length - 1 ? C.red : C.navy} /></span>)}
    </div>
  </div>
);

const RX = 790, LX = 290; // right = store 1 (read first in RTL), left = store 2
const Sx: React.FC<{x: number; s: number; o?: number}> = ({x, s, o = 1}) => (
  <div style={{position: 'absolute', left: x - 60, top: 0, width: 120, height: 120, scale: String(s), opacity: Math.min(1, s * 1.6) * o}}>
    <div style={{position: 'absolute', left: 52, top: -10, width: 16, height: 140, background: C.red, rotate: '45deg', borderRadius: 8}} />
    <div style={{position: 'absolute', left: 52, top: -10, width: 16, height: 140, background: C.red, rotate: '-45deg', borderRadius: 8}} />
  </div>
);

/* ---------------------------------- scenes ---------------------------------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tOne = wf('hook', 'خصم');
  const tWhich = wf('hook', 'أيهما');
  const tCoat = wf('hook', 'لمعطف');
  const tSami = wf('hook', 'سامي');
  const pA = 1 + 0.12 * bump(f, 2, 8);
  const pB = 1 + 0.12 * bump(f, tOne + 3, 8);
  const look = f < tOne ? 1 : f < tWhich + 4 ? -1 : Math.sin(f / 7);
  const q = pop(f, tWhich - 3, 9);
  const arm = 0.62;
  const sway = Math.sin(f / 9) * 3 + 6 * bump(f, tCoat + 2, 10);
  if (POSE === 'A') {
    const sx = 470, sy = 650, ss = 1.3;
    const [hx, hy] = hand(sx, sy, ss, arm);
    return (
      <AbsoluteFill>
        <Bg f={f} floor={1320} spot={[540, 560]} tint={KEY} />
        <AbsoluteFill style={{background: C.white, opacity: bump(f, 0, 5) * 0.14}} />
        <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
          <Deal x={RX} y={262 + lerp(f, [0, 8], [30, 0])} title="المحل الأول" main="50%" extra="+20%" extraS={1 + 0.2 * bump(f, 8, 8)} s={pA} glow={0.5 * bump(f, 2, 12)} rot={-3} />
          <Deal x={LX} y={262 + lerp(f, [0, 8], [50, 0])} title="المحل الثاني" main="65%" s={pB} glow={0.5 * bump(f, tOne + 3, 12)} tone="white" rot={3} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', scale: String(q * (1 + 0.06 * Math.sin(f / 3))), opacity: Math.min(1, q * 1.6)}}><span style={{display: 'inline-block', width: 130, height: 130, borderRadius: 65, background: C.navy, border: `6px solid ${C.gold}`, lineHeight: '130px'}}><span style={{fontFamily: AR, fontWeight: 1000, fontSize: 104, color: C.gold}}>؟</span></span></div>
          <Sami f={f + 40} x={sx} y={sy} s={ss} look={look} surprise={0.5 * bump(f, tOne + 2, 12)} nod={0.08 * bump(f, tSami, 10)} arm={arm} />
          <Coat x={hx} y={hy - 30} s={1.0} sway={sway} />
          <Tag v="1,000" w={230} rot={-8} style={{left: hx + 40, top: hy + 120}} />
        </Cam>
      </AbsoluteFill>
    );
  }
  // pose B: Sami large on the left holding the coat, deals stacked on the right
  const sx = 300, sy = 560, ss = 1.4;
  const [hx, hy] = hand(sx, sy, ss, arm);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[620, 560]} tint={KEY} />
      <Cam d={d} from={1.07} to={1.0} y={[20, 0]}>
        <Sami f={f + 40} x={sx} y={sy} s={ss} look={1} surprise={0.5 * bump(f, tOne + 2, 12)} arm={arm} />
        <Coat x={hx} y={hy - 30} s={1.0} sway={sway} />
        <Deal x={800} y={280} w={380} title="المحل الأول" main="50%" extra="+20%" s={pA} rot={-3} />
        <Deal x={800} y={660} w={380} title="المحل الثاني" main="65%" s={pB} tone="white" rot={3} />
      </Cam>
    </AbsoluteFill>
  );
};

/** Steady comparison board: both deals stay on screen from frame 0 to the reveal. */
const Board: React.FC<{f: number; y?: number; w?: number; pA?: number; pB?: number; gA?: number; gB?: number; extraS?: number; dimA?: number; dimB?: number; mainA?: string; s?: number; glowA?: number; glowB?: number}> = ({f, y = 262, w = 360, pA = 0, pB = 0, gA = 0, gB = 0, extraS = 1, dimA = 0, dimB = 0, mainA = '50%', s = 1, glowA = 0, glowB = 0}) => (
  <>
    <Deal x={RX} y={y} w={w} title="المحل الأول" main={mainA} extra="+20%" extraS={extraS} s={s * (1 + 0.15 * pA)} rot={-3 * pA} mainGlow={gA} dim={dimA} glow={Math.max(glowA, 0.6 * pA)} />
    <Deal x={LX} y={y} w={w} title="المحل الثاني" main="65%" s={s * (1 + 0.15 * pB)} rot={3 * pB} mainGlow={gB} tone="white" dim={dimB} glow={Math.max(glowB, 0.6 * pB)} />
  </>
);

const Situation: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCoat = wf('situation', 'المعطف');
  const tK = wf('situation', 'بألف');
  const tFirst = wf('situation', 'الأول');
  const t50 = wf('situation', 'خمسون');
  const t20 = wf('situation', 'عشرون');
  const tExtra = wf('situation', 'إضافية');
  const tSecond = wf('situation', 'والثاني');
  const t65 = wf('situation', 'خمسة');
  const t60 = wf('situation', 'وستون');
  const tOnly = wf('situation', 'فقط');
  const tag = 1; // price stays on screen from the hook; punches on «بألف»
  const arm = 0.62;
  const sx = 470, sy = 690, ss = 1.12;
  const [hx, hy] = hand(sx, sy, ss, arm);
  const look = f < tFirst ? 0 : f < tSecond ? 1 : -1;
  const extraS = f < t20 - 3 ? 0.0001 + 1 : 1; // sticker visible since the hook
  const only = lerp(f, [tOnly - 2, tOnly + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 760]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <Board f={f} pA={bump(f, tFirst + 2, 10)} pB={bump(f, tSecond + 4, 10)} gA={bump(f, t50 + 4, 10)} gB={bump(f, t60 + 2, 12)} extraS={extraS * (1 + 0.45 * bump(f, t20 + 3, 9) + 0.25 * bump(f, tExtra + 3, 8))} dimB={f > tFirst - 4 && f < tSecond - 4 ? 0.5 : 0} dimA={f > tSecond ? 0.5 * lerp(f, [tSecond, tSecond + 6], [0, 1]) * (1 - lerp(f, [tOnly + 6, tOnly + 14], [0, 1])) : 0} />
        {/* red underline "فقط" under 65% */}
        <div style={{position: 'absolute', left: LX - 120, top: 600, width: 240 * only, height: 12, borderRadius: 6, background: C.red, opacity: only}} />
        <Sami f={f} x={sx} y={sy} s={ss} look={look} surprise={0.4 * bump(f, tK + 4, 10)} nod={0.06 * bump(f, tCoat + 2, 10)} arm={arm} />
        <Coat x={hx} y={hy - 28} s={0.95 * (1 + 0.08 * bump(f, tCoat + 2, 10))} sway={Math.sin(f / 9) * 3} />
        <Tag v="1,000" w={230 * (1 + 0.15 * bump(f, tK + 4, 8))} rot={-8} style={{left: hx + 10, top: hy + 110, scale: String(tag), opacity: Math.min(1, tag * 1.6)}} />
        <Source text="مثال افتراضي" f={f} at={2} y={1292} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAdd = wf('choice', 'جمع');
  const t50 = wf('choice', 'خمسون');
  const t20 = wf('choice', 'وعشرون');
  const t70 = wf('choice', 'سبعون');
  const tWhich = wf('choice', 'فأيهما');
  const tCheap = wf('choice', 'أرخص');
  const tReally = wf('choice', 'فعلا');
  const bub = pop(f, tAdd - 6, 10) * (1 - lerp(f, [tWhich - 6, tWhich + 2], [0, 1], inOut));
  const terms: [string, number][] = [['50%', pop(f, t50 - 2, 9)], ['+', pop(f, t20 - 4, 9)], ['20%', pop(f, t20, 9)], ['=', pop(f, t70 - 4, 9)], ['70%', pop(f, t70, 8)]];
  const to70 = lerp(f, [tWhich - 6, tWhich + 2], [0, 1], inOut);
  const q = (k: number) => pop(f, tCheap - 4 + k * 5, 8);
  const qPulse = 1 + 0.06 * Math.sin(f / 3);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.03} to={1.0}>
        <Board f={f} glowA={0.5 * to70} />
        {/* Sami's sum sticks onto store 1 as his belief */}
        <div style={{position: 'absolute', left: RX + 70, top: 470, scale: String(to70 * (1 + 0.15 * bump(f, tWhich + 4, 8))), opacity: Math.min(1, to70 * 1.6), rotate: '10deg'}}>
          <span style={{display: 'inline-block', background: C.white, border: `6px solid ${C.red}`, borderRadius: 999, padding: '0 22px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}><Num v="70%?" size={62} color={C.red} /></span>
        </div>
        <Thought x={540} y={640} s={bub} terms={terms} />
        {[RX, LX].map((cx, k) => (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: cx - 100, top: 690, width: 200, height: 200, borderRadius: 34, background: k === 0 ? C.gold : C.white, scale: String(q(k) * qPulse), opacity: Math.min(1, q(k) * 1.6), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${C.gold}99`}}>
              <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 140, color: C.navy}}>؟</span>
            </div>
            <Label text="تدفع" x={cx - 150} w={300} y={900} s={q(k)} size={50} color={C.gold} />
          </React.Fragment>
        ))}
        <Sami f={f} x={540} y={840} s={0.95} look={f < tWhich ? 0 : lerp(f, [tWhich, tReally], [1, -1]) * (f > tReally + 6 ? Math.sin(f / 8) : 1)} arm={0.35 * bump(f, t70 + 2, 14)} nod={0.08 * bump(f, t70 + 2, 10)} surprise={0.4 * lerp(f, [tWhich, tReally], [0, 1])} />
        <Source text="مثال افتراضي" f={f} at={-10} y={1292} left />
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tOne = wf('reveal', 'الخصم');
  const tThere = wf('reveal', 'هناك');
  const t300 = wf('reveal', 'بثلاثمئة');
  const t50 = wf('reveal', 'وخمسين');
  const tTwo = wf('reveal', 'الخصمان');
  const t400 = wf('reveal', 'أربعمئة');
  const tFull = wf('reveal', 'كاملة');
  const BOT = 1240, MAXH = 520;
  const vB = roll(f, t300 - 4, 1000, 350, Math.max(8, t50 + 8 - t300));
  const vA = roll(f, t400 - 4, 1000, 400, Math.max(8, tFull + 2 - t400));
  const hB = MAXH * vB / 1000 * fadeIn(f, tThere - 4, 6);
  const hA = MAXH * vA / 1000 * fadeIn(f, tTwo - 2, 6);
  const win = pop(f, tOne - 2, 9);
  const land = bump(f, tFull + 4, 8);
  const diff = pop(f, tFull + 10, 9);
  const shake = land * Math.sin(f * 2.6) * 8;
  const cross = pop(f, tTwo + 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 700]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.03}>
        <div style={{position: 'absolute', inset: 0, translate: `${shake}px 0px`}}>
          <div style={{position: 'absolute', left: LX - 200, top: 240, width: 400, height: 1030, borderRadius: 36, background: `rgba(46,158,91,${0.16 * win})`, border: `4px solid rgba(46,158,91,${0.7 * win})`}} />
          <Board f={f} y={250} w={300} glowB={0.6 * win} />
          <Check x={LX - 200} y={440} s={win} size={100} />
          <div style={{position: 'absolute', left: RX + 40, top: 440, rotate: '10deg', opacity: 1 - 0.3 * cross}}>
            <span style={{display: 'inline-block', background: C.white, border: `6px solid ${C.red}`, borderRadius: 999, padding: '0 22px'}}><Num v="70%?" size={54} color={C.red} /></span>
          </div>
          <div style={{position: 'absolute', left: RX + 90, top: 430}}><Sx x={60} s={cross} /></div>
          <Label text="تدفع" y={560} s={1} size={46} color={C.gold} />
          {[[RX, hA, vA, C.red, fadeIn(f, tTwo - 2, 4) * (1 + 0.15 * land)], [LX, hB, vB, C.green, fadeIn(f, tThere - 4, 4)]].map(([cx, h, v, col, vs], i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: (cx as number) - 115, top: BOT - MAXH, width: 230, height: MAXH, borderRadius: '22px 22px 0 0', border: '4px dashed #9fb0c2', opacity: 0.6 * (vs as number > 0 ? 1 : 0)}} />
              <div style={{position: 'absolute', left: (cx as number) - 115, top: BOT - (h as number), width: 230, height: h as number, borderRadius: '22px 22px 0 0', background: `linear-gradient(90deg, ${col}, ${col}bb)`, boxShadow: `0 0 30px ${col}55`, borderTop: '8px solid rgba(255,255,255,0.35)'}} />
              <div style={{position: 'absolute', left: (cx as number) - 200, width: 400, top: BOT - (h as number) - 92, textAlign: 'center', scale: String(vs), opacity: Math.min(1, (vs as number) * 1.6)}}><Num v={fmt(v as number)} size={78} color={C.white} style={{textShadow: '0 4px 12px rgba(0,0,0,0.8)'}} /></div>
            </React.Fragment>
          ))}
          <div style={{position: 'absolute', left: RX - 200, width: 400, top: 640, textAlign: 'center', scale: String(diff), opacity: Math.min(1, diff * 1.6)}}>
            <span style={{display: 'inline-block', background: C.red, border: `5px solid ${C.white}`, borderRadius: 999, padding: '0 28px', boxShadow: `0 0 30px ${C.red}88`}}><Num v="+50" size={64} color={C.white} /></span>
          </div>
          <Sami f={f} x={540} y={800} s={0.78} look={f < tTwo ? -1 : 1} surprise={f > tTwo ? 0.9 * fadeIn(f, tFull, 6) : 0.2} nod={0.1 * bump(f, tOne + 4, 10)} />
          <Source text="مثال افتراضي" f={f} at={-10} y={1292} left />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Mechanism: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSecret = wf('mechanism', 'السر');
  const t20 = wf('mechanism', 'العشرون');
  const tCalc = wf('mechanism', 'تحسب');
  const t500 = wf('mechanism', 'الخمسمئة');
  const tRest = wf('mechanism', 'الباقية');
  const tNo = wf('mechanism', 'لا');
  const t1000 = wf('mechanism', 'الألف');
  const t100 = wf('mechanism', 'مئة');
  const tTrue = wf('mechanism', 'الحقيقي');
  const t60 = wf('mechanism', 'ستون');
  // ten 100-blocks bottom-up = 1,000. The first 50% (top five) leaves one block at a time on «السر»;
  // the extra 20% is taken from the remaining 500 = ONE block (100), not two.
  const BX = 320, BW = 360, BOT = 1230, BH = 74, GAP = 10, CX = 790;
  const by = (i: number) => BOT - (i + 1) * (BH + GAP);
  const appear = (i: number) => pop(f, 1 + i * 0.8, 10);
  const off1 = (i: number) => (i >= 5 ? lerp(f, [tSecret + 4 + (9 - i) * 3, tSecret + 14 + (9 - i) * 3], [0, 1], inOut) : 0);
  const off2 = lerp(f, [t100 - 4, t100 + 8], [0, 1], inOut);
  const total = 1000 - 100 * [5, 6, 7, 8, 9].filter((i) => off1(i) > 0.5).length - (off2 > 0.5 ? 100 : 0);
  const step1 = 1 - lerp(f, [t20 - 4, t20 + 4], [0, 1]);
  const calc = pop(f, tCalc - 2, 9) * (1 - lerp(f, [tTrue - 8, tTrue - 2], [0, 1]));
  const ghostAll = pop(f, tNo - 2, 9) * (1 - lerp(f, [t100 - 8, t100], [0, 1]));
  const res = pop(f, tTrue - 4, 9);
  const ghostGone = fadeIn(f, tTrue - 4, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[440, 760]} tint={KEY} />
      <Badge text="السر" s={pop(f, tSecret - 4, 9)} x={640} y={262} size={70} rot={-3} />
      <Cam d={d} from={1.02} to={1.0}>
        {Array.from({length: 10}).map((_, i) => {
          const isExtra = i === 4;
          const o = isExtra ? off2 : off1(i);
          const red = i >= 5 ? lerp(f, [tSecret + (9 - i) * 3, tSecret + 4 + (9 - i) * 3], [0, 1]) : isExtra ? lerp(f, [tRest, tRest + 6], [0, 1]) : 0;
          return (
            <React.Fragment key={i}>
              {i >= 4 && <Block x={BX} y={by(i)} w={BW} h={BH} ghost o={ghostGone * 0.8} />}
              <div style={{position: 'absolute', inset: 0, translate: `${-o * 380}px ${-o * 160}px`, opacity: (1 - o) * Math.min(1, appear(i) * 1.6), rotate: `${-o * 16}deg`}}>
                <Block x={BX} y={by(i)} w={BW * (0.6 + 0.4 * appear(i))} h={BH} color={red > 0.5 ? C.red : '#3d9a6a'} glow={isExtra ? bump(f, t100, 10) : 0} />
              </div>
            </React.Fragment>
          );
        })}
        {/* running total (LTR) */}
        <div style={{position: 'absolute', left: CX - 220, width: 440, top: 440, textAlign: 'center', opacity: 1 - res, scale: String(1 + 0.1 * bump(f, t100 + 6, 8))}}><Num v={fmt(total)} size={96} color={C.white} /></div>
        <Chip x={CX} y={560} s={pop(f, tSecret + 4, 9) * step1} v="−50%" size={70} rot={6} />
        {/* the extra 20% applies to the remaining 500 */}
        <div style={{position: 'absolute', left: BX + BW / 2 + 16, top: by(4) - 4, width: 34, height: 5 * (BH + GAP) - 2, borderRadius: '0 22px 22px 0', border: `7px solid ${C.gold}`, borderLeft: 'none', opacity: calc}} />
        <div style={{position: 'absolute', left: CX - 230, width: 460, top: 860, textAlign: 'center', scale: String(calc), opacity: Math.min(1, calc * 1.6)}}>
          <span style={{display: 'inline-block', background: C.gold, borderRadius: 22, padding: '4px 22px', boxShadow: `0 0 ${40 * bump(f, t500 + 4, 10)}px ${C.gold}`}}><Num v="20% × 500" size={62} color={C.navy} /></span>
        </div>
        <div style={{position: 'absolute', left: CX - 230, width: 460, top: 960, textAlign: 'center', scale: String(pop(f, t100 - 2, 9) * (1 - lerp(f, [tTrue - 8, tTrue - 2], [0, 1]))), opacity: Math.min(1, pop(f, t100 - 2, 9) * 1.6)}}><Num v="= 100" size={78} color={C.gold} /></div>
        {/* not on the 1,000: 20% x 1,000 crossed out */}
        <div style={{position: 'absolute', left: BX - BW / 2 - 14, top: by(9) - 14, width: BW + 28, height: 10 * (BH + GAP) + 18, borderRadius: 20, border: `5px dashed ${C.white}`, opacity: 0.75 * ghostAll}} />
        <div style={{position: 'absolute', left: CX - 230, width: 460, top: 640, textAlign: 'center', scale: String(ghostAll), opacity: Math.min(1, ghostAll * 1.6)}}>
          <span style={{display: 'inline-block', position: 'relative', background: 'rgba(16,24,32,0.85)', border: `5px solid ${C.white}`, borderRadius: 22, padding: '4px 20px'}}>
            <Num v="20% × 1,000" size={52} color={C.white} />
            <span style={{position: 'absolute', left: -10, right: -10, top: '46%', height: 10, background: C.red, rotate: '-7deg', borderRadius: 5, scale: `${pop(f, t1000 + 2, 8)} 1`}} />
          </span>
        </div>
        {/* result: 6 of 10 gone = 60%, not 70% */}
        <div style={{position: 'absolute', left: CX - 230, width: 460, top: 430, textAlign: 'center', scale: String(res), opacity: Math.min(1, res * 1.6)}}>
          <span style={{display: 'inline-block', position: 'relative'}}>
            <Num v="70%" size={84} color="#9fb0c2" />
            <span style={{position: 'absolute', left: -8, right: -8, top: '48%', height: 10, background: C.red, rotate: '-8deg', borderRadius: 5}} />
          </span>
        </div>
        <div style={{position: 'absolute', left: CX - 230, width: 460, top: 560, textAlign: 'center', scale: String(pop(f, t60 - 2, 9) * (1 + 0.15 * bump(f, t60 + 4, 8))), opacity: Math.min(1, pop(f, t60 - 2, 9) * 1.6)}}>
          <span style={{display: 'inline-block', background: C.gold, borderRadius: 30, padding: '6px 30px', boxShadow: `0 0 ${50 * bump(f, t60 + 4, 12)}px ${C.gold}`}}><Num v="60%" size={140} color={C.navy} /></span>
        </div>
        <Sami f={f} x={880} y={1050} s={0.45} look={-1} surprise={0.8 * fadeIn(f, t100, 6)} nod={0.1 * bump(f, t60 + 4, 10)} />
        <Source text="1,000 × 0.5 × 0.8 = 400" f={f} at={tCalc} y={1292} left />
      </Cam>
    </AbsoluteFill>
  );
};

const Evidence: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tReal = wf('evidence', 'صحيحان');
  const tBut = wf('evidence', 'لكن');
  const tHalf = wf('evidence', 'نصف');
  const tPart = wf('evidence', 'المشاركين');
  const tStudy = wf('evidence', 'دراسة');
  const tAdded = wf('evidence', 'جمعوا');
  const tLike = wf('evidence', 'مثل');
  const tSami = wf('evidence', 'سامي');
  const part2 = lerp(f, [tBut - 6, tBut + 2], [0, 1], inOut);
  const grid = pop(f, tBut - 2, 10);
  const fillN = Math.round(lerp(f, [tHalf - 2, tHalf + 8], [0, 50], inOut) + lerp(f, [tPart, tPart + 10], [0, 9], inOut));
  const G = 10, CELL = 58, GX = 540 - (G * CELL) / 2, GY = 450;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1320} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.0} to={1.04}>
        {/* part 1: the two discounts are real */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - part2}}>
          <Deal x={540} y={330} w={440} title="المحل الأول" main="50%" extra="+20%" s={pop(f, 0, 10)} rot={-2} />
          <Check x={720} y={300} s={pop(f, tReal - 2, 9)} size={120} />
          <Label text="خصمان حقيقيان" y={720} s={pop(f, tReal, 9)} size={60} color={C.gold} />
        </div>
        {/* part 2: 100 participants, 59 added the percentages */}
        <div style={{position: 'absolute', inset: 0, opacity: part2}}>
          {Array.from({length: 100}).map((_, i) => {
            const r = Math.floor(i / G), c = i % G;
            const on = i < fillN;
            const p = pop(f, tBut - 2 + (r + c) * 0.5, 10) * grid;
            return (
              <svg key={i} width={46} height={52} viewBox="0 0 46 52" style={{position: 'absolute', left: GX + (G - 1 - c) * CELL + 6, top: GY + r * CELL, scale: String(Math.min(1, p) * (on && i === fillN - 1 ? 1.25 : 1)), opacity: Math.min(1, p * 1.6)}}>
                <circle cx={23} cy={14} r={11} fill={on ? C.red : '#5d6d7e'} />
                <path d="M 4 50 Q 4 28 23 28 Q 42 28 42 50 Z" fill={on ? C.red : '#5d6d7e'} />
              </svg>
            );
          })}
          {/* half marker after the 5th row */}
          <div style={{position: 'absolute', left: GX - 20, top: GY + 5 * CELL - 5, width: G * CELL + 40, height: 6, background: C.white, opacity: fadeIn(f, tHalf, 6) * 0.9}} />
          <Label text="النصف" x={GX - 210} w={190} y={GY + 5 * CELL - 40} s={pop(f, tHalf, 9)} size={44} color={C.white} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', scale: String(pop(f, tPart + 4, 9) * (1 + 0.12 * bump(f, tPart + 12, 8))), opacity: Math.min(1, pop(f, tPart + 4, 9) * 1.6)}}>
            <Num v="59%" size={120} color={C.red} style={{textShadow: `0 0 30px ${C.red}88`}} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 340, textAlign: 'center', scale: String(pop(f, tAdded - 2, 9)), opacity: Math.min(1, pop(f, tAdded - 2, 9) * 1.6)}}>
            <span style={{display: 'inline-block', background: C.white, borderRadius: 999, padding: '2px 26px', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}><Num v="50% + 20% = 70%" size={56} color={C.navy} /></span>
          </div>
          <Sami f={f} x={900} y={1000} s={0.5} look={-1} nod={0.12 * bump(f, tSami, 10)} arm={0.4 * bump(f, tLike + 2, 14)} />
          <Source text="Chen & Rao · Journal of Consumer Research · 2007 (Study 1)" f={f} at={tStudy - 6} y={1292} />
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCalc = wf('payoff', 'احسب');
  const tAfter = wf('payoff', 'بعد');
  const tEach = wf('payoff', 'كل');
  const tDisc = wf('payoff', 'خصم');
  const tApart = wf('payoff', 'حدة');
  const tCmp = wf('payoff', 'وقارن');
  const tFinal = wf('payoff', 'النهائي');
  const step = (at: number) => pop(f, at, 9);
  const cmp = lerp(f, [tCmp - 2, tCmp + 8], [0, 1], inOut);
  const win = pop(f, tFinal + 2, 9);
  const arm = 0.62 * win;
  const sx = 540, sy = 860, ss = 0.7;
  const [hx, hy] = hand(sx, sy, ss, arm);
  const coatX = lerp(win, [0, 1], [LX, hx]);
  const coatY = lerp(win, [0, 1], [880, hy - 20]);
  const ladder = (cx: number, rows: [string, string, number, string?][]) => rows.map(([v, kind, at, col], i) => (
    kind === 'p'
      ? <PriceBox key={i} x={cx} y={300 + i * 120} v={v} s={step(at)} size={72} color={col ?? C.white} fg={col ? C.white : C.navy} />
      : <div key={i} style={{position: 'absolute', left: cx - 120, width: 240, top: 300 + i * 120 + 18, textAlign: 'center', scale: String(step(at)), opacity: Math.min(1, step(at) * 1.6)}}><Num v={v} size={58} color={C.red} /></div>
  ));
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint={KEY} />
      <Cam d={d} from={1.02} to={1.0}>
        <Label text="المحل الأول" x={RX - 200} w={400} y={220} s={step(tCalc - 6)} size={40} color={C.gold} />
        <Label text="المحل الثاني" x={LX - 200} w={400} y={220} s={step(tCalc - 6)} size={40} color={C.white} />
        {ladder(RX, [['1,000', 'p', tCalc - 4], ['↓ −50%', 'a', tAfter - 2], ['500', 'p', tEach], ['↓ −20%', 'a', tDisc], ['400', 'p', tApart - 2, cmp > 0.5 ? C.red : undefined]])}
        {ladder(LX, [['1,000', 'p', tCalc - 4], ['↓ −65%', 'a', tApart], ['', 'x', 9999], ['', 'x', 9999], ['350', 'p', tApart + 4, cmp > 0.5 ? C.green : undefined]])}
        <div style={{position: 'absolute', left: LX - 130, top: 760, width: 260, height: 130, borderRadius: 30, border: `6px solid ${C.green}`, opacity: cmp, boxShadow: `0 0 ${40 * cmp}px ${C.green}`}} />
        <Check x={LX + 90} y={730} s={win} size={90} />
        <Sami f={f} x={sx} y={sy} s={ss} look={-1} arm={arm} nod={0.1 * bump(f, tFinal + 6, 10)} />
        <Coat x={coatX} y={coatY} s={0.6} sway={Math.sin(f / 8) * 3} o={fadeIn(f, tFinal - 4, 6)} />
        <Source text="مثال افتراضي · ليست نصيحة مالية فردية" f={f} at={tCalc} y={1292} />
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
        <Coat x={hx} y={hy - 24} s={0.85} sway={Math.sin(f / 9) * 3} />
        <Deal x={800} y={560} w={300} title="المحل الثاني" main="65%" s={1} tone="white" rot={5} glow={0.3} />
        <Check x={880} y={530} s={1} size={90} />
        <PriceBox x={800} y={900} v="350" s={pop(f, 6, 9)} size={70} color={C.green} fg={C.white} />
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

export const Ep26Video: React.FC<{pose?: string}> = ({pose = 'A'}) => {
  POSE = pose;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Fonts />
      <Scenes timing={timing} map={MAP} xfade={3} />
      <Sequence durationInFrames={Math.round((timing.scenes.find((x) => x.id === 'outro')!.start - 0.12) * FPS)}>
        <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
          emph={['خصمان', 'واحد', 'أرخص', 'بألف', 'خمسون', 'عشرون', 'إضافية', 'وستون', 'سبعون', 'فعلا', 'الواحد', 'وخمسين', 'أربعمئة', 'كاملة', 'السر', 'الخمسمئة', 'الألف', 'مئة', 'ستون', 'صحيحان', 'نصف', 'جمعوا', 'حدة', 'النهائي']} emphColor={C.gold}
          style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
      </Sequence>
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
