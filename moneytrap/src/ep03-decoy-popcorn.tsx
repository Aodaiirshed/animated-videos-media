import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt03_scenes.json';

// الفخ المالي — EP03 «الحجم الوسط» (decoy effect). Base helpers from the approved pilot (Money.tsx / EP02).
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0', card: '#b98a55', cardD: '#8a6239'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep03Frames = Math.ceil(timing.duration * FPS);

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
const Tag: React.FC<{v: string; w?: number; color?: string; ink?: string; rot?: number; style?: React.CSSProperties; edge?: string}> = ({v, w = 460, color = C.gold, ink = C.navy, rot = 0, style, edge = C.goldD}) => {
  const h = w * 0.52;
  const path = `M ${w * 0.2} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.2} ${h} L 0 ${h / 2} Z`;
  return (
    <div style={{position: 'absolute', width: w, height: h, transform: `rotate(${rot}deg)`, ...style}}>
      <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(12,14)" fill={edge} />
        <path d={path} transform="translate(6,7)" fill={edge} />
        <path d={path} fill={color} />
        <circle cx={w * 0.13} cy={h / 2} r={w * 0.035} fill={C.navy} />
      </svg>
      <div style={{position: 'absolute', left: w * 0.2, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: h * 0.62, color: ink, letterSpacing: -2}}>{v}</div>
    </div>
  );
};

