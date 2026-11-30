import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/wonderear_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', air: '#bff6ff', skin: '#7fb3c9', wall: '#ff9aa8', amber: '#ffd27a'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- shared pieces (Bg / Focus / Tag pattern from the 27–29 Nov WonderSynapse kit) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #134a63 0%, ${C.ink} 42%, ${C.bg} 82%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 800) + c.s * (y - c.fy)];

const Tag: React.FC<{x: number; y: number; color: string; text: string; o: number; size?: number}> = ({x, y, color, text, o, size = 46}) => (
  <div style={{position: 'absolute', left: x, top: y - 34, opacity: o, scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '6px 18px', border: `4px solid ${color}`, borderRadius: 14, background: 'rgba(6,18,31,0.82)', boxShadow: `0 0 22px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>
);

/** HUD callout: dot on the anatomy point (screen coords), thin line to a label. */
const Callout: React.FC<{p: number[]; lx: number; ly: number; text: string; color: string; o: number; size?: number; right?: boolean}> = ({p, lx, ly, text, color, o, size = 40, right = false}) => (
  <>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
      <circle cx={p[0]} cy={p[1]} r={10} fill={color} />
      <circle cx={p[0]} cy={p[1]} r={20} fill="none" stroke={color} strokeWidth={3} />
      <polyline points={`${p[0]},${p[1]} ${lx},${ly} ${lx + (right ? -60 : 60)},${ly}`} fill="none" stroke={color} strokeWidth={3} />
    </svg>
    <div style={{position: 'absolute', [right ? 'right' : 'left']: right ? W - lx + 70 : lx + 70, top: ly - size * 0.75, opacity: o, fontFamily: sora, fontWeight: 800, fontSize: size, letterSpacing: 2, color, textShadow: `0 0 18px ${color}, 0 2px 0 #000`, whiteSpace: 'nowrap'}}>{text}</div>
  </>
);

const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 180, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', padding: '14px 10px', borderRadius: 18, background: 'rgba(6,18,31,0.85)', border: `2px solid ${C.cyan}`, opacity: o}}>
    Ear pain that won't settle? Talk to a doctor.
  </div>
);

/* ---------- plane window (screen space) : clouds drift UP = the plane is coming down ---------- */
const Window: React.FC<{f: number; o?: number; x?: number; y?: number; s?: number; descend?: number}> = ({f, o = 1, x = 640, y = 150, s = 1, descend = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 330 * s, height: 470 * s, borderRadius: 160 * s, overflow: 'hidden', opacity: o, border: `${14 * s}px solid #22445a`, boxShadow: '0 0 40px rgba(56,225,255,0.25), inset 0 0 40px rgba(0,0,0,0.6)', background: 'linear-gradient(180deg, #5fb0d6 0%, #a9dcf0 60%, #e6f6ff 100%)'}}>
    {new Array(7).fill(0).map((_, i) => {
      const r = (k: string) => random(`cl-${i}-${k}`);
      const yy = ((r('y') * 700 - f * (2.2 + r('s') * 2) * descend) % 700 + 700) % 700 - 120;
      return <div key={i} style={{position: 'absolute', left: (r('x') * 260 - 60) * s, top: yy * s, width: (140 + r('w') * 140) * s, height: (50 + r('h') * 40) * s, borderRadius: 60 * s, background: 'rgba(255,255,255,0.9)', filter: `blur(${6 * s}px)`}} />;
    })}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: -10 * s, height: 120 * s, background: 'linear-gradient(180deg, rgba(60,110,80,0) 0%, rgba(60,110,80,0.8) 100%)', translate: `0 ${(1 - Math.min(1, f / 600)) * 80 * s}px`}} />
  </div>
);

