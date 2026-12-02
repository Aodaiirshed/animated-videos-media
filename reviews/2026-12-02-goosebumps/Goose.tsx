import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/wondergoose_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', skin: '#f2b7a6', derm: '#ff9aa8', hair: '#fff1dc'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- shared pieces (Bg / Focus / Tag / Callout pattern from the WonderSynapse kit) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #17577a 0%, ${C.ink} 45%, ${C.bg} 85%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 760, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1400, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 760) + c.s * (y - c.fy)];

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
    Health questions? Talk to a doctor.
  </div>
);

const Burst: React.FC<{f: number; at: number; p: number[]; color?: string; big?: boolean}> = ({f, at, p, color = C.coral, big = false}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
    {[0, 4, 8].map((k) => {
      const q = interpolate(f, [at + k, at + k + 16], [0, 1], clamp);
      return q > 0 && q < 1 ? <circle key={k} cx={p[0]} cy={p[1]} r={20 + q * (big ? 260 : 150)} fill="none" stroke={k ? color : '#fff'} strokeWidth={10 * (1 - q)} opacity={1 - q} /> : null;
    })}
  </svg>
);

/* ---------- the skin cross-section (world 1000 x 1400). Follicles slant down-left; hair leans right. ----------
   Arrector pili: from the follicle bulge (obtuse-angle side) up to the top of the dermis. Contraction pulls the
   follicle more vertical, stands the hair up, raises the skin around the hair and dimples the insertion point. */