/** Recurring character "سامي" (from the pilot). Optional held item drawn in the right hand. */
const Sami: React.FC<{f: number; x: number; y: number; s?: number; walk?: boolean; surprise?: number; nod?: number; hold?: React.ReactNode}> = ({f, x, y, s = 1, walk = false, surprise = 0, nod = 0, hold}) => {
  const step = walk ? Math.sin(f / 3.2) : 0;
  const bob = walk ? Math.abs(Math.sin(f / 3.2)) * -10 : Math.sin(f / 18) * 3;
  const blink = (f % 95) < 4 ? 0.15 : 1;
  const eye = 7 + surprise * 6;
  const headTilt = Math.sin(nod * Math.PI * 2) * 8;
  return (
    <div style={{position: 'absolute', left: x - 170 * s, top: y - 80 * s, width: 340 * s, height: 600 * s}}>
      <svg width={340 * s} height={600 * s} viewBox="-170 -80 340 600" style={{position: 'absolute', overflow: 'visible'}}>
        <ellipse cx={0} cy={505} rx={95} ry={16} fill="#000" opacity={0.35} />
        <g transform={`translate(0 ${bob})`}>
          <rect x={-42} y={330} width={34} height={150} rx={16} fill="#1c2a39" transform={`rotate(${step * 16} -25 330)`} />
          <rect x={8} y={330} width={34} height={150} rx={16} fill="#22344a" transform={`rotate(${-step * 16} 25 330)`} />
          <ellipse cx={-25 + step * 20} cy={482} rx={30} ry={13} fill={C.white} />
          <ellipse cx={25 - step * 20} cy={482} rx={30} ry={13} fill="#d9d9d9" />
          <path d="M -80 180 Q -85 120 -40 110 L 40 110 Q 85 120 80 180 L 72 345 Q 0 365 -72 345 Z" fill={C.navy3} />
          <path d="M -80 180 Q -85 120 -40 110 L 0 110 L 0 352 Q -40 352 -72 345 Z" fill="#2d4258" />
          <path d="M -48 112 Q 0 150 48 112 L 40 136 Q 0 166 -40 136 Z" fill={C.gold} />
          <rect x={-104} y={128} width={30} height={160} rx={15} fill="#2d4258" transform={`rotate(${8 - step * 12} -90 135)`} />
          <rect x={74} y={128} width={30} height={160} rx={15} fill={C.navy3} transform={`rotate(${-8 + step * 12 - (hold ? 22 : 0)} 90 135)`} />
          <g transform={`rotate(${headTilt} 0 70)`}>
            <rect x={-14} y={88} width={28} height={26} fill={C.skin} />
            <circle cx={0} cy={40} r={64} fill={C.skin} />
            <path d="M -64 34 Q -60 -30 0 -26 Q 62 -28 66 30 Q 40 6 0 8 Q -36 6 -64 34 Z" fill="#2a1d14" />
            <ellipse cx={-22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
            <ellipse cx={22} cy={48} rx={eye * 0.8} ry={eye * blink} fill={C.navy} />
            {surprise > 0.3 ? <ellipse cx={0} cy={80} rx={9} ry={12 * surprise} fill={C.navy} /> : <path d="M -14 78 Q 0 88 14 78" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />}
          </g>
        </g>
      </svg>
      {hold && <div style={{position: 'absolute', left: 175 * s, top: 250 * s}}>{hold}</div>}
    </div>
  );
};

const Head: React.FC<{text: React.ReactNode; f: number; at?: number; y?: number; size?: number; color?: string}> = ({text, f, at = 0, y = 250, size = 84, color = C.white}) => (
  <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: size, color, lineHeight: 1.25,
    opacity: at <= 0 ? 1 : fadeIn(f, at, 8), translate: `0px ${at <= 0 ? 0 : lerp(f, [at, at + 12], [30, 0])}px`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
    {text}
  </div>
);

const Badge: React.FC<{text: string; s: number; x?: number; y: number; bg?: string; fg?: string; size?: number; rot?: number; ltr?: boolean}> = ({text, s, x, y, bg = C.gold, fg = C.navy, size = 56, rot = -4, ltr}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: 'center', direction: ltr ? 'ltr' : 'rtl', scale: String(s), opacity: Math.min(1, s * 1.5)}}>
    <span style={{display: 'inline-block', unicodeBidi: 'isolate', fontFamily: AR, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: '4px 30px', borderRadius: 18, rotate: `${rot}deg`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

const Source: React.FC<{text: string; f: number; at?: number}> = ({text, f, at = 0}) => (
  <div style={{position: 'absolute', top: 1295, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 600, fontSize: 30, color: C.white, opacity: 0.6 * fadeIn(f, at, 12), direction: 'ltr'}}>{text}</div>
);

/* ---------------- EP03 props ---------------- */

/** 2.5D popcorn bucket: striped cup, rim ellipse, popcorn dome. Positioned by bottom-left corner (x, bottom). */
const Bucket: React.FC<{x: number; bottom: number; w: number; glow?: number; grey?: number; style?: React.CSSProperties; seed?: string}> = ({x, bottom, w, glow = 0, grey = 0, style, seed = 'b'}) => {
  const h = w * 1.3;
  const id = `clip-${seed}`;
  const kernels = Array.from({length: 16}).map((_, i) => ({cx: 30 + random(`${seed}x${i}`) * 140, cy: 30 + random(`${seed}y${i}`) * 45 - (Math.abs(100 - (30 + random(`${seed}x${i}`) * 140)) < 50 ? 18 : 0), r: 16 + random(`${seed}r${i}`) * 10}));
  return (
    <div style={{position: 'absolute', left: x, top: bottom - h, width: w, height: h, filter: `${glow > 0 ? `drop-shadow(0 0 ${36 * glow}px ${C.gold})` : ''} grayscale(${grey}) brightness(${1 - grey * 0.45})`, ...style}}>
      <svg width={w} height={h} viewBox="0 0 200 260" style={{overflow: 'visible'}}>
        <ellipse cx={100} cy={256} rx={78} ry={10} fill="#000" opacity={0.4} />
        {kernels.map((k, i) => <circle key={i} cx={k.cx} cy={k.cy + 22} r={k.r} fill={i % 3 ? '#fff3cf' : '#ffe08a'} stroke="#e9c46a" strokeWidth={2} />)}
        <defs><clipPath id={id}><path d="M 18 78 L 182 78 L 160 252 L 40 252 Z" /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <rect x={0} y={70} width={200} height={190} fill={C.white} />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${18 + i * 41} 78 L ${36 + i * 41} 78 L ${48 + i * 26} 252 L ${40 + i * 26} 252 Z`} fill={C.red} />)}
          <rect x={120} y={70} width={80} height={190} fill="#000" opacity={0.14} />
        </g>
        <ellipse cx={100} cy={78} rx={84} ry={10} fill={C.redD} />
        <rect x={52} y={140} width={96} height={40} rx={10} fill={C.navy} opacity={0.9} />
        <text x={100} y={169} textAnchor="middle" fontFamily={AR} fontWeight={900} fontSize={26} fill={C.gold}>فُشار</text>
      </svg>
    </div>
  );
};

/** Cardboard back of the decoy: a flat prop with an easel brace. */
const CardboardBack: React.FC<{w: number; bottom: number; x: number}> = ({w, bottom, x}) => {
  const h = w * 1.3;
  return (
    <div style={{position: 'absolute', left: x, top: bottom - h, width: w, height: h}}>
      <svg width={w} height={h} viewBox="0 0 200 260" style={{overflow: 'visible'}}>
        <path d="M 10 30 Q 40 0 100 8 Q 160 0 190 30 L 182 78 L 160 252 L 40 252 L 18 78 Z" fill={C.card} />
        <path d="M 40 252 L 100 60 L 160 252" stroke={C.cardD} strokeWidth={12} fill="none" />
        <line x1={60} y1={190} x2={140} y2={190} stroke={C.cardD} strokeWidth={10} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${30 + i * 50} ${110 + i * 30} l 30 6`} stroke="#6b4a2a" strokeWidth={3} opacity={0.6} />)}
      </svg>
    </div>
  );
};

/** Concession counter: top face + front face with gold trim. */
const Counter: React.FC<{top: number; left?: number; right?: number}> = ({top, left = 300, right = 20}) => (
  <>
    <div style={{position: 'absolute', left: left - 20, right: right - 20, top: top - 10, height: 40, background: '#3a5370', borderRadius: 10, transform: 'perspective(600px) rotateX(40deg)'}} />
    <div style={{position: 'absolute', left, right, top: top + 22, height: 260, background: `linear-gradient(${C.navy3}, #16222e)`, borderTop: `8px solid ${C.gold}`, borderRadius: '0 0 14px 14px', boxShadow: '0 40px 60px rgba(0,0,0,0.5)'}}>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', top: 60, height: 140, left: `${6 + i * 24}%`, width: '18%', borderRadius: 10, border: `3px solid ${C.gold}33`}} />)}
    </div>
  </>
);

