import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Trautmann_scenes.json';

// SecretFootFiles — Bert Trautmann: German POW, protested on signing (1949), won the 1956 FA Cup final with a broken neck.
// Fixed geography: CITY keeper = gold rim / grey jumper, always on the LEFT goal; BIRMINGHAM = white, attacks from the RIGHT. No crests, no numbers.
const timing = T as unknown as Timing;
const C = {bg: '#07080a', gold: '#f2c14e', paper: '#e9dfc8', red: '#d6342c', ink: '#151210', white: '#e8e8ee', chalk: '#e9efe6'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const LEE = '#e9ecf4', UTD = '#d6342c';
/* ---------- environment ---------- */
const Stadium: React.FC<{f: number; flash?: boolean; warm?: number}> = ({f, flash = false, warm = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#020409" /><stop offset="100%" stopColor="#15243a" /></linearGradient>
      <radialGradient id="flood"><stop offset="0%" stopColor="#fff6dc" /><stop offset="40%" stopColor="#ffe9a8" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient>
      <linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0f522a" /><stop offset="100%" stopColor="#061c0d" /></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.22} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky)" />
    {[150, 930].map((x, i) => (
      <g key={i}>
        <path d={`M${x - 50} 140 L${x - 420 + i * 300} 1500 L${x + 120 + i * 300} 1500 Z`} fill="url(#beam)" opacity={0.6 * warm} />
        <circle cx={x} cy={140} r={240} fill="url(#flood)" opacity={0.5 * warm} />
        <rect x={x - 60} y={115} width={120} height={50} fill="#fffbe8" opacity={0.95} rx={6} />
      </g>
    ))}
    <path d="M0 640 L1080 640 L1080 960 L0 960 Z" fill="#0c1626" />
    {new Array(260).fill(0).map((_, i) => {
      const x = (i * 37) % 1080 + random('cx' + i) * 20, y = 665 + Math.floor(i / 29) * 32 + random('cy' + i) * 10;
      const fl = flash && random('fl' + i + Math.floor(f / 3)) > 0.97;
      const bob = Math.sin(f / 5 + i) * (flash ? 4 : 1);
      return <circle key={i} cx={x} cy={y + bob} r={fl ? 5 : 3} fill={fl ? '#fff' : i % 3 ? '#2a3b58' : '#8a7440'} opacity={fl ? 1 : 0.6} />;
    })}
    <path d="M-200 960 L1280 960 L1080 1920 L0 1920 Z" fill="url(#pitch)" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 300} 960 L${-400 + i * 380} 1920`} stroke="#13632f" strokeWidth={60} opacity={0.22} />)}
    <path d="M60 1370 L1020 1370" stroke={C.chalk} strokeWidth={4} opacity={0.35} />
  </svg>
);

/** Side-on goal frame with net. */
const Goal: React.FC<{x: number; flip?: boolean; ripple?: number; f: number}> = ({x, flip = false, ripple = 0, f}) => {
  const w = 230, top = 1110, base = 1370, d = flip ? -1 : 1;
  const wob = (i: number) => Math.sin(f * 1.3 + i) * 10 * ripple;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <g opacity={0.95}>
        {[...Array(9)].map((_, i) => <line key={i} x1={x + d * (i * w / 8) + wob(i)} y1={top + 20} x2={x + d * (i * w / 8) * 0.9 + wob(i + 2)} y2={base} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
        {[...Array(6)].map((_, i) => <line key={'h' + i} x1={x} y1={top + 20 + i * 48} x2={x + d * w} y2={top + 20 + i * 48 + wob(i)} stroke="#fff" strokeWidth={2} opacity={0.3} />)}
        <path d={`M${x + d * w} ${base} L${x + d * w} ${top} L${x} ${top}`} stroke="#f4f4f4" strokeWidth={12} fill="none" />
        <line x1={x + d * w} y1={top} x2={x + d * (w + 60)} y2={top + 40} stroke="#cfcfcf" strokeWidth={6} />
        <line x1={x} y1={top} x2={x} y2={base} stroke="#cfcfcf" strokeWidth={6} opacity={0.6} />
      </g>
    </svg>
  );
};

type Pose = {lean?: number; hips: [number, number]; knees: [number, number]; sh: [number, number]; el: [number, number]};
const runPose = (p: number, amp = 1): Pose => ({
  lean: 10 * amp,
  hips: [32 * amp * Math.sin(p), 32 * amp * Math.sin(p + Math.PI)],
  knees: [15 + 70 * amp * Math.max(0, Math.sin(p - 1.4)), 15 + 70 * amp * Math.max(0, Math.sin(p + Math.PI - 1.4))],
  sh: [-38 * amp * Math.sin(p), -38 * amp * Math.sin(p + Math.PI)],
  el: [80, 80],
});
const standPose = (f: number): Pose => ({lean: 2 + Math.sin(f / 18) * 1.5, hips: [4, -4], knees: [6, 6], sh: [8 + Math.sin(f / 20) * 3, -6], el: [20, 25]});
const kickPose = (t: number): Pose => ({
  lean: interpolate(t, [0, 0.5, 1], [16, -12, -4], clamp),
  hips: [interpolate(t, [0, 0.45, 1], [-45, 70, 40], clamp), -8],
  knees: [interpolate(t, [0, 0.45, 1], [95, 10, 20], clamp), 18],
  sh: [interpolate(t, [0, 1], [-30, 50], clamp), interpolate(t, [0, 1], [40, -60], clamp)],
  el: [30, 30],
});
const celebPose = (f: number): Pose => ({...runPose(f / 2.5, 0.8), sh: [170 + Math.sin(f / 3) * 8, -170 - Math.sin(f / 3) * 8], el: [10, -10]});

/** Articulated backlit footballer (generic: no number, no badge). Faces +x unless dir=-1. Origin = feet on the ground. */
const Athlete: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; pose: Pose; shirt: string; label?: string; labelO?: number}> = ({x, y, s = 1, dir = 1, pose, shirt, label, labelO = 1}) => {
  const th = 112, sn = 108, ua = 78, fa = 74, torso = 150;
  const rad = (a: number) => (a * Math.PI) / 180;
  const lean = rad(pose.lean ?? 0);
  const hip = {x: 0, y: -(th + sn)};
  const sh = {x: hip.x + Math.sin(lean) * torso, y: hip.y - Math.cos(lean) * torso};
  const limb = (o: {x: number; y: number}, a: number, k: number, l1: number, l2: number, back = true) => {
    const m = {x: o.x + Math.sin(rad(a)) * l1, y: o.y + Math.cos(rad(a)) * l1};
    const a2 = back ? a - k : a + k;
    const e = {x: m.x + Math.sin(rad(a2)) * l2, y: m.y + Math.cos(rad(a2)) * l2};
    return `M${o.x} ${o.y} L${m.x} ${m.y} L${e.x} ${e.y}`;
  };
  const legs = [0, 1].map((i) => limb(hip, pose.hips[i], pose.knees[i], th, sn, true));
  const arms = [0, 1].map((i) => limb(sh, pose.sh[i], pose.el[i], ua, fa, false));
  const rim = 'rgba(255,214,120,0.95)';
  const body = '#0b0b0d';
  const head = {x: sh.x + Math.sin(lean) * 52, y: sh.y - Math.cos(lean) * 52};
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <ellipse cx={x} cy={y + 6} rx={90 * s} ry={14 * s} fill="#000" opacity={0.45} />
      <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} style={{filter: 'drop-shadow(0 0 18px rgba(255,214,120,0.4))'}}>
        {[...arms, ...legs].map((p, i) => <path key={'r' + i} d={p} stroke={rim} strokeWidth={i < 2 ? 34 : 42} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        {[arms[1], legs[1]].map((p, i) => <path key={'b' + i} d={p} stroke="#16161a" strokeWidth={i ? 36 : 28} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <path d={`M${hip.x - 34} ${hip.y + 8} L${sh.x - 46} ${sh.y + 6} Q${sh.x} ${sh.y - 14} ${sh.x + 46} ${sh.y + 6} L${hip.x + 34} ${hip.y + 8} Z`} fill={body} stroke={rim} strokeWidth={3} />
        <path d={`M${hip.x - 34} ${hip.y - 30} L${sh.x - 46} ${sh.y + 6} Q${sh.x} ${sh.y - 14} ${sh.x + 46} ${sh.y + 6} L${hip.x + 34} ${hip.y - 30} Z`} fill={shirt} opacity={0.32} />
        {[legs[0], arms[0]].map((p, i) => <path key={'f' + i} d={p} stroke={body} strokeWidth={i ? 28 : 36} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <path d={arms[0]} stroke={shirt} strokeWidth={28} strokeDasharray="40 400" strokeLinecap="round" fill="none" opacity={0.35} />
        <circle cx={head.x} cy={head.y} r={34} fill={body} stroke={rim} strokeWidth={3} />
      </g>
      {label && <text x={x} y={y - 560 * s} textAnchor="middle" fontFamily="Bebas" fontSize={46} fill={shirt} opacity={labelO} letterSpacing={3} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 8}}>{label}</text>}
    </svg>
  );
};

const Ball: React.FC<{x: number; y: number; r?: number; glow?: string}> = ({x, y, r = 20, glow}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <circle cx={x} cy={y} r={r} fill="#fff" style={{filter: `drop-shadow(0 0 ${glow ? 30 : 8}px ${glow ?? 'rgba(255,255,255,0.6)'})`}} />
    <path d={`M${x - r * 0.4} ${y - r * 0.2} l${r * 0.4} ${-r * 0.3} l${r * 0.4} ${r * 0.3} l${-r * 0.15} ${r * 0.45} l${-r * 0.5} 0 Z`} fill="#222" />
  </svg>
);

/* ---------- typography ---------- */
const Stamp: React.FC<{text: string; x: number; y: number; inF: number; f: number; color?: string; size?: number; rot?: number; box?: boolean}> = ({text, x, y, inF, f, color = C.gold, size = 64, rot = 0, box = false}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Bebas', fontSize: size, color, letterSpacing: 4, lineHeight: 1, rotate: `${rot}deg`, opacity: lerp(f, [inF, inF + 5], [0, 1]), scale: String(lerp(f, [inF, inF + 8], [box ? 1.6 : 1.15, 1])), translate: `0px ${lerp(f, [inF, inF + 10], [box ? 0 : 24, 0])}px`, textShadow: box ? 'none' : '0 4px 20px rgba(0,0,0,0.85)', border: box ? `8px solid ${color}` : 'none', padding: box ? '10px 26px 2px' : 0, background: box ? 'rgba(0,0,0,0.35)' : 'none'}}>{text}</div>
);

const Board: React.FC<{h?: string; aw?: string; a: number; b: number; clock: string; sub?: string; f: number; flipF?: number; y?: number; scale?: number; fs?: number}> = ({h = 'CARLISLE', aw = 'PLYMOUTH', a, b, clock, sub, f, flipF = -99, y = 210, scale = 1, fs = 84}) => {
  const fl = lerp(f, [flipF, flipF + 8], [0, 1]);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', scale: String(scale)}}>
      <div style={{background: 'rgba(4,5,8,0.88)', border: `3px solid ${C.gold}`, padding: '14px 30px 10px', fontFamily: 'Oswald', color: '#fff', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
        <div style={{fontFamily: 'Bebas', fontSize: fs, letterSpacing: 3, lineHeight: 1, display: 'flex', gap: 22, alignItems: 'center'}}>
          <span>{h}</span>
          <span style={{color: C.gold, display: 'inline-block', rotate: `${(1 - fl) * (flipF > 0 ? 90 : 0) * (f >= flipF ? 1 : 0)}deg`, minWidth: 130}}>{a}–{b}</span>
          <span>{aw}</span>
        </div>
        <div style={{fontSize: 34, letterSpacing: 6, color: C.gold, marginTop: 4}}>{clock}{sub ? <span style={{color: '#bbb'}}>{'  ·  ' + sub}</span> : null}</div>
      </div>
    </div>
  );
};


/* ---------- props ---------- */
/** Old desk phone (1992). ring = shake amount, lift 0..1 lifts the receiver. */
const Phone: React.FC<{x: number; y: number; s?: number; f: number; ring?: number; lift?: number; tint?: string}> = ({x, y, s = 1, f, ring = 0, lift = 0, tint = C.gold}) => {
  const sh = Math.sin(f * 2.6) * 6 * ring;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <g transform={`translate(${x + sh},${y}) scale(${s})`}>
        <ellipse cx={0} cy={70} rx={200} ry={24} fill="#000" opacity={0.5} />
        <path d="M-170 60 L-130 -40 L130 -40 L170 60 Z" fill="#111114" stroke={tint} strokeWidth={4} />
        {[...Array(12)].map((_, i) => <circle key={i} cx={-60 + (i % 4) * 40} cy={-12 + Math.floor(i / 4) * 24} r={9} fill="#2a2a30" stroke="#555" strokeWidth={2} />)}
        <g transform={`translate(0,${-60 - lift * 170}) rotate(${lift * -18 + sh * 0.6})`}>
          <path d="M-170 0 Q-170 -40 -120 -40 L120 -40 Q170 -40 170 0 L130 10 Q100 -10 0 -10 Q-100 -10 -130 10 Z" fill="#16161a" stroke={tint} strokeWidth={4} />
        </g>
        {ring > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${-230 - i * 34} -120 Q${-260 - i * 34} -60 ${-230 - i * 34} 0`} stroke={tint} strokeWidth={6} fill="none" opacity={(0.5 + 0.5 * Math.sin(f / 2 - i)) * ring} />)}
        {ring > 0 && [0, 1, 2].map((i) => <path key={'r' + i} d={`M${230 + i * 34} -120 Q${260 + i * 34} -60 ${230 + i * 34} 0`} stroke={tint} strokeWidth={6} fill="none" opacity={(0.5 + 0.5 * Math.sin(f / 2 - i)) * ring} />)}
      </g>
    </svg>
  );
};

