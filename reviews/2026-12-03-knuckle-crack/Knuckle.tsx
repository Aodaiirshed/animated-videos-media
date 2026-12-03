import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/wonderknuckle_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', skin: '#f2b7a6', fluid: '#2fb8c9'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- shared HUD pieces (WonderSynapse kit pattern: Bg / Focus camera / Tag / Callout) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #17577a 0%, ${C.ink} 45%, ${C.bg} 85%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode; shake?: number; f?: number}> = ({fx, fy, s, cx = 540, cy = 780, children, shake = 0, f = 0}) => {
  const sx = shake * (random(`sx${f}`) - 0.5) * 30, sy = shake * (random(`sy${f}`) - 0.5) * 30;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1400, transformOrigin: '0 0', transform: `translate(${cx + sx}px, ${cy + sy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>;
};
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 780) + c.s * (y - c.fy)];
const Tag: React.FC<{x: number; y: number; color: string; text: string; o: number; size?: number; center?: boolean}> = ({x, y, color, text, o, size = 46, center = false}) => (
  <div style={{position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y - 34, display: 'flex', justifyContent: center ? 'center' : 'flex-start', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '6px 18px', border: `4px solid ${color}`, borderRadius: 14, background: 'rgba(6,18,31,0.85)', boxShadow: `0 0 22px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);
const Callout: React.FC<{p: number[]; lx: number; ly: number; text: string; color: string; o: number; size?: number; right?: boolean}> = ({p, lx, ly, text, color, o, size = 40, right = false}) => (
  <>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
      <circle cx={p[0]} cy={p[1]} r={9} fill={color} />
      <circle cx={p[0]} cy={p[1]} r={19} fill="none" stroke={color} strokeWidth={3} />
      <polyline points={`${p[0]},${p[1]} ${lx},${ly} ${lx + (right ? -60 : 60)},${ly}`} fill="none" stroke={color} strokeWidth={3} />
    </svg>
    <div style={{position: 'absolute', [right ? 'right' : 'left']: right ? W - lx + 70 : lx + 70, top: ly - size * 0.75, opacity: o, fontFamily: sora, fontWeight: 800, fontSize: size, letterSpacing: 2, color, textShadow: `0 0 18px ${color}, 0 2px 0 #000`, whiteSpace: 'nowrap'}}>{text}</div>
  </>
);
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 140, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, color: '#e8fbff', padding: '14px 10px', borderRadius: 18, background: 'rgba(6,18,31,0.85)', border: `2px solid ${C.cyan}`, opacity: o}}>
    Pain or swelling? Talk to a doctor.
  </div>
);
const Burst: React.FC<{f: number; at: number; p: number[]; color?: string; big?: boolean; dashed?: boolean}> = ({f, at, p, color = C.coral, big = false, dashed = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
    {[0, 4, 8].map((k) => {
      const q = interpolate(f, [at + k, at + k + 16], [0, 1], clamp);
      return q > 0 && q < 1 ? <circle key={k} cx={p[0]} cy={p[1]} r={20 + q * (big ? 300 : 160)} fill="none" stroke={k ? color : '#fff'} strokeWidth={10 * (1 - q)} strokeDasharray={dashed ? '18 16' : undefined} opacity={1 - q} /> : null;
    })}
  </svg>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 120, until = 1e9}) => {
  const q = interpolate(f, [at, at + 6], [0, 1], {...clamp}) * interpolate(f, [until - 6, until], [1, 0], clamp);
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 6, color, scale: String(1.5 - 0.5 * Math.min(1, interpolate(f, [at, at + 6], [0, 1], clamp))), opacity: at <= 0 ? Math.max(q, interpolate(f, [until - 6, until], [1, 0], clamp)) : q, rotate: '-4deg', textShadow: `0 0 34px ${color}, 0 8px 0 #000`}}>{text}</div>
  );
};

