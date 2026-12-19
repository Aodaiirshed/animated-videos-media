import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderOnion_scenes.json';

/* WonderSynapse 19 Dec 2026 — "Why onions make you cry" (cut cells mix a sulfur compound + enzyme → irritant gas → corneal nerves → reflex tears).
   All story scenes new. HUD helpers (Focus / Tag / Stamp / Doctor) follow the BrainFreeze/Sneeze kit pattern.
   HOOKTEST symptom (odd date): frame 0 = a crying face over a knife mid-cut, gas already rising. Key colour: warm kitchen cream + amber, cyan rim. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', gas: '#ffb36b', tear: '#8fd6ff', cream: '#fff6e8', skin: '#e9b98e', onion: '#d99a3c', flesh: '#fbf1d8', wood: '#b9824e', steel: '#d6e2ea'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- backgrounds + HUD ---------- */
const KitchenBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #fffaf0 0%, #fbe7c8 40%, #e2b07c 100%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.4) % 72)} x2={W} y2={i * 72 + ((f * 0.4) % 72)} stroke="#2a8c94" strokeWidth={1.5} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#2a8c94" strokeWidth={1.5} />)}
    </svg>
  </AbsoluteFill>
);
const LabBg: React.FC<{f: number; tint?: string}> = ({f, tint = C.cyan}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #1a5f7e 0%, ${C.ink} 50%, ${C.bg} 90%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.09}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 860, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const camAt = (f: number, keys: [number, Cam][]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, A] = keys[i], [b, B] = keys[i + 1];
    if (f <= b) {
      const t = inOut(Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a))));
      return {fx: A.fx + (B.fx - A.fx) * t, fy: A.fy + (B.fy - A.fy) * t, s: A.s + (B.s - A.s) * t};
    }
  }
  return keys[keys.length - 1][1];
};
const Tag: React.FC<{y: number; color: string; text: string; o: number; size?: number}> = ({y, color, text, o, size = 64}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o, pointerEvents: 'none'}}>
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(6,18,31,0.88)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 130, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 5], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 6, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 34px ${color}, 0 8px 0 #000`}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 96, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 48, lineHeight: 1.2, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.93)', border: `4px solid ${C.coral}`, opacity: o}}>
    Eye pain or irritation that won't go away?<br /><span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- KITCHEN: the cook (Face rig), board, onion, knife, gas ---------- */
