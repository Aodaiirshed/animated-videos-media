import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/sff_scenes.json';

// SecretFootFiles — Jimmy Glass, Carlisle 2-1 Plymouth (8 May 1999): the on-loan keeper's last-second goal.
const timing = T as unknown as Timing;
const C = {bg: '#07080a', gold: '#f2c14e', paper: '#e9dfc8', red: '#d6342c', ink: '#151210', white: '#e8e8ee', chalk: '#e9efe6', slate: '#0f2a1b'};
const wf = (s: string, w: string, n = 0) => localF(timing, s, wordTime(timing, s, w, n));
const CAR = C.gold, PLY = '#dfe3ea', SCA = '#c8463c';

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

/* ---------- scenes ---------- */
// Fixed geography (GPT review): side view, Carlisle (gold) always attack to the RIGHT; Glass's own goal is on the LEFT. Plymouth = pale grey. Scarborough = red.

const Countdown: React.FC<{f: number; from: number; rate?: number; y?: number}> = ({f, from, rate = 1, y = 210}) => {
  const s = Math.max(0, from - Math.floor((f / FPS) * rate));
  return (
    <div style={{position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: 'Bebas', color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>
      <div style={{fontSize: 230, lineHeight: 0.9, color: s <= 7 ? C.red : '#fff'}}>0:{String(s).padStart(2, '0')}</div>
      <div style={{fontFamily: 'Oswald', fontSize: 36, letterSpacing: 10, color: C.gold}}>SECONDS LEFT · LAST DAY</div>
    </div>
  );
};

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gk = wf('hook', 'goalkeeper');
  const x = lerp(f, [0, d], [250, 820], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.18} to={1.04} x={[160, -200]}>
        <Stadium f={f} />
        <Goal x={40} f={f} />
        <Athlete x={x} y={1372} s={1.12} dir={1} pose={runPose(f / 2.2, 1.15)} shirt={CAR} label="THE GOALKEEPER" labelO={lerp(f, [gk - 2, gk + 5], [0, 1])} />
        <Athlete x={900 + Math.sin(f / 9) * 20} y={1350} s={0.8} dir={-1} pose={standPose(f)} shirt={PLY} />
        {/* speed streaks */}
        <svg width={W} height={H} style={{position: 'absolute'}}>{[...Array(7)].map((_, i) => <line key={i} x1={x - 140 - i * 30} y1={1000 + i * 45} x2={x - 380 - i * 40} y2={1000 + i * 45} stroke={C.gold} strokeWidth={4} opacity={0.35} />)}</svg>
      </Cam>
      <Countdown f={f} from={10} rate={1.6} />
      <Stamp text="← EMPTY GOAL" x={70} y={590} inF={gk + 6} f={f} size={70} color="#fff" />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Stakes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const may = wf('stakes', 'may'), last = wf('stakes', 'last'), car = wf('stakes', 'carlisle'), fall = wf('stakes', 'fall'), lg = wf('stakes', 'league');
  const drop = lerp(f, [fall, fall + 14], [0, 1], inOut);
  const rows = ['DIVISION THREE · THE RELEGATION FIGHT', 'CARLISLE UNITED', 'SCARBOROUGH'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #1c1608, #040404 70%)'}}>
      <Particles n={30} color={C.gold} seed="st" size={[2, 4]} speed={0.4} opacity={0.4} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 200, background: C.paper, padding: '18px 28px', rotate: '-2deg', boxShadow: '0 30px 60px rgba(0,0,0,0.6)', opacity: lerp(f, [may - 4, may + 3], [0, 1]), scale: String(lerp(f, [may - 4, may + 8], [1.4, 1]))}}>
        <div style={{fontFamily: 'Oswald', fontSize: 28, letterSpacing: 6, color: '#3a3226', borderBottom: '3px solid #3a3226', paddingBottom: 6}}>DIVISION THREE · FINAL DAY</div>
        <div style={{fontFamily: 'Bebas', fontSize: 120, lineHeight: 1, color: C.ink, marginTop: 8}}>8 MAY 1999</div>
      </div>
      <Cam d={d} from={1.0} to={1.06} y={[0, -20]}>
        <div style={{position: 'absolute', left: 110, right: 110, top: 620, fontFamily: 'Bebas', fontSize: 74, color: '#fff', opacity: lerp(f, [last - 4, last + 4], [0, 1])}}>
          {rows.map((r, i) => {
            const isC = i === 1;
            const on = isC && f >= car - 2;
            const fallY = isC ? drop * 640 : 0;
            return (
              <div key={i} style={{padding: '10px 26px', marginBottom: 12, background: on ? 'rgba(242,193,78,0.22)' : 'rgba(255,255,255,0.06)', border: on ? `4px solid ${C.gold}` : '2px solid #333', color: i === 0 ? '#999' : '#fff', fontSize: i === 0 ? 40 : 84, letterSpacing: i === 0 ? 4 : 2, translate: `0px ${fallY}px`, rotate: `${isC ? drop * 8 : 0}deg`, opacity: isC ? 1 - drop * 0.5 : 1}}>{r}</div>
            );
          })}
          {/* trapdoor */}
          <div style={{height: 14, background: C.red, marginTop: 30, boxShadow: `0 0 40px ${C.red}`, opacity: lerp(f, [car, car + 6], [0, 1])}} />
          <div style={{fontFamily: 'Oswald', fontSize: 34, letterSpacing: 6, color: C.red, marginTop: 10, opacity: lerp(f, [car, car + 6], [0, 1])}}>RELEGATION OUT OF THE LEAGUE</div>
        </div>
      </Cam>
      <Stamp text="WIN OR OUT" x={300} y={1240} inF={lg - 4} f={f} color={C.red} size={110} rot={-5} box />
      <Vignette />
    </AbsoluteFill>
  );
};

