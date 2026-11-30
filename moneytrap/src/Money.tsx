import React from 'react';
import {AbsoluteFill, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Captions, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS, stripTashkeel, clamp, ease} from './lib';
import T from '../public/audio/mt01_scenes.json';

// الفخ المالي — brand palette
const C = {navy: '#101820', navy2: '#1b2836', navy3: '#26384a', gold: '#F5C842', goldD: '#b8921f', white: '#F5F5F5', red: '#E94B4B', redD: '#a52f2f', skin: '#e7c3a0'};
const HOLD = 0.9;
const raw = T as unknown as Timing;
const timing: Timing = {...raw, duration: raw.duration + HOLD};
export const moneyFrames = Math.ceil(timing.duration * FPS);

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

/* ---------------- scenes ---------------- */

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tMia = wf('hook', 'مئة');
  const tWhy = wf('hook', 'لماذا');
  const swing = Math.sin(f / 9) * 6 * Math.exp(-f / 60);
  const fall = lerp(f, [tMia + 8, tMia + 26], [0, 1]);
  const q = pop(f, tWhy - 2, 8);
  const shake = f > tWhy && f < tWhy + 10 ? Math.sin(f * 2.2) * 6 : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} spot={[540, 760]} tint="#22334a" />
      <Cam d={d} from={1.04} to={1.12}>
        <Head text={<>لماذا ليس <Ltr>100</Ltr>؟</>} f={f} y={265} size={92} />
        {/* the 100 tag, behind */}
        <div style={{position: 'absolute', left: 560, top: 470, opacity: 1 - fall * 0.7, translate: `${fall * 60}px ${fall * 200}px`, rotate: `${12 + fall * 30}deg`, scale: String(1 - fall * 0.25)}}>
          <Tag v="100" w={400} color={C.white} edge="#9aa3ad" rot={0} />
          <Strike f={f} at={tMia} w={420} x={-10} y={150} />
        </div>
        {/* the 99 tag, hero */}
        <div style={{position: 'absolute', left: 120, top: 700, rotate: `${-8 + swing + shake}deg`, scale: String(lerp(f, [0, 12], [1.12, 1]))}}>
          <Tag v="99" w={640} rotY={Math.sin(f / 22) * 10} />
        </div>
        <div style={{position: 'absolute', left: 780, top: 980, fontFamily: AR, fontWeight: 900, fontSize: 260, color: C.red, scale: String(q), rotate: `${(1 - q) * 40 + 8}deg`, textShadow: `0 0 50px ${C.red}88`}}>؟</div>
      </Cam>
    </AbsoluteFill>
  );
};

const Shirt: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C.white}) => (
  <svg width={300 * s} height={320 * s} viewBox="0 0 300 320" style={{position: 'absolute', left: x, top: y}}>
    <path d="M150 20 Q150 0 165 -4" stroke="#bbb" strokeWidth={6} fill="none" />
    <path d="M70 40 L 150 20 L 230 40 L 290 110 L 245 140 L 230 120 L 230 300 L 70 300 L 70 120 L 55 140 L 10 110 Z" fill={color} />
    <path d="M120 32 Q150 70 180 32" stroke="#ccc" strokeWidth={6} fill="none" />
    <path d="M70 300 L 230 300 L 230 280 L 70 280 Z" fill="#000" opacity={0.08} />
  </svg>
);

