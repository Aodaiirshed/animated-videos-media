import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Bergkamp_scenes.json';

// SecretFootFiles — Dennis Bergkamp: fear of flying after the 1994 World Cup → the 1998 goal v Argentina.
// Fixed identity: BERGKAMP = orange tint + gold rim, always the central figure; ARGENTINA = sky blue; attacks go LEFT→RIGHT (goal on the right). No crests, no numbers.
const timing = T as unknown as Timing;
const C = {bg: '#07080a', gold: '#f2c14e', paper: '#e9dfc8', red: '#d6342c', ink: '#151210', white: '#e8e8ee', chalk: '#e9efe6'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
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
/** Rotate any full-frame child around a point (for dives / tilted heads). */
const Rot: React.FC<{x: number; y: number; deg: number; children: React.ReactNode}> = ({x, y, deg, children}) => (
  <AbsoluteFill style={{transformOrigin: `${x}px ${y}px`, rotate: `${deg}deg`}}>{children}</AbsoluteFill>
);
const Paper: React.FC<{top: number; kicker: string; head: string; sub?: string; f: number; inF: number; subF?: number; rot?: number; size?: number}> = ({top, kicker, head, sub, f, inF, subF = 9999, rot = -2, size = 112}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top, background: C.paper, padding: '16px 26px 18px', rotate: `${rot}deg`, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', opacity: lerp(f, [inF - 6, inF + 2], [0, 1]), scale: String(lerp(f, [inF - 6, inF + 6], [1.4, 1]))}}>
    <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>{kicker}</div>
    <div style={{fontFamily: 'Bebas', fontSize: size, lineHeight: 1, color: C.ink, marginTop: 8}}>{head}</div>
    {sub && <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226', opacity: lerp(f, [subF - 4, subF + 4], [0, 1])}}>{sub}</div>}
  </div>
);

/* ---------- Bergkamp story ---------- */
const BK = '#ff8a2a', ARG = '#8fd0f2', NED = '#ff8a2a';
const RED = '#ff4b3a';

/** Night sky with stars (for flight scenes). */
const Sky: React.FC<{f: number; tint?: string}> = ({f, tint = '#13213a'}) => (
  <>
    <AbsoluteFill style={{background: `linear-gradient(#020409 0%, ${tint} 100%)`}} />
    <Particles n={70} color="#dfe6f2" seed={'sky' + tint} size={[1, 3]} speed={0.15} opacity={0.55} dir={[-1, 0]} />
  </>
);

/** Night airport apron: horizon lights, tarmac with perspective lines, blinking runway lights. */
const Apron: React.FC<{f: number; bright?: number}> = ({f, bright = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="apsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#020409" /><stop offset="100%" stopColor={bright ? "#3a5582" : "#1b2740"} /></linearGradient>
      <radialGradient id="apglow"><stop offset="0%" stopColor="#ffe6a6" stopOpacity={0.5} /><stop offset="100%" stopColor="#ffe6a6" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#apsky)" />
    <circle cx={880} cy={1080} r={420 + bright * 300} fill="url(#apglow)" opacity={0.5 + bright * 0.5} />
    {bright > 0 && <circle cx={300} cy={1060} r={520} fill="url(#apglow)" opacity={0.7} />}
    <rect x={0} y={1080} width={W} height={40} fill="#0b111c" />
    {[...Array(26)].map((_, i) => <circle key={i} cx={i * 44 + 10} cy={1100} r={4} fill={i % 4 ? '#f7d98a' : '#9fd0ff'} opacity={0.5 + 0.5 * Math.sin(f / 6 + i)} />)}
    <path d="M0 1120 L1080 1120 L1080 1920 L0 1920 Z" fill={bright ? "#22262f" : "#0c0e12"} />
    {[...Array(9)].map((_, i) => <path key={i} d={`M${540 + (i - 4) * 40} 1120 L${540 + (i - 4) * 330} 1920`} stroke="#232833" strokeWidth={4} />)}
    {[...Array(7)].map((_, i) => { const y = 1130 + ((i * 120 + f * 9) % 800); return <rect key={'d' + i} x={530} y={y} width={20} height={20 + (y - 1120) * 0.12} fill="#e9d48a" opacity={0.55} />; })}
  </svg>
);

/** Side-view airliner facing +x. engine 1 = glowing, 0 = dead; smoke 0..1 trails from the engine. */
const Plane: React.FC<{x: number; y: number; s?: number; rot?: number; engine?: number; smoke?: number; f: number; lit?: number; o?: number}> = ({x, y, s = 1, rot = 0, engine = 1, smoke = 0, f, lit = 1, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} style={{filter: 'drop-shadow(0 0 14px rgba(242,193,78,0.35))'}}>
      {smoke > 0 && [...Array(14)].map((_, k) => {
        const p = ((f * 0.6 + k * 7) % 98) / 98;
        return <circle key={k} cx={-140 - p * 900} cy={112 - p * 60 + Math.sin(k + f / 9) * 14} r={30 + p * 90} fill="#5d6068" opacity={smoke * 0.55 * (1 - p)} />;
      })}
      <path d="M-430 -40 L-505 -240 L-425 -240 L-300 -40 Z" fill="#0d0f14" stroke={C.gold} strokeWidth={4} />
      <path d="M-440 -40 L330 -44 Q445 -40 478 8 Q445 52 330 52 L-410 52 Q-462 40 -470 4 Z" fill="#101219" stroke={C.gold} strokeWidth={5} />
      {[...Array(24)].map((_, i) => <rect key={i} x={-350 + i * 28} y={-18} width={14} height={18} rx={4} fill="#ffd98a" opacity={lit * (0.55 + 0.35 * Math.sin(i * 1.7))} />)}
      <path d="M360 -14 Q420 -14 440 6 L360 6 Z" fill="#2a3242" />
      <path d="M-60 24 L-230 170 L-150 170 L110 24 Z" fill="#0b0d12" stroke={C.gold} strokeWidth={3} />
      <ellipse cx={-80} cy={118} rx={84} ry={30} fill="#15171e" stroke={C.gold} strokeWidth={3} />
      <circle cx={-168} cy={118} r={26} fill={engine > 0.5 ? '#ffb347' : '#2b2b2b'} opacity={engine > 0.5 ? 0.6 + 0.4 * Math.sin(f) : 1} style={{filter: engine > 0.5 ? 'blur(4px)' : 'none'}} />
      <circle cx={420} cy={-50} r={6} fill={f % 20 < 10 ? '#ff3030' : '#330000'} />
    </g>
  </svg>
);

/** 0 s: night apron, airliner taxiing behind him; he walks away from the stairs. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fl = wf('hook', 'fly'), ev = wf('hook', 'ever');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.16} to={1.02} y={[30, 0]}>
        <Apron f={f} bright={1} />
        <Plane x={700 + f * 4} y={930} s={0.95} f={f} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* boarding stairs left behind */}
          <path d="M560 1300 L760 980 L800 980 L800 1300 Z" fill="#14161c" stroke={C.gold} strokeWidth={3} />
          {[...Array(8)].map((_, i) => <line key={i} x1={575 + i * 25} y1={1270 - i * 38} x2={800} y2={1270 - i * 38} stroke="#3a3428" strokeWidth={4} />)}
          <rect x={540} y={1300} width={290} height={30} fill="#1d2028" />
        </svg>
        <Athlete x={lerp(f, [0, d], [470, 380], (t) => t)} y={1560} s={1.25} dir={-1} pose={runPose(f / 5, 0.3)} shirt={BK} />
      </Cam>
      <Label text="THE NON-FLYING DUTCHMAN" x={60} y={150} color={C.gold} inF={fl - 4} f={f} size={50} />
      <Stamp text="NEVER AGAIN" x={150} y={260} inF={ev - 2} f={f} color={RED} size={140} rot={-4} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** "One of the world's best strikers": he volleys into the right-hand goal; net ripples; bowl flashes. */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wd = wf('twist', 'worlds'), bs = wf('twist', 'best'), st = wf('twist', 'strikers');
  const kt = lerp(f, [wd - 12, wd], [0, 1], (t) => t);
  const bt = lerp(f, [wd, wd + 8], [0, 1], (t) => t);
  const scored = f > wd + 8;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} x={[30, -30]} origin="60% 70%">
        <Stadium f={f} flash={scored} />
        <Goal x={1060} flip f={f} ripple={scored ? lerp(f, [wd + 8, wd + 30], [1, 0]) : 0} />
        <Athlete x={430} y={1390} s={1.05} dir={1} pose={f < wd + 6 ? kickPose(kt) : celebPose(f)} shirt={BK} />
        <Ball x={lerp(bt, [0, 1], [520, 960])} y={lerp(bt, [0, 1], [1360, 1190])} r={20} glow={bt > 0 && bt < 1 ? C.gold : undefined} />
      </Cam>
      <Stamp text="WORLD-CLASS" x={140} y={300} inF={bs - 2} f={f} color={C.gold} size={140} rot={-3} box />
      <Label text="STRIKER" x={150} y={480} color="#fff" inF={st - 2} f={f} size={70} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Name card → 1994, USA: airliner crosses the night along a dotted flight path; an engine dies, smoke, judder. */
const Context: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dn = wf('context', 'dennis'), yr = wf('context', '1994'), en = wf('context', 'engine'), ct = wf('context', 'cut');
  const sky = lerp(f, [yr - 6, yr + 4], [0, 1]);
  const card = 1 - lerp(f, [en - 12, en - 4], [0, 1]);
  const dead = f >= en + 2;
  const shake = f >= en && f < en + 14 ? Math.sin(f * 2.7) * 7 : 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{opacity: 1 - sky}}>
        <Cam d={d} from={1.0} to={1.1}>
          <Stadium f={f} warm={0.7} />
          <Athlete x={540} y={1480} s={1.2} dir={1} pose={standPose(f)} shirt={BK} />
        </Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: sky, translate: `${shake}px ${shake * 0.6}px`}}>
        <Sky f={f} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M-100 1200 Q540 500 1180 1000" stroke={C.gold} strokeWidth={5} strokeDasharray="22 18" fill="none" opacity={0.55} />
        </svg>
        <Plane x={lerp(f, [yr - 6, d], [150, 720], (t) => t)} y={950 + lerp(f, [ct, ct + 16], [0, 90]) + (dead ? Math.sin(f / 2) * 5 : 0)} s={0.62} rot={lerp(f, [ct, ct + 16], [-4, 9])} f={f} engine={dead ? 0 : 1} smoke={lerp(f, [en, en + 12], [0, 1])} />
        {f >= en && f < en + 4 && <AbsoluteFill style={{background: RED, opacity: 0.25}} />}
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: card}}><Paper top={300} kicker="THE STRIKER · NETHERLANDS" head="DENNIS BERGKAMP" f={f} inF={dn} rot={-2} size={120} /></AbsoluteFill>
      <Label text="WORLD CUP · USA 1994" x={60} y={170} color={C.gold} inF={yr - 3} f={f} size={60} />
      <Stamp text="ENGINE CUT OUT" x={110} y={360} inF={ct - 2} f={f} color={RED} size={120} rot={-4} box />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

