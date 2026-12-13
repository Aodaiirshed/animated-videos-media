import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/Tevez_scenes.json';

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

/* ---------- Tevez, West Ham & Sheffield United, 2006–2009 ----------
 Identity (tints only; no crests, no real kits, no shirt numbers):
 WEST HAM = claret, MAN UTD = red, SHEFFIELD UTD = white, WIGAN = blue. */
const WHU = '#c8436e', MUN = '#e0392f', SHU = '#f0f0f0', WIG = '#4f86e8';
const walk = (f: number, amp = 0.4): Pose => runPose(f / 4.5, amp);
const slump = (f: number): Pose => ({lean: 22, hips: [6, -4], knees: [14, 10], sh: [-8 + Math.sin(f / 20) * 2, 8], el: [30, 30]});
const keeperDive = (t: number): Pose => ({lean: lerp(t, [0, 1], [0, -70]), hips: [lerp(t, [0, 1], [10, 50]), lerp(t, [0, 1], [-10, -30])], knees: [20, 30], sh: [lerp(t, [0, 1], [40, 175]), lerp(t, [0, 1], [-40, 160])], el: [10, 10]});
const fistPose = (t: number): Pose => ({lean: lerp(t, [0, 1], [-4, 24]), hips: [4, -4], knees: [8, 8], sh: [lerp(t, [0, 0.5, 1], [20, 160, 60]), -10], el: [lerp(t, [0, 1], [40, 10]), 20]});

/** A paper bill / invoice. */
const Bill: React.FC<{x: number; y: number; w?: number; rot?: number; f: number; inF: number; amount: string; amtF: number; title?: string; sub?: string}> = ({x, y, w = 560, rot = 6, f, inF, amount, amtF, title = 'INVOICE', sub = 'TO: WEST HAM UNITED'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, background: C.paper, rotate: `${rot}deg`, padding: '18px 26px 22px', boxShadow: '0 30px 60px rgba(0,0,0,0.7)', translate: `${lerp(f, [inF, inF + 12], [500, 0], inOut)}px ${lerp(f, [inF, inF + 12], [200, 0], inOut)}px`}}>
    <div style={{fontFamily: 'Bebas', fontSize: 60, letterSpacing: 6, color: C.ink, borderBottom: `4px solid ${C.ink}`}}>{title}</div>
    <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 3, color: '#3a3226', marginTop: 8}}>{sub}</div>
    {[0, 1, 2].map((k) => <div key={k} style={{height: 10, background: '#cfc4aa', marginTop: 14, width: `${90 - k * 18}%`}} />)}
    <div style={{fontFamily: 'Bebas', fontSize: 96, color: C.red, marginTop: 10, lineHeight: 1, opacity: lerp(f, [amtF - 2, amtF + 2], [0, 1]), scale: String(lerp(f, [amtF - 2, amtF + 6], [1.6, 1])), transformOrigin: 'left center'}}>{amount}</div>
  </div>
);

/** 0 s: floodlit away end, claret scorer celebrating, ball huge in the foreground; MAN UTD 0–1 WEST HAM; the bill is already sliding in. */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const up = wf('hook', 'up'), co = wf('hook', 'cost'), mi = wf('hook', 'millions');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[-30, 10]}>
        <Stadium f={f} flash warm={1.1} />
        <Crowd f={f} mode="wave" y0={790} n={14} tint="#3a1020" sc={0.42} />
        <Athlete x={lerp(f, [0, d], [220, 260])} y={1540} s={1.2} dir={1} pose={celebPose(f)} shirt={WHU} />
        <Athlete x={840} y={1600} s={0.85} dir={-1} pose={slump(f)} shirt={MUN} />
        <Ball x={lerp(f, [0, d], [560, 600])} y={1470} r={56} />
      </Cam>
      <Board h="MAN UTD" aw="WEST HAM" a={0} b={1} clock="FINAL DAY · 2007" f={f} y={170} fs={88} />
      <Stamp text="KEPT THEM UP" x={70} y={430} inF={up - 4} f={f} color="#fff" size={118} rot={-2} />
      <Bill x={450} y={720} w={540} f={f} inF={-9} amount="£ MILLIONS" amtF={mi - 2} />
      <Stamp text="THEN IT COST THEM" x={70} y={560} inF={co - 3} f={f} color={C.gold} size={76} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** August 2006: tunnel walk-out, two backlit signings; a pen signs; ARGENTINA tags. */