const FX = 540, FY = 820, FS = 640;
const fk = FS / 200;
const EYES: [number, number][] = [[FX - 36 * fk, FY - 6 * fk], [FX + 36 * fk, FY - 6 * fk]];
const BOARD_Y = 1330; // top surface of the chopping board
const ONION: [number, number] = [470, 1270]; // centre of the cut half onion
const HalfOnion: React.FC<{x: number; y: number; r?: number; slices?: number}> = ({x, y, r = 150, slices = 0}) => (
  <g>
    {/* skin dome (cut face up, seen at an angle) */}
    <path d={`M${x - r} ${y} C${x - r} ${y + r * 0.75} ${x + r} ${y + r * 0.75} ${x + r} ${y} Z`} fill={C.onion} stroke="#8a5a1e" strokeWidth={5} />
    <path d={`M${x - r * 0.6} ${y + r * 0.1} C${x - r * 0.5} ${y + r * 0.5} ${x - r * 0.1} ${y + r * 0.6} ${x + r * 0.2} ${y + r * 0.62}`} fill="none" stroke="#f2c77a" strokeWidth={5} opacity={0.6} />
    {/* cut face with rings */}
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill={C.flesh} stroke="#c9a35a" strokeWidth={5} />
    {[0.8, 0.6, 0.4, 0.2].map((k) => <ellipse key={k} cx={x} cy={y} rx={r * k} ry={r * 0.32 * k} fill="none" stroke="#e6cf96" strokeWidth={4} />)}
    {new Array(slices).fill(0).map((_, i) => <line key={i} x1={x + r * 0.55 - i * 34} y1={y - r * 0.28} x2={x + r * 0.55 - i * 34} y2={y + r * 0.3} stroke="#d8b46a" strokeWidth={4} />)}
  </g>
);
const WholeOnion: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 110, rot = 0}) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <path d={`M${x} ${y - r * 1.25} C${x + r * 0.2} ${y - r * 0.9} ${x + r * 1.05} ${y - r * 0.7} ${x + r} ${y} C${x + r * 0.95} ${y + r * 0.85} ${x - r * 0.95} ${y + r * 0.85} ${x - r} ${y} C${x - r * 1.05} ${y - r * 0.7} ${x - r * 0.2} ${y - r * 0.9} ${x} ${y - r * 1.25} Z`} fill={C.onion} stroke="#8a5a1e" strokeWidth={5} />
    {[-0.5, 0, 0.5].map((k) => <path key={k} d={`M${x} ${y - r * 1.15} C${x + k * r * 1.2} ${y - r * 0.4} ${x + k * r * 1.2} ${y + r * 0.4} ${x} ${y + r * 0.68}`} fill="none" stroke="#a8702a" strokeWidth={3} opacity={0.6} />)}
    <path d={`M${x - r * 0.55} ${y - r * 0.35} C${x - r * 0.62} ${y} ${x - r * 0.45} ${y + r * 0.35} ${x - r * 0.25} ${y + r * 0.45}`} fill="none" stroke="#f2c77a" strokeWidth={6} opacity={0.6} />
  </g>
);
const Knife: React.FC<{x: number; y: number; rot?: number; dull?: boolean}> = ({x, y, rot = 0, dull = false}) => (
  // (x, y) = point on the cutting edge that touches the onion; blade extends to the right into the handle
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M-60 0 L300 0 L300 -110 C160 -110 20 -80 -60 0 Z" fill={dull ? '#a9b4bb' : C.steel} stroke="#5d6b75" strokeWidth={5} />
    <path d="M-40 -6 L290 -6" stroke="#ffffff" strokeWidth={dull ? 2 : 6} opacity={dull ? 0.3 : 0.9} />
    <rect x={300} y={-104} width={220} height={78} rx={22} fill="#2c2f3a" stroke="#14161c" strokeWidth={5} />
    {[360, 420, 480].map((r) => <circle key={r} cx={r} cy={-65} r={7} fill="#c7ccd6" />)}
  </g>
);
/* rising gas wisps from (x0,y0) toward a target; amount 0..1 */
const Wisps: React.FC<{f: number; from: [number, number]; to: [number, number][]; amount: number; n?: number; seed?: string; size?: number}> = ({f, from, to, amount, n = 26, seed = 'w', size = 1}) => {
  if (amount <= 0) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs><filter id={'wb' + seed}><feGaussianBlur stdDeviation="6" /></filter></defs>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${i}${k}`);
        if (r('on') > amount) return null;
        const u = (r('u') + f * 0.012 * (0.7 + r('s'))) % 1;
        const [tx, ty] = to[i % to.length];
        const x = from[0] + (r('x') - 0.5) * 160 * (1 - u * 0.85) + (tx - from[0]) * u + Math.sin(f / 9 + i) * 26 * (1 - u * 0.8);
        const y = from[1] + (ty - from[1]) * u;
        const rad = (14 + r('z') * 20) * (0.6 + u * 0.7) * size;
        const o = Math.min(1, u * 5) * (1 - Math.max(0, u - 0.92) / 0.08);
        return (
          <g key={i} opacity={o * 0.9}>
            <circle cx={x} cy={y} r={rad * 1.6} fill={C.gas} opacity={0.35} filter={`url(#wb${seed})`} />
            <circle cx={x} cy={y} r={rad * 0.55} fill="#ff9a5a" stroke="#fff3e0" strokeWidth={2} />
          </g>
        );
      })}
    </svg>
  );
};
const Cook: React.FC<{f: number; expr: any; to?: any; t?: number; params?: any; tilt?: number}> = ({expr, to, t = 0, params, tilt = 0}) => (
  <Face x={FX} y={FY} size={FS} hair="curly" hairColor="#2b1d12" skin={C.skin} rim={C.cyan} shirt="#2f5d6e" expression={expr} to={to} t={t} params={params} tilt={tilt} seed={5} />
);
const STING = {browY: -0.4, browTilt: 0.85, lid: 0.16, lower: 0.75, mouthOpen: 0.22, smile: -0.6, teeth: 0.6, sweat: 0.2, tear: 1, blush: 0.55};
const Board: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <rect x={90} y={BOARD_Y} width={900} height={150} rx={30} fill={C.wood} stroke="#7a4f27" strokeWidth={6} />
    <rect x={90} y={BOARD_Y} width={900} height={30} rx={14} fill="#d39c64" />
    {[200, 380, 610, 820].map((x) => <path key={x} d={`M${x} ${BOARD_Y + 50} q60 20 130 0`} stroke="#8f6035" strokeWidth={3} fill="none" opacity={0.5} />)}
  </svg>
);

/* ===== 1. HOOK — symptom first: crying over a half-cut onion; whole onion = nothing, cut = gas ===== */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const whole = wf('hook', 'whole'), cut = wf('hook', 'cut'), cry = wf('hook', 'cry');
  // knife: down on frame 0 (mid-chop), lifts, chops again on "cut"
  const chop = (at: number) => interpolate(f, [at - 8, at - 2, at, at + 6], [0, 1, 1, 0], clamp);
  const lift = f < cut - 8 ? lerp(f, [0, 10], [0, 1]) * (1 - lerp(f, [cut - 14, cut - 8], [0, 1])) : 1 - chop(cut);
  const kY = ONION[1] - 46 - 150 * Math.max(0, Math.min(1, lift));
  const gasAmt = 0.55 + 0.45 * lerp(f, [cut, cut + 12], [0, 1]);
  const squeeze = lerp(f, [cry - 6, cry + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <KitchenBg f={f} />
      <KeyLight cy={740} strength={0.35} color="255,250,235" />
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Hit f={f} at={cut} amp={14} zoom={0.05}>
          <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.02, 1.09], inOut)), transformOrigin: '50% 55%'}}>
            <Cook f={f} expr="pain" params={{...STING, lid: 0.2 - 0.12 * squeeze, tear: 0.7 + 0.3 * squeeze}} tilt={-3 + Math.sin(f / 5) * 1.5} />
            <Board />
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
              <HalfOnion x={ONION[0]} y={ONION[1]} r={150} slices={f >= cut ? 4 : 3} />
              <g opacity={lerp(f, [whole - 2, whole + 6], [0, 1])} transform={`translate(0 ${lerp(f, [whole - 2, whole + 8], [-60, 0])})`}>
                <WholeOnion x={860} y={BOARD_Y - 92} r={92} rot={8} />
              </g>
              <Knife x={ONION[0] + 70} y={kY} rot={-4} />
            </svg>
            <Wisps f={f + 40} from={[ONION[0], ONION[1] - 40]} to={EYES} amount={gasAmt} n={30} seed="h" />
            {/* the whole onion makes nothing: a clean mint check */}
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [whole + 4, whole + 10], [0, 1])}}>
              <circle cx={860} cy={BOARD_Y - 250} r={44} fill="rgba(6,18,31,0.85)" stroke={C.mint} strokeWidth={6} />
              <path d={`M838 ${BOARD_Y - 250} l16 16 l28 -32`} fill="none" stroke={C.mint} strokeWidth={9} strokeLinecap="round" />
            </svg>
          </div>
        </Hit>
      </Hit>
      <HookTitle words={['WHY', 'ONIONS', 'MAKE', 'TEARS']} f={f} y={170} size={98} gap={8} accentWords={[3]} accent={C.coral} color="#ffffff" />
      <Flash f={f} at={cut} color="#fff3dc" peak={0.35} dur={5} />
    </AbsoluteFill>
  );
};