/** Bomb scare: inside the cabin, rows of heads, red alert light pulsing; the frame shakes. */
const Scare: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bo = wf('scare', 'bomb');
  const pulse = f >= bo - 4 ? 0.5 + 0.5 * Math.sin(f / 2.2) : 0;
  const shake = f >= bo - 2 ? Math.sin(f * 2.3) * 6 : 0;
  return (
    <AbsoluteFill style={{background: '#050507', translate: `${shake}px 0px`}}>
      <Cam d={d} from={1.0} to={1.14} origin="50% 40%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1a1c22" /><stop offset="100%" stopColor="#08090b" /></linearGradient></defs>
          <rect width={W} height={H} fill="url(#cab)" />
          <path d="M0 0 L380 620 L700 620 L1080 0 Z" fill="#202329" />
          <path d="M380 620 L700 620 L1080 1920 L0 1920 Z" fill="#111318" />
          {[...Array(6)].map((_, r) => {
            const k = 1 - r * 0.15, y = 1500 - r * 150, sp = 470 * k;
            return (
              <g key={r} opacity={1 - r * 0.12}>
                {[-1, 1].map((side) => [0, 1].map((j) => (
                  <g key={side + '' + j}>
                    <rect x={540 + side * (80 * k + j * 170 * k) - (side < 0 ? 160 * k : 0)} y={y - 200 * k} width={160 * k} height={220 * k} rx={30 * k} fill="#16181e" stroke="#3a3a44" strokeWidth={3} />
                    <circle cx={540 + side * (80 * k + j * 170 * k) + (side < 0 ? -80 * k : 80 * k)} cy={y - 230 * k + Math.sin(f / 4 + r + j) * 2} r={46 * k} fill="#0a0a0c" stroke={C.gold} strokeWidth={2} opacity={0.9} />
                  </g>
                )))}
                <rect x={540 - sp} y={y - 280 * k} width={2 * sp} height={8} fill="#2a2d35" />
              </g>
            );
          })}
          {[...Array(5)].map((_, i) => <circle key={i} cx={540} cy={110 + i * 110} r={20 - i * 2} fill={RED} opacity={pulse} style={{filter: 'blur(3px)'}} />)}
        </svg>
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 20%, rgba(255,40,30,${pulse * 0.45}), rgba(80,0,0,${pulse * 0.3}) 70%)`}} />
      <Stamp text="BOMB SCARE" x={170} y={330} inF={bo - 2} f={f} color={RED} size={160} rot={-4} box />
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

/** At the terminal window: a plane climbs away without him; the quote fills in; the boarding pass tears. */
const Vow: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ow = wf('vow', 'own'), si = wf('vow', 'simply'), nt = wf('vow', 'not'), ev = wf('vow', 'ever');
  const tear = lerp(f, [nt, nt + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#06070a'}}>
      <Cam d={d} from={1.0} to={1.08} x={[-20, 20]}>
        <Apron f={f} />
        <Plane x={lerp(f, [0, d], [380, 980], (t) => t)} y={lerp(f, [0, d], [1040, 640], (t) => t * t)} s={0.55} rot={-12} f={f} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* terminal window mullions + dark frame */}
          <path d="M0 0 L1080 0 L1080 560 L0 560 Z" fill="#06070a" />
          <path d="M0 1380 L1080 1380 L1080 1920 L0 1920 Z" fill="#090a0d" />
          {[0, 360, 720, 1080].map((x) => <rect key={x} x={x - 12} y={560} width={24} height={820} fill="#0d0e12" />)}
          <rect x={0} y={548} width={W} height={24} fill="#0d0e12" />
          <rect x={0} y={1370} width={W} height={20} fill="#16171c" stroke={C.gold} strokeWidth={2} />
        </svg>
        <Athlete x={760} y={1660} s={1.1} dir={1} pose={standPose(f)} shirt={BK} />
        {/* boarding pass, tearing */}
        {[0, 1].map((h) => (
          <div key={h} style={{position: 'absolute', left: 150 + h * 190, top: 1130, width: 190, height: 220, overflow: 'hidden', rotate: `${(h ? 1 : -1) * tear * 14 - 6}deg`, translate: `${(h ? 1 : -1) * tear * 40}px ${tear * 60}px`, transformOrigin: h ? '0% 100%' : '100% 100%'}}>
            <div style={{position: 'absolute', left: -h * 190, width: 380, height: 220, background: C.paper, padding: '14px 18px', boxSizing: 'border-box'}}>
              <div style={{fontFamily: 'Bebas', fontSize: 52, color: C.ink, lineHeight: 1}}>BOARDING PASS</div>
              <div style={{fontFamily: 'Oswald', fontSize: 26, color: '#3a3226', marginTop: 8}}>FLIGHT · GATE · SEAT</div>
              <div style={{marginTop: 14, height: 60, background: 'repeating-linear-gradient(90deg,#151210 0 6px,transparent 6px 11px)'}} />
            </div>
          </div>
        ))}
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 150, fontFamily: 'Bebas', color: '#fff', textShadow: '0 6px 24px #000'}}>
        <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, color: C.gold, opacity: lerp(f, [ow - 4, ow + 2], [0, 1])}}>IN HIS OWN WORDS</div>
        <div style={{fontSize: 112, lineHeight: 1.02, marginTop: 8, opacity: lerp(f, [si - 6, si], [0, 1]), translate: `0px ${lerp(f, [si - 6, si + 4], [20, 0])}px`}}>“I'M SIMPLY NOT FLYING AGAIN.</div>
      </div>
      <Stamp text="EVER.”" x={70} y={420} inF={ev - 2} f={f} color={C.gold} size={150} rot={-3} />
      <Label text="DENNIS BERGKAMP · AUTOBIOGRAPHY, 2013" x={74} y={590} color="#cfc6b0" inF={ev} f={f} size={30} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Contract talks: a wage bar; a tenth is cut off in red; a crossed-out plane explains why. */
const Cost: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ar = wf('cost', 'arsenal'), co = wf('cost', 'cost'), te = wf('cost', 'tenth'), fl = wf('cost', 'fly');
  const cut = lerp(f, [te - 2, te + 10], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#060608'}}>
      <Office f={f} tint="#c8302a" side="R" lamp={0.9} />
      <Cam d={d} from={1.04} to={1.0} rot={[-1, 1]}>
        <Suit x={830} y={1190} s={0.9} dir={-1} f={f} tint={C.gold} arm={0.2} />
        <div style={{position: 'absolute', left: 90, right: 160, top: 640, height: 640, background: C.paper, rotate: '-2deg', padding: '30px 40px', boxShadow: '0 40px 80px #000'}}>
          <div style={{fontFamily: 'Bebas', fontSize: 86, color: C.ink, borderBottom: '4px solid #3a3226', lineHeight: 1}}>PLAYER CONTRACT</div>
          <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226', marginTop: 18, letterSpacing: 3}}>WAGES</div>
          <div style={{position: 'relative', marginTop: 12, height: 90, background: '#d8ccb0', border: '3px solid #3a3226'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${lerp(f, [co - 10, co + 6], [0, 90])}%`, background: '#b8891f'}} />
            <div style={{position: 'absolute', left: '90%', top: 0, bottom: 0, width: '10%', background: RED, opacity: lerp(f, [co + 2, co + 8], [0, 1]), translate: `${cut * 60}px ${cut * 260}px`, rotate: `${cut * 28}deg`}} />
          </div>
          <div style={{fontFamily: 'Oswald', fontSize: 30, color: '#3a3226', marginTop: 30, lineHeight: 1.6}}>MEETING NOTE: HE WON'T FLY</div>
          <svg width={600} height={120}><path d="M20 90 C 80 20, 120 120, 180 60 S 300 20, 340 90" stroke="#0d1b4a" strokeWidth={6} fill="none" /></svg>
        </div>
      </Cam>
      <Label text="ARSENAL · CONTRACT TALKS" x={60} y={170} color={C.gold} inF={ar - 4} f={f} size={54} />
      <Stamp text="−10%" x={620} y={330} inF={te} f={f} color={RED} size={170} rot={-6} box />
      <div style={{position: 'absolute', left: 70, top: 1340, display: 'flex', alignItems: 'center', gap: 20, opacity: lerp(f, [fl - 6, fl], [0, 1])}}>
        <svg width={120} height={90}><path d="M10 50 L100 40 L112 46 L100 52 L10 56 Z M50 46 L30 15 L45 15 L72 46 Z M50 52 L30 82 L45 82 L72 52 Z" fill="#fff" /><line x1={8} y1={84} x2={112} y2={6} stroke={RED} strokeWidth={10} /></svg>
        <div style={{fontFamily: 'Bebas', fontSize: 76, color: '#fff', textShadow: '0 4px 16px #000'}}>BECAUSE HE WOULDN'T FLY</div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** By car (night road rushing), by train (lit carriages streak past), and the away game he missed. */
