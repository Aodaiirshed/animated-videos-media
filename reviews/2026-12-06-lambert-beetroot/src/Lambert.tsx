import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Lambert_scenes.json';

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


/* ---------- Lambert story ----------
 Fixed identity: LAMBERT = gold rim, shirt colour = the club of that moment (Liverpool red, England white); SCOTLAND = navy.
 Attacks always LEFT→RIGHT, goal on the right. No crests, no numbers, no real kits. */
const LFC = '#e0302a', ENG = '#f4f4f4', SCO = '#2b4fa8', BEET = '#7a1030';

/** Beetroot jar on a belt. lid 0..1 drops the gold lid on. */
const Jar: React.FC<{x: number; y: number; s?: number; lid: number; blur?: number}> = ({x, y, s = 1, lid, blur = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} style={{filter: blur ? `blur(${blur}px)` : undefined}}>
    <rect x={-48} y={-150} width={96} height={150} rx={18} fill={BEET} stroke="#e9c3cf" strokeOpacity={0.35} strokeWidth={4} />
    <rect x={-48} y={-118} width={96} height={56} fill={C.paper} opacity={0.85} />
    <rect x={-30} y={-140} width={12} height={120} rx={6} fill="#fff" opacity={0.18} />
    <g transform={`translate(0,${-160 - (1 - lid) * 90})`} opacity={0.4 + lid * 0.6}>
      <rect x={-54} y={-16} width={108} height={26} rx={6} fill={C.gold} />
      <rect x={-54} y={-16} width={108} height={8} rx={4} fill="#fff3c0" opacity={0.6} />
    </g>
  </g>
);

/** Factory line: warm lamp cones, pipes, a conveyor carrying jars right→left; a capping press at x=560 drops lids. */
const Factory: React.FC<{f: number; speed?: number; worker?: boolean; bright?: number}> = ({f, speed = 6, worker = true, bright = 1}) => {
  const gap = 210, off = (f * speed) % gap, beltY = 1330, pressX = 560;
  const phase = ((f * speed) % gap) / gap; // 0..1 between jars
  const press = Math.max(0, Math.sin(phase * Math.PI * 2 - 1.2));
  const jars = [...Array(8)].map((_, i) => -160 + i * gap + gap - off);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="lampc" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor="#ffd98a" stopOpacity={0.6 * bright} /><stop offset="100%" stopColor="#ffd98a" stopOpacity={0} /></radialGradient>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#140d09" /><stop offset="100%" stopColor="#3a2416" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#wall)" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 270} y={300} width={200} height={300} fill="#22170f" stroke="#4a3220" strokeWidth={8} />)}
        {[0, 1, 2, 3].map((i) => <rect key={'w' + i} x={52 + i * 270} y={312} width={176} height={276} fill="#3b4a5e" opacity={0.25} />)}
        <path d="M0 220 L1080 220" stroke="#5a3d26" strokeWidth={26} /><path d="M0 680 L1080 680" stroke="#4a3220" strokeWidth={18} />
        {[260, 820].map((x, i) => (
          <g key={i}>
            <path d={`M${x - 60} 120 L${x + 60} 120 L${x + 380} 1500 L${x - 380} 1500 Z`} fill="url(#lampc)" />
            <path d={`M${x} 0 L${x} 100`} stroke="#222" strokeWidth={6} />
            <path d={`M${x - 70} 130 Q${x} 70 ${x + 70} 130 Z`} fill="#2a2a2a" stroke={C.gold} strokeWidth={3} />
            <ellipse cx={x} cy={132} rx={40} ry={10} fill="#fff4cf" />
          </g>
        ))}
        {/* capping press */}
        <rect x={pressX - 70} y={760} width={140} height={120} fill="#2b2b30" stroke="#6b6b70" strokeWidth={4} />
        <rect x={pressX - 14} y={880} width={28} height={140 + press * 120} fill="#8a8a90" />
        <rect x={pressX - 60} y={1010 + press * 120} width={120} height={22} fill="#6b6b70" />
      </svg>
      {worker && <Athlete x={850} y={1500} s={0.95} dir={-1} pose={{lean: 14, hips: [4, -4], knees: [4, 4], sh: [70 + press * 20, 55 + press * 10], el: [60 - press * 20, 70]}} shirt="#5a4a3a" />}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={-20} y={beltY} width={1120} height={60} fill="#1d1d21" stroke="#555" strokeWidth={4} />
        {[...Array(30)].map((_, i) => <line key={i} x1={((i * 40 - off * 1.0) % 1200 + 1200) % 1200 - 60} y1={beltY + 6} x2={((i * 40 - off) % 1200 + 1200) % 1200 - 60} y2={beltY + 54} stroke="#3a3a40" strokeWidth={6} />)}
        <rect x={-20} y={beltY + 60} width={1120} height={420} fill="#120c08" />
        {jars.map((x, i) => <Jar key={i} x={x} y={beltY} lid={x < pressX - 10 ? 1 : x < pressX + 30 ? lerp(x, [pressX - 10, pressX + 30], [1, 0]) : 0} />)}
      </svg>
    </>
  );
};