/* ---------- CELLS: onion tissue under the blade (elongated epidermis-like cells) ---------- */
const CW = 230, CH = 96;
const cells: {x: number; y: number; i: number}[] = [];
for (let r = 0; r < 14; r++) for (let c = -1; c < 6; c++) cells.push({x: c * CW + (r % 2 ? CW / 2 : 0) + 40, y: 560 + r * CH, i: r * 10 + c});
const CUT_X = 540; // blade path (vertical) in cell space
/* burst: 0..1 how far the blade has gone down (cells above that y near CUT_X are opened); spill 0..1; mix 0..1 (pairs meet); react 0..1 (turn into gas) */
const CellField: React.FC<{f: number; bladeY: number; spill: number; mix: number; react: number; showBlade?: boolean; hi?: number}> = ({f, bladeY, spill, mix, react, showBlade = true, hi = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
    <defs><filter id="cb8"><feGaussianBlur stdDeviation="8" /></filter></defs>
    {cells.map((c) => {
      const near = Math.abs(c.x + CW / 2 - CUT_X) < CW * 0.75;
      const open = near && c.y + CH / 2 < bladeY;
      const r = (k: string) => random(`c${c.i}${k}`);
      const sacX = c.x + CW * (0.3 + r('sx') * 0.4), sacY = c.y + CH / 2;
      const highlight = !open && hi > 0 && Math.abs(c.x + CW / 2 - (CUT_X + CW * 1.25)) < CW * 0.6 && Math.abs(c.y + CH / 2 - 1080) < CH;
      return (
        <g key={c.i}>
          <rect x={c.x + 4} y={c.y + 4} width={CW - 8} height={CH - 8} rx={18} fill={open ? 'rgba(255,107,107,0.22)' : highlight ? 'rgba(255,210,122,0.18)' : 'rgba(251,241,216,0.10)'}
            stroke={open ? C.coral : highlight ? C.amber : '#f3e2b8'} strokeWidth={open ? 6 : highlight ? 7 : 4} strokeDasharray={open ? '18 16' : undefined} opacity={open ? 0.6 : 0.9} />
          {/* enzyme sac (cyan) */}
          {!open ? <ellipse cx={sacX} cy={sacY} rx={34} ry={22} fill="rgba(56,225,255,0.35)" stroke={C.cyan} strokeWidth={4} /> : null}
          {!open ? new Array(4).fill(0).map((_, j) => <circle key={j} cx={sacX - 14 + j * 9} cy={sacY + Math.sin(f / 6 + j) * 5} r={4} fill={C.cyan} />) : null}
          {/* sulfur compound (amber) in the rest of the cell */}
          {!open ? new Array(5).fill(0).map((_, j) => {
            const px = c.x + 24 + ((r('a' + j) * (CW - 48) + Math.sin(f / 10 + j) * 6));
            const py = c.y + 22 + r('b' + j) * (CH - 44);
            if (Math.abs(px - sacX) < 42 && Math.abs(py - sacY) < 28) return null;
            return <circle key={'s' + j} cx={px} cy={py} r={6} fill={C.amber} />;
          }) : null}
          {/* opened: contents spill out toward the cut, mix in pairs, then react into gas */}
          {open ? new Array(5).fill(0).map((_, j) => {
            const rj = (k: string) => random(`o${c.i}${j}${k}`);
            const ax = c.x + 24 + rj('a') * (CW - 48), ay = c.y + 22 + rj('b') * (CH - 44);
            const meetX = CUT_X + (rj('m') - 0.5) * 120, meetY = c.y + CH / 2 + (rj('n') - 0.5) * 40;
            const sp = Math.min(1, spill * 1.4 - rj('d') * 0.4);
            const amx = ax + (meetX - 12 - ax) * Math.max(0, sp) * (0.4 + 0.6 * mix);
            const amy = ay + (meetY - ay) * Math.max(0, sp) * (0.4 + 0.6 * mix);
            const cyx = sacX + (meetX + 12 - sacX) * Math.max(0, sp) * (0.4 + 0.6 * mix);
            const cyy = sacY + (meetY - sacY) * Math.max(0, sp) * (0.4 + 0.6 * mix);
            const rise = react * (220 + rj('r') * 380);
            const gx = meetX + Math.sin(f / 7 + j) * 20 * react, gy = meetY - rise;
            return (
              <g key={'o' + j}>
                {react < 1 ? <circle cx={amx} cy={amy} r={10} fill={C.amber} opacity={1 - react} /> : null}
                {react < 1 ? <circle cx={cyx} cy={cyy} r={10} fill={C.cyan} opacity={1 - react} /> : null}
                {react > 0 ? (
                  <g opacity={Math.min(1, react * 3)}>
                    <circle cx={gx} cy={gy} r={30} fill={C.gas} opacity={0.35} filter="url(#cb8)" />
                    <circle cx={gx} cy={gy} r={13} fill="#ff9a5a" stroke="#fff3e0" strokeWidth={2} />
                  </g>
                ) : null}
              </g>
            );
          }) : null}
        </g>
      );
    })}
    {showBlade ? (
      <g transform={`translate(${CUT_X} ${bladeY})`}>
        <path d="M-26 -1400 L26 -1400 L26 -40 L0 0 L-26 -40 Z" fill={C.steel} stroke="#5d6b75" strokeWidth={5} />
        <path d="M0 0 L0 -1400" stroke="#fff" strokeWidth={5} opacity={0.8} />
      </g>
    ) : null}
  </svg>
);

/* ===== 2. BURST — the camera follows the knife into the onion: the blade bursts cells ===== */
const Burst: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const knife = wf('burst', 'knife'), bursts = wf('burst', 'bursts'), spills = wf('burst', 'spills'), two = wf('burst', 'two'), apart = wf('burst', 'apart');
  const dive = knife + 10; // end of the dive into the cut
  const cam = camAt(f, [[0, {fx: 540, fy: 900, s: 1.0}], [knife, {fx: 540, fy: 1100, s: 1.5}], [dive, {fx: ONION[0] + 60, fy: ONION[1], s: 5.5}]]);
  const iris = lerp(f, [knife + 2, dive + 4], [0, 1]);
  const bladeY = lerp(f, [bursts - 6, spills + 6], [500, 1500], inOut);
  return (
    <AbsoluteFill>
      <KitchenBg f={f} />
      {iris < 1 ? (
        <Focus {...cam}>
          <Cook f={f} expr="pain" params={STING} />
          <Board />
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
            <HalfOnion x={ONION[0]} y={ONION[1]} r={150} slices={4} />
            <Knife x={ONION[0] + 60} y={ONION[1] - 40 - 120 * lerp(f, [0, 8], [1, 0])} rot={-4} />
          </svg>
        </Focus>
      ) : null}
      {/* magnifier iris opens from the blade contact point into the cell view */}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${iris * 1300}px at 540px 860px)`}}>
        <LabBg f={f} tint={C.amber} />
        <Hit f={f} at={bursts} amp={14} zoom={0.04}>
          <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [dive, d], [1.25, 1.05], inOut)), transformOrigin: '540px 1000px'}}>
            <CellField f={f} bladeY={bladeY} spill={lerp(f, [spills - 2, two + 10], [0, 1])} mix={0} react={0} hi={lerp(f, [two, two + 6], [0, 1])} />
          </div>
        </Hit>
      </div>
      <Tag y={240} color={C.coral} text="CELLS BURST" o={lerp(f, [bursts, bursts + 6], [0, 1]) * lerp(f, [two - 6, two], [1, 0])} />
      <Tag y={240} color={C.amber} text="KEPT APART" o={lerp(f, [apart - 6, apart], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 3. MIX — sulfur compound (amber) meets enzyme (cyan): they react → gas ===== */
const Mix: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const meets = wf('mix', 'meets'), react = wf('mix', 'react'), sulfur = wf('mix', 'sulfur'), enzyme = wf('mix', 'enzyme');
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.amber} />
      <Hit f={f} at={react} amp={16} zoom={0.06}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.3, 1.6], inOut)), transformOrigin: `${CUT_X}px 1000px`}}>
          <CellField f={f} bladeY={1500} spill={1} mix={lerp(f, [sulfur, meets + 8], [0, 1])} react={lerp(f, [react, d + 10], [0, 0.55])} showBlade={false} />
        </div>
      </Hit>
      <Flash f={f} at={react} color="#ffe2c4" peak={0.5} />
      <Tag y={240} color={C.amber} text="SULFUR" o={lerp(f, [sulfur, sulfur + 5], [0, 1]) * lerp(f, [enzyme - 5, enzyme], [1, 0])} />
      <Tag y={240} color={C.cyan} text="+ ENZYME" o={lerp(f, [enzyme, enzyme + 5], [0, 1]) * lerp(f, [react - 5, react], [1, 0])} />
      <Stamp f={f} at={react} text="REACT" color={C.gas} y={230} size={140} />
    </AbsoluteFill>
  );
};

/* ===== 4. GAS — one continuous camera travel: from the cut, up with the gas, into the eyes ===== */
const Gas: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const gas = wf('gas', 'gas'), up = wf('gas', 'up'), eyes = wf('gas', 'eyes');
  const cam = camAt(f, [[0, {fx: ONION[0], fy: ONION[1] - 60, s: 2.6}], [up, {fx: 540, fy: 1000, s: 1.15}], [eyes, {fx: EYES[1][0] - 60, fy: EYES[1][1], s: 2.2}], [d, {fx: EYES[1][0] - 40, fy: EYES[1][1], s: 2.6}]]);
  return (
    <AbsoluteFill>
      <KitchenBg f={f} />
      <Focus {...cam}>
        <Cook f={f} expr="pain" params={{...STING, tear: lerp(f, [eyes, eyes + 10], [0.7, 1])}} />
        <Board />
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <HalfOnion x={ONION[0]} y={ONION[1]} r={150} slices={4} />
          <Knife x={ONION[0] + 260} y={ONION[1] - 10} rot={-2} />
        </svg>
        <Wisps f={f + 60} from={[ONION[0], ONION[1] - 40]} to={EYES} amount={1} n={36} seed="g" />
      </Focus>
      <Tag y={150} color={C.gas} text="IRRITANT GAS" o={lerp(f, [gas - 2, gas + 5], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ---------- BIG EYE: front view of the cook's left eye (viewer's right): cornea nerves, tear gland (upper outer), drain (inner corner) ---------- */
const EC: [number, number] = [540, 900];
const BigEye: React.FC<{f: number; gasIn: number; nerve: number; gland: number; flood: number; wash: number; lid?: number}> = ({f, gasIn, nerve, gland, flood, wash, lid = 1}) => {
  const [cx, cy] = EC;
  const ew = 400, eh = 210 * lid;
  const shape = `M${cx - ew} ${cy} Q${cx - 60} ${cy - eh * 1.55} ${cx + ew} ${cy - 20} Q${cx} ${cy + 150 * lid} ${cx - ew} ${cy} Z`;
  const glandC: [number, number] = [cx + 300, cy - 300];
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <clipPath id="eyeclip"><path d={shape} /></clipPath>
        <filter id="eb6"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="eb16"><feGaussianBlur stdDeviation="16" /></filter>
        <radialGradient id="irisG" cx="0.5" cy="0.5" r="0.5"><stop offset="0.35" stopColor="#5a3a1c" /><stop offset="1" stopColor="#2a1a0c" /></radialGradient>
      </defs>
      {/* skin + brow */}
      <rect x={0} y={0} width={W} height={H} fill={C.skin} />
      <ellipse cx={cx} cy={cy} rx={560} ry={420} fill="#f0c7a0" opacity={0.6} filter="url(#eb16)" />
      <path d={`M${cx - 430} ${cy - 330} Q${cx - 50} ${cy - 470} ${cx + 420} ${cy - 360}`} stroke="#2b1d12" strokeWidth={46} fill="none" strokeLinecap="round" />
      {/* nose side at the inner corner (viewer's left) */}
      <path d={`M${cx - 520} ${cy - 220} C${cx - 470} ${cy + 40} ${cx - 520} ${cy + 260} ${cx - 600} ${cy + 380}`} stroke="#c98f65" strokeWidth={16} fill="none" opacity={0.6} />
      {/* tear gland: upper outer, under the brow bone (x-ray) */}
      <g opacity={0.35 + 0.65 * gland}>
        <ellipse cx={glandC[0]} cy={glandC[1]} rx={120} ry={62} fill={`rgba(255,154,168,${0.25 + 0.5 * gland})`} stroke={C.coral} strokeWidth={6} strokeDasharray="14 10" transform={`rotate(-18 ${glandC[0]} ${glandC[1]})`} />
        {gland > 0 ? <ellipse cx={glandC[0]} cy={glandC[1]} rx={150} ry={86} fill={C.coral} opacity={0.35 * gland} filter="url(#eb16)" transform={`rotate(-18 ${glandC[0]} ${glandC[1]})`} /> : null}
        {[-50, 0, 50].map((dx, i) => <path key={i} d={`M${glandC[0] + dx} ${glandC[1] + 50} L${glandC[0] + dx - 30} ${cy - 150}`} stroke={C.coral} strokeWidth={5} opacity={0.7} />)}
        {gland > 0 ? [-50, 0, 50].map((dx, i) => {
          const u = ((f * 0.06 + i * 0.33) % 1);
          return <circle key={'d' + i} cx={glandC[0] + dx - 30 * u} cy={glandC[1] + 50 + (cy - 150 - glandC[1] - 50) * u} r={11} fill={C.tear} opacity={gland} />;
        }) : null}
      </g>
      {/* eyeball */}
      <path d={shape} fill="#fbf7f2" />
      <g clipPath="url(#eyeclip)">
        <path d={shape} fill="none" stroke="#e8b0a8" strokeWidth={40} opacity={0.5 + 0.4 * nerve} />
        <circle cx={cx + 10} cy={cy - 30} r={185} fill="url(#irisG)" />
        <circle cx={cx + 10} cy={cy - 30} r={82} fill="#0d0907" />
        <circle cx={cx + 70} cy={cy - 95} r={34} fill="#fff" opacity={0.9} />
        {/* corneal nerve endings: fine branches across the clear front of the eye */}
        {new Array(9).fill(0).map((_, i) => {
          const a = -Math.PI * 0.95 + i * (Math.PI * 1.9 / 8);
          const x1 = cx + 10 + Math.cos(a) * 250, y1 = cy - 30 + Math.sin(a) * 200;
          const x2 = cx + 10 + Math.cos(a + 0.12) * 120, y2 = cy - 30 + Math.sin(a + 0.12) * 100;
          const lit = nerve * (0.6 + 0.4 * Math.sin(f / 2 + i));
          return (
            <g key={i}>
              <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 20} ${(y1 + y2) / 2 - 20} ${x2} ${y2} M${(x1 + x2) / 2} ${(y1 + y2) / 2} l${Math.cos(a + 1) * 40} ${Math.sin(a + 1) * 40}`} stroke={nerve > 0.05 ? C.coral : C.amber} strokeWidth={4 + 3 * nerve} fill="none" opacity={0.45 + 0.55 * nerve} />
              {nerve > 0.05 ? <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 20} ${(y1 + y2) / 2 - 20} ${x2} ${y2}`} stroke={C.coral} strokeWidth={18} fill="none" opacity={0.35 * lit} filter="url(#eb6)" /> : null}
            </g>
          );
        })}
        {/* tear film flooding across the eye (from the outer-upper side) */}
        {flood > 0 ? <rect x={cx + ew - 2 * ew * flood} y={cy - 320} width={2 * ew * flood + 20} height={640} fill={C.tear} opacity={0.38} /> : null}
        {flood > 0 ? <path d={`M${cx + ew - 2 * ew * flood} ${cy - 320} q-30 320 0 640`} stroke="#d9f3ff" strokeWidth={8} fill="none" opacity={0.8} /> : null}
        {/* gas molecules landing on the eye, then washed toward the inner corner */}
        {new Array(14).fill(0).map((_, i) => {
          const r = (k: string) => random(`eg${i}${k}`);
          const t = Math.max(0, gasIn * 1.4 - r('d') * 0.4);
          if (t <= 0) return null;
          const tx = cx - 300 + r('x') * 600, ty = cy - 120 + r('y') * 200;
          const sx = tx + (r('s') - 0.5) * 200, sy = cy + 380;
          const k = Math.min(1, t);
          const x = sx + (tx - sx) * k - wash * (tx - (cx - ew) + 40) * (0.7 + 0.3 * r('w'));
          const y = sy + (ty - sy) * k + wash * 30;
          return (
            <g key={i} opacity={1 - wash}>
              <circle cx={x} cy={y} r={26} fill={C.gas} opacity={0.35} filter="url(#eb6)" />
              <circle cx={x} cy={y} r={11} fill="#ff9a5a" stroke="#fff3e0" strokeWidth={2} />
            </g>
          );
        })}
      </g>
      {/* lids + lashes */}
      <path d={`M${cx - ew} ${cy} Q${cx - 60} ${cy - eh * 1.55} ${cx + ew} ${cy - 20}`} fill="none" stroke="#3a2416" strokeWidth={14} />
      {new Array(10).fill(0).map((_, i) => {
        const u = 0.1 + i * 0.09, x = (1 - u) * (1 - u) * (cx - ew) + 2 * (1 - u) * u * (cx - 60) + u * u * (cx + ew);
        const y = (1 - u) * (1 - u) * cy + 2 * (1 - u) * u * (cy - eh * 1.55) + u * u * (cy - 20);
        return <path key={i} d={`M${x} ${y} q${10 + i * 3} -40 ${30 + i * 4} -52`} stroke="#2a1a10" strokeWidth={7} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M${cx - ew} ${cy} Q${cx} ${cy + 150 * lid} ${cx + ew} ${cy - 20}`} fill="none" stroke="#b97f5a" strokeWidth={9} />
      {/* overflow: tears spill over the lower lid */}
      {flood > 0.6 ? new Array(3).fill(0).map((_, i) => {
        const u = Math.max(0, ((f * 0.03 + i * 0.37) % 1));
        const x = cx - 120 + i * 140, y = cy + 110 + u * 520;
        return <path key={'t' + i} d={`M${x} ${y} q-16 30 0 42 q16 -12 0 -42 Z`} fill={C.tear} stroke="#4a9cc9" strokeWidth={3} opacity={(flood - 0.6) * 2.5 * (1 - u * 0.6)} />;
      }) : null}
      {/* nerve signal leaving toward the brain (out past the outer corner) */}
      {nerve > 0.2 ? new Array(4).fill(0).map((_, i) => {
        const u = ((f * 0.05 + i * 0.25) % 1);
        return <circle key={'p' + i} cx={cx + 260 + u * 420} cy={cy - 30 - u * 220} r={14} fill={C.coral} opacity={(nerve - 0.2) * (1 - u)} />;
      }) : null}
      {nerve > 0.2 ? <path d={`M${cx + 260} ${cy - 30} L${cx + 680} ${cy - 250}`} stroke={C.coral} strokeWidth={6} strokeDasharray="20 14" opacity={0.6 * nerve} /> : null}
    </svg>
  );
};