/** Tunnel, backlit keeper walking to the light. */
const Loan: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const jg = wf('loan', 'jimmy'), em = wf('loan', 'emergency');
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cam d={d} from={1.0} to={1.16} origin="50% 55%">
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><radialGradient id="exit" cx="50%" cy="50%"><stop offset="0%" stopColor="#fff8e0" /><stop offset="35%" stopColor="#ffd98a" stopOpacity={0.8} /><stop offset="100%" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
          {[...Array(9)].map((_, i) => {
            const k = 1 - i / 9; const w = 1080 * k + 120, h = 1500 * k + 200;
            return <rect key={i} x={540 - w / 2} y={880 - h / 2} width={w} height={h} fill="none" stroke="#1d1a14" strokeWidth={22 * k + 4} />;
          })}
          <rect x={400} y={640} width={280} height={420} fill="url(#exit)" />
          <ellipse cx={540} cy={860} rx={420} ry={520} fill="url(#exit)" opacity={0.35} />
          <path d="M0 1920 L400 1060 L680 1060 L1080 1920 Z" fill="#0c0b09" />
        </svg>
        <Athlete x={540} y={1500 - lerp(f, [0, d], [0, 160])} s={1.05 - lerp(f, [0, d], [0, 0.25])} dir={1} pose={runPose(f / 5, 0.45)} shirt={CAR} />
      </Cam>
      <Stamp text="JIMMY GLASS" x={90} y={230} inF={jg - 3} f={f} size={150} color="#fff" />
      <Stamp text="ON LOAN FROM SWINDON TOWN" x={96} y={390} inF={jg + 4} f={f} size={48} color={C.gold} />
      <div style={{position: 'absolute', left: 120, top: 1120, opacity: lerp(f, [em - 3, em + 3], [0, 1]), scale: String(lerp(f, [em - 3, em + 8], [1.8, 1])), rotate: '-7deg', border: `10px solid ${C.red}`, padding: '12px 30px 2px', fontFamily: 'Bebas', fontSize: 120, color: C.red, background: 'rgba(0,0,0,0.4)'}}>EMERGENCY LOAN</div>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Level: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tm = wf('level', 'time');
  const sec = 40 + Math.floor((f / FPS) * 4);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.0} to={1.1} x={[30, -30]}>
        <Stadium f={f} warm={0.8} />
        <Goal x={1010} flip f={f} />
        <Athlete x={360} y={1372} s={1.0} dir={1} pose={{...standPose(f), lean: 24, sh: [20, 20], el: [70, 70]}} shirt={CAR} />
        <Athlete x={640} y={1372} s={1.0} dir={1} pose={runPose(f / 3, 0.6)} shirt={CAR} />
        <Athlete x={820} y={1372} s={1.0} dir={-1} pose={standPose(f + 5)} shirt={PLY} />
      </Cam>
      <Board a={1} b={1} clock="STOPPAGE TIME" f={f} />
      <Stamp text="TIME ALMOST GONE" x={200} y={560} inF={tm - 3} f={f} color={C.red} size={96} rot={-4} />
      <Vignette />
    </AbsoluteFill>
  );
};