const SURF = 500, EPI = 52;
const rot = (vx: number, vy: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [vx * Math.cos(a) - vy * Math.sin(a), vx * Math.sin(a) + vy * Math.cos(a)];
};
type SkinP = {f: number; xs?: number[]; c?: number[]; nerve?: number; signal?: number; stem?: number; grow?: number; ghost?: number; labelMuscle?: number; hairLen?: number; dense?: boolean; warm?: number};
const surfY = (x: number, xs: number[], c: number[]) => {
  let y = SURF;
  xs.forEach((fx, i) => {
    y -= c[i] * 40 * Math.exp(-(((x - (fx + 25)) / 72) ** 2));
    y += c[i] * 9 * Math.exp(-(((x - (fx + 128)) / 22) ** 2));
  });
  return y;
};
const Skin: React.FC<SkinP> = ({f, xs = [230, 520, 810], c = [0, 0, 0], nerve = 0, signal = -1, stem = 0, grow = 0, ghost = 0, hairLen = 230, dense = false, warm = 0}) => {
  const pts: number[][] = [];
  for (let x = -40; x <= 1040; x += 10) pts.push([x, surfY(x, xs, c)]);
  const top = pts.map((p) => p.join(',')).join(' ');
  const epi = `${top} ${[...pts].reverse().map((p) => `${p[0]},${p[1] + EPI}`).join(' ')}`;
  const derm = `${pts.map((p) => `${p[0]},${p[1] + EPI}`).join(' ')} 1040,1090 -40,1090`;
  const nervePath = 'M-40 790 C120 760 220 820 360 780 C500 740 600 820 740 780 C860 750 940 800 1040 770';
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.derm} stopOpacity={0.3} />
          <stop offset="1" stopColor={C.cyan} stopOpacity={0.08} />
        </linearGradient>
        <filter id="gl"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      {/* warm air layer between raised hairs (fur scene) */}
      {warm > 0 && <rect x={-40} y={SURF - 260} width={1080} height={260} fill={C.coral} opacity={0.22 * warm} filter="url(#gl)" />}
      {/* dermis + fat */}
      <polygon points={derm} fill="url(#dg)" />
      {new Array(14).fill(0).map((_, i) => <path key={'cf' + i} d={`M-40 ${600 + i * 32} C200 ${590 + i * 32 + Math.sin(i) * 20} 600 ${620 + i * 32} 1040 ${600 + i * 32 + Math.cos(i) * 18}`} stroke={C.derm} strokeOpacity={0.12} strokeWidth={3} fill="none" />)}
      <rect x={-40} y={1090} width={1080} height={260} fill={C.amber} opacity={0.06} />
      {new Array(18).fill(0).map((_, i) => <circle key={'fat' + i} cx={-20 + (i % 9) * 125 + (i > 8 ? 60 : 0)} cy={1150 + (i > 8 ? 110 : 0)} r={55} fill={C.amber} fillOpacity={0.1} stroke={C.amber} strokeOpacity={0.35} strokeWidth={3} />)}
      {/* sympathetic nerve + branches to each muscle */}
      {nerve > 0 && (
        <g opacity={nerve}>
          <path d={nervePath} stroke={C.mint} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />
          {xs.map((x, i) => <path key={'nb' + i} d={`M${x + 20} ${780 + (i % 2 ? 10 : -10)} C${x + 40} 720 ${x + 50} 690 ${x + 44} 660`} stroke={C.mint} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />)}
          {signal >= 0 && signal <= 1.2 && (
            <>
              <path d={nervePath} pathLength={1} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray="0.07 1" strokeDashoffset={-signal} filter="url(#gl)" />
              <path d={nervePath} pathLength={1} stroke="#eafff6" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="0.05 1" strokeDashoffset={-signal} />
            </>
          )}
        </g>
      )}
      {/* follicles, hairs and muscles */}
      {xs.map((x, i) => {
        const ci = c[i];
        const ang = -ci * 14;
        const sy = surfY(x, xs, c);
        const [bx, by] = rot(-150, 400, ang);
        const [mx, my] = rot(-150 * 0.36 + 26, 400 * 0.36 + 10, ang);
        const mTop = [x + 128, surfY(x + 128, xs, c) + EPI + 6];
        const mLow = [x + mx, sy + my];
        const a = ((24 + ci * 58) * Math.PI) / 180;
        const tip = [x + hairLen * Math.cos(a), sy - hairLen * Math.sin(a)];
        const bend = [x + hairLen * 0.5 * Math.cos(a) + 10 * (1 - ci), sy - hairLen * 0.5 * Math.sin(a) - 12];
        const glow = ci > 0.02 ? 0.4 + 0.6 * ci : 0;
        return (
          <g key={'fo' + i}>
            <g transform={`rotate(${ang} ${x} ${sy})`}>
              <path d={`M${x - 26} ${sy + 20} L${x - 150 - 34} ${sy + 392} Q${x - 150} ${sy + 450} ${x - 150 + 34} ${sy + 392} L${x + 26} ${sy + 20} Z`} fill={C.skin} fillOpacity={0.28} stroke={C.skin} strokeOpacity={0.8} strokeWidth={4} />
              <ellipse cx={x - 150} cy={sy + 410} rx={30} ry={26} fill={C.coral} opacity={0.55} />
              <line x1={x - 146} y1={sy + 392} x2={x} y2={sy} stroke={C.hair} strokeWidth={9} strokeLinecap="round" />
              {grow > 0 && i === 1 && <line x1={x - 150} y1={sy + 405} x2={x - 150 + 150 * grow * 0.55} y2={sy + 405 - 400 * grow * 0.55} stroke={C.mint} strokeWidth={10} strokeLinecap="round" filter="url(#gl)" />}
              {grow > 0 && i === 1 && <line x1={x - 150} y1={sy + 405} x2={x - 150 + 150 * grow * 0.55} y2={sy + 405 - 400 * grow * 0.55} stroke="#eafff6" strokeWidth={6} strokeLinecap="round" />}
              {stem > 0 && i === 1 && new Array(7).fill(0).map((_, k) => {
                const sx = x - 150 * 0.36 + 34 + (k % 2) * 16 - 8, syy = sy + 400 * 0.36 - 30 + k * 13;
                const pulse = 0.6 + 0.4 * Math.sin(f / 4 + k);
                return <circle key={'st' + k} cx={sx} cy={syy} r={9 + 4 * stem * pulse} fill={C.mint} opacity={0.35 + 0.65 * stem * pulse} />;
              })}
            </g>
            {/* arrector pili (smooth muscle): shorter + thicker when contracted */}
            <line x1={mLow[0]} y1={mLow[1]} x2={mTop[0]} y2={mTop[1]} stroke={C.coral} strokeWidth={20 + ci * 14} strokeLinecap="round" opacity={0.9} />
            {glow > 0 && <line x1={mLow[0]} y1={mLow[1]} x2={mTop[0]} y2={mTop[1]} stroke={C.coral} strokeWidth={46} strokeLinecap="round" opacity={0.35 * glow} filter="url(#gl)" />}
            {[0.25, 0.5, 0.75].map((q) => <circle key={q} cx={lerp(q, [0, 1], [mLow[0], mTop[0]])} cy={lerp(q, [0, 1], [mLow[1], mTop[1]])} r={4} fill="#fff" opacity={0.6} />)}
            {/* hair above skin */}
            <path d={`M${x} ${sy} Q${bend[0]} ${bend[1]} ${tip[0]} ${tip[1]}`} stroke={C.hair} strokeWidth={9} fill="none" strokeLinecap="round" />
            {dense && new Array(5).fill(0).map((_, k) => {
              const ox = x - 120 + k * 52 + (k > 2 ? 30 : 0);
              const oy = surfY(ox, xs, c);
              const aa = ((22 + ci * 60 + (k - 2) * 3) * Math.PI) / 180;
              return <line key={'dn' + k} x1={ox} y1={oy} x2={ox + hairLen * 0.95 * Math.cos(aa)} y2={oy - hairLen * 0.95 * Math.sin(aa)} stroke={C.hair} strokeOpacity={0.85} strokeWidth={7} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
      {/* epidermis on top */}
      <polygon points={epi} fill={C.skin} fillOpacity={0.88} />
      <polyline points={top} fill="none" stroke="#ffe3d8" strokeWidth={5} />
      {/* ghost fur: the coat we no longer have */}
      {ghost > 0 && new Array(34).fill(0).map((_, k) => {
        const r = (s: string) => random(`gf-${k}-${s}`);
        const gx = -20 + k * 31 + r('x') * 14;
        const gy = surfY(gx, xs, c);
        const aa = ((60 + r('a') * 25) * Math.PI) / 180;
        const L = 200 + r('l') * 120;
        return <line key={'g' + k} x1={gx} y1={gy} x2={gx + L * Math.cos(aa)} y2={gy - L * Math.sin(aa)} stroke={C.cyan} strokeWidth={5} strokeDasharray="14 12" strokeLinecap="round" opacity={ghost * (0.45 + 0.3 * r('o'))} />;
      })}
    </svg>
  );
};

/* snap: a fast contraction curve used for the hook/payoff */
const snap = (f: number, at: number, dur = 8) => interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: inOut});

/* ---------- 1. HOOK: cutaway-first (even date). Frame 0 = the muscle already pulling the hair up. ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const miss = wf('hook', 'missing'), fur = wf('hook', 'fur');
  const c = [snap(f, 4, 10), snap(f, -8, 14), snap(f, 9, 10)];
  const cam: Cam = {fx: lerp(f, [0, d], [500, 470]), fy: lerp(f, [0, d], [560, 520]), s: lerp(f, [0, d], [1.55, 1.25], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Skin f={f} c={c} ghost={lerp(f, [miss - 2, fur + 4], [0, 1])} /></Focus>
      <Burst f={f} at={4} p={toS(cam, 545, 470)} color={C.coral} />
      <Tag x={0} y={300} center color={C.coral} text="GOOSEBUMP" o={lerp(f, [2, 9], [0, 1])} size={70} />
      <Tag x={0} y={420} center color={C.cyan} text="MISSING FUR?" o={lerp(f, [fur - 4, fur + 4], [0, 1])} size={46} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 2. ZOOM: person's forearm → dive into the skin → follicle + muscle ---------- */
const Arm: React.FC<{f: number; bumps: number}> = ({f, bumps}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5c4b2" /><stop offset="1" stopColor="#c98a7c" /></linearGradient>
    </defs>
    <path d="M-60 640 C200 600 520 590 760 620 C860 632 940 650 1000 700 C1060 760 1060 860 1000 900 C930 950 820 940 760 930 C520 900 220 930 -60 960 Z" fill="url(#arm)" />
    <path d="M-60 640 C200 600 520 590 760 620" stroke="#ffe3d8" strokeWidth={5} fill="none" opacity={0.7} />
    {new Array(90).fill(0).map((_, k) => {
      const r = (s: string) => random(`arm-${k}-${s}`);
      const x = r('x') * 900, y = 650 + r('y') * 250;
      return (
        <g key={k}>
          <circle cx={x} cy={y} r={3 + 5 * bumps} fill="#ffd9cc" opacity={0.25 + 0.5 * bumps} />
          <line x1={x} y1={y} x2={x + 22 * Math.cos(0.4 + bumps)} y2={y - 22 * Math.sin(0.4 + bumps)} stroke="#6b4a3e" strokeWidth={2} opacity={0.7} />
        </g>
      );
    })}
    <circle cx={540} cy={770} r={70 + 6 * Math.sin(f / 5)} fill="none" stroke={C.cyan} strokeWidth={5} />
    <line x1={540} y1={680} x2={540} y2={720} stroke={C.cyan} strokeWidth={5} />
    <line x1={540} y1={820} x2={540} y2={860} stroke={C.cyan} strokeWidth={5} />
  </svg>
);
const Zoom: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const under = wf('zoom', 'under'), fol = wf('zoom', 'follicle'), mus = wf('zoom', 'muscle');
  const dive = lerp(f, [2, under + 14], [0, 1], inOut);
  const armS = 1 + dive * 9;
  const cam: Cam = {fx: lerp(f, [under + 6, fol, mus, d], [520, 440, 520, 530], inOut), fy: lerp(f, [under + 6, fol, mus, d], [620, 760, 640, 640], inOut), s: lerp(f, [under + 6, fol, mus, d], [0.95, 1.35, 1.5, 1.55], inOut)};
  const xo = lerp(f, [under + 2, under + 14], [0, 1]);
  const c = [0, 0, 0];
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <AbsoluteFill style={{transformOrigin: '540px 770px', scale: String(armS), opacity: 1 - xo}}><Arm f={f} bumps={0} /></AbsoluteFill>
      <Tag x={70} y={330} color={C.cyan} text="FOREARM" o={lerp(f, [0, 4, under - 2, under + 4], [1, 1, 1, 0])} size={44} />
      <AbsoluteFill style={{opacity: xo}}>
        <Focus {...cam}><Skin f={f} c={c} /></Focus>
        <Callout p={toS(cam, 440, 760)} lx={110} ly={300} text="FOLLICLE" color={C.skin} o={lerp(f, [fol - 2, fol + 6], [0, 1])} size={46} />
        <Callout p={toS(cam, 600, 600)} lx={980} ly={1260} right text="ARRECTOR PILI" color={C.coral} o={lerp(f, [mus - 2, mus + 6], [0, 1])} size={46} />
        <Tag x={70} y={1170} color={C.coral} text="TINY MUSCLE" o={lerp(f, [mus + 6, mus + 14], [0, 1])} size={40} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 3. TRIGGER: cold / scared / song → sympathetic nerve fires ---------- */
const Snow: React.FC = () => (
  <svg width={90} height={90} viewBox="-45 -45 90 90">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-38} x2={0} y2={38} stroke={C.cyan} strokeWidth={7} strokeLinecap="round" /><polyline points="-12,-30 0,-20 12,-30" stroke={C.cyan} strokeWidth={6} fill="none" /><polyline points="-12,30 0,20 12,30" stroke={C.cyan} strokeWidth={6} fill="none" /></g>)}</svg>
);
const Alert: React.FC = () => (
  <svg width={90} height={90} viewBox="0 0 90 90"><polygon points="45,6 86,82 4,82" fill="none" stroke={C.coral} strokeWidth={7} strokeLinejoin="round" /><line x1={45} y1={32} x2={45} y2={58} stroke={C.coral} strokeWidth={8} strokeLinecap="round" /><circle cx={45} cy={70} r={5} fill={C.coral} /></svg>
);
const Note: React.FC = () => (
  <svg width={90} height={90} viewBox="0 0 90 90"><ellipse cx={28} cy={70} rx={16} ry={12} fill={C.mint} /><ellipse cx={68} cy={60} rx={16} ry={12} fill={C.mint} /><line x1={42} y1={68} x2={42} y2={14} stroke={C.mint} strokeWidth={7} /><line x1={82} y1={58} x2={82} y2={6} stroke={C.mint} strokeWidth={7} /><line x1={42} y1={16} x2={82} y2={8} stroke={C.mint} strokeWidth={10} /></svg>
);
const Chip: React.FC<{x: number; o: number; label: string; color: string; children: React.ReactNode}> = ({x, o, label, color, children}) => (
  <div style={{position: 'absolute', left: x, top: 210, width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: o, scale: String(0.7 + 0.3 * o)}}>
    {children}
    <div style={{fontFamily: sora, fontWeight: 800, fontSize: 42, color, textShadow: `0 0 16px ${color}`}}>{label}</div>
  </div>
);
const Trigger: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cold = wf('trigger', 'cold'), sc = wf('trigger', 'scared'), song = wf('trigger', 'song'), ff = wf('trigger', 'fightorflight'), fire = wf('trigger', 'fire');
  const cam: Cam = {fx: lerp(f, [0, d], [520, 520]), fy: lerp(f, [0, ff, d], [640, 700, 690], inOut), s: lerp(f, [0, ff, d], [1.0, 0.92, 0.95], inOut)};
  const sig = interpolate(f, [ff, fire + 14], [0, 1], clamp);
  const c = [0, 0, 0].map((_, i) => 0.15 * snap(f, fire + 4 + i * 3, 10));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><Skin f={f} c={c} nerve={lerp(f, [ff - 6, ff + 4], [0, 1])} signal={f >= ff ? sig : -1} /></Focus>
      <Chip x={30} o={lerp(f, [cold - 3, cold + 4], [0, 1])} label="COLD" color={C.cyan}><Snow /></Chip>
      <Chip x={390} o={lerp(f, [sc - 3, sc + 4], [0, 1])} label="FEAR" color={C.coral}><Alert /></Chip>
      <Chip x={750} o={lerp(f, [song - 3, song + 4], [0, 1])} label="A SONG" color={C.mint}><Note /></Chip>
      <Callout p={toS(cam, 330, 788)} lx={120} ly={1235} text="FIGHT-OR-FLIGHT NERVE" color={C.mint} o={lerp(f, [ff - 2, ff + 6], [0, 1])} size={42} />
      {[230, 520, 810].map((x, i) => <Burst key={x} f={f} at={fire + 2 + i * 3} p={toS(cam, x + 44, 660)} color={C.mint} />)}
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 4. PAYOFF: one follicle — contracts, yanks, bump; pull wide: a field of bumps ---------- */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const con = wf('payoff', 'contracts'), yank = wf('payoff', 'yanks'), up = wf('payoff', 'upright'), bump = wf('payoff', 'bump');
  const c1 = Math.max(0.25 * snap(f, con, 8), snap(f, yank, 9));
  const c = [snap(f, up + 2, 8), c1, snap(f, up + 6, 8)];
  const cam: Cam = {fx: lerp(f, [0, con, bump - 6, d], [560, 560, 540, 520], inOut), fy: lerp(f, [0, con, bump - 6, d], [620, 600, 560, 560], inOut), s: lerp(f, [0, con, bump - 6, d], [1.9, 2.05, 1.6, 1.05], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Skin f={f} c={c} nerve={0.5} /></Focus>
      <Burst f={f} at={yank + 2} p={toS(cam, 520, 470)} color={C.coral} />
      <Tag x={70} y={300} color={C.coral} text="CONTRACTS" o={lerp(f, [con - 2, con + 4, yank + 10, yank + 16], [0, 1, 1, 0])} size={52} />
      <Tag x={70} y={300} color={C.hair} text="HAIR UPRIGHT" o={lerp(f, [up - 2, up + 4, bump - 6, bump - 2], [0, 1, 1, 0])} size={52} />
      <Tag x={0} y={300} center color={C.coral} text="= GOOSEBUMP" o={lerp(f, [bump - 2, bump + 6], [0, 1])} size={66} />
      <Burst f={f} at={bump} p={toS(cam, 545, 465)} color={C.coral} big />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 5. FUR: an animal coat fluffs (warm) → silhouette looks bigger to a threat ---------- */
const Critter: React.FC<{f: number; puff: number}> = ({f, puff}) => {
  // generic stylised mammal (side view, facing left), fur drawn as spikes whose length grows with puff
  const cx = 560, cy = 820;
  const spikes: string[] = [];
  const N = 120;
  for (let k = 0; k <= N; k++) {
    const t = (k / N) * Math.PI * 2;
    const rx = 250, ry = 150;
    const bx = cx + rx * Math.cos(t), by = cy + ry * Math.sin(t) * (Math.sin(t) > 0 ? 0.75 : 1);
    const len = (k % 2 ? 8 : 26 + 10 * random(`sp${k}`)) * (0.5 + puff * 1.6) * (Math.sin(t) > 0.6 ? 0.3 : 1);
    spikes.push(`${bx + len * Math.cos(t)},${by + len * Math.sin(t)}`);
  }
  const hs = 1 + puff * 0.18;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <g opacity={0.95}>
        <path d={`M${cx + 230} ${cy - 30} C${cx + 330} ${cy - 120} ${cx + 340} ${cy - 260} ${cx + 300 + Math.sin(f / 8) * 10} ${cy - 330}`} stroke={C.bone} strokeWidth={34 + puff * 40} strokeLinecap="round" fill="none" opacity={0.85} />
        {[-170, -60, 60, 170].map((dx) => <rect key={dx} x={cx + dx - 20} y={cy + 40} width={40} height={190} rx={18} fill="#1d3f55" stroke={C.bone} strokeWidth={5} />)}
        <polygon points={spikes.join(' ')} fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
        <g transform={`translate(${cx - 250} ${cy - 120}) scale(${hs})`}>
          <polygon points="-40,-80 -10,-150 20,-80" fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
          <polygon points="20,-80 55,-145 75,-70" fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
          <circle cx={10} cy={0} r={95} fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
          <ellipse cx={-30} cy={-10} rx={16} ry={20} fill={C.amber} />
          <circle cx={-30} cy={-10} r={6} fill="#000" />
        </g>
      </g>
    </svg>
  );
};
const Fur: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fluff = wf('fur', 'fluffs'), warm = wf('fur', 'warm'), big = wf('fur', 'bigger'), threat = wf('fur', 'threat');
  const cut = big - 10;
  const c = [0, 1, 2].map((i) => snap(f, fluff + i * 2, 10));
  const cam: Cam = {fx: 520, fy: lerp(f, [0, cut], [560, 520], inOut), s: lerp(f, [0, cut], [1.05, 1.2], inOut)};
  const show2 = lerp(f, [cut - 4, cut + 4], [0, 1]);
  const puff = snap(f, big - 4, 12);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <AbsoluteFill style={{opacity: 1 - show2}}>
        <Focus {...cam}><Skin f={f} c={c} dense hairLen={260} warm={lerp(f, [warm - 6, warm + 6], [0, 1])} /></Focus>
        <Tag x={70} y={300} color={C.amber} text="ANIMAL COAT" o={lerp(f, [0, 6], [0, 1])} size={50} />
        <Tag x={70} y={410} color={C.coral} text="KEEPS WARM" o={lerp(f, [warm - 3, warm + 5], [0, 1])} size={46} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: show2}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <ellipse cx={560} cy={830} rx={375} ry={225} fill="none" stroke={C.cyan} strokeWidth={4} strokeDasharray="16 12" opacity={0.8 * puff} />
        </svg>
        <AbsoluteFill style={{transformOrigin: '560px 830px', scale: '1.3', translate: `0px ${lerp(f, [cut, d], [0, -20])}px`}}><Critter f={f} puff={puff} /></AbsoluteFill>
        <Tag x={0} y={300} center color={C.amber} text="LOOKS BIGGER" o={lerp(f, [big, big + 6], [0, 1])} size={60} />
        {/* the threat: two eyes in the dark at left */}
        <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [threat - 6, threat + 4], [0, 1])}}>
          <ellipse cx={90} cy={560} rx={22} ry={12} fill={C.coral} /><ellipse cx={160} cy={560} rx={22} ry={12} fill={C.coral} />
        </svg>
      </AbsoluteFill>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

