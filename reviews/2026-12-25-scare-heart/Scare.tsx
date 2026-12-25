import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Figure, poses, mixPose} from './v5/Cast';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderScare_scenes.json';

/* WonderSynapse 25 Dec 2026 — "Why a sudden bang makes your heart race".
   One primary mechanism: a startling sound → the brain's alarm (amygdala → hypothalamus) → signal down the spinal cord to the
   adrenal glands on top of the kidneys → adrenaline into the blood → heart beats faster and harder, more blood to muscles, faster
   breathing (fight or flight). Adrenaline is already released, so the pounding lingers after the brain realises it was nothing.
   HOOKTEST symptom (odd date): frame 0 = a Christmas cracker bursting beside a shocked face, x-ray lens on the chest with the heart
   pounding. Key colour: emerald + warm gold string lights (new vs 18–24 Dec). All story scenes new; Focus/Tag/Stamp/Doctor follow
   the BrainFreeze/ColdFingers kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', gold: '#ffd166', amber: '#ffb347', blood: '#e2405a', bloodD: '#7a1830',
  skin: '#e8b48c', sweater: '#c8283f', emerald: '#1f8a66', adr: '#ffe14d'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers (kit pattern) ---------- */
type Cam = {fx: number; fy: number; s: number};
const Focus: React.FC<Cam & {cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 900, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const camAt = (f: number, keys: [number, Cam][]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, A] = keys[i], [b, B] = keys[i + 1];
    if (f <= b) {
      const t = inOut(Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a))));
      return {fx: A.fx + (B.fx - A.fx) * t, fy: A.fy + (B.fy - A.fy) * t, s: A.s + (B.s - A.s) * t};
    }
  }
  return keys[keys.length - 1][1];
};
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number}> = ({y, color, text, o, size = 64}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(10,21,48,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 130, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Racing heart with no trigger,<br />or chest pain? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);

/* heartbeat: rate in beats/s, returns 0..1 pulse */
const beatPulse = (f: number, rate: number, phase = 0) => {
  const p = ((f / FPS) * rate + phase) % 1;
  return Math.exp(-p * 9);
};
/* integrate a changing beat rate so the rhythm doesn't jump when it speeds up */
const beatAcc = (f: number, r0: number, r1: number, a: number, b: number) => {
  // phase = ∫ rate dt with linear ramp a..b
  const t = f / FPS, ta = a / FPS, tb = b / FPS;
  if (t <= ta) return r0 * t;
  if (t <= tb) { const u = t - ta; return r0 * ta + r0 * u + ((r1 - r0) * u * u) / (2 * (tb - ta)); }
  return r0 * ta + ((r0 + r1) / 2) * (tb - ta) + r1 * (t - tb);
};
const pulseFromPhase = (ph: number) => Math.exp(-(ph % 1) * 9);

/* ---------- ROOM: emerald wall, warm string lights, table edge ---------- */
const Room: React.FC<{f: number; dim?: number}> = ({f, dim = 0}) => {
  const bulbs = new Array(11).fill(0);
  const cols = [C.gold, C.coral, C.cyan, C.mint];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 52% 38%, #fff1c9 0%, #7fd6a8 28%, ${C.emerald} 56%, #0d4536 100%)`, filter: dim ? `brightness(${1 - dim * 0.4})` : undefined}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><filter id="bk"><feGaussianBlur stdDeviation="10" /></filter></defs>
        {/* soft bokeh lights far back */}
        {new Array(14).fill(0).map((_, i) => {
          const r = (k: string) => random(`bk${i}${k}`);
          return <circle key={i} cx={r('x') * W} cy={200 + r('y') * 700} r={30 + r('r') * 50} fill={cols[i % 4]} opacity={0.18 + 0.1 * Math.sin(f / 9 + i)} filter="url(#bk)" />;
        })}
        {/* string lights */}
        <path d="M-20 120 Q270 300 540 170 Q810 50 1100 240" stroke="#2b3a2a" strokeWidth={5} fill="none" />
        {bulbs.map((_, i) => {
          const t = i / (bulbs.length - 1);
          const x = -20 + t * 1120;
          const y = t < 0.5 ? 120 + Math.sin(t * 2 * Math.PI) * 110 + t * 100 : 170 + (t - 0.5) * 140 - Math.sin((t - 0.5) * 2 * Math.PI) * 120;
          const on = 0.6 + 0.4 * Math.sin(f / 7 + i * 1.9);
          return (
            <g key={i}>
              <circle cx={x} cy={y + 26} r={36} fill={cols[i % 4]} opacity={0.35 * on} filter="url(#bk)" />
              <ellipse cx={x} cy={y + 26} rx={12} ry={18} fill={cols[i % 4]} opacity={0.6 + 0.4 * on} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
const Table: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
    <rect x={-20} y={1500} width={1120} height={440} fill="#5a2a1c" />
    <rect x={-20} y={1500} width={1120} height={26} fill="#8a4a2c" />
    <ellipse cx={880} cy={1545} rx={170} ry={30} fill="#f4efe6" opacity={0.9} />
    <ellipse cx={880} cy={1540} rx={110} ry={18} fill="#d9d2c4" />
  </svg>
);

/* ---------- CRACKER: two halves fly apart with a burst ---------- */
const Cracker: React.FC<{f: number; at: number; x: number; y: number; s?: number; burst?: boolean}> = ({f, at, x, y, s = 1, burst = true}) => {
  const t = f - at;
  const sep = interpolate(t, [-1, 0, 6, 20], [0, 0.3, 0.6, 0.7], clamp);
  const bo = interpolate(t, [-1, 0, 3, 12], [0, 1, 1, 0], clamp);
  const half = (side: number) => (
    <g transform={`translate(${side * (40 + 170 * sep + 40 * Math.max(0, t - 6))} ${-20 * sep * side}) rotate(${side * 18 * sep})`}>
      <rect x={side > 0 ? 0 : -150} y={-38} width={150} height={76} rx={12} fill={side > 0 ? C.gold : '#e23b4e'} stroke="#7a1a26" strokeWidth={4} />
      <path d={side > 0 ? 'M150 -38 L200 -58 L200 58 L150 38 Z' : 'M-150 -38 L-200 -58 L-200 58 L-150 38 Z'} fill={side > 0 ? '#ffe28a' : '#ff6b7d'} stroke="#7a1a26" strokeWidth={4} />
      <rect x={side > 0 ? 40 : -110} y={-38} width={70} height={76} fill="#ffffff" opacity={0.45} />
    </g>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', pointerEvents: 'none'}}>
      <g transform={`translate(${x} ${y}) scale(${s}) rotate(-95)`}>
        {burst && t >= -1 ? (
          <g opacity={bo}>
            <path d={new Array(16).fill(0).map((_, i) => {
              const a = (i / 16) * Math.PI * 2, r = i % 2 ? 90 : 230 + 30 * Math.sin(i);
              const k = 0.6 + 0.6 * interpolate(t, [0, 6], [0, 1], clamp);
              return `${i ? 'L' : 'M'}${Math.cos(a) * r * k} ${Math.sin(a) * r * k}`;
            }).join(' ') + 'Z'} fill="#fff6c8" stroke={C.gold} strokeWidth={8} />
            <circle r={70} fill="#ffffff" />
          </g>
        ) : null}
        {half(-1)}
        {half(1)}
        {/* confetti */}
        {t >= 0 ? new Array(26).fill(0).map((_, i) => {
          const r = (k: string) => random(`cf${at}${i}${k}`);
          const a = r('a') * Math.PI * 2, sp = 14 + r('s') * 22;
          const px = Math.cos(a) * sp * Math.min(t, 18) + Math.cos(a) * 30;
          const py = Math.sin(a) * sp * Math.min(t, 18) + 0.9 * t * t * 0.5;
          return <rect key={i} x={px} y={py} width={16} height={26} rx={4} fill={[C.gold, '#ffffff', C.coral, C.mint, C.cyan][i % 5]} opacity={interpolate(t, [0, 40, 70], [1, 1, 0], clamp)} transform={`rotate(${t * 12 + i * 37} ${px} ${py})`} />;
        }) : null}
      </g>
    </svg>
  );
};

/* ---------- HEART (front view, person's left = screen right) ---------- */
const HEART = 'M0 -60 C26 -84 70 -72 76 -34 C82 4 58 38 26 66 C12 78 2 88 -4 96 C-20 70 -60 40 -72 8 C-84 -28 -62 -70 -26 -66 C-16 -64 -6 -62 0 -60 Z';
const HeartG: React.FC<{pulse: number; amp?: number; glow?: number}> = ({pulse, amp = 0.08, glow = 0}) => (
  <g transform={`rotate(-18) scale(${1 + amp * pulse})`}>
    {/* great vessels */}
    <path d="M-10 -62 C-14 -110 30 -128 56 -100" stroke="#e85a6e" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M-34 -58 L-40 -112" stroke="#5b7bd6" strokeWidth={20} strokeLinecap="round" />
    {glow > 0 ? <path d={HEART} fill="none" stroke={C.gold} strokeWidth={14} opacity={glow * (0.4 + 0.6 * pulse)} transform="scale(1.3)" /> : null}
    <path d={HEART} fill={C.blood} stroke="#ffd0d8" strokeWidth={5} />
    <path d="M-6 -40 C-2 0 6 40 -2 86" stroke="#ffb3c0" strokeWidth={5} fill="none" opacity={0.7} />
    <ellipse cx={-30} cy={-24} rx={18} ry={26} fill="#ffffff" opacity={0.25} />
  </g>
);

/* ---------- PERSON: face + sweater + x-ray chest lens ---------- */
const Person: React.FC<{f: number; x: number; y: number; size: number; expr: any; to?: any; t?: number; tilt?: number; gaze?: [number, number]; pulse: number; lens?: number; adr?: number; yaw?: number}> = ({f, x, y, size, expr, to, t = 0, tilt = 0, gaze, pulse, lens = 1, adr = 0, yaw = 0}) => {
  const lx = x + size * 0.12, ly = y + size * 0.98, lr = size * 0.27;
  return (
    <>
      <Face x={x} y={y} size={size} expression={expr} to={to} t={t} tilt={tilt} gaze={gaze} yaw={yaw} skin={C.skin} hair="short" hairColor="#3a2416" rim={C.cyan} shirt={C.sweater} />
      {lens > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lens}}>
          <defs>
            <clipPath id="lensC"><circle cx={lx} cy={ly} r={lr} /></clipPath>
            <radialGradient id="lensBg"><stop offset="0" stopColor="#1a3f6e" /><stop offset="1" stopColor="#07172e" /></radialGradient>
          </defs>
          <circle cx={lx} cy={ly} r={lr + 16} fill={C.cyan} opacity={0.25 + 0.3 * pulse} />
          <circle cx={lx} cy={ly} r={lr} fill="url(#lensBg)" />
          <g clipPath="url(#lensC)">
            {/* ribs */}
            {[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M${lx - lr} ${ly + k * lr * 0.38} Q${lx} ${ly + k * lr * 0.38 - lr * 0.25} ${lx + lr} ${ly + k * lr * 0.38}`} stroke="#9fc4e8" strokeWidth={8} fill="none" opacity={0.25} />)}
            {/* adrenaline sparkles in the blood */}
            {adr > 0 ? new Array(14).fill(0).map((_, i) => {
              const r = (k: string) => random(`ad${i}${k}`);
              const px = lx - lr + ((r('x') * 2 * lr + f * (2 + r('s') * 3)) % (2 * lr));
              const py = ly - lr + r('y') * 2 * lr + Math.sin(f / 6 + i) * 10;
              return <circle key={i} cx={px} cy={py} r={7 + r('r') * 6} fill={C.adr} opacity={adr * 0.9} style={{filter: 'drop-shadow(0 0 8px #ffe14d)'}} />;
            }) : null}
            <g transform={`translate(${lx + lr * 0.08} ${ly + lr * 0.05}) scale(${lr / 150})`}>
              <HeartG pulse={pulse} amp={0.16} glow={adr} />
            </g>
          </g>
          <circle cx={lx} cy={ly} r={lr} fill="none" stroke={C.cyan} strokeWidth={8} />
          {/* thump rings */}
          <circle cx={lx} cy={ly} r={lr + 20 + 50 * (1 - pulse)} fill="none" stroke={C.coral} strokeWidth={8} opacity={pulse * 0.9} />
        </svg>
      ) : null}
    </>
  );
};

/* ---------- X-RAY BODY (front view) ---------- */
const BODY = 'M500 410 L580 410 L590 470 L700 500 Q790 520 800 600 L876 1260 Q880 1310 840 1316 Q812 1318 806 1280 L742 760 L730 1200 L640 1240 L440 1240 L350 1200 L338 760 L274 1280 Q268 1318 240 1316 Q200 1310 204 1260 L280 600 Q290 520 380 500 L490 470 Z';
const HEARTP = {x: 575, y: 700};
const AMY = [{x: 500, y: 300}, {x: 580, y: 300}]; // amygdalae, deep, low on each side
const HYPO = {x: 540, y: 316};
const ADR = [{x: 452, y: 1000}, {x: 628, y: 985}]; // adrenals on top of kidneys (person's right kidney a bit lower = screen left)
const KID = [{x: 446, y: 1065}, {x: 634, y: 1050}];
type BodyP = {f: number; ears?: number; amy?: number; hypo?: number; spine?: number; adr?: number; gold?: number; heart?: number; heartAmp?: number; flow?: number; muscles?: number; lungs?: number; lungRate?: number};
const Body: React.FC<BodyP> = ({f, ears = 0, amy = 0, hypo = 0, spine = -1, adr = 0, gold = 0, heart = 0, heartAmp = 0.06, flow = 0, muscles = 0, lungs = 0, lungRate = 0.25}) => {
  const breath = 0.5 + 0.5 * Math.sin((f / FPS) * Math.PI * 2 * lungRate);
  const vessel = (d: string, k: string, w = 16) => (
    <g key={k}>
      <path d={d} stroke={C.bloodD} strokeWidth={w + 6} fill="none" strokeLinecap="round" opacity={0.75} />
      <path d={d} stroke={C.blood} strokeWidth={w} fill="none" strokeLinecap="round" />
      {flow > 0 ? <path d={d} stroke="#ffe2d6" strokeWidth={Math.max(3, w * 0.45)} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="30 110" strokeDashoffset={-((f * (6 + 16 * flow)) % 1000)} opacity={0.4 + 0.5 * flow} /> : null}
      {gold > 0 ? <path d={d} stroke={C.adr} strokeWidth={Math.max(4, w * 0.5)} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * gold} 1000`} opacity={0.95} style={{filter: 'drop-shadow(0 0 8px #ffe14d)'}} /> : null}
    </g>
  );
  const V = {
    armL: 'M560 640 Q450 560 360 600 Q300 660 285 880 Q270 1080 250 1270',
    armR: 'M590 640 Q680 560 730 600 Q780 660 795 880 Q810 1080 830 1270',
    head: 'M570 640 Q560 520 540 420 Q530 360 520 330',
    torso: 'M580 760 Q560 900 560 1050 Q556 1150 520 1220',
    legs: 'M520 1220 Q470 1235 450 1240 M560 1220 Q610 1235 630 1240',
  };
  // spine signal position (0..1 down the cord)
  const cordY0 = 340, cordY1 = 1130;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <radialGradient id="brainG" cx="0.5" cy="0.45"><stop offset="0" stopColor="#f6c2d4" /><stop offset="1" stopColor="#b8749a" /></radialGradient>
        <filter id="b10"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      {/* silhouette */}
      <g fill="#16305f" stroke={C.cyan} strokeWidth={7} opacity={0.97}>
        <circle cx={540} cy={290} r={124} />
        <path d={BODY} />
      </g>
      {/* ears */}
      <ellipse cx={414} cy={300} rx={18} ry={34} fill="#16305f" stroke={C.cyan} strokeWidth={6} />
      <ellipse cx={666} cy={300} rx={18} ry={34} fill="#16305f" stroke={C.cyan} strokeWidth={6} />
      {/* lungs */}
      <g opacity={0.55 + 0.45 * lungs}>
        {[-1, 1].map((s) => (
          <path key={s} transform={`translate(${540 + s * 112} 760) scale(${(1 + 0.1 * breath * lungs) * s} ${1 + 0.1 * breath * lungs})`}
            d="M-20 -230 C-90 -210 -120 -80 -120 60 C-120 150 -80 190 -30 170 C0 150 10 60 10 -60 C10 -150 0 -230 -20 -230 Z" fill="#5f8fd6" opacity={0.45} stroke="#a9ccff" strokeWidth={4} />
        ))}
      </g>
      {/* vessels */}
      {vessel(V.armL, 'al')}{vessel(V.armR, 'ar')}{vessel(V.head, 'hd', 14)}{vessel(V.torso, 'to', 20)}
      {/* muscles glow (arms + thighs) */}
      {muscles > 0 ? [[285, 900], [795, 900], [470, 1180], [610, 1180]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={i < 2 ? 46 : 70} ry={i < 2 ? 150 : 60} fill="#ff4d5e" opacity={muscles * (0.45 + 0.25 * Math.sin(f / 3 + i))} filter="url(#b10)" />
      )) : null}
      {/* brain */}
      <ellipse cx={540} cy={265} rx={98} ry={86} fill="url(#brainG)" opacity={0.92} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${462 + i * 8} ${225 + i * 22} Q${540} ${205 + i * 22} ${618 - i * 8} ${225 + i * 22}`} stroke="#8e4f74" strokeWidth={4} fill="none" opacity={0.5} />)}
      {/* brainstem + spinal cord */}
      <path d={`M540 330 L540 ${cordY1}`} stroke="#f3d9a8" strokeWidth={18} strokeLinecap="round" opacity={0.9} />
      {/* vertebrae ticks */}
      {new Array(17).fill(0).map((_, i) => <rect key={i} x={518} y={420 + i * 42} width={44} height={14} rx={5} fill="#c9d6e8" opacity={0.35} />)}
      {/* kidneys + adrenal glands */}
      {KID.map((k, i) => (
        <g key={'k' + i}>
          <path transform={`translate(${k.x} ${k.y}) scale(${i ? -1 : 1} 1)`} d="M10 -62 C-40 -66 -56 -20 -52 10 C-48 50 -20 70 12 62 C30 56 26 30 14 18 C4 8 4 -8 14 -18 C26 -30 34 -58 10 -62 Z" fill="#a8455a" stroke="#ffb3c0" strokeWidth={4} />
        </g>
      ))}
      {ADR.map((a, i) => (
        <g key={'a' + i}>
          <circle cx={a.x} cy={a.y} r={40 + 20 * adr} fill={C.adr} opacity={adr * 0.5} filter="url(#b10)" />
          <path transform={`translate(${a.x} ${a.y}) scale(${(1 + 0.12 * adr * Math.max(0, Math.sin(f / 3))) * (i ? -1 : 1)} 1)`} d="M-30 14 C-28 -10 -10 -30 8 -26 C24 -22 32 0 30 14 Z" fill={adr > 0 ? '#ffd23f' : '#d9a441'} stroke="#fff3b0" strokeWidth={4} />
        </g>
      ))}
      {/* nerve route: hypothalamus → down the cord → branches to the adrenals */}
      {spine >= 0 ? (() => {
        const sy = cordY0 + (cordY1 - cordY0 - 180) * Math.min(1, spine / 0.8);
        const br = interpolate(spine, [0.8, 1], [0, 1], clamp);
        return (
          <g>
            <path d={`M540 ${cordY0} L540 ${sy}`} stroke={C.coral} strokeWidth={10} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px #ff6b6b)'}} />
            {br > 0 ? ADR.map((a, i) => <path key={i} d={`M540 ${cordY1 - 180} Q${(540 + a.x) / 2} ${a.y - 20} ${540 + (a.x - 540) * br} ${cordY1 - 180 + (a.y - (cordY1 - 180)) * br}`} stroke={C.coral} strokeWidth={8} fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px #ff6b6b)'}} />) : null}
            {spine < 0.8 ? <circle cx={540} cy={sy} r={20} fill="#ffffff" style={{filter: 'drop-shadow(0 0 16px #ff6b6b)'}} /> : null}
          </g>
        );
      })() : null}
      {/* sound into ears → alarm */}
      {ears > 0 ? [-1, 1].map((s) => {
        const ex = 540 + s * 130;
        return (
          <g key={s}>
            {[0, 1, 2].map((i) => {
              const r = ((f * 6 + i * 40) % 120) + 20;
              return <path key={i} d={`M${ex + s * (r + 30)} ${300 - r * 0.6} Q${ex + s * (r + 50)} 300 ${ex + s * (r + 30)} ${300 + r * 0.6}`} stroke="#ffffff" strokeWidth={8} fill="none" opacity={ears * interpolate(r, [20, 60, 140], [0, 1, 0], clamp)} strokeLinecap="round" />;
            })}
            <path d={`M${ex} 300 L${AMY[s > 0 ? 1 : 0].x} ${AMY[s > 0 ? 1 : 0].y}`} stroke="#ffffff" strokeWidth={6} strokeDasharray="10 10" strokeDashoffset={f * -3} opacity={ears * 0.8} />
          </g>
        );
      }) : null}
      {AMY.map((a, i) => (
        <g key={'am' + i}>
          {amy > 0 ? [0, 1].map((k) => <circle key={k} cx={a.x} cy={a.y} r={18 + ((f * 2 + k * 20) % 40)} fill="none" stroke={C.coral} strokeWidth={5} opacity={amy * (1 - ((f * 2 + k * 20) % 40) / 40)} />) : null}
          <ellipse cx={a.x} cy={a.y} rx={13} ry={9} fill={amy > 0 ? C.coral : '#8e4f74'} opacity={0.6 + 0.4 * amy} transform={`rotate(${i ? -30 : 30} ${a.x} ${a.y})`} />
        </g>
      ))}
      {hypo > 0 ? <circle cx={HYPO.x} cy={HYPO.y} r={14} fill={C.gold} opacity={hypo} style={{filter: 'drop-shadow(0 0 12px #ffd166)'}} /> : null}
      {/* heart */}
      <g transform={`translate(${HEARTP.x} ${HEARTP.y})`}><HeartG pulse={heart} amp={heartAmp} glow={gold > 0.5 ? (gold - 0.5) * 2 : 0} /></g>
    </svg>
  );
};

/* ===== 1. HOOK — cracker bursts, shocked face, chest lens pounding ===== */
const HOOK_FACE = {x: 610, y: 720, size: 620};
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ph = beatAcc(f, 2.2, 2.6, 0, 60);
  return (
    <AbsoluteFill>
      <Room f={f} />
      <KeyLight cx={600} cy={760} strength={0.35} color="255,240,210" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [32, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 600, fy: 1060, s: 1.12}]])} cy={960}>
      <Hit f={f} at={0} amp={14} zoom={0.05}>
        <Person f={f} {...HOOK_FACE} expr="shock" to="fear" t={lerp(f, [30, 60], [0, 0.5])} tilt={-5} gaze={[lerp(f, [26, 40], [-0.5, 0.1]), lerp(f, [26, 40], [0.05, 0.7])]} pulse={pulseFromPhase(ph)} />
        <Cracker f={f} at={-2} x={175} y={1180} s={1.25} />
      </Hit>
      </Focus>
      <Table />
      <Flash f={f} at={-3} peak={0.3} dur={5} />
      <HookTitle words={['ONE', 'BANG.', 'HEART', 'RACING']} f={f} at={0} y={230} size={120} accentWords={[2, 3]} accent={C.coral} />
    </AbsoluteFill>
  );
};

/* ===== 2. ALARM — whip into the x-ray body at the head: sound enters the ears, the alarm fires ===== */
const Alarm: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ears = wf('alarm', 'ears');
  const alarm = wf('alarm', 'alarm');
  const cam = camAt(f, [[0, {fx: 540, fy: 330, s: 2.6}], [d, {fx: 540, fy: 320, s: 2.3}]]);
  return (
    <AbsoluteFill style={{background: '#0b1c3a'}}>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <LabBg />
        <Hit f={f} at={alarm} amp={10} zoom={0.04}>
          <Focus {...cam} cy={860}>
            <Body f={f} ears={lerp(f, [ears - 10, ears], [0, 1]) * lerp(f, [alarm + 10, alarm + 24], [1, 0.3])} amy={lerp(f, [alarm - 2, alarm + 4], [0, 1])} hypo={lerp(f, [alarm + 12, alarm + 20], [0, 1])} heart={beatPulse(f, 2.6)} />
          </Focus>
        </Hit>
        <Flash f={f} at={alarm} color="#ff9a9a" peak={0.25} dur={6} />
      </div>
      <Tag y={300} color={C.coral} text="BRAIN ALARM" o={lerp(f, [alarm, alarm + 6], [0, 1])} size={72} />
    </AbsoluteFill>
  );
};
const LabBg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #2a6f8a 0%, #143c5e 48%, #0a1c38 92%)'}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={C.cyan} strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={C.cyan} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ===== 3. SPINE — one continuous camera travel down the cord to the glands on the kidneys ===== */
const Spine: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sh = wf('spine', 'shoots');
  const gl = wf('spine', 'glands');
  const kid = wf('spine', 'kidneys');
  const sp = interpolate(f, [sh - 4, gl], [0, 1], {...clamp, easing: inOut});
  const sy = 340 + (1130 - 340 - 180) * Math.min(1, sp / 0.8);
  const cam = camAt(f, [[0, {fx: 540, fy: 330, s: 2.3}], [sh, {fx: 540, fy: 360, s: 2.2}], [gl, {fx: 540, fy: 1000, s: 2.1}], [d, {fx: 540, fy: 1010, s: 2.25}]]);
  const camY = f < gl ? Math.max(cam.fy, sy - 40) : cam.fy;
  return (
    <AbsoluteFill>
      <LabBg />
      <Focus fx={cam.fx} fy={camY} s={cam.s} cy={900}>
        <Body f={f} amy={0.6} hypo={1} spine={sp} adr={lerp(f, [gl, gl + 8], [0, 0.6])} heart={beatPulse(f, 2.6)} />
      </Focus>
      <Tag y={1380} color={C.gold} text="ON TOP OF THE KIDNEYS" o={lerp(f, [kid - 4, kid + 4], [0, 1])} size={62} />
      <Tag y={300} color={C.coral} text="SPINAL CORD" o={lerp(f, [sh, sh + 6], [0, 1]) * lerp(f, [gl - 6, gl], [1, 0])} size={68} />
    </AbsoluteFill>
  );
};

/* ===== 4. FLOOD — the glands squirt adrenaline; it races up the bloodstream ===== */
const Flood: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fl = wf('flood', 'flood');
  const ad = wf('flood', 'adrenaline');
  const gold = lerp(f, [fl, d], [0, 0.85]);
  const cam = camAt(f, [[0, {fx: 540, fy: 1010, s: 2.25}], [fl + 4, {fx: 540, fy: 990, s: 2.6}], [d, {fx: 545, fy: 820, s: 1.5}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={fl} amp={8} zoom={0.03}>
        <Focus {...cam} cy={900}>
          <Body f={f} amy={0.4} hypo={0.6} spine={1} adr={1} gold={gold} flow={0.3} heart={beatPulse(f, 2.8)} />
          {/* droplets bursting out of both glands */}
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
            {ADR.map((a, i) => new Array(10).fill(0).map((_, k) => {
              const t = f - fl - k * 2;
              if (t < 0) return null;
              const r = (s: string) => random(`dr${i}${k}${s}`);
              const ang = -Math.PI / 2 + (r('a') - 0.5) * 2.2;
              const dist = Math.min(t, 24) * (3 + r('s') * 3);
              return <circle key={i + '-' + k} cx={a.x + Math.cos(ang) * dist} cy={a.y + Math.sin(ang) * dist} r={9} fill={C.adr} opacity={interpolate(t, [0, 20, 30], [1, 1, 0], clamp)} style={{filter: 'drop-shadow(0 0 8px #ffe14d)'}} />;
            }))}
          </svg>
        </Focus>
      </Hit>
      <Stamp f={f} at={ad - 2} text="ADRENALINE" color={C.adr} y={300} size={112} />
    </AbsoluteFill>
  );
};

/* ===== 5. QUESTION — whole body lit gold: why go all-in? ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const all = wf('question', 'all-in');
  return (
    <AbsoluteFill>
      <LabBg />
      <Focus {...camAt(f, [[0, {fx: 545, fy: 820, s: 1.5}], [d, {fx: 545, fy: 800, s: 1.28}]])} cy={930}>
        <Body f={f} amy={0.3} hypo={0.4} spine={1} adr={0.8} gold={lerp(f, [0, 20], [0.85, 1])} flow={0.4} heart={beatPulse(f, 2.9)} />
      </Focus>
      <Stamp f={f} at={all - 2} text="ALL-IN?" color="#ffffff" y={250} size={140} />
    </AbsoluteFill>
  );
};

/* ===== 6. REVEAL — push to the heart: faster and harder; blood to the muscles ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fa = wf('reveal', 'faster');
  const ha = wf('reveal', 'harder');
  const mu = wf('reveal', 'muscles');
  const ph = beatAcc(f, 2.4, 3.4, fa - 6, fa + 10);
  const amp = lerp(f, [ha - 4, ha + 6], [0.08, 0.2]);
  const cam = camAt(f, [[0, {fx: 570, fy: 700, s: 2.8}], [mu - 18, {fx: 570, fy: 700, s: 3.0}], [mu + 6, {fx: 545, fy: 860, s: 1.35}], [d, {fx: 545, fy: 860, s: 1.3}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={ha} amp={10} zoom={0.04}>
        <Focus {...cam} cy={900}>
          <Body f={f} gold={1} adr={0.4} flow={lerp(f, [fa, mu], [0.4, 1])} heart={pulseFromPhase(ph)} heartAmp={amp} muscles={lerp(f, [mu - 2, mu + 10], [0, 1])} />
        </Focus>
      </Hit>
      <Tag y={300} color={C.coral} text="FASTER" o={lerp(f, [fa - 2, fa + 4], [0, 1]) * lerp(f, [ha - 4, ha], [1, 0])} size={84} />
      <Tag y={300} color={C.coral} text="HARDER" o={lerp(f, [ha - 2, ha + 4], [0, 1]) * lerp(f, [mu - 6, mu - 2], [1, 0])} size={84} />
      <Tag y={300} color={C.mint} text="BLOOD → MUSCLES" o={lerp(f, [mu, mu + 6], [0, 1])} size={66} />
    </AbsoluteFill>
  );
};

/* ===== 7. READY — lungs pump fast, then the person snaps into a run-or-fight stance ===== */
const Ready: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = wf('ready', 'breathe');
  const body = wf('ready', 'body');
  const run = wf('ready', 'run');
  const fight = wf('ready', 'fight');
  const toFig = body - 2;
  return (
    <AbsoluteFill>
      {f < toFig ? (
        <>
          <LabBg />
          <Focus {...camAt(f, [[0, {fx: 545, fy: 860, s: 1.3}], [toFig, {fx: 545, fy: 760, s: 1.6}]])} cy={900}>
            <Body f={f} gold={1} adr={0.3} flow={1} muscles={0.8} lungs={lerp(f, [br - 4, br + 4], [0.3, 1])} lungRate={lerp(f, [br - 4, br + 6], [0.4, 1.4])} heart={beatPulse(f, 3.3)} heartAmp={0.18} />
          </Focus>
          <Tag y={300} color={C.cyan} text="BREATHING FASTER" o={lerp(f, [br, br + 6], [0, 1])} size={66} />
        </>
      ) : (
        <div style={{position: 'absolute', inset: 0, ...whip(f, toFig, -1)}}>
          <Room f={f} />
          <Table />
          <Figure x={540} y={1460} s={2.3} pose={mixPose(poses.stand(f), f < fight - 4 ? poses.run(f / 3, 0.55) : {lean: 6, hips: [14, -12], knees: [22, 22], sh: [48, 38], el: [125, 125]}, lerp(f, [run - 6, run + 4], [0, 1]))}
            outfit={{kind: 'shirt', top: C.sweater, bottom: '#2b3550', shoes: '#1b1b1b'}}
            look={{skin: C.skin, hair: 'short', hairColor: '#3a2416', rim: C.cyan}}
            face={{expression: 'fear', to: 'determined', t: lerp(f, [fight - 6, fight + 4], [0, 1])}} glow="rgba(255,236,190,0.45)" />
          <Stamp f={f} at={run - 2} text="RUN" color={C.coral} y={130} size={150} until={fight - 2} />
          <Stamp f={f} at={fight - 2} text="OR FIGHT" color={C.gold} y={130} size={140} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ===== 8. CATCH — back in the room: it was just a cracker (paper crown, joke slip) ===== */
const Catch: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('catch', 'cracker');
  const catchup = wf('catch', 'catches');
  return (
    <AbsoluteFill>
      <Room f={f} />
      <KeyLight cx={600} cy={760} strength={0.3} color="255,240,210" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 980, s: 1.0}], [d, {fx: 520, fy: 1000, s: 1.06}]])}>
        <Person f={f} x={640} y={720} size={560} expr="fear" to="relief" t={lerp(f, [catchup, cr + 6], [0, 1])} tilt={4} gaze={[lerp(f, [catchup - 4, catchup + 6], [0, -0.6]), 0.6]} pulse={beatPulse(f, 3.0)} adr={0.6} />
        {/* the spent cracker on the table, crown and joke slip */}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <g transform="translate(330 1430) rotate(-8)">
            <rect x={-180} y={-30} width={140} height={60} rx={10} fill="#e23b4e" stroke="#7a1a26" strokeWidth={4} />
            <rect x={30} y={-26} width={140} height={60} rx={10} fill={C.gold} stroke="#7a1a26" strokeWidth={4} transform="rotate(14)" />
            <path d="M-120 -120 L-90 -170 L-60 -125 L-30 -175 L0 -125 L30 -170 L60 -120 Z" fill={C.mint} stroke="#1f6b52" strokeWidth={4} />
            <rect x={-40} y={40} width={150} height={60} rx={4} fill="#ffffff" transform="rotate(6)" />
            {[0, 1, 2].map((i) => <rect key={i} x={-26} y={54 + i * 14} width={110 - i * 20} height={6} fill="#9aa5b8" transform="rotate(6)" />)}
          </g>
        </svg>
      </Focus>
      <Table />
      <Stamp f={f} at={cr - 2} text="JUST A CRACKER" color="#ffffff" y={250} size={96} />
    </AbsoluteFill>
  );
};

/* ===== 9. LINGER — calm face, but the lens still pounds and adrenaline still glitters in the blood ===== */
const Linger: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const al = wf('linger', 'already');
  const po = wf('linger', 'pounding');
  const cam = camAt(f, [[0, {fx: 600, fy: 960, s: 1.0}], [po - 10, {fx: 680, fy: 1080, s: 1.25}], [d, {fx: 690, fy: 1090, s: 1.3}]]);
  return (
    <AbsoluteFill>
      <Room f={f} dim={0.15} />
      <Focus {...cam} cy={1000}>
        <Person f={f} x={640} y={720} size={560} expr="relief" to="worry" t={lerp(f, [po - 6, po + 8], [0, 0.7])} tilt={2} gaze={[0.1, 0.8]} pulse={beatPulse(f, 2.7)} adr={lerp(f, [al - 4, al + 8], [0.6, 1])} />
      </Focus>
      <Table />
      <Tag y={1440} color={C.adr} text="STILL IN YOUR BLOOD" o={lerp(f, [al, al + 6], [0, 1])} size={64} />
    </AbsoluteFill>
  );
};

/* ===== 10. PAYOFF — the trade: a false alarm vs a missed danger ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cr = wf('payoff', 'cracker');
  const dg = wf('payoff', 'danger');
  const card = (x: number, title: string, sub: string, color: string, o: number, icon: React.ReactNode) => (
    <div style={{position: 'absolute', left: x, top: 560, width: 470, height: 640, borderRadius: 30, background: 'rgba(10,21,48,0.92)', border: `6px solid ${color}`, opacity: o, scale: String(0.9 + 0.1 * o), boxShadow: `0 0 40px ${color}`}}>
      <svg width={440} height={330} style={{position: 'absolute', top: 40}}>{icon}</svg>
      <div style={{position: 'absolute', top: 390, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 52, color, whiteSpace: 'nowrap'}}>{title}</div>
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff'}}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <LabBg />
      {card(45, 'FALSE ALARM', 'shaky minutes', C.gold, lerp(f, [wf('payoff', 'panic') - 6, wf('payoff', 'panic') + 2], [0, 1]), (
        <g transform="translate(220 170) rotate(-14)">
          <rect x={-150} y={-38} width={140} height={76} rx={12} fill="#e23b4e" stroke="#7a1a26" strokeWidth={4} />
          <rect x={10} y={-38} width={140} height={76} rx={12} fill={C.gold} stroke="#7a1a26" strokeWidth={4} />
          <circle r={26} fill="#fff6c8" />
        </g>
      ))}
      {card(565, 'MISSED', 'real danger', C.coral, lerp(f, [wf('payoff', 'miss') - 4, wf('payoff', 'miss') + 4], [0, 1]), (
        <g transform="translate(220 175)">
          <path d="M0 -130 L130 100 L-130 100 Z" fill="none" stroke={C.coral} strokeWidth={18} strokeLinejoin="round" />
          <rect x={-10} y={-50} width={20} height={90} rx={8} fill={C.coral} />
          <circle cy={70} r={12} fill={C.coral} />
        </g>
      ))}
      <Tag y={1340} color={C.mint} text="BETTER SAFE" o={lerp(f, [dg + 2, dg + 8], [0, 1])} size={72} />
      <Doctor o={lerp(f, [0, 10], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — frame-0 framing again: another bang, the heart jumps again ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bang = wf('loop', 'bang');
  const run = wf('loop', 'run');
  const ph = f < bang ? beatAcc(f, 1.6, 1.6, 0, 1) : beatAcc(f, 1.6, 2.8, bang, bang + 10);
  return (
    <AbsoluteFill>
      <Room f={f} />
      <KeyLight cx={600} cy={760} strength={0.35} color="255,240,210" />
      <Hit f={f} at={bang} amp={14} zoom={0.05}>
        <Person f={f} {...HOOK_FACE} expr="relief" to="shock" t={lerp(f, [bang - 1, bang + 3], [0, 1])} tilt={-5} gaze={[-0.5, 0.05]} pulse={pulseFromPhase(ph)} adr={lerp(f, [bang, bang + 10], [0, 0.8])} />
        <Cracker f={f} at={bang} x={175} y={1180} s={1.25} />
      </Hit>
      <Table />
      <Flash f={f} at={bang} peak={0.3} dur={5} />
      <Doctor o={1} />
      <Tag y={1490} color={C.coral} text="READY TO RUN" o={lerp(f, [run - 6, run], [0, 1])} size={54} />
      <Footer o={lerp(f, [run, run + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const ScareVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, alarm: Alarm, spine: Spine, flood: Flood, question: Question, reveal: Reveal, ready: Ready, catch: Catch, linger: Linger, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['bang', 'heart', 'racing', 'alarm', 'spinal', 'glands', 'kidneys', 'adrenaline', 'faster', 'harder', 'muscles', 'run', 'fight', 'cracker', 'pounding', 'danger']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
    <Vignette strength={0.18} />
  </AbsoluteFill>
);
export const scareFrames = Math.ceil((timing.duration + TAIL) * FPS);