/** Dark office back-wall with a window of floodlights and a desk lamp cone. */
const Office: React.FC<{f: number; tint: string; lamp?: number; side?: 'L' | 'R'}> = ({f, tint, lamp = 1, side = 'L'}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id={'lamp' + side} cx="50%" cy="0%" r="90%"><stop offset="0%" stopColor="#ffe6a6" stopOpacity={0.55 * lamp} /><stop offset="100%" stopColor="#ffe6a6" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="#0a0a0c" />
    {/* window: night, distant floodlights */}
    <rect x={side === 'L' ? 120 : 520} y={260} width={440} height={520} fill="#0d1726" stroke="#2a2a2a" strokeWidth={16} />
    <line x1={side === 'L' ? 340 : 740} y1={260} x2={side === 'L' ? 340 : 740} y2={780} stroke="#2a2a2a" strokeWidth={10} />
    {[0, 1].map((i) => <circle key={i} cx={(side === 'L' ? 190 : 590) + i * 280} cy={380 + Math.sin(f / 30 + i) * 2} r={26} fill="#fff7dc" opacity={0.85} style={{filter: 'blur(4px)'}} />)}
    {/* wall stripe in club colour */}
    <rect x={0} y={860} width={W} height={18} fill={tint} opacity={0.5} />
    <path d="M390 0 L690 0 L1000 1300 L80 1300 Z" fill={`url(#lamp${side})`} />
    {/* desk */}
    <path d="M-40 1180 L1120 1180 L1120 1920 L-40 1920 Z" fill="#1b130c" />
    <path d="M-40 1180 L1120 1180" stroke="#6b4a26" strokeWidth={8} />
    {[...Array(6)].map((_, i) => <path key={i} d={`M${-40} ${1240 + i * 110} L1120 ${1225 + i * 112}`} stroke="#24190f" strokeWidth={6} />)}
  </svg>
);