/* ---------- 6. HUMAN: the reflex stayed, the thick fur went — only the bump is left ---------- */
const Human: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const kept = wf('human', 'reflex'), lost = wf('human', 'lost'), bump = wf('human', 'bump');
  const ghost = lerp(f, [0, 4, lost, lost + 14], [0, 1, 1, 0]);
  const c = [snap(f, kept, 8), snap(f, kept + 3, 8), snap(f, kept + 6, 8)];
  const cam: Cam = {fx: lerp(f, [0, d], [520, 520]), fy: lerp(f, [0, d], [520, 540], inOut), s: lerp(f, [0, d], [1.15, 1.3], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Skin f={f} c={c} ghost={ghost} hairLen={110} /></Focus>
      <Tag x={70} y={300} color={C.cyan} text="HUMAN SKIN" o={lerp(f, [0, 6], [0, 1])} size={50} />
      <Tag x={70} y={410} color={C.mint} text="REFLEX: KEPT" o={lerp(f, [kept - 2, kept + 5], [0, 1])} size={44} />
      <Tag x={70} y={510} color={C.cyan} text="THICK FUR: GONE" o={lerp(f, [lost - 2, lost + 5], [0, 1])} size={44} />
      <Burst f={f} at={bump} p={toS(cam, 545, 465)} color={C.coral} />
      <Tag x={0} y={1230} center color={C.coral} text="ALL THAT'S LEFT: THE BUMP" o={lerp(f, [bump - 2, bump + 6], [0, 1])} size={44} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 7. QUESTION: useless? camera dives toward the follicle bulge ---------- */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const maybe = wf('question', 'maybe');
  const cam: Cam = {fx: lerp(f, [0, maybe, d], [520, 480, 470], inOut), fy: lerp(f, [0, maybe, d], [560, 660, 680], inOut), s: lerp(f, [0, maybe, d], [1.3, 1.8, 2.0], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Skin f={f} c={[0.3, 0.3, 0.3]} nerve={0.6} /></Focus>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 96, color: C.bone, textShadow: `0 0 30px ${C.cyan}, 0 6px 0 #000`, opacity: lerp(f, [0, 5], [0, 1])}}>
        USELESS?
        <svg width={520} height={40} style={{position: 'absolute', left: 280, top: 52, overflow: 'visible'}}><line x1={0} y1={20} x2={520 * lerp(f, [maybe - 2, maybe + 8], [0, 1])} y2={20} stroke={C.coral} strokeWidth={14} strokeLinecap="round" /></svg>
      </div>
      <Tag x={0} y={420} center color={C.mint} text="MAYBE NOT" o={lerp(f, [maybe, maybe + 6], [0, 1])} size={56} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 8. MICE: same nerve + muscle → stem cells wake → new hair grows ---------- */
const Mouse: React.FC<{o: number; x: number; y: number}> = ({o, x, y}) => (
  <svg width={240} height={130} viewBox="0 0 240 130" style={{position: 'absolute', left: x, top: y, opacity: o}}>
    <path d="M200 80 C230 70 240 100 210 110" stroke={C.bone} strokeWidth={6} fill="none" />
    <ellipse cx={130} cy={85} rx={75} ry={38} fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
    <ellipse cx={58} cy={72} rx={34} ry={26} fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
    <ellipse cx={72} cy={44} rx={16} ry={18} fill="#1d3f55" stroke={C.bone} strokeWidth={5} />
    <circle cx={42} cy={66} r={5} fill={C.bone} />
    <circle cx={24} cy={78} r={6} fill={C.coral} />
  </svg>
);
const Mice: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nerve = wf('mice', 'nerve'), mus = wf('mice', 'muscle'), wake = wf('mice', 'wake'), stem = wf('mice', 'stem'), grow = wf('mice', 'grow');
  const cam: Cam = {fx: lerp(f, [0, wake, grow, d], [470, 470, 440, 440], inOut), fy: lerp(f, [0, wake, grow, d], [690, 650, 720, 760], inOut), s: lerp(f, [0, wake, grow, d], [2.0, 2.4, 2.0, 1.8], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><Skin f={f} c={[0.3, 0.3, 0.3]} nerve={1} signal={interpolate(f, [nerve - 4, mus + 4], [0, 1], clamp)} stem={lerp(f, [wake - 2, wake + 8], [0, 1])} grow={lerp(f, [grow - 2, d - 4], [0, 1], inOut)} /></Focus>
      <Mouse o={lerp(f, [0, 6], [0, 1])} x={60} y={200} />
      <Tag x={330} y={280} color={C.bone} text="IN MICE" o={lerp(f, [0, 6], [0, 1])} size={52} />
      <Callout p={toS(cam, 404, 680)} lx={980} ly={1250} right text="STEM CELLS" color={C.mint} o={lerp(f, [stem - 2, stem + 6], [0, 1])} size={46} />
      <Tag x={70} y={420} color={C.mint} text="NEW HAIR" o={lerp(f, [grow, grow + 6], [0, 1])} size={46} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 9. QUALIFIER: shown in mice only, so far ---------- */
const Qualifier: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cam: Cam = {fx: lerp(f, [0, d], [440, 480], inOut), fy: lerp(f, [0, d], [760, 640], inOut), s: lerp(f, [0, d], [1.8, 1.25], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}><Skin f={f} c={[0.3, 0.3, 0.3]} nerve={1} stem={1} grow={1} /></Focus>
      <Mouse o={1} x={60} y={200} />
      <Tag x={330} y={280} color={C.amber} text="MICE ONLY, SO FAR" o={lerp(f, [0, 6], [0, 1])} size={48} />
      <Tag x={0} y={1230} center color={C.bone} text="HUMANS: NOT YET SHOWN" o={lerp(f, [8, 16], [0, 1])} size={42} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 10. END: callback to frame 0 — hairs rise into a ghost coat that isn't there ---------- */
const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const g = wf('end', 'goosebump'), fl = wf('end', 'fluffing'), there = wf('end', 'there');
  const c = [snap(f, g - 2, 10), snap(f, g - 6, 12), snap(f, g + 2, 10)];
  const cam: Cam = {fx: lerp(f, [0, d], [500, 480]), fy: lerp(f, [0, d], [560, 500], inOut), s: lerp(f, [0, d], [1.55, 1.2], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Skin f={f} c={c} ghost={lerp(f, [fl - 4, fl + 8, there + 6, there + 24], [0, 1, 1, 0.35])} /></Focus>
      <Burst f={f} at={g} p={toS(cam, 545, 470)} color={C.coral} />
      <Tag x={0} y={1235} center color={C.cyan} text="FUR THAT ISN'T THERE" o={lerp(f, [fl, fl + 8], [0, 1])} size={46} />
      <Doctor o={lerp(f, [0, 8], [0, 1])} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [there, there + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

const TAIL = 1.0;
export const GooseVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={6} map={{hook: Hook, zoom: Zoom, trigger: Trigger, payoff: Payoff, fur: Fur, human: Human, question: Question, mice: Mice, qualifier: Qualifier, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['goosebumps', 'goosebump', 'fur', 'skin', 'follicle', 'muscle', 'cold', 'scared', 'song', 'nerves', 'contracts', 'yanks', 'upright', 'bump', 'warm', 'bigger', 'reflex', 'useless', 'mice', 'stem', 'cells', 'hair']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const gooseFrames = Math.ceil((timing.duration + TAIL) * FPS);