/* ---------- the anatomy: front (coronal) view, viewer's left = the person's right ear ---------- */
// tube: quadratic bezier from the middle ear down and in to the back of the nose (nasopharynx, midline)
const T0 = [428, 532], T1 = [478, 612], T2 = [560, 646];
const bz = (t: number) => [(1 - t) ** 2 * T0[0] + 2 * (1 - t) * t * T1[0] + t * t * T2[0], (1 - t) ** 2 * T0[1] + 2 * (1 - t) * t * T1[1] + t * t * T2[1]];
const TUBE = `M${T0} Q${T1} ${T2}`;
const HEAD = 'M560 70 C740 70 850 210 856 400 C860 470 858 520 846 560 C830 660 790 760 700 830 C650 868 610 880 560 880 C510 880 470 868 420 830 C330 760 290 660 274 560 C262 520 260 470 264 400 C270 210 380 70 560 70 Z';
const NECK = 'M450 850 L440 1000 M670 850 L680 1000';

type EarP = {f: number; drum?: number; air?: number; push?: number; open?: number; flow?: number; swell?: number; muscle?: number; waves?: number; muffle?: number; yawn?: number; swallow?: number; head?: number; glowTube?: number; pain?: number; balance?: number};
const Ear: React.FC<EarP> = ({f, drum = 0, air = 0.4, push = 0, open = 0, flow = 0, swell = 0, muscle = 0, waves = 0, muffle = 0, yawn = 0, swallow = -1, head = 1, glowTube = 0, pain = 0, balance = 0}) => {
  const dx = 366 + drum * 34; // eardrum bows inward (towards the middle ear) as drum -> 1
  const DRUM = `M366 452 Q${dx} 500 366 548`;
  const lumen = 2 + open * 11;
  const wallW = 20 + swell * 16;
  return (
    <svg width={1000} height={1000} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="eg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <radialGradient id="hd" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#1d5d78" stopOpacity={0.35} /><stop offset="100%" stopColor="#0b2a3a" stopOpacity={0.15} /></radialGradient>
      </defs>
      {/* transparent head + neck */}
      <g opacity={head}>
        <path d={HEAD} fill="url(#hd)" stroke={C.cyan} strokeWidth={4} opacity={0.85} />
        <path d={NECK} stroke={C.cyan} strokeWidth={4} opacity={0.6} fill="none" />
        {/* right ear (viewer's left) and left ear */}
        <path d="M276 430 C220 400 200 470 214 520 C226 566 250 590 280 586" fill="#123b50" stroke={C.cyan} strokeWidth={4} />
        <path d="M844 430 C900 400 920 470 906 520 C894 566 870 590 840 586" fill="#123b50" stroke={C.cyan} strokeWidth={4} opacity={0.7} />
        {/* eyes, nose, mouth (simple, faint) */}
        <ellipse cx={470} cy={430} rx={40} ry={16} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.5} />
        <ellipse cx={650} cy={430} rx={40} ry={16} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.5} />
        <path d="M560 470 L540 600 Q560 616 580 600" fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.5} />
        <ellipse cx={560} cy={720} rx={60} ry={6 + yawn * 46} fill="#04101c" stroke={C.cyan} strokeWidth={3} opacity={0.75} />
        {/* nasal cavity + nasopharynx (midline, behind the nose) */}
        <path d="M536 500 L520 640 Q560 668 600 640 L584 500 Q560 488 536 500 Z" fill="#0d3346" stroke={C.mint} strokeWidth={2.5} opacity={0.55} />
        {/* swallow ripple travelling down the throat */}
        {swallow >= 0 && swallow <= 1 && <ellipse cx={560} cy={780 + swallow * 200} rx={50} ry={14} fill="none" stroke={C.mint} strokeWidth={5} opacity={Math.sin(swallow * Math.PI)} filter="url(#eg)" />}
      </g>
      {/* skull bone around the ear */}
      <path d="M300 430 L460 420 L500 470 L500 560 L450 590 L300 580 Z" fill="#1a3a52" opacity={0.55} />
      {/* ear canal */}
      <path d="M214 470 L366 452 L366 548 L214 528 Z" fill="#071a28" stroke={C.skin} strokeWidth={3} />
      {/* sound waves entering the canal (muffled = they fade and smear before the drum) */}
      {waves > 0 && [0, 1, 2, 3].map((k) => {
        const p = ((f / 24 + k / 4) % 1);
        const x = 150 + p * 210;
        const o = waves * (1 - p * muffle * 1.1) * Math.sin(p * Math.PI);
        return <path key={k} d={`M${x} ${470 - 22} Q${x + 18} 500 ${x} ${530 + 22}`} stroke={C.air} strokeWidth={6 - muffle * 3} fill="none" opacity={Math.max(0, o)} style={{filter: muffle > 0.3 ? `blur(${muffle * 3}px)` : undefined}} />;
      })}
      {/* outside air pushing in (pressure arrows) */}
      {push > 0 && [0, 1, 2].map((k) => {
        const p = ((f / 20 + k / 3) % 1);
        return <g key={k} opacity={push * Math.sin(p * Math.PI)}><path d={`M${232 + p * 90} ${478 + k * 22} l40 0 m-14 -12 l14 12 l-14 12`} stroke={C.coral} strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
      })}
      {/* middle ear: the air pocket */}
      <path d="M366 448 Q400 430 440 444 Q470 470 462 520 Q452 548 428 552 L366 552 Z" fill="#0a3550" stroke={C.cyan} strokeWidth={3} />
      {new Array(14).fill(0).map((_, i) => {
        const r = (k: string) => random(`air-${i}-${k}`);
        const x = 378 + r('x') * 70 + Math.sin(f / 9 + i) * 4 - drum * 6;
        const y = 460 + r('y') * 80 + Math.cos(f / 11 + i) * 4;
        return <circle key={i} cx={x} cy={y} r={3 + r('r') * 3} fill={C.air} opacity={air * (0.5 + 0.5 * Math.sin(f / 7 + i))} />;
      })}
      {/* ossicles (tiny chain) and cochlea */}
      <path d="M372 470 L392 478 L410 470 L424 488 L440 482" stroke={C.bone} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d="M498 500 m-26 0 a26 26 0 1 0 52 0 a19 19 0 1 0 -38 0 a12 12 0 1 0 24 0 a6 6 0 1 0 -12 0" stroke={C.bone} strokeWidth={5} fill="none" opacity={0.7} />
      {/* eardrum */}
      <path d={DRUM} stroke={pain > 0 ? C.coral : C.amber} strokeWidth={9} fill="none" strokeLinecap="round" filter="url(#eg)" />
      {pain > 0 && [0, 8].map((k) => { const p = ((f + k) % 16) / 16; return <circle key={k} cx={dx} cy={500} r={20 + p * 70} fill="none" stroke={C.coral} strokeWidth={6 * (1 - p)} opacity={pain * (1 - p)} />; })}
      {/* Eustachian tube: wall + lumen */}
      <path d={TUBE} stroke={swell > 0 ? '#ff8a8a' : C.wall} strokeWidth={wallW} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={TUBE} stroke="#04101c" strokeWidth={lumen} fill="none" strokeLinecap="round" />
      {glowTube > 0 && <path d={TUBE} stroke={C.mint} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${glowTube} 1`} filter="url(#eg)" />}
      {/* the small muscle beside the tube (contracts to pull it open) */}
      <path d={`M${506 - muscle * 4} ${612 + muscle * 6} Q${530} ${660 + muscle * 10} ${556 - muscle * 8} ${720 - muscle * 22}`} stroke={C.coral} strokeWidth={7 + muscle * 5} fill="none" strokeLinecap="round" opacity={0.3 + muscle * 0.7} filter={muscle > 0.2 ? 'url(#eg)' : undefined} />
      {/* air rushing up the tube into the middle ear */}
      {flow > 0 && new Array(10).fill(0).map((_, i) => {
        const p = 1 - (((f / 14) + i / 10) % 1);
        const [x, y] = bz(p);
        return <circle key={i} cx={x} cy={y} r={5} fill={C.air} opacity={flow * Math.sin((1 - p) * Math.PI)} filter="url(#eg)" />;
      })}
      {/* balance arrows (equal pressure both sides of the drum) */}
      {balance > 0 && <g opacity={balance}>
        <path d="M300 500 l40 0 m-12 -10 l12 10 l-12 10" stroke={C.mint} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M430 500 l-40 0 m12 -10 l-12 10 l12 10" stroke={C.mint} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>}
    </svg>
  );
};

const PopBurst: React.FC<{f: number; at: number; p: number[]; color?: string; big?: boolean}> = ({f, at, p, color = C.mint, big = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {[0, 4, 8].map((k) => {
      const q = interpolate(f, [at + k, at + k + 16], [0, 1], clamp);
      return q > 0 && q < 1 ? <circle key={k} cx={p[0]} cy={p[1]} r={20 + q * (big ? 260 : 170)} fill="none" stroke={k ? color : '#fff'} strokeWidth={12 * (1 - q)} opacity={1 - q} /> : null;
    })}
  </svg>
);

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pop = wf('hook', 'pop');
  const cam: Cam = {fx: lerp(f, [0, d], [470, 440], inOut), fy: 520, s: lerp(f, [0, d], [1.55, 1.8], inOut)};
  const drum = lerp(f, [0, pop - 2, pop + 2], [0.85, 0.85, 0]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Window f={f + 40} x={680} y={300} s={0.9} />
      <Focus {...cam}><Ear f={f} drum={drum} air={0.7} open={lerp(f, [pop - 3, pop + 1, pop + 12], [0, 1, 0.2])} flow={lerp(f, [pop - 3, pop, pop + 14], [0, 1, 0])} /></Focus>
      <PopBurst f={f} at={pop - 1} p={toS(cam, 380, 500)} />
      <Tag x={70} y={300} color={C.mint} text="POP!" o={lerp(f, [pop - 1, pop + 3], [0, 1])} size={78} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hidden = wf('reveal', 'hidden'), snap = wf('reveal', 'snapping');
  const cam: Cam = {fx: lerp(f, [0, d], [420, 480], inOut), fy: lerp(f, [0, d], [520, 590], inOut), s: lerp(f, [0, d], [1.8, 2.7], inOut)};
  const op = lerp(f, [snap - 2, snap + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><Ear f={f} head={0.6} air={0.6} glowTube={lerp(f, [hidden - 4, hidden + 14], [0, 1])} open={op} flow={op} /></Focus>
      <Callout p={toS(cam, 500, 600)} lx={600} ly={1180} text="HIDDEN TUBE" color={C.mint} o={lerp(f, [hidden, hidden + 8], [0, 1])} size={48} />
      <PopBurst f={f} at={snap + 2} p={toS(cam, 480, 600)} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Pressure: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const drumW = wf('pressure', 'eardrum'), airW = wf('pressure', 'air'), desc = wf('pressure', 'descends');
  const rises = wf('pressure', 'rises'), inward = wf('pressure', 'inward'), muff = wf('pressure', 'muffled');
  const cam: Cam = {fx: lerp(f, [0, drumW + 10, desc, rises + 10], [470, 390, 390, 330]), fy: 500, s: lerp(f, [0, drumW + 10, desc, rises + 10], [2.2, 3.0, 3.0, 2.7], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={f > rises ? C.coral : C.cyan} />
      <Focus {...cam}><Ear f={f} head={0.4} air={lerp(f, [airW - 10, airW + 4], [0.3, 1])} drum={lerp(f, [inward - 14, inward + 4], [0, 1])} push={lerp(f, [rises - 4, rises + 8], [0, 1])} waves={lerp(f, [muff - 30, muff - 20], [0, 1])} muffle={lerp(f, [muff - 4, muff + 10], [0, 1])} /></Focus>
      <Callout p={toS(cam, 368 + lerp(f, [inward - 14, inward + 4], [0, 26]), 470)} lx={200} ly={330} text="EARDRUM" color={C.amber} o={lerp(f, [drumW - 2, drumW + 8, desc - 6, desc], [0, 1, 1, 0])} size={46} />
      <Callout p={toS(cam, 420, 520)} lx={720} ly={1200} text="AIR POCKET" color={C.air} o={lerp(f, [airW - 6, airW + 4, desc - 6, desc], [0, 1, 1, 0])} size={46} right />
      {/* descent: window drops in, clouds rush up */}
      <div style={{opacity: lerp(f, [desc - 4, desc + 6, rises + 20, rises + 30], [0, 1, 1, 0])}}>
        <Window f={f * 2.2} x={720} y={200} s={0.62} descend={2} />
        <div style={{position: 'absolute', left: 742, top: 520, fontFamily: sora, fontWeight: 800, fontSize: 38, color: C.cyan, letterSpacing: 3}}>DESCENT ↓</div>
      </div>
      <Tag x={70} y={300} color={C.coral} text="CABIN PRESSURE ↑" o={lerp(f, [rises - 2, rises + 6, muff - 8, muff], [0, 1, 1, 0])} size={50} />
      <Tag x={70} y={1210} color={C.coral} text="PUSHED IN" o={lerp(f, [inward - 2, inward + 6], [0, 1])} size={50} />
      <Tag x={110} y={300} color={C.air} text="MUFFLED" o={lerp(f, [muff - 2, muff + 6], [0, 1])} size={56} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Tube: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const airW = wf('tube', 'air'), tube = wf('tube', 'tube'), nose = wf('tube', 'nose'), shut = wf('tube', 'shut');
  const cam: Cam = {fx: lerp(f, [0, tube, nose + 6], [400, 440, 545], inOut), fy: lerp(f, [0, tube, nose + 6], [520, 560, 640], inOut), s: lerp(f, [0, nose + 6, d], [2.6, 2.4, 2.9], inOut)};
  const shutP = lerp(f, [shut - 4, shut + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><Ear f={f} head={0.55} drum={1} air={0.8} glowTube={lerp(f, [tube - 4, nose], [0, 1])} open={lerp(f, [0, tube, shut - 4, shut + 4], [0, 0.35, 0.35, 0])} /></Focus>
      {/* a few air dots try the tube from the nose side and bounce off */}
      <Callout p={toS(cam, 560, 640)} lx={960} ly={1230} right text="BACK OF NOSE" color={C.mint} o={lerp(f, [nose - 4, nose + 6, d - 14, d - 8], [0, 1, 1, 0])} size={44} />
      <Tag x={70} y={300} color={C.air} text="ONE WAY IN" o={lerp(f, [airW - 2, airW + 6, shut - 8, shut], [0, 1, 1, 0])} size={52} />
      <Tag x={110} y={300} color={C.coral} text="✕ USUALLY SHUT" o={Math.min(shutP, lerp(f, [d - 14, d - 8], [1, 0]))} size={56} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sw = wf('payoff', 'swallow'), yw = wf('payoff', 'yawn'), mu = wf('payoff', 'muscles'), op = wf('payoff', 'open');
  const rush = wf('payoff', 'rushes'), pop = wf('payoff', 'pop');
  const cam: Cam = {fx: lerp(f, [0, mu - 6, op + 4, pop - 6], [560, 520, 470, 420], inOut), fy: lerp(f, [0, mu - 6, op + 4, pop - 6], [660, 610, 560, 520], inOut), s: lerp(f, [0, mu - 6, op + 4, pop - 6], [1.3, 2.4, 2.7, 2.9], inOut)};
  const openP = lerp(f, [mu + 4, op + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <Ear f={f} head={lerp(f, [mu - 10, mu], [1, 0.55])} drum={lerp(f, [pop - 3, pop + 2], [1, 0])} air={lerp(f, [rush, pop], [0.8, 1])} swallow={lerp(f, [sw, sw + 22], [0, 1])} yawn={lerp(f, [yw - 2, yw + 8, mu, mu + 8], [0, 1, 1, 0.2])} muscle={lerp(f, [mu - 2, mu + 8], [0, 1])} open={openP} flow={lerp(f, [rush - 6, rush + 2], [0, 1])} balance={lerp(f, [pop + 4, pop + 12], [0, 1])} />
      </Focus>
      <Tag x={70} y={300} color={C.mint} text={f < yw ? 'SWALLOW' : 'SWALLOW · YAWN'} o={lerp(f, [sw - 2, sw + 6, mu - 4, mu + 2], [0, 1, 1, 0])} size={52} />
      <Callout p={toS(cam, 528, 662)} lx={920} ly={1240} right text="TINY MUSCLES" color={C.coral} o={lerp(f, [mu - 2, mu + 6, rush, rush + 6], [0, 1, 1, 0])} size={44} />
      <Tag x={70} y={300} color={C.air} text="AIR RUSHES IN" o={lerp(f, [rush - 2, rush + 6, pop - 2, pop], [0, 1, 1, 0])} size={52} />
      <PopBurst f={f} at={pop - 1} p={toS(cam, 380, 500)} big />
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 170, color: C.mint, textShadow: `0 0 40px ${C.mint}, 0 6px 0 #000`, opacity: lerp(f, [pop - 1, pop + 3], [0, 1]), scale: String(lerp(f, [pop - 1, pop + 8], [1.7, 1]))}}>POP</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Cold: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cold = wf('cold', 'cold'), sw = wf('cold', 'swelling'), shut = wf('cold', 'shut'), hurt = wf('cold', 'hurt');
  const cam: Cam = {fx: lerp(f, [0, shut + 4, hurt - 6], [540, 480, 400], inOut), fy: lerp(f, [0, shut + 4, hurt - 6], [630, 590, 510], inOut), s: lerp(f, [0, shut + 4, hurt - 6], [2.2, 2.6, 2.8], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Ear f={f} head={0.55} air={0.7} swell={lerp(f, [sw - 4, sw + 12], [0, 1])} open={0} drum={lerp(f, [shut, hurt], [0.2, 1])} pain={lerp(f, [hurt - 4, hurt + 4], [0, 1])} /></Focus>
      {/* cold: mucus/virus specks gathering at the back of the nose */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: lerp(f, [cold - 6, cold + 6], [0, 1])}}>
        {new Array(12).fill(0).map((_, i) => {
          const r = (k: string) => random(`cold-${i}-${k}`);
          const [x, y] = toS(cam, 530 + r('x') * 70, 610 + r('y') * 60);
          return <circle key={i} cx={x + Math.sin(f / 8 + i) * 6} cy={y} r={7 + r('r') * 8} fill="#c8f07a" opacity={0.7} />;
        })}
      </svg>
      <Tag x={70} y={1220} color={C.coral} text="SWOLLEN · SHUT" o={lerp(f, [sw, sw + 8], [0, 1])} size={50} />
      <Doctor o={lerp(f, [hurt - 10, hurt], [0, 1])} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const breaking = wf('end', 'breaking'), even = wf('end', 'evening'), pop = wf('end', 'pop');
  // callback to frame 0: same head-in-plane-window composition, now with the answer drawn on it
  const cam: Cam = {fx: lerp(f, [0, d], [420, 460], inOut), fy: 520, s: lerp(f, [0, 20, d], [2.4, 1.8, 1.6], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Window f={f + 400} x={680} y={300} s={0.9} o={lerp(f, [0, 14], [0, 1])} descend={0.6} />
      <Focus {...cam}><Ear f={f} drum={lerp(f, [pop - 2, pop + 2], [0.5, 0])} air={1} open={lerp(f, [pop - 3, pop + 1, pop + 16], [0, 1, 0.15])} flow={lerp(f, [pop - 3, pop, pop + 16], [0, 1, 0])} glowTube={1} balance={lerp(f, [even - 4, even + 6], [0, 1])} /></Focus>
      <PopBurst f={f} at={pop - 1} p={toS(cam, 380, 500)} />
      <Doctor o={1} />
      <Tag x={70} y={1220} color={C.coral} text="✕ BREAKING" o={lerp(f, [breaking - 2, breaking + 4, even - 4, even], [0, 1, 1, 0])} size={50} />
      <Tag x={70} y={1220} color={C.mint} text="✓ PRESSURE EVENED OUT" o={lerp(f, [even - 2, even + 6], [0, 1])} size={50} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [even, even + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const EarVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.6}} xfade={6} map={{hook: Hook, reveal: Reveal, pressure: Pressure, tube: Tube, payoff: Payoff, cold: Cold, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['pop', 'tube', 'eardrum', 'air', 'descends', 'pressure', 'inward', 'muffled', 'nose', 'shut', 'swallow', 'yawn', 'muscles', 'open', 'cold', 'swelling', 'hurt', 'evening']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const earFrames = Math.ceil((timing.duration + 0.6) * FPS);
