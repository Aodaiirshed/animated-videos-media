import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Cantona_scenes.json';

// SecretFootFiles — 26 Nov 1992: Leeds phoned Man Utd to ask for Denis Irwin and ended up selling Eric Cantona.
// Fixed geography (GPT review 1 Dec): LEEDS = pale white, always LEFT/top; UNITED = red, always RIGHT/bottom. No crests, no shirt numbers.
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

/* ---------- scenes ---------- */
/** 0 s: split screen, Leeds office (top, white) rings United office (bottom, red). Receiver already lifting on frame 0. */
const Hook: React.FC<{d: number; endMode?: boolean}> = ({d, endMode = false}) => {
  const f = useCurrentFrame();
  const df = endMode ? 9999 : wf('hook', 'defender');
  const pulse = (f % 18) / 18;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{clipPath: 'inset(0 0 50% 0)'}}>
        <Cam d={d} from={1.12} to={1.02} y={[-40, 0]}>
          <AbsoluteFill style={{translate: '0px -330px'}}>
            <Office f={f} tint={LEE} side="L" />
            <Suit x={300} y={1230} s={0.95} f={f} tint={LEE} arm={0.35 + 0.15 * Math.sin(f / 4)} />
            <Phone x={720} y={1150} s={0.8} f={f} lift={endMode ? 0 : lerp(f, [0, 10], [0.35, 1])} tint={LEE} />
          </AbsoluteFill>
        </Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(50% 0 0 0)'}}>
        <Cam d={d} from={1.0} to={1.1} y={[0, 30]}>
          <AbsoluteFill style={{translate: '0px 400px'}}>
            <Office f={f} tint={UTD} side="R" />
            <Phone x={540} y={960} s={0.8} f={f} ring={endMode ? 0 : lerp(f, [0, 30], [1, 0.4])} lift={endMode ? lerp(f, [0, 20], [1, 0]) : 0} tint={UTD} />
          </AbsoluteFill>
        </Cam>
      </AbsoluteFill>
      {/* the line between them: a signal pulse travelling down */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d="M760 700 C 980 860, 980 1060, 540 1300" stroke={C.gold} strokeWidth={5} fill="none" opacity={0.7} strokeDasharray="14 12" strokeDashoffset={-f * 6} />
        <circle cx={760 + (540 - 760) * pulse} cy={700 + (1300 - 700) * pulse} r={14} fill={C.gold} style={{filter: 'drop-shadow(0 0 12px #f2c14e)'}} />
        <rect x={0} y={955} width={W} height={10} fill="#000" />
      </svg>
      <Label text="LEEDS UNITED" x={60} y={120} color={LEE} inF={-6} f={f} size={58} />
      <Label text="MANCHESTER UNITED" x={60} y={1010} color={UTD} inF={-4} f={f} size={58} align="right" />
      <Stamp text="WANTED: A DEFENDER" x={150} y={330} inF={df - 4} f={f} color={C.gold} size={92} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Signature moment: the white half wipes to red as a backlit silhouette walks out of the Leeds side into United's. */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sl = wf('twist', 'selling'), er = wf('twist', 'eric');
  const walk = lerp(f, [0, d], [0, 1], (t) => t);
  const wipe = lerp(f, [sl - 4, er + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#050506'}}>
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(233,236,244,0.16) 0%, rgba(233,236,244,0.16) ${50 - wipe * 50}%, rgba(214,52,44,0.28) ${50 - wipe * 50}%, rgba(214,52,44,0.28) 100%)`}} />
      <Cam d={d} from={1.05} to={1.15} x={[60, -60]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="tw"><stop offset="0%" stopColor="#fff3cf" /><stop offset="100%" stopColor="#fff3cf" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={540} cy={900} rx={520} ry={700} fill="url(#tw)" opacity={0.35} />
          <path d="M0 1380 L1080 1380 L1080 1920 L0 1920 Z" fill="#0a0a0a" />
          <line x1={540} y1={300} x2={540} y2={1380} stroke={C.gold} strokeWidth={6} opacity={0.8} />
        </svg>
        <Athlete x={lerp(f, [0, d], [260, 760], (t) => t)} y={1380} s={1.25} dir={1} pose={runPose(f / 4.2, 0.62)} shirt={f > er ? UTD : LEE} />
      </Cam>
      <Label text="LEEDS" x={60} y={240} color={LEE} inF={-6} f={f} size={64} />
      <Label text="UNITED" x={60} y={240} color={UTD} inF={-6} f={f} size={64} align="right" />
      <Stamp text="SOLD:" x={110} y={420} inF={sl - 3} f={f} color="#fff" size={110} />
      <Stamp text="ERIC CANTONA" x={110} y={540} inF={er} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Nov 1992 dateline, Leeds = champions: newspaper drops onto the pitch, silhouette lifts trophy (white). */
const Context: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nov = wf('context', 'november'), ch = wf('context', 'champions'), ca = wf('context', 'cantona');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.1} to={1.0} y={[-30, 20]}>
        <Stadium f={f} flash={f > ch} />
        <Athlete x={540} y={1380} s={1.15} dir={1} pose={{lean: Math.sin(f / 9) * 4, hips: [6, -6], knees: [6 + 10 * Math.abs(Math.sin(f / 6)), 6], sh: [170 + Math.sin(f / 4) * 8, -170 - Math.sin(f / 4) * 8], el: [10, -10]}} shirt={LEE} />
        {/* trophy above hands */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(540,${720 - Math.abs(Math.sin(f / 6)) * 18})`} style={{filter: 'drop-shadow(0 0 30px #f2c14e)'}} opacity={lerp(f, [ch - 6, ch + 4], [0.4, 1])}>
            <path d="M-70 -120 L70 -120 Q70 0 0 20 Q-70 0 -70 -120 Z" fill={C.gold} />
            <path d="M-70 -100 Q-120 -100 -110 -50 Q-100 -20 -60 -20" stroke={C.gold} strokeWidth={12} fill="none" />
            <path d="M70 -100 Q120 -100 110 -50 Q100 -20 60 -20" stroke={C.gold} strokeWidth={12} fill="none" />
            <rect x={-14} y={20} width={28} height={50} fill={C.gold} /><rect x={-50} y={66} width={100} height={22} fill={C.gold} />
          </g>
        </svg>
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 170, background: C.paper, padding: '16px 26px', rotate: '-2deg', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', opacity: lerp(f, [nov - 6, nov + 2], [0, 1]), scale: String(lerp(f, [nov - 6, nov + 6], [1.4, 1]))}}>
        <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>NOVEMBER 1992</div>
        <div style={{fontFamily: 'Bebas', fontSize: 112, lineHeight: 1, color: C.ink, marginTop: 8}}>LEEDS: CHAMPIONS</div>
        <div style={{fontFamily: 'Oswald', fontSize: 30, color: '#3a3226', opacity: lerp(f, [ca - 4, ca + 4], [0, 1])}}>…and Cantona helped win it</div>
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

/** The call: two names, a dossier for the target defender. Game state, ≤4 words per beat. */
const Call: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bf = wf('call', 'bill'), me = wf('call', 'martin'), dn = wf('call', 'denis'), chm = wf('call', 'chairman');
  const pulse = (f % 20) / 20;
  const punch = f >= chm ? 1.16 : 1.0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{scale: String(punch), transformOrigin: '75% 55%', filter: f >= chm ? 'brightness(1.1)' : 'none'}}>
      <Cam d={d} from={1.0} to={1.06}>
        <Office f={f} tint={LEE} side="L" />
        <Suit x={250} y={1260} s={0.9} f={f} tint={LEE} arm={0.4 + 0.18 * Math.sin(f / 4)} />
        <Suit x={830} y={1260} s={0.9} dir={-1} f={f + 9} tint={UTD} arm={lerp(f, [me - 4, me + 8], [0, 0.4]) + (f > me + 8 ? 0.12 * Math.sin(f / 5) : 0)} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M360 700 Q540 560 720 700" stroke={C.gold} strokeWidth={5} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 6} opacity={lerp(f, [me - 6, me], [0, 0.8])} />
          <circle cx={360 + 360 * pulse} cy={700 - Math.sin(pulse * Math.PI) * 105} r={12} fill={C.gold} opacity={lerp(f, [me - 6, me], [0, 1])} />
        </svg>
      </Cam>
      </AbsoluteFill>
      <Label text="BILL FOTHERBY" x={50} y={180} color={LEE} inF={bf - 3} f={f} size={60} />
      <Label text="LEEDS DIRECTOR" x={52} y={252} color="#9aa0ac" inF={bf + 2} f={f} size={34} />
      <Label text="MARTIN EDWARDS" x={50} y={340} color={UTD} inF={me - 3} f={f} size={60} align="right" />
      <Label text="UNITED CHAIRMAN" x={52} y={412} color="#b48080" inF={me + 2} f={f} size={34} align="right" />
      {/* dossier card */}
      <div style={{position: 'absolute', left: 250, top: 820, width: 580, background: C.paper, padding: '20px 30px', rotate: `${lerp(f, [dn - 6, dn + 6], [-14, 3])}deg`, translate: `0px ${lerp(f, [dn - 6, dn + 6], [500, 0])}px`, opacity: lerp(f, [dn - 6, dn], [0, 1]), boxShadow: '0 30px 60px rgba(0,0,0,0.7)'}}>
        <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226'}}>TARGET</div>
        <div style={{fontFamily: 'Bebas', fontSize: 104, lineHeight: 1, color: C.ink, marginTop: 6}}>DENIS IRWIN</div>
        <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226'}}>DEFENDER · MAN UNITED</div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** NO. — red stamp slams on the dossier, receiver slammed down. */