/** Silhouette in a suit (club directors / manager), facing +x. */
const Suit: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; tint?: string; arm?: number; f: number}> = ({x, y, s = 1, dir = 1, tint = C.gold, arm = 0, f}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y + Math.sin(f / 22) * 3}) scale(${s * dir},${s})`} style={{filter: `drop-shadow(0 0 16px ${tint}66)`}}>
      <path d="M-150 0 Q-160 -300 -90 -360 L-40 -390 L40 -390 L90 -360 Q160 -300 150 0 Z" fill="#0b0b0d" stroke={tint} strokeWidth={4} />
      <path d="M-30 -390 L0 -300 L30 -390" fill="none" stroke={tint} strokeWidth={4} opacity={0.6} />
      <circle cx={0} cy={-450} r={60} fill="#0b0b0d" stroke={tint} strokeWidth={4} />
      {/* raised forearm holding phone / pointing */}
      <path d={`M90 -330 L${150 + arm * 40} ${-250 - arm * 160} L${110 + arm * 120} ${-420 - arm * 60}`} stroke="#0b0b0d" strokeWidth={46} strokeLinecap="round" fill="none" />
      <path d={`M90 -330 L${150 + arm * 40} ${-250 - arm * 160} L${110 + arm * 120} ${-420 - arm * 60}`} stroke={tint} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
    </g>
  </svg>
);

const Label: React.FC<{text: string; x: number; y: number; color: string; inF: number; f: number; size?: number; align?: 'left' | 'right'}> = ({text, x, y, color, inF, f, size = 44, align = 'left'}) => (
  <div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? x : undefined, top: y, fontFamily: 'Oswald', fontWeight: 600, fontSize: size, letterSpacing: 6, color, opacity: lerp(f, [inF, inF + 6], [0, 1]), translate: `${lerp(f, [inF, inF + 10], [align === 'left' ? -30 : 30, 0])}px 0px`, textShadow: '0 3px 14px #000'}}>{text}</div>
);

/* ---------- Trautmann story ---------- */
const KEEP = '#b9c3cf', CITY = '#8fc4e8', BIR = '#e9ecf4', XR = '#8fe3ff';
const keepPose = (f: number): Pose => ({lean: 4 + Math.sin(f / 14) * 2, hips: [14, -14], knees: [22, 22], sh: [40 + Math.sin(f / 9) * 6, -40], el: [60, -60]});
const divePose: Pose = {lean: 0, hips: [20, -10], knees: [20, 10], sh: [175, 160], el: [5, 5]};
const liftPose = (f: number): Pose => ({lean: Math.sin(f / 9) * 3, hips: [6, -6], knees: [6, 6], sh: [170 + Math.sin(f / 4) * 6, -170 - Math.sin(f / 4) * 6], el: [10, -10]});
/** Rotate any full-frame child around a point (for dives / tilted heads). */
const Rot: React.FC<{x: number; y: number; deg: number; children: React.ReactNode}> = ({x, y, deg, children}) => (
  <AbsoluteFill style={{transformOrigin: `${x}px ${y}px`, rotate: `${deg}deg`}}>{children}</AbsoluteFill>
);
const Trophy: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <g transform={`translate(${x},${y}) scale(${s})`} style={{filter: 'drop-shadow(0 0 30px #f2c14e)'}}>
      <path d="M-60 -140 L60 -140 Q66 -40 0 0 Q-66 -40 -60 -140 Z" fill={C.gold} />
      <path d="M-60 -120 Q-115 -120 -100 -70 Q-90 -40 -50 -45" stroke={C.gold} strokeWidth={12} fill="none" />
      <path d="M60 -120 Q115 -120 100 -70 Q90 -40 50 -45" stroke={C.gold} strokeWidth={12} fill="none" />
      <rect x={-12} y={0} width={24} height={50} fill={C.gold} /><rect x={-46} y={48} width={92} height={22} fill={C.gold} />
      <path d="M-40 -130 L-30 -60" stroke="#fff6d0" strokeWidth={6} opacity={0.6} />
    </g>
  </svg>
);
/** X-ray of the cervical spine: skull base + 7 vertebrae, one cracked. scan 0..1 sweeps a line. */
const XRay: React.FC<{x: number; y: number; s?: number; crack: number; scan?: number; o?: number}> = ({x, y, s = 1, crack, scan = 1, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <defs><clipPath id={'scan' + x}><rect x={-600} y={-900} width={1200} height={scan * 1400} /></clipPath></defs>
    <g transform={`translate(${x},${y}) scale(${s})`} clipPath={`url(#scan${x})`} style={{filter: `drop-shadow(0 0 14px ${XR})`}}>
      <path d="M-210 -560 Q-260 -760 -60 -820 Q180 -850 230 -640 Q250 -520 150 -470 L90 -460 Q60 -380 70 -300 L90 380 L-110 380 L-130 -330 Q-200 -420 -210 -560 Z" fill="rgba(143,227,255,0.07)" stroke={XR} strokeWidth={4} opacity={0.6} />
      {[...Array(7)].map((_, i) => {
        const yy = -400 + i * 105, xx = -20 + Math.sin(i / 2) * 18;
        const hit = i === 1;
        return (
          <g key={i}>
            <rect x={xx - 70} y={yy} width={140} height={78} rx={22} fill="rgba(200,245,255,0.35)" stroke={hit && crack > 0 ? '#ff4b3a' : XR} strokeWidth={hit && crack > 0 ? 7 : 4} />
            <path d={`M${xx + 70} ${yy + 20} L${xx + 120} ${yy + 34} L${xx + 70} ${yy + 52}`} fill="none" stroke={XR} strokeWidth={4} opacity={0.7} />
            {hit && <path d={`M${xx - 70} ${yy + 46} L${xx - 30} ${yy + 30} L${xx - 4} ${yy + 52} L${xx + 30} ${yy + 24} L${xx + 70} ${yy + 40}`} fill="none" stroke="#ff4b3a" strokeWidth={8} strokeDasharray={240} strokeDashoffset={240 * (1 - crack)} style={{filter: 'drop-shadow(0 0 16px #ff4b3a)'}} />}
          </g>
        );
      })}
    </g>
    {scan < 1 && <line x1={x - 280 * s} x2={x + 280 * s} y1={y + (scan * 1400 - 900) * s} y2={y + (scan * 1400 - 900) * s} stroke={XR} strokeWidth={6} opacity={0.9} style={{filter: `drop-shadow(0 0 20px ${XR})`}} />}
  </svg>
);
/** Falling envelopes (protest letters). n grows with `amount` 0..1, they pile at the bottom. */
const Letters: React.FC<{f: number; amount: number; seed: string; floor?: number}> = ({f, amount, seed, floor = 1500}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {[...Array(Math.round(90 * amount))].map((_, i) => {
      const r = (k: string) => random(seed + k + i);
      const t0 = r('t') * 30, sp = 14 + r('s') * 16;
      const yy = Math.min(floor - r('p') * 220, -120 + Math.max(0, f - t0) * sp);
      const landed = yy >= floor - r('p') * 220 - 0.5;
      const xx = r('x') * 1080 + (landed ? 0 : Math.sin((f + i * 9) / 8) * 26);
      const rot = landed ? (r('r') - 0.5) * 60 : (f * (r('w') - 0.5) * 8 + r('r') * 90);
      return (
        <g key={i} transform={`translate(${xx},${yy}) rotate(${rot})`}>
          <rect x={-46} y={-30} width={92} height={60} fill={i % 5 ? '#e9dfc8' : '#d8c9a6'} stroke="#7a6a50" strokeWidth={2} />
          <path d="M-46 -30 L0 6 L46 -30" fill="none" stroke="#7a6a50" strokeWidth={2} />
        </g>
      );
    })}
  </svg>
);
const Paper: React.FC<{top: number; kicker: string; head: string; sub?: string; f: number; inF: number; subF?: number; rot?: number; size?: number}> = ({top, kicker, head, sub, f, inF, subF = 9999, rot = -2, size = 112}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top, background: C.paper, padding: '16px 26px 18px', rotate: `${rot}deg`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', opacity: lerp(f, [inF - 6, inF + 2], [0, 1]), scale: String(lerp(f, [inF - 6, inF + 6], [1.4, 1]))}}>
    <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>{kicker}</div>
    <div style={{fontFamily: 'Bebas', fontSize: size, lineHeight: 1, color: C.ink, marginTop: 8}}>{head}</div>
    {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226', opacity: lerp(f, [subF - 4, subF + 4], [0, 1])}}>{sub}</div>}
  </div>
);

/** 0 s: floodlit Wembley-style bowl, keeper lifts the Cup with his head tilted; X-ray sweeps the neck → crack on "broken". */
const Hook: React.FC<{d: number; endMode?: boolean}> = ({d, endMode = false}) => {
  const f = useCurrentFrame();
  const br = endMode ? -999 : wf('hook', 'broken');
  const scan = endMode ? 1 : lerp(f, [0, br - 2], [0.35, 1], (t) => t);
  const crack = endMode ? 1 : lerp(f, [br, br + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.18} to={1.04} y={[30, 0]}>
        <Stadium f={f} flash />
        <Rot x={540} y={1380} deg={-3}>
          <Athlete x={540} y={1380} s={1.2} dir={1} pose={liftPose(f)} shirt={KEEP} />
        </Rot>
        <Trophy x={520} y={760 - Math.abs(Math.sin(f / 4)) * 16} s={1} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: endMode ? 0 : 1}}>
          <circle cx={540} cy={905} r={36} fill="none" stroke={XR} strokeWidth={4} opacity={0.8} />
          <line x1={576} y1={905} x2={700} y2={905} stroke={XR} strokeWidth={4} opacity={0.8} />
        </svg>
        <AbsoluteFill style={{opacity: endMode ? 0 : 1}}>
          <div style={{position: 'absolute', left: 700, top: 640, width: 330, height: 560, border: '6px solid #1c2a30', background: 'rgba(2,10,14,0.85)', boxShadow: '0 0 40px rgba(143,227,255,0.35)'}} />
          <XRay x={865} y={1000} s={0.36} crack={crack} scan={scan} />
        </AbsoluteFill>
        {[...Array(40)].map((_, i) => <div key={i} style={{position: 'absolute', left: random('hc' + i) * 1080, top: ((f + 20) * (5 + random('hs' + i) * 6) + random('hy' + i) * 500) % 1300 + 80, width: 14, height: 8, background: i % 3 ? C.gold : CITY, rotate: `${f * 6 + i * 40}deg`, opacity: 0.85}} />)}
      </Cam>
      {!endMode && <Stamp text="BROKEN NECK" x={200} y={250} inF={br - 2} f={f} color="#ff4b3a" size={130} rot={-4} box />}
      {!endMode && <Label text="FA CUP FINAL · 1956" x={60} y={130} color={C.gold} inF={-6} f={f} size={50} />}
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** "When he signed, the fans wanted him gone": envelopes storm down onto a lone keeper at a gate. */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sg = wf('twist', 'signed'), gn = wf('twist', 'gone');
  return (
    <AbsoluteFill style={{background: '#06070a'}}>
      <Cam d={d} from={1.0} to={1.1} x={[30, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="tlamp" cx="50%" cy="20%" r="70%"><stop offset="0%" stopColor="#ffe6a6" stopOpacity={0.4} /><stop offset="100%" stopColor="#ffe6a6" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#tlamp)" />
          {/* gate bars */}
          {[...Array(11)].map((_, i) => <rect key={i} x={40 + i * 100} y={420} width={14} height={1000} fill="#1a1a1e" stroke="#3a3428" strokeWidth={2} />)}
          <rect x={20} y={410} width={1040} height={26} fill="#1a1a1e" stroke={C.gold} strokeWidth={2} opacity={0.8} />
          <path d="M0 1420 L1080 1420 L1080 1920 L0 1920 Z" fill="#0b0b0c" />
        </svg>
        <Athlete x={540} y={1420} s={1.05} dir={-1} pose={standPose(f)} shirt={KEEP} />
        <Letters f={f - sg + 6} amount={lerp(f, [sg - 4, gn], [0.1, 1])} seed="tw" floor={1560} />
      </Cam>
      <Label text="1949" x={60} y={170} color={C.gold} inF={-6} f={f} size={90} />
      <Stamp text="NOT WANTED" x={190} y={300} inF={gn - 3} f={f} color="#ff4b3a" size={130} rot={-5} box />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Bert Trautmann → paratrooper (parachute) → POW camp in Lancashire (wire + hut) → gate opens, he stays. */
const Context: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bt = wf('context', 'bert'), pa = wf('context', 'paratrooper'), pr = wf('context', 'prisoner'), la = wf('context', 'lancashire'), st = wf('context', 'stayed');
  const chute = lerp(f, [pa - 10, pr], [0, 1], (t) => t);
  const camp = lerp(f, [pr - 4, pr + 8], [0, 1]);
  const gate = lerp(f, [st - 6, st + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#07090d'}}>
      {/* sky + parachute descent (first half) */}
      <AbsoluteFill style={{opacity: 1 - camp}}>
        <AbsoluteFill style={{background: 'linear-gradient(#0a1220, #1d2a3a)'}} />
        <Particles n={40} color="#cfd8e6" seed="ctx" size={[1, 3]} speed={0.3} opacity={0.5} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(${560 + Math.sin(f / 12) * 40},${450 + chute * 520}) rotate(${Math.sin(f / 12) * 6})`}>
            <path d="M-260 0 Q0 -260 260 0 Q130 -40 0 -10 Q-130 -40 -260 0 Z" fill="#1c2027" stroke={C.gold} strokeWidth={4} />
            {[-250, -120, 0, 120, 250].map((x) => <line key={x} x1={x} y1={-4} x2={0} y2={300} stroke="#9a8a6a" strokeWidth={2} />)}
          </g>
        </svg>
        <AbsoluteFill style={{translate: `${Math.sin(f / 12) * 40 + 20}px ${chute * 520 + 20}px`}}>
          <Athlete x={540} y={1050} s={0.7} dir={1} pose={{lean: 0, hips: [10, -6], knees: [20, 10], sh: [160, -160], el: [10, -10]}} shirt="#556070" />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* camp (second half) */}
      <AbsoluteFill style={{opacity: camp}}>
        <Cam d={d} from={1.08} to={1.0}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#0a0c10" />
            <path d="M120 1000 L120 820 Q330 640 540 820 L540 1000 Z" fill="#151a20" stroke="#3a4250" strokeWidth={4} />
            <path d="M560 1000 L560 840 Q740 690 920 840 L920 1000 Z" fill="#12161b" stroke="#3a4250" strokeWidth={4} />
            <rect x={300} y={900} width={60} height={100} fill="#f7d98a" opacity={0.6} />
            <path d="M0 1000 L1080 1000 L1080 1920 L0 1920 Z" fill="#0d1110" />
            {/* fence posts + barbed wire; centre section is the gate */}
            {[...Array(8)].map((_, i) => <rect key={i} x={20 + i * 150} y={1050} width={16} height={420} fill="#2a2a2a" />)}
            {[0, 1, 2, 3, 4].map((r) => (
              <g key={r}>
                <path d={`M0 ${1080 + r * 80} ${[...Array(36)].map((_, k) => `L${k * 30} ${1080 + r * 80 + (k % 2 ? 8 : -8)}`).join(' ')}`} stroke="#6d6d6d" strokeWidth={3} fill="none" opacity={0.8} />
              </g>
            ))}
          </svg>
          {/* gate panel swings open */}
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <g transform={`translate(470,1050) scale(${1 - gate * 0.85},1)`}>
              <rect x={0} y={0} width={160} height={420} fill="#101214" stroke="#6d6d6d" strokeWidth={4} />
              <path d="M0 0 L160 420 M160 0 L0 420" stroke="#6d6d6d" strokeWidth={3} />
            </g>
          </svg>
          <Athlete x={lerp(f, [st - 4, d], [550, 610])} y={lerp(f, [st - 4, d], [1460, 1640])} s={lerp(f, [st - 4, d], [0.75, 0.95])} dir={1} pose={f > st - 4 ? runPose(f / 5, 0.35) : standPose(f)} shirt={KEEP} />
        </Cam>
      </AbsoluteFill>
      <Paper top={150} kicker="THE KEEPER" head="BERT TRAUTMANN" f={f} inF={bt} rot={-2} size={120} />
      <Label text="GERMAN PARATROOPER" x={60} y={430} color={C.gold} inF={pa - 2} f={f} size={52} />
      <Label text="PRISONER OF WAR · LANCASHIRE" x={60} y={500} color="#cfd8e6" inF={la - 6} f={f} size={44} />
      <Stamp text="HE STAYED" x={300} y={640} inF={st - 2} f={f} color={C.gold} size={120} rot={-4} box />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

/** 1949: contract with Manchester City signs itself; then protest letters bury the desk. */
const Signing: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const yr = wf('signing', '1949'), sg = wf('signing', 'signed'), pt = wf('signing', 'protest'), po = wf('signing', 'poured');
  const sign = lerp(f, [sg - 6, sg + 14], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #241a0a, #050404 70%)'}}>
      <Cam d={d} from={1.06} to={1.0} rot={[-2, 1]}>
        <div style={{position: 'absolute', left: 140, right: 140, top: 520, height: 820, background: C.paper, boxShadow: '0 40px 80px rgba(0,0,0,0.8)', rotate: '-3deg', padding: '40px 50px'}}>
          <div style={{fontFamily: 'Bebas', fontSize: 84, color: C.ink, borderBottom: '4px solid #3a3226'}}>PLAYER REGISTRATION</div>
          <div style={{fontFamily: 'Oswald', fontSize: 36, color: '#3a3226', marginTop: 20, lineHeight: 1.55}}>CLUB: MANCHESTER CITY<br />POSITION: GOALKEEPER<br />NAME: B. TRAUTMANN</div>
          <svg width={700} height={180} style={{marginTop: 30}}>
            <line x1={20} y1={150} x2={660} y2={150} stroke="#3a3226" strokeWidth={3} />
            <path d="M40 130 C 90 50, 130 170, 180 100 S 270 50, 300 130 S 420 70, 470 110 S 580 80, 640 120" stroke="#0d1b4a" strokeWidth={6} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - sign)} />
          </svg>
        </div>
        <Letters f={f - pt + 4} amount={lerp(f, [pt - 2, po + 20], [0.05, 1])} seed="sg" floor={1700} />
      </Cam>
      <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: 'Bebas', fontSize: 200, lineHeight: 1, color: C.gold, textShadow: '0 6px 30px #000', opacity: lerp(f, [yr - 6, yr], [0, 1]), scale: String(lerp(f, [yr - 6, yr + 6], [1.3, 1]))}}>1949</div>
      <Stamp text="PROTEST LETTERS" x={110} y={1380} inF={pt - 2} f={f} color="#ff4b3a" size={110} rot={-4} box />
      <Vignette />
    </AbsoluteFill>
  );
};

/** The rabbi speaks up: an open letter in the paper; one lit figure among a dark crowd. */
const Rabbi: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rb = wf('rabbi', 'rabbi'), al = wf('rabbi', 'alexander'), sp = wf('rabbi', 'spoke'), pu = wf('rabbi', 'punish'), om = wf('rabbi', 'one'), na = wf('rabbi', 'nations');
  const crowd = lerp(f, [pu - 8, pu + 4], [0, 1]);
  const spot = lerp(f, [om - 4, om + 8], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#060608'}}>
      {/* part 1: the writer at his desk under the lamp */}
      <AbsoluteFill style={{opacity: 1 - crowd}}>
        <Office f={f} tint={C.gold} side="L" lamp={0.9} />
        <Suit x={520} y={1250} s={1.0} f={f} tint={C.gold} arm={0.15 + 0.08 * Math.sin(f / 3)} />
        <div style={{position: 'absolute', left: 200, top: 1210, width: 680, height: 200, background: C.paper, rotate: '2deg', padding: '18px 28px', boxShadow: '0 20px 40px #000'}}>
          <div style={{fontFamily: 'Bebas', fontSize: 64, color: C.ink, lineHeight: 1}}>AN OPEN LETTER</div>
          {[0, 1, 2].map((i) => <div key={i} style={{height: 10, marginTop: 16, background: '#7a6a50', width: `${Math.min(1, lerp(f, [sp + i * 8, sp + i * 8 + 14], [0, 1], (t) => t)) * (90 - i * 15)}%`}} />)}
        </div>
      </AbsoluteFill>
      {/* part 2: a dark crowd; one man lit */}
      <AbsoluteFill style={{opacity: crowd}}>
        <Cam d={d} from={1.0} to={1.12} origin="50% 60%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs><radialGradient id="spot" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor="#fff0c0" stopOpacity={0.75} /><stop offset="100%" stopColor="#fff0c0" stopOpacity={0} /></radialGradient></defs>
            <path d={`M${540 - 60} 0 L${540 + 60} 0 L${540 + 260} 1500 L${540 - 260} 1500 Z`} fill="url(#spot)" opacity={spot} />
          </svg>
          {[...Array(9)].map((_, i) => i === 4 ? null : (
            <AbsoluteFill key={i} style={{opacity: 1 - spot * 0.55}}>
              <Athlete x={60 + i * 120} y={1480 + (i % 2) * 40} s={0.72} dir={i < 4 ? 1 : -1} pose={standPose(f + i * 7)} shirt="#2a2a30" />
            </AbsoluteFill>
          ))}
          <Athlete x={540} y={1500} s={0.82} dir={1} pose={standPose(f)} shirt={spot > 0.5 ? KEEP : '#2a2a30'} />
        </Cam>
        <Stamp text="ONE MAN." x={150} y={560} inF={om} f={f} color={C.gold} size={140} rot={-3} />
        <Stamp text="NOT A NATION." x={150} y={700} inF={na - 2} f={f} color="#fff" size={110} rot={-3} />
      </AbsoluteFill>
      <Label text="ALEXANDER ALTMANN" x={50} y={170} color={C.gold} inF={al - 3} f={f} size={70} />
      <Label text="RABBI OF MANCHESTER" x={54} y={258} color="#bbb" inF={rb - 2} f={f} size={40} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

/** Seven years later: years flip 1949→1956, the final at a floodlit bowl, scoreboard 3–1. */
const Final: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sv = wf('final', 'seven'), fi = wf('final', 'final'), th = wf('final', 'three');
  const yr = Math.round(lerp(f, [0, sv + 12], [1949, 1956], (t) => t));
  const bowl = lerp(f, [fi - 8, fi + 4], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{opacity: bowl}}>
        <Cam d={d} from={1.15} to={1.0} y={[-40, 10]}>
          <Stadium f={f} flash={f > th} />
          <Goal x={70} f={f} />
          <Athlete x={360} y={1370} s={0.75} dir={1} pose={keepPose(f)} shirt={KEEP} />
          <Athlete x={820} y={1330} s={0.6} dir={-1} pose={runPose(f / 4, 0.6)} shirt={BIR} />
          <Athlete x={640} y={1300} s={0.55} dir={1} pose={runPose(f / 4 + 1, 0.6)} shirt={CITY} />
        </Cam>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: 'Bebas', fontSize: 300, lineHeight: 1, color: '#fff', textShadow: '0 8px 40px #000', opacity: 1 - bowl, scale: String(1 + bowl * 0.2)}}>{yr}</div>
      {f > fi - 8 && <Board h="MAN CITY" aw="BIRMINGHAM" a={f >= th ? 3 : 2} b={1} clock="FA CUP FINAL · 1956" f={f} flipF={th} y={200} fs={74} />}
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** 17 minutes left: striker (white, from the right) breaks through; keeper dives at his feet; knee → freeze + red ring. */
const Collision: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sv = wf('collision', 'seventeen'), dv = wf('collision', 'dives'), pm = wf('collision', 'peter'), kn = wf('collision', 'knee'), nk = wf('collision', 'neck');
  const tt = f < kn ? f : kn + (f - kn) * 0.15; // slow motion after impact
  const sx = lerp(tt, [0, kn], [1000, 470], (t) => t);
  const dive = lerp(tt, [dv - 2, kn], [0, 1]);
  const kx = lerp(dive, [0, 1], [300, 410], (t) => t);
  const flash = f >= kn && f < kn + 4 ? 1 : 0;
  const shake = f >= kn && f < kn + 10 ? Math.sin(f * 3) * 16 : 0;
  return (
    <AbsoluteFill style={{background: C.bg, translate: `${shake}px 0px`}}>
      <Cam d={d} from={1.0} to={1.25} origin="40% 70%">
        <Stadium f={f} />
        <Goal x={60} f={f} ripple={0} />
        <Ball x={sx - 60 + (f < kn ? Math.sin(tt / 2) * 6 : 0)} y={1350} r={18} />
        <Athlete x={sx} y={1370} s={0.95} dir={-1} pose={f < kn ? runPose(tt / 3, 0.9) : {lean: 18, hips: [-60, 20], knees: [80, 20], sh: [-40, 40], el: [30, 30]}} shirt={BIR} />
        <Rot x={kx} y={1370} deg={dive * 80}>
          <Athlete x={kx} y={1370} s={0.95} dir={1} pose={dive > 0.3 ? divePose : keepPose(f)} shirt={KEEP} />
        </Rot>
        {f >= kn && (
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <circle cx={470} cy={1190} r={lerp(f, [kn, kn + 8], [20, 110])} fill="none" stroke="#ff4b3a" strokeWidth={10} opacity={lerp(f, [kn, nk + 20], [1, 0.6])} style={{filter: 'drop-shadow(0 0 20px #ff4b3a)'}} />
          </svg>
        )}
      </Cam>
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.7}} />
      {f >= kn && <AbsoluteFill style={{background: 'rgba(120,0,0,0.18)'}} />}
      <Board h="MAN CITY" aw="BIRMINGHAM" a={3} b={1} clock="17 MIN LEFT" f={f} y={170} fs={64} />
      <Label text="PETER MURPHY · BIRMINGHAM" x={50} y={420} color={BIR} inF={pm - 3} f={f} size={44} align="right" />
      <Stamp text="KNEE TO THE NECK" x={130} y={560} inF={kn} f={f} color="#ff4b3a" size={108} rot={-4} box />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** No subs: the board shows nobody; fog (blur + haze) closes in; shots fly at him and he keeps saving. */
const NoSubs: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sb = wf('nosubs', 'substitutes'), pl = wf('nosubs', 'plays'), fg = wf('nosubs', 'fog'), sa = wf('nosubs', 'saving');
  const fog = lerp(f, [fg - 8, fg + 6], [0, 1]) * (1 - lerp(f, [sa - 4, sa + 10], [0, 0.6]));
  const saveT = (k: number) => sa - 26 + k * 13;
  const shot = (k: number) => lerp(f, [saveT(k) - 12, saveT(k)], [0, 1], (t) => t);
  const save = [0, 1, 2].findIndex((k) => f >= saveT(k) - 3 && f < saveT(k) + 6);
  const up = lerp(f, [pl - 6, pl + 14], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{filter: `blur(${fog * 9}px)`}}>
        <Cam d={d} from={1.06} to={1.0}>
          <Stadium f={f} />
          <Goal x={60} f={f} ripple={0} />
          <Rot x={430} y={1370} deg={(1 - up) * 70 + Math.sin(f / 7) * 3 * up + (save >= 0 ? (save % 2 ? -18 : 18) : 0)}>
            <Athlete x={430} y={1370} s={0.95} dir={1} pose={save >= 0 ? divePose : keepPose(f)} shirt={KEEP} />
          </Rot>
          {[0, 1, 2].map((k) => {
            const t = shot(k);
            if (t <= 0 || f > saveT(k) + 6) return null;
            return <Ball key={k} x={lerp(t, [0, 1], [1100, 470 + (k - 1) * 40])} y={lerp(t, [0, 1], [1200 - k * 120, 1050 + k * 60])} r={20} glow={t > 0.9 ? '#f2c14e' : undefined} />;
          })}
        </Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 40% 60%, rgba(230,235,240,${fog * 0.1}) 0%, rgba(210,215,222,${fog * 0.5}) 70%)`}} />
      {/* substitutes board: empty */}
      <div style={{position: 'absolute', left: 120, right: 120, top: 200, background: 'rgba(4,5,8,0.9)', border: `4px solid ${C.gold}`, padding: '14px 26px', textAlign: 'center', opacity: lerp(f, [sb - 8, sb - 2], [0, 1])}}>
        <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 8, color: C.gold}}>SUBSTITUTES ALLOWED</div>
        <div style={{fontFamily: 'Bebas', fontSize: 170, lineHeight: 1, color: '#ff4b3a'}}>0</div>
      </div>
      <Stamp text="SAVE." x={600} y={760} inF={saveT(0) - 1} f={f} color={C.gold} size={100} rot={-6} />
      <Stamp text="SAVE." x={560} y={880} inF={saveT(1) - 1} f={f} color={C.gold} size={100} rot={4} />
      <Stamp text="SAVE." x={620} y={1000} inF={saveT(2) - 1} f={f} color={C.gold} size={100} rot={-3} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Payoff: Cup lifted in confetti → "3 DAYS LATER" → X-ray lightbox, the crack lights up on "broken". */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cu = wf('payoff', 'cup'), th = wf('payoff', 'three'), xr = wf('payoff', 'xray'), br = wf('payoff', 'broken');
  const toX = lerp(f, [th - 4, xr], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{opacity: 1 - toX}}>
        <Cam d={d} from={1.15} to={1.0} y={[40, -10]}>
          <Stadium f={f} flash warm={1.3} />
          <Athlete x={540} y={1380} s={1.2} dir={1} pose={liftPose(f)} shirt={KEEP} />
          <Trophy x={530} y={lerp(f, [cu - 10, cu + 4], [1100, 760]) - Math.abs(Math.sin(f / 4)) * 16} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            {[...Array(60)].map((_, i) => <rect key={i} x={(random('pc' + i) * 1080 + Math.sin(f / 7 + i) * 30)} y={(f * (6 + random('ps' + i) * 8) + random('py' + i) * 400) % 1400 + 100} width={14} height={8} fill={i % 3 ? C.gold : CITY} opacity={0.85} />)}
          </svg>
        </Cam>
        <Stamp text="CUP WINNERS · 3–1" x={110} y={220} inF={cu - 4} f={f} color={C.gold} size={100} rot={-3} box />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: toX, background: 'radial-gradient(circle at 50% 50%, #0d2430, #020507 75%)'}}>
        {/* lightbox frame */}
        <div style={{position: 'absolute', left: 110, right: 110, top: 380, height: 1150, border: '10px solid #1c2a30', background: 'rgba(143,227,255,0.06)', boxShadow: `0 0 80px rgba(143,227,255,0.25) inset`}} />
        <XRay x={540} y={1000} s={0.95} crack={lerp(f, [br - 2, br + 10], [0, 1])} scan={lerp(f, [xr - 6, br - 4], [0, 1], (t) => t)} />
      </AbsoluteFill>
      <Stamp text="3 DAYS LATER" x={250} y={200} inF={th - 2} f={f} color="#fff" size={110} rot={-2} />
      <Stamp text="BROKEN NECK" x={170} y={1560} inF={br} f={f} color="#ff4b3a" size={140} rot={-4} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** First foreigner voted Footballer of the Year: newspaper headline lands over a medal glint. */