/** Cinema marquee sign with chasing bulbs. */
const Marquee: React.FC<{f: number; y?: number}> = ({f, y = 250}) => (
  <div style={{position: 'absolute', left: 230, right: 230, top: y, height: 150, borderRadius: 24, background: '#2a1218', border: `6px solid ${C.gold}`, boxShadow: `0 0 40px ${C.red}55`}}>
    {Array.from({length: 18}).map((_, i) => {
      const per = 2 * (620 - 40 + 150 - 40);
      const p = (i / 18) * per;
      const bx = p < 580 ? 20 + p : p < 690 ? 600 : p < 1270 ? 600 - (p - 690) : 20;
      const by = p < 580 ? 8 : p < 690 ? 8 + (p - 580) : p < 1270 ? 126 : 126 - (p - 1270);
      const on = (Math.floor(f / 3) + i) % 3 === 0;
      return <div key={i} style={{position: 'absolute', left: bx, top: by, width: 14, height: 14, borderRadius: 7, background: on ? '#fff6c8' : C.goldD, boxShadow: on ? `0 0 14px ${C.gold}` : 'none'}} />;
    })}
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 78, color: C.gold, direction: 'rtl', textShadow: `0 0 20px ${C.gold}88`}}>سينما</div>
  </div>
);

/** Spotlight cone from above onto x. */
const Spot: React.FC<{x: number; o: number; color?: string; top?: number; bottom?: number}> = ({x, o, color = C.gold, top = 120, bottom = 1100}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none'}}>
    <defs><linearGradient id={`sp${Math.round(x)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.05} /><stop offset="100%" stopColor={color} stopOpacity={0.32} /></linearGradient></defs>
    <path d={`M ${x - 40} ${top} L ${x + 40} ${top} L ${x + 200} ${bottom} L ${x - 200} ${bottom} Z`} fill={`url(#sp${Math.round(x)})`} />
    <ellipse cx={x} cy={bottom} rx={200} ry={26} fill={color} opacity={0.25} />
  </svg>
);

const Stamp: React.FC<{text: string; s: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, s, x, y, rot = -12, size = 72, color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, scale: String(s > 0.01 ? 2 - s : 0), opacity: Math.min(1, s * 1.6), rotate: `${rot}deg`, transformOrigin: '50% 50%'}}>
    <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 22, padding: '0 30px', lineHeight: 1.35, background: 'rgba(16,24,32,0.78)', direction: 'rtl', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

// Layout at the counter (RTL: small on the right, large on the left next to Sami).
const CT = 1090; // counter top
const POS = {L: {x: 330, w: 270}, M: {x: 625, w: 215}, S: {x: 865, w: 170}};

/* ---------------- EP03 scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPut = wf('hook', 'وضع');
  const tNo = wf('hook', 'تشتريه');
  const lower = lerp(f, [tPut - 8, tPut + 6], [0, 1], inOut);
  const hangY = lerp(lower, [0, 1], [-260, 0]) + Math.sin(f / 5) * 10 * (1 - lower);
  const sway = Math.sin(f / 7) * 6 * (1 - lower);
  const x = pop(f, tNo - 2, 7);
  const shake = f > tNo && f < tNo + 8 ? Math.sin(f * 2.4) * 8 : 0;
  const land = f > tPut + 4 && f < tPut + 10 ? Math.sin(f * 3) * 5 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 900]} tint="#2a2030" />
      <Cam d={d} from={1.1} to={1.0} x={[shake, 0]} y={[40, 0]}>
        <Head text="الحجم الوسط… فخّ!" f={f} y={262} size={92} color={C.gold} />
        <Spot x={POS.M.x + POS.M.w / 2} o={0.9} color={C.red} top={430} bottom={CT} />
        <Counter top={CT} left={300} right={20} />
        <Bucket x={POS.L.x} bottom={CT + 8} w={POS.L.w} seed="L" />
        <Bucket x={POS.S.x} bottom={CT + 8} w={POS.S.w} seed="S" />
        <Tag v="7" w={170} style={{left: POS.L.x + 50, top: CT - 470}} rot={-6} color={C.white} edge="#9aa3ad" />
        <Tag v="3" w={140} style={{left: POS.S.x + 10, top: CT - 330}} rot={6} color={C.white} edge="#9aa3ad" />
        {/* the middle bucket hangs on a string and is lowered into place on «وُضِعَ» */}
        <div style={{position: 'absolute', left: 0, top: hangY + land, width: W, height: H, rotate: `${sway}deg`, transformOrigin: `${POS.M.x + POS.M.w / 2}px 300px`}}>
          <svg width={W} height={H} style={{position: 'absolute'}}><line x1={POS.M.x + POS.M.w / 2} y1={400 - hangY} x2={POS.M.x + POS.M.w / 2} y2={CT - POS.M.w * 1.3 + 30} stroke={C.white} strokeWidth={4} opacity={0.8 * (1 - lower)} /></svg>
          <Bucket x={POS.M.x} bottom={CT + 8} w={POS.M.w} seed="M" glow={0.6} />
          <Tag v="6.5" w={190} style={{left: POS.M.x + 10, top: CT - 410}} rot={-4} color={C.red} ink={C.white} edge={C.redD} />
        </div>
        <Stamp text="لا تشترِه" s={x} x={POS.M.x - 120} y={CT - 240} rot={-14} size={70} />
        <Particles n={18} color="#fff3cf" seed="corn" speed={2.2} size={[6, 12]} opacity={0.8} area={[300, 300, 760, 500]} dir={[0, 1]} />
      </Cam>
    </AbsoluteFill>
  );
};