const headerPose = (t: number): Pose => ({lean: interpolate(t, [0, 0.5, 1], [-14, -18, 22], clamp), hips: [20, -15], knees: [70, 50], sh: [120, -120], el: [30, -30]});
const sitPose = (f: number): Pose => ({lean: 28 + Math.sin(f / 20) * 2, hips: [82, 78], knees: [86, 82], sh: [35, 25], el: [70, 80]});

/** Timeline of his age along the bottom third. */
const AgeLine: React.FC<{age: number; f: number; o?: number; max?: number}> = ({age, f, o = 1, max = 32}) => {
  const x0 = 90, x1 = 990, ax = (a: number) => lerp(a, [10, max], [x0, x1], (t) => t);
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      <line x1={x0} y1={1180} x2={x1} y2={1180} stroke="#5a5a60" strokeWidth={6} />
      <line x1={x0} y1={1180} x2={ax(age)} y2={1180} stroke={C.gold} strokeWidth={8} />
      {[10, 15, 32].filter((a) => a <= max).map((a) => <g key={a}><line x1={ax(a)} y1={1160} x2={ax(a)} y2={1200} stroke="#aaa" strokeWidth={4} /><text x={ax(a)} y={1250} textAnchor="middle" fontFamily="Oswald" fontSize={36} fill="#bbb">{a}</text></g>)}
      <circle cx={ax(age)} cy={1180} r={20 + Math.sin(f / 4) * 3} fill={C.gold} />
      <text x={Math.min(900, Math.max(180, ax(age)))} y={1130} textAnchor="middle" fontFamily="Bebas" fontSize={64} fill={C.gold} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 8}}>AGE {Math.round(age)}</text>
    </svg>
  );
};

/** Steel training-ground gate in the foreground. open 0..1 slides the two halves apart. */
const Gate: React.FC<{open: number}> = ({open}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {[0, 1].map((side) => (
      <g key={side} transform={`translate(${side ? 540 + open * 540 : -open * 540},0)`}>
        <rect x={0} y={700} width={540} height={14} fill="#3a3a40" /><rect x={0} y={1440} width={540} height={14} fill="#3a3a40" />
        {[...Array(9)].map((_, i) => <rect key={i} x={18 + i * 62} y={640} width={16} height={820} fill="#1a1a1e" stroke="#6a6a70" strokeWidth={2} />)}
      </g>
    ))}
  </svg>
);

const Training: React.FC<{f: number; dim?: number}> = ({f, dim = 0}) => (
  <>
    <Stadium f={f} warm={0.7 - dim * 0.4} />
    <AbsoluteFill style={{background: '#000', opacity: dim * 0.45}} />
  </>
);