const No: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const no = wf('no', 'no');
  const shake = f >= no && f < no + 8 ? Math.sin(f * 3) * 14 : 0;
  return (
    <AbsoluteFill style={{background: C.bg, translate: `${shake}px 0px`}}>
      <Cam d={d} from={1.15} to={1.22}>
        <Office f={f} tint={UTD} side="R" />
        <Phone x={540} y={1240} s={1.1} f={f} lift={lerp(f, [0, no + 2], [0.8, 0], inOut)} tint={UTD} />
      </Cam>
      <div style={{position: 'absolute', left: 250, top: 400, width: 580, background: C.paper, padding: '20px 30px', rotate: '3deg', boxShadow: '0 30px 60px rgba(0,0,0,0.7)'}}>
        <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226'}}>TARGET</div>
        <div style={{fontFamily: 'Bebas', fontSize: 104, lineHeight: 1, color: C.ink, marginTop: 6}}>DENIS IRWIN</div>
        <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226'}}>DEFENDER · MAN UNITED</div>
      </div>
      <Stamp text="NO." x={380} y={440} inF={no - 2} f={f} color={C.red} size={220} rot={-10} box />
      <Vignette />
    </AbsoluteFill>
  );
};

/** Ferguson steps out of the shadow behind the chairman; the idea lands as a gold line. Slow push = the one push-in. */
const Idea: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const af = wf('idea', 'alex'), id = wf('idea', 'idea'), ask = wf('idea', 'ask');
  const light = lerp(f, [af - 6, af + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#050506'}}>
      <Cam d={d} from={1.0} to={1.18} origin="50% 45%">
        <Office f={f} tint={UTD} side="R" lamp={0.4 + light * 0.6} />
        <Suit x={760 + lerp(f, [af, af + 20], [0, 30])} y={1260} s={0.95} dir={-1} f={f} tint={UTD} arm={lerp(f, [af, af + 14], [0.4, 0])} />
        <AbsoluteFill style={{opacity: 0.25 + light * 0.75}}>
          <Suit x={lerp(f, [af - 6, af + 20], [120, 300])} y={1280} s={1.1} dir={1} f={f + 4} tint={C.gold} arm={lerp(f, [ask - 6, ask + 4], [0, 1]) + (f > ask + 4 ? 0.08 * Math.sin(f / 2.5) : 0)} />
        </AbsoluteFill>
      </Cam>
      <Label text="ALEX FERGUSON" x={50} y={200} color={C.gold} inF={af - 2} f={f} size={70} />
      <Label text="IN THE ROOM" x={54} y={286} color="#bbb" inF={af + 6} f={f} size={38} />
      {/* light bulb of the idea */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [id - 4, id + 4], [0, 1])}}>
        <circle cx={300} cy={560} r={lerp(f, [id - 4, id + 10], [0, 70])} fill="#fff2c4" style={{filter: 'drop-shadow(0 0 40px #f2c14e)'}} />
      </svg>
      <Stamp text="ASK ABOUT CANTONA" x={90} y={1040} inF={ask - 2} f={f} color={C.gold} size={104} rot={-3} box />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Contract: a clock races through a day, pen signs, fee ticks up. */