/* ---------- the finger seen from the side (exterior, x-ray bones inside). MCP knuckle at (420, 700). ---------- */
const Finger: React.FC<{bend: number; glow?: number}> = ({bend, glow = 0}) => {
  const a = bend * 55; // MCP flexion (finger tips downwards)
  const pip = bend * 25;
  const seg = (len: number, w: number, key: string) => (
    <g key={key}>
      <rect x={-10} y={-w / 2} width={len + 20} height={w} rx={w / 2} fill={C.skin} fillOpacity={0.9} stroke="#ffe3d8" strokeWidth={4} />
      <rect x={14} y={-15} width={len - 28} height={30} rx={15} fill={C.bone} fillOpacity={0.45} />
    </g>
  );
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs><filter id="fg"><feGaussianBlur stdDeviation="10" /></filter></defs>
      {/* back of the hand / palm block */}
      <path d="M-200 580 C100 560 330 590 430 620 C470 640 470 770 430 790 C330 830 100 850 -200 860 Z" fill={C.skin} fillOpacity={0.9} stroke="#ffe3d8" strokeWidth={4} />
      <rect x={-180} y={680} width={560} height={34} rx={17} fill={C.bone} fillOpacity={0.45} />
      <g transform={`translate(420 700) rotate(${a})`}>
        {seg(250, 120, 'p1')}
        <g transform={`translate(250 0) rotate(${pip})`}>
          {seg(170, 110, 'p2')}
          <g transform={`translate(170 0) rotate(${pip * 0.6})`}>{seg(130, 100, 'p3')}<rect x={95} y={-46} width={40} height={14} rx={6} fill="#fff" opacity={0.5} /></g>
        </g>
      </g>
      {/* the knuckle (MCP joint) */}
      <circle cx={425} cy={700} r={46} fill={C.cyan} opacity={0.18 + 0.5 * glow} filter="url(#fg)" />
      <circle cx={425} cy={700} r={30} fill="none" stroke={C.cyan} strokeWidth={5} opacity={0.7 + 0.3 * glow} />
    </svg>
  );
};

/* ---------- the MCP joint cutaway (world 1000x1400; joint centre ~ (500,700)) ----------
   Metacarpal head (convex, left) sits in the base of the proximal phalanx (concave, right), both capped with cartilage,
   wrapped in the joint capsule filled with synovial fluid. sep slides the phalanx right; low bows the capsule in
   (pressure drop); out pulls dissolved gas into the joint space; bub grows the cavity there. */
