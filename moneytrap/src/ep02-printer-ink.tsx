import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt02_scenes.json';

// الفخ المالي — brand palette
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const ep02Frames = Math.ceil(timing.duration * FPS);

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
const Tag: React.FC<{v: string; w?: number; color?: string; ink?: string; rotY?: number; rot?: number; style?: React.CSSProperties; font?: number; edge?: string; children?: React.ReactNode}> = ({v, w = 460, color = C.gold, ink = C.navy, rotY = 0, rot = 0, style, font, edge = C.goldD, children}) => {
  const h = w * 0.52;
  const path = `M ${w * 0.2} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.2} ${h} L 0 ${h / 2} Z`;
  return (
    <div style={{position: 'absolute', width: w, height: h, transformStyle: 'preserve-3d', transform: `perspective(1400px) rotateY(${rotY}deg) rotate(${rot}deg)`, ...style}}>
      <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={path} transform="translate(14,16)" fill={edge} />
        <path d={path} transform="translate(7,8)" fill={edge} />
        <path d={path} fill={color} />
        <path d={path} fill="url(#tagShine)" opacity={0.35} />
        <circle cx={w * 0.13} cy={h / 2} r={w * 0.035} fill={C.navy} />
        <path d={`M ${w * 0.13} ${h / 2} C ${-w * 0.1} ${h * 0.2}, ${-w * 0.2} ${-h * 0.3}, ${-w * 0.05} ${-h * 0.6}`} stroke={C.white} strokeWidth={5} fill="none" opacity={0.8} />
        <defs>
          <linearGradient id="tagShine" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff" /><stop offset="45%" stopColor="#fff" stopOpacity={0} /></linearGradient>
        </defs>
      </svg>
      <div style={{position: 'absolute', left: w * 0.2, right: 0, top: 0, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'ltr', fontFamily: AR, fontWeight: 900, fontSize: font ?? h * 0.62, color: ink, letterSpacing: -2}}>{v}</div>
      {children}
    </div>
  );
};