/* ===== 5. NERVE — extreme close-up: nerves on the eye's surface flag an irritant ===== */
const Nerve: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nerves = wf('nerve', 'nerves'), sense = wf('nerve', 'sense'), irr = wf('nerve', 'irritant');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <Hit f={f} at={irr} amp={10} zoom={0.04}>
          <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.08], inOut)), transformOrigin: '540px 880px'}}>
            <BigEye f={f} gasIn={lerp(f, [0, sense], [0.2, 1])} nerve={lerp(f, [sense - 4, irr + 4], [0, 1])} gland={0} flood={0} wash={0} lid={lerp(f, [irr, irr + 6], [1, 0.8])} />
          </div>
        </Hit>
      </div>
      <Tag y={1190} color={C.coral} text="NERVE ALARM" o={lerp(f, [irr - 4, irr + 2], [0, 1])} size={70} />
      <Tag y={1190} color={C.amber} text="EYE-SURFACE NERVES" o={lerp(f, [nerves, nerves + 6], [0, 1]) * lerp(f, [irr - 8, irr - 4], [1, 0])} size={58} />
    </AbsoluteFill>
  );
};

/* ===== 6. REVEAL — tear glands flood the eye and wash the gas out (answer at ~55 %) ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const glands = wf('reveal', 'glands'), flood = wf('reveal', 'flood'), wash = wf('reveal', 'wash'), out = wf('reveal', 'out');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.1, 1.01], inOut)), transformOrigin: '540px 880px'}}>
        <BigEye f={f} gasIn={1} nerve={lerp(f, [0, out], [1, 0.2])} gland={lerp(f, [glands - 4, glands + 4], [0, 1])} flood={lerp(f, [flood - 2, wash + 4], [0, 1])} wash={lerp(f, [wash, out + 12], [0, 1])} lid={lerp(f, [0, 8], [0.8, 0.95])} />
      </div>
      <Tag y={1190} color={C.coral} text="TEAR GLAND" o={lerp(f, [glands - 2, glands + 4], [0, 1]) * lerp(f, [wash - 6, wash], [1, 0])} />
      <Tag y={1190} color={C.tear} text="WASHED OUT" o={lerp(f, [wash, wash + 6], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ---------- SOIL: an onion growing in the ground (cutaway) ---------- */