const HX = 448, HY = 700;
type JP = {f: number; sep?: number; capsule?: number; fluid?: number; low?: number; gas?: number; out?: number; bub?: number; mri?: boolean; skin?: number};
const Joint: React.FC<JP> = ({f, sep = 0, capsule = 1, fluid = 1, low = 0, gas = 0, out = 0, bub = 0, mri = false, skin = 1}) => {
  const sx = sep * 60;
  const bow = low * 34;
  const capTop = `M300 640 C380 ${548 + bow} ${560 + sx} ${548 + bow} ${640 + sx} 645`;
  const capBot = `M300 760 C380 ${852 - bow} ${560 + sx} ${852 - bow} ${640 + sx} 755`;
  const fluidPath = `M300 640 C380 ${548 + bow} ${560 + sx} ${548 + bow} ${640 + sx} 645 L${640 + sx} 755 C${560 + sx} ${852 - bow} 380 ${852 - bow} 300 760 Z`;
  const bx = HX + 92 + (16 + sx) / 2;
  const boneC = mri ? '#d8d8d8' : C.bone;
  const cart = mri ? '#9a9a9a' : C.mint;
  const fl = mri ? '#bfbfbf' : C.fluid;
  const dots = new Array(30).fill(0).map((_, k) => {
    const r = (s: string) => random(`gas-${k}-${s}`);
    const top = k % 2 === 0;
    const x0 = 360 + r('x') * (230 + sx);
    const y0 = top ? 600 + bow * 0.6 + r('y') * 26 : 774 - bow * 0.6 + r('y') * 26;
    const q = interpolate(out, [r('d') * 0.4, 0.6 + r('d') * 0.4], [0, 1], {...clamp, easing: inOut});
    const x = x0 + (bx - x0) * q + Math.sin(f / 9 + k) * 4 * (1 - q);
    const y = y0 + (HY + (r('t') - 0.5) * 40 - y0) * q + Math.cos(f / 11 + k) * 4 * (1 - q);
    return {x, y, o: gas * (1 - 0.8 * interpolate(q, [0.85, 1], [0, 1], clamp)), r: 5 + r('r') * 4};
  });
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="jg"><feGaussianBlur stdDeviation="7" /></filter>
        <radialGradient id="bubg" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor={mri ? '#000' : '#e8fdff'} stopOpacity={mri ? 1 : 0.85} />
          <stop offset="0.6" stopColor={mri ? '#050505' : C.cyan} stopOpacity={mri ? 1 : 0.35} />
          <stop offset="1" stopColor={mri ? '#111' : C.cyan} stopOpacity={mri ? 1 : 0.8} />
        </radialGradient>
      </defs>
      {/* finger skin (transparent cutaway) */}
      {skin > 0 && <path d={`M-200 520 C200 500 420 470 520 520 C620 560 ${700 + sx} 560 ${1200 + sx} 575 L${1200 + sx} 835 C${700 + sx} 850 620 850 520 880 C420 925 200 900 -200 880 Z`} fill={mri ? '#555' : C.skin} fillOpacity={0.13 * skin} stroke={mri ? '#888' : '#ffe3d8'} strokeOpacity={0.6 * skin} strokeWidth={4} />}
      {/* synovial fluid + capsule */}
      <path d={fluidPath} fill={fl} fillOpacity={(mri ? 0.35 : 0.42 - 0.18 * low) * fluid} />
      {fluid > 0 && !mri && <path d={fluidPath} fill={C.fluid} fillOpacity={0.18 * fluid * (1 - low)} filter="url(#jg)" />}
      {[capTop, capBot].map((d, i) => <path key={i} d={d} fill="none" stroke={mri ? '#cfcfcf' : C.cyan} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${capsule} 1`} />)}
      {/* metacarpal (left) */}
      <path d="M-200 645 L360 645 Q380 645 395 625 A92 92 0 1 1 395 775 Q380 755 360 755 L-200 755 Z" fill={boneC} fillOpacity={mri ? 0.75 : 0.88} stroke={mri ? '#fff' : '#ffffff'} strokeWidth={4} />
      <path d={`M${HX + 96 * Math.cos(-1.05)} ${HY + 96 * Math.sin(-1.05)} A96 96 0 0 1 ${HX + 96 * Math.cos(1.05)} ${HY + 96 * Math.sin(1.05)}`} fill="none" stroke={cart} strokeWidth={10} />
      {/* proximal phalanx (right), slides with sep */}
      <g transform={`translate(${sx} 0)`}>
        <path d="M520 614 Q560 590 620 642 L1200 648 L1200 752 L620 758 Q560 810 520 786 A112 112 0 0 0 520 614 Z" fill={boneC} fillOpacity={mri ? 0.75 : 0.88} stroke="#ffffff" strokeWidth={4} />
        <path d={`M${HX + 107 * Math.cos(0.88)} ${HY + 107 * Math.sin(0.88)} A107 107 0 0 0 ${HX + 107 * Math.cos(-0.88)} ${HY + 107 * Math.sin(-0.88)}`} fill="none" stroke={cart} strokeWidth={10} />
      </g>
      {/* dissolved gas */}
      {!mri && dots.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r={d.r} fill="#eafcff" opacity={d.o} />)}
      {/* the cavity (bubble) in the joint space */}
      {bub > 0.01 && (
        <g>
          {!mri && <ellipse cx={bx} cy={HY} rx={(10 + sx * 0.45) * bub + 4} ry={74 * bub} fill={C.cyan} opacity={0.5 * bub} filter="url(#jg)" />}
          <ellipse cx={bx} cy={HY} rx={(8 + sx * 0.42) * bub} ry={68 * bub} fill="url(#bubg)" stroke={mri ? '#222' : '#ffffff'} strokeWidth={mri ? 0 : 3} />
        </g>
      )}
    </svg>
  );
};

const snap = (f: number, at: number, dur = 8) => interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: inOut});
const pulse = (f: number, at: number, up = 6, down = 10) => interpolate(f, [at - up, at, at + down], [0, 1, 0], clamp);

/* ---------- 1. HOOK (odd date = symptom): frame 0 the finger is already bending → CRACK; 2nd try → silence ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const twice = wf('hook', 'twice');
  const bend = Math.max(lerp(f, [0, 3, 14], [0.7, 0.9, 0.35]), lerp(f, [twice - 8, twice + 2, d], [0.35, 0.85, 0.8]));
  const cam: Cam = {fx: lerp(f, [0, d], [520, 540]), fy: lerp(f, [0, d], [760, 740]), s: lerp(f, [0, d], [1.25, 1.4], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam} shake={lerp(f, [0, 8], [1, 0])} f={f}><Finger bend={bend} glow={Math.max(lerp(f, [0, 12], [1, 0]), 0.4 * lerp(f, [twice, twice + 6], [0, 1]))} /></Focus>
      <Burst f={f} at={0} p={toS(cam, 425, 700)} color={C.coral} big />
      <Stamp f={f} at={0} until={twice - 4} text="CRACK!" color={C.coral} y={240} />
      <Burst f={f} at={twice + 2} p={toS(cam, 425, 700)} color={C.cyan} dashed />
      <Tag x={0} y={470} center color={C.cyan} text="2ND TRY: NOTHING" o={lerp(f, [twice, twice + 6], [0, 1])} size={50} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 2. ZOOM: finger → dive into the knuckle → joint, capsule, fluid ---------- */
const Zoom: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const inside = wf('zoom', 'inside'), joint = wf('zoom', 'joint'), sealed = wf('zoom', 'sealed'), fluid = wf('zoom', 'fluid');
  const dive = lerp(f, [0, inside + 16], [0, 1], inOut);
  const xo = lerp(f, [inside + 4, inside + 16], [0, 1]);
  const cam: Cam = {fx: lerp(f, [inside, sealed, d], [520, 500, 480], inOut), fy: 700, s: lerp(f, [inside, sealed, d], [0.85, 1.0, 1.1], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <AbsoluteFill style={{opacity: 1 - xo}}>
        <Focus fx={425} fy={700} s={1.4 + dive * 7} cy={780}><Finger bend={0.1} glow={0.8} /></Focus>
      </AbsoluteFill>
      <Tag x={70} y={330} color={C.cyan} text="KNUCKLE" o={lerp(f, [0, 3, inside + 2, inside + 8], [1, 1, 1, 0])} size={50} />
      <AbsoluteFill style={{opacity: xo}}>
        <Focus {...cam}><Joint f={f} capsule={lerp(f, [sealed - 4, sealed + 10], [0, 1])} fluid={lerp(f, [fluid - 6, fluid + 6], [0, 1])} /></Focus>
        <Callout p={toS(cam, 430, 700)} lx={110} ly={340} text="KNUCKLE JOINT" color={C.bone} o={lerp(f, [joint - 2, joint + 6], [0, 1])} size={46} />
        <Callout p={toS(cam, 470, 568)} lx={980} ly={440} right text="CAPSULE" color={C.cyan} o={lerp(f, [sealed, sealed + 8], [0, 1])} size={46} />
        <Callout p={toS(cam, 520, 820)} lx={980} ly={1250} right text="SYNOVIAL FLUID" color={C.fluid} o={lerp(f, [fluid - 2, fluid + 6], [0, 1])} size={44} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 3. PULL: bones pulled apart → pressure in the fluid drops (capsule sucked in) ---------- */
const Arrow: React.FC<{x: number; y: number; dir: 1 | -1; o: number; color: string}> = ({x, y, dir, o, color}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
    <line x1={x} y1={y} x2={x + dir * 150} y2={y} stroke={color} strokeWidth={16} strokeLinecap="round" />
    <polyline points={`${x + dir * 115},${y - 34} ${x + dir * 160},${y} ${x + dir * 115},${y + 34}`} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Pull: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pull = wf('pull', 'pull'), apart = wf('pull', 'apart'), pres = wf('pull', 'pressure'), drops = wf('pull', 'drops');
  const sep = lerp(f, [pull, apart + 8], [0, 0.55], inOut);
  const low = lerp(f, [drops - 6, drops + 6], [0, 1]);
  const cam: Cam = {fx: lerp(f, [0, pres, d], [480, 520, 540], inOut), fy: 700, s: lerp(f, [0, pres, d], [1.1, 1.3, 1.45], inOut)};
  const ao = lerp(f, [pull - 2, pull + 4, drops, drops + 8], [0, 1, 1, 0.3]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Joint f={f} sep={sep} low={low} gas={lerp(f, [pres, drops], [0, 0.6])} /></Focus>
      <Arrow x={400 - 20 * sep} y={530} dir={-1} o={ao} color={C.amber} />
      <Arrow x={680 + 20 * sep} y={530} dir={1} o={ao} color={C.amber} />
      <Tag x={70} y={300} color={C.amber} text="PULLED APART" o={lerp(f, [pull, pull + 6], [0, 1])} size={50} />
      <Tag x={70} y={1220} color={C.coral} text="PRESSURE ↓" o={lerp(f, [drops - 2, drops + 5], [0, 1])} size={60} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 4. CRACK: dissolved gas comes out → bubble forms → CRACK (signature moment) ---------- */
const Crack: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gas = wf('crack', 'gas'), out = wf('crack', 'out'), bub = wf('crack', 'bubble'), cr = wf('crack', 'crack');
  const sep = lerp(f, [bub, cr], [0.55, 0.8]);
  const b = Math.max(lerp(f, [bub, cr - 2], [0, 0.45]), snap(f, cr - 2, 5));
  const cam: Cam = {fx: lerp(f, [0, gas, cr, d], [540, 560, 570, 570], inOut), fy: 700, s: lerp(f, [0, gas, cr - 2, cr + 4, d], [1.45, 1.8, 2.1, 1.7, 1.6], inOut)};
  const flash = pulse(f, cr, 1, 10);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam} shake={pulse(f, cr, 1, 10)} f={f}><Joint f={f} sep={sep} low={1} gas={lerp(f, [0, gas], [0.6, 1])} out={lerp(f, [out - 4, bub + 6], [0, 1], inOut)} bub={b} /></Focus>
      <Tag x={70} y={300} color={C.bone} text="DISSOLVED GAS" o={lerp(f, [gas - 2, gas + 5, bub, bub + 6], [0, 1, 1, 0])} size={48} />
      <Callout p={toS(cam, 548 + 24, 640)} lx={980} ly={1250} right text="GAS BUBBLE" color={C.cyan} o={lerp(f, [bub, bub + 6], [0, 1])} size={46} />
      <AbsoluteFill style={{background: '#ffffff', opacity: 0.55 * flash}} />
      <Burst f={f} at={cr} p={toS(cam, 572, 700)} color={C.coral} big />
      <Stamp f={f} at={cr} text="CRACK!" color={C.coral} y={240} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 5. ANSWER: ~20 minutes for the gas to settle back → 2nd pull does nothing ---------- */
const Clock: React.FC<{f: number; p: number; o: number; x: number; y: number}> = ({p, o, x, y}) => (
  <svg width={190} height={190} viewBox="-95 -95 190 190" style={{position: 'absolute', left: x, top: y, opacity: o}}>
    <circle r={80} fill="rgba(6,18,31,0.85)" stroke={C.amber} strokeWidth={8} />
    <path d={`M0 0 L0 -70 A70 70 0 ${p > 0.5 ? 1 : 0} 1 ${70 * Math.sin(p * 2 * Math.PI)} ${-70 * Math.cos(p * 2 * Math.PI)} Z`} fill={C.amber} opacity={0.35} />
    {new Array(12).fill(0).map((_, i) => <line key={i} x1={0} y1={-66} x2={0} y2={-56} stroke={C.amber} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-62} stroke="#fff" strokeWidth={7} strokeLinecap="round" transform={`rotate(${p * 360})`} />
    <circle r={8} fill="#fff" />
  </svg>
);
const Answer: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sci = wf('answer', 'scientists'), tw = wf('answer', 'twenty'), settle = wf('answer', 'settle'), same = wf('answer', 'same'), again = wf('answer', 'again');
  const back = lerp(f, [settle - 4, same + 4], [0, 1], inOut);
  const sep = lerp(f, [0, 20, same - 6, same + 4, again + 8], [0.8, 0.25, 0.1, 0.45, 0.45], inOut);
  const cam: Cam = {fx: lerp(f, [0, d], [560, 530], inOut), fy: 700, s: lerp(f, [0, tw, d], [1.6, 1.35, 1.3], inOut)};
  const clockP = lerp(f, [tw, again + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus {...cam}><Joint f={f} sep={sep} low={lerp(f, [0, 20], [1, 0.2])} gas={back} out={1 - back} bub={lerp(f, [settle - 4, same], [1, 0.0], inOut) * (f < settle ? 1 : 1)} /></Focus>
      <Tag x={70} y={300} color={C.mint} text="SCIENTISTS THINK" o={lerp(f, [sci - 2, sci + 5], [0, 1])} size={46} />
      <Clock f={f} p={clockP} o={lerp(f, [tw - 3, tw + 4], [0, 1])} x={800} y={370} />
      <Tag x={70} y={420} color={C.amber} text="~20 MIN TO SETTLE" o={lerp(f, [tw - 2, tw + 5], [0, 1])} size={46} />
      <Burst f={f} at={again} p={toS(cam, 572, 700)} color={C.cyan} dashed />
      <Tag x={0} y={1220} center color={C.cyan} text="PULL AGAIN: NO CRACK" o={lerp(f, [again - 4, again + 4], [0, 1])} size={48} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 6. MRI: 2015 cine MRI — the sound spike lines up with the cavity appearing ---------- */
const Mri: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const acc = wf('mri', 'mri'), cr = wf('mri', 'crack'), app = wf('mri', 'appears');
  const bub = snap(f, cr + 4, 6);
  const sep = lerp(f, [acc, cr + 4], [0.1, 0.7], inOut);
  const cam: Cam = {fx: 540, fy: 700, s: lerp(f, [0, d], [1.25, 1.45], inOut), cy: 760};
  const scan = (f * 22) % 900;
  // illustrative sound trace: flat, then one spike at the moment the cavity appears
  const tAt = cr + 4;
  const pts = new Array(80).fill(0).map((_, i) => {
    const ti = (i / 79) * d;
    if (ti > f) return null;
    const v = Math.abs(ti - tAt) < d / 79 * 1.2 ? (ti < tAt ? -90 : 80) : (random(`w${i}`) - 0.5) * 8;
    return `${110 + i * 11},${1300 + v}`;
  }).filter(Boolean).join(' ');
  return (
    <AbsoluteFill style={{background: '#050505'}}>
      <AbsoluteFill style={{filter: 'grayscale(1) contrast(1.15)'}}>
        <Focus {...cam}><Joint f={f} sep={sep} bub={bub} mri skin={0.8} /></Focus>
      </AbsoluteFill>
      {/* scanner bore + scan line */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={540} cy={760} r={470} fill="none" stroke={C.cyan} strokeWidth={6} opacity={0.6} />
        <circle cx={540} cy={760} r={492} fill="none" stroke={C.cyan} strokeWidth={2} opacity={0.4} strokeDasharray="10 14" />
        <rect x={70} y={300 + scan} width={940} height={4} fill={C.cyan} opacity={0.35} />
        <polyline points={pts} fill="none" stroke={C.mint} strokeWidth={5} />
      </svg>
      <div style={{position: 'absolute', left: 110, top: 1180, fontFamily: sora, fontWeight: 800, fontSize: 36, color: C.mint, letterSpacing: 3}}>SOUND</div>
      <Tag x={70} y={210} color={C.cyan} text="2015 · REAL-TIME MRI" o={lerp(f, [0, 6], [0, 1])} size={46} />
      <Tag x={70} y={310} color={C.bone} text="1 PERSON · 10 KNUCKLES" o={lerp(f, [acc, acc + 6], [0, 1])} size={38} />
      <Tag x={0} y={1110} center color={C.coral} text="CRACK = BUBBLE APPEARS" o={lerp(f, [app - 4, app + 4], [0, 1])} size={46} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* ---------- 7. DEBATE: forming vs collapsing — still argued ---------- */
const Debate: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sound = wf('debate', 'sound'), deb = wf('debate', 'debated');
  const cam: Cam = {fx: 560, fy: 700, s: lerp(f, [0, d], [1.7, 1.9], inOut)};
  const b = 0.8 + 0.2 * Math.sin(f / 4);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Joint f={f} sep={0.7} bub={b} gas={0.3} /></Focus>
      <Tag x={60} y={330} color={C.mint} text="BUBBLE FORMING?" o={lerp(f, [2, 8], [0, 1])} size={44} />
      <Tag x={60} y={440} color={C.coral} text="BUBBLE COLLAPSING?" o={lerp(f, [sound - 6, sound], [0, 1])} size={44} />
      <Stamp f={f} at={deb} text="STILL DEBATED" color={C.amber} y={1170} size={76} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 8. QUESTION: back out to the hand ---------- */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bad = wf('question', 'bad');
  const cam: Cam = {fx: lerp(f, [0, d], [480, 520]), fy: 740, s: lerp(f, [0, d], [2.2, 1.15], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Finger bend={0.5 + 0.3 * Math.sin(f / 6)} glow={0.5} /></Focus>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 104, color: C.bone, textShadow: `0 0 30px ${C.coral}, 0 6px 0 #000`, opacity: lerp(f, [bad - 4, bad + 2], [0, 1]), scale: String(lerp(f, [bad - 4, bad + 4], [0.8, 1]))}}>BAD FOR YOU?</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 9. PAYOFF: crackers vs non-crackers → no arthritis link found (no numbers drawn) ---------- */
const Fist: React.FC<{x: number; y: number; c: string; o: number}> = ({x, y, c, o}) => (
  <svg width={130} height={130} viewBox="0 0 130 130" style={{position: 'absolute', left: x, top: y, opacity: o}}>
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={28 + i * 25} cy={36} r={15} fill="none" stroke={c} strokeWidth={6} />)}
    <rect x={12} y={36} width={106} height={70} rx={22} fill="rgba(6,18,31,0.6)" stroke={c} strokeWidth={6} />
    <path d="M12 70 C-4 60 -2 40 18 44" fill="none" stroke={c} strokeWidth={6} />
  </svg>
);
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = wf('payoff', 'studies'), linked = wf('payoff', 'linked'), arth = wf('payoff', 'arthritis');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Doctor o={lerp(f, [0, 8], [0, 1])} />
      <div style={{position: 'absolute', left: 80, top: 330, fontFamily: sora, fontWeight: 800, fontSize: 44, color: C.coral, opacity: lerp(f, [st - 2, st + 6], [0, 1])}}>CRACKERS</div>
      <div style={{position: 'absolute', left: 80, top: 620, fontFamily: sora, fontWeight: 800, fontSize: 44, color: C.cyan, opacity: lerp(f, [st + 4, st + 12], [0, 1])}}>NON-CRACKERS</div>
      {[0, 1, 2, 3, 4, 5].map((i) => <Fist key={'a' + i} x={70 + i * 158} y={410} c={C.coral} o={lerp(f, [st + i * 2, st + i * 2 + 6], [0, 1])} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <Fist key={'b' + i} x={70 + i * 158} y={700} c={C.cyan} o={lerp(f, [st + 6 + i * 2, st + 12 + i * 2], [0, 1])} />)}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [linked - 4, linked + 4], [0, 1])}}>
        <line x1={860} y1={560} x2={860} y2={690} stroke={C.amber} strokeWidth={6} strokeDasharray="14 12" />
        <circle cx={860} cy={625} r={34} fill={C.bg} stroke={C.amber} strokeWidth={6} />
        <line x1={840} y1={605} x2={880} y2={645} stroke={C.amber} strokeWidth={7} /><line x1={880} y1={605} x2={840} y2={645} stroke={C.amber} strokeWidth={7} />
      </svg>
      <Tag x={0} y={950} center color={C.mint} text="ARTHRITIS LINK: NOT FOUND" o={lerp(f, [arth - 3, arth + 5], [0, 1])} size={50} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.bone, opacity: lerp(f, [arth + 4, arth + 12], [0, 0.9])}}>(studies so far)</div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 10. END: loop to frame 0 — clock runs out, the finger bends, CRACK ---------- */