const Cinema: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPop = wf('cinema', 'فشار');
  const tSmall = wf('cinema', 'صغير');
  const t3 = wf('cinema', 'بثلاثة');
  const tBig = wf('cinema', 'وكبير');
  const t7 = wf('cinema', 'بسبعة');
  const walk = lerp(f, [0, 30], [-160, 165], inOut);
  const burst = lerp(f, [tPop - 4, tPop + 8], [0, 1]);
  const sIn = pop(f, tSmall - 3, 10);
  const tag3 = pop(f, t3 - 2, 8);
  const lIn = pop(f, tBig - 3, 10);
  const tag7 = pop(f, t7 - 2, 8);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[600, 700]} tint="#2a1f2c" />
      <Cam d={d} from={1.0} to={1.06} origin="60% 60%">
        <Marquee f={f} y={262} />
        {/* popcorn machine (background layer) */}
        <div style={{position: 'absolute', left: 640, top: 470, width: 330, height: 420, borderRadius: 20, background: 'rgba(255,240,200,0.10)', border: `8px solid ${C.red}`, boxShadow: `0 0 ${30 + burst * 40}px ${C.gold}55`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 60, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 38, color: C.white, direction: 'rtl'}}>فُشار طازج</div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: 'radial-gradient(ellipse at 50% 100%, #fff3cf 0%, #ffe08a 60%, transparent 75%)'}} />
          {Array.from({length: 14}).map((_, i) => {
            const ph = (f * (0.6 + burst * 1.2) + i * 17) % 60;
            const yy = 380 - Math.sin((ph / 60) * Math.PI) * (120 + random(`k${i}`) * 160);
            return <div key={i} style={{position: 'absolute', left: 20 + random(`kx${i}`) * 270, top: yy, width: 22, height: 22, borderRadius: 11, background: '#fff3cf', boxShadow: '0 0 6px #ffe08a'}} />;
          })}
        </div>
        <Counter top={CT} left={300} right={20} />
        <div style={{opacity: Math.min(1, sIn * 1.5), translate: `${(1 - sIn) * 300}px 0px`}}>
          <Bucket x={POS.S.x} bottom={CT + 8} w={POS.S.w} seed="S" />
        </div>
        <Tag v="3" w={150} style={{left: POS.S.x + 10, top: CT - 340, scale: String(tag3), opacity: Math.min(1, tag3 * 1.5)}} rot={6} color={C.white} edge="#9aa3ad" />
        <div style={{opacity: Math.min(1, lIn * 1.5), translate: `0px ${(1 - lIn) * -400}px`}}>
          <Bucket x={POS.L.x} bottom={CT + 8} w={POS.L.w} seed="L" />
        </div>
        <Tag v="7" w={180} style={{left: POS.L.x + 50, top: CT - 480, scale: String(tag7), opacity: Math.min(1, tag7 * 1.5)}} rot={-6} color={C.white} edge="#9aa3ad" />
        <Sami f={f} x={walk} y={720} s={0.86} walk={f < 30} surprise={0} />
      </Cam>
    </AbsoluteFill>
  );
};

