import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderSpin_scenes.json';

/* WonderSynapse 17 Dec 2026 — "Why you're dizzy after spinning" (semicircular canals, post-rotation).
   New story scenes; HUD helpers (Bg / Focus / Tag / Callout / Stamp / Doctor) follow the Phos/BrainFreeze kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', fluid: '#5fd7ff', gel: '#b9f3ff', hair: '#ffb3c1'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
const D2R = Math.PI / 180;

/* ---------- HUD pieces ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #17577a 0%, ${C.ink} 45%, ${C.bg} 85%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 860, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 860) + c.s * (y - c.fy)];
const Tag: React.FC<{x: number; y: number; color: string; text: string; o: number; size?: number; center?: boolean}> = ({x, y, color, text, o, size = 48, center = false}) => (
  <div style={{position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y - 34, display: 'flex', justifyContent: center ? 'center' : 'flex-start', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '6px 18px', border: `4px solid ${color}`, borderRadius: 14, background: 'rgba(6,18,31,0.85)', boxShadow: `0 0 22px ${color}`, whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);
const Callout: React.FC<{p: number[]; lx: number; ly: number; text: string; color: string; o: number; size?: number; right?: boolean}> = ({p, lx, ly, text, color, o, size = 44, right = false}) => (
  <>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
      <circle cx={p[0]} cy={p[1]} r={9} fill={color} />
      <circle cx={p[0]} cy={p[1]} r={19} fill="none" stroke={color} strokeWidth={3} />
      <polyline points={`${p[0]},${p[1]} ${lx},${ly} ${lx + (right ? -60 : 60)},${ly}`} fill="none" stroke={color} strokeWidth={3} />
    </svg>
    <div style={{position: 'absolute', [right ? 'right' : 'left']: right ? W - lx + 70 : lx + 70, top: ly - size * 0.75, opacity: o, fontFamily: sora, fontWeight: 800, fontSize: size, letterSpacing: 2, color, textShadow: `0 0 12px ${color}`, whiteSpace: 'nowrap', background: 'rgba(6,18,31,0.82)', padding: '2px 14px', borderRadius: 10}}>{text}</div>
  </>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 104, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 6], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 5, color, scale: String(1.4 - 0.4 * interpolate(f, [at, at + 6], [0, 1], clamp)), opacity: q, rotate: '-3deg', textShadow: `0 0 34px ${color}, 0 8px 0 #000`}}>{text}</div>
  );
};
/* doctor card: text enlarged to 50 px after the 16 Dec GPT review */
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 110, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 50, lineHeight: 1.2, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.92)', border: `4px solid ${C.coral}`, opacity: o}}>
    Dizzy without spinning, or it keeps coming back?<br /><span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- ROOM: the walls of a room on a cylinder around the viewer; phi = how far it has turned ---------- */
const ITEMS: {a: number; w: number; k: 'win' | 'door' | 'frame' | 'lamp'}[] = [
  {a: 0, w: 26, k: 'win'}, {a: 52, w: 18, k: 'door'}, {a: 95, w: 14, k: 'frame'}, {a: 140, w: 26, k: 'win'}, {a: 190, w: 12, k: 'lamp'},
  {a: 228, w: 16, k: 'frame'}, {a: 270, w: 18, k: 'door'}, {a: 318, w: 14, k: 'frame'},
];
const px = (a: number) => 540 + 640 * Math.tan(a * D2R);
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const RoomLayer: React.FC<{phi: number; o: number}> = ({phi, o}) => {
  const vis = (a: number) => Math.abs(wrap(a)) < 62;
  return (
    <g opacity={o}>
      {/* panel seams every 20° */}
      {new Array(18).fill(0).map((_, i) => {
        const a = wrap(i * 20 + phi);
        if (!vis(a)) return null;
        const x = px(a);
        return <line key={i} x1={x} y1={300} x2={x} y2={1160} stroke="#2e6e8e" strokeWidth={4} />;
      })}
      {ITEMS.map((it, i) => {
        const a1 = wrap(it.a - it.w / 2 + phi), a2 = a1 + it.w;
        if (!(vis(a1) && vis(a2))) return null;
        const x1 = px(a1), x2 = px(a2), cx = (x1 + x2) / 2;
        if (it.k === 'win') return (
          <g key={i}>
            <rect x={x1} y={420} width={x2 - x1} height={380} fill="rgba(255,210,122,0.28)" stroke={C.amber} strokeWidth={8} />
            <line x1={cx} y1={420} x2={cx} y2={800} stroke={C.amber} strokeWidth={6} />
            <line x1={x1} y1={610} x2={x2} y2={610} stroke={C.amber} strokeWidth={6} />
          </g>
        );
        if (it.k === 'door') return <g key={i}><rect x={x1} y={520} width={x2 - x1} height={640} fill="rgba(255,107,107,0.18)" stroke={C.coral} strokeWidth={8} /><circle cx={x2 - (x2 - x1) * 0.15} cy={860} r={10} fill={C.coral} /></g>;
        if (it.k === 'frame') return <rect key={i} x={x1} y={500} width={x2 - x1} height={(x2 - x1) * 0.8} fill="rgba(92,242,181,0.16)" stroke={C.mint} strokeWidth={7} />;
        return <g key={i}><line x1={cx} y1={300} x2={cx} y2={470} stroke={C.bone} strokeWidth={5} /><circle cx={cx} cy={500} r={34} fill={C.amber} opacity={0.8} /></g>;
      })}
    </g>
  );
};
const Room: React.FC<{phi: number; vel: number; f: number}> = ({phi, vel, f}) => {
  const ghosts = Math.min(5, Math.round(Math.abs(vel) * 1.2));
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f3448" /><stop offset="1" stopColor="#061420" /></linearGradient></defs>
      <rect x={0} y={1160} width={W} height={760} fill="url(#floor)" />
      <rect x={0} y={0} width={W} height={300} fill="#081a28" />
      <line x1={0} y1={300} x2={W} y2={300} stroke="#2e6e8e" strokeWidth={5} />
      <line x1={0} y1={1160} x2={W} y2={1160} stroke={C.cyan} strokeWidth={5} opacity={0.6} />
      {/* floorboards radiating from the wall line */}
      {new Array(36).fill(0).map((_, i) => {
        const a = wrap(i * 10 + phi);
        if (Math.abs(a) > 62) return null;
        const x = px(a);
        return <line key={i} x1={x} y1={1160} x2={540 + (x - 540) * 2.6} y2={1920} stroke="#2e6e8e" strokeWidth={3} opacity={0.6} />;
      })}
      {new Array(ghosts + 1).fill(0).map((_, k) => <RoomLayer key={k} phi={phi - k * vel * 0.9} o={k === 0 ? 1 : 0.42 * Math.pow(0.62, k)} />)}
    </svg>
  );
};