const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const second = wf('end', 'second'), give = wf('end', 'give'), mins = wf('end', 'minutes');
  const crackAt = mins + 14;
  const bend = lerp(f, [0, mins, crackAt - 2, crackAt + 3], [0.2, 0.35, 0.6, 0.85], inOut);
  const cam: Cam = {fx: lerp(f, [0, d], [500, 520]), fy: lerp(f, [0, d], [760, 760]), s: lerp(f, [0, d], [1.05, 1.25], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam} shake={pulse(f, crackAt, 1, 8)} f={f}><Finger bend={bend} glow={Math.max(0.3, pulse(f, crackAt, 2, 12))} /></Focus>
      <Clock f={f} p={lerp(f, [second, crackAt - 2], [0.2, 1], inOut)} o={lerp(f, [second - 4, second + 4, crackAt, crackAt + 6], [0, 1, 1, 0])} x={445} y={330} />
      <Tag x={0} y={590} center color={C.amber} text="2ND CRACK: LOADING" o={lerp(f, [give - 4, give + 4, crackAt, crackAt + 4], [0, 1, 1, 0])} size={46} />
      <Burst f={f} at={crackAt} p={toS(cam, 425, 700)} color={C.coral} big />
      <Stamp f={f} at={crackAt} text="CRACK!" color={C.coral} y={330} />
      <Doctor o={1} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [mins, mins + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const TAIL = 1.0;
export const KnuckleVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={6} map={{hook: Hook, zoom: Zoom, pull: Pull, crack: Crack, answer: Answer, mri: Mri, debate: Debate, question: Question, payoff: Payoff, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['knuckle', 'crack', 'twice', 'joint', 'fluid', 'pressure', 'drops', 'gas', 'bubble', 'twenty', 'minutes', 'mri', 'debated', 'bad', 'arthritis']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const knuckleFrames = Math.ceil((timing.duration + TAIL) * FPS);