const Deal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dy = wf('deal', 'day'), dn = wf('deal', 'done'), mil = wf('deal', 'million');
  const hrs = Math.min(24, Math.floor(lerp(f, [0, dn], [0, 24], (t) => t)));
  const sign = lerp(f, [dn - 6, dn + 14], [0, 1], (t) => t);
  const fee = lerp(f, [mil - 16, mil + 4], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #241a0a, #050404 70%)'}}>
      <Particles n={30} color={C.gold} seed="dl" size={[2, 4]} speed={0.4} opacity={0.4} />
      <Cam d={d} from={1.06} to={1.0} rot={[-2, 1]}>
        <div style={{position: 'absolute', left: 140, right: 140, top: 560, height: 880, background: C.paper, boxShadow: '0 40px 80px rgba(0,0,0,0.8)', rotate: '-3deg', padding: '40px 50px'}}>
          <div style={{fontFamily: 'Bebas', fontSize: 84, color: C.ink, borderBottom: '4px solid #3a3226'}}>TRANSFER AGREEMENT</div>
          <div style={{fontFamily: 'Oswald', fontSize: 34, color: '#3a3226', marginTop: 20, lineHeight: 1.5}}>PLAYER: ERIC CANTONA<br />FROM: <span style={{color: '#555'}}>LEEDS UNITED</span><br />TO: <span style={{color: '#a0221c'}}>MANCHESTER UNITED</span></div>
          <svg width={700} height={200} style={{marginTop: 40}}>
            <line x1={20} y1={160} x2={660} y2={160} stroke="#3a3226" strokeWidth={3} />
            <path d="M40 140 C 90 60, 130 180, 180 110 S 270 60, 300 140 S 420 80, 470 120 S 580 90, 640 130" stroke="#0d1b4a" strokeWidth={6} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - sign)} />
          </svg>
        </div>
      </Cam>
      <div style={{position: 'absolute', top: 170, width: '100%', textAlign: 'center', fontFamily: 'Bebas', color: '#fff', textShadow: '0 6px 30px #000', opacity: lerp(f, [dy - 8, dy], [0, 1])}}>
        <div style={{fontSize: 190, lineHeight: 0.9, color: hrs >= 24 ? C.gold : '#fff'}}>{String(hrs).padStart(2, '0')}:00</div>
        <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 10, color: C.gold}}>HOURS ON THE CLOCK</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', opacity: lerp(f, [mil - 16, mil - 10], [0, 1])}}>
        <div style={{display: 'inline-block', fontFamily: 'Bebas', fontSize: 120, color: C.gold, background: 'rgba(0,0,0,0.75)', padding: '6px 30px 0', border: `5px solid ${C.gold}`, rotate: '-3deg'}}>£{(fee * 1).toFixed(1)}M <span style={{fontSize: 50, color: '#ddd'}}>REPORTED</span></div>
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};