const Shop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const walkIn = lerp(f, [0, 34], [-220, 200], inOut);
  const tDiff = wf('shop', 'الفرق');
  const tOne = wf('shop', 'واحد');
  const eq = pop(f, tDiff - 3);
  const one = pop(f, tOne - 2, 7);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1150} spot={[640, 650]} tint="#203247" />
      <Cam d={d} from={1} to={1.07} origin="60% 50%">
        {/* shelves */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 520, top: 360 + i * 210, width: 520, height: 22, background: `linear-gradient(${C.gold}, ${C.goldD})`, borderRadius: 6, boxShadow: '0 18px 30px rgba(0,0,0,0.5)'}}>
            {[0, 1, 2, 3].map((k) => (
              <div key={k} style={{position: 'absolute', left: 18 + k * 125, top: -96, width: 108, height: 96, borderRadius: 10,
                background: [C.red, C.navy3, C.white, '#3f5a78'][(i + k) % 4], opacity: 0.85, boxShadow: 'inset 0 -14px 0 rgba(0,0,0,0.18)'}} />
            ))}
          </div>
        ))}
        {/* rack + shirt */}
        <div style={{position: 'absolute', left: 120, top: 330, width: 360, height: 10, background: '#9aa3ad', borderRadius: 5}} />
        <div style={{position: 'absolute', left: 150, top: 340, rotate: `${Math.sin(f / 14) * 2}deg`, transformOrigin: '150px 0'}}>
          <Shirt x={0} y={0} color={C.white} />
          <div style={{position: 'absolute', left: 175, top: 170, rotate: '-10deg'}}><Tag v="99" w={230} /></div>
        </div>
        <Sami f={f} x={walkIn} y={800} s={0.92} walk={f < 34} flip={false} surprise={one > 0.5 ? 0.6 : 0} />
        {/* equation */}
        <div style={{position: 'absolute', left: 370, right: 40, top: 1020, display: 'flex', justifyContent: 'center', scale: String(eq), opacity: Math.min(1, eq * 1.5)}}>
          <div style={{direction: 'ltr', fontFamily: AR, fontWeight: 900, fontSize: 104, color: C.white, background: 'rgba(16,24,32,0.88)', border: `4px solid ${C.gold}55`, padding: '6px 40px', borderRadius: 34, boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
            100 − 99 = <span style={{color: C.gold, display: 'inline-block', scale: String(0.6 + one * 0.6), textShadow: `0 0 ${30 * one}px ${C.gold}`}}>1</span>
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Brain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tCatch = wf('brain', 'يلتقط');
  const tBig = wf('brain', 'الخانة');
  const tNinety = wf('brain', 'تسعون');
  const tMia = wf('brain', 'مئة');
  const scan = lerp(f, [tCatch - 4, tCatch + 14], [0, 1]);
  const leftOn = lerp(f, [tBig, tBig + 10], [0, 1]);
  const chips = pop(f, tNinety - 3);
  const eyeX = lerp(f, [0, tCatch], [540, 330]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 820]} tint="#1f3044" />
      <Cam d={d} from={1.02} to={1.1}>
        <Head text="عقلك يقرأ هكذا" f={f} y={250} size={76} color={C.gold} />
        {/* scanning eye */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.gold} stopOpacity={0.7} /><stop offset="100%" stopColor={C.gold} stopOpacity={0} /></linearGradient></defs>
          <g transform={`translate(${eyeX} 430)`}>
            <path d="M -70 0 Q 0 -50 70 0 Q 0 50 -70 0 Z" fill={C.white} />
            <circle cx={0} cy={0} r={24} fill={C.navy} />
            <circle cx={7} cy={-7} r={7} fill={C.white} />
          </g>
          <path d={`M ${eyeX - 20} 470 L ${eyeX - 170} 960 L ${eyeX + 170} 960 L ${eyeX + 20} 470 Z`} fill="url(#beam)" opacity={0.25 + scan * 0.55} />
        </svg>
        {/* the two digits, LTR */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', direction: 'ltr', gap: 30}}>
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 470, lineHeight: 1, color: leftOn > 0 ? C.gold : C.white, textShadow: `0 0 ${70 * leftOn}px ${C.gold}`, scale: String(1 + leftOn * 0.12)}}>9</div>
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 470, lineHeight: 1, color: C.white, opacity: 1 - leftOn * 0.75, filter: `blur(${leftOn * 10}px)`, scale: String(1 - leftOn * 0.2)}}>9</div>
        </div>
        <div style={{position: 'absolute', left: 205, top: 1060, width: 300, textAlign: 'center', fontFamily: AR, fontWeight: 800, fontSize: 44, color: C.gold, opacity: leftOn, direction: 'rtl'}}>الخانة الكبيرة</div>
        {/* chips: 90-something vs 100 */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', gap: 40, direction: 'rtl', scale: String(chips), opacity: Math.min(1, chips * 1.5)}}>
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 58, color: C.navy, background: C.gold, borderRadius: 26, padding: '6px 34px'}}>تسعون وشيء</div>
          <div style={{position: 'relative', fontFamily: AR, fontWeight: 900, fontSize: 58, color: C.white, background: C.navy3, borderRadius: 26, padding: '6px 34px', opacity: f > tMia + 6 ? 0.55 : 1}}>
            مئة
            <Strike f={f} at={tMia} w={210} x={10} y={42} rot={-10} />
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Scale: React.FC<{f: number; tilt: number}> = ({f, tilt}) => {
  // tilt > 0 → left pan (99) goes up
  const a = (tilt * 16 * Math.PI) / 180;
  const L = 330;
  const lx = 540 - L * Math.cos(a), lyy = 820 - L * Math.sin(a);
  const rx = 540 + L * Math.cos(a), ryy = 820 + L * Math.sin(a);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={528} y={820} width={24} height={360} fill={C.goldD} />
        <path d="M 440 1190 L 640 1190 L 600 1160 L 480 1160 Z" fill={C.gold} />
        <line x1={lx} y1={lyy} x2={rx} y2={ryy} stroke={C.gold} strokeWidth={18} strokeLinecap="round" />
        <circle cx={540} cy={820} r={20} fill={C.white} />
        {[[lx, lyy], [rx, ryy]].map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={y} x2={x - 110} y2={y + 170} stroke={C.white} strokeWidth={4} opacity={0.7} />
            <line x1={x} y1={y} x2={x + 110} y2={y + 170} stroke={C.white} strokeWidth={4} opacity={0.7} />
            <path d={`M ${x - 140} ${y + 170} Q ${x} ${y + 240} ${x + 140} ${y + 170} Z`} fill={C.navy3} stroke={C.gold} strokeWidth={5} />
          </g>
        ))}
      </svg>
      <div style={{position: 'absolute', left: lx - 120, top: lyy + 60}}><Tag v="99" w={240} /></div>
      <div style={{position: 'absolute', left: rx - 120, top: ryy + 60}}><Tag v="100" w={240} color={C.white} edge="#9aa3ad" /></div>
    </>
  );
};