const SOIL_Y = 760;
const Soil: React.FC<{f: number; bite?: number; puff?: number; vx?: number; recoil?: number}> = ({f, bite = 0, puff = 0, vx = -400, recoil = 0}) => {
  const bx = 600, by = 1080; // bulb centre
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="soilG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b4a2e" /><stop offset="1" stopColor="#3b2617" /></linearGradient>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6e2" /><stop offset="1" stopColor="#f6d9a8" /></linearGradient>
        <filter id="sb10"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <rect x={0} y={0} width={W} height={SOIL_Y} fill="url(#skyG)" />
      <rect x={0} y={SOIL_Y} width={W} height={H - SOIL_Y} fill="url(#soilG)" />
      {new Array(40).fill(0).map((_, i) => <circle key={i} cx={random(`st${i}`) * W} cy={SOIL_Y + 40 + random(`su${i}`) * 1000} r={4 + random(`sz${i}`) * 8} fill="#8a6440" opacity={0.6} />)}
      {/* tunnel */}
      <path d={`M-40 1140 C200 1110 380 1150 ${bx - 150} 1130`} stroke="#2a1a0f" strokeWidth={150} fill="none" strokeLinecap="round" opacity={0.7} />
      {/* leaves */}
      {[-40, -10, 22, 50].map((a, i) => <path key={i} d={`M${bx} ${by - 150} C${bx + a * 1.2} ${SOIL_Y - 100} ${bx + a * 3} ${SOIL_Y - 380 - i * 30} ${bx + a * 4 + Math.sin(f / 14 + i) * 10} ${SOIL_Y - 470 - i * 20}`} stroke="#4caf50" strokeWidth={26} fill="none" strokeLinecap="round" />)}
      {/* roots */}
      {new Array(9).fill(0).map((_, i) => <path key={'r' + i} d={`M${bx - 40 + i * 10} ${by + 120} q${(i - 4) * 30} 120 ${(i - 4) * 50} 260`} stroke="#e8d7b0" strokeWidth={6} fill="none" />)}
      {/* bulb */}
      <WholeOnion x={bx} y={by} r={160} />
      {bite > 0 ? <path d={`M${bx - 150} ${by - 40} c40 10 50 40 30 60 c30 10 30 40 0 60 c-10 6 -22 8 -36 6`} fill="#fbf1d8" stroke="#c9a35a" strokeWidth={5} opacity={bite} /> : null}
      {/* defensive gas puff from the bite */}
      {puff > 0 ? new Array(16).fill(0).map((_, i) => {
        const r = (k: string) => random(`pf${i}${k}`);
        const a = Math.PI * (0.7 + r('a') * 0.6);
        const dd = puff * (60 + r('r') * 180);
        const x = bx - 150 + Math.cos(a) * dd, y = by + 20 + Math.sin(a) * dd * 0.8;
        return <g key={'p' + i} opacity={Math.min(1, puff * 2) * (1 - Math.max(0, puff - 0.8) * 2)}><circle cx={x} cy={y} r={34} fill={C.gas} opacity={0.4} filter="url(#sb10)" /><circle cx={x} cy={y} r={13} fill="#ff9a5a" stroke="#fff3e0" strokeWidth={2} /></g>;
      }) : null}
      {/* a burrowing vole (generic) */}
      <g transform={`translate(${vx - recoil * 160} ${1130 - recoil * 20}) rotate(${-recoil * 12})`}>
        <path d="M-260 30 C-320 40 -360 20 -390 -10" stroke="#b08a74" strokeWidth={9} fill="none" strokeLinecap="round" />
        <ellipse cx={-120} cy={0} rx={150} ry={86} fill="#8f7a6a" />
        <ellipse cx={20} cy={-6} rx={84} ry={64} fill="#9c8676" />
        <circle cx={-20} cy={-62} r={30} fill="#7f6a5c" />
        <circle cx={-20} cy={-62} r={16} fill="#e6a4a4" />
        {recoil > 0.2 ? <path d="M30 -26 l18 8 l-18 8" stroke="#111" strokeWidth={6} fill="none" strokeLinecap="round" /> : <circle cx={40} cy={-20} r={10} fill="#111" />}
        <circle cx={100} cy={4} r={12} fill="#e48c8c" />
        {[0, 1, 2].map((i) => <path key={i} d={`M92 ${0 + i * 6} l50 ${-14 + i * 14}`} stroke="#3a2a20" strokeWidth={3} />)}
        <path d={`M78 22 q14 ${8 + 10 * (1 - recoil)} 26 0`} fill="#fff" stroke="#3a2a20" strokeWidth={3} />
      </g>
    </svg>
  );
};