/* ---------- PERSON (front view, translucent) with both inner ears marked ---------- */
const Person: React.FC<{f: number; wob: number; ears: number; swirl?: number}> = ({f, wob, ears, swirl = 0}) => {
  const tilt = wob * (Math.sin(f / 7) * 4 + Math.sin(f / 4.3) * 2);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs><filter id="pb8"><feGaussianBlur stdDeviation="8" /></filter></defs>
      <g transform={`rotate(${tilt} 540 1760)`}>
        <ellipse cx={540} cy={1765} rx={190} ry={26} fill="#000" opacity={0.45} />
        {/* legs + feet */}
        <path d="M470 1180 L440 1730 L380 1760 L470 1765 L515 1200 Z M610 1180 L640 1730 L700 1760 L610 1765 L565 1200 Z" fill="rgba(56,225,255,0.16)" stroke={C.cyan} strokeWidth={6} />
        {/* torso */}
        <path d="M430 760 Q540 720 650 760 L680 1000 L630 1200 L450 1200 L400 1000 Z" fill="rgba(56,225,255,0.14)" stroke={C.cyan} strokeWidth={6} />
        {/* arms out for balance */}
        <path d={`M430 780 Q330 ${900 + Math.sin(f / 6) * 20 * wob} 250 ${980 + Math.sin(f / 5) * 30 * wob}`} fill="none" stroke={C.cyan} strokeWidth={34} strokeLinecap="round" opacity={0.5} />
        <path d={`M650 780 Q750 ${900 - Math.sin(f / 6) * 20 * wob} 830 ${980 - Math.sin(f / 5) * 30 * wob}`} fill="none" stroke={C.cyan} strokeWidth={34} strokeLinecap="round" opacity={0.5} />
        {/* neck + head */}
        <rect x={505} y={660} width={70} height={90} rx={20} fill="rgba(56,225,255,0.14)" stroke={C.cyan} strokeWidth={5} />
        <ellipse cx={540} cy={560} rx={105} ry={125} fill="rgba(56,225,255,0.16)" stroke={C.cyan} strokeWidth={6} />
        <ellipse cx={432} cy={575} rx={16} ry={34} fill="none" stroke={C.cyan} strokeWidth={5} />
        <ellipse cx={648} cy={575} rx={16} ry={34} fill="none" stroke={C.cyan} strokeWidth={5} />
        {/* eyes */}
        <ellipse cx={500} cy={545} rx={20} ry={13} fill={C.bone} /><ellipse cx={580} cy={545} rx={20} ry={13} fill={C.bone} />
        <circle cx={500 + Math.sin(f / 2.5) * 6 * wob} cy={545} r={7} fill={C.bg} /><circle cx={580 + Math.sin(f / 2.5) * 6 * wob} cy={545} r={7} fill={C.bg} />
        {/* inner ears (deep inside, just inward of each ear) */}
        {[466, 614].map((x, i) => (
          <g key={i} opacity={ears}>
            <circle cx={x} cy={578} r={34} fill={C.mint} opacity={0.55} filter="url(#pb8)" />
            <circle cx={x} cy={578} r={15} fill="none" stroke={C.mint} strokeWidth={5} />
            {swirl > 0 && <path d={`M${x + 24 * Math.cos(f / 3 + i)} ${578 + 24 * Math.sin(f / 3 + i)} A24 24 0 0 1 ${x + 24 * Math.cos(f / 3 + i + 2.2)} ${578 + 24 * Math.sin(f / 3 + i + 2.2)}`} fill="none" stroke={C.fluid} strokeWidth={5} opacity={swirl} />}
          </g>
        ))}
      </g>
    </svg>
  );
};
/* dizzy orbit: small dots circling above the head */
const Orbit: React.FC<{f: number; o: number}> = ({f, o}) => (
  <svg width={W} height={H} style={{position: 'absolute'}} opacity={o}>
    <ellipse cx={540} cy={400} rx={170} ry={36} fill="none" stroke={C.bone} strokeWidth={3} opacity={0.35} />
    {new Array(5).fill(0).map((_, k) => {
      const a = f / 6 + (k * Math.PI * 2) / 5;
      return <circle key={k} cx={540 + 170 * Math.cos(a)} cy={400 + 36 * Math.sin(a)} r={10 + 4 * Math.sin(a)} fill={[C.amber, C.mint, C.cyan, C.coral, C.bone][k]} />;
    })}
  </svg>
);