const Name: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tName = wf('name', 'تأثير');
  const tLook = wf('name', 'فيبدو');
  const tCheap = wf('name', 'أرخص');
  const title = pop(f, tName - 4, 13);
  const tilt = spring({frame: f - tLook, fps: FPS, config: {damping: 7, stiffness: 90}});
  const cheap = pop(f, tCheap - 2);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1230} spot={[540, 600]} tint="#24364c" />
      <Cam d={d} from={1} to={1.06}>
        <div style={{position: 'absolute', top: 250, left: 40, right: 40, textAlign: 'center', direction: 'rtl'}}>
          <div style={{fontFamily: AR, fontWeight: 700, fontSize: 52, color: C.white, opacity: 0.85 * fadeIn(f, 0, 6)}}>يسمّيه الباحثون</div>
          <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 112, color: C.gold, lineHeight: 1.2, textShadow: `0 0 40px ${C.gold}55`, scale: String(0.7 + title * 0.3), opacity: Math.min(1, title * 1.4)}}>تأثير الرقم الأيسر</div>
          <div style={{fontFamily: AR, fontWeight: 600, fontSize: 36, color: C.white, opacity: 0.6 * Math.min(1, title), direction: 'ltr'}}>Left-Digit Effect</div>
        </div>
        <div style={{opacity: fadeIn(f, 0, 8)}}>
          <Scale f={f} tilt={tilt} />
        </div>
        <div style={{position: 'absolute', left: 60, top: 640, fontFamily: AR, fontWeight: 900, fontSize: 50, color: C.navy, background: C.gold, padding: '4px 26px', borderRadius: 20, scale: String(cheap), rotate: '-6deg'}}>يبدو أرخص!</div>
      </Cam>
      <Source text="Thomas & Morwitz, Journal of Consumer Research (2005)" f={f} at={tName + 10} />
    </AbsoluteFill>
  );
};