/* ===== 7. QUESTION — why would an onion make a gas at all? (cut to the onion growing in soil) ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const why = wf('question', 'why'), gas = wf('question', 'gas');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.12, 1.0], inOut)), transformOrigin: '600px 1080px'}}>
          <Soil f={f} vx={-420 + lerp(f, [gas - 10, d], [0, 120])} />
        </div>
      </div>
      <Tag y={300} color={C.coral} text="WHY MAKE GAS?" o={lerp(f, [why, why + 6], [0, 1])} size={76} />
    </AbsoluteFill>
  );
};

/* ===== 8. DEFENSE — payoff: something bites in, cells burst, gas puffs, the biter backs off (hedged: "scientists think") ===== */
const Defense: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const think = wf('defense', 'think'), bites = wf('defense', 'bites'), stung = wf('defense', 'stung');
  const approach = lerp(f, [0, bites], [-300, 350], inOut);
  const recoil = lerp(f, [bites + 6, stung + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Hit f={f} at={bites} amp={18} zoom={0.06}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, bites, d], [1.0, 1.25, 1.18], inOut)), transformOrigin: '470px 1100px'}}>
          <Soil f={f} vx={approach} recoil={recoil} bite={lerp(f, [bites, bites + 3], [0, 1])} puff={lerp(f, [bites + 2, d], [0, 1])} />
        </div>
      </Hit>
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Tag y={1200} color={C.mint} text="LIKELY DEFENSE" o={lerp(f, [think, think + 6], [0, 1]) * lerp(f, [stung - 6, stung], [1, 0])} size={70} />
      <Stamp f={f} at={stung} text="STUNG" color={C.gas} y={1180} size={130} />
    </AbsoluteFill>
  );
};