/* ---------- SIDE HEAD (BrainFreeze head outline, facing right) + labyrinth ---------- */
const HEAD = 'M300 1000 Q260 820 240 650 Q200 420 330 260 Q460 120 620 150 Q740 180 760 300 Q770 360 765 400 Q800 450 845 525 Q850 545 800 560 Q805 580 795 600 Q815 615 800 640 Q790 660 790 680 Q800 720 770 750 Q720 790 640 790 Q620 860 640 1000 Z';
const BRAIN = 'M300 520 Q285 330 440 250 Q580 190 690 280 Q745 340 732 420 Q722 470 660 482 L560 492 Q520 540 440 560 Q350 572 300 520 Z';
const IE = {x: 455, y: 585}; // inner ear in the side-head world (just in front of/inside the outer ear, below the brain)
/** labyrinth drawn around (0,0), ~ ±200 units: vestibule + three loops at right angles + cochlea */
const Labyrinth: React.FC<{f: number; lit: number[]; fluid: number}> = ({f, lit, fluid}) => {
  const loops = [
    {cx: -10, cy: -120, rx: 70, ry: 120, rot: -20, c: C.cyan},   // anterior (vertical)
    {cx: 95, cy: -60, rx: 70, ry: 120, rot: 62, c: C.mint},      // posterior (vertical, turned back)
    {cx: 110, cy: 25, rx: 125, ry: 42, rot: 4, c: C.amber},      // lateral (horizontal, seen nearly edge-on)
  ];
  return (
    <g>
      <defs><filter id="lb6"><feGaussianBlur stdDeviation="6" /></filter></defs>
      {/* cochlea for context */}
      <path d="M-70 60 C-140 40 -190 90 -180 150 C-170 210 -100 230 -60 195 C-25 165 -45 115 -90 115 C-125 118 -130 160 -100 170" fill="none" stroke="#9fb3d1" strokeWidth={22} strokeLinecap="round" opacity={0.55} />
      {loops.map((l, i) => (
        <g key={i} transform={`rotate(${l.rot} ${l.cx} ${l.cy})`}>
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill="none" stroke={l.c} strokeWidth={30} opacity={0.25 + 0.75 * lit[i]} filter={lit[i] > 0.5 ? 'url(#lb6)' : undefined} />
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill="none" stroke={l.c} strokeWidth={20} opacity={0.35 + 0.65 * lit[i]} />
          {/* fluid running inside each loop */}
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill="none" stroke={C.fluid} strokeWidth={9} strokeDasharray="18 26" strokeDashoffset={-f * 2} opacity={fluid} />
        </g>
      ))}
      {/* ampulla bulges + vestibule */}
      <ellipse cx={-20} cy={0} rx={70} ry={52} fill="rgba(185,243,255,0.25)" stroke={C.bone} strokeWidth={8} />
      {[[-62, -40], [55, -10], [-10, 40]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={22} fill={C.gel} opacity={0.7} />)}
    </g>
  );
};