const Dress: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg width={260 * s} height={380 * s} viewBox="0 0 260 380" style={{position: 'absolute', left: x, top: y}}>
    <path d="M100 10 L 90 60 Q 80 110 95 140 L 20 360 Q 130 390 240 360 L 165 140 Q 180 110 170 60 L 160 10 Q 130 40 100 10 Z" fill={C.red} />
    <path d="M95 140 Q 130 160 165 140" stroke={C.redD} strokeWidth={10} fill="none" />
    <path d="M130 150 L 130 370" stroke={C.redD} strokeWidth={4} opacity={0.5} />
  </svg>
);

const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tRaise = wf('twist', 'رفعوا');
  const t39 = wf('twist', 'تسعة');
  const tSales = wf('twist', 'فزادت');
  const flip = lerp(f, [t39 - 4, t39 + 8], [0, 1]);
  const page = pop(f, 0, 14);
  const stamp = pop(f, 2, 8);
  const bars = lerp(f, [tSales - 4, tSales + 16], [0, 1]);
  const upArrow = pop(f, tRaise);
  const chartIn = fadeIn(f, tSales - 8, 8);
  const slide = lerp(f, [tSales - 10, tSales + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2a2433" />
      <Cam d={d} from={1} to={1.05}>
        <div style={{position: 'absolute', top: 245, left: 0, right: 0, textAlign: 'center', direction: 'rtl'}}>
          <span style={{display: 'inline-block', fontFamily: AR, fontWeight: 900, fontSize: 56, color: C.white, background: C.red, padding: '4px 30px', borderRadius: 16, scale: String(stamp), rotate: `${(1 - stamp) * -20 - 3}deg`}}>تجربة حقيقية</span>
        </div>
        {/* catalog page */}
        <div style={{position: 'absolute', left: 150 - slide * 110, top: 380, width: 560, height: 720, transform: `perspective(1600px) rotateY(${12 - slide * 8}deg) rotate(-3deg)`, scale: String(0.8 + page * 0.2 - slide * 0.12), opacity: Math.min(1, page * 1.4),
          background: '#f3efe6', borderRadius: 18, boxShadow: '30px 40px 80px rgba(0,0,0,0.6)'}}>
          <div style={{position: 'absolute', top: 26, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 900, fontSize: 42, color: C.navy, direction: 'rtl'}}>كتالوج ملابس</div>
          <div style={{position: 'absolute', top: 88, left: 40, right: 40, height: 3, background: C.navy, opacity: 0.2}} />
          <Dress x={150} y={130} s={1.05} />
          <div style={{position: 'absolute', left: 250, top: 520}}>
            <Tag v={flip < 0.5 ? '$34' : '$39'} w={290} rotY={flip < 0.5 ? flip * 180 : (flip - 1) * 180} color={flip < 0.5 ? C.white : C.gold} edge={flip < 0.5 ? '#9aa3ad' : C.goldD} />
          </div>
        </div>
        {/* price up arrow */}
        <div style={{position: 'absolute', left: 740 - slide * 60, top: 820, textAlign: 'center', scale: String(upArrow * (1 - slide * 0.25)), opacity: 1 - slide * 0.4, direction: 'rtl'}}>
          <div style={{fontFamily: AR, fontWeight: 900, fontSize: 150, color: C.red, lineHeight: 1}}>↑</div>
          <div style={{fontFamily: AR, fontWeight: 800, fontSize: 44, color: C.red}}>السعر</div>
        </div>
        {/* sales chart */}
        <div style={{position: 'absolute', left: 620, top: 560, width: 380, height: 520, opacity: chartIn}}>
          <div style={{position: 'absolute', top: -70, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 900, fontSize: 52, color: C.gold, direction: 'rtl'}}>المبيعات</div>
          {[{lbl: '$34', h: 230, c: C.navy3}, {lbl: '$39', h: 230 + 150 * bars, c: C.gold}].map((b, i) => (
            <div key={i} style={{position: 'absolute', bottom: 60, left: 40 + i * 170, width: 130, height: b.h * Math.min(1, chartIn * 1.2), background: b.c, borderRadius: '14px 14px 0 0', boxShadow: i ? `0 0 ${40 * bars}px ${C.gold}88` : undefined}}>
              <div style={{position: 'absolute', bottom: -58, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 800, fontSize: 42, color: C.white, direction: 'ltr'}}>{b.lbl}</div>
              {i === 1 && <div style={{position: 'absolute', top: -96, left: 0, right: 0, textAlign: 'center', fontFamily: AR, fontWeight: 900, fontSize: 90, color: C.gold, opacity: bars}}>↑</div>}
            </div>
          ))}
          <div style={{position: 'absolute', bottom: 58, left: 10, right: 10, height: 4, background: C.white, opacity: 0.5}} />
        </div>
      </Cam>
      <Source text="Anderson & Simester, field experiments (2003)" f={f} at={tRaise} />
    </AbsoluteFill>
  );
};

