import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Sparwasser_scenes.json';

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
const Athlete: React.FC<{x: number; y: number; s?: number; dir?: 1 | -1; pose: Pose; shirt: string; label?: string; labelO?: number; ns?: boolean; tail?: boolean}> = ({x, y, s = 1, dir = 1, pose, shirt, label, labelO = 1, ns = false, tail = false}) => {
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
      {!ns && <ellipse cx={x} cy={y + 6} rx={90 * s} ry={14 * s} fill="#000" opacity={0.45} />}
      <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} style={{filter: 'drop-shadow(0 0 18px rgba(255,214,120,0.4))'}}>
        {[...arms, ...legs].map((p, i) => <path key={'r' + i} d={p} stroke={rim} strokeWidth={i < 2 ? 34 : 42} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        {[arms[1], legs[1]].map((p, i) => <path key={'b' + i} d={p} stroke="#16161a" strokeWidth={i ? 36 : 28} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <path d={`M${hip.x - 34} ${hip.y + 8} L${sh.x - 46} ${sh.y + 6} Q${sh.x} ${sh.y - 14} ${sh.x + 46} ${sh.y + 6} L${hip.x + 34} ${hip.y + 8} Z`} fill={body} stroke={rim} strokeWidth={3} />
        <path d={`M${hip.x - 34} ${hip.y - 30} L${sh.x - 46} ${sh.y + 6} Q${sh.x} ${sh.y - 14} ${sh.x + 46} ${sh.y + 6} L${hip.x + 34} ${hip.y - 30} Z`} fill={shirt} opacity={0.32} />
        {[legs[0], arms[0]].map((p, i) => <path key={'f' + i} d={p} stroke={body} strokeWidth={i ? 28 : 36} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        <path d={arms[0]} stroke={shirt} strokeWidth={28} strokeDasharray="40 400" strokeLinecap="round" fill="none" opacity={0.35} />
        {tail && <path d={`M${head.x - 22} ${head.y - 14} Q${head.x - 62} ${head.y + 4} ${head.x - 58} ${head.y + 46}`} stroke={rim} strokeWidth={20} strokeLinecap="round" fill="none" />}
        {tail && <path d={`M${head.x - 22} ${head.y - 14} Q${head.x - 62} ${head.y + 4} ${head.x - 58} ${head.y + 46}`} stroke={body} strokeWidth={12} strokeLinecap="round" fill="none" />}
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
const walkPose = (f: number, amp = 0.45): Pose => runPose(f / 4.5, amp);
const armsUp = (f: number, k = 0): Pose => ({lean: -4, hips: [6, -6], knees: [8, 8], sh: [150 + Math.sin(f / 3 + k) * 18, -150 - Math.sin(f / 3 + k) * 18], el: [20, -20]});
const throwPose = (f: number, k = 0): Pose => {const t = (f / 14 + k) % 1; return {lean: lerp(t, [0, 0.6, 1], [-14, 18, 4]), hips: [-10, 14], knees: [20, 8], sh: [lerp(t, [0, 0.6, 1], [200, 60, 20]), -40], el: [lerp(t, [0, 0.6], [60, 0]), 30]};};
const bendPose = (t: number): Pose => ({lean: lerp(t, [0, 1], [4, 35]), hips: [lerp(t, [0, 1], [4, 55]), lerp(t, [0, 1], [-4, 45])], knees: [lerp(t, [0, 1], [6, 100]), lerp(t, [0, 1], [6, 90])], sh: [lerp(t, [0, 1], [10, 15]), lerp(t, [0, 1], [-6, 5])], el: [10, 10]});
const risePose = (u: number): Pose => ({lean: lerp(u, [0, 1], [35, -6]), hips: [lerp(u, [0, 1], [55, 5]), lerp(u, [0, 1], [45, -5])], knees: [lerp(u, [0, 1], [100, 6]), lerp(u, [0, 1], [90, 6])], sh: [lerp(u, [0, 1], [15, 172]), lerp(u, [0, 1], [5, -172])], el: [10, -8]});
const raisePose = (f: number): Pose => ({lean: -6, hips: [5, -5], knees: [6, 6], sh: [172 + Math.sin(f / 9) * 3, -172 - Math.sin(f / 9) * 3], el: [8, -8]});

/** Rows of backlit crowd. riot = arms up/throwing; banners optional. */
const Crowd: React.FC<{f: number; mode: 'riot' | 'calm' | 'wave'; y0?: number; n?: number; tint?: string; sc?: number}> = ({f, mode, y0 = 1250, n = 9, tint = '#000', sc = 1}) => (
  <>
    {[0, 1].map((row) => [...Array(n)].map((_, i) => {
      const k = row * 17 + i;
      const x = -60 + i * (1200 / n) + random('cx' + k) * 60 + row * 50;
      const pose = mode === 'riot' ? (k % 3 === 0 ? throwPose(f, random('t' + k)) : armsUp(f, k)) : mode === 'wave' ? armsUp(f * 1.4, k) : standPose(f + k * 7);
      return <Athlete key={k} ns x={x} y={y0 + row * 330 * sc + random('cy' + k) * 40 * sc} s={(0.75 + row * 0.35) * sc} dir={k % 2 ? 1 : -1} pose={pose} shirt={tint} />;
    }))}
  </>
);

/* ---------- East Germany 1–0 West Germany, Hamburg, 22 June 1974 ----------
 Identity: EAST = blue tint, WEST = white tint (no numbers, no badges, no flags, no real kits).
 Screen direction: EAST always attacks to the RIGHT, WEST defends the right-hand goal. */
const EAST = '#5b8def', WEST = '#f0f0f0';
const walk = (f: number, amp = 0.4): Pose => runPose(f / 4.5, amp);
const slump = (f: number): Pose => ({lean: 22, hips: [6, -4], knees: [14, 10], sh: [-8 + Math.sin(f / 20) * 2, 8], el: [30, 30]});
const keeperDive = (t: number): Pose => ({lean: lerp(t, [0, 1], [0, -70]), hips: [lerp(t, [0, 1], [10, 50]), lerp(t, [0, 1], [-10, -30])], knees: [20, 30], sh: [lerp(t, [0, 1], [40, 175]), lerp(t, [0, 1], [-40, 160])], el: [10, 10]});

/** Generic two-handled gold cup (NOT a replica of the real World Cup trophy). Origin = base centre. */
const Cup: React.FC<{x: number; y: number; s?: number; f: number; glow?: number}> = ({x, y, s = 1, f, glow = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs><linearGradient id="cupg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#8a6212" /><stop offset="45%" stopColor="#ffe9a0" /><stop offset="100%" stopColor="#9a6c14" /></linearGradient></defs>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-190} r={200 * glow} fill={C.gold} opacity={0.14 + 0.05 * Math.sin(f / 5)} style={{filter: 'blur(40px)'}} />
      <path d="M-80 0 L80 0 L64 -40 L-64 -40 Z" fill="#1a1208" stroke={C.gold} strokeWidth={4} />
      <path d="M-22 -40 L22 -40 L16 -120 L-16 -120 Z" fill="url(#cupg)" />
      <path d="M-110 -330 L110 -330 Q100 -160 0 -120 Q-100 -160 -110 -330 Z" fill="url(#cupg)" style={{filter: `drop-shadow(0 0 ${24 * glow}px rgba(242,193,78,0.9))`}} />
      <path d="M-106 -300 Q-190 -290 -150 -210 Q-130 -175 -80 -175" stroke="url(#cupg)" strokeWidth={16} fill="none" />
      <path d="M106 -300 Q190 -290 150 -210 Q130 -175 80 -175" stroke="url(#cupg)" strokeWidth={16} fill="none" />
    </g>
  </svg>
);

/** 0 s: floodlit pitch, ball in the foreground; EAST (blue) celebrates, WEST (white) slumps; then a gold cup rises over the loser. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lo = wf('hook', 'loser'), wc = wf('hook', 'world');
  const cupY = lerp(f, [wc - 6, wc + 10], [1500, 980], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[-30, 10]}>
        <Stadium f={f} flash warm={1.1} />
        <Crowd f={f} mode="calm" y0={790} n={14} sc={0.42} />
        <Athlete x={300} y={1500} s={1.15} dir={1} pose={celebPose(f)} shirt={EAST} />
        <Athlete x={790} y={1530} s={1.2} dir={-1} pose={f > lo - 4 ? slump(f) : standPose(f)} shirt={WEST} />
        {f > wc - 8 && <Cup x={790} y={cupY} s={0.62} f={f} glow={lerp(f, [wc, wc + 10], [0.4, 1.1])} />}
        <Ball x={lerp(f, [0, d], [560, 600])} y={1760} r={46} />
      </Cam>
      <Board h="GERMANY" aw="GERMANY" a={1} b={0} clock="WORLD CUP · 1974" f={f} y={190} fs={92} />
      <Stamp text="THE LOSER" x={70} y={470} inF={lo - 3} f={f} color="#fff" size={120} rot={-2} />
      <Stamp text="WON THE WORLD CUP" x={70} y={600} inF={wc - 3} f={f} color={C.gold} size={104} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** Summer 1974: a white chalk line cracks down the pitch and becomes a wall; EAST / WEST either side. */
const Split: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const su = wf('split', 'summer'), sp = wf('split', 'split'), ea = wf('split', 'east'), we = wf('split', 'west');
  const crack = lerp(f, [sp - 4, sp + 10], [0, 1], inOut);
  const wall = lerp(f, [sp + 6, ea], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <Cam d={d} from={1.0} to={1.1} y={[0, -30]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#060a12" />
          <rect x={0} y={700} width={540} height={1220} fill={EAST} opacity={0.08 * lerp(f, [ea - 4, ea + 4], [0, 1])} />
          <rect x={540} y={700} width={540} height={1220} fill="#fff" opacity={0.06 * lerp(f, [we - 4, we + 4], [0, 1])} />
          <path d="M0 700 L1080 700 L1080 1920 L0 1920 Z" fill="#0b3a1d" opacity={0.75} />
          {[...Array(7)].map((_, i) => <rect key={i} x={0} y={760 + i * 170} width={W} height={85} fill="#0e4423" opacity={0.6} />)}
          <path d={`M540 700 L${540 + Math.sin(f) * 0} ${700 + crack * 1220}`} stroke={C.chalk} strokeWidth={8} />
          <rect x={526} y={1920 - wall * 1220} width={28} height={wall * 1220} fill="#2a2a30" stroke="#888" strokeWidth={2} />
          {[...Array(14)].map((_, i) => <line key={i} x1={500} y1={1920 - wall * 1220 + i * 90} x2={580} y2={1920 - wall * 1220 + i * 90 + 20} stroke="#aaa" strokeWidth={3} opacity={wall} />)}
        </svg>
        <Athlete x={300} y={1650} s={1.05} dir={1} pose={standPose(f)} shirt={EAST} labelO={0} />
        <Athlete x={780} y={1650} s={1.05} dir={-1} pose={standPose(f + 9)} shirt={WEST} />
      </Cam>
      <Label text="SUMMER 1974" x={70} y={190} color={C.gold} inF={su - 3} f={f} size={64} />
      <Stamp text="SPLIT IN TWO" x={70} y={290} inF={sp - 3} f={f} color="#fff" size={140} rot={-2} box />
      <Stamp text="EAST" x={90} y={720} inF={ea - 3} f={f} color={EAST} size={130} rot={-2} />
      <Stamp text="WEST" x={700} y={720} inF={we - 3} f={f} color="#fff" size={130} rot={2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** The draw: a hand lifts two slips from a bowl; both land in the SAME GROUP card. */
const Draw: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dr = wf('draw', 'draw'), sm = wf('draw', 'same');
  const s1 = lerp(f, [dr - 2, dr + 12], [0, 1], inOut), s2 = lerp(f, [sm - 14, sm], [0, 1], inOut);
  const slip = (t: number, txt: string, col: string, ty: number) => (
    <div style={{position: 'absolute', left: lerp(t, [0, 1], [430, 140]), top: lerp(t, [0, 1], [1500, ty]), width: 800, height: 120, background: C.paper, border: `5px solid ${col}`, fontFamily: 'Bebas', fontSize: 92, color: C.ink, textAlign: 'center', lineHeight: '120px', opacity: lerp(t, [0, 0.15], [0, 1]), scale: String(lerp(t, [0, 1], [0.35, 1])), rotate: `${lerp(t, [0, 1], [-14, -1])}deg`, boxShadow: '0 20px 40px rgba(0,0,0,0.6)'}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: '#0a0a0e'}}>
      <Cam d={d} from={1.0} to={1.06}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="spot" cx="50%" cy="60%" r="55%"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.28} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#0a0a0e" /><rect width={W} height={H} fill="url(#spot)" />
          <rect x={120} y={820} width={840} height={520} fill="#141418" stroke={C.gold} strokeWidth={5} />
          <text x={540} y={900} textAnchor="middle" fontFamily="Oswald" fontSize={46} letterSpacing={10} fill={C.gold}>WORLD CUP 1974 · GROUP STAGE</text>
          <ellipse cx={540} cy={1620} rx={300} ry={70} fill="#1c1c24" stroke={C.gold} strokeWidth={4} />
          <path d="M240 1620 Q260 1820 540 1840 Q820 1820 840 1620" fill="#14141a" stroke={C.gold} strokeWidth={4} />
          {[...Array(9)].map((_, i) => <circle key={i} cx={330 + i * 48} cy={1610 + Math.sin(f / 4 + i) * 6} r={22} fill="#e8e2cf" opacity={0.85} />)}
        </svg>
        {slip(s1, 'EAST GERMANY', EAST, 960)}
        {slip(s2, 'WEST GERMANY', '#ddd', 1130)}
      </Cam>
      <Label text="THE DRAW" x={70} y={190} color="#fff" inF={dr - 4} f={f} size={60} />
      <Stamp text="SAME GROUP" x={70} y={280} inF={sm - 2} f={f} color={C.gold} size={170} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Hosts: floodlit home stadium; two WEST silhouettes step forward, each named. */
const Hosts: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ho = wf('hosts', 'hosts'), be = wf('hosts', 'beckenbauer'), mu = wf('hosts', 'müller');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.06} to={1.0} x={[40, -20]}>
        <Stadium f={f} flash={f > ho} warm={1.15} />
        <Crowd f={f} mode={f > ho - 2 ? 'wave' : 'calm'} y0={800} n={14} tint="#777" sc={0.42} />
        <Athlete x={lerp(f, [be - 10, be + 6], [200, 330])} y={1560} s={1.1} dir={1} pose={f < be + 6 ? walk(f, 0.5) : {...standPose(f), sh: [10, -10], el: [80, 80]}} shirt={WEST} label="BECKENBAUER" labelO={lerp(f, [be - 2, be + 4], [0, 1])} />
        <Athlete x={lerp(f, [mu - 10, mu + 6], [920, 760])} y={1600} s={1.12} dir={-1} pose={f < mu + 6 ? walk(f + 5, 0.5) : standPose(f)} shirt={WEST} label="GERD MÜLLER" labelO={lerp(f, [mu - 2, mu + 4], [0, 1])} />
      </Cam>
      <Label text="WEST GERMANY" x={70} y={190} color="#fff" inF={-4} f={f} size={60} />
      <Stamp text="THE HOSTS" x={70} y={280} inF={ho - 3} f={f} color={C.gold} size={160} rot={-2} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Hamburg, 22 June: teams walk out of the tunnel; board 0–0; BOTH ALREADY THROUGH ticks. */
const Hamburg: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hb = wf('hamburg', 'hamburg'), bo = wf('hamburg', 'both'), th = wf('hamburg', 'through');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.12} y={[30, -20]}>
        <Stadium f={f} warm={1} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M330 1920 L430 1180 L650 1180 L750 1920 Z" fill="#030305" />
          <path d="M430 1180 L650 1180" stroke={C.gold} strokeWidth={4} opacity={0.6} />
        </svg>
        {[0, 1, 2].map((k) => <Athlete key={'e' + k} x={470 - k * 70} y={lerp(f, [0, d], [1260, 1700]) + k * 80} s={0.6 + k * 0.15} dir={1} pose={walk(f + k * 5, 0.35)} shirt={EAST} />)}
        {[0, 1, 2].map((k) => <Athlete key={'w' + k} x={610 + k * 70} y={lerp(f, [0, d], [1260, 1700]) + k * 80} s={0.6 + k * 0.15} dir={-1} pose={walk(f + k * 5 + 2, 0.35)} shirt={WEST} />)}
      </Cam>
      <Board h="EAST" aw="WEST" a={0} b={0} clock="HAMBURG · 22 JUNE 1974" f={f} y={190} fs={92} />
      <div style={{position: 'absolute', left: 70, top: 480, fontFamily: 'Bebas', fontSize: 96, color: '#fff', opacity: lerp(f, [bo - 4, bo + 2], [0, 1]), textShadow: '0 4px 20px #000', lineHeight: 1.05}}>
        <div><span style={{color: C.gold}}>{f > bo + 2 ? '✓' : ' '}</span> EAST · THROUGH</div>
        <div style={{opacity: lerp(f, [th - 6, th], [0, 1])}}><span style={{color: C.gold}}>✓</span> WEST · THROUGH</div>
      </div>
      <Stamp text="ALREADY THROUGH" x={70} y={720} inF={th - 2} f={f} color={C.gold} size={110} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Signature: 77' — overhead board, the long ball arcs to the EAST runner; cut to ground level, shot past the keeper. */
const Goal77: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lb = wf('goal', 'long'), sw = wf('goal', 'sparwasser'), bt = wf('goal', 'beats'), mr = wf('goal', 'maier');
  const cut = sw + 6;
  if (f < cut) {
    const t = lerp(f, [lb - 4, sw], [0, 1], inOut);
    const bx = lerp(t, [0, 1], [230, 760]), by = lerp(t, [0, 1], [1450, 760]) - Math.sin(t * Math.PI) * 120;
    const rx = lerp(f, [0, cut], [640, 770]), ry = lerp(f, [0, cut], [1000, 780]);
    return (
      <AbsoluteFill style={{background: '#04140a'}}>
        <Cam d={cut} from={1.0} to={1.15} origin="70% 40%">
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <rect width={W} height={H} fill="#0b3a1d" />
            {[...Array(9)].map((_, i) => <rect key={i} x={0} y={420 + i * 150} width={W} height={75} fill="#0e4423" />)}
            <rect x={60} y={420} width={960} height={1300} fill="none" stroke={C.chalk} strokeWidth={6} opacity={0.8} />
            <rect x={300} y={420} width={480} height={200} fill="none" stroke={C.chalk} strokeWidth={5} opacity={0.6} />
            <rect x={450} y={400} width={180} height={20} fill="#fff" />
            <path d="M60 1070 L1020 1070" stroke={C.chalk} strokeWidth={5} opacity={0.5} />
            {[[420, 720], [620, 840], [860, 700]].map(([x, y], i) => <circle key={'w' + i} cx={x} cy={y} r={22} fill={WEST} stroke="#000" strokeWidth={3} />)}
            <circle cx={540} cy={470} r={22} fill="#999" stroke="#000" strokeWidth={3} />
            <path d={`M230 1450 Q 380 820 760 760`} stroke={C.gold} strokeWidth={7} strokeDasharray="20 14" fill="none" opacity={lerp(f, [lb - 6, lb], [0, 0.9])} />
            <circle cx={230} cy={1450} r={22} fill={EAST} stroke="#000" strokeWidth={3} />
            <circle cx={rx} cy={ry} r={30} fill={EAST} stroke={C.gold} strokeWidth={7} style={{filter: 'drop-shadow(0 0 18px #f2c14e)'}} />
            <circle cx={bx} cy={by} r={14} fill="#fff" opacity={lerp(f, [lb - 4, lb], [0, 1])} />
            <text x={rx + 46} y={ry + 70} fontFamily="Bebas" fontSize={60} fill={C.gold} opacity={lerp(f, [sw - 4, sw], [0, 1])}>SPARWASSER</text>
          </svg>
        </Cam>
        <Board h="EAST" aw="WEST" a={0} b={0} clock="77TH MINUTE" f={f} y={190} fs={92} />
        <Stamp text="THE LONG BALL" x={70} y={480} inF={lb - 3} f={f} color="#fff" size={110} rot={-2} />
        <Vignette strength={0.45} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const shot = bt - cut;
  const tb = lerp(g, [shot - 2, shot + 8], [0, 1], (x) => x);
  const bx = lerp(tb, [0, 1], [560, 880]), by = lerp(tb, [0, 1], [1480, 1180]);
  const dive = lerp(g, [shot, shot + 12], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d - cut} from={1.18} to={1.08} x={[20, -30]} origin="60% 70%">
        <Stadium f={f} warm={1.05} />
        <Goal x={800} ripple={g > shot + 8 ? lerp(g, [shot + 8, shot + 30], [1, 0]) : 0} f={f} />
        <Athlete x={lerp(g, [0, shot], [300, 480])} y={1500} s={1.2} dir={1} pose={g < shot - 6 ? runPose(f / 2.4, 1) : kickPose(lerp(g, [shot - 6, shot + 4], [0, 1]))} shirt={EAST} />
        <Rot x={900} y={1370} deg={lerp(dive, [0, 1], [0, -8])}>
          <Athlete x={lerp(dive, [0, 1], [900, 840])} y={lerp(dive, [0, 1], [1370, 1300])} s={0.9} dir={-1} pose={keeperDive(dive)} shirt="#999" />
        </Rot>
        <Ball x={g < shot - 2 ? 545 + Math.sin(f / 3) * 8 : bx} y={g < shot - 2 ? 1485 : by} r={20} glow={g > shot ? '#f2c14e' : undefined} />
      </Cam>
      <Stamp text="JÜRGEN SPARWASSER" x={70} y={200} inF={-2} f={g} color={C.gold} size={110} rot={-2} box />
      <Label text="EAST GERMANY" x={80} y={360} color={EAST} inF={0} f={g} size={54} />
      <Label text="KEEPER: SEPP MAIER" x={70} y={440} color="#ddd" inF={mr - cut - 2} f={f - cut} size={48} align="right" />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** 1–0: the board flips; the EAST scorer somersault-celebrates; WEST players stand still. */
const Score: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const on = wf('score', 'one'), nl = wf('score', 'nil');
  const flip = lerp(f, [2, 14], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1}>
        <Stadium f={f} flash warm={1.2} />
        <Crowd f={f} mode="calm" y0={790} n={14} tint="#555" sc={0.42} />
        <Rot x={420} y={1360} deg={flip < 1 ? flip * 360 : 0}>
          <Athlete x={420} y={lerp(flip, [0, 0.5, 1], [1560, 1380, 1560])} s={1.15} dir={1} pose={flip < 1 ? {...celebPose(f), knees: [90, 90]} : celebPose(f)} shirt={EAST} />
        </Rot>
        {[0, 1].map((k) => <Athlete key={k} x={760 + k * 150} y={1500 + k * 60} s={0.95} dir={-1} pose={slump(f + k * 6)} shirt={WEST} />)}
      </Cam>
      <Board h="EAST" aw="WEST" a={f >= on - 2 ? 1 : 0} b={0} clock={f >= nl ? 'FULL TIME · HAMBURG' : "77'"} f={f} flipF={on - 2} y={190} fs={110} />
      <Stamp text="EAST WIN" x={70} y={500} inF={nl - 2} f={f} color={C.gold} size={150} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Second-round draw board: two group boxes; the WEST marker drops into the EASIER one. */
const GroupBox: React.FC<{x: number; title: string; color: string; o: number; children?: React.ReactNode}> = ({x, title, color, o, children}) => (
  <div style={{position: 'absolute', left: x, top: 820, width: 440, height: 760, border: `5px solid ${color}`, background: 'rgba(10,10,14,0.85)', opacity: o}}>
    <div style={{fontFamily: 'Oswald', fontWeight: 600, fontSize: 38, letterSpacing: 6, color, textAlign: 'center', marginTop: 18}}>{title}</div>
    {children}
  </div>
);
const Card: React.FC<{t: string; inF: number; f: number; color?: string; top: number}> = ({t, inF, f, color = C.paper, top}) => (
  <div style={{position: 'absolute', left: 25, right: 25, top, height: 110, background: color, fontFamily: 'Bebas', fontSize: 66, color: C.ink, textAlign: 'center', lineHeight: '114px', opacity: lerp(f, [inF - 3, inF + 1], [0, 1]), scale: String(lerp(f, [inF - 3, inF + 5], [1.5, 1])), boxShadow: '0 12px 30px rgba(0,0,0,0.6)'}}>{t}</div>
);
const Twist: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lo = wf('twist', 'losing'), ea = wf('twist', 'easier');
  const t = lerp(f, [lo, ea], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#08080b'}}>
      <Cam d={d} from={1.04} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#08080b" />{[...Array(12)].map((_, i) => <line key={i} x1={0} y1={i * 170} x2={W} y2={i * 170} stroke="#151520" strokeWidth={2} />)}</svg>
        <GroupBox x={60} title="GROUP A" color="#777" o={1}>
          <Card t="?" inF={0} f={f} top={110} color="#333" /><Card t="?" inF={0} f={f} top={240} color="#333" /><Card t="?" inF={0} f={f} top={370} color="#333" />
        </GroupBox>
        <GroupBox x={580} title="GROUP B" color={C.gold} o={1}>
          <Card t="WEST GERMANY" inF={ea - 2} f={f} top={110} color="#f4f4f4" />
        </GroupBox>
        <div style={{position: 'absolute', left: lerp(t, [0, 1], [430, 690]), top: lerp(t, [0, 1], [560, 980]) - Math.sin(t * Math.PI) * 140, width: 120, height: 120, borderRadius: 60, background: WEST, border: `8px solid ${C.gold}`, opacity: f < ea - 2 ? 1 : 0, boxShadow: '0 0 30px #f2c14e'}} />
      </Cam>
      <Label text="SECOND ROUND" x={70} y={190} color="#fff" inF={-4} f={f} size={60} />
      <Stamp text="THE EASIER GROUP" x={70} y={280} inF={ea - 3} f={f} color={C.gold} size={124} rot={-2} box />
      <Label text="FOR THE LOSERS" x={76} y={470} color="#ddd" inF={ea + 6} f={f} size={52} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
/** The other box fills: BRAZIL, NETHERLANDS, ARGENTINA slam in around EAST GERMANY. */
const East: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const br = wf('east', 'brazil'), ne = wf('east', 'netherlands'), ar = wf('east', 'argentina');
  const shake = (k: number) => (f > k && f < k + 6 ? Math.sin(f * 3) * 6 : 0);
  return (
    <AbsoluteFill style={{background: '#08080b', translate: `${shake(br) + shake(ne) + shake(ar)}px 0px`}}>
      <Cam d={d} from={1.0} to={1.06} origin="30% 60%">
        <svg width={W} height={H} style={{position: 'absolute'}}><rect width={W} height={H} fill="#08080b" />{[...Array(12)].map((_, i) => <line key={i} x1={0} y1={i * 170} x2={W} y2={i * 170} stroke="#151520" strokeWidth={2} />)}</svg>
        <GroupBox x={60} title="GROUP A" color={C.red} o={1}>
          <Card t="EAST GERMANY" inF={-4} f={f} top={110} color="#cfdcff" />
          <Card t="BRAZIL" inF={br} f={f} top={240} />
          <Card t="NETHERLANDS" inF={ne} f={f} top={370} />
          <Card t="ARGENTINA" inF={ar} f={f} top={500} />
        </GroupBox>
        <GroupBox x={580} title="GROUP B" color={C.gold} o={0.5}>
          <Card t="WEST GERMANY" inF={-4} f={f} top={110} color="#f4f4f4" />
        </GroupBox>
      </Cam>
      <Label text="THE WINNERS GOT" x={70} y={190} color="#fff" inF={-4} f={f} size={60} />
      <Stamp text="THE GIANTS" x={70} y={280} inF={br - 2} f={f} color={C.red} size={160} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
/** Final, Munich: calendar 22 June → 7 July, board 2–1, the WEST captain lifts a generic gold cup. */
const Final: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fi = wf('final', 'fifteen'), bt = wf('final', 'beat'), fn = wf('final', 'final'), mu = wf('final', 'munich');
  const lift = lerp(f, [fn - 4, fn + 12], [0, 1], inOut);
  const days = Math.round(lerp(f, [fi - 2, bt], [0, 15]));
  const date = days <= 8 ? `${22 + days} JUNE` : `${days - 8} JULY`;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.05} to={1.12} y={[0, -30]}>
        <Stadium f={f} flash={f > fn} warm={1.2} />
        <Crowd f={f} mode={f > bt ? 'wave' : 'calm'} y0={800} n={14} tint="#888" sc={0.42} />
        <Athlete x={560} y={1620} s={1.25} dir={1} pose={f > fn - 4 ? raisePose(f) : standPose(f)} shirt={WEST} />
        {f > fn - 6 && <Cup x={560} y={lerp(lift, [0, 1], [1450, 1020])} s={0.55} f={f} glow={lerp(lift, [0, 1], [0.3, 1.2])} />}
        {f > fn && [...Array(40)].map((_, i) => <div key={i} style={{position: 'absolute', left: random('kx' + i) * 1080, top: (f - fn) * (10 + random('ks' + i) * 12) - 100 + random('ky' + i) * 300, width: 16, height: 8, background: i % 2 ? C.gold : '#fff', rotate: `${f * 8 + i}deg`}} />)}
      </Cam>
      <div style={{position: 'absolute', left: 70, top: 190, width: 300, background: C.paper, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', opacity: lerp(f, [fi - 6, fi], [0, 1])}}>
        <div style={{background: C.red, color: '#fff', fontFamily: 'Oswald', fontSize: 32, letterSpacing: 6, textAlign: 'center', padding: 6}}>1974</div>
        <div style={{fontFamily: 'Bebas', fontSize: 104, color: C.ink, textAlign: 'center', lineHeight: 1.1}}>{date}</div>
      </div>
      <Stamp text="+15 DAYS" x={410} y={230} inF={fi - 2} f={f} color={C.gold} size={110} rot={-3} />
      {f > bt - 6 && <Board h="WEST" aw="NETHERLANDS" a={2} b={1} clock={f >= mu - 4 ? 'FINAL · MUNICH' : 'WORLD CUP FINAL'} f={f} y={470} fs={80} />}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Beckenbauer, later: a dark dressing room; on "woke" the lights slam on. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const be = wf('payoff', 'beckenbauer'), wk = wf('payoff', 'woke');
  const lit = lerp(f, [wk - 2, wk + 2], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <Cam d={d} from={1.0} to={1.1}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill={lit > 0.5 ? '#2a2418' : '#07070a'} />
          {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={40 + k * 210} y={620} width={180} height={760} fill={lit > 0.5 ? '#3a3122' : '#0e0e12'} stroke={lit > 0.5 ? '#6a5a3a' : '#1a1a20'} strokeWidth={4} />)}
          {[0, 1, 2, 3, 4].map((k) => <rect key={'h' + k} x={100 + k * 210} y={700} width={60} height={14} fill="#555" />)}
          <rect x={0} y={1380} width={W} height={80} fill={lit > 0.5 ? '#4a3a22' : '#111'} />
          <rect x={0} y={1460} width={W} height={460} fill={lit > 0.5 ? '#1c1710' : '#060606'} />
          {[200, 540, 880].map((x, k) => <g key={k}><rect x={x - 6} y={0} width={12} height={110} fill="#222" /><circle cx={x} cy={130} r={34} fill={lit > 0.5 ? '#fff6d0' : '#222'} style={{filter: lit > 0.5 ? 'drop-shadow(0 0 40px #ffe9a8)' : 'none'}} /></g>)}
        </svg>
        <Athlete x={lerp(f, [wk, wk + 10], [540, 540])} y={1440} s={1.2} dir={1} pose={f > wk ? {...standPose(f), lean: -4, sh: [30, -20], el: [90, 60]} : slump(f)} shirt={WEST} label="BECKENBAUER" labelO={lerp(f, [be - 2, be + 4], [0, 1])} />
      </Cam>
      <AbsoluteFill style={{background: `rgba(255,240,200,${0.5 * lerp(f, [wk - 1, wk + 1, wk + 6], [0, 1, 0])})`}} />
      <Label text="BECKENBAUER, LATER" x={70} y={190} color={C.gold} inF={be - 3} f={f} size={58} />
      <Stamp text="THAT GOAL" x={70} y={280} inF={wk - 8} f={f} color="#fff" size={130} rot={-2} />
      <Stamp text="WOKE THEM UP" x={70} y={420} inF={wk - 2} f={f} color={C.gold} size={140} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Engraved stone under a floodlight beam: HAMBURG 1974 carves itself in; match-cut back to the frame-0 board. */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gr = wf('reveal', 'gravestone'), tw = wf('reveal', 'two'), hb = wf('reveal', 'hamburg'), yr = wf('reveal', '1974');
  const carve1 = lerp(f, [hb - 2, hb + 10], [0, 1]), carve2 = lerp(f, [yr - 2, yr + 10], [0, 1]);
  const cutF = yr + 26;
  const punch = lerp(f, [yr - 2, yr + 8], [1, 1.1], inOut);
  if (f >= cutF) {
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Cam d={d - cutF + 30} from={1.0} to={1.08}>
          <Stadium f={f} flash warm={1.1} />
          <Athlete x={300} y={1500} s={1.15} dir={1} pose={celebPose(f)} shirt={EAST} />
          <Athlete x={790} y={1530} s={1.2} dir={-1} pose={slump(f)} shirt={WEST} />
          <Ball x={580} y={1760} r={46} />
        </Cam>
        <Board h="GERMANY" aw="GERMANY" a={1} b={0} clock="HAMBURG · 1974" f={f} y={190} fs={92} />
        <Vignette strength={0.45} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: '#040506'}}>
      <AbsoluteFill style={{scale: String(punch), transformOrigin: '50% 55%'}}>
        <Cam d={d} from={1.08} to={1.0} y={[-20, 0]}>
          <svg width={W} height={H} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="beam2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.35} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient>
              <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4a4c52" /><stop offset="100%" stopColor="#1c1d21" /></linearGradient>
            </defs>
            <rect width={W} height={H} fill="#040506" />
            <path d="M440 0 L640 0 L980 1700 L100 1700 Z" fill="url(#beam2)" />
            <rect y={1500} width={W} height={420} fill="#0b2a16" />
            {[...Array(40)].map((_, i) => <line key={i} x1={i * 28} y1={1500} x2={i * 28 + 6} y2={1470 + Math.sin(i + f / 20) * 6} stroke="#14502a" strokeWidth={5} />)}
            <path d="M260 1540 L260 930 Q260 760 540 760 Q820 760 820 930 L820 1540 Z" fill="url(#stone)" stroke="#6a6c72" strokeWidth={4} />
            <text x={540} y={1150} textAnchor="middle" fontFamily="Bebas" fontSize={150} fill={C.gold} opacity={carve1} letterSpacing={6} style={{filter: 'drop-shadow(0 0 16px rgba(242,193,78,0.7))'}}>HAMBURG</text>
            <text x={540} y={1320} textAnchor="middle" fontFamily="Bebas" fontSize={170} fill={C.gold} opacity={carve2} letterSpacing={10} style={{filter: 'drop-shadow(0 0 16px rgba(242,193,78,0.7))'}}>1974</text>
            {carve1 > 0 && carve1 < 1 && <circle cx={360 + carve1 * 360} cy={1110} r={8} fill="#fff" style={{filter: 'blur(3px)'}} />}
          </svg>
          <Ball x={640} y={1555} r={30} />
        </Cam>
      </AbsoluteFill>
      <Label text="JÜRGEN SPARWASSER" x={70} y={190} color="#fff" inF={-4} f={f} size={60} />
      <Stamp text="HIS GRAVESTONE" x={70} y={280} inF={gr - 3} f={f} color="#ddd" size={110} rot={-2} />
      <Stamp text="ONLY NEEDS 2 WORDS" x={70} y={400} inF={tw - 3} f={f} color={C.gold} size={92} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const SparwasserVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.4}} map={{hook: Hook, split: Split, draw: Draw, hosts: Hosts, hamburg: Hamburg, goal: Goal77, score: Score, twist: Twist, east: East, final: Final, payoff: Payoff, reveal: Reveal}} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['germany', 'loser', 'world', 'split', 'same', 'hosts', 'beckenbauer', 'hamburg', 'through', 'sparwasser', 'sparwassers', 'maier', 'one', 'nil', 'easier', 'brazil', 'netherlands', 'argentina', 'munich', 'woke', '1974']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const sparwasserFrames = Math.ceil((timing.duration + 0.4) * FPS);