/* ---------- RING: one canal up close. rot = canal (head) angle, fl = fluid angle, bend = cupula bend (+ = toward +x at the ampulla) ---------- */
const RC = {x: 540, y: 820}, RO = 380, RI = 270, RM = (RO + RI) / 2;
const Ring: React.FC<{f: number; rot: number; fl: number; bend: number; fire: number; pulse: number; trail?: number}> = ({f, rot, fl, bend, fire, pulse, trail = 0}) => {
  const rel = fl - rot; // fluid angle relative to the canal wall
  const amp = {x: RC.x, y: RC.y + RM};
  const b = bend;
  const top = amp.y - 62, base = amp.y + 70, mid = (top + base) / 2;
  const flap = `M${amp.x - 34} ${base} Q${amp.x - 34 + b * 34} ${mid} ${amp.x - 18 + b * 74} ${top + 6} Q${amp.x + b * 80} ${top - 14} ${amp.x + 18 + b * 74} ${top + 6} Q${amp.x + 34 + b * 34} ${mid} ${amp.x + 34} ${base} Z`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="rb6"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="rb14"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <g transform={`rotate(${rot} ${RC.x} ${RC.y})`}>
        {/* canal wall (membranous tube) */}
        <circle cx={RC.x} cy={RC.y} r={RO} fill="none" stroke={C.bone} strokeWidth={10} />
        <circle cx={RC.x} cy={RC.y} r={RI} fill="none" stroke={C.bone} strokeWidth={10} />
        <circle cx={RC.x} cy={RC.y} r={RM} fill="none" stroke={C.fluid} strokeWidth={RO - RI - 10} opacity={0.13} />
        {/* wall ticks so the turning of the canal is visible */}
        {new Array(24).fill(0).map((_, i) => {
          const a = i * 15 * D2R;
          return <line key={i} x1={RC.x + (RO + 6) * Math.cos(a)} y1={RC.y + (RO + 6) * Math.sin(a)} x2={RC.x + (RO + 30) * Math.cos(a)} y2={RC.y + (RO + 30) * Math.sin(a)} stroke={C.cyan} strokeWidth={5} opacity={0.7} />;
        })}
        {/* ampulla: swelling at the bottom of the loop */}
        <ellipse cx={amp.x} cy={amp.y} rx={120} ry={92} fill={C.bg} stroke={C.bone} strokeWidth={10} />
        <ellipse cx={amp.x} cy={amp.y} rx={112} ry={84} fill={C.fluid} opacity={0.13} />
        {/* fluid particles (drawn in the wall frame at their relative angle); hidden inside the ampulla */}
        {new Array(46).fill(0).map((_, i) => {
          const r = (s: string) => random(`fp-${i}-${s}`);
          const a0 = r('a') * 360 + rel;
          const aw = ((a0 % 360) + 360) % 360;
          const near = Math.abs(aw - 90);
          const o = interpolate(near, [16, 26], [0, 1], clamp);
          if (o <= 0) return null;
          const rr = RI + 22 + r('r') * (RO - RI - 44);
          const a = a0 * D2R;
          const tl = Math.max(-28, Math.min(28, trail)) * D2R;
          return (
            <g key={i} opacity={o}>
              {Math.abs(trail) > 1 && <path d={`M${RC.x + rr * Math.cos(a - tl)} ${RC.y + rr * Math.sin(a - tl)} A${rr} ${rr} 0 0 ${trail > 0 ? 1 : 0} ${RC.x + rr * Math.cos(a)} ${RC.y + rr * Math.sin(a)}`} fill="none" stroke={C.fluid} strokeWidth={6} opacity={0.45} strokeLinecap="round" />}
              <circle cx={RC.x + rr * Math.cos(a)} cy={RC.y + rr * Math.sin(a)} r={7 + r('s') * 5} fill={C.fluid} />
            </g>
          );
        })}
        {/* crista: mound of hair cells on the outer wall of the ampulla */}
        <path d={`M${amp.x - 70} ${amp.y + 84} Q${amp.x} ${amp.y + 40} ${amp.x + 70} ${amp.y + 84} Z`} fill="#3a1830" stroke={C.hair} strokeWidth={5} />
        {[-36, -18, 0, 18, 36].map((dx, i) => (
          <g key={i}>
            <ellipse cx={amp.x + dx} cy={amp.y + 70} rx={9} ry={13} fill={C.hair} />
            <line x1={amp.x + dx} y1={amp.y + 58} x2={amp.x + dx + b * 30} y2={amp.y + 20} stroke={C.hair} strokeWidth={4} />
            <circle cx={amp.x + dx} cy={amp.y + 70} r={16} fill={C.mint} opacity={fire * (0.6 + 0.4 * Math.sin(f / 2 + i))} filter="url(#rb6)" />
          </g>
        ))}
        {/* cupula: the gel flap spanning the ampulla */}
        <path d={flap} fill={C.gel} fillOpacity={0.5} stroke={C.gel} strokeWidth={5} />
        {/* vestibular nerve fibre leaving the base, with signal pulses */}
        <path d={`M${amp.x} ${amp.y + 90} C${amp.x + 20} ${amp.y + 170} ${amp.x + 160} ${amp.y + 200} ${amp.x + 300} ${amp.y + 230}`} fill="none" stroke="#f3d27a" strokeWidth={14} opacity={0.75} />
        {pulse > 0 && new Array(4).fill(0).map((_, k) => {
          const t = (f / 14 + k / 4) % 1;
          const u = 1 - t;
          const p0 = [amp.x, amp.y + 90], p1 = [amp.x + 20, amp.y + 170], p2 = [amp.x + 160, amp.y + 200], p3 = [amp.x + 300, amp.y + 230];
          const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
          const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
          return <circle key={k} cx={x} cy={y} r={13} fill={C.mint} opacity={pulse} />;
        })}
      </g>
    </svg>
  );
};
/* curved arrow outside the ring: dir +1 = clockwise */
const RingArrow: React.FC<{a0: number; span: number; dir: number; r: number; color: string; o: number}> = ({a0, span, dir, r, color, o}) => {
  const a1 = a0 + dir * span;
  const p = (a: number) => [RC.x + r * Math.cos(a * D2R), RC.y + r * Math.sin(a * D2R)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const t = (a1 + dir * 90) * D2R; // tangent direction at the tip
  const hx = x1 + 30 * Math.cos(t), hy = y1 + 30 * Math.sin(t);
  const n = (a1) * D2R;
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      <path d={`M${x0} ${y0} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
      <polygon points={`${hx},${hy} ${x1 + 22 * Math.cos(n)},${y1 + 22 * Math.sin(n)} ${x1 - 22 * Math.cos(n)},${y1 - 22 * Math.sin(n)}`} fill={color} />
    </svg>
  );
};

/* ---------- 1. HOOK (symptom, odd date): you've stopped; the room is still whirling ---------- */
const roomPhi = (f: number, v0: number, k: number) => (v0 / k) * (1 - Math.exp(-k * f)); // decelerating turn
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const stopped = wf('hook', 'stopped'), didnt = wf('hook', 'didnt');
  const phi = -roomPhi(f + 20, 9, 0.018) + 80;
  const vel = -9 * Math.exp(-0.018 * (f + 20));
  const s = lerp(f, [0, d], [1.0, 1.08], inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', inset: 0, scale: String(s), rotate: `${Math.sin(f / 9) * 2.5}deg`}}><Room phi={phi} vel={vel} f={f} /></div>
      <Person f={f} wob={1} ears={lerp(f, [didnt - 6, didnt + 4], [0.3, 1])} swirl={lerp(f, [didnt - 4, didnt + 4], [0, 1])} />
      <Orbit f={f} o={0.9} />
      <Tag x={60} y={210} color={C.mint} text="YOU: STOPPED" o={lerp(f, [0, 3, 4, stopped + 4], [0.9, 1, 1, 1])} size={58} />
      <Tag x={380} y={330} color={C.coral} text="ROOM: STILL TURNING" o={lerp(f, [didnt - 6, didnt + 2], [0, 1])} size={54} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ---------- 2. GAP: feet planted, eyes open... so who says "turning"? (camera tilts up the body to the head) ---------- */
const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const planted = wf('gap', 'planted'), brain = wf('gap', 'brain'), turning = wf('gap', 'youre');
  const cam: Cam = {fx: 540, fy: lerp(f, [0, planted + 6, brain, turning + 6], [1620, 1620, 640, 600], inOut), s: lerp(f, [0, planted + 6, brain, turning + 10], [1.15, 1.15, 1.35, 1.6], inOut), cy: 900};
  const phi = -roomPhi(f + 70, 9, 0.018) + 80;
  const vel = -9 * Math.exp(-0.018 * (f + 70));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Focus {...cam}>
        <Room phi={phi} vel={vel} f={f} />
        <Person f={f} wob={0.5} ears={lerp(f, [turning - 4, turning + 4], [0.25, 1])} swirl={lerp(f, [turning - 2, turning + 6], [0, 1])} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><filter id="gb12"><feGaussianBlur stdDeviation="12" /></filter></defs>
          <ellipse cx={540} cy={510} rx={80} ry={60} fill={C.amber} opacity={lerp(f, [brain - 4, brain + 4, turning, turning + 6], [0, 0.55, 0.55, 0.2])} filter="url(#gb12)" />
        </svg>
      </Focus>
      <Callout p={toS(cam, 440, 1755)} lx={90} ly={1240} text="FEET: PLANTED" color={C.mint} o={lerp(f, [planted - 6, planted + 2, brain - 8, brain - 2], [0, 1, 1, 0])} size={50} />
      <Callout p={toS(cam, 466, 578)} lx={60} ly={1300} text="SIGNAL FROM HERE" color={C.mint} o={lerp(f, [turning - 4, turning + 4], [0, 1])} size={46} />
      <Stamp f={f} at={brain - 2} text="WHO SAYS" color={C.cyan} y={170} size={96} />
      <Stamp f={f} at={turning - 2} text="“TURNING”?" color={C.coral} y={290} size={96} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 3. CANALS: side head → travel inside to the inner ear → three loops filled with fluid ---------- */
const Canals: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const inner = wf('canals', 'inner'), three = wf('canals', 'three'), loops = wf('canals', 'loops'), fluid = wf('canals', 'fluid');
  const zoom = lerp(f, [inner - 10, three - 2], [0, 1], inOut);
  const cam: Cam = {fx: lerp(zoom, [0, 1], [530, IE.x], inOut), fy: lerp(zoom, [0, 1], [560, IE.y], inOut), s: lerp(zoom, [0, 1], [1.0, 4.2], inOut), cy: 820};
  const lab = interpolate(zoom, [0.55, 1], [0, 1], clamp);
  const ls = 0.32 + 0.0 * lab; // labyrinth scale in head-world units
  const lit = [0, 1, 2].map((k) => lerp(f, [three + k * 5, three + k * 5 + 5], [0, 1]));
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}>
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <path d={HEAD} fill="rgba(56,225,255,0.10)" stroke={C.cyan} strokeWidth={6} opacity={1 - 0.6 * lab} />
          <path d={BRAIN} fill="rgba(255,210,122,0.10)" stroke={C.amber} strokeWidth={4} opacity={0.6 * (1 - lab)} />
          {/* outer ear and ear canal leading in */}
          <path d="M430 560 Q395 520 410 600 Q420 660 455 640" fill="none" stroke={C.cyan} strokeWidth={7} opacity={1 - lab} />
          <circle cx={IE.x} cy={IE.y} r={46} fill={C.mint} opacity={0.5 * (1 - lab)} />
          <g transform={`translate(${IE.x} ${IE.y}) scale(${ls})`} opacity={0.35 + 0.65 * lab}>
            <Labyrinth f={f} lit={lit} fluid={lerp(f, [fluid - 4, fluid + 8], [0, 1])} />
          </g>
        </svg>
      </Focus>
      <Callout p={toS(cam, IE.x - 6, IE.y + 5)} lx={130} ly={1230} text="INNER EAR" color={C.mint} o={lerp(f, [inner - 4, inner + 4, three - 2, three + 4], [0, 1, 1, 0])} size={52} />
      <Tag x={0} y={250} center color={C.cyan} text="3 LOOPS · AT RIGHT ANGLES" o={lerp(f, [loops - 6, loops + 2], [0, 1])} size={46} />
      <Tag x={0} y={1280} center color={C.fluid} text="FILLED WITH FLUID" o={lerp(f, [fluid - 4, fluid + 4], [0, 1])} size={52} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 4. SENSOR: dive into one loop; the gel flap (cupula) on hair cells; bend it → they fire ---------- */
const Sensor: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gel = wf('sensor', 'gel'), hair = wf('sensor', 'hair'), bend = wf('sensor', 'bend'), fire = wf('sensor', 'fire'), turn = wf('sensor', 'turning');
  const cam: Cam = {fx: lerp(f, [0, 12, gel, hair + 4, bend + 10], [540, 540, 540, 540, 560], inOut), fy: lerp(f, [0, 12, gel, hair + 4, bend + 10], [820, 820, 1110, 1170, 1060], inOut), s: lerp(f, [0, 12, gel, hair + 4, bend + 10], [0.6, 0.85, 1.9, 2.3, 1.6], inOut), cy: 860};
  const b = lerp(f, [bend - 2, bend + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Ring f={f} rot={0} fl={lerp(f, [bend - 4, bend + 10], [0, 9])} bend={b} fire={lerp(f, [fire - 3, fire + 4], [0, 1])} pulse={lerp(f, [fire, fire + 6], [0, 1])} trail={lerp(f, [bend - 4, bend + 6, bend + 16], [0, 14, 4])} /></Focus>
      <Callout p={toS(cam, 600, 1092)} lx={980} ly={560} right text="GEL FLAP (CUPULA)" color={C.gel} o={lerp(f, [gel - 4, gel + 4], [0, 1])} size={46} />
      <Callout p={toS(cam, 504, 1220)} lx={110} ly={1300} text="HAIR CELLS" color={C.hair} o={lerp(f, [hair - 4, hair + 4], [0, 1])} size={50} />
      <Stamp f={f} at={fire - 1} text="FIRE!" color={C.mint} y={300} size={110} until={turn - 2} />
      <Tag x={0} y={360} center color={C.mint} text="SIGNAL: “TURNING”" o={lerp(f, [turn - 4, turn + 4], [0, 1])} size={56} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 5. SPIN: the loop turns with your head; the fluid lags and bends the flap ---------- */
const spinRot = (f: number, st: number) => (f < st ? 0 : 0.5 * 0.55 * Math.min(f - st, 40) ** 2 / 40 + 0.55 * Math.max(0, f - st - 40));
const Spin: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = Math.max(0, wf('spin', 'spin') - 2), lags = wf('spin', 'lags'), bending = wf('spin', 'bending');
  const rot = Math.min(70, spinRot(f, st) * 1.6);
  const fl = rot * 0.25;
  const b = lerp(f, [st, lags + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={540} fy={860} s={lerp(f, [0, d], [0.95, 1.0], inOut)} cy={880}><Ring f={f} rot={rot} fl={fl} bend={b} fire={b * 0.9} pulse={b} trail={-lerp(f, [st, lags], [0, 18])} /></Focus>
      <RingArrow a0={150} span={60} dir={1} r={460} color={C.cyan} o={lerp(f, [st, st + 6], [0, 1])} />
      <Tag x={60} y={230} color={C.cyan} text="HEAD TURNS ↻" o={lerp(f, [st, st + 6], [0, 1])} size={56} />
      <Tag x={500} y={1330} color={C.coral} text="FLUID LAGS" o={lerp(f, [lags - 4, lags + 4], [0, 1])} size={56} />
      <Tag x={60} y={340} color={C.gel} text="FLAP BENDS" o={lerp(f, [bending - 4, bending + 4], [0, 1])} size={48} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 6. REVEAL (signature): you stop — the loop freezes, the fluid keeps swirling, the flap flips ---------- */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const stop = wf('reveal', 'stop'), swirling = wf('reveal', 'swirling'), other = wf('reveal', 'other');
  // canal still turning at entry, slams to a stop on "stop"
  const rot0 = 70, w0 = 0.6;
  const rot = f < stop ? rot0 + w0 * f : rot0 + w0 * stop + w0 * 2 * (1 - Math.exp(-(f - stop) / 2));
  // fluid: lagging behind while turning, then carries on after the stop and slowly slows
  const flAtStop = rot0 * 0.25 + w0 * 0.25 * stop;
  const fl = f < stop ? rot0 * 0.25 + w0 * 0.25 * f : flAtStop + 80 * (1 - Math.exp(-(f - stop) / 35));
  const aA = (90 + rot0 + w0 * stop) * D2R, ax = 540 + RM * Math.cos(aA), ay = 820 + RM * Math.sin(aA);
  const dive = lerp(f, [swirling - 4, other + 6], [0, 1], inOut);
  const b = f < stop ? 0.9 : lerp(f, [stop, stop + 14], [0.9, -1.1]);
  const jolt = f >= stop && f < stop + 6 ? (stop + 6 - f) * 3 * Math.sin(f * 2.5) : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <div style={{position: 'absolute', inset: 0, translate: `${jolt}px 0px`}}>
        <Focus fx={lerp(dive, [0, 1], [540, ax])} fy={lerp(dive, [0, 1], [880, ay])} s={lerp(dive, [0, 1], [1.0, 1.9])} cy={lerp(dive, [0, 1], [900, 880])}>
          <Ring f={f} rot={rot} fl={fl} bend={b} fire={Math.abs(b) * 0.9} pulse={1} trail={f < stop ? -12 : lerp(f, [stop, stop + 8], [0, 24])} />
        </Focus>
      </div>
      <Stamp f={f} at={stop - 1} text="STOP" color="#ffffff" y={220} size={130} until={swirling - 4} />
      <Tag x={0} y={300} center color={C.coral} text="FLUID KEEPS GOING ↻" o={lerp(f, [swirling - 6, swirling + 2], [0, 1])} size={56} />
      <Tag x={0} y={1320} center color={C.gel} text="FLAP BENDS THE OTHER WAY" o={lerp(f, [other - 6, other + 2], [0, 1])} size={46} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 7. BRAIN: the ear reports a spin the other way; the body is still ---------- */
const Brain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const reports = wf('brain', 'reports'), opposite = wf('brain', 'opposite'), still = wf('brain', 'still');
  const phi = -f * 2.2 * lerp(f, [0, opposite, opposite + 10], [0.4, 0.4, 1]) + 30;
  const vel = -2.2 * lerp(f, [0, opposite, opposite + 10], [0.4, 0.4, 1]);
  const ring: Cam = {fx: 540, fy: 900, s: 0.36, cx: 820, cy: 420};
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.12, 1.0], inOut))}}><Room phi={phi} vel={vel} f={f} /></div>
      <div style={{position: 'absolute', inset: 0, translate: '-60px 60px'}}><Person f={f} wob={0} ears={1} swirl={1} /></div>
      {/* inset: the canal with the flap bent the other way, signal flowing */}
      <div style={{position: 'absolute', left: 620, top: 160, width: 400, height: 520, borderRadius: 24, overflow: 'hidden', border: `4px solid ${C.mint}`, background: 'rgba(6,18,31,0.92)', opacity: lerp(f, [reports - 6, reports + 2], [0, 1])}}>
        <div style={{position: 'absolute', left: -620, top: -160}}><Focus {...ring}><Ring f={f} rot={0} fl={f * 2} bend={-1} fire={0.9} pulse={1} trail={20} /></Focus></div>
      </div>
      <Tag x={60} y={200} color={C.coral} text="EAR: SPINNING ↺" o={lerp(f, [opposite - 6, opposite + 2], [0, 1])} size={52} />
      <Callout p={[420, 1700]} lx={1010} ly={1250} right text="BODY: STILL" color={C.mint} o={lerp(f, [still - 6, still + 2], [0, 1])} size={52} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

/* ---------- 8. EYES: post-rotatory nystagmus — slow drift, fast flick back; doctor card on screen ---------- */
const Eyes: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const flick = wf('eyes', 'flick'), chasing = wf('eyes', 'chasing'), happening = wf('eyes', 'happening');
  const period = 16; // frames: ~13 slow drift + 3 fast flick
  const ph = (f % period) / period;
  const amp = lerp(f, [0, flick - 4, flick + 4], [0.4, 0.4, 1]) * 70;
  const off = ph < 0.8 ? -amp / 2 + amp * (ph / 0.8) : amp / 2 - amp * ((ph - 0.8) / 0.2); // slow drift right, fast flick left
  const fast = ph >= 0.8;
  const eye = (cx: number) => (
    <g>
      <path d={`M${cx - 170} 900 Q${cx} 740 ${cx + 170} 900 Q${cx} 1040 ${cx - 170} 900 Z`} fill={C.bone} stroke={C.cyan} strokeWidth={8} />
      <clipPath id={`ec${cx}`}><path d={`M${cx - 170} 900 Q${cx} 740 ${cx + 170} 900 Q${cx} 1040 ${cx - 170} 900 Z`} /></clipPath>
      <g clipPath={`url(#ec${cx})`}>
        {fast && [1, 2].map((k) => <circle key={k} cx={cx + off + k * 22} cy={900} r={70} fill={C.cyan} opacity={0.25 / k} />)}
        <circle cx={cx + off} cy={900} r={70} fill="#2a9fc4" stroke={C.cyan} strokeWidth={6} />
        <circle cx={cx + off} cy={900} r={32} fill={C.bg} />
        <circle cx={cx + off + 18} cy={882} r={10} fill="#fff" />
      </g>
    </g>
  );
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.08], inOut))}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M120 700 Q540 560 960 700" fill="none" stroke={C.cyan} strokeWidth={10} opacity={0.5} />
          {eye(320)}{eye(760)}
          {/* motion cue under the eyes: drift → , flick ← */}
          <g opacity={lerp(f, [flick, flick + 6], [0, 1])}>
            <line x1={240} y1={1120} x2={780} y2={1120} stroke={C.mint} strokeWidth={8} strokeDasharray="20 16" />
            <polygon points="800,1120 770,1100 770,1140" fill={C.mint} />
            <line x1={840} y1={1190} x2={300} y2={1190} stroke={C.coral} strokeWidth={12} />
            <polygon points="270,1190 305,1166 305,1214" fill={C.coral} />
          </g>
        </svg>
        <div style={{position: 'absolute', left: 820, top: 1094, fontFamily: sora, fontWeight: 800, fontSize: 38, color: C.mint, opacity: lerp(f, [flick, flick + 6], [0, 1])}}>drift</div>
        <div style={{position: 'absolute', left: 120, top: 1162, fontFamily: sora, fontWeight: 800, fontSize: 38, color: C.coral, opacity: lerp(f, [flick, flick + 6], [0, 1])}}>flick</div>
      </div>
      <Tag x={0} y={1300} center color={C.cyan} text="NYSTAGMUS" o={lerp(f, [chasing - 6, chasing + 2], [0, 1])} size={56} />
      <Tag x={0} y={420} center color={C.coral} text="CHASING A FAKE SPIN" o={lerp(f, [happening - 10, happening], [0, 1])} size={50} />
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 9. SETTLE: fluid slows, the flap straightens, the room stops ---------- */
const Settle: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const slows = wf('settle', 'slows'), settles = wf('settle', 'settles'), room = wf('settle', 'room'), stops = wf('settle', 'stops');
  const fl = 60 * (1 - Math.exp(-f / 14));
  const b = lerp(f, [0, settles + 4], [-1, 0], inOut);
  const toRoom = lerp(f, [room - 8, room + 4], [0, 1]);
  const phi = 10 - 30 * (1 - Math.exp(-(f - room + 8) / 10)) * (f > room - 8 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <div style={{opacity: 1 - toRoom}}>
        <Focus fx={540} fy={1000} s={lerp(f, [0, settles + 6], [1.3, 1.6], inOut)} cy={860}><Ring f={f} rot={0} fl={fl} bend={b} fire={Math.abs(b) * 0.8} pulse={Math.abs(b)} trail={lerp(f, [0, slows + 10], [18, 0])} /></Focus>
        <Tag x={60} y={1290} color={C.fluid} text="FLUID SLOWS" o={lerp(f, [slows - 6, slows + 2], [0, 1])} size={50} />
        <Tag x={560} y={1290} color={C.mint} text="FLAP SETTLES" o={lerp(f, [settles - 6, settles + 2], [0, 1])} size={46} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: toRoom}}>
        <Room phi={phi} vel={0} f={f} />
        <Person f={f} wob={0} ears={0.5} />
        <Stamp f={f} at={stops - 2} text="ROOM STOPS" color={C.mint} y={430} size={104} />
      </div>
      <Doctor o={1} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 10. LOOP: back to the hook frame — you stopped; your inner ear fluid didn't ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const didnt = wf('loop', 'didnt');
  const phi = -roomPhi(f, 9, 0.025) + 60 - 30;
  const vel = -9 * Math.exp(-0.025 * f) * lerp(f, [0, didnt - 6], [0.2, 1]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.08, 1.0], inOut))}}><Room phi={phi} vel={vel} f={f} /></div>
      <Person f={f} wob={lerp(f, [0, didnt], [0.2, 1])} ears={1} swirl={lerp(f, [didnt - 6, didnt + 2], [0.3, 1])} />
      <Callout p={[614, 578]} lx={760} ly={1240} right text="EAR FLUID: STILL MOVING" color={C.mint} o={lerp(f, [didnt - 6, didnt + 2], [0, 1])} size={44} />
      <Doctor o={1} />
      <Footer o={lerp(f, [didnt, didnt + 10], [0, 0.9])} />
      <Vignette strength={0.4} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const SpinVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={6} map={{hook: Hook, gap: Gap, canals: Canals, sensor: Sensor, spin: Spin, reveal: Reveal, brain: Brain, eyes: Eyes, settle: Settle, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['stopped', 'room', 'brain', 'turning', 'inner', 'ear', 'loops', 'fluid', 'gel', 'flap', 'hair', 'fire', 'lags', 'stop', 'swirling', 'opposite', 'still', 'eyes', 'flick', 'settles', 'stops', 'didnt']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const spinFrames = Math.ceil((timing.duration + TAIL) * FPS);