const Signing: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const au = wf('signing', 'august'), sg = wf('signing', 'sign'), ar = wf('signing', 'argentina'), te = wf('signing', 'tevez'), ma = wf('signing', 'mascherano');
  const pen = lerp(f, [sg - 2, sg + 14], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#050507'}}>
      <Cam d={d} from={1.0} to={1.1} y={[20, -20]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="tun" cx="50%" cy="58%" r="50%"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.55} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#050507" />
          <path d="M140 1920 L330 760 L750 760 L940 1920 Z" fill="#0c0c10" />
          <path d="M330 760 Q540 600 750 760" fill="none" stroke="#2a2a32" strokeWidth={30} />
          <ellipse cx={540} cy={1000} rx={240} ry={300} fill="url(#tun)" />
          {[...Array(6)].map((_, i) => <line key={i} x1={330 - i * 32} y1={760 + i * 190} x2={750 + i * 32} y2={760 + i * 190} stroke="#18181f" strokeWidth={6} />)}
        </svg>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <circle cx={lerp(f, [0, d], [450, 360])} cy={1100} r={300} fill={C.gold} opacity={0.35 * lerp(f, [te - 2, te + 2, te + 14], [0, 1, 0.4])} style={{filter: 'blur(60px)'}} />
          <circle cx={lerp(f, [0, d], [630, 730])} cy={1100} r={300} fill="#9fd0ff" opacity={0.35 * lerp(f, [ma - 2, ma + 2, ma + 14], [0, 1, 0.4])} style={{filter: 'blur(60px)'}} />
        </svg>
        <Athlete x={lerp(f, [0, d], [450, 360])} y={lerp(f, [0, d], [1330, 1560])} s={lerp(f, [0, d], [0.75, 1.0])} dir={1} pose={walk(f, 0.42)} shirt={WHU} label="CARLOS TEVEZ" labelO={lerp(f, [te - 3, te + 3], [0, 1])} />
        <Athlete x={lerp(f, [0, d], [630, 730])} y={lerp(f, [0, d], [1330, 1560])} s={lerp(f, [0, d], [0.75, 1.0])} dir={-1} pose={walk(f + 6, 0.42)} shirt={WHU} label="JAVIER MASCHERANO" labelO={lerp(f, [ma - 3, ma + 3], [0, 1])} />
      </Cam>
      <div style={{position: 'absolute', left: 70, top: 180, width: 300, background: C.paper, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', opacity: lerp(f, [au - 6, au], [0, 1])}}>
        <div style={{background: WHU, color: '#fff', fontFamily: 'Oswald', fontSize: 32, letterSpacing: 6, textAlign: 'center', padding: 6}}>2006</div>
        <div style={{fontFamily: 'Bebas', fontSize: 96, color: C.ink, textAlign: 'center', lineHeight: 1.1}}>AUGUST</div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d="M420 330 C 470 250, 520 400, 570 300 S 680 260, 720 340 S 820 290, 900 320" fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - pen)} />
      </svg>
      <Stamp text="SIGNED" x={430} y={360} inF={sg + 4} f={f} color={C.gold} size={100} rot={-4} box />
      <Stamp text="ARGENTINA ×2" x={70} y={560} inF={ar - 3} f={f} color="#9fd0ff" size={80} rot={-2} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Third party: puppet strings drop from the dark onto both players; a red AGAINST THE RULES stamp. */
const Owned: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = wf('owned', 'third'), rt = wf('owned', 'rights'), br = wf('owned', 'broke');
  const str = lerp(f, [th - 4, th + 10], [0, 1], inOut);
  const tug = Math.sin(f / 6) * 10 * str;
  return (
    <AbsoluteFill style={{background: '#040405'}}>
      <Cam d={d} from={1.08} to={1.0}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="spot2" cx="50%" cy="70%" r="50%"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.3} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#040405" /><rect width={W} height={H} fill="url(#spot2)" />
          <rect y={1600} width={W} height={320} fill="#0d0d10" />
          {/* shadow hand */}
          <g opacity={str} transform={`translate(${540 + tug},${lerp(str, [0, 1], [-200, 0])})`}>
            <path d="M-260 520 L260 520 L230 560 L-230 560 Z" fill="#2a2418" stroke={C.gold} strokeWidth={4} />
            <path d="M-120 520 Q-110 380 -40 360 Q0 300 60 350 Q130 380 120 520 Z" fill="#0a0a0c" stroke="#3a3a40" strokeWidth={3} />
          </g>
          {[[-240, 300], [-160, 380], [160, 700], [240, 780]].map(([dx, tx], i) => (
            <line key={i} x1={540 + dx + tug} y1={540} x2={tx + (i < 2 ? 0 : 0) + tug * (i % 2 ? -0.5 : 0.5)} y2={lerp(str, [0, 1], [540, 1040 + (i % 2) * 60])} stroke={C.gold} strokeWidth={3} opacity={0.85 * str} />
          ))}
        </svg>
        <Athlete x={340} y={1620 + tug * 0.3} s={1.05} dir={1} pose={{...standPose(f), sh: [40 + tug * 2, -40 - tug * 2], el: [40, 40]}} shirt={WHU} label="TEVEZ" labelO={0} />
        <Athlete x={740} y={1620 - tug * 0.3} s={1.05} dir={-1} pose={{...standPose(f + 7), sh: [40 - tug * 2, -40 + tug * 2], el: [40, 40]}} shirt={WHU} />
      </Cam>
      <Stamp text="THIRD PARTY" x={70} y={190} inF={th - 3} f={f} color="#fff" size={130} rot={-2} />
      <Label text="OWNED PART OF THEIR RIGHTS" x={76} y={340} color={C.gold} inF={rt - 6} f={f} size={46} />
      <Stamp text="AGAINST THE RULES" x={70} y={430} inF={br - 2} f={f} color={C.red} size={110} rot={-4} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** April 2007: newspaper front page slams in; a points column stays untouched. */
const Fine: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ap = wf('fine', 'april'), rc = wf('fine', 'record'), mi = wf('fine', 'million'), pt = wf('fine', 'points'), de = wf('fine', 'deduction');
  const rows = [['WEST HAM', '—', WHU]];
  return (
    <AbsoluteFill style={{background: '#0a0908'}}>
      <Cam d={d} from={1.0} to={1.06} rot={[0, -1]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="desk" cx="50%" cy="35%" r="65%"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.32} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#2a1d12" />{[...Array(14)].map((_, i) => <rect key={i} x={0} y={i * 140} width={W} height={6} fill="#1c130b" />)}
          <rect width={W} height={H} fill="url(#desk)" />
          {[0, 1, 2].map((k) => <rect key={k} x={110 + k * 30} y={300 + k * 26} width={860} height={560} fill={k === 2 ? '#d9cfb6' : '#bfb59c'} transform={`rotate(${4 - k * 3} 540 600)`} opacity={0.9} />)}
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={'l' + k} x={200} y={480 + k * 56} width={k % 2 ? 520 : 680} height={18} fill="#9c917a" transform="rotate(-2 540 600)" />)}
        </svg>
        <Paper top={380} kicker="APRIL 2007 · PREMIER LEAGUE" head="RECORD FINE" sub="£5.5 MILLION · WEST HAM" f={f} inF={rc - 2} subF={mi} size={150} rot={-2} />
        <div style={{position: 'absolute', left: 90, right: 90, top: 1000, background: 'rgba(8,8,10,0.92)', border: `3px solid ${C.gold}`, padding: '18px 30px', opacity: lerp(f, [pt - 8, pt - 2], [0, 1]), translate: `0px ${lerp(f, [pt - 8, pt], [80, 0])}px`}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Oswald', fontSize: 34, letterSpacing: 5, color: C.gold}}><span>PREMIER LEAGUE TABLE</span><span>POINTS DEDUCTED</span></div>
          {rows.map(([n, p, c], k) => (
            <div key={k} style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Bebas', fontSize: 74, color: k === 0 ? '#fff' : '#9a9a9a', borderTop: '2px solid #2a2a2a', marginTop: 8, paddingTop: 4}}>
              <span><span style={{display: 'inline-block', width: 18, height: 50, background: c as string, marginRight: 18}} />{n}</span><span style={{color: k === 0 && f > de - 2 ? C.gold : undefined}}>{k === 0 && f > de - 2 ? '0' : p}</span>
            </div>
          ))}
        </div>
      </Cam>
      <Label text="APRIL 2007" x={70} y={190} color={C.gold} inF={ap - 3} f={f} size={64} />
      <Stamp text="NO POINTS DEDUCTION" x={70} y={1460} inF={de - 3} f={f} color={C.gold} size={104} rot={-3} box />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/** The run-in: a claret striker sprints and shoots; a 1→7 goal tally ticks up with each strike. */
const Run: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pl = wf('run', 'playing'), sv = wf('run', 'seven'), ri = wf('run', 'runin');
  const goals = Math.max(0, Math.min(7, Math.floor(lerp(f, [pl - 4, sv + 4], [0, 7.99], (x) => x))));
  const cyc = (f % 14) / 14;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.15} to={1.02} x={[40, -40]} origin="55% 70%">
        <Stadium f={f} flash={goals > 0} warm={1.05} />
        <Goal x={800} ripple={cyc < 0.5 ? 1 - cyc * 2 : 0} f={f} />
        <Athlete x={lerp(cyc, [0, 1], [300, 520])} y={1500} s={1.2} dir={1} pose={cyc < 0.6 ? runPose(f / 2.4, 1) : kickPose(lerp(cyc, [0.6, 0.9], [0, 1]))} shirt={WHU} label="TEVEZ" labelO={lerp(f, [0, 6], [0, 1])} />
        <Ball x={cyc < 0.7 ? lerp(cyc, [0, 0.7], [380, 600]) : lerp(cyc, [0.7, 1], [600, 900])} y={cyc < 0.7 ? 1490 : lerp(cyc, [0.7, 1], [1490, 1200])} r={20} glow={cyc > 0.7 ? '#f2c14e' : undefined} />
      </Cam>
      <Stamp text="HE KEPT PLAYING" x={70} y={190} inF={pl - 6} f={f} color="#fff" size={104} rot={-2} />
      <div style={{position: 'absolute', left: 70, top: 330, display: 'flex', gap: 14, opacity: lerp(f, [pl - 2, pl + 4], [0, 1])}}>
        {[...Array(7)].map((_, i) => <div key={i} style={{width: 92, height: 92, borderRadius: 46, background: i < goals ? C.gold : 'rgba(255,255,255,0.08)', border: `4px solid ${C.gold}`, scale: String(i === goals - 1 ? 1.15 : 1), boxShadow: i < goals ? '0 0 20px #f2c14e' : 'none'}} />)}
      </div>
      <Stamp text="7 GOALS IN THE RUN-IN" x={70} y={450} inF={ri - 4} f={f} color={C.gold} size={92} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Final day, Old Trafford: clock runs to 45+; claret striker shoots past the red keeper. */