const Burst: React.FC<{r: number; spin: number; color: string}> = ({r, spin, color}) => {
  const pts: string[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16 + spin;
    const rr = i % 2 ? r * 0.78 : r;
    pts.push(`${540 + Math.cos(a) * rr},${760 + Math.sin(a) * rr}`);
  }
  return <polygon points={pts.join(' ')} fill={color} />;
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tSig = wf('reveal', 'إشارة');
  const tDisc = wf('reveal', 'مخفض');
  const nine = pop(f, 0, 12);
  const burst = pop(f, tSig - 4, 9);
  const label = pop(f, tDisc - 2);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1300} spot={[540, 760]} tint="#33291a" />
      <Cam d={d} from={1.06} to={1}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(540 760) scale(${burst}) translate(-540 -760)`}>
            <Burst r={400} spin={f / 60} color={C.red} />
            <Burst r={340} spin={-f / 80} color={C.redD} />
          </g>
        </svg>
        <Particles n={40} color={C.gold} seed="spark" speed={1.2} size={[3, 8]} opacity={0.6 * burst} area={[140, 360, 800, 800]} dir={[0, -1]} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 620, lineHeight: 1, color: C.gold, scale: String(nine * (1 - burst * 0.25)), textShadow: `0 20px 0 ${C.goldD}, 0 0 80px ${C.gold}66`, translate: `0px ${-burst * 60}px`}}>9</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', direction: 'rtl', scale: String(burst), opacity: burst}}>
          <span style={{fontFamily: AR, fontWeight: 900, fontSize: 92, color: C.white, textShadow: '0 6px 20px rgba(0,0,0,0.5)'}}>تخفيض؟</span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1140, textAlign: 'center', direction: 'rtl', scale: String(label), opacity: Math.min(1, label * 1.5)}}>
          <span style={{fontFamily: AR, fontWeight: 900, fontSize: 60, color: C.navy, background: C.gold, padding: '6px 30px', borderRadius: 20}}>إشارة: سعر مخفّض</span>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Card: React.FC<{text: string; s: number; y: number}> = ({text, s, y}) => (
  <div style={{position: 'absolute', left: 110, right: 110, top: y, height: 150, borderRadius: 30, background: C.navy3, border: `4px solid ${C.gold}66`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', direction: 'rtl',
    scale: String(s), opacity: Math.min(1, s * 1.4), boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
    <div style={{width: 84, height: 84, borderRadius: 42, background: C.gold, color: C.navy, fontFamily: AR, fontWeight: 900, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
    <div style={{fontFamily: AR, fontWeight: 900, fontSize: 60, color: C.white}}>{text}</div>
  </div>
);

const Legit: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tNot = wf('legit', 'ليس');
  const tSmart = wf('legit', 'تسويق');
  const tBut = wf('legit', 'لكن');
  const tYou = wf('legit', 'عليك');
  const c1 = pop(f, tNot - 2), c2 = pop(f, tSmart - 2);
  const out = lerp(f, [tBut - 2, tBut + 12], [0, 1]);
  const hookY = lerp(f, [tBut + 2, tBut + 26], [-500, 380], inOut);
  const you = pop(f, tYou - 2, 8);
  const samiIn = lerp(f, [tBut - 2, tBut + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1200} spot={[540, 700]} tint={out > 0.5 ? '#2a1c22' : '#1f3044'} />
      <Cam d={d} from={1} to={1.06}>
        <div style={{opacity: 1 - out, translate: `${out * 900}px 0px`}}>
          <Head text="هل هذا احتيال؟" f={f} y={260} size={80} />
          <Card text="السعر مكتوب كاملاً" s={c1} y={560} />
          <Card text="تسويق مشروع" s={c2} y={760} />
        </div>
        {/* the trap: price tag as bait on a hook */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: samiIn}}>
          <line x1={540} y1={0} x2={540} y2={hookY + 20} stroke={C.white} strokeWidth={4} opacity={0.6} />
          <path d={`M 540 ${hookY + 20} L 540 ${hookY + 110} Q 540 ${hookY + 170} 590 ${hookY + 160} Q 625 ${hookY + 150} 615 ${hookY + 110}`} stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 420, top: hookY + 120, opacity: samiIn, rotate: `${Math.sin(f / 10) * 6}deg`, transformOrigin: '120px 0'}}><Tag v="99" w={250} /></div>
        <div style={{opacity: samiIn, translate: `0px ${(1 - samiIn) * 200}px`}}>
          <Sami f={f} x={540} y={760} s={1.1} surprise={you} bag={false} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', scale: String(you), direction: 'rtl'}}>
          <span style={{fontFamily: AR, fontWeight: 900, fontSize: 64, color: C.white, background: C.red, padding: '4px 30px', borderRadius: 18}}>اللعبة تعمل عليك</span>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

const Roll: React.FC<{p: number}> = ({p}) => {
  // odometer: 99 -> 100
  const col = (from: string, to: string, pp: number, key: string, color: string) => (
    <div key={key} style={{position: 'relative', width: 230, height: 340, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: -pp * 340, left: 0, right: 0}}>
        <div style={{height: 340, lineHeight: '340px', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 330, color: C.white}}>{from}</div>
        <div style={{height: 340, lineHeight: '340px', textAlign: 'center', fontFamily: AR, fontWeight: 1000, fontSize: 330, color}}>{to}</div>
      </div>
    </div>
  );
  return (
    <div style={{display: 'flex', direction: 'ltr', justifyContent: 'center', background: 'rgba(16,24,32,0.9)', border: `5px solid ${C.gold}`, borderRadius: 40, padding: '10px 30px', boxShadow: `0 0 ${60 * p}px ${C.gold}66`}}>
      <div style={{width: 230 * Math.min(1, p * 1.5), overflow: 'hidden'}}>{col('', '1', p, 'a', C.gold)}</div>
      {col('9', '0', Math.min(1, p * 1.15), 'b', C.gold)}
      {col('9', '0', p, 'c', C.gold)}
    </div>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tRound = wf('payoff', 'قرب');
  const tIs = wf('payoff', 'هي');
  const roll = interpolate(f, [tRound, tRound + 22], [0, 1], {...clamp, easing: ease});
  const eq = pop(f, tIs - 4);
  const arrow = pop(f, tRound - 4);
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1240} spot={[540, 700]} tint="#2b3a24" />
      <Cam d={d} from={1} to={1.07}>
        <Head text="الحل: قرّب للأعلى" f={f} y={250} size={84} color={C.gold} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}><Roll p={roll} /></div>
        <div style={{position: 'absolute', left: 860, top: 420, fontFamily: AR, fontWeight: 900, fontSize: 140, color: C.gold, scale: String(arrow), translate: `0px ${-roll * 40}px`}}>↑</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 920, display: 'flex', justifyContent: 'center', direction: 'ltr', scale: String(eq), opacity: Math.min(1, eq * 1.5)}}>
          <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 130, color: C.white}}>99 <span style={{color: C.gold}}>=</span> 100</div>
        </div>
        <Sami f={f} x={170} y={960} s={0.62} bag nod={lerp(f, [tIs, tIs + 20], [0, 1])} />
      </Cam>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const snap = lerp(f, [4, 12], [0, 1], inOut);
  const logo = pop(f, 10, 12);
  const sl = fadeIn(f, 18, 12);
  const shake = f > 11 && f < 20 ? Math.sin(f * 2.5) * 8 : 0;
  const teeth = (up: boolean) => {
    const out: string[] = [];
    for (let i = 0; i <= 10; i++) {
      const x = 330 + i * 42;
      out.push(`${x},${up ? 0 : 0} ${x + 21},${up ? 40 : -40}`);
    }
    return 'M' + out.join(' L');
  };
  return (
    <AbsoluteFill>
      <Bg f={f} floor={1260} spot={[540, 700]} tint="#2a2416" />
      <Cam d={d} from={1.05} to={1} x={[shake, 0]}>
        <div style={{position: 'absolute', left: 420, top: 520, scale: String(1 - snap * 0.1)}}><Tag v="99" w={240} /></div>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(0 ${lerp(snap, [0, 1], [380, 640], ease)})`}>
            <path d={`M 300 0 Q 540 -150 780 0`} stroke={C.white} strokeWidth={22} fill="none" opacity={0.9} />
            <path d={teeth(true)} stroke={C.white} strokeWidth={8} fill="none" />
          </g>
          <g transform={`translate(0 ${lerp(snap, [0, 1], [880, 660], ease)})`}>
            <path d={`M 300 0 Q 540 150 780 0`} stroke={C.white} strokeWidth={22} fill="none" opacity={0.9} />
            <path d={teeth(false)} stroke={C.white} strokeWidth={8} fill="none" />
          </g>
          <ellipse cx={540} cy={860} rx={300} ry={26} fill="#000" opacity={0.35} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 920, textAlign: 'center', direction: 'rtl', scale: String(logo), opacity: Math.min(1, logo * 1.4)}}>
          <div style={{fontFamily: AR, fontWeight: 1000, fontSize: 150, color: C.gold, lineHeight: 1.1, textShadow: `0 0 50px ${C.gold}55`}}>الفخ المالي</div>
        </div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 1130, textAlign: 'center', direction: 'rtl', opacity: sl, fontFamily: AR, fontWeight: 800, fontSize: 56, color: C.white}}>اعرف اللعبة قبل أن تدفع الثمن</div>
      </Cam>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<{d: number}>> = {hook: Hook, shop: Shop, brain: Brain, name: Name, twist: Twist, reveal: Reveal, legit: Legit, payoff: Payoff, outro: Outro};

export const MoneyVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fonts />
    <Scenes timing={timing} map={MAP} xfade={7} />
    <Captions words={timing.words.filter((w) => w.s !== 'outro')} top={1360} rtl strip={stripTashkeel} active={C.white} inactive="#9fb0c2" maxWords={3}
      emph={['مئة', 'الأيسر', 'أرخص', 'فزادت', 'مبيعاته', 'مخفض', 'الأعلى', 'أنت', 'واحد']} emphColor={C.gold}
      style={{fontFamily: AR, fontWeight: 900, fontSize: 68, lineHeight: 1.35, textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)'}} />
    <Vignette strength={0.55} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