const Roads: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dr = wf('roads', 'drove'), tr = wf('roads', 'trains'), fo = wf('roads', 'faroff'), mi = wf('roads', 'missed');
  const p2 = lerp(f, [tr - 6, tr], [0, 1]), p3 = lerp(f, [fo - 6, fo], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#040508'}}>
      {/* car */}
      <AbsoluteFill style={{opacity: 1 - p2}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#05070c" />
          <path d="M540 700 L-300 1920 L1380 1920 Z" fill="#101218" />
          {[...Array(8)].map((_, i) => { const p = ((i / 8 + f * 0.03) % 1); const y = 700 + p * p * 1220; return <rect key={i} x={540 - 6 - p * 18} y={y} width={12 + p * 36} height={20 + p * 140} fill="#e9d48a" opacity={0.8} />; })}
          <path d="M540 700 L-300 1920" stroke="#3a3428" strokeWidth={6} /><path d="M540 700 L1380 1920" stroke="#3a3428" strokeWidth={6} />
          {/* car from behind: tail lights */}
          <g transform={`translate(${540 + Math.sin(f / 10) * 20},${1260}) scale(1.1)`}>
            <path d="M-210 120 L-180 -10 Q-120 -90 0 -90 Q120 -90 180 -10 L210 120 Z" fill="#0b0c10" stroke={C.gold} strokeWidth={4} />
            <rect x={-200} y={40} width={80} height={26} rx={6} fill="#ff3a2a" style={{filter: 'blur(2px)'}} />
            <rect x={120} y={40} width={80} height={26} rx={6} fill="#ff3a2a" style={{filter: 'blur(2px)'}} />
            <path d="M-130 -20 Q0 -70 130 -20 L110 10 L-110 10 Z" fill="#1d2433" />
            <circle cx={-40} cy={-30} r={30} fill="#0b0c10" stroke={C.gold} strokeWidth={2} />
          </g>
          <circle cx={540} cy={690} r={120} fill="#ffe6a6" opacity={0.12} />
        </svg>
        <Stamp text="BY CAR" x={90} y={260} inF={dr - 2} f={f} color={C.gold} size={140} rot={-3} box />
      </AbsoluteFill>
      {/* train */}
      <AbsoluteFill style={{opacity: p2 * (1 - p3)}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#070a12" />
          <rect x={0} y={1180} width={W} height={10} fill="#3a3428" />
          {[...Array(4)].map((_, c) => {
            const x = ((c * 620 - f * 38) % 2480 + 2480) % 2480 - 620;
            return (
              <g key={c} transform={`translate(${x},760)`}>
                <rect x={0} y={0} width={600} height={400} rx={30} fill="#11141b" stroke={C.gold} strokeWidth={4} />
                {[...Array(6)].map((_, w) => <rect key={w} x={30 + w * 95} y={60} width={70} height={110} rx={10} fill="#ffd98a" opacity={0.75} />)}
                <rect x={0} y={250} width={600} height={14} fill={C.gold} opacity={0.5} />
              </g>
            );
          })}
          {[...Array(12)].map((_, i) => <rect key={'l' + i} x={((i * 157 - f * 70) % 1300 + 1300) % 1300 - 100} y={700 + (i % 6) * 90} width={180} height={3} fill="#fff" opacity={0.25} />)}
        </svg>
        <Stamp text="BY TRAIN" x={90} y={330} inF={tr - 2} f={f} color={C.gold} size={140} rot={-3} box />
      </AbsoluteFill>
      {/* missed away game */}
      <AbsoluteFill style={{opacity: p3}}>
        <Cam d={d} from={1.1} to={1.0}>
          <Stadium f={f} warm={0.6} />
        </Cam>
        <div style={{position: 'absolute', left: 90, right: 90, top: 560, background: 'rgba(4,5,8,0.9)', border: `4px solid ${C.gold}`, padding: '24px 32px', textAlign: 'center'}}>
          <div style={{fontFamily: 'Oswald', fontSize: 38, letterSpacing: 8, color: C.gold}}>EUROPEAN AWAY GAME</div>
          <div style={{fontFamily: 'Bebas', fontSize: 110, color: '#fff', lineHeight: 1.05}}>TOO FAR BY ROAD</div>
        </div>
        <Stamp text="MISSED" x={260} y={840} inF={mi - 2} f={f} color={RED} size={170} rot={-6} box />
      </AbsoluteFill>
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const ENG = '330,260 400,250 390,330 450,420 470,520 520,620 540,700 470,740 380,760 300,770 350,700 310,640 330,560 290,480 320,400 300,330';
const FRA = '520,880 700,820 860,900 900,1080 830,1280 700,1320 560,1280 470,1150 420,1000';
/** 1994 → 1998; a map: France lights up gold, a dotted land route runs London → Paris → Marseille; plane crossed out. */
const Turn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const yr = wf('turn', '1998'), fr = wf('turn', 'france'), pl = wf('turn', 'plane'), ne = wf('turn', 'needed');
  const year = Math.round(lerp(f, [0, yr + 4], [1994, 1998], (t) => t));
  const map = lerp(f, [yr + 6, fr - 2], [0, 1]);
  const glow = lerp(f, [fr - 2, fr + 8], [0, 1]);
  const route = lerp(f, [fr + 4, ne], [0, 1], (t) => t);
  const pts: [number, number][] = [[450, 720], [520, 840], [650, 960], [720, 1120], [760, 1290]];
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const tot = seg.reduce((a, b) => a + b, 0);
  let left = route * tot, cx = pts[0][0], cy = pts[0][1];
  for (let i = 0; i < seg.length && left > 0; i++) { const k = Math.min(1, left / seg[i]); cx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k; cy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k; left -= seg[i]; }
  return (
    <AbsoluteFill style={{background: '#04070d'}}>
      <AbsoluteFill style={{opacity: map}}>
        <Cam d={d} from={1.12} to={1.0} y={[-60, 0]}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#061226" />
            {[...Array(18)].map((_, i) => <path key={i} d={`M0 ${200 + i * 90} Q540 ${170 + i * 90 + Math.sin(f / 20 + i) * 10} 1080 ${200 + i * 90}`} stroke="#0d1f3a" strokeWidth={2} fill="none" />)}
            <polygon points={ENG} fill="#151a22" stroke="#6a6250" strokeWidth={4} />
            <polygon points={FRA} fill={`rgba(242,193,78,${0.15 + glow * 0.25})`} stroke={C.gold} strokeWidth={4 + glow * 4} style={{filter: `drop-shadow(0 0 ${glow * 30}px ${C.gold})`}} />
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="20 16" opacity={0.25} />
            <path d={`M${pts[0][0]} ${pts[0][1]} ${pts.slice(1).map((p) => `L${p[0]} ${p[1]}`).join(' ')}`} fill="none" stroke={C.gold} strokeWidth={10} strokeDasharray={tot} strokeDashoffset={tot * (1 - route)} />
            {[[450, 720, 'LONDON'], [650, 960, 'PARIS'], [760, 1290, 'MARSEILLE']].map(([x, y, n]) => (
              <g key={n as string}><circle cx={x as number} cy={y as number} r={14} fill="#fff" /><text x={(x as number) + 26} y={(y as number) + 12} fontFamily="Oswald" fontSize={36} fill="#fff" letterSpacing={3} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 6}}>{n}</text></g>
            ))}
            {route > 0 && <g transform={`translate(${cx},${cy})`}><rect x={-34} y={-20} width={68} height={40} rx={10} fill={C.gold} /><circle cx={-18} cy={22} r={7} fill="#000" /><circle cx={18} cy={22} r={7} fill="#000" /></g>}
          </svg>
        </Cam>
      </AbsoluteFill>
      <div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: 'Bebas', fontSize: 300, lineHeight: 1, color: '#fff', textShadow: '0 8px 40px #000', opacity: 1 - map, scale: String(1 + map * 0.2)}}>{year}</div>
      <Label text="WORLD CUP · FRANCE 1998" x={60} y={170} color={C.gold} inF={fr - 4} f={f} size={60} />
      <div style={{position: 'absolute', left: 70, top: 1380, display: 'flex', alignItems: 'center', gap: 24, opacity: lerp(f, [pl - 4, pl + 2], [0, 1])}}>
        <svg width={130} height={100}><path d="M10 55 L110 44 L124 50 L110 57 L10 62 Z M55 50 L32 15 L48 15 L80 50 Z M55 57 L32 92 L48 92 L80 57 Z" fill="#fff" /><line x1={8} y1={94} x2={124} y2={6} stroke={RED} strokeWidth={11} /></svg>
      </div>
      <Stamp text="NO PLANE NEEDED" x={230} y={1380} inF={ne - 4} f={f} color={C.gold} size={100} rot={-3} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Marseille, quarter-final: orange v sky blue under floodlights; 1–1; the clock ring is nearly full. */