const Think: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEnough = wf('think', 'يكفيه');
  const tFull = wf('think', 'تماما');
  const tSaw = wf('think', 'رأى');
  const tMid = wf('think', 'الوسط');
  const t65 = wf('think', 'بستة');
  const bub = pop(f, tEnough - 6, 10) * (1 - lerp(f, [tSaw, tSaw + 8], [0, 1]));
  const ok = pop(f, tFull - 2, 8);
  const rise = lerp(f, [tMid - 8, tMid + 10], [0, 1], ease);
  const tag = pop(f, t65 - 3, 7);
  const spin = lerp(f, [t65 - 3, t65 + 10], [180, 0], ease);
  const turn = lerp(f, [tSaw - 4, tSaw + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[700, 760]} tint="#25283a" />
      <Cam d={d} from={1.04} to={1.0} x={[-20, 0]}>
        <Spot x={POS.M.x + POS.M.w / 2} o={rise} top={360} bottom={CT} />
        {/* middle bucket rises from behind the counter */}
        <div style={{position: 'absolute', left: 0, top: (1 - rise) * 330, width: W, height: H, opacity: Math.min(1, rise * 2)}}>
          <Bucket x={POS.M.x} bottom={CT + 8} w={POS.M.w} seed="M" glow={0.5 * rise} />
        </div>
        <Counter top={CT} left={300} right={20} />
        <Bucket x={POS.L.x} bottom={CT + 8} w={POS.L.w} seed="L" />
        <Bucket x={POS.S.x} bottom={CT + 8} w={POS.S.w} seed="S" glow={0.6 * ok * (1 - rise)} />
        <Tag v="7" w={170} style={{left: POS.L.x + 50, top: CT - 470}} rot={-6} color={C.white} edge="#9aa3ad" />
        <Tag v="3" w={140} style={{left: POS.S.x + 10, top: CT - 330}} rot={6} color={C.white} edge="#9aa3ad" />
        <div style={{position: 'absolute', left: POS.M.x + 5, top: CT - 520, scale: String(tag), opacity: Math.min(1, tag * 1.5), transform: `perspective(900px) rotateY(${spin}deg)`}}>
          <Tag v="6.5" w={200} style={{left: 0, top: 0}} color={C.gold} />
        </div>
        {/* thought bubble: the small one is enough */}
        <div style={{position: 'absolute', left: 120, top: 300, width: 400, height: 300, scale: String(bub), opacity: Math.min(1, bub * 1.4), transformOrigin: '20% 100%'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 150, background: C.white, boxShadow: '0 20px 50px rgba(0,0,0,0.4)'}} />
          <div style={{position: 'absolute', left: 40, top: 320, width: 40, height: 40, borderRadius: 20, background: C.white}} />
          <div style={{position: 'absolute', left: 20, top: 380, width: 22, height: 22, borderRadius: 11, background: C.white}} />
          <Bucket x={60} bottom={270} w={150} seed="S" />
          <div style={{position: 'absolute', left: 230, top: 80, width: 120, height: 120, borderRadius: 60, background: '#2e9e5b', color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(ok)}}>✓</div>
        </div>
        <Sami f={f} x={165} y={720} s={0.86} surprise={turn * 0.9} />
      </Cam>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tHalf = wf('choice', 'نصف');
  const tBig = wf('choice', 'الكبير');
  const tPick = wf('choice', 'فاختار');
  const tHappy = wf('choice', 'سعيدا');
  const tDeal = wf('choice', 'بالصفقة');
  const cmp = pop(f, 0, 12);
  const gap = pop(f, tHalf - 2, 8);
  const glowL = lerp(f, [tBig - 4, tBig + 6], [0, 1]);
  const grab = lerp(f, [tPick - 2, tPick + 14], [0, 1], inOut);
  const deal = pop(f, tHappy - 2, 9);
  const bill = pop(f, tDeal - 2, 10);
  const up = lerp(f, [tPick - 6, tPick + 6], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[540, 640]} tint="#22324a" />
      <Cam d={d} from={1.0} to={1.05} origin="40% 50%">
        {/* comparison: 6.5 vs 7 tags with the tiny gap measured */}
        <div style={{opacity: 1 - up * 0.0, translate: `0px ${up * -40}px`}}>
          <Tag v="7" w={250} style={{left: 140, top: 300, scale: String(cmp)}} rot={-3} />
          <Tag v="6.5" w={250} style={{left: 640, top: 300, scale: String(cmp)}} rot={3} color={C.white} edge="#9aa3ad" />
          <svg width={W} height={260} style={{position: 'absolute', top: 430, left: 0, opacity: gap}}>
            <path d="M 420 40 L 420 80 L 660 80 L 660 40" stroke={C.gold} strokeWidth={8} fill="none" strokeDasharray="400" strokeDashoffset={400 * (1 - gap)} />
          </svg>
          <Badge text="+0.5" s={gap} x={455} y={525} size={64} bg={C.red} fg={C.white} rot={0} ltr />
        </div>
        <Counter top={CT} left={300} right={20} />
        <Bucket x={POS.M.x} bottom={CT + 8} w={POS.M.w} seed="M" grey={grab * 0.6} />
        <Bucket x={POS.S.x} bottom={CT + 8} w={POS.S.w} seed="S" grey={grab * 0.6} />
        {/* the large bucket moves into Sami's hand */}
        <div style={{position: 'absolute', left: lerp(grab, [0, 1], [POS.L.x, 205]), top: lerp(grab, [0, 1], [0, -250]) + Math.sin(grab * Math.PI) * -80, width: 0, height: 0}}>
          <Bucket x={0} bottom={CT + 8} w={lerp(grab, [0, 1], [POS.L.w, 230])} seed="L" glow={glowL * (1 - deal * 0.3)} />
        </div>
        <Sami f={f} x={150} y={720} s={0.86} nod={lerp(f, [tHappy, tHappy + 20], [0, 1])} surprise={glowL > 0.5 && grab < 0.5 ? 0.4 : 0} />
        <Badge text="صفقة!" s={deal} x={40} y={462} size={66} rot={-8} />
        <Particles n={26} color={C.gold} seed="deal" speed={1.4} size={[4, 9]} opacity={0.7 * deal} area={[40, 600, 600, 500]} />
        {/* receipt: he paid for the large one */}
        <div style={{position: 'absolute', left: 640, top: lerp(bill, [0, 1], [1300, 700]), width: 330, height: 340, background: '#fbfbfb', borderRadius: 10, rotate: '5deg', opacity: Math.min(1, bill * 2), boxShadow: '0 20px 50px rgba(0,0,0,0.5)', clipPath: 'polygon(0 0,100% 0,100% 94%,90% 100%,80% 94%,70% 100%,60% 94%,50% 100%,40% 94%,30% 100%,20% 94%,10% 100%,0 94%)'}}>
          <div style={{margin: '26px 30px 0', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.navy, direction: 'rtl', textAlign: 'center'}}>الفاتورة</div>
          <div style={{margin: '12px 30px', height: 4, background: '#ccd'}} />
          <div style={{display: 'flex', justifyContent: 'space-between', margin: '10px 30px', fontFamily: AR, fontWeight: 800, fontSize: 40, color: C.navy}}>
            <span style={{direction: 'ltr', unicodeBidi: 'isolate', color: C.red, fontSize: 64, fontWeight: 1000}}>7</span>
            <span style={{direction: 'rtl'}}>فُشار كبير</span>
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tThis = wf('reveal', 'هذا');
  const tName = wf('reveal', 'الشرك');
  const tNot = wf('reveal', 'يوضع');
  const tMake = wf('reveal', 'ليجعل');
  const tDeal = wf('reveal', 'صفقة');
  const push = lerp(f, [tThis - 6, tThis + 14], [0, 1], inOut);
  const flip = lerp(f, [tName - 14, tName + 2], [0, 180], inOut);
  const name = pop(f, tName - 2, 9);
  const notSale = pop(f, tNot, 7);
  const swing = lerp(f, [tMake - 6, tMake + 10], [0, 1], inOut);
  const dealQ = pop(f, tDeal - 3, 9);
  const mx = POS.M.x + POS.M.w / 2;
  const lx = POS.L.x + POS.L.w / 2;
  const shake = f > tNot + 2 && f < tNot + 9 ? Math.sin(f * 2.6) * 7 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[mx, 800]} tint="#2c2233" />
      <Cam d={d} from={1.0} to={1.04} x={[shake, 0]}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${mx}px 900px`, scale: String(1 + push * 0.12 - swing * 0.12), translate: `${swing * 40}px 0px`}}>
          <Spot x={lerp(swing, [0, 1], [mx, lx])} o={0.95} color={swing > 0.5 ? C.gold : C.red} top={380} bottom={CT} />
          <Counter top={CT} left={300} right={20} />
          <Bucket x={POS.L.x} bottom={CT + 8} w={POS.L.w} seed="L" glow={swing * 1.1} style={{scale: String(1 + swing * 0.1), transformOrigin: '50% 100%'}} />
          <Bucket x={POS.S.x} bottom={CT + 8} w={POS.S.w} seed="S" grey={0.3} />
          {/* the decoy turns around: it is a cardboard prop */}
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `perspective(1200px) rotateY(${flip}deg)`, transformOrigin: `${mx}px 900px`, transformStyle: 'preserve-3d'}}>
            {flip < 90 ? <Bucket x={POS.M.x} bottom={CT + 8} w={POS.M.w} seed="M" /> : <div style={{transform: 'scaleX(-1)', transformOrigin: `${mx}px 0px`, position: 'absolute', inset: 0}}><CardboardBack x={POS.M.x} bottom={CT + 8} w={POS.M.w} /></div>}
          </div>
          <Stamp text="ليس للبيع" s={notSale * (1 - swing)} x={POS.M.x - 30} y={CT - 200} rot={-12} size={60} />
          <Badge text="«صفقة»" s={dealQ} x={POS.L.x - 10} y={CT - 520} size={66} rot={-5} />
        </div>
        <Badge text="الخيار الشَّرَك" s={name} y={300} size={92} bg={C.red} fg={C.white} rot={-2} />
        <Badge text="Decoy" s={name} y={455} size={40} bg={C.navy3} fg={C.gold} rot={0} ltr />
      </Cam>
    </AbsoluteFill>
  );
};

const Card: React.FC<{label: string; color: string; x: number; y: number; w?: number; dim?: number; children?: React.ReactNode}> = ({label, color, x, y, w = 170, dim = 0, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.2, borderRadius: 22, background: color, boxShadow: '0 14px 30px rgba(0,0,0,0.45), inset 0 -10px 0 rgba(0,0,0,0.2)', opacity: 1 - dim * 0.45, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: w * 0.5, color: C.navy}}>
    {label}
    {children}
  </div>
);

const Science: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tYears = wf('science', 'أربعين');
  const tShow = wf('science', 'أظهرت');
  const tAdd = wf('science', 'إضافة');
  const tWorse = wf('science', 'أسوأ');
  const tChange = wf('science', 'تغير');
  const yr = Math.round(lerp(f, [tYears - 12, tYears + 18], [1982, 2026], (x) => x));
  const chip = pop(f, 4, 10);
  const scale = pop(f, 8, 12);
  const drop = lerp(f, [tAdd - 2, tAdd + 12], [0, 1], (x) => x * x);
  const worse = pop(f, tWorse - 2, 8);
  const tilt = lerp(f, [tAdd + 10, tAdd + 24], [0, 1], ease) * -12 + Math.sin(f / 6) * 2 * (1 - drop);
  const pick = pop(f, tChange - 2, 8);
  const a = (tilt * Math.PI) / 180;
  const L = 330, cx = 540, cy = 760;
  const lX = cx - L * Math.cos(a), lY = cy - L * Math.sin(a);
  const rX = cx + L * Math.cos(a), rY = cy + L * Math.sin(a);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 760]} tint="#1c3247" />
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(245,245,245,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(245,245,245,0.05) 2px, transparent 2px)', backgroundSize: '60px 60px', backgroundPosition: `${f * 0.5}px 0px`}} />
      <Cam d={d} from={1.03} to={1.0}>
        <div style={{position: 'absolute', top: 262, left: 0, right: 0, textAlign: 'center', scale: String(chip), opacity: Math.min(1, chip * 1.5)}}>
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 56, color: C.white, direction: 'rtl'}}>تجارب الباحثين</div>
          <div style={{display: 'inline-block', marginTop: 8, fontFamily: AR, fontWeight: 1000, fontSize: 76, color: C.navy, background: C.gold, borderRadius: 18, padding: '0 30px', direction: 'ltr', unicodeBidi: 'isolate'}}>1982 → {yr}</div>
        </div>
        <div style={{opacity: Math.min(1, scale * 1.5), scale: String(0.7 + scale * 0.3), transformOrigin: '540px 900px', position: 'absolute', inset: 0}}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <path d={`M ${cx - 70} 1180 L ${cx + 70} 1180 L ${cx + 20} ${cy} L ${cx - 20} ${cy} Z`} fill={C.goldD} />
            <line x1={lX} y1={lY} x2={rX} y2={rY} stroke={C.gold} strokeWidth={20} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={22} fill={C.white} />
            <line x1={lX} y1={lY} x2={lX} y2={lY + 120} stroke={C.white} strokeWidth={4} opacity={0.7} />
            <line x1={rX} y1={rY} x2={rX} y2={rY + 120} stroke={C.white} strokeWidth={4} opacity={0.7} />
            <path d={`M ${lX - 150} ${lY + 120} L ${lX + 150} ${lY + 120} Q ${lX} ${lY + 180} ${lX - 150} ${lY + 120} Z`} fill="#3a5370" />
            <path d={`M ${rX - 150} ${rY + 120} L ${rX + 150} ${rY + 120} Q ${rX} ${rY + 180} ${rX - 150} ${rY + 120} Z`} fill="#3a5370" />
          </svg>
          {/* RTL: option أ on the right pan, option ب on the left pan */}
          <Card label="أ" color="#5aa9e6" x={rX - 80} y={rY + 120 - 204} w={160} />
          <div style={{position: 'absolute', left: 0, top: 0, scale: String(1)}}>
            <Card label="ب" color={C.gold} x={lX - 130} y={lY + 120 - 204} w={160} />
          </div>
          {/* the worse copy of ب drops in next to it */}
          <div style={{position: 'absolute', left: lX + 20, top: lerp(drop, [0, 1], [-300, lY + 120 - 150]), opacity: drop > 0 ? 1 : 0}}>
            <Card label="ب" color="#8d7a3e" x={0} y={0} w={110} dim={0.5}>
              <div style={{position: 'absolute', right: -24, bottom: -24, width: 62, height: 62, borderRadius: 31, background: C.red, color: C.white, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(worse)}}>↓</div>
            </Card>
          </div>
          <Badge text="خيار أسوأ" s={worse} x={lX + 40} y={lY + 200} size={46} bg={C.red} fg={C.white} rot={-4} />
          <div style={{position: 'absolute', left: lX - 110, top: lY - 120, width: 110, height: 110, borderRadius: 55, background: '#2e9e5b', color: C.white, fontFamily: AR, fontWeight: 1000, fontSize: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(pick), boxShadow: `0 0 ${40 * pick}px #2e9e5b`}}>✓</div>
        </div>
      </Cam>
      <Source text="Huber, Payne & Puto · Journal of Consumer Research (1982)" f={f} at={tShow} />
    </AbsoluteFill>
  );
};

