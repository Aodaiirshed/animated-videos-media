import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Figo_scenes.json';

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


/* ---------- Figo: Barcelona 2000 → Real Madrid → Camp Nou, Nov 2002 ----------
 Identity: FIGO = gold rim, tint blue while at Barcelona, white at Real Madrid (no numbers, no badges, no stripes, no real kit).
 Geography: in the Camp Nou scenes Figo always works the RIGHT-hand corner, the home stand is behind him. */
const BLAU = '#3a62d6', GRANA = '#b02a48', MAD = '#eeeeee', SKIN = '#2a1d18';
const walk = (f: number, amp = 0.4): Pose => runPose(f / 4.5, amp);
const pointPose = (f: number): Pose => ({...standPose(f), sh: [95, -10], el: [0, 20]});
const wavePose = (f: number): Pose => ({...standPose(f), sh: [150 + Math.sin(f / 2) * 25, -150 - Math.sin(f / 2 + 1) * 25], el: [10, -10]});

/** Stylised pig's head silhouette (dark, gold rim) — never gory. Origin = centre. */
const PigHead: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} style={{filter: 'drop-shadow(0 0 20px rgba(255,190,120,0.55))'}}>
      <path d="M-70 -40 L-92 -112 L-28 -70 Z M70 -40 L92 -112 L28 -70 Z" fill="#2a1a14" stroke="#e8b37a" strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={92} ry={78} fill="#3a2419" stroke="#e8b37a" strokeWidth={5} />
      <ellipse cx={-34} cy={-18} rx={9} ry={6} fill="#0b0605" />
      <ellipse cx={34} cy={-18} rx={9} ry={6} fill="#0b0605" />
      <ellipse cx={0} cy={34} rx={44} ry={30} fill="#5a372a" stroke="#e8b37a" strokeWidth={4} />
      <ellipse cx={-14} cy={34} rx={7} ry={10} fill="#1a0f0b" /><ellipse cx={14} cy={34} rx={7} ry={10} fill="#1a0f0b" />
    </g>
  </svg>
);
/** Corner flag + quarter arc, seen low from the pitch (football object for frame 0). */
const Corner: React.FC<{f: number; x?: number; y?: number; s?: number}> = ({f, x = 860, y = 1500, s = 1}) => {
  const wv = (i: number) => Math.sin(f / 2.2 + i) * 10;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <g transform={`translate(${x},${y}) scale(${s})`}>
        <path d="M-420 0 A 420 120 0 0 1 0 -120" stroke={C.chalk} strokeWidth={7} fill="none" opacity={0.7} transform="translate(0 120)" />
        <path d="M-900 0 L0 0" stroke={C.chalk} strokeWidth={8} opacity={0.65} />
        <path d="M0 0 L120 -620" stroke={C.chalk} strokeWidth={8} opacity={0.45} />
        <rect x={-7} y={-470} width={14} height={470} fill="#f1e9d2" />
        <path d={`M7 -470 Q${70 + wv(0)} ${-455 + wv(1)} ${135 + wv(2)} ${-440 + wv(0)} L${130 + wv(1)} ${-345 + wv(2)} Q${68 + wv(2)} ${-360 + wv(0)} 7 -370 Z`} fill={C.gold} stroke="#000" strokeWidth={3} />
      </g>
    </svg>
  );
};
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
/** Falling coins (spinning gold discs) from the stands. */
const Coins: React.FC<{f: number; n?: number; y0?: number; y1?: number}> = ({f, n = 26, y0 = 650, y1 = 1600}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {[...Array(n)].map((_, i) => {
      const per = 22 + Math.floor(random('cp' + i) * 14);
      const t = ((f + random('co' + i) * per) % per) / per;
      const x = 60 + random('cx' + i) * 960 + Math.sin(t * 6 + i) * 18;
      const y = lerp(t, [0, 1], [y0 - 60, y1]);
      const sp = Math.abs(Math.cos(f / 3 + i));
      return <ellipse key={i} cx={x} cy={y} rx={13 * (0.2 + sp * 0.8)} ry={13} fill={C.gold} stroke="#7a5a10" strokeWidth={2} opacity={0.95} style={{filter: 'drop-shadow(0 0 8px rgba(242,193,78,0.7))'}} />;
    })}
  </svg>
);
const Desk: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><radialGradient id="lamp" cx="50%" cy="58%" r="55%"><stop offset="0%" stopColor="#ffd98a" stopOpacity={0.45} /><stop offset="100%" stopColor="#ffd98a" stopOpacity={0} /></radialGradient></defs>
    <rect width={W} height={H} fill="#0d0a08" />
    <rect y={960} width={W} height={960} fill="#3a2414" />
    <rect width={W} height={H} fill="url(#lamp)" />
    {children}
  </svg>
);
/** Generic golden ball trophy (not a replica of any real trophy design). */
const GoldBall: React.FC<{x: number; y: number; s?: number; glow?: number; f: number}> = ({x, y, s = 1, glow = 1, f}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs><radialGradient id="gb" cx="38%" cy="32%" r="70%"><stop offset="0%" stopColor="#fff3c4" /><stop offset="45%" stopColor="#f2c14e" /><stop offset="100%" stopColor="#7a5410" /></radialGradient></defs>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={260 * glow} fill="#f2c14e" opacity={0.12 + 0.04 * Math.sin(f / 5)} style={{filter: 'blur(40px)'}} />
      <path d="M-90 150 L90 150 L120 250 L-120 250 Z" fill="#1a1208" stroke={C.gold} strokeWidth={4} />
      <rect x={-40} y={110} width={80} height={44} fill="#2a1d0c" stroke={C.gold} strokeWidth={3} />
      <circle r={120} fill="url(#gb)" style={{filter: `drop-shadow(0 0 ${30 * glow}px rgba(242,193,78,0.9))`}} />
      <path d="M-30 -40 l30 -22 l30 22 l-12 36 l-36 0 Z" fill="#a07418" opacity={0.6} />
      {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a - 90) * Math.PI / 180) * 120} y2={Math.sin((a - 90) * Math.PI / 180) * 120} stroke="#a07418" strokeWidth={3} opacity={0.5} />)}
    </g>
  </svg>
);