/** 0 s — the factory line already running; a lid drops; "THE BEETROOT FACTORY". */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('hook', 'beetroot'), li = wf('hook', 'lids');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.18} to={1.06} x={[-30, 20]} y={[40, 0]}>
        <Factory f={f + 20} speed={7} />
        <svg width={W} height={H} style={{position: 'absolute'}}>{[0, 1].map((i) => <Jar key={i} x={((-f * 14 + i * 620) % 1400 + 1400) % 1400 - 100} y={1880} s={2.1} lid={1} blur={10} />)}</svg>
      </Cam>
      <Label text="PUTTING LIDS ON JARS" x={70} y={210} color="#fff" inF={li - 2} f={f} size={50} />
      <Stamp text="THE BEETROOT FACTORY" x={70} y={290} inF={be - 2} f={f} color={C.gold} size={104} rot={-2} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Match cut: a lid spins up out of frame and comes down as a ball; under floodlights he heads it in. */
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sc = wf('twist', 'scored'), en = wf('twist', 'england');
  const hx = 520, jump = lerp(f, [sc - 10, sc, sc + 8], [0, 120, 0], inOut);
  const head: [number, number] = [hx + 20, 1400 - jump - 430];
  const p1 = lerp(f, [0, 12], [0, 1], (t) => t), p2 = lerp(f, [12, sc], [0, 1], (t) => t), p3 = lerp(f, [sc, sc + 9], [0, 1], (t) => t);
  const ball: [number, number] = f < 12 ? [540, lerp(p1, [0, 1], [1500, 700])] : f < sc ? [lerp(p2, [0, 1], [540, head[0] - 10]) - Math.sin(p2 * Math.PI) * 300, lerp(p2, [0, 1], [700, head[1] - 20]) - Math.sin(p2 * Math.PI) * 220] : [lerp(p3, [0, 1], [head[0], 1000]), lerp(p3, [0, 1], [head[1] - 20, 1230])];
  const scored = f >= sc + 9;
  const lid = f < 12;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08} y={[0, -20]}>
        <Stadium f={f} flash={scored} warm={scored ? 1.4 : 1} />
        <Goal x={1060} flip f={f} ripple={scored ? lerp(f, [sc + 9, sc + 40], [1, 0]) : 0} />
        <Athlete x={hx} y={1400 - jump} s={1.0} dir={1} pose={scored ? celebPose(f) : headerPose(lerp(f, [sc - 10, sc + 2], [0, 1], (t) => t))} shirt={ENG} />
        <Athlete x={830} y={1380} s={0.85} dir={-1} pose={runPose(f / 4, 0.5)} shirt={SCO} />
        {lid ? (
          <svg width={W} height={H} style={{position: 'absolute'}}><ellipse cx={ball[0]} cy={ball[1]} rx={54 * Math.abs(Math.cos(f / 2))+6} ry={22} fill={C.gold} style={{filter: 'drop-shadow(0 0 30px #f2c14e)'}} /></svg>
        ) : <Ball x={ball[0]} y={ball[1]} r={22} glow={f < sc + 9 ? C.gold : undefined} />}
      </Cam>
      {scored && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [sc + 9, sc + 16], [0.55, 0])}} />}
      <Stamp text="FOR ENGLAND" x={90} y={250} inF={en - 2} f={f} color="#fff" size={130} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Name card → a boy in red on the academy pitch, dribbling; the age line starts at 10. */
const Context: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ri = wf('context', 'rickie'), lv = wf('context', 'liverpool'), ac = wf('context', 'academy'), te = wf('context', 'ten');
  const x = lerp(f, [0, d], [200, 820], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.05} to={1.0} x={[30, -30]}>
        <Training f={f} />
        <Athlete x={x} y={1420} s={0.78} dir={1} pose={runPose(f / 3.5, 0.7)} shirt={LFC} />
        <Ball x={x + 70 + Math.abs(Math.sin(f / 7)) * 20} y={1405} r={16} />
      </Cam>
      <Stamp text="RICKIE LAMBERT" x={70} y={180} inF={ri - 2} f={f} color={C.gold} size={120} rot={-2} box />
      <Label text="A LIVERPOOL BOY" x={80} y={360} color={LFC} inF={lv - 2} f={f} size={54} />
      <Label text="LIVERPOOL'S ACADEMY" x={80} y={430} color="#fff" inF={ac - 2} f={f} size={54} />
      <AgeLine age={10} f={f} o={lerp(f, [te - 6, te], [0, 1])} max={15} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Age 10 → 15; the lights dim; the gate slides shut in front of him: RELEASED. */