const Cma: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tStore = wf('cma', 'المتاجر');
  const tBody = wf('cma', 'هيئة');
  const tHarm = wf('cma', 'ضارا');
  const phone = lerp(f, [0, 16], [1, 0], ease);
  const tap = lerp(f, [tStore, tStore + 20], [0, 1], inOut);
  const body = pop(f, tBody - 4, 10);
  const harm = pop(f, tHarm, 7);
  const shake = f > tHarm + 2 && f < tHarm + 9 ? Math.sin(f * 2.6) * 8 : 0;
  const plans = [{v: '7', c: C.gold, h: 1}, {v: '6.5', c: C.white, h: 0.85}, {v: '3', c: C.white, h: 0.55}];
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 800]} tint="#1f2c40" />
      <Cam d={d} from={1.0} to={1.05} x={[shake, 0]}>
        {/* regulator */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 255, display: 'flex', flexDirection: 'row-reverse', justifyContent: 'center', alignItems: 'center', gap: 26, scale: String(body), opacity: Math.min(1, body * 1.5), direction: 'rtl'}}>
          <svg width={150} height={140} viewBox="0 0 150 140">
            <path d="M 10 40 L 75 5 L 140 40 Z" fill={C.gold} />
            {[0, 1, 2, 3].map((i) => <rect key={i} x={22 + i * 30} y={48} width={16} height={68} fill={C.white} />)}
            <rect x={6} y={118} width={138} height={16} fill={C.gold} />
          </svg>
          <div style={{textAlign: 'right'}}>
            <div style={{fontFamily: AR, fontWeight: 900, fontSize: 50, color: C.white, lineHeight: 1.2}}>هيئة المنافسة البريطانية</div>
            <div style={{fontFamily: AR, fontWeight: 800, fontSize: 36, color: C.gold, direction: 'ltr', unicodeBidi: 'isolate', textAlign: 'right'}}>UK · CMA</div>
          </div>
        </div>
        {/* online store on a phone */}
        <div style={{position: 'absolute', left: 280, top: 470 + phone * 900, width: 520, height: 800, borderRadius: 60, background: '#0b1118', border: `12px solid #3a5370`, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
          <div style={{height: 90, background: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 40, color: C.white, direction: 'rtl'}}>اختر الباقة</div>
          <div style={{position: 'absolute', left: 30, right: 30, top: 140, bottom: 40, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
            {plans.map((p, i) => (
              <div key={i} style={{width: 135, height: `${p.h * 100}%`, borderRadius: 22, background: i === 0 ? `linear-gradient(${C.gold}, ${C.goldD})` : '#2d4258', border: i === 0 ? `4px solid ${C.white}` : 'none', position: 'relative', boxShadow: i === 0 ? `0 0 ${30 * tap}px ${C.gold}` : 'none', filter: i === 1 ? `grayscale(${harm})` : undefined}}>
                <div style={{position: 'absolute', top: 24, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 56, color: i === 0 ? C.navy : C.white, direction: 'ltr', unicodeBidi: 'isolate'}}>{p.v}</div>
                {[0, 1, 2].slice(0, 3 - i).map((k) => <div key={k} style={{margin: `${k === 0 ? 120 : 16}px 22px 0`, height: 12, borderRadius: 6, background: i === 0 ? C.navy : '#5d7690', opacity: 0.6}} />)}
              </div>
            ))}
          </div>
          {/* finger tap on the top tier */}
          <div style={{position: 'absolute', left: lerp(tap, [0, 1], [400, 90]), top: lerp(tap, [0, 1], [760, 420]), width: 70, height: 70, borderRadius: 35, background: 'rgba(245,245,245,0.85)', opacity: tap > 0 && tap < 1 ? 1 : tap >= 1 ? 0.7 : 0, boxShadow: '0 0 0 14px rgba(245,245,245,0.25)'}} />
        </div>
        <Stamp text="ضارّ غالباً" s={harm} x={330} y={830} rot={-10} size={74} />
      </Cam>
      <Source text="CMA · Online Choice Architecture (2022)" f={f} at={tBody} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tThree = wf('payoff', 'ثلاثة');
  const tIgnore = wf('payoff', 'تجاهل');
  const tAsk = wf('payoff', 'واسأل');
  const tNeed = wf('payoff', 'أحتاج');
  const b = [pop(f, tThree - 6, 10), pop(f, tThree - 2, 10), pop(f, tThree + 2, 10)];
  const ign = lerp(f, [tIgnore + 4, tIgnore + 24], [0, 1], inOut);
  const q = pop(f, tAsk - 2, 10);
  const take = lerp(f, [tNeed - 2, tNeed + 16], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[540, 760]} tint="#23331f" />
      <Cam d={d} from={1.02} to={1.0}>
        <div style={{position: 'absolute', left: 100, right: 100, top: 290, height: 160, borderRadius: 34, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', scale: String(q), opacity: Math.min(1, q * 1.5), boxShadow: `0 0 ${60 * q}px ${C.gold}88`}}>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 70, color: C.navy}}>ماذا أحتاج فعلاً؟</span>
        </div>
        <div style={{scale: String(b[1]), transformOrigin: `${POS.M.x + 100}px ${CT}px`, position: 'absolute', inset: 0, translate: `0px ${ign * 260}px`, opacity: 1 - ign * 0.9}}><Bucket x={POS.M.x} bottom={CT + 8} w={POS.M.w} seed="M" grey={ign} /></div>
        <Counter top={CT} left={300} right={20} />
        <div style={{scale: String(b[0]), transformOrigin: `${POS.L.x + 130}px ${CT}px`, position: 'absolute', inset: 0}}><Bucket x={POS.L.x} bottom={CT + 8} w={POS.L.w} seed="L" grey={take * 0.4} /></div>
        <Stamp text="تجاهَل" s={pop(f, tIgnore - 2, 8) * (1 - ign * 0.85)} x={POS.M.x + 10} y={CT - 330} rot={-10} size={60} color="#9aa3ad" />
        {/* the small bucket flies to Sami */}
        <div style={{position: 'absolute', left: lerp(take, [0, 1], [POS.S.x, 200]), top: lerp(take, [0, 1], [0, -230]) + Math.sin(take * Math.PI) * -160, scale: String(b[2]), width: 0, height: 0}}>
          <Bucket x={0} bottom={CT + 8} w={POS.S.w} seed="S" glow={pop(f, tNeed - 2, 9)} />
        </div>
        <Sami f={f} x={150} y={720} s={0.86} nod={lerp(f, [tNeed + 6, tNeed + 26], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const SLOGAN = ['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'];

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tEnd = wf('outro', 'الثمن');
  const fall = lerp(f, [tEnd - 10, tEnd + 6], [0, 1], (x) => x * x);
  const logo = pop(f, 4, 12);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1180} spot={[400, 760]} tint="#2a2416" />
      <Cam d={d} from={1.0} to={1.06} origin="30% 60%">
        <Counter top={CT} left={300} right={20} />
        <Bucket x={POS.L.x} bottom={CT + 8} w={POS.L.w} seed="L" grey={0.4} />
        {/* the cardboard decoy falls flat on the last word */}
        <div style={{position: 'absolute', inset: 0, transform: `perspective(1000px) rotateX(${fall * -80}deg)`, transformOrigin: `${POS.M.x + 100}px ${CT}px`, opacity: 1 - fall * 0.6}}>
          <CardboardBack x={POS.M.x} bottom={CT + 8} w={POS.M.w} />
        </div>
        <Sami f={f} x={150} y={720} s={0.86} nod={lerp(f, [6, 30], [0, 1])} hold={<Bucket x={-60} bottom={180} w={130} seed="S" glow={0.4} />} />
        <Tag v="3" w={150} style={{left: 250, top: 560}} rot={8} color={C.gold} />
      </Cam>
      {/* brand overlay on the story frame (not a separate card) */}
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

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, cinema: Cinema, think: Think, choice: Choice, reveal: Reveal, science: Science, cma: Cma, payoff: Payoff, outro: Outro};

export const Ep03Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['الوسط', 'فخ', 'تشتريه', 'بثلاثة', 'بسبعة', 'ونصف', 'نصف', 'الكبير', 'بالصفقة', 'الشرك', 'صفقة', 'أسوأ', 'ضارا', 'تجاهل', 'أحتاج']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