/** Recurring character "سامي": stylized shopper, no realistic face. */
const Sami: React.FC<{f: number; x: number; y: number; s?: number; walk?: boolean; flip?: boolean; surprise?: number; bag?: boolean; nod?: number}> = ({f, x, y, s = 1, walk = false, flip = false, surprise = 0, bag = true, nod = 0}) => {
  const step = walk ? Math.sin(f / 3.2) : 0;
  const bob = walk ? Math.abs(Math.sin(f / 3.2)) * -10 : Math.sin(f / 18) * 3;
  const blink = (f % 95) < 4 ? 0.15 : 1;
  const eye = 7 + surprise * 6;
  const headTilt = Math.sin(nod * Math.PI * 2) * 8;
  return (
    <svg width={340} height={600} viewBox="-170 -80 340 600" style={{position: 'absolute', left: x - 170 * s, top: y - 80 * s, width: 340 * s, height: 600 * s, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <ellipse cx={0} cy={505} rx={95} ry={16} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${bob})`}>
        {/* legs */}
        <rect x={-42} y={330} width={34} height={150} rx={16} fill="#1c2a39" transform={`rotate(${step * 16} -25 330)`} />
        <rect x={8} y={330} width={34} height={150} rx={16} fill="#22344a" transform={`rotate(${-step * 16} 25 330)`} />
        <ellipse cx={-25 + step * 20} cy={482} rx={30} ry={13} fill={C.white} />
        <ellipse cx={25 - step * 20} cy={482} rx={30} ry={13} fill="#d9d9d9" />
        {/* body */}
        <path d="M -80 180 Q -85 120 -40 110 L 40 110 Q 85 120 80 180 L 72 345 Q 0 365 -72 345 Z" fill={C.navy3} />
        <path d="M -80 180 Q -85 120 -40 110 L 0 110 L 0 352 Q -40 352 -72 345 Z" fill="#2d4258" />
        <path d="M -48 112 Q 0 150 48 112 L 40 136 Q 0 166 -40 136 Z" fill={C.gold} />
        {/* arms */}
        <rect x={-104} y={128} width={30} height={160} rx={15} fill="#2d4258" transform={`rotate(${8 - step * 12} -90 135)`} />
        <g transform={`rotate(${-8 + step * 12} 90 135)`}>
          <rect x={74} y={128} width={30} height={160} rx={15} fill={C.navy3} />
          {bag && (
            <g transform="translate(89 290)">
              <path d="M -16 0 Q 0 -34 16 0" stroke={C.white} strokeWidth={5} fill="none" />
              <rect x={-38} y={0} width={76} height={86} rx={8} fill={C.red} />
              <text x={0} y={58} textAnchor="middle" fontFamily={AR} fontWeight={900} fontSize={40} fill={C.white}>%</text>
            </g>
          )}
        </g>
        {/* head */}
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
  );
};

const Head: React.FC<{text: React.ReactNode; f: number; at?: number; y?: number; size?: number; color?: string; sub?: string}> = ({text, f, at = 0, y = 250, size = 84, color = C.white, sub}) => (
  <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', direction: 'rtl', fontFamily: AR, fontWeight: 900, fontSize: size, color, lineHeight: 1.25,
    opacity: at <= 0 ? 1 : fadeIn(f, at, 8), translate: `0px ${at <= 0 ? 0 : lerp(f, [at, at + 12], [30, 0])}px`, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
    {text}
    {sub && <div style={{fontSize: size * 0.42, fontWeight: 600, color: C.gold, opacity: 0.9, marginTop: 4}}>{sub}</div>}
  </div>
);

const Ltr: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>;

const Strike: React.FC<{f: number; at: number; w: number; x: number; y: number; rot?: number}> = ({f, at, w, x, y, rot = -14}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w * lerp(f, [at, at + 7], [0, 1]), height: 18, borderRadius: 9, background: C.red, rotate: `${rot}deg`, transformOrigin: '0 50%', boxShadow: `0 0 26px ${C.red}`}} />
);

const Source: React.FC<{text: string; f: number; at?: number}> = ({text, f, at = 0}) => (
  <div style={{position: 'absolute', top: 1290, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 600, fontSize: 30, color: C.white, opacity: 0.55 * fadeIn(f, at, 12), direction: 'ltr'}}>{text}</div>
);

/* ---------------- EP02 props ---------------- */

/** 2.5D home printer: top face + front + side shade, paper in back tray, output sheet slides out (paper 0..1). */
const Printer: React.FC<{x: number; y: number; s?: number; paper?: number; led?: string; screen?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, s = 1, paper = 0, led = C.gold, screen, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 420 * s, height: 330 * s, ...style}}>
    <svg width={420 * s} height={330 * s} viewBox="0 0 420 330" style={{overflow: 'visible', position: 'absolute'}}>
      <ellipse cx={210} cy={318} rx={200} ry={18} fill="#000" opacity={0.4} />
      {/* back paper */}
      <path d="M 120 20 L 300 20 L 312 110 L 108 110 Z" fill="#fbfbfb" />
      <path d="M 140 42 L 280 42 M 140 60 L 260 60" stroke="#ccd" strokeWidth={4} />
      {/* top face */}
      <path d="M 40 100 L 380 100 L 410 150 L 10 150 Z" fill="#eef1f4" />
      {/* front */}
      <rect x={10} y={150} width={400} height={150} rx={18} fill="#cfd6de" />
      <rect x={10} y={150} width={400} height={22} fill="#e2e7ec" />
      <rect x={60} y={205} width={300} height={16} rx={8} fill={C.navy} />
      <rect x={300} y={250} width={80} height={30} rx={8} fill={C.navy2} />
      <circle cx={318} cy={265} r={7} fill={led} />
      <path d="M 410 160 L 410 290 Q 410 300 400 300 L 395 300 L 395 160 Z" fill="#000" opacity={0.12} />
    </svg>
    {/* output sheet */}
    <div style={{position: 'absolute', left: 80 * s, top: 212 * s, width: 260 * s, height: 190 * s * paper, background: '#fbfbfb', borderRadius: '0 0 8px 8px', boxShadow: '0 14px 30px rgba(0,0,0,0.35)', overflow: 'hidden'}}>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{margin: `${18 * s}px ${22 * s}px 0`, height: 8 * s, width: `${80 - i * 12}%`, background: '#c7cdd4', borderRadius: 4}} />)}
    </div>
    {screen}
  </div>
);

/** Ink cartridge with visible ink window (level 0..1). */
const Cart: React.FC<{x: number; y: number; s?: number; level?: number; ink?: string; body?: string; style?: React.CSSProperties}> = ({x, y, s = 1, level = 1, ink = C.red, body = C.navy3, style}) => (
  <svg width={150 * s} height={210 * s} viewBox="0 0 150 210" style={{position: 'absolute', left: x, top: y, overflow: 'visible', ...style}}>
    <path d="M 20 10 L 140 10 L 150 24 L 30 24 Z" fill="#3a5370" />
    <path d="M 140 10 L 150 24 L 150 196 L 140 186 Z" fill="#16222e" />
    <rect x={0} y={24} width={140} height={172} rx={12} fill={body} transform="translate(0 -14)" />
    <rect x={22} y={34} width={96} height={110} rx={10} fill="#0b1118" />
    <rect x={22} y={34 + 110 * (1 - level)} width={96} height={110 * level} rx={10} fill={ink} />
    <rect x={30} y={40} width={14} height={96} rx={7} fill="#fff" opacity={0.18} />
    <rect x={14} y={156} width={112} height={18} rx={6} fill={C.gold} />
  </svg>
);

const Coins: React.FC<{x: number; y: number; n: number; w?: number}> = ({x, y, n, w = 150}) => (
  <svg width={w + 20} height={n * 22 + 60} style={{position: 'absolute', left: x, top: y - n * 22 - 40, overflow: 'visible'}}>
    {Array.from({length: Math.max(0, Math.floor(n))}).map((_, i) => (
      <g key={i} transform={`translate(${10 + (i % 2) * 3} ${n * 22 + 20 - i * 22})`}>
        <ellipse cx={w / 2} cy={14} rx={w / 2} ry={16} fill={C.goldD} />
        <rect x={0} y={0} width={w} height={14} fill={C.goldD} />
        <ellipse cx={w / 2} cy={0} rx={w / 2} ry={16} fill={C.gold} />
        <ellipse cx={w / 2} cy={0} rx={w / 3} ry={9} fill="none" stroke={C.goldD} strokeWidth={3} />
      </g>
    ))}
  </svg>
);

const Badge: React.FC<{text: string; s: number; x?: number; y: number; bg?: string; fg?: string; size?: number; rot?: number; style?: React.CSSProperties}> = ({text, s, x, y, bg = C.gold, fg = C.navy, size = 56, rot = -4, style}) => (
  <div style={{position: 'absolute', top: y, left: x ?? 0, right: x === undefined ? 0 : undefined, textAlign: 'center', direction: 'rtl', scale: String(s), opacity: Math.min(1, s * 1.5), ...style}}>
    <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 900, fontSize: size, color: fg, background: bg, padding: '4px 30px', borderRadius: 18, rotate: `${rot}deg`, boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>{text}</span>
  </div>
);

/* ---------------- EP02 scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tMore = wf('hook', 'أغلى');
  const tSelf = wf('hook', 'نفسها');
  const slam = spring({frame: f - tMore + 2, fps: FPS, config: {damping: 8, stiffness: 120}});
  const tilt = 6 + Math.sin(f / 3.5) * 7 * Math.exp(-f / 22) + slam * 12; // deg, right side (ink) goes down
  const a = (tilt * Math.PI) / 180;
  const L = 320;
  const lx = 540 - L * Math.cos(a), ly = 960 - L * Math.sin(a);
  const rx = 540 + L * Math.cos(a), ry = 960 + L * Math.sin(a);
  const tag = pop(f, tMore - 2, 9);
  const bang = pop(f, tSelf - 2, 7);
  const shake = f > tMore && f < tMore + 8 ? Math.sin(f * 2.4) * 7 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 820]} tint="#22334a" />
      <Cam d={d} from={1.08} to={1.0} x={[shake, 0]} y={[60, 0]}>
        <Head text="الحبر أغلى من الطابعة؟!" f={f} y={265} size={84} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M 470 1180 L 610 1180 L 560 960 L 520 960 Z" fill={C.goldD} />
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={C.gold} strokeWidth={22} strokeLinecap="round" />
          <circle cx={540} cy={960} r={22} fill={C.white} />
        </svg>
        {/* printer up on the left, light */}
        <Printer x={lx - 135} y={ly - 270} s={0.82} />
        <div style={{position: 'absolute', left: lx - 110, top: ly - 430, rotate: '8deg'}}><Tag v="$" w={200} color={C.white} edge="#9aa3ad" /></div>
        {/* cartridge down on the right, heavy */}
        <Cart x={rx - 120} y={ry - 300} s={1.45} level={0.85} />
        <div style={{position: 'absolute', left: rx - 300, top: ry - 480, scale: String(0.5 + tag * 0.5), rotate: `${-10 + (1 - tag) * 30}deg`}}><Tag v="$$$" w={300} /></div>
        <div style={{position: 'absolute', left: 470, top: 600, fontFamily: AR, fontWeight: 1000, fontSize: 200, color: C.red, scale: String(bang), textShadow: `0 0 50px ${C.red}99`}}>!</div>
      </Cam>
    </AbsoluteFill>
  );
};

const Shop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBuy = wf('shop', 'اشترى');
  const tCheap = wf('shop', 'رخيصة');
  const tDeal = wf('shop', 'صفقة');
  const walk = lerp(f, [0, 26], [60, 240], inOut);
  const grab = lerp(f, [tBuy, tBuy + 16], [0, 1], inOut);
  const cheap = pop(f, tCheap - 3, 8);
  const deal = pop(f, tDeal - 2, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[640, 640]} tint="#203247" />
      <Cam d={d} from={1} to={1.08} origin="65% 55%">
        <Head text="متجر الإلكترونيات" f={f} y={255} size={54} color={C.gold} />
        {/* shelf of boxed printers (background layer) */}
        {[0, 1].map((r) => (
          <div key={r} style={{position: 'absolute', left: 40, right: 40, top: 520 + r * 230, height: 20, background: `linear-gradient(${C.gold}, ${C.goldD})`, borderRadius: 6, opacity: 0.7}}>
            {[0, 1, 2, 3, 4].map((k) => (
              <div key={k} style={{position: 'absolute', left: 20 + k * 200, top: -150, width: 170, height: 150, borderRadius: 10, background: k % 2 ? '#3f5a78' : C.navy3, boxShadow: 'inset 0 -16px 0 rgba(0,0,0,0.2)'}}>
                <div style={{position: 'absolute', left: 30, right: 30, top: 40, height: 50, borderRadius: 8, background: '#cfd6de', opacity: 0.5}} />
              </div>
            ))}
          </div>
        ))}
        {/* hero printer on a pedestal, moves into Sami's hands */}
        <div style={{position: 'absolute', left: 600, top: 940, width: 360, height: 200, background: C.navy3, borderRadius: 14, opacity: 1 - grab, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', left: lerp(grab, [0, 1], [610, 330]), top: lerp(grab, [0, 1], [700, 900]), scale: String(1 - grab * 0.25)}}>
          <Printer x={0} y={0} s={0.82} />
          <div style={{position: 'absolute', left: 220, top: -150, rotate: '10deg', scale: String(0.7 + cheap * 0.3)}}><Tag v="$" w={200} color={C.white} edge="#9aa3ad" /></div>
        </div>
        <Badge text="رخيصة!" s={cheap} x={640} y={560} bg={C.red} fg={C.white} rot={8} size={60} />
        <Sami f={f} x={walk} y={760} s={0.95} walk={f < 26} bag={false} surprise={deal > 0.5 ? 0 : 0} nod={lerp(f, [tDeal, tDeal + 18], [0, 1])} />
        <Badge text="صفقة رابحة ✓" s={deal} x={540} y={1110} size={60} />
        <Particles n={22} color={C.gold} seed="deal" speed={1.4} size={[4, 9]} opacity={0.7 * deal} area={[100, 700, 880, 500]} />
      </Cam>
    </AbsoluteFill>
  );
};

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'];

const Empty: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tMonths = wf('empty', 'أشهر');
  const tOut = wf('empty', 'نفد');
  const tCarts = wf('empty', 'الخراطيش');
  const tPrice = wf('empty', 'بثمن');
  const mi = Math.min(5, Math.floor(lerp(f, [tMonths - 6, tOut], [0, 5.99], (x) => x)));
  const level = lerp(f, [0, tOut], [0.9, 0], (x) => x);
  const out = pop(f, tOut - 2, 8);
  const carts = lerp(f, [tCarts - 4, tCarts + 12], [0, 1]);
  const eq = pop(f, tPrice - 2, 9);
  const sheet = (f % 24) / 24;
  const desk = lerp(f, [tCarts - 6, tCarts + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 700]} tint="#1f2f42" />
      <Cam d={d} from={1.02} to={1.08}>
        {/* wall calendar */}
        <div style={{position: 'absolute', left: 90, top: 270, width: 250, height: 230, background: C.white, borderRadius: 16, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflow: 'hidden', translate: `${-desk * 500}px 0px`}}>
          <div style={{height: 60, background: C.red}} />
          <div style={{position: 'absolute', top: 60, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 900, fontSize: 58, color: C.navy, direction: 'rtl', rotate: `${f < tOut ? ((f - tMonths) % 6 < 3 ? -2 : 2) : 0}deg`}}>{MONTHS[Math.max(0, mi)]}</div>
        </div>
        {/* desk */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 1040, height: 34, background: '#3a2c20', borderRadius: 8, boxShadow: '0 30px 50px rgba(0,0,0,0.5)'}} />
        <div style={{translate: `${-desk * 230}px 0px`}}>
          <Printer x={330} y={720} s={0.9} paper={f < tOut ? sheet : 0.15} led={level < 0.15 ? C.red : C.gold} />
          {/* ink gauge */}
          <div style={{position: 'absolute', left: 760, top: 560, opacity: 1 - desk, width: 70, height: 340, borderRadius: 35, background: C.navy2, border: `4px solid ${level < 0.15 ? C.red : C.gold}`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: `${level * 100}%`, background: C.gold}} />
          </div>
          <Badge text="نفد الحبر" s={out * (1 - eq)} x={560} y={460} bg={C.red} fg={C.white} size={52} rot={-6} />
        </div>
        {/* replacement cartridge set + its tag */}
        <div style={{position: 'absolute', left: lerp(carts, [0, 1], [1150, 640]), top: 640, opacity: Math.min(1, carts * 2)}}>
          {[0, 1, 2].map((i) => <Cart key={i} x={i * 110} y={i % 2 ? 30 : 0} s={0.8} ink={[C.red, C.gold, '#5aa9e6'][i]} />)}
          <div style={{position: 'absolute', left: 60, top: -190, rotate: '-8deg'}}><Tag v="$" w={200} color={C.white} edge="#9aa3ad" /></div>
        </div>
        {/* equals sign between the two tags */}
        <div style={{position: 'absolute', left: 430, top: 400, fontFamily: AR, fontWeight: 1000, fontSize: 170, color: C.gold, scale: String(eq), textShadow: `0 0 40px ${C.gold}88`}}>=</div>
        <div style={{position: 'absolute', left: 300 - desk * 230, top: 450, rotate: '8deg', opacity: desk}}><Tag v="$" w={200} color={C.white} edge="#9aa3ad" /></div>
        <Badge text="بثمن الطابعة كلها" s={eq} y={1150} bg={C.red} fg={C.white} size={58} />
      </Cam>
    </AbsoluteFill>
  );
};

const Plan: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCalc = wf('plan', 'الحساب');
  const tNo = wf('plan', 'لا');
  const tPlan = wf('plan', 'الخطة');
  const q = pop(f, tCalc - 2, 8);
  const no = pop(f, tNo - 1, 7);
  const bp = lerp(f, [tPlan - 16, tPlan], [0, 1]);
  const draw = lerp(f, [tPlan - 8, tPlan + 12], [0, 1], (x) => x);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 760]} tint="#23314a" />
      <Cam d={d} from={1} to={1.06}>
        <div style={{translate: `0px ${bp * -1400}px`, opacity: 1 - bp}}>
          {/* calculator */}
          <div style={{position: 'absolute', left: 560, top: 470, width: 380, height: 560, borderRadius: 40, background: C.navy3, boxShadow: '18px 24px 0 #16222e, 0 40px 80px rgba(0,0,0,0.6)', rotate: '6deg'}}>
            <div style={{position: 'absolute', left: 34, right: 34, top: 34, height: 130, borderRadius: 18, background: '#c9d8a8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 120, color: C.navy}}>
              <span style={{scale: String(q)}}>؟</span>
            </div>
            {Array.from({length: 12}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: 34 + (i % 3) * 108, top: 200 + Math.floor(i / 3) * 86, width: 92, height: 70, borderRadius: 14, background: i === 11 ? C.gold : '#3f5a78', boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.25)'}} />
            ))}
          </div>
          <Sami f={f} x={260} y={720} s={0.95} bag={false} surprise={0.2 + q * 0.4} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', scale: String(no), rotate: `${(1 - no) * 30 - 10}deg`}}>
            <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 1000, fontSize: 130, color: C.red, border: `10px solid ${C.red}`, borderRadius: 30, padding: '0 50px', lineHeight: 1.3, background: 'rgba(16,24,32,0.75)'}}>لا</span>
          </div>
        </div>
        {/* the blueprint */}
        <div style={{position: 'absolute', left: 90, right: 90, top: lerp(bp, [0, 1], [1700, 380]), height: 760, borderRadius: 24, background: '#123a63', border: `5px solid ${C.white}`, boxShadow: '0 40px 90px rgba(0,0,0,0.6)',
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.12) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.12) 2px, transparent 2px)', backgroundSize: '60px 60px', rotate: '-2deg'}}>
          <div style={{position: 'absolute', top: 24, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 900, fontSize: 72, color: C.gold, direction: 'rtl'}}>الخطة</div>
          <svg width={900} height={760} style={{position: 'absolute', left: 0, top: 0}}>
            <rect x={590} y={250} width={220} height={150} rx={16} fill="none" stroke={C.white} strokeWidth={6} strokeDasharray="900" strokeDashoffset={900 * (1 - Math.min(1, draw * 2))} />
            <path d="M 580 330 L 360 330" stroke={C.gold} strokeWidth={8} strokeDasharray="240" strokeDashoffset={240 * (1 - lerp(draw, [0.3, 0.6], [0, 1]))} markerEnd="url(#arr)" />
            {[0, 1, 2].map((i) => <rect key={i} x={130 + i * 70} y={260 + (i % 2) * 20} width={56} height={110} rx={10} fill="none" stroke={C.white} strokeWidth={6} opacity={lerp(draw, [0.5 + i * 0.1, 0.6 + i * 0.1], [0, 1])} />)}
            <path d="M 230 410 L 230 560" stroke={C.gold} strokeWidth={8} opacity={lerp(draw, [0.8, 0.9], [0, 1])} />
            <circle cx={230} cy={610} r={46} fill={C.gold} opacity={lerp(draw, [0.85, 1], [0, 1])} />
            <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill={C.gold} /></marker></defs>
          </svg>
          <div style={{position: 'absolute', left: 590, width: 220, top: 420, textAlign: 'center', fontFamily: AR, fontWeight: 800, fontSize: 40, color: C.white, opacity: Math.min(1, draw * 2), direction: 'rtl'}}>طابعة رخيصة</div>
          <div style={{position: 'absolute', left: 100, width: 260, top: 180, textAlign: 'center', fontFamily: AR, fontWeight: 800, fontSize: 40, color: C.white, opacity: lerp(draw, [0.5, 0.7], [0, 1]), direction: 'rtl'}}>حبر متكرر</div>
          <div style={{position: 'absolute', left: 300, width: 300, top: 585, fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.gold, opacity: lerp(draw, [0.85, 1], [0, 1]), direction: 'rtl'}}>← الربح</div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tBait = wf('reveal', 'الطعم');
  const tHook = wf('reveal', 'والصنارة');
  const tSell = wf('reveal', 'يبيعون');
  const tLoss = wf('reveal', 'بخسارة');
  const tGain = wf('reveal', 'المكسب');
  const tInk = wf('reveal', 'الحبر');
  const drop = lerp(f, [0, 22], [-700, 0], ease);
  const sway = Math.sin(f / 11) * 5;
  const bait = pop(f, tBait - 2, 9);
  const hook = pop(f, tHook - 2, 9);
  const sami = lerp(f, [tSell - 6, tSell + 14], [0, 1], inOut);
  const loss = pop(f, tLoss - 2, 8);
  const pan = lerp(f, [tGain - 10, tGain + 14], [0, 1], inOut);
  const ink = pop(f, tInk - 3, 8);
  const flow = Math.max(0, f - tGain);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 640]} tint="#173246" />
      <Cam d={d} from={1.02} to={1.08} y={[0, 0]}>
        <div style={{translate: `0px ${pan * 330}px`}}>
          <div style={{position: 'absolute', left: 0, top: drop, width: W, height: H, rotate: `${sway}deg`, transformOrigin: '540px -200px'}}>
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
              <line x1={540} y1={-600} x2={540} y2={330} stroke={C.white} strokeWidth={5} opacity={0.75} />
              <path d="M 540 330 L 540 420 Q 540 500 610 490 Q 660 480 650 420" stroke={C.gold} strokeWidth={16} fill="none" strokeLinecap="round" style={{filter: `drop-shadow(0 0 ${30 * hook}px ${C.gold})`}} />
              <path d="M 650 420 L 630 445 M 650 420 L 672 440" stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
              {/* coins climbing up the line to the top: profit flows to the seller */}
              {Array.from({length: 8}).map((_, i) => {
                const yy = 300 - ((flow * 9 + i * 90) % 720);
                return flow > 0 ? <ellipse key={i} cx={540} cy={yy} rx={34} ry={14} fill={C.gold} opacity={0.9} /> : null;
              })}
            </svg>
            {/* cartridge hanging on the hook */}
            <div style={{position: 'absolute', left: 580, top: 430, scale: String(0.4 + ink * 0.6), opacity: Math.min(1, ink * 2), filter: `drop-shadow(0 0 ${40 * ink}px ${C.gold})`}}><Cart x={0} y={0} s={0.8} /></div>
            {/* printer as the bait */}
            <div style={{position: 'absolute', left: 300, top: 520, rotate: '-4deg'}}>
              <svg width={300} height={60} style={{position: 'absolute', left: 60, top: -40}}><path d="M 180 0 L 120 50 M 180 0 L 250 50" stroke={C.white} strokeWidth={4} opacity={0.7} /></svg>
              <Printer x={0} y={0} s={0.85} />
              <div style={{position: 'absolute', left: -120, top: 140, scale: String(0.6 + loss * 0.4), rotate: '-12deg'}}><Tag v="$" w={180} color={C.white} edge="#9aa3ad" /></div>
            </div>
          </div>
          <Badge text="الطُّعم" s={bait} x={60} y={420} size={64} rot={-6} />
          <Badge text="الصنّارة" s={hook} x={720} y={300} size={58} rot={6} bg={C.white} />
          <Badge text="بخسارة أحياناً ↓" s={loss * (1 - pan)} x={600} y={880} size={50} bg={C.red} fg={C.white} rot={-4} />
        </div>
        <div style={{position: 'absolute', left: -120 * pan, right: 0, top: lerp(sami, [0, 1], [1500, 1010]) + pan * 60, height: 0, opacity: sami * (1 - pan)}}>
          <Sami f={f} x={300} y={0} s={0.85} bag={false} surprise={loss > 0.5 ? 0.6 : 0} />
        </div>
        <Badge text="المكسب الحقيقي: الحبر" s={ink} y={250} size={66} />
      </Cam>
    </AbsoluteFill>
  );
};

const Flow: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tPr = wf('flow', 'الطابعة');
  const tOnce = wf('flow', 'واحدة');
  const tInk = wf('flow', 'الحبر');
  const tAgain = wf('flow', 'فتدفعه');
  const tYears = wf('flow', 'لسنوات');
  const pr = pop(f, 0, 10);
  const once = pop(f, tOnce - 2, 9);
  const nDrops = Math.floor(lerp(f, [tInk, tYears + 18], [0, 7.99], (x) => x));
  const yrs = pop(f, tYears - 3, 9);
  const inkLbl = pop(f, tAgain - 2, 9);
  const AX = 1080; // axis y
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 760]} tint="#1d3043" />
      <Cam d={d} from={1.04} to={1} x={[0, 0]}>
        <Head text="من يدفع أكثر مع الوقت؟" f={f} y={255} size={62} color={C.gold} />
        {/* timeline axis, time runs right → left (RTL) */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <line x1={980} y1={AX} x2={80} y2={AX} stroke={C.white} strokeWidth={6} opacity={0.6} strokeDasharray="1000" strokeDashoffset={1000 * (1 - lerp(f, [0, 18], [0, 1]))} />
          <path d={`M 80 ${AX} L 110 ${AX - 18} L 110 ${AX + 18} Z`} fill={C.white} opacity={0.6} />
          {Array.from({length: 5}).map((_, i) => <line key={i} x1={840 - i * 160} y1={AX - 14} x2={840 - i * 160} y2={AX + 14} stroke={C.gold} strokeWidth={6} opacity={yrs} />)}
        </svg>
        <div style={{position: 'absolute', left: 90, top: AX + 26, fontFamily: AR, fontWeight: 900, fontSize: 48, color: C.gold, opacity: yrs, direction: 'rtl'}}>سنوات ←</div>
        {/* printer: one payment */}
        <div style={{position: 'absolute', left: 700, top: 420, scale: String(pr), transformOrigin: '50% 100%'}}><Printer x={0} y={0} s={0.65} /></div>
        <Coins x={830} y={AX - 10} n={lerp(f, [4, tOnce], [1, 4], (x) => x)} w={150} />
        <Badge text="مرّة واحدة" s={once} x={790} y={AX + 30} size={44} bg={C.white} rot={0} />
        {/* ink: again and again */}
        {Array.from({length: 7}).map((_, i) => {
          const at = tInk + i * ((tYears + 18 - tInk) / 8);
          const p = lerp(f, [at, at + 10], [0, 1], ease);
          const x = 700 - i * 92;
          return p > 0 ? (
            <div key={i} style={{position: 'absolute', left: x, top: lerp(p, [0, 1], [380, 700]), opacity: Math.min(1, p * 2)}}><Cart x={0} y={0} s={0.42} ink={[C.red, C.gold, '#5aa9e6'][i % 3]} /></div>
          ) : null;
        })}
        <Coins x={300} y={AX - 10} n={nDrops * 2.2} w={160} />
        <div style={{position: 'absolute', left: 300, width: 180, top: lerp(nDrops, [0, 7], [AX - 120, AX - 420]), textAlign: 'center', opacity: inkLbl}}>
          <span style={{fontFamily: AR, fontWeight: 900, fontSize: 46, color: C.navy, background: C.gold, padding: '2px 18px', borderRadius: 14, direction: 'rtl', whiteSpace: 'nowrap'}}>الحبر</span>
        </div>
        <Badge text="مرّة بعد مرّة" s={inkLbl} x={180} y={AX + 120} size={50} bg={C.red} fg={C.white} rot={0} />
      </Cam>
    </AbsoluteFill>
  );
};

const Gavel: React.FC<{p: number}> = ({p}) => (
  <svg width={520} height={420} viewBox="0 0 520 420" style={{position: 'absolute', left: 520, top: 360, overflow: 'visible'}}>
    <rect x={60} y={340} width={300} height={50} rx={12} fill="#5a3d24" />
    <g transform={`rotate(${lerp(p, [0, 1], [-55, 0], (x) => x)} 400 300)`}>
      <rect x={160} y={240} width={300} height={30} rx={14} fill="#7a5532" />
      <rect x={120} y={180} width={90} height={150} rx={18} fill="#8d6238" />
      <rect x={120} y={200} width={90} height={18} fill={C.gold} />
      <rect x={120} y={292} width={90} height={18} fill={C.gold} />
    </g>
  </svg>
);

const Legit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tModel = wf('legit', 'نموذج');
  const tLegal = wf('legit', 'قانوني');
  const tIt = wf('legit', 'إيطاليا');
  const tFine = wf('legit', 'غرمت');
  const tBlock = wf('legit', 'منعت');
  const tNot = wf('legit', 'الأصلي');
  const tTell = wf('legit', 'تخبر');
  const card = pop(f, tModel - 2, 11);
  const ok = pop(f, tLegal - 2, 8);
  const away = lerp(f, [tIt - 8, tIt + 4], [0, 1], inOut);
  const pin = pop(f, tIt - 2, 9);
  const hit = lerp(f, [tFine - 4, tFine + 2], [0, 1], (x) => x * x);
  const fine = pop(f, tFine + 2, 7);
  const shake = f > tFine + 2 && f < tFine + 10 ? Math.sin(f * 2.6) * 9 : 0;
  const s2 = lerp(f, [tBlock - 8, tBlock + 4], [0, 1], inOut);
  const ins = lerp(f, [tBlock, tBlock + 10], [0, 1], inOut);
  const rej = pop(f, tNot - 2, 7);
  const bounce = rej > 0.5 ? lerp(f, [tNot, tNot + 10], [0, 1]) : 0;
  const tell = pop(f, tTell - 3, 9);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 700]} tint={away > 0.5 ? '#2a1c22' : '#1f3044'} />
      <Cam d={d} from={1} to={1.05} x={[0, 0]}>
        {/* beat 1: legal business model */}
        <div style={{opacity: 1 - away, translate: `${away * 900}px 0px`}}>
          <div style={{position: 'absolute', left: 110, right: 110, top: 520, height: 400, borderRadius: 34, background: C.navy3, border: `5px solid ${C.gold}88`, scale: String(card), opacity: Math.min(1, card * 1.5), boxShadow: '0 30px 70px rgba(0,0,0,0.5)', direction: 'rtl', textAlign: 'center'}}>
            <div style={{marginTop: 50, fontFamily: AR, fontWeight: 900, fontSize: 70, color: C.white}}>نموذج تجاري</div>
            <div style={{marginTop: 30, display: 'inline-flex', alignItems: 'center', gap: 24, scale: String(ok)}}>
              <div style={{width: 100, height: 100, borderRadius: 50, background: C.gold, color: C.navy, fontFamily: AR, fontWeight: 900, fontSize: 70, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
              <div style={{fontFamily: AR, fontWeight: 900, fontSize: 80, color: C.gold}}>قانوني</div>
            </div>
          </div>
        </div>
        {/* beat 2: Italy fines */}
        <div style={{opacity: away * (1 - s2), translate: `${shake - s2 * 900}px 0px`}}>
          <div style={{position: 'absolute', left: 90, top: 430, width: 380, scale: String(pin), opacity: Math.min(1, pin * 1.5), textAlign: 'center'}}>
            <div style={{height: 46, display: 'flex', borderRadius: 12, overflow: 'hidden', width: 240, margin: '0 auto'}}><div style={{flex: 1, background: '#2e9e5b'}} /><div style={{flex: 1, background: C.white}} /><div style={{flex: 1, background: C.red}} /></div>
            <div style={{marginTop: 14, fontFamily: AR, fontWeight: 900, fontSize: 80, color: C.white, direction: 'rtl'}}>إيطاليا</div>
            <div style={{fontFamily: AR, fontWeight: 700, fontSize: 40, color: C.gold, direction: 'rtl'}}>هيئة المنافسة</div>
          </div>
          <Gavel p={hit} />
          <Badge text="غرامة" s={fine} x={560} y={830} size={86} bg={C.red} fg={C.white} rot={-8} />
        </div>
        {/* beat 3: the printer refuses a non-original cartridge without telling the buyer */}
        <div style={{opacity: s2, translate: `${(1 - s2) * -900}px 0px`}}>
          <Printer x={330} y={720} s={1} led={rej > 0.5 ? C.red : C.gold} />
          <div style={{position: 'absolute', left: 470, top: lerp(ins, [0, 1], [420, 560]) - bounce * 140, rotate: `${bounce * -20}deg`}}><Cart x={0} y={0} s={0.7} body="#7d8894" ink="#5aa9e6" /></div>
          <div style={{position: 'absolute', left: 640, top: 470, fontFamily: AR, fontWeight: 1000, fontSize: 200, color: C.red, scale: String(rej), textShadow: `0 0 50px ${C.red}`}}>✗</div>
          <Badge text="حبر غير أصلي: مرفوض" s={rej} y={330} size={58} bg={C.red} fg={C.white} rot={0} />
          <Badge text="ولم يُخبَر المشتري بوضوح" s={tell} y={1130} size={54} bg={C.white} rot={0} />
        </div>
      </Cam>
      <Source text="AGCM (Italy), decision PS11144, Dec 2020" f={f} at={tFine} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tAsk = wf('payoff', 'كم');
  const tBut = wf('payoff', 'بل');
  const tCost = wf('payoff', 'يكلفني');
  const q1 = pop(f, tAsk - 3, 10);
  const strike = tBut;
  const q2 = pop(f, tCost - 4, 9);
  const mag = lerp(f, [tCost - 2, tCost + 18], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1250} spot={[540, 700]} tint="#2b3a24" />
      <Cam d={d} from={1} to={1.07}>
        <Head text="قبل أن تشتري" f={f} y={255} size={80} color={C.gold} />
        <div style={{position: 'absolute', left: 120, right: 120, top: 420, height: 150, borderRadius: 30, background: C.navy3, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', scale: String(q1 * (1 - lerp(f, [strike, strike + 10], [0, 0.15]))), opacity: Math.min(1, q1 * 1.5) * (f > strike + 6 ? 0.55 : 1)}}>
          <span style={{fontFamily: AR, fontWeight: 900, fontSize: 66, color: C.white}}>كم ثمن الطابعة؟</span>
          <Strike f={f} at={strike} w={720} x={0} y={66} rot={-6} />
        </div>
        <div style={{position: 'absolute', left: 80, right: 80, top: 620, height: 170, borderRadius: 34, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', scale: String(q2), opacity: Math.min(1, q2 * 1.5), boxShadow: `0 0 ${60 * q2}px ${C.gold}88`}}>
          <span style={{fontFamily: AR, fontWeight: 1000, fontSize: 74, color: C.navy}}>كم يكلّفني حبرها؟</span>
        </div>
        <Printer x={520} y={900} s={0.7} />
        <Cart x={800} y={900} s={0.75} />
        {/* magnifier sweeps to the cartridge */}
        <svg width={300} height={300} style={{position: 'absolute', left: lerp(mag, [0, 1], [520, 740]), top: lerp(mag, [0, 1], [1100, 860]), opacity: q2, overflow: 'visible'}}>
          <circle cx={110} cy={110} r={90} fill="rgba(245,200,66,0.12)" stroke={C.white} strokeWidth={14} />
          <line x1={175} y1={175} x2={260} y2={260} stroke={C.white} strokeWidth={24} strokeLinecap="round" />
        </svg>
        <Sami f={f} x={240} y={850} s={0.75} bag={false} nod={lerp(f, [tCost, tCost + 20], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const snap = lerp(f, [3, 11], [0, 1], inOut);
  const logo = pop(f, 9, 12);
  const sl = fadeIn(f, 16, 12);
  const shake = f > 10 && f < 18 ? Math.sin(f * 2.5) * 8 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.05} to={1} x={[shake, 0]}>
        {/* a cage drops over the bait printer */}
        <Printer x={330} y={560} s={0.9} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(0 ${lerp(snap, [0, 1], [-700, 0], (x) => x * x)})`}>
            {Array.from({length: 9}).map((_, i) => <line key={i} x1={290 + i * 62.5} y1={440} x2={290 + i * 62.5} y2={900} stroke={C.gold} strokeWidth={12} />)}
            <path d="M 280 450 Q 540 330 800 450" stroke={C.gold} strokeWidth={18} fill="none" />
            <line x1={280} y1={900} x2={800} y2={900} stroke={C.goldD} strokeWidth={18} />
          </g>
          <ellipse cx={540} cy={915} rx={300} ry={24} fill="#000" opacity={0.35} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', direction: 'rtl', scale: String(logo), opacity: Math.min(1, logo * 1.4)}}>
          <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.gold, lineHeight: 1.1, textShadow: `0 0 50px ${C.gold}55`}}>الفخ المالي</div>
        </div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 1160, textAlign: 'center', direction: 'rtl', opacity: sl, fontFamily: AR, fontWeight: 800, fontSize: 56, color: C.white}}>
          {['اعرف', 'اللعبة', 'قبل', 'أن', 'تدفع', 'الثمن'].map((w, i) => {
            const p = pop(f, wf('outro', w) - 2, 10);
            return <span key={i} style={{display: 'inline-block', margin: '0 8px', opacity: 0.25 + 0.75 * Math.min(1, p), scale: String(0.85 + 0.15 * p), color: i === 5 ? C.gold : C.white}}>{w}</span>;
          })}
        </div>
        {/* a last coin drops into the trap on the slogan's last word */}
        <div style={{position: 'absolute', left: 500, top: lerp(f, [wf('outro', 'الثمن') - 14, wf('outro', 'الثمن')], [-120, 640], (x) => x * x), width: 80, height: 80, borderRadius: 40, background: C.gold, boxShadow: `inset 0 -8px 0 ${C.goldD}, 0 0 30px ${C.gold}`}} />
      </Cam>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, shop: Shop, empty: Empty, plan: Plan, reveal: Reveal, flow: Flow, legit: Legit, payoff: Payoff, outro: Outro};

export const Ep02Video: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['أغلى', 'رخيصة', 'رابحة', 'الخطة', 'الطعم', 'والصنارة', 'بخسارة', 'المكسب', 'الحبر', 'قانوني', 'غرمت', 'يكلفني', 'حبرها', 'لسنوات']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