const fanPose = (f: number, i: number): Pose => ({...celebPose(f + i * 7), lean: 0});
const Scarb: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ov = wf('scarb', 'over'), fl = wf('scarb', 'flood'), sf = wf('scarb', 'safe');
  const run = lerp(f, [fl - 8, fl + 30], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: '#0a0505'}}>
      <Cam d={d} from={1.06} to={1.0} y={[-20, 10]}>
        <Stadium f={f} flash warm={0.9} />
        <AbsoluteFill style={{background: 'rgba(200,70,60,0.12)'}} />
        {[...Array(11)].map((_, i) => {
          const x0 = 60 + i * 95, y0 = 980 + (i % 3) * 25;
          const y = y0 + run * (300 + (i % 4) * 60);
          return <Athlete key={i} x={x0 + Math.sin(f / 8 + i) * 12 * run} y={y} s={0.42 + run * 0.18 + (i % 3) * 0.04} dir={i % 2 ? 1 : -1} pose={run > 0.2 ? fanPose(f, i) : standPose(f + i)} shirt={SCA} />;
        })}
      </Cam>
      <Board h="SCARBOROUGH" aw="PETERBOROUGH" a={1} b={1} clock="FULL TIME" f={f} fs={68} y={200} />
      <Stamp text="FANS ON THE PITCH" x={150} y={480} inF={fl - 2} f={f} size={84} color="#fff" />
      <Stamp text="SAFE?" x={600} y={600} inF={sf - 3} f={f} size={150} color={C.gold} rot={-8} box />
      <Vignette />
    </AbsoluteFill>
  );
};