/* ===== 9. LOOP — the consequence you can use: sharp knife = fewer burst cells = less gas (back to the cook) ===== */
const Panel: React.FC<{f: number; x: number; dull: boolean; cut: number; label: string; color: string}> = ({f, x, dull, cut, label, color}) => {
  const bladeY = lerp(f, [cut - 4, cut + 14], [380, 1180], inOut);
  return (
    <div style={{position: 'absolute', left: x, top: 330, width: 500, height: 1000, overflow: 'hidden', borderRadius: 30, border: `6px solid ${color}`, background: C.ink}}>
      <svg width={500} height={1000} style={{position: 'absolute'}}>
        {new Array(8).fill(0).map((_, r) => new Array(3).fill(0).map((__, c) => {
          const cx = c * 180 + (r % 2 ? 90 : 0) - 40, cy = 200 + r * 96;
          const nearCut = Math.abs(cx + 90 - 250) < (dull ? 200 : 60);
          const open = nearCut && cy < bladeY - 260;
          return <rect key={`${r}-${c}`} x={cx + 4} y={cy + 4} width={172} height={88} rx={16} fill={open ? 'rgba(255,107,107,0.15)' : 'rgba(251,241,216,0.1)'} stroke={open ? C.coral : '#f3e2b8'} strokeWidth={4} strokeDasharray={open ? '14 12' : undefined} />;
        }))}
        {/* blade: sharp = thin edge; dull = wide, rounded edge that crushes */}
        <g transform={`translate(250 ${bladeY - 260})`}>
          {dull ? <path d="M-60 -900 L60 -900 L60 -30 Q0 30 -60 -30 Z" fill="#a9b4bb" stroke="#5d6b75" strokeWidth={4} /> : <path d="M-16 -900 L16 -900 L16 -30 L0 0 L-16 -30 Z" fill={C.steel} stroke="#5d6b75" strokeWidth={4} />}
        </g>
      </svg>
      <Wisps f={f} from={[250, 600]} to={[[250, -100], [120, -100], [380, -100]]} amount={lerp(f, [cut + 4, cut + 20], [0, dull ? 1 : 0.22])} n={dull ? 30 : 30} seed={dull ? 'pd' : 'ps'} size={0.8} />
      <div style={{position: 'absolute', top: 24, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 64, color}}>{label}</div>
    </div>
  );
};
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sharp = wf('loop', 'sharp'), bursts = wf('loop', 'bursts'), less = wf('loop', 'less');
  const back = less + 4; // cut back to the cook, calmer
  return (
    <AbsoluteFill>
      <LabBg f={f} />
      <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [back, back + 6], [1, 0])}}>
        <Panel f={f} x={30} dull cut={bursts - 6} label="DULL" color={C.coral} />
        <Panel f={f} x={550} dull={false} cut={sharp} label="SHARP" color={C.mint} />
      </div>
      {f >= back ? (
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [back, back + 6], [0, 1])}}>
          <KitchenBg f={f} />
          <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [back, d], [1.0, 1.05], inOut)), transformOrigin: '50% 55%'}}>
            <Cook f={f} expr="pain" to="relief" t={lerp(f, [back, back + 14], [0, 1])} params={{tear: lerp(f, [back, back + 20], [0.6, 0.15])}} />
            <Board />
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
              <HalfOnion x={ONION[0]} y={ONION[1]} r={150} slices={5} />
              <Knife x={ONION[0] + 70} y={ONION[1] - 46 - 120 * Math.abs(Math.sin((f - back) / 6))} rot={-4} />
            </svg>
            <Wisps f={f} from={[ONION[0], ONION[1] - 40]} to={EYES} amount={0.2} n={20} seed="l" />
          </div>
        </div>
      ) : null}
      <Doctor o={1} />
      <Tag y={1360} color={C.mint} text="FEWER CELLS = LESS GAS" o={lerp(f, [bursts + 6, bursts + 12], [0, 1]) * lerp(f, [back - 4, back], [1, 0])} size={58} />
      <Footer o={lerp(f, [back, back + 10], [0, 0.9])} />
      <Vignette strength={0.2} color="60,40,20" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const OnionVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, burst: Burst, mix: Mix, gas: Gas, nerve: Nerve, reveal: Reveal, question: Question, defense: Defense, loop: Loop}} />
    <Captions words={timing.words} top={1500} active="#ffffff" inactive="#c7d6e8" maxWords={3}
      emph={['onion', 'cry', 'cut', 'knife', 'bursts', 'apart', 'sulfur', 'enzyme', 'react', 'gas', 'eyes', 'nerves', 'irritant', 'tear', 'glands', 'flood', 'wash', 'defense', 'bites', 'stung', 'sharp', 'fewer', 'less']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase'}} />
    <Grain opacity={0.04} />
  </AbsoluteFill>
);
export const onionFrames = Math.ceil((timing.duration + TAIL) * FPS);