const Legacy: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('legacy', 'first'), fo = wf('legacy', 'footballer');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[-30, 30]}>
        <Stadium f={f} warm={0.9} />
        <Athlete x={540} y={1400} s={1.15} dir={1} pose={keepPose(f)} shirt={KEEP} />
        <Particles n={40} color={C.gold} seed="lg" size={[2, 5]} speed={0.5} opacity={0.6} />
      </Cam>
      <Paper top={300} kicker="1956 · FOOTBALL WRITERS' VOTE" head="FOOTBALLER OF THE YEAR" sub="FIRST FOREIGN WINNER" f={f} inF={fi - 2} subF={fo + 6} rot={-2} size={104} />
      <Stamp text="FIRST" x={640} y={140} inF={fi} f={f} color={C.gold} size={120} rot={6} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Loop: back to the hook image (Cup aloft) with the line that makes frame 0 the answer. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const kp = wf('loop', 'keeper');
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <Hook d={d} endMode />
      <Stamp text="THE KEEPER THEY" x={110} y={260} inF={kp - 4} f={f} color="#fff" size={120} rot={-3} />
      <Stamp text="DIDN'T WANT" x={110} y={390} inF={kp + 4} f={f} color={C.gold} size={150} rot={-3} box />
    </AbsoluteFill>
  );
};

export const TrautmannVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.35}} map={{hook: Hook, twist: Twist, context: Context, signing: Signing, rabbi: Rabbi, final: Final, collision: Collision, nosubs: NoSubs, payoff: Payoff, legacy: Legacy, loop: Loop}} />
    <Captions words={timing.words} top={1600} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['broken', 'neck', 'gone', 'trautmann', 'paratrooper', 'stayed', 'protest', 'altmann', 'one', 'final', 'three', 'knee', 'fog', 'saving', 'cup', 'xray', 'first', 'want']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const trautmannFrames = Math.ceil((timing.duration + 0.35) * FPS);