const FinalDay: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fd = wf('finalday', 'final'), ot = wf('finalday', 'old'), st = wf('finalday', 'stroke'), sc = wf('finalday', 'scores');
  const shot = sc - 8;
  const tb = lerp(f, [shot - 2, shot + 8], [0, 1], (x) => x);
  const dive = lerp(f, [shot, shot + 12], [0, 1], inOut);
  const clock = f < st ? `${Math.round(lerp(f, [0, st], [38, 44]))}'` : f < shot ? "45'" : "45+'";
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.14} x={[0, -40]} origin="65% 70%">
        <Stadium f={f} flash={f > shot + 4} warm={1.1} />
        <Crowd f={f} mode={f > shot + 4 ? 'wave' : 'calm'} y0={790} n={14} tint="#3a0e0e" sc={0.42} />
        <Goal x={800} ripple={f > shot + 8 ? lerp(f, [shot + 8, shot + 30], [1, 0]) : 0} f={f} />
        <Athlete x={lerp(f, [0, shot], [180, 470])} y={1500} s={1.2} dir={1} pose={f < shot - 6 ? runPose(f / 2.4, 1) : kickPose(lerp(f, [shot - 6, shot + 4], [0, 1]))} shirt={WHU} label="TEVEZ" labelO={lerp(f, [sc - 4, sc + 2], [0, 1])} />
        <Rot x={900} y={1370} deg={lerp(dive, [0, 1], [0, -8])}>
          <Athlete x={lerp(dive, [0, 1], [900, 840])} y={lerp(dive, [0, 1], [1370, 1300])} s={0.9} dir={-1} pose={keeperDive(dive)} shirt={MUN} />
        </Rot>
        <Ball x={f < shot - 2 ? 535 + Math.sin(f / 3) * 8 : lerp(tb, [0, 1], [560, 880])} y={f < shot - 2 ? 1485 : lerp(tb, [0, 1], [1480, 1180])} r={20} glow={f > shot ? '#f2c14e' : undefined} />
      </Cam>
      <Board h="MAN UTD" aw="WEST HAM" a={0} b={0} clock={clock} f={f} y={170} fs={88} />
      <AbsoluteFill style={{opacity: lerp(f, [shot - 4, shot + 2], [1, 0])}}>
      <Stamp text="FINAL DAY" x={70} y={420} inF={fd - 3} f={f} color="#fff" size={120} rot={-2} />
      <Label text="OLD TRAFFORD · 13 MAY 2007" x={76} y={560} color={C.gold} inF={ot - 3} f={f} size={48} />
      <Label text="ON THE STROKE OF HALF-TIME" x={76} y={630} color="#ddd" inF={st - 3} f={f} size={44} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** 0–1: board flips; claret player knee-slides; red players slump; SAFE. */