/** 25 years without a title: a calendar of years flips fast. */
const Drought: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tw = wf('drought', 'twentyfive');
  const yr = Math.round(lerp(f, [0, tw + 6], [1968, 1992], (t) => t));
  const n = yr - 1967;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #2a0a08, #050404 70%)'}}>
      <Cam d={d} from={1.0} to={1.08}>
        <Stadium f={f} warm={0.35} />
        <AbsoluteFill style={{background: 'rgba(80,10,8,0.45)'}} />
      </Cam>
      <div style={{position: 'absolute', top: 380, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 640, background: '#efe8d8', boxShadow: '0 40px 80px #000', rotate: `${Math.sin(f / 3) * 1.5}deg`}}>
          <div style={{background: UTD, height: 70, fontFamily: 'Oswald', fontSize: 36, letterSpacing: 8, color: '#fff', textAlign: 'center', paddingTop: 10}}>NO LEAGUE TITLE</div>
          <div style={{fontFamily: 'Bebas', fontSize: 280, lineHeight: 1.05, color: C.ink, textAlign: 'center'}}>{yr}</div>
        </div>
      </div>
      <Stamp text={`${n} YEARS`} x={290} y={950} inF={tw - 4} f={f} color={C.gold} size={150} rot={-4} box />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Payoff over action: United silhouette lifts the trophy in a red-gold flood, then 4 trophies light one by one. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const my = wf('payoff', 'may'), we = wf('payoff', 'were'), fo = wf('payoff', 'four'), fi = wf('payoff', 'five');
  const lift = lerp(f, [we - 8, we + 6], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.15} to={1.0} y={[40, -10]}>
        <Stadium f={f} flash={f > we} warm={f > we ? 1.4 : 0.8} />
        <AbsoluteFill style={{background: `rgba(214,52,44,${0.08 + lift * 0.14})`}} />
        <Athlete x={540} y={1380} s={1.2} dir={1} pose={lift > 0.5 ? {lean: 0, hips: [6, -6], knees: [6, 6], sh: [170 + Math.sin(f / 3) * 6, -170], el: [10, -10]} : runPose(f / 3, 0.7)} shirt={UTD} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform={`translate(540,${lerp(f, [we - 8, we + 6], [1100, 690]) + Math.sin(f / 6) * 6})`} style={{filter: 'drop-shadow(0 0 30px #f2c14e)'}}>
            <path d="M-70 -120 L70 -120 Q70 0 0 20 Q-70 0 -70 -120 Z" fill={C.gold} />
            <path d="M-70 -100 Q-120 -100 -110 -50 Q-100 -20 -60 -20" stroke={C.gold} strokeWidth={12} fill="none" />
            <path d="M70 -100 Q120 -100 110 -50 Q100 -20 60 -20" stroke={C.gold} strokeWidth={12} fill="none" />
            <rect x={-14} y={20} width={28} height={50} fill={C.gold} /><rect x={-50} y={66} width={100} height={22} fill={C.gold} />
          </g>
          {/* confetti */}
          {f > we && [...Array(60)].map((_, i) => <rect key={i} x={(random('cf' + i) * 1080 + Math.sin(f / 7 + i) * 30)} y={((f - we) * (6 + random('cs' + i) * 8) + random('cy' + i) * 400) % 1400 + 100} width={14} height={8} fill={i % 3 ? C.gold : UTD} opacity={0.85} />)}
        </svg>
      </Cam>
      <Stamp text="CHAMPIONS · MAY 1993" x={110} y={200} inF={my} f={f} color={C.gold} size={96} rot={-3} box />
      {/* four titles, five seasons */}
      <div style={{position: 'absolute', top: 400, width: '100%', display: 'flex', justifyContent: 'center', gap: 22}}>
        {['93', '94', '95', '96', '97'].map((y, i) => {
          const won = i !== 2;
          const t = fo - 6 + i * 3;
          return (
            <div key={i} style={{width: 150, textAlign: 'center', opacity: lerp(f, [t, t + 4], [0, 1]), translate: `0px ${lerp(f, [t, t + 8], [40, 0])}px`}}>
              <div style={{fontSize: 90, lineHeight: 1, filter: won ? 'drop-shadow(0 0 18px #f2c14e)' : 'grayscale(1) brightness(0.4)', color: won ? C.gold : '#555', fontFamily: 'Bebas'}}>{won ? '★' : '–'}</div>
              <div style={{fontFamily: 'Oswald', fontSize: 30, color: won ? '#fff' : '#777', letterSpacing: 2}}>{`'${(Number(y) - 1).toString().padStart(2, '0')}–${y}`}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', fontFamily: 'Bebas', fontSize: 92, letterSpacing: 4, color: '#fff', textShadow: '0 4px 20px #000', opacity: lerp(f, [fi - 4, fi + 4], [0, 1]), scale: String(lerp(f, [fi - 4, fi + 8], [1.2, 1]))}}>4 TITLES · <span style={{color: C.gold}}>5 SEASONS</span></div>
      <Vignette />
    </AbsoluteFill>
  );
};

/** Leeds slide down the table; away wins counter stays at 0. Rain. */
const Leeds: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sv = wf('leeds', 'seventeenth'), aw = wf('leeds', 'away');
  const pos = Math.round(lerp(f, [0, sv + 4], [1, 17], inOut));
  const rowH = 46, top = 260;
  return (
    <AbsoluteFill style={{background: '#06070a'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[...Array(60)].map((_, i) => { const x = (i * 97) % 1080, y = ((i * 211 + f * 46) % 1920); return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 60} stroke="#8aa0c8" strokeWidth={2} opacity={0.3} />; })}
      </svg>
      <Cam d={d} from={1.0} to={1.05}>
        <div style={{position: 'absolute', left: 120, right: 120, top, height: 22 * rowH + 60, background: 'rgba(255,255,255,0.03)', border: '2px solid #2a2a2a'}}>
          <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 6, color: '#888', padding: '12px 20px'}}>PREMIER LEAGUE 1992–93</div>
          {[...Array(22)].map((_, i) => (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 60 + i * rowH, height: rowH - 6, borderTop: '1px solid #1c1c1c', fontFamily: 'Oswald', fontSize: 26, color: i >= 19 ? '#7a2a26' : '#3a3a3a', paddingLeft: 20, paddingTop: 4}}>{i + 1}</div>
          ))}
          <div style={{position: 'absolute', left: -14, right: -14, top: 60 + (pos - 1) * rowH - 6, height: rowH + 6, background: 'rgba(233,236,244,0.95)', border: `4px solid ${C.gold}`, fontFamily: 'Bebas', fontSize: 46, color: C.ink, display: 'flex', alignItems: 'center', gap: 30, paddingLeft: 24, boxShadow: '0 10px 40px #000'}}>
            <span>{pos}</span><span>LEEDS UNITED</span>
          </div>
        </div>
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1340, textAlign: 'center', opacity: lerp(f, [aw - 8, aw], [0, 1])}}>
        <div style={{display: 'inline-block', background: 'rgba(0,0,0,0.8)', border: `5px solid ${C.red}`, padding: '8px 36px 0', fontFamily: 'Bebas', fontSize: 110, color: '#fff'}}>AWAY WINS: <span style={{color: C.red}}>0</span></div>
      </div>
      <Stamp text="17TH" x={700} y={140} inF={sv - 2} f={f} color={C.red} size={120} rot={6} box />
      <Vignette />
    </AbsoluteFill>
  );
};

/** Loop: back to the phones — the receiver goes down; end line. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const df = wf('loop', 'defender');
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <Hook d={d} endMode />
      <Stamp text="ALL FOR A DEFENDER" x={150} y={330} inF={df - 4} f={f} color={C.gold} size={92} rot={-3} box />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1488, textAlign: 'center', fontFamily: 'Bebas', fontSize: 58, letterSpacing: 5, color: '#fff', textShadow: '0 4px 20px #000', opacity: lerp(f, [df, df + 10], [0, 1])}}>LEEDS → UNITED · 26 NOV 1992</div>
    </AbsoluteFill>
  );
};

export const CantonaVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, twist: Twist, context: Context, call: Call, no: No, idea: Idea, deal: Deal, drought: Drought, payoff: Payoff, leeds: Leeds, loop: Loop}} />
    <Captions words={timing.words} top={1580} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['defender', 'cantona', 'champions', 'irwin', 'no', 'ferguson', 'million', 'twentyfive', 'were', 'four', 'seventeenth']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 104, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const cantonaFrames = Math.ceil((timing.duration + 0.8) * FPS);