const Cut: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('cut', 'fifteen'), le = wf('cut', 'let'), go = wf('cut', 'go');
  const age = lerp(f, [fi - 6, fi + 12], [10, 15], inOut);
  const shut = lerp(f, [le - 4, go + 6], [0.75, 0], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -30]}>
        <Training f={f} dim={lerp(f, [le - 4, go + 6], [0, 1])} />
        <Athlete x={lerp(f, [go, d], [560, 380], (t) => t)} y={1420} s={0.9} dir={f > go ? -1 : 1} pose={f > go ? runPose(f / 6, 0.35) : {...standPose(f), lean: lerp(f, [le - 6, go], [2, 18])}} shirt={LFC} />
        <Gate open={shut} />
      </Cam>
      <AgeLine age={age} f={f} max={15} />
      <Stamp text="RELEASED" x={250} y={300} inF={go - 2} f={f} color={C.red} size={150} rot={-6} box />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

/** Night street, rain, a boy alone on the kerb under a lamp; his own words fill in. */
const Quote: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const words = ['I', 'THOUGHT', 'IT', 'WAS', 'THE', 'END', 'OF', 'THE', 'WORLD.'];
  const keys = ['i', 'thought', 'it', 'was', 'the', 'end', 'of', 'the', 'world'];
  const nth = (i: number) => keys.slice(0, i).filter((k) => k === keys[i]).length;
  const at = words.map((_, i) => wf('quote', keys[i], nth(i)));
  const wo = wf('quote', 'world');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} x={[0, -20]} y={[0, 30]} origin="40% 70%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="slamp" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor="#ffd98a" stopOpacity={0.55} /><stop offset="100%" stopColor="#ffd98a" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#070a10" />
          {[...Array(7)].map((_, i) => <rect key={i} x={i * 160 - 20} y={520 - (i % 3) * 90} width={150} height={800} fill="#0d121c" />)}
          {[...Array(18)].map((_, i) => <rect key={'w' + i} x={(i * 160) % 1080 + 30} y={600 + Math.floor(i / 7) * 140} width={34} height={50} fill="#d9b25a" opacity={random('win' + i) > 0.5 ? 0.35 : 0.06} />)}
          <path d="M760 1400 L560 1400 L360 1900 L1080 1900 L1080 1400 Z" fill="none" />
          <path d="M600 300 L980 300" stroke="#2a2a2a" strokeWidth={14} /><path d="M980 300 L980 1400" stroke="#2a2a2a" strokeWidth={18} />
          <path d="M520 320 L680 320 L900 1500 L200 1500 Z" fill="url(#slamp)" />
          <ellipse cx={600} cy={320} rx={50} ry={14} fill="#fff4cf" />
          <rect x={0} y={1400} width={W} height={30} fill="#3a3a40" /><rect x={0} y={1430} width={W} height={490} fill="#0b0d12" />
          <ellipse cx={560} cy={1520} rx={300} ry={30} fill="#ffd98a" opacity={0.12} />
          <rect x={400} y={1330} width={300} height={70} fill="#2a2c33" stroke="#4a4c55" strokeWidth={4} />
        </svg>
        <Athlete x={560} y={1400 + 112} s={0.85} dir={1} pose={sitPose(f)} shirt={LFC} />
        <Particles n={140} color="#9fb3c8" seed="rain" size={[1, 3]} speed={9} opacity={0.5} dir={[0.15, 1]} />
      </Cam>
      <div style={{position: 'absolute', left: 70, right: 70, top: 220, fontFamily: 'Bebas', fontSize: 112, lineHeight: 1.0, color: '#fff', textShadow: '0 4px 24px #000'}}>
        <span style={{color: C.gold, fontSize: 150, lineHeight: 0.5}}>“</span>
        {[[0, 4], [4, 9]].map(([a, b], li) => <div key={li} style={{whiteSpace: 'nowrap'}}>{li === 1 ? null : null}{words.slice(a, b).map((w, j) => { const i = a + j; return <span key={i} style={{opacity: lerp(f, [at[i] - 3, at[i] + 2], [0, 1]), color: i >= 5 ? C.gold : '#fff', marginRight: 20}}>{w}{i === 8 ? '”' : ''}</span>; })}</div>)}
      </div>
      <Label text="— RICKIE LAMBERT, 2014" x={80} y={560} color="#ccc" inF={wo + 2} f={f} size={44} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Back page: released again; then a blank contract gets a red cross. */