/* ---------- scenes ---------- */
/** 0 s: low at the corner flag, ball on the arc, Figo (white) by the flag; objects + a pig's head arc in from the stand. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pg = wf('hook', 'pigs'), he = wf('hook', 'hero');
  const t = lerp(f, [-8, pg + 10], [0, 1], (x) => x);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.14} to={1.02} x={[-30, 0]}>
        <Stadium f={f} flash warm={1.1} />
        <Crowd f={f} mode="riot" y0={780} n={14} sc={0.42} />
        <Corner f={f} y={1420} />
        <Athlete x={600} y={1450} s={1.25} dir={1} pose={{...standPose(f), lean: -10, sh: [-30, 160], el: [10, 40]}} shirt={MAD} />
        <Ball x={740} y={1440} r={24} />
        <Coins f={f} n={12} y0={900} y1={1500} />
        <PigHead x={lerp(t, [0, 1], [150, 430])} y={lerp(t, [0, 1], [760, 1380]) - Math.sin(t * Math.PI) * 300} s={lerp(t, [0, 1], [0.35, 0.7])} rot={t * 260} />
      </Cam>
      <Label text="CAMP NOU · NOV 2002" x={70} y={190} color="#fff" inF={-6} f={f} size={52} />
      <Stamp text="A PIG'S HEAD" x={70} y={262} inF={-4} f={f} color={C.gold} size={170} rot={-3} box />
      <Stamp text="AT THEIR HERO" x={70} y={500} inF={he - 3} f={f} color="#ffffff" size={110} rot={-2} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
/** Barcelona years: floodlit dribble in blue, the home end waving. */
const Name: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fg = wf('name', 'figo'), fv = wf('name', 'five'), st = wf('name', 'star');
  const x = lerp(f, [0, d], [180, 800], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.08} to={1.0} x={[50, -40]}>
        <Stadium f={f} flash={f > st} warm={1} />
        <Crowd f={f} mode={f > st - 4 ? 'wave' : 'calm'} y0={800} n={14} tint={BLAU} sc={0.42} />
        {[0, 1].map((k) => <Athlete key={k} x={560 + k * 220 - lerp(f, [0, d], [0, 60])} y={1430 + k * 150} s={0.85 + k * 0.12} dir={-1} pose={x > 560 + k * 220 ? {...standPose(f), lean: -18, sh: [-40, 60]} : runPose(f / 3 + k, 0.6)} shirt="#555" />)}
        <Athlete x={x} y={1520} s={1.12} dir={1} pose={runPose(f / 2.6, 1)} shirt={BLAU} />
        <Ball x={x + 80 + Math.sin(f / 3) * 20} y={1505} r={18} />
      </Cam>
      <Stamp text="LUÍS FIGO" x={70} y={190} inF={fg - 6} f={f} color={C.gold} size={150} rot={-2} box />
      <Label text="BARCELONA · 1995–2000" x={80} y={400} color="#9fb6ff" inF={fv - 2} f={f} size={58} />
      <Stamp text="THEIR STAR" x={80} y={490} inF={st - 3} f={f} color="#fff" size={96} rot={-2} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