const Corner: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cn = wf('corner', 'corner'), sp = wf('corner', 'sprints');
  const gx = lerp(f, [sp - 10, d], [-80, 700], (t) => t);
  const ct = lerp(f, [cn, d], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.12} to={1.0} x={[-80, 40]}>
        <Stadium f={f} flash={f > sp} />
        <Goal x={1010} flip f={f} />
        {/* corner flag */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <line x1={1050} y1={1372} x2={1050} y2={1180} stroke="#ddd" strokeWidth={6} />
          <path d={`M1050 1180 l${-60 + Math.sin(f / 3) * 8} 22 l${60 - Math.sin(f / 3) * 8} 22 Z`} fill={C.gold} />
        </svg>
        <Athlete x={720} y={1372} s={0.95} dir={-1} pose={standPose(f)} shirt={PLY} />
        <Athlete x={600} y={1360} s={0.9} dir={1} pose={standPose(f + 6)} shirt={CAR} />
        <Athlete x={gx} y={1380} s={1.15} dir={1} pose={runPose(f / 2.1, 1.2)} shirt={CAR} label="GLASS (GK)" labelO={lerp(f, [sp - 6, sp], [0, 1])} />
      </Cam>
      <Stamp text="CORNER" x={620} y={260} inF={cn - 3} f={f} size={120} color={C.gold} box />
      <Stamp text="THE KEEPER IS COMING UP" x={80} y={470} inF={sp} f={f} size={72} color="#fff" />
      <svg width={W} height={H} style={{position: 'absolute', opacity: ct > 0 ? 1 : 0}}><circle cx={1000 - ct * 120} cy={1180 - Math.sin(ct * Math.PI) * 220} r={16} fill="#fff" style={{filter: 'drop-shadow(0 0 10px #fff)'}} /></svg>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/** Close side view at the Plymouth goal (right): header, save, rebound to Glass. Slow-motion feel. */
const Rebound: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hd = wf('rebound', 'header'), sv = wf('rebound', 'saved'), rb = wf('rebound', 'rebound'), gk = wf('rebound', 'goalkeeper');
  // ball path: cross -> head (hd) -> keeper (sv) -> drop to Glass (gk)
  const bx = interpolate(f, [0, hd, sv, gk + 6], [1060, 640, 900, 480], clamp);
  const by = interpolate(f, [0, hd, sv, (sv + gk) / 2, gk + 6], [900, 1010, 1080, 1160, 1330], clamp);
  const dive = lerp(f, [hd, sv], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Cam d={d} from={1.25} to={1.1} x={[-60, 120]} origin="60% 65%">
        <Stadium f={f} warm={1.1} />
        <Goal x={1040} flip f={f} />
        <Athlete x={620} y={1372 - Math.sin(lerp(f, [hd - 10, hd + 8], [0, Math.PI], (t) => t)) * 120} s={1.0} dir={1} pose={{...standPose(f), lean: -10, sh: [-60, 60], el: [30, 30]}} shirt={CAR} />
        <g>
          <Athlete x={900 - dive * 30} y={1372 - dive * 150} s={1.0} dir={-1} pose={{lean: -60 * dive, hips: [10, -20], knees: [20, 10], sh: [160, 140], el: [0, 0]}} shirt={PLY} />
        </g>
        <Athlete x={lerp(f, [0, gk + 6], [260, 430], (t) => t)} y={1380} s={1.12} dir={1} pose={runPose(f / 3.2, 0.9)} shirt={CAR} label="GLASS" labelO={lerp(f, [gk - 4, gk + 2], [0, 1])} />
        <Ball x={bx} y={by} glow={f > rb ? 'rgba(242,193,78,0.9)' : undefined} />
      </Cam>
      <AbsoluteFill style={{background: 'rgba(242,193,78,0.06)', opacity: lerp(f, [rb, rb + 6], [0, 1])}} />
      <AbsoluteFill style={{opacity: lerp(f, [d - 16, d - 9], [1, 0])}}>
      <Stamp text="HEADER…" x={90} y={250} inF={hd - 3} f={f} size={110} color="#fff" />
      <Stamp text="SAVED!" x={560} y={250} inF={sv - 3} f={f} size={110} color={PLY} box />
      <Stamp text="REBOUND → THE KEEPER" x={90} y={460} inF={rb - 2} f={f} size={80} color={C.gold} />
      </AbsoluteFill>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hit = Math.round(wf('reveal', 'smashes')) + 4, two = wf('reveal', 'twoone'), up = wf('reveal', 'up'), sca = wf('reveal', 'scarborough');
  const shot = hit - 10;
  const kT = lerp(f, [shot - 6, shot + 8], [0, 1], (t) => t);
  const bt = lerp(f, [shot, hit], [0, 1], (t) => t);
  const bx = f < shot ? 560 : interpolate(bt, [0, 1], [560, 900]);
  const by = f < shot ? 1352 : interpolate(bt, [0, 0.5, 1], [1352, 1250, 1240]);
  const goal = f >= hit;
  const split = lerp(f, [sca - 6, sca + 8], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{clipPath: `inset(0 ${split * 50}% 0 0)`}}>
       <AbsoluteFill style={{translate: `${-split * 330}px 0px`}}>
        <Cam d={d} from={1.0} to={1.12} x={[40, -60]}>
          <Stadium f={f} flash={goal} warm={goal ? 1.4 : 1} />
          <Goal x={1010} flip f={f} ripple={goal ? lerp(f, [hit, hit + 24], [1, 0]) : 0} />
          <Athlete x={900} y={1372 - (goal ? 0 : 0)} s={0.95} dir={-1} pose={goal ? {lean: -50, hips: [10, -20], knees: [20, 10], sh: [150, 140], el: [0, 0]} : standPose(f)} shirt={PLY} />
          <Athlete x={500 + lerp(f, [hit, d], [0, 160])} y={1372} s={1.1} dir={1} pose={f < shot - 6 ? runPose(f / 2.5) : f < hit + 4 ? kickPose(kT) : celebPose(f)} shirt={CAR} label="GLASS" labelO={1} />
          <Ball x={bx} y={by} glow="rgba(242,193,78,0.9)" />
        </Cam>
       </AbsoluteFill>
      </AbsoluteFill>
      {split > 0 && (
        <AbsoluteFill style={{clipPath: `inset(0 0 0 ${100 - split * 50}%)`, filter: 'grayscale(0.85) brightness(0.7)'}}>
          <Stadium f={0} warm={0.5} />
          {[...Array(5)].map((_, i) => <Athlete key={i} x={630 + i * 95} y={1330 + (i % 2) * 40} s={0.7} dir={-1} pose={{...standPose(i), lean: 25, sh: [5, -5], el: [10, 10]}} shirt={SCA} />)}
        </AbsoluteFill>
      )}
      {split > 0 && <div style={{position: 'absolute', left: 560, right: 30, top: 720, textAlign: 'center', fontFamily: 'Bebas', fontSize: 96, color: '#ff6a5c', lineHeight: 1, textShadow: '0 4px 20px #000', opacity: split}}>SCARBOROUGH<br />GO DOWN</div>}
      {split > 0 && <div style={{position: 'absolute', left: 538, top: 0, bottom: 0, width: 4, background: C.gold, opacity: split}} />}
      {goal && <AbsoluteFill style={{background: '#fff', opacity: lerp(f, [hit, hit + 8], [0.8, 0])}} />}
      {f >= two - 4 ? <Board a={2} b={1} clock="FULL TIME" f={f} flipF={two - 4} y={200} /> : <Board a={1} b={1} clock="90+" f={f} y={200} />}
      <Stamp text="CARLISLE STAY UP" x={split > 0.5 ? 40 : 110} y={500} inF={up - 4} f={f} size={split > 0.5 ? 68 : 110} color={C.gold} rot={-4} box />
      <Vignette />
    </AbsoluteFill>
  );
};