const Blackpool: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bl = wf('blackpool', 'blackpool'), nc = wf('blackpool', 'club'), ct = wf('blackpool', 'contract');
  const x = lerp(f, [ct - 2, ct + 8], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#0b0907'}}>
      <Cam d={d} from={1.06} to={1.0} rot={[1, -1]}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #3a2a18 0%, #0b0907 70%)'}} />
        <Paper top={190} kicker="BLACKPOOL · AGE 18" head="RELEASED AGAIN" f={f} inF={bl} rot={-3} size={140} />
        <div style={{position: 'absolute', left: 150, right: 150, top: 760, height: 560, background: '#f1ead6', rotate: '3deg', translate: `0px ${lerp(f, [nc - 10, nc], [700, 0])}px`, boxShadow: '0 30px 60px rgba(0,0,0,0.7)', padding: '30px 40px', fontFamily: 'Oswald', color: '#3a3226'}}>
          <div style={{fontSize: 46, letterSpacing: 8, borderBottom: '3px solid #3a3226'}}>PLAYER CONTRACT</div>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{height: 14, background: '#cfc6ae', marginTop: 34, width: `${90 - i * 9}%`}} />)}
          <div style={{marginTop: 60, fontSize: 30}}>SIGNED: ____________</div>
          <svg width={780} height={560} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M60 60 L${60 + 600 * x} ${60 + 440 * x}`} stroke={C.red} strokeWidth={26} strokeLinecap="round" />
            <path d={`M660 60 L${660 - 600 * x} ${60 + 440 * x}`} stroke={C.red} strokeWidth={26} strokeLinecap="round" />
          </svg>
        </div>
      </Cam>
      <Stamp text="NO CLUB" x={80} y={620} inF={nc - 2} f={f} color={C.red} size={120} rot={-4} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** The factory again, wider: the wall clock races, the pay tag reads £20 A DAY, lids clank on. */
const FactoryScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('factory', 'beetroot'), tw = wf('factory', 'twenty'), pu = wf('factory', 'putting');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.14} x={[0, 40]} y={[0, 60]} origin="50% 70%">
        <Factory f={f + 200} speed={lerp(f, [pu - 10, pu], [6, 9])} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={900} cy={470} r={90} fill="#efe6cf" stroke="#2a2a2a" strokeWidth={12} />
          <line x1={900} y1={470} x2={900 + Math.sin(f / 4) * 60} y2={470 - Math.cos(f / 4) * 60} stroke="#111" strokeWidth={8} strokeLinecap="round" />
          <line x1={900} y1={470} x2={900 + Math.sin(f / 48) * 40} y2={470 - Math.cos(f / 48) * 40} stroke="#111" strokeWidth={12} strokeLinecap="round" />
        </svg>
      </Cam>
      <Label text="MERSEYSIDE" x={70} y={210} color="#ddd" inF={be - 2} f={f} size={48} />
      <Stamp text="BEETROOT FACTORY" x={70} y={280} inF={be} f={f} color={C.gold} size={110} rot={-2} />
      <Stamp text="£20 A DAY" x={90} y={430} inF={tw - 2} f={f} color="#fff" size={150} rot={-4} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** A staircase of clubs: each step lights as it is named; he climbs; goals rain into the net behind. */
const Climb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const names = [['macclesfield', 'MACCLESFIELD'], ['stockport', 'STOCKPORT'], ['rochdale', 'ROCHDALE'], ['bristol', 'BRISTOL ROVERS'], ['southampton', 'SOUTHAMPTON']];
  const at = names.map(([k]) => wf('climb', k));
  const ga = wf('climb', 'goal');
  const step = (i: number) => ({x: 90 + i * 170, y: 1500 - i * 150});
  const idx = at.filter((t) => f >= t - 3).length - 1;
  const prog = idx < 0 ? 0 : idx + lerp(f, [at[idx] - 3, at[idx] + 6], [0, 1], inOut) - 1;
  const p = Math.max(0, prog);
  const cur = {x: lerp(p, [0, 4], [step(0).x + 80, step(4).x + 80], (t) => t), y: lerp(p, [0, 4], [step(0).y, step(4).y], (t) => t) - Math.abs(Math.sin(p * Math.PI)) * 60};
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.06} y={[60, -40]}>
        <Stadium f={f} warm={lerp(f, [0, d], [0.35, 1.3])} flash={f > ga} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {names.map(([, n], i) => {
            const s = step(i), on = f >= at[i] - 3;
            return (
              <g key={i} opacity={on ? 1 : 0.35}>
                <rect x={s.x} y={s.y} width={170} height={1920 - s.y} fill={on ? '#1c1608' : '#0d0d10'} stroke={on ? C.gold : '#333'} strokeWidth={4} />
                <rect x={s.x} y={s.y} width={170} height={10} fill={on ? C.gold : '#444'} />
              </g>
            );
          })}
        </svg>
        <Athlete x={cur.x} y={cur.y} s={0.5} dir={1} pose={runPose(f / 3, 0.8)} shirt={C.gold} />
        {[...Array(12)].map((_, i) => {
          const t0 = ga - 6 + i * 2.2;
          const t = lerp(f, [t0, t0 + 14], [0, 1], (x) => x);
          return t > 0 && t < 1 ? <Ball key={i} x={120 + (i * 83) % 860} y={lerp(t, [0, 1], [-40, 900 + (i % 4) * 120], (x) => x * x)} r={14} glow={C.gold} /> : null;
        })}
      </Cam>
      {names.map(([, n], i) => {
        const s = step(i);
        return <div key={i} style={{position: 'absolute', left: Math.min(s.x + 10, 1080 - 30 - n.length * 33), top: s.y - 150 - (i % 2) * 0, fontFamily: 'Bebas', fontSize: 64, letterSpacing: 2, color: i === 4 ? C.gold : '#fff', opacity: lerp(f, [at[i] - 3, at[i] + 2], [0, 1]), textShadow: '0 4px 16px #000', whiteSpace: 'nowrap'}}>{n}</div>;
      })}
      <Stamp text="GOAL AFTER GOAL" x={70} y={190} inF={ga - 2} f={f} color={C.gold} size={110} rot={-2} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** August 2013: a white shirt hangs alone in a dark dressing room; a spotlight snaps on; the call-up headline. */
const Callup: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const au = wf('callup', 'august'), th = wf('callup', 'thirtyone'), en = wf('callup', 'england');
  const lit = lerp(f, [en - 4, en + 2], [0.15, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -40]} origin="50% 60%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="spot" cx="50%" cy="0%" r="100%"><stop offset="0%" stopColor="#fff6dc" stopOpacity={0.6 * lit} /><stop offset="100%" stopColor="#fff6dc" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#0a0b0e" />
          {[...Array(6)].map((_, i) => <rect key={i} x={i * 190 - 30} y={700} width={170} height={760} fill="#121318" stroke="#1f2028" strokeWidth={6} />)}
          <path d="M420 0 L660 0 L960 1600 L120 1600 Z" fill="url(#spot)" />
          <rect x={0} y={1460} width={W} height={60} fill="#3a2a18" /><rect x={0} y={1520} width={W} height={400} fill="#0d0a08" />
          <circle cx={540} cy={830} r={14} fill="#888" />
          <g transform="translate(540,850)" opacity={0.25 + 0.75 * lit}>
            <path d="M-120 0 L-260 90 L-200 210 L-140 170 L-140 520 L140 520 L140 170 L200 210 L260 90 L120 0 Q0 60 -120 0 Z" fill={ENG} stroke="#cfcfcf" strokeWidth={4} />
            <path d="M-60 6 Q0 60 60 6" fill="none" stroke="#bbb" strokeWidth={8} />
          </g>
        </svg>
      </Cam>
      <Paper top={170} kicker={'AUGUST 2013'} head="FIRST ENGLAND CALL-UP" f={f} inF={au} rot={-2} size={104} />
      <Stamp text="AGE 31" x={560} y={1180} inF={th - 2} f={f} color={C.gold} size={140} rot={-5} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Wembley under the lights; the substitution board rises (arrows, no numbers); he jogs on from the left. */
const Debut: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wm = wf('debut', 'wembley'), sc = wf('debut', 'scotland'), co = wf('debut', 'comes');
  const board = lerp(f, [co - 8, co + 2], [0, 1]);
  const x = lerp(f, [co, d + 10], [-60, 420], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[-40, 0]}>
        <Stadium f={f} flash warm={1.2} />
        <Goal x={1060} flip f={f} />
        {[[700, 1330], [880, 1370]].map(([ax, ay], i) => <Athlete key={i} x={ax + Math.sin(f / 12 + i) * 20} y={ay} s={0.62} dir={-1} pose={runPose(f / 5 + i, 0.4)} shirt={SCO} />)}
        <Athlete x={x} y={1440} s={0.95} dir={1} pose={runPose(f / 3.2, 0.7)} shirt={ENG} />
        <svg width={W} height={H} style={{position: 'absolute', translate: `0px ${(1 - board) * 500}px`}}>
          <rect x={80} y={1000} width={300} height={190} rx={14} fill="#111" stroke={C.gold} strokeWidth={5} />
          <path d="M150 1130 L190 1050 L230 1130 Z" fill="#3cd070" /><path d="M260 1060 L300 1140 L340 1060 Z" fill={C.red} />
          <rect x={210} y={1190} width={30} height={260} fill="#222" />
        </svg>
      </Cam>
      <Label text="WEMBLEY" x={70} y={190} color="#fff" inF={wm - 2} f={f} size={60} />
      <Stamp text="ENGLAND v SCOTLAND" x={70} y={270} inF={sc - 2} f={f} color={C.gold} size={104} rot={-2} box />
      <Stamp text="DEBUT" x={620} y={430} inF={co} f={f} color="#fff" size={110} rot={-4} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Signature: the cross from the left; FIRST TOUCH — he rises; HEADER — the net bulges; THE WINNER — 3–2. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('payoff', 'first'), he = wf('payoff', 'header'), wi = wf('payoff', 'winner');
  const hx = 600, jump = lerp(f, [he - 10, he, he + 10], [0, 130, 0], inOut);
  const head: [number, number] = [hx + 25, 1420 - jump - 430];
  const c = lerp(f, [0, he], [0, 1], (t) => t), sh = lerp(f, [he, he + 8], [0, 1], (t) => t);
  const ball: [number, number] = f < he ? [lerp(c, [0, 1], [-20, head[0]]), lerp(c, [0, 1], [1300, head[1] - 10]) - Math.sin(c * Math.PI) * 520] : [lerp(sh, [0, 1], [head[0], 1010]), lerp(sh, [0, 1], [head[1] - 10, 1240])];
  const scored = f >= he + 8;
  const slow = f > fi && f < he ? 1 : 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.16} x={[0, -60]} y={[0, 40]} origin="60% 60%">
        <Stadium f={f} flash={scored} warm={scored ? 1.5 : 1} />
        <Goal x={1060} flip f={f} ripple={scored ? lerp(f, [he + 8, he + 40], [1, 0]) : 0} />
        <Athlete x={hx + 140} y={1420 - jump * 0.6} s={0.95} dir={-1} pose={headerPose(0.3)} shirt={SCO} />
        <Athlete x={hx} y={1420 - jump} s={1.0} dir={1} pose={f > wi ? celebPose(f) : headerPose(lerp(f, [he - 10, he + 2], [0, 1], (t) => t))} shirt={ENG} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: f < he ? 0.8 : 0}}>
          <polyline points={[...Array(30)].map((_, i) => { const t = (i / 29) * c; return `${lerp(t, [0, 1], [-20, head[0]])},${lerp(t, [0, 1], [1300, head[1] - 10]) - Math.sin(t * Math.PI) * 520}`; }).join(' ')} fill="none" stroke={C.gold} strokeWidth={5} strokeDasharray="18 14" />
        </svg>
        <Ball x={ball[0]} y={ball[1]} r={22} glow={slow ? C.gold : undefined} />
      </Cam>
      {scored && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [he + 8, he + 15], [0.6, 0])}} />}
      {f >= wi - 4 && <Board h="ENGLAND" aw="SCOTLAND" a={3} b={2} clock="FULL TIME · WEMBLEY" f={f} y={150} fs={78} flipF={wi - 4} />}
      <Stamp text="FIRST TOUCH" x={70} y={f >= wi - 4 ? 400 : 200} inF={fi - 2} f={f} color="#fff" size={110} rot={-2} />
      <Stamp text="A HEADER" x={70} y={f >= wi - 4 ? 510 : 320} inF={he - 2} f={f} color="#fff" size={110} rot={-2} />
      <Stamp text="THE WINNER" x={70} y={640} inF={wi - 2} f={f} color={C.gold} size={140} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** The same academy gate, ten months on: it slides OPEN; he walks back in, in red; age line jumps 15 → 32. */
const Return: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const te = wf('return', 'ten'), bo = wf('return', 'bought'), lv = wf('return', 'liverpool');
  const open = lerp(f, [bo - 4, bo + 14], [0, 1], inOut);
  const s = lerp(f, [bo, d], [0.8, 1.15], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08}>
        <Training f={f} dim={lerp(f, [bo - 4, bo + 10], [0.8, 0])} />
        <Athlete x={540} y={lerp(f, [bo, d], [1380, 1480], (t) => t)} s={s} dir={1} pose={f > bo ? runPose(f / 5, 0.35) : standPose(f)} shirt={LFC} />
        <Gate open={open} />
      </Cam>
      <AgeLine age={lerp(f, [bo - 2, bo + 16], [15, 32], inOut)} f={f} o={lerp(f, [te, te + 6], [0, 1])} />
      <Label text="TEN MONTHS LATER" x={70} y={200} color="#fff" inF={te - 2} f={f} size={58} />
      <Stamp text="BOUGHT HIM BACK" x={70} y={280} inF={bo - 2} f={f} color={C.gold} size={110} rot={-2} />
      <Stamp text="LIVERPOOL" x={170} y={430} inF={lv - 2} f={f} color={LFC} size={170} rot={-4} box />
      <Label text="JUNE 2014" x={70} y={650} color="#ddd" inF={lv + 4} f={f} size={50} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** Loop: camera rises from the beetroot line up into a floodlit stadium where he celebrates in red. */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('loop', 'beetroot'), dr = wf('loop', 'dreamed'), sh = wf('loop', 'shirt');
  const up = lerp(f, [sh - 14, sh + 6], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{translate: `0px ${up * 1920}px`}}>
        <AbsoluteFill style={{top: -1920}}>
          <Stadium f={f} flash warm={1.3} />
          <Athlete x={540} y={1460} s={1.15} dir={1} pose={celebPose(f)} shirt={LFC} />
        </AbsoluteFill>
        <Factory f={f + 400} speed={7} />
      </AbsoluteFill>
      <Stamp text="FROM BEETROOT JARS" x={70} y={200} inF={be - 2} f={f} color="#fff" size={104} rot={-2} />
      <Stamp text="TO THE DREAM" x={110} y={330} inF={dr - 2} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

export const LambertVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.35}} map={{hook: Hook, twist: Twist, context: Context, cut: Cut, quote: Quote, blackpool: Blackpool, factory: FactoryScene, climb: Climb, callup: Callup, debut: Debut, payoff: Payoff, return: Return, loop: Loop}} />
    <Captions words={timing.words} top={1600} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['lids', 'beetroot', 'england', 'lambert', 'ten', 'fifteen', 'go', 'world', 'blackpool', 'club', 'contract', 'twenty', 'southampton', 'goal', '2013', 'thirtyone', 'wembley', 'first', 'header', 'winner', 'liverpool', 'dreamed']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const lambertFrames = Math.ceil((timing.duration + 0.35) * FPS);