/** Summer 2000: press-room microphones, he leans in: STAYING. */
const Pledge: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const su = wf('pledge', 'summer'), sy = wf('pledge', 'staying');
  const flash = (k: number) => (random('ph' + k + Math.floor(f / 4)) > 0.86 ? 1 : 0);
  return (
    <AbsoluteFill style={{background: '#06070b'}}>
      <Cam d={d} from={1.0} to={1.12} y={[0, -40]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0a0d16" />
          {[...Array(6)].map((_, k) => <circle key={k} cx={100 + k * 180} cy={520 + (k % 2) * 80} r={flash(k) ? 120 : 0} fill="#fff" opacity={0.25} style={{filter: 'blur(20px)'}} />)}
          <rect x={0} y={1180} width={W} height={740} fill="#14110d" />
          <rect x={60} y={1150} width={960} height={50} fill="#2b2117" stroke={C.gold} strokeWidth={3} />
        </svg>
        <Athlete x={540} y={1650} s={1.15} dir={1} pose={{...standPose(f), lean: lerp(f, [sy - 10, sy], [2, 14]), sh: [30, -30], el: [70, 70]}} shirt={BLAU} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[-3, -2, -1, 0, 1, 2, 3].map((k) => <g key={k} transform={`translate(${540 + k * 60} 1150) rotate(${k * 9})`}><rect x={-6} y={-190} width={12} height={190} fill="#111" /><ellipse cx={0} cy={-205} rx={22} ry={30} fill="#1b1b1f" stroke={C.gold} strokeWidth={2} /></g>)}
        </svg>
      </Cam>
      <Label text="SUMMER 2000" x={70} y={190} color={C.gold} inF={su - 3} f={f} size={60} />
      <Stamp text="HE WAS STAYING" x={70} y={280} inF={sy - 4} f={f} color="#fff" size={130} rot={-2} box />
      <Label text="WHAT HE TOLD BARCELONA" x={74} y={460} color="#bbb" inF={sy + 2} f={f} size={38} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Madrid election night: campaign posters, ballot box, a suited candidate silhouette; PROMISE: SIGN FIGO. */
const Election: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const md = wf('election', 'madrid'), fl = wf('election', 'florentino'), pr = wf('election', 'president'), pm = wf('election', 'promise'), sg = wf('election', 'sign');
  const flip = lerp(f, [sg - 4, sg + 6], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#090909'}}>
      <Cam d={d} from={1.05} to={1.0} x={[-40, 40]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0b0b10" />
          <rect y={1300} width={W} height={620} fill="#18140f" />
          {[0, 1, 2].map((k) => <rect key={k} x={60 + k * 340} y={560} width={280} height={380} fill="#e9e4d6" opacity={0.92} />)}
          {[0, 1, 2].map((k) => <text key={'t' + k} x={200 + k * 340} y={900} textAnchor="middle" fontFamily="Bebas" fontSize={58} fill={C.ink}>VOTE</text>)}
          {[0, 1, 2].map((k) => <circle key={'h' + k} cx={200 + k * 340} cy={690} r={58} fill="#1c1c22" />)}
          {[0, 1, 2].map((k) => <path key={'b' + k} d={`M${120 + k * 340} 850 Q${200 + k * 340} 730 ${280 + k * 340} 850 Z`} fill="#1c1c22" />)}
          <g transform="translate(270 1500)"><rect x={-130} y={-160} width={260} height={220} fill="#202028" stroke={C.gold} strokeWidth={4} /><rect x={-70} y={-168} width={140} height={12} fill="#000" />
            {[0, 1, 2].map((k) => {const t = ((f + k * 11) % 33) / 33; return <rect key={k} x={-40} y={-360 + t * 200} width={80} height={52} fill="#f4f0e4" opacity={t < 0.95 ? 1 : 0} rotate={8} />;})}
          </g>
        </svg>
        <Athlete x={780} y={1720} s={1.15} dir={-1} pose={{...standPose(f), sh: [lerp(f, [pm - 6, pm], [10, 100]), -10], el: [10, 20]}} shirt="#22222a" />
        {/* the promise card: a blue shirt flips to white */}
        <svg width={W} height={H} style={{position: 'absolute'}} opacity={lerp(f, [pm - 6, pm], [0, 1])}>
          <g transform={`translate(560 1080) scale(${Math.cos(flip * Math.PI) >= 0 ? Math.cos(flip * Math.PI) : -Math.cos(flip * Math.PI)} 1)`}>
            <path d="M-110 -120 L-40 -150 Q0 -120 40 -150 L110 -120 L150 -40 L95 -15 L95 140 L-95 140 L-95 -15 L-150 -40 Z" fill={flip > 0.5 ? MAD : BLAU} stroke={C.gold} strokeWidth={5} />
          </g>
        </svg>
      </Cam>
      <Label text="REAL MADRID ELECTION · JULY 2000" x={60} y={190} color="#fff" inF={md - 3} f={f} size={46} />
      <Stamp text="FLORENTINO PÉREZ" x={60} y={262} inF={fl - 4} f={f} color={C.gold} size={104} rot={-2} box />
      <Label text="RUNNING FOR PRESIDENT" x={66} y={420} color="#ccc" inF={pr - 6} f={f} size={44} />
      <Stamp text="PROMISE: SIGN FIGO" x={60} y={490} inF={sg - 3} f={f} color="#fff" size={96} rot={-3} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Count board: PÉREZ WINS; confetti. */
const Won: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wn = wf('won', 'won');
  return (
    <AbsoluteFill style={{background: '#0b0b10'}}>
      <Cam d={d} from={1.25} to={1.1}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0b0b10" />
          <rect x={140} y={760} width={800} height={520} fill="#141418" stroke={C.gold} strokeWidth={5} />
          <text x={540} y={860} textAnchor="middle" fontFamily="Oswald" fontSize={44} letterSpacing={10} fill="#bbb">PRESIDENTIAL VOTE</text>
          <rect x={210} y={930} width={660} height={70} fill="#222" /><rect x={210} y={930} width={660 * lerp(f, [0, wn + 6], [0.1, 1])} height={70} fill={C.gold} />
          <rect x={210} y={1040} width={660} height={70} fill="#222" /><rect x={210} y={1040} width={660 * lerp(f, [0, wn + 6], [0.1, 0.92])} height={70} fill="#666" />
          <text x={230} y={985} fontFamily="Bebas" fontSize={56} fill="#000">PÉREZ</text>
          <text x={230} y={1095} fontFamily="Bebas" fontSize={56} fill="#111">OPPONENT</text>
          {f > wn && [...Array(40)].map((_, i) => <rect key={i} x={random('kx' + i) * 1080} y={(f - wn) * (10 + random('ks' + i) * 12) - 100 + random('ky' + i) * 300} width={16} height={8} fill={i % 2 ? C.gold : '#fff'} rotate={f * 8 + i} />)}
        </svg>
      </Cam>
      <Stamp text="PÉREZ WINS" x={140} y={360} inF={wn - 3} f={f} color={C.gold} size={170} rot={-3} box />
      <Label text="16 JULY 2000" x={150} y={580} color="#fff" inF={wn} f={f} size={56} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Calendar 16 → 24 July, buyout clause stamped PAID, the shirt flips white, record-fee newspaper. */
const Fee: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ei = wf('fee', 'eight'), rl = wf('fee', 'real'), bc = wf('fee', 'buyout'), wr = wf('fee', 'worldrecord'), th = wf('fee', 'thirtyseven');
  const day = Math.round(lerp(f, [ei - 2, rl], [16, 24]));
  const paid = lerp(f, [bc + 8, bc + 14], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#0d0a08'}}>
      <Cam d={d} from={1.0} to={1.08} y={[0, -30]}>
        <Desk>
          <g transform="translate(540 1260) rotate(-3)">
            <rect x={-330} y={-280} width={660} height={520} fill={C.paper} />
            <text x={0} y={-200} textAnchor="middle" fontFamily="Bebas" fontSize={66} fill={C.ink} letterSpacing={6}>BUYOUT CLAUSE</text>
            {[...Array(6)].map((_, i) => <rect key={i} x={-280} y={-150 + i * 46} width={i % 3 === 2 ? 380 : 560} height={14} fill="#b7ab95" />)}
            <g opacity={paid} transform={`rotate(-12) scale(${lerp(paid, [0, 1], [1.6, 1])})`}><rect x={-170} y={80} width={340} height={120} fill="none" stroke={C.red} strokeWidth={10} /><text x={0} y={172} textAnchor="middle" fontFamily="Bebas" fontSize={110} fill={C.red}>PAID</text></g>
          </g>
        </Desk>
        <Athlete x={880} y={880} s={0.8} dir={-1} pose={standPose(f)} shirt={f >= rl ? MAD : BLAU} />
      </Cam>
      {/* calendar */}
      <div style={{position: 'absolute', left: 70, top: 190, width: 250, background: C.paper, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', opacity: lerp(f, [ei - 6, ei], [0, 1])}}>
        <div style={{background: C.red, color: '#fff', fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, textAlign: 'center', padding: 6}}>JULY 2000</div>
        <div style={{fontFamily: 'Bebas', fontSize: 150, color: C.ink, textAlign: 'center', lineHeight: 1.05}}>{day}</div>
      </div>
      <Stamp text="+8 DAYS" x={360} y={250} inF={rl - 4} f={f} color={C.gold} size={110} rot={-3} />
      <Stamp text="REAL MADRID" x={360} y={370} inF={rl - 2} f={f} color="#fff" size={90} rot={-2} />
      {f >= wr - 8 && <Paper top={1000} kicker="24 JULY 2000 · TRANSFER NEWS" head="WORLD-RECORD FEE" sub={f >= th - 2 ? '£37M (REPORTED)' : ' '} f={f} inF={wr - 2} subF={th} rot={-3} size={120} />}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** October 2000, his first game back: coins rain onto the touchline around him. */
const Return: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fb = wf('return', 'first'), co = wf('return', 'coins');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[30, -30]}>
        <Stadium f={f} flash warm={1.1} />
        <Crowd f={f} mode="riot" y0={790} n={14} tint={GRANA} sc={0.42} />
        <Athlete x={560} y={1500} s={1.3} dir={-1} pose={{...standPose(f), lean: -6, sh: [lerp(f, [co - 6, co], [10, 150]), lerp(f, [co - 6, co], [-10, -150])], el: [70, -70]}} shirt={MAD} />
        <Coins f={f} n={f > co - 10 ? 34 : 10} y0={700} y1={1640} />
      </Cam>
      <Label text="CAMP NOU · OCTOBER 2000" x={70} y={190} color="#fff" inF={fb - 3} f={f} size={52} />
      <Stamp text="FIRST GAME BACK" x={70} y={262} inF={fb - 2} f={f} color={C.gold} size={110} rot={-2} box />
      <Stamp text="IT RAINED COINS" x={70} y={450} inF={co - 3} f={f} color={C.gold} size={104} rot={-3} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Timeline 2000 → 2002, lights flicker: IT GOT WORSE. */
const Worse: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ty = wf('worse', 'two'), wo = wf('worse', 'worse');
  const p = lerp(f, [ty - 2, wo], [0, 1], inOut);
  const flick = f > wo && Math.floor(f / 3) % 3 === 0 ? 0.35 : 1;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{opacity: flick}}><Cam d={d} from={1.15} to={1.0}><Stadium f={f} warm={0.7} /></Cam></AbsoluteFill>
      <div style={{position: 'absolute', left: 90, right: 90, top: 900, height: 8, background: '#333'}}><div style={{width: `${p * 100}%`, height: 8, background: C.gold}} /></div>
      <div style={{position: 'absolute', left: 70, top: 930, fontFamily: 'Bebas', fontSize: 90, color: '#fff'}}>2000</div>
      <div style={{position: 'absolute', right: 70, top: 930, fontFamily: 'Bebas', fontSize: 90, color: C.gold, opacity: lerp(p, [0.6, 1], [0.2, 1])}}>2002</div>
      <div style={{position: 'absolute', left: 90 + p * 860 - 22, top: 882, width: 44, height: 44, borderRadius: 22, background: C.gold, boxShadow: '0 0 30px #f2c14e'}} />
      <Stamp text="IT GOT WORSE" x={100} y={380} inF={wo - 3} f={f} color={C.red} size={160} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
/** Overhead tactical view: Figo's marker walks to the right-hand corner; 0–0 board. */
const CornerScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nv = wf('corner', 'november'), wk = wf('corner', 'walks'), cr = wf('corner', 'corner');
  const t = lerp(f, [wk - 4, cr + 8], [0, 1], inOut);
  const mx = lerp(t, [0, 1], [640, 950]), my = lerp(t, [0, 1], [1250, 1590]);
  return (
    <AbsoluteFill style={{background: '#04140a'}}>
      <Cam d={d} from={1.0} to={1.18} origin="85% 70%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0b3a1d" />
          <g transform="translate(0 -230)">
          {[...Array(8)].map((_, i) => <rect key={i} x={0} y={560 + i * 140} width={W} height={70} fill="#0e4423" />)}
          <rect x={60} y={560} width={960} height={1100} fill="none" stroke={C.chalk} strokeWidth={6} opacity={0.8} />
          <path d="M60 1100 L1020 1100" stroke={C.chalk} strokeWidth={5} opacity={0.6} />
          <circle cx={540} cy={1100} r={120} fill="none" stroke={C.chalk} strokeWidth={5} opacity={0.6} />
          <rect x={300} y={1480} width={480} height={180} fill="none" stroke={C.chalk} strokeWidth={5} opacity={0.6} />
          <path d="M970 1660 A 50 50 0 0 1 1020 1610" fill="none" stroke={C.chalk} strokeWidth={5} />
          <rect x={60} y={1660} width={960} height={260} fill="#160d0f" />
          {[...Array(60)].map((_, i) => <circle key={i} cx={(i * 47) % 1060 + 10} cy={1700 + Math.floor(i / 23) * 60 + Math.sin(f / 3 + i) * 3} r={12} fill={GRANA} opacity={0.6} />)}
          {[[420, 1200], [700, 1380], [380, 1500], [560, 1560], [820, 1450]].map(([x, y], i) => <circle key={'w' + i} cx={x} cy={y} r={20} fill={MAD} stroke="#000" strokeWidth={3} />)}
          {[[480, 1350], [640, 1480], [720, 1600], [300, 1420], [780, 1560]].map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r={20} fill={BLAU} stroke="#000" strokeWidth={3} />)}
          <path d={`M640 1250 Q 820 1330 ${mx} ${my}`} stroke={C.gold} strokeWidth={6} strokeDasharray="18 14" fill="none" opacity={0.85} />
          <circle cx={mx} cy={my} r={30} fill={MAD} stroke={C.gold} strokeWidth={7} style={{filter: 'drop-shadow(0 0 18px #f2c14e)'}} />
          <text x={mx - 40} y={my - 46} fontFamily="Bebas" fontSize={56} fill={C.gold} textAnchor="end">FIGO</text>
          <circle cx={1004} cy={1646} r={12} fill="#fff" opacity={lerp(f, [cr - 4, cr], [0, 1])} />
          </g>
        </svg>
      </Cam>
      <Board h="BARCELONA" aw="REAL MADRID" a={0} b={0} clock="NOV 2002 · 2ND HALF" f={f} y={190} fs={64} />
      <Stamp text="TO TAKE A CORNER" x={70} y={400} inF={cr - 3} f={f} color="#fff" size={100} rot={-2} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
/** Signature, ground level slow motion: the pig's head lands beside the ball at the corner arc. */
const Head: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pg = wf('head', 'pigs'), ld = wf('head', 'lands');
  const t = lerp(f, [pg - 12, ld + 2], [0, 1], (x) => x);
  const bounce = f > ld + 2 ? Math.abs(Math.sin((f - ld) / 3)) * 40 * Math.max(0, 1 - (f - ld) / 24) : 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.25} to={1.32} origin="45% 78%">
        <Stadium f={f} warm={0.9} />
        <svg width={W} height={H} style={{position: 'absolute'}}><rect y={1180} width={W} height={740} fill="#0c3a1c" opacity={0.6} /></svg>
        <Corner f={f / 2} x={900} y={1560} s={0.9} />
        <Ball x={700} y={1585} r={24} />
        <Athlete x={lerp(f, [ld - 2, ld + 14], [560, 470], inOut)} y={1620} s={1.15} dir={1} pose={f > ld ? {...standPose(f), lean: -16, sh: [-40, 40], el: [60, 60]} : walk(f / 2, 0.3)} shirt={MAD} />
        <PigHead x={lerp(t, [0, 1], [180, 620])} y={(f < ld + 2 ? lerp(t, [0, 1], [700, 1560]) - Math.sin(t * Math.PI) * 220 : 1560 - bounce)} s={0.75} rot={f < ld + 2 ? t * 200 : 200 + (f - ld) * 2} />
      </Cam>
      <AbsoluteFill style={{background: `radial-gradient(circle at 55% 80%, rgba(242,193,78,${0.18 * lerp(f, [ld, ld + 6], [0, 1])}), transparent 50%)`}} />
      <Stamp text="A PIG'S HEAD" x={70} y={200} inF={ld - 2} f={f} color={C.gold} size={170} rot={-3} box />
      <Label text="ON THE PITCH" x={80} y={430} color="#fff" inF={ld + 2} f={f} size={64} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};
/** Referee stops it; players walk off; board flips to FULL TIME 0–0. */
const Stop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sp = wf('stop', 'stopped'), fi = wf('stop', 'finished');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.08} x={[0, -40]}>
        <Stadium f={f} warm={0.8} />
        <svg width={W} height={H} style={{position: 'absolute'}}><path d="M80 1920 L200 1300 L460 1300 L580 1920 Z" fill="#050608" /></svg>
        {[0, 1, 2, 3].map((k) => <Athlete key={k} x={lerp(f, [0, d], [700 + k * 90, 380 + k * 90])} y={1380 + k * 40} s={0.7 + k * 0.05} dir={-1} pose={walk(f + k * 4, 0.35)} shirt={k % 2 ? MAD : BLAU} />)}
        <Athlete x={820} y={1650} s={1.15} dir={-1} pose={wavePose(f)} shirt="#111" />
      </Cam>
      <Stamp text="MATCH STOPPED" x={70} y={420} inF={sp - 3} f={f} color={C.red} size={130} rot={-3} box />
      <Board h="BARCELONA" aw="REAL MADRID" a={0} b={0} clock={f >= fi ? 'FULL TIME' : 'SUSPENDED'} f={f} flipF={fi} y={190} fs={64} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};
/** TRAITOR banners in the stand → whip-pan to the trophy room: golden ball, 2000. */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tr = wf('payoff', 'traitor'), bl = wf('payoff', 'ballon');
  const pan = lerp(f, [bl - 10, bl - 1], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{translate: `${-pan * 1080}px 0px`}}>
        <Cam d={d} from={1.05} to={1.12}>
          <Stadium f={f} warm={0.8} />
          <Crowd f={f} mode="wave" y0={1050} n={10} tint={GRANA} />
          <svg width={W} height={H} style={{position: 'absolute'}}>
            {[0, 1].map((k) => <g key={k} transform={`translate(${280 + k * 500} ${880 + k * 60}) rotate(${-4 + k * 7 + Math.sin(f / 6 + k) * 2})`} opacity={lerp(f, [tr - 6, tr], [0, 1])}><rect x={-210} y={-60} width={420} height={120} fill="#f2ede0" /><text x={0} y={38} textAnchor="middle" fontFamily="Bebas" fontSize={100} fill={C.red}>TRAITOR</text></g>)}
          </svg>
        </Cam>
        <Label text="THE STRANGEST PART…" x={70} y={190} color={C.gold} inF={2} f={f} size={60} />
      </AbsoluteFill>
      <AbsoluteFill style={{translate: `${(1 - pan) * 1080}px 0px`, background: '#0a0805'}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#0a0805" />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={0} y={500 + k * 330} width={W} height={14} fill="#2a1d0c" />)}
          <path d="M300 0 L120 1920 M780 0 L960 1920" stroke="#f2c14e" strokeWidth={2} opacity={0.15} />
        </svg>
        <Cam d={d} from={1.1} to={1.0}><GoldBall x={540} y={1120} s={1.3} f={f} glow={lerp(f, [bl, bl + 10], [0.5, 1.2])} /></Cam>
        <Stamp text="BALLON D'OR" x={110} y={220} inF={bl - 1} f={f} color={C.gold} size={170} rot={-3} box />
        <Label text="2000 · THE SAME YEAR" x={120} y={450} color="#fff" inF={bl + 6} f={f} size={58} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
/** Match-cut to the frame-0 corner flag: three words stack — HERO (blue) / TRAITOR (red) / BALLON D'OR (gold). */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const h = wf('reveal', 'hero'), tr = wf('reveal', 'traitor'), bl = wf('reveal', 'ballon'), yr = wf('reveal', 'year'), al = wf('reveal', 'all');
  const punch = lerp(f, [yr - 2, yr + 4], [1, 1.12], inOut);
  const tint = f >= bl ? C.gold : f >= tr ? MAD : BLAU;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{scale: String(punch), transformOrigin: '55% 45%'}}>
      <Cam d={d} from={1.02} to={1.14} x={[0, -30]}>
        <Stadium f={f} flash={f > bl} warm={1 + lerp(f, [bl, bl + 10], [0, 0.4])} />
        <Crowd f={f} mode={f >= tr && f < bl ? 'riot' : 'calm'} y0={780} n={14} sc={0.42} tint={f >= tr && f < bl ? GRANA : '#000'} />
        <Corner f={f} y={1420} />
        <Athlete x={600} y={1450} s={1.25} dir={1} pose={f >= al ? {...standPose(f), lean: 8, sh: [40, -20], el: [40, 30]} : standPose(f)} shirt={tint} />
        {f < al ? <Ball x={740} y={1440} r={24} glow={f >= bl ? '#f2c14e' : undefined} /> : <GoldBall x={760} y={lerp(f, [al, al + 8], [1440, 1330], inOut)} s={lerp(f, [al, al + 6], [0.2, 0.42])} f={f} glow={1} />}
      </Cam>
      </AbsoluteFill>
      <Stamp text="HERO" x={70} y={200} inF={h - 3} f={f} color="#9fb6ff" size={140} rot={-2} />
      <Stamp text="TRAITOR" x={70} y={350} inF={tr - 3} f={f} color={C.red} size={140} rot={-2} />
      <Stamp text="BALLON D'OR" x={70} y={500} inF={bl - 3} f={f} color={C.gold} size={140} rot={-3} box />
      <Label text="ALL IN 2000" x={80} y={740} color="#fff" inF={yr - 6} f={f} size={64} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

export const FigoVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.4}} map={{hook: Hook, name: Name, pledge: Pledge, election: Election, won: Won, fee: Fee, return: Return, worse: Worse, corner: CornerScene, head: Head, stop: Stop, payoff: Payoff, reveal: Reveal}} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['pigs', 'hero', 'figo', 'barcelona', 'staying', 'pérez', 'promise', 'won', 'worldrecord', 'coins', 'worse', 'corner', 'head', 'stopped', 'traitor', 'ballon', 'dor']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const figoFrames = Math.ceil((timing.duration + 0.4) * FPS);