/** Three games -> night street, taxi. */
const After: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const th = wf('after', 'three'), lt = wf('after', 'later'), tx = wf('after', 'taxi');
  const night = lerp(f, [lt - 6, lt + 8], [0, 1], inOut);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #3a2c0c, #0a0806 70%)'}}>
      <Particles n={40} color={C.gold} seed="af" size={[2, 5]} speed={0.5} opacity={0.6} />
      <AbsoluteFill style={{opacity: 1 - night}}>
        <div style={{position: 'absolute', top: 360, width: '100%', display: 'flex', justifyContent: 'center', gap: 34}}>
          {[0, 1, 2].map((i) => {
            const t = i === 0 ? 0 : th + (i - 1) * 5;
            return (
              <div key={i} style={{width: 260, height: 360, background: i === 2 ? 'rgba(242,193,78,0.2)' : '#111', border: `5px solid ${i === 2 ? C.gold : '#555'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas', color: '#fff', opacity: lerp(f, [t - 3, t + 3], [0, 1]), rotate: `${lerp(f, [t - 3, t + 6], [90, 0])}deg`}}>
                <div style={{fontSize: 150, lineHeight: 1, color: i === 2 ? C.gold : '#fff'}}>{i + 1}</div>
                <div style={{fontFamily: 'Oswald', fontSize: 30, letterSpacing: 4}}>{i === 2 ? 'THE GOAL' : 'GAME'}</div>
              </div>
            );
          })}
        </div>
        <Stamp text="3 GAMES FOR CARLISLE" x={130} y={820} inF={th + 6} f={f} size={96} color="#fff" />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: night}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#06080e" />
          {[...Array(8)].map((_, i) => {
            const x = ((i * 260 - f * 14) % 2080 + 2080) % 2080 - 500;
            return <g key={i}><rect x={x} y={500} width={14} height={720} fill="#1a1d26" /><circle cx={x + 7} cy={500} r={90} fill="#ffd98a" opacity={0.18} /><circle cx={x + 7} cy={500} r={14} fill="#fff1c9" /></g>;
          })}
          {[...Array(40)].map((_, i) => { const x = (i * 97) % 1080, y = ((i * 211 + f * 40) % 1920); return <line key={'r' + i} x1={x} y1={y} x2={x - 8} y2={y + 50} stroke="#8aa0c8" strokeWidth={2} opacity={0.35} />; })}
          <rect y={1250} width={W} height={670} fill="#0b0d12" />
          {[...Array(6)].map((_, i) => <rect key={'d' + i} x={((i * 300 - f * 26) % 1800 + 1800) % 1800 - 300} y={1420} width={150} height={12} fill="#cfcfcf" opacity={0.5} />)}
          {/* taxi */}
          <g transform={`translate(${lerp(f, [lt, d], [180, 260])},${1180 + Math.sin(f / 4) * 3})`}>
            <path d="M0 160 L20 90 Q40 60 120 50 L200 10 L420 10 L520 70 L640 90 Q680 100 680 160 Z" fill="#0d0d10" stroke="rgba(255,214,120,0.9)" strokeWidth={4} />
            <path d="M220 24 L410 24 L480 72 L170 72 Z" fill="#2a3346" opacity={0.8} />
            <rect x={270} y={-34} width={110} height={40} rx={8} fill={C.gold} opacity={lerp(f, [tx - 4, tx + 2], [0.3, 1])} style={{filter: 'drop-shadow(0 0 16px #f2c14e)'}} />
            <text x={325} y={-5} textAnchor="middle" fontFamily="Bebas" fontSize={34} fill="#111">TAXI</text>
            <circle cx={140} cy={165} r={44} fill="#111" stroke="#444" strokeWidth={6} /><circle cx={540} cy={165} r={44} fill="#111" stroke="#444" strokeWidth={6} />
            <ellipse cx={690} cy={130} rx={70} ry={20} fill="#fff6cf" opacity={0.6} style={{filter: 'blur(6px)'}} />
          </g>
        </svg>
        <Stamp text="AFTER FOOTBALL" x={110} y={300} inF={lt + 2} f={f} size={110} color={C.gold} />
      </AbsoluteFill>
      <Grain opacity={0.08} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

/** Quote over a gold-tinted slow-motion replay of the goal (GPT review: payoff over action, not a still card). */
const Replay: React.FC<{d: number; endCard?: boolean}> = ({d, endCard = false}) => {
  const f = useCurrentFrame();
  const slow = f / 2.4;
  const shot = 30, hit = 52;
  const kT = lerp(slow, [shot - 6, shot + 8], [0, 1], (t) => t);
  const bt = lerp(slow, [shot, hit], [0, 1], (t) => t);
  const bx = slow < shot ? 560 : interpolate(bt, [0, 1], [560, 900]);
  const by = slow < shot ? 1352 : interpolate(bt, [0, 0.5, 1], [1352, 1250, 1240]);
  const goal = slow >= hit;
  return (
    <AbsoluteFill style={{filter: 'sepia(0.55) saturate(1.3) brightness(0.62)'}}>
      <Cam d={d} from={1.15} to={1.3} x={[0, -120]} origin="60% 70%">
        <Stadium f={f} flash={goal} />
        <Goal x={1010} flip f={f} ripple={goal ? lerp(slow, [hit, hit + 24], [1, 0.2]) : 0} />
        <Athlete x={900} y={1372} s={0.95} dir={-1} pose={goal ? {lean: -50, hips: [10, -20], knees: [20, 10], sh: [150, 140], el: [0, 0]} : standPose(f)} shirt={PLY} />
        <Athlete x={500} y={1372} s={1.1} dir={1} pose={slow < shot - 6 ? runPose(slow / 2.5) : slow < hit + 4 ? kickPose(kT) : celebPose(slow)} shirt={CAR} />
        <Ball x={bx} y={by} glow="rgba(242,193,78,0.9)" />
      </Cam>
    </AbsoluteFill>
  );
};

const Quote: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const q = wf('quote', 'its'), fb = wf('quote', 'footballs');
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <Replay d={d} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: 'Oswald', fontSize: 34, letterSpacing: 10, color: '#ddd', opacity: lerp(f, [0, 8], [0, 1])}}>▶ REPLAY · 8 MAY 1999</div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 300, opacity: lerp(f, [q - 8, q + 4], [0, 1]), translate: `0px ${lerp(f, [q - 8, q + 10], [40, 0])}px`}}>
        <div style={{fontFamily: 'Bebas', fontSize: 200, lineHeight: 0.6, color: C.gold}}>“</div>
        <div style={{fontFamily: 'Oswald', fontWeight: 500, fontSize: 64, lineHeight: 1.15, color: '#fff', textShadow: '0 4px 20px #000'}}>
          It's a goal for everyone who loves the sport. <span style={{color: f >= fb - 2 ? C.gold : '#fff', fontWeight: 700}}>It's football's goal.</span>”
        </div>
        <div style={{fontFamily: 'Oswald', fontSize: 36, letterSpacing: 6, color: C.gold, marginTop: 24}}>— JIMMY GLASS · 2019</div>
      </div>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <AbsoluteFill style={{opacity: 0.9}}><Hook d={d} /></AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', fontFamily: 'Bebas', fontSize: 62, letterSpacing: 5, color: '#fff', textShadow: '0 4px 20px #000', opacity: lerp(f, [0, 10], [0, 1])}}>CARLISLE 2–1 PLYMOUTH · 8 MAY 1999</div>
    </AbsoluteFill>
  );
};

export const GlassVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + 0.8}} map={{hook: Hook, stakes: Stakes, loan: Loan, level: Level, scarb: Scarb, corner: Corner, rebound: Rebound, reveal: Reveal, after: After, quote: Quote, cta: Cta}} />
    <Captions words={timing.words} top={1560} active="#ffffff" inactive="#8a8a8a" maxWords={3} emph={['goalkeeper', 'win', 'emergency', 'safe', 'corner', 'rebound', 'smashes', 'twoone', 'up', 'taxi', 'footballs', 'send']} emphColor={C.gold}
      style={{fontFamily: 'Bebas', fontSize: 104, letterSpacing: 2, lineHeight: 1, textShadow: '0 5px 0 #000, 0 0 20px rgba(0,0,0,0.9)'}} />
    <Grain opacity={0.1} />
  </AbsoluteFill>
);
export const glassFrames = Math.ceil((timing.duration + 0.8) * FPS);