const Final: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ma = wf('final', 'marseille'), ar = wf('final', 'argentina'), on = wf('final', 'one'), ti = wf('final', 'time');
  const ring = lerp(f, [ti - 6, d], [0.86, 0.985], (t) => t);
  const pulse = f > ti ? 0.6 + 0.4 * Math.sin(f / 2) : 1;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.14} to={1.0} y={[-40, 10]}>
        <Stadium f={f} flash />
        <Goal x={1060} flip f={f} />
        {[[260, 1330, NED, 1], [470, 1300, NED, 1], [700, 1320, ARG, -1], [880, 1360, ARG, -1]].map(([x, y, c, dr], i) => (
          <Athlete key={i} x={(x as number) + Math.sin(f / 14 + i) * 30} y={y as number} s={0.62} dir={dr as 1 | -1} pose={runPose(f / 4 + i, 0.6)} shirt={i >= 2 && f < ar - 4 ? '#2a2a30' : (c as string)} />
        ))}
      </Cam>
      <Board h="NED" aw="ARG" a={1} b={1} clock="QUARTER-FINAL · MARSEILLE" f={f} y={160} fs={96} />
      <Label text="4 JULY 1998" x={60} y={400} color="#fff" inF={ma - 2} f={f} size={56} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [ti - 8, ti - 2], [0, 1])}}>
        <circle cx={880} cy={560} r={92} fill="rgba(0,0,0,0.7)" stroke="#333" strokeWidth={16} />
        <circle cx={880} cy={560} r={92} fill="none" stroke={RED} strokeWidth={16} strokeDasharray={2 * Math.PI * 92} strokeDashoffset={2 * Math.PI * 92 * (1 - ring)} transform="rotate(-90 880 560)" opacity={pulse} />
      </svg>
      <Stamp text="TIME ALMOST UP" x={90} y={720} inF={ti - 2} f={f} color={RED} size={110} rot={-3} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Signature: De Boer's long ball arcs across the night sky along a dotted flight path; three touches; goal. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('payoff', 'frank'), se = wf('payoff', 'sends'), th = wf('payoff', 'three'), co = wf('payoff', 'control'), cu = wf('payoff', 'cut'), go = wf('payoff', 'goal');
  const land = co - 2;
  const arc = (t: number): [number, number] => [lerp(t, [0, 1], [170, 640], (x) => x), 1330 - Math.sin(Math.PI * t) * 1000 + t * 20];
  const bt = lerp(f, [se, land], [0, 1], (t) => t);
  const trail = [...Array(40)].map((_, i) => arc((i / 39) * bt));
  const inside = lerp(f, [cu - 2, go - 4], [0, 1], inOut);
  const bx = 690 + inside * 80;
  const shot = lerp(f, [go - 3, go + 4], [0, 1], (t) => t);
  const scored = f >= go + 4;
  const ball: [number, number] = f < land ? arc(bt) : f < go - 3 ? [bx + 40 + Math.sin(f / 2) * 4, 1350] : [lerp(shot, [0, 1], [bx + 40, 960]), lerp(shot, [0, 1], [1350, 1210])];
  const defX = lerp(f, [cu - 6, go], [930, 610], (t) => t);
  const camY = lerp(f, [se, se + 20, land - 10, land + 4], [0, 260, 260, 0], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{translate: `0px ${camY}px`}}>
        <Stadium f={f} flash={scored} warm={scored ? 1.4 : 1} />
        <Goal x={1060} flip f={f} ripple={scored ? lerp(f, [go + 4, go + 30], [1, 0]) : 0} />
        <Athlete x={170} y={1380} s={0.7} dir={1} pose={f < se + 6 ? kickPose(lerp(f, [se - 10, se + 2], [0, 1], (t) => t)) : standPose(f)} shirt={NED} />
        <Rot x={defX} y={1380} deg={f > cu ? lerp(f, [cu, go], [0, -55]) : 0}>
          <Athlete x={defX} y={1380} s={0.95} dir={-1} pose={f > cu ? {lean: -20, hips: [70, 40], knees: [10, 30], sh: [-120, 60], el: [10, 10]} : runPose(f / 4, 0.6)} shirt={ARG} />
        </Rot>
        <Athlete x={bx} y={1390} s={1.0} dir={1} pose={scored ? celebPose(f) : f >= go - 6 ? kickPose(lerp(f, [go - 8, go], [0, 1], (t) => t)) : f >= land - 2 ? {lean: 4, hips: [30, -6], knees: [30, 10], sh: [40, -50], el: [40, 40]} : standPose(f)} shirt={BK} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <polyline points={trail.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="20 16" opacity={f < land + 40 ? 0.9 : lerp(f, [land + 40, land + 60], [0.9, 0])} />
        </svg>
        <Ball x={ball[0]} y={ball[1]} r={20} glow={f < land ? C.gold : undefined} />
        <Label text="FRANK DE BOER" x={70} y={1060} color={NED} inF={fr - 2} f={f} size={48} />
      </AbsoluteFill>
      {scored && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [go + 4, go + 10], [0.6, 0])}} />}
      <Board h="NED" aw="ARG" a={f >= go + 4 ? 2 : 1} b={1} clock={scored ? 'NETHERLANDS WIN' : 'QUARTER-FINAL · MARSEILLE'} f={f} flipF={go + 4} y={130} fs={84} />
      <Stamp text="1 · CONTROL" x={70} y={380} inF={co - 2} f={f} color="#fff" size={96} rot={-2} />
      <Stamp text="2 · CUT INSIDE" x={70} y={490} inF={cu - 2} f={f} color="#fff" size={96} rot={-2} />
      <Stamp text="3 · GOAL" x={70} y={600} inF={go} f={f} color={C.gold} size={130} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Loop: the night sky over the apron; a plane climbs away; the ball drops out of the sky to his foot. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mn = wf('loop', 'man'), fl = wf('loop', 'fly'), br = wf('loop', 'brought'), sk = wf('loop', 'sky');
  const bt = lerp(f, [br - 6, sk + 4], [0, 1], (t) => t * t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -20]}>
        <Apron f={f} />
        <Plane x={lerp(f, [0, d], [560, 1100], (t) => t)} y={lerp(f, [0, d], [700, 420], (t) => t)} s={0.45} rot={-10} f={f} />
        <Athlete x={430} y={1560} s={1.25} dir={1} pose={f > sk ? {lean: 4, hips: [30, -6], knees: [30, 10], sh: [40, -50], el: [40, 40]} : standPose(f)} shirt={BK} />
        <Ball x={lerp(bt, [0, 1], [700, 560])} y={lerp(bt, [0, 1], [200, 1530])} r={22} glow={C.gold} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: bt > 0 ? 1 : 0}}>
          <path d={`M700 200 L${lerp(bt, [0, 1], [700, 560])} ${lerp(bt, [0, 1], [200, 1530])}`} stroke={C.gold} strokeWidth={5} strokeDasharray="18 14" opacity={0.7} />
        </svg>
      </Cam>
      <Stamp text="THE MAN WHO" x={110} y={200} inF={mn - 2} f={f} color="#fff" size={120} rot={-3} />
      <Stamp text="WOULDN'T FLY" x={110} y={330} inF={fl - 4} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

export const BergkampVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.35}} map={{hook: Hook, twist: Twist, context: Context, scare: Scare, vow: Vow, cost: Cost, roads: Roads, turn: Turn, final: Final, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1600} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['fly', 'ever', 'best', 'bergkamp', '1994', 'engine', 'bomb', 'flying', 'tenth', 'drove', 'trains', 'missed', '1998', 'france', 'plane', 'marseille', 'argentina', 'time', 'frank', 'three', 'goal', 'sky']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const bergkampFrames = Math.ceil((timing.duration + 0.35) * FPS);