const Score: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const on = wf('score', 'one'), sf = wf('score', 'safe');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1}>
        <Stadium f={f} flash warm={1.2} />
        <Crowd f={f} mode="wave" y0={790} n={14} tint="#3a1020" sc={0.42} />
        <Athlete x={lerp(f, [0, 20], [260, 420])} y={1560} s={1.2} dir={1} pose={celebPose(f)} shirt={WHU} />
        {[0, 1].map((k) => <Athlete key={k} x={760 + k * 150} y={1500 + k * 60} s={0.95} dir={-1} pose={slump(f + k * 6)} shirt={MUN} />)}
      </Cam>
      <Board h="MAN UTD" aw="WEST HAM" a={0} b={f >= on - 2 ? 1 : 0} clock={f >= sf - 4 ? 'FULL TIME' : "45+'"} f={f} flipF={on - 2} y={170} fs={110} />
      <Stamp text="SAFE" x={70} y={470} inF={sf - 2} f={f} color={C.gold} size={200} rot={-3} box />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Meanwhile in Sheffield: Wigan (blue) celebrate; the white side slumps; a league table drops them below the red line. */
const Down: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sh = wf('down', 'sheffield'), wi = wf('down', 'wigan'), dn = wf('down', 'down'), gd = wf('down', 'difference');
  const sw = lerp(f, [dn - 2, dn + 10], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.06} to={1.0} x={[30, -10]}>
        <Stadium f={f} warm={0.8} />
        <Athlete x={300} y={1560} s={1.1} dir={1} pose={celebPose(f)} shirt={WIG} />
        {[0, 1].map((k) => <Athlete key={k} x={700 + k * 170} y={1520 + k * 50} s={1.0} dir={-1} pose={slump(f + k * 9)} shirt={SHU} />)}
      </Cam>
      <Label text="MEANWHILE · BRAMALL LANE" x={70} y={180} color={C.gold} inF={sh - 4} f={f} size={48} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 260, background: 'rgba(6,6,8,0.92)', border: `3px solid ${C.gold}`, padding: '12px 26px', fontFamily: 'Bebas', fontSize: 72, color: '#fff'}}>
        {[['WEST HAM', 0], ['WIGAN', 1], ['SHEFFIELD UTD', 2]].map(([n, k]) => {
          const isS = k === 2, isW = k === 1;
          const yy = isS ? lerp(sw, [0, 1], [-96, 0]) : isW ? lerp(sw, [0, 1], [96, 0]) : 0;
          return <div key={n as string} style={{height: 96, lineHeight: '96px', translate: `0px ${yy}px`, color: isS && sw > 0.5 ? C.red : '#fff'}}>{n}</div>;
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 12 + 96 * 2 + 2, height: 6, background: C.red, opacity: 0.9}} />
      </div>
      <Stamp text="RELEGATED" x={70} y={640} inF={dn - 2} f={f} color={C.red} size={130} rot={-3} box />
      <Label text="ON GOAL DIFFERENCE" x={76} y={810} color="#fff" inF={gd - 6} f={f} size={56} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Boardroom: a white-tinted club figure slams the desk; papers fly; COMPENSATION CLAIM document slides out. */
const Fight: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fu = wf('fight', 'furious'), de = wf('fight', 'demanded'), cm = wf('fight', 'compensation');
  const slam = lerp(f, [fu - 6, fu + 2], [0, 1], inOut);
  const hit = f > fu + 2 && f < fu + 8 ? Math.sin(f * 3) * 8 : 0;
  return (
    <AbsoluteFill style={{background: '#060506', translate: `${hit}px 0px`}}>
      <Cam d={d} from={1.0} to={1.08}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="lamp" cx="50%" cy="20%" r="60%"><stop offset="0%" stopColor="#ffe9a8" stopOpacity={0.35} /><stop offset="100%" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient></defs>
          <rect width={W} height={H} fill="#060506" /><rect width={W} height={H} fill="url(#lamp)" />
          {[0, 1, 2].map((k) => <rect key={k} x={120 + k * 300} y={500} width={240} height={420} fill="#0d0c0e" stroke="#1d1b1f" strokeWidth={4} />)}
          <rect x={540 - 6} y={0} width={12} height={180} fill="#222" />
          <path d="M440 180 L640 180 L600 240 L480 240 Z" fill="#3a3020" />
          <rect x={60} y={1400} width={960} height={60} fill="#2a1d12" stroke={C.gold} strokeWidth={3} />
          <rect x={100} y={1460} width={40} height={460} fill="#1a120b" /><rect x={940} y={1460} width={40} height={460} fill="#1a120b" />
        </svg>
        <Athlete x={290} y={1400} s={1.15} dir={1} pose={fistPose(slam)} shirt={SHU} />
        {f > fu && [...Array(10)].map((_, i) => <div key={i} style={{position: 'absolute', left: 300 + random('px' + i) * 480 + (f - fu) * (random('pv' + i) - 0.5) * 18, top: 1380 - (f - fu) * (6 + random('py' + i) * 8) + Math.pow(f - fu, 2) * 0.35, width: 90, height: 120, background: C.paper, rotate: `${(f - fu) * (random('pr' + i) * 10 - 5)}deg`, opacity: lerp(f, [fu, fu + 30], [1, 0])}} />)}
      </Cam>
      <Label text="SHEFFIELD UNITED" x={70} y={190} color="#fff" inF={-4} f={f} size={60} />
      <Stamp text="FURIOUS" x={70} y={280} inF={fu - 2} f={f} color={C.red} size={170} rot={-3} box />
      <Bill x={450} y={560} w={570} rot={-4} f={f} inF={de - 8} title="COMPENSATION CLAIM" sub="SHEFFIELD UTD v WEST HAM" amount="DEMANDED" amtF={cm - 2} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/** 2008: three panel silhouettes behind a long table; verdict card; then the settlement figure (reported). */
const Settle: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const yr = wf('settle', '2008'), bk = wf('settle', 'backed'), st = wf('settle', 'settled'), tw = wf('settle', 'twenty'), rp = wf('settle', 'reportedly');
  return (
    <AbsoluteFill style={{background: '#070708'}}>
      <Cam d={d} from={1.08} to={1.0} y={[-20, 10]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff3c8" stopOpacity={0.25} /><stop offset="100%" stopColor="#fff3c8" stopOpacity={0} /></linearGradient></defs>
          <rect width={W} height={H} fill="#070708" />
          {[0, 1, 2, 3].map((k) => <path key={k} d={`M${150 + k * 250} 300 L${230 + k * 250} 300 L${330 + k * 250} 1500 L${50 + k * 250} 1500 Z`} fill="url(#win)" />)}
          <rect x={40} y={1460} width={1000} height={90} fill="#22180f" stroke={C.gold} strokeWidth={3} />
        </svg>
        {[260, 540, 820].map((x, k) => <Athlete key={k} ns x={x} y={1470} s={0.78} dir={k === 2 ? -1 : 1} pose={{...standPose(f + k * 9), sh: [k === 1 && f > bk - 2 ? lerp(f, [bk - 2, bk + 6], [20, 120]) : 20, -20], el: [60, 60]}} shirt="#888" />)}
      </Cam>
      <Label text="2008 · INDEPENDENT PANEL" x={70} y={190} color={C.gold} inF={yr - 4} f={f} size={56} />
      <Stamp text="IN THEIR FAVOUR" x={70} y={280} inF={bk - 2} f={f} color="#fff" size={118} rot={-2} box />
      {f > st - 10 && <Paper top={560} kicker="MARCH 2009 · OUT OF COURT" head="SETTLED" sub="WEST HAM PAY · AMOUNT NOT CONFIRMED" f={f} inF={st - 2} subF={rp} size={140} rot={-3} />}
      <Stamp text="≈ £20M" x={560} y={890} inF={tw - 2} f={f} color={C.gold} size={150} rot={-5} />
      <Label text="(REPORTED)" x={600} y={1040} color="#ddd" inF={tw + 2} f={f} size={48} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/** Reveal: Tevez walks out of claret light into red light; AUGUST 2007 · MANCHESTER UNITED; match-cut to the frame-0 board. */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = wf('reveal', 'later'), jo = wf('reveal', 'joined'), mu = wf('reveal', 'manchester'), cl = wf('reveal', 'club'), ag = wf('reveal', 'against');
  const mix = lerp(f, [jo - 6, mu + 6], [0, 1], inOut);
  const cutF = cl - 3;
  if (f >= cutF) {
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Cam d={d - cutF + 30} from={1.12} to={1.04} x={[-30, 0]}>
          <Stadium f={f} flash warm={1.1} />
          <Crowd f={f} mode="wave" y0={790} n={14} tint="#3a1020" sc={0.42} />
          <Athlete x={260} y={1540} s={1.2} dir={1} pose={celebPose(f)} shirt={WHU} />
          <Athlete x={840} y={1600} s={0.85} dir={-1} pose={slump(f)} shirt={MUN} />
          <Ball x={600} y={1470} r={56} />
        </Cam>
        <Board h="MAN UTD" aw="WEST HAM" a={0} b={1} clock="13 MAY 2007" f={f} y={170} fs={88} />
        <Stamp text="THE CLUB HE SCORED AGAINST" x={70} y={430} inF={ag - 4 - cutF + cutF} f={f} color={C.gold} size={84} rot={-3} box />
        <Vignette strength={0.45} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: '#050506'}}>
      <Cam d={cutF} from={1.0} to={1.12} origin="50% 60%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#050506" />
          <rect x={0} y={0} width={W} height={H} fill={WHU} opacity={0.22 * (1 - mix)} />
          <rect x={0} y={0} width={W} height={H} fill={MUN} opacity={0.28 * mix} />
          <path d="M330 1920 L470 900 L610 900 L750 1920 Z" fill="#0a0a0c" />
          <rect y={1660} width={W} height={260} fill="#0c0c0e" />
        </svg>
        <Athlete x={540} y={lerp(f, [0, cutF], [1500, 1700])} s={lerp(f, [0, cutF], [0.95, 1.25])} dir={1} pose={walk(f, 0.42)} shirt={f > mu ? MUN : WHU} label="CARLOS TEVEZ" labelO={1} />
      </Cam>
      <Stamp text="3 MONTHS LATER" x={70} y={190} inF={la - 4} f={f} color="#fff" size={110} rot={-2} />
      <Label text="AUGUST 2007" x={76} y={330} color={C.gold} inF={jo - 4} f={f} size={56} />
      <Stamp text="MANCHESTER UNITED" x={70} y={420} inF={mu - 2} f={f} color={MUN} size={118} rot={-3} box />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const TevezVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.5}} map={{hook: Hook, signing: Signing, owned: Owned, fine: Fine, run: Run, finalday: FinalDay, score: Score, down: Down, fight: Fight, settle: Settle, reveal: Reveal}} cuts={['score']} />
    <AbsoluteFill style={{top: 1540, height: 300, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.72) 65%, transparent)'}} />
    <Captions words={timing.words} top={1610} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['millions', 'tevez', 'mascherano', 'argentina', 'third', 'rules', 'record', 'fine', 'seven', 'trafford', 'scores', 'one', 'safe', 'wigan', 'difference', 'furious', 'compensation', 'twenty', 'manchester', 'against']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 100, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const tevezFrames = Math.ceil((timing.duration + 0.5) * FPS);
