import React from 'react';
import {AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderBruise_scenes.json';

/* WonderSynapse 21 Dec 2026 — "Why bruises turn green" (crushed capillaries leak blood → trapped, deoxygenated = dark purple →
   immune cells (macrophages) swallow the red cells → enzyme (heme oxygenase) splits heme → green biliverdin → yellow bilirubin → brown leftovers → cleared).
   All story scenes new. HUD helpers (Focus / Tag / Stamp / Doctor) follow the BrainFreeze/Onion kit pattern.
   HOOKTEST symptom (odd date): frame 0 = a wincing face + the shin already hitting a table corner, bruise blooming. Key colour: pale mint-white + purple/coral, cyan rim. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a',
  skin: '#e7b38c', skinD: '#c98d66', derm: '#f4b7a8', fat: '#fbe6a6', blood: '#d62b3c', purple: '#4f2a72', bgreen: '#7fa83a', byellow: '#e2c03c', bbrown: '#8a5a2b', wood: '#9a6a3e'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* bruise colour along its life: 0 fresh red, 1 dark purple, 2 green, 3 yellow, 4 brown, 5 gone (skin) */
const bruiseCol = (k: number) => interpolateColors(k, [0, 1, 2, 3, 4, 5], ['#c2384a', C.purple, C.bgreen, C.byellow, C.bbrown, C.skin]);

/* ---------- backgrounds + HUD ---------- */
const ClinicBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #ffffff 0%, #e3fbf2 45%, #a9e3cf 100%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.4) % 72)} x2={W} y2={i * 72 + ((f * 0.4) % 72)} stroke="#1f8a7a" strokeWidth={1.5} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#1f8a7a" strokeWidth={1.5} />)}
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
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 50, right: 50, top: 96, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 46, lineHeight: 1.2, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.93)', border: `4px solid ${C.coral}`, opacity: o}}>
    Bruises with no clear cause, or lasting 2+ weeks?<br /><span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#0f6f86', letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- OUTSIDE: wincing face + side view of the lower leg (shin) + table corner ---------- */
const FX = 540, FY = 520, FS = 540;
const SHIN_Y = 1210; // shin front edge (top of the leg band)
const BX = 520; // bruise centre x on the shin
const Person: React.FC<{expr: any; to?: any; t?: number; params?: any; tilt?: number; gaze?: [number, number]}> = ({expr, to, t = 0, params, tilt = 0, gaze}) => (
  <Face x={FX} y={FY} size={FS} hair="bun" hairColor="#3a2414" skin={C.skin} rim={C.cyan} shirt="#2f6e8e" expression={expr} to={to} t={t} params={params} tilt={tilt} gaze={gaze} seed={7} />
);
/* Leg: knee at left, ankle/foot at right; shin bone line along the top edge (tibia is right under the skin there) */
const Leg: React.FC<{f: number; col: number; size: number; dent?: number; table?: number; glow?: number}> = ({f, col, size, dent = 0, table = 0, glow = 0}) => {
  const top = SHIN_Y, bot = SHIN_Y + 230;
  const c = bruiseCol(col);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="lb18"><feGaussianBlur stdDeviation="18" /></filter>
        <filter id="lb8"><feGaussianBlur stdDeviation="8" /></filter>
        <linearGradient id="legG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2c4a0" /><stop offset="1" stopColor={C.skinD} /></linearGradient>
      </defs>
      {/* shorts (dark, ends at the knee, left), knee cap, leg, sneaker (right) */}
      <path d={`M-40 ${top - 70} L150 ${top - 50} L175 ${bot + 40} L-40 ${bot + 60} Z`} fill="#30364a" stroke="#1b1f2c" strokeWidth={6} />
      <path d={`M150 ${top - 14} Q${BX} ${top - 30 + dent * 26} 860 ${top + 20} L880 ${top + 60} L880 ${bot - 50} Q600 ${bot + 20} 160 ${bot + 20} Z`} fill="url(#legG)" stroke="#a06a46" strokeWidth={5} />
      <ellipse cx={205} cy={top + 70} rx={58} ry={74} fill="#f6caa8" opacity={0.8} />
      <path d={`M240 ${top + 8} Q${BX} ${top - 8} 840 ${top + 34}`} stroke="#d9a07c" strokeWidth={6} fill="none" opacity={0.7} />
      {/* sneaker */}
      <path d={`M850 ${top + 10} L930 ${top - 10} C990 ${top - 20} 1010 ${top + 40} 1030 ${top + 80} C1080 ${top + 110} 1110 ${top + 140} 1110 ${bot - 10} L850 ${bot - 10} Z`} fill="#ffffff" stroke="#5d6b75" strokeWidth={6} />
      <rect x={840} y={bot - 34} width={290} height={34} rx={14} fill="#38e1ff" stroke="#1f7f99" strokeWidth={4} />
      {[0, 1, 2].map((i) => <line key={i} x1={900 + i * 36} y1={top + 30 + i * 18} x2={950 + i * 36} y2={top + 22 + i * 18} stroke="#5d6b75" strokeWidth={6} strokeLinecap="round" />)}
      {/* bruise patch: soft blob + darker core */}
      {size > 0 ? (
        <g>
          <ellipse cx={BX} cy={top + 70} rx={150 * size} ry={70 * size} fill={c} opacity={0.55} filter="url(#lb18)" />
          <ellipse cx={BX + 10} cy={top + 66} rx={95 * size} ry={44 * size} fill={c} opacity={0.75} filter="url(#lb8)" />
          {glow > 0 ? <ellipse cx={BX} cy={top + 70} rx={190} ry={100} fill="none" stroke={C.mint} strokeWidth={7} strokeDasharray="18 12" opacity={glow} /> : null}
        </g>
      ) : null}
      {/* coffee table: slab with thickness, its front corner meeting the shin */}
      {table > 0 ? (
        <g opacity={Math.min(1, table * 3)}>
          <path d={`M${BX - 30} ${top - 200} L1120 ${top - 200} L1120 ${top - 330} L${BX + 90} ${top - 330} Z`} fill="#c99560" stroke="#5d3a1c" strokeWidth={6} />
          <path d={`M${BX - 30} ${top - 200} L1120 ${top - 200} L1120 ${top - 40 + dent * 20} L${BX - 30} ${top - 40 + dent * 20} Z`} fill={C.wood} stroke="#5d3a1c" strokeWidth={6} />
          <path d={`M${BX - 30} ${top - 200} L${BX + 90} ${top - 330}`} stroke="#5d3a1c" strokeWidth={6} />
        </g>
      ) : null}
      {/* impact ring */}
      {dent > 0.1 ? <circle cx={BX} cy={top - 10} r={40 + 120 * (1 - dent)} fill="none" stroke={C.coral} strokeWidth={8} opacity={dent * 0.8} /> : null}
    </svg>
  );
};

/* ===== 1. HOOK — symptom first: the knock lands on frame 0, the face winces, a time sweep turns the patch green ===== */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const later = wf('hook', 'later'), green = wf('hook', 'green');
  const dent = interpolate(f, [0, 3, 10], [1, 1, 0], clamp);
  const col = interpolate(f, [0, 8, later, green], [0.25, 0.7, 1, 2], clamp);
  const sweep = lerp(f, [later - 4, green + 4], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <ClinicBg f={f} />
      <KeyLight cy={700} strength={0.3} color="255,255,250" />
      <Hit f={f} at={0} amp={14} zoom={0.06}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.03, 1.1], inOut)), transformOrigin: `${BX}px 1000px`}}>
          <Person expr="pain" to="shock" t={lerp(f, [green - 6, green + 4], [0, 1])} params={{sweat: 0.3}} tilt={-4 + Math.sin(f / 5) * 1.2} gaze={[0.05, 0.9]} />
          <Leg f={f} col={col} size={lerp(f, [0, 10], [0.8, 1.05])} dent={dent} table={interpolate(f, [0, 14, 22], [1, 1, 0], clamp)} glow={lerp(f, [green, green + 6], [0, 0.9])} />
          {/* time sweep: sun/moon arcs passing over the leg = days going by (no numbers) */}
          {sweep > 0 && sweep < 1 ? (
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
              {[0, 1, 2].map((i) => {
                const u = Math.min(1, Math.max(0, sweep * 1.6 - i * 0.3));
                const a = Math.PI * (1 - u);
                return <circle key={i} cx={BX + Math.cos(a) * 360} cy={SHIN_Y - 40 - Math.sin(a) * 200} r={26} fill={i % 2 ? '#b9c8ff' : C.amber} stroke="#fff" strokeWidth={4} opacity={u > 0 && u < 1 ? 1 : 0} />;
              })}
            </svg>
          ) : null}
        </div>
      </Hit>
      <HookTitle words={['WHY', 'BRUISES', 'TURN', 'GREEN']} f={f} y={150} size={104} gap={6} accentWords={[3]} accent={C.bgreen} color="#ffffff" />
      <Flash f={f} at={0} color="#ffffff" peak={0.25} dur={4} />
    </AbsoluteFill>
  );
};

/* ---------- INSIDE: skin cross-section under the knock (epidermis / dermis with capillaries / fat) ---------- */
const S_TOP = 470; // skin surface
const POOL: [number, number] = [540, 860];
const RBC = new Array(46).fill(0).map((_, i) => {
  const r = (k: string) => random(`rbc${i}${k}`);
  const a = r('a') * Math.PI * 2, rr = Math.sqrt(r('r'));
  return {i, x: POOL[0] + Math.cos(a) * rr * 300, y: POOL[1] + Math.sin(a) * rr * 120, rot: r('t') * 180, mac: Math.floor(r('m') * 4), d: r('d')};
});
const MACS: [number, number][] = [[330, 800], [760, 790], [460, 960], [650, 970]];
const MAC_FROM: [number, number][] = [[-160, 760], [1240, 760], [-160, 1060], [1240, 1060]];
const Disc: React.FC<{x: number; y: number; rot: number; col: string; s?: number}> = ({x, y, rot, col, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={26} ry={20} fill={col} stroke="#00000055" strokeWidth={2} />
    <ellipse rx={12} ry={8} fill="#00000033" />
  </g>
);
type SecP = {f: number; crush?: number; leak?: number; dark?: number; o2?: number; mac?: number; eat?: number; inner?: number};
/* inner: colour state inside the immune cells (2 green, 3 yellow, 4 brown) */
const Section: React.FC<SecP> = ({f, crush = 0, leak = 0, dark = 0, o2 = 0, mac = 0, eat = 0, inner = 1}) => {
  const dentY = 70 * crush;
  const surf = (x: number) => S_TOP + dentY * Math.exp(-((x - 540) ** 2) / (2 * 170 ** 2));
  const surfPath = (dy: number) => new Array(28).fill(0).map((_, i) => { const x = -40 + i * 43; return `${i ? 'L' : 'M'}${x} ${surf(x) + dy}`; }).join(' ');
  const discCol = interpolateColors(dark, [0, 1], [C.blood, C.purple]);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="sb6"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="sb20"><feGaussianBlur stdDeviation="20" /></filter>
      </defs>
      {/* layers */}
      <path d={`${surfPath(0)} L1120 1400 L-40 1400 Z`} fill={C.derm} />
      <path d={`${surfPath(0)} L1120 ${S_TOP + 70} L-40 ${S_TOP + 70} Z`} fill="#e9a07f" opacity={0.95} />
      <path d={surfPath(0)} stroke="#a85f3e" strokeWidth={8} fill="none" />
      <rect x={-40} y={1150} width={1160} height={500} fill={C.fat} />
      {new Array(9).fill(0).map((_, i) => <ellipse key={i} cx={-20 + i * 140} cy={1240 + (i % 2) * 60} rx={70} ry={52} fill="none" stroke="#e8c870" strokeWidth={5} />)}
      {/* capillaries: two wavy tubes; broken around x=540 when crushed */}
      {[760, 940].map((y, j) => {
        const broken = leak > 0;
        const gap = broken ? 70 + 30 * j : 0;
        const tube = (x0: number, x1: number) => `M${x0} ${y + Math.sin(x0 / 90 + j) * 16} ${new Array(12).fill(0).map((_, k) => { const x = x0 + ((x1 - x0) * (k + 1)) / 12; return `L${x} ${y + Math.sin(x / 90 + j) * 16 + (Math.abs(x - 540) < 200 ? crush * 26 : 0)}`; }).join(' ')}`;
        return (
          <g key={y}>
            <path d={tube(-40, 540 - gap)} stroke="#b3263a" strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.85} />
            <path d={tube(540 + gap, 1120)} stroke="#b3263a" strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.85} />
            <path d={tube(-40, 540 - gap)} stroke="#f37a86" strokeWidth={30} fill="none" strokeLinecap="round" />
            <path d={tube(540 + gap, 1120)} stroke="#f37a86" strokeWidth={30} fill="none" strokeLinecap="round" />
            {/* flowing cells inside the tubes (stop flowing once broken) */}
            {new Array(9).fill(0).map((_, k) => {
              const x = ((k * 130 + f * (broken ? 0.6 : 5)) % 1200) - 60;
              if (broken && Math.abs(x - 540) < gap + 20) return null;
              return <Disc key={k} x={x} y={y + Math.sin(x / 90 + j) * 16 + (Math.abs(x - 540) < 200 ? crush * 26 : 0)} rot={90} col={C.blood} s={0.6} />;
            })}
          </g>
        );
      })}
      {/* leaked pool */}
      {leak > 0 ? <ellipse cx={POOL[0]} cy={POOL[1]} rx={330 * leak} ry={150 * leak} fill={discCol} opacity={0.22 * (1 - eat)} filter="url(#sb20)" /> : null}
      {RBC.map((b) => {
        const t = Math.max(0, Math.min(1, leak * 1.5 - b.d * 0.5));
        if (t <= 0) return null;
        const sx = 540 + (b.x - 540) * 0.15, sy = b.y < 860 ? 760 : 940;
        let x = sx + (b.x - sx) * t + Math.sin(f / 13 + b.i) * 4, y = sy + (b.y - sy) * t;
        const e = Math.max(0, Math.min(1, eat * 1.6 - b.d * 0.6));
        const [mx, my] = MACS[b.mac];
        x = x + (mx - x) * e; y = y + (my - y) * e;
        return <Disc key={b.i} x={x} y={y} rot={b.rot + f * 0.5} col={discCol} s={1 - 0.75 * e} />;
      })}
      {/* oxygen leaving (small cyan O2 bubbles drifting off the pooled cells) */}
      {o2 > 0 && o2 < 1 ? new Array(14).fill(0).map((_, i) => {
        const r = (k: string) => random(`o2${i}${k}`);
        const u = Math.min(1, Math.max(0, o2 * 1.5 - r('d') * 0.5));
        const x = POOL[0] + (r('x') - 0.5) * 520 + (r('x') - 0.5) * 300 * u, y = POOL[1] + (r('y') - 0.5) * 200 - u * 260;
        return <g key={i} opacity={u > 0 ? 1 - u : 0}><circle cx={x} cy={y} r={16} fill="none" stroke={C.cyan} strokeWidth={5} /><circle cx={x + 14} cy={y - 6} r={12} fill="none" stroke={C.cyan} strokeWidth={5} /></g>;
      }) : null}
      {/* immune cells (macrophages): crawl in from the sides, wobbly membranes with pseudopods */}
      {mac > 0 ? MACS.map(([mx, my], i) => {
        const [sx, sy] = MAC_FROM[i];
        const u = Math.max(0, Math.min(1, mac * 1.4 - i * 0.12));
        const x = sx + (mx - sx) * inOut(u), y = sy + (my - sy) * inOut(u);
        const fill = inner <= 1 ? 'rgba(92,242,181,0.30)' : interpolateColors(inner, [1, 2, 3, 4], ['rgba(92,242,181,0.30)', 'rgba(127,168,58,0.75)', 'rgba(226,192,60,0.75)', 'rgba(138,90,43,0.7)']);
        const pts = new Array(16).fill(0).map((_, k) => {
          const a = (k / 16) * Math.PI * 2;
          const rr = 118 + Math.sin(a * 3 + f / 8 + i) * 16 + (k % 5 === 0 ? 26 * Math.sin(f / 10 + i) : 0);
          return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.86];
        });
        const dPath = pts.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ') + ' Z';
        return (
          <g key={i}>
            <path d={dPath} fill={fill} stroke={C.mint} strokeWidth={7} strokeLinejoin="round" />
            <ellipse cx={x - 30} cy={y - 16} rx={38} ry={28} fill="#2b7a6a" opacity={0.75} />
          </g>
        );
      }) : null}
    </svg>
  );
};

/* ===== 2. CRUSH — one camera travel from the shin into the skin: the corner crushes capillaries, blood leaks ===== */
const Crush: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const crushes = wf('crush', 'crushes'), vessels = wf('crush', 'vessels'), leaks = wf('crush', 'leaks');
  const iris = lerp(f, [0, 12], [0, 1]);
  const cam = camAt(f, [[0, {fx: BX, fy: SHIN_Y + 40, s: 1.2}], [12, {fx: BX, fy: SHIN_Y + 60, s: 3.2}]]);
  return (
    <AbsoluteFill>
      {iris < 1 ? (
        <AbsoluteFill>
          <ClinicBg f={f} />
          <Focus {...cam}><Leg f={f} col={0.6} size={0.9} /></Focus>
        </AbsoluteFill>
      ) : null}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${iris * 1300}px at 540px 880px)`}}>
        <LabBg f={f} tint={C.coral} />
        <Hit f={f} at={crushes} amp={16} zoom={0.05}>
          <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.08, 1.0], inOut)), transformOrigin: '540px 860px'}}>
            <Section f={f} crush={interpolate(f, [crushes - 4, crushes, crushes + 14], [0, 1, 0.25], clamp)} leak={lerp(f, [crushes + 4, d], [0, 1])} />
            {/* the table corner pressing in */}
            <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
              <path d={`M300 ${-60 + 400 * interpolate(f, [crushes - 6, crushes, crushes + 14], [0, 1, 0.3], clamp)} L540 ${80 + 460 * interpolate(f, [crushes - 6, crushes, crushes + 14], [0, 1, 0.3], clamp)} L780 ${-60 + 400 * interpolate(f, [crushes - 6, crushes, crushes + 14], [0, 1, 0.3], clamp)} L780 -400 L300 -400 Z`} fill={C.wood} stroke="#5d3a1c" strokeWidth={6} opacity={lerp(f, [crushes - 10, crushes - 4], [0, 1])} />
            </svg>
          </div>
        </Hit>
      </div>
      <Flash f={f} at={crushes} color="#ffd6d6" peak={0.35} dur={5} />
      <Tag y={1370} color={C.coral} text="TINY VESSELS BREAK" o={lerp(f, [vessels + 2, vessels + 8], [0, 1]) * lerp(f, [leaks + 10, leaks + 16], [1, 0])} size={60} />
      <Tag y={1370} color={C.coral} text="BLOOD LEAKS OUT" o={lerp(f, [leaks + 16, leaks + 22], [0, 1])} size={60} />
    </AbsoluteFill>
  );
};

/* ===== 3. TRAPPED — the skin holds; oxygen leaves the pooled cells and they darken; pull back: dark purple on the shin ===== */
const Trapped: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const broken = wf('trapped', 'broken'), oxygen = wf('trapped', 'oxygen'), purple = wf('trapped', 'purple');
  const out = purple + 2; // pull back to the shin
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [out, out + 8], [1, 0])}}>
        <LabBg f={f} tint={C.coral} />
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, out + 8], [1.0, 0.82], inOut)), transformOrigin: '540px 860px'}}>
          <Section f={f} crush={0.25} leak={1} dark={lerp(f, [oxygen - 2, purple + 4], [0, 1])} o2={lerp(f, [oxygen - 4, purple + 6], [0, 1])} />
          {/* intact skin surface: a mint seal line */}
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [broken - 8, broken], [0, 1]) * lerp(f, [oxygen - 6, oxygen], [1, 0.35])}}>
            <path d={`M-40 ${S_TOP + 18} Q540 ${S_TOP + 60} 1120 ${S_TOP + 18}`} stroke={C.mint} strokeWidth={14} fill="none" strokeDasharray="40 18" />
          </svg>
        </div>
      </div>
      {f >= out ? (
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [out, out + 8], [0, 1])}}>
          <ClinicBg f={f} />
          <Focus {...camAt(f, [[out, {fx: BX, fy: SHIN_Y + 60, s: 2.6}], [d, {fx: BX, fy: SHIN_Y + 40, s: 1.6}]])}>
            <Leg f={f} col={1} size={1} />
          </Focus>
        </div>
      ) : null}
      <Tag y={240} color={C.mint} text="SKIN STAYS SHUT" o={lerp(f, [broken - 8, broken], [0, 1]) * lerp(f, [oxygen - 6, oxygen], [1, 0])} />
      <Tag y={240} color={C.cyan} text="OXYGEN LEAVES" o={lerp(f, [oxygen, oxygen + 6], [0, 1]) * lerp(f, [out, out + 6], [1, 0])} />
      <Stamp f={f} at={out + 4} text="DARK PURPLE" color="#b48ae0" y={260} size={110} />
    </AbsoluteFill>
  );
};

/* ===== 4. QUESTION — the same bruise, purple vs green side by side ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const green = wf('question', 'green');
  const mid = lerp(f, [green - 4, green + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <ClinicBg f={f} />
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.5, 1.7], inOut)), transformOrigin: `${BX}px ${SHIN_Y + 70}px`}}>
          <Leg f={f} col={1 + mid} size={1} />
        </div>
      </div>
      {/* split line sweeping across */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${k ? 700 : 160} 560)`}>
            <rect x={0} y={0} width={220} height={220} rx={28} fill={bruiseCol(k ? 2 : 1)} stroke="#ffffff" strokeWidth={8} opacity={k ? lerp(f, [green - 6, green + 2], [0, 1]) : 1} />
          </g>
        ))}
        <path d="M430 670 L650 670" stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={lerp(f, [4, 12], [0, 1])} />
        <path d="M620 640 L660 670 L620 700" stroke={C.ink} strokeWidth={14} strokeLinecap="round" fill="none" opacity={lerp(f, [4, 12], [0, 1])} />
      </svg>
      <Tag y={300} color={C.coral} text="PURPLE → GREEN?" o={lerp(f, [2, 8], [0, 1])} size={74} />
    </AbsoluteFill>
  );
};

/* ===== 5. CLEANUP — immune cells crawl in and swallow the leaked red cells ===== */
const Cleanup: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const immune = wf('cleanup', 'Immune'), swallow = wf('cleanup', 'swallow');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <LabBg f={f} tint={C.mint} />
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [0.95, 1.12], inOut)), transformOrigin: '540px 880px'}}>
          <Section f={f} crush={0.2} leak={1} dark={1} mac={lerp(f, [immune - 6, swallow], [0, 1])} eat={lerp(f, [swallow - 2, d + 6], [0, 1])} />
        </div>
      </div>
      <Tag y={240} color={C.mint} text="IMMUNE CELLS" o={lerp(f, [immune, immune + 6], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ---------- MACRO: inside one immune cell — heme ring split by an enzyme ---------- */
const MC: [number, number] = [540, 880];
/* split 0..1: ring opens into a chain; tone 2 green -> 3 yellow; iron 0..1 drifts out */
const Heme: React.FC<{f: number; split: number; tone: number; iron: number; enz: number; enz2: number}> = ({f, split, tone, iron, enz, enz2}) => {
  const [cx, cy] = MC;
  const ringCol = split < 0.05 ? C.blood : interpolateColors(tone, [1.6, 2, 3], [C.blood, C.bgreen, C.byellow]);
  // 4 units on a ring (closed) -> on a gentle arc (open chain)
  const unit = (k: number) => {
    const a = -Math.PI / 4 + (k * Math.PI) / 2 + Math.sin(f / 20) * 0.05;
    const ringP = [cx + Math.cos(a) * 130, cy + Math.sin(a) * 130];
    const chainP = [cx - 330 + k * 220, cy + 60 - Math.sin((k / 3) * Math.PI) * 120];
    return [ringP[0] + (chainP[0] - ringP[0]) * split, ringP[1] + (chainP[1] - ringP[1]) * split];
  };
  const pts = [0, 1, 2, 3].map(unit);
  const ex = cx + 520 - 330 * enz, ey = cy - 230 + 90 * enz;
  const e2x = cx - 560 + 340 * enz2, e2y = cy + 300 - 90 * enz2;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs><filter id="mb14"><feGaussianBlur stdDeviation="14" /></filter></defs>
      {/* cell membrane edge (we are inside) */}
      <circle cx={cx} cy={cy} r={620} fill="rgba(92,242,181,0.10)" stroke={C.mint} strokeWidth={16} opacity={0.8} />
      {/* bonds */}
      {pts.map((p, k) => {
        if (k === 3 && split > 0.05) return null; // the broken bond
        const q = pts[(k + 1) % 4];
        return <line key={'b' + k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={ringCol} strokeWidth={22} strokeLinecap="round" />;
      })}
      {pts.map((p, k) => (
        <g key={k}>
          <circle cx={p[0]} cy={p[1]} r={70} fill={ringCol} opacity={0.35} filter="url(#mb14)" />
          <polygon points={new Array(5).fill(0).map((_, j) => { const a = -Math.PI / 2 + (j * 2 * Math.PI) / 5; return `${p[0] + Math.cos(a) * 52},${p[1] + Math.sin(a) * 52}`; }).join(' ')} fill={ringCol} stroke="#ffffff" strokeWidth={6} />
        </g>
      ))}
      {/* iron at the centre, leaves after the split */}
      <g transform={`translate(${cx + iron * 260} ${cy + iron * 420})`} opacity={1 - Math.max(0, iron - 0.7) * 3}>
        <circle r={44} fill="#b06a3a" stroke="#ffe0c0" strokeWidth={6} />
        <text x={0} y={16} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={44} fill="#fff">Fe</text>
      </g>
      {/* enzyme 1 (cyan cutter) */}
      {enz > 0 ? (
        <g transform={`translate(${ex} ${ey}) rotate(${-20 + 30 * Math.sin(Math.min(1, enz) * Math.PI)})`}>
          <path d="M0 0 L90 -60 A110 110 0 1 1 90 60 Z" fill="rgba(56,225,255,0.85)" stroke="#e8fbff" strokeWidth={6} transform="scale(-1 1)" />
        </g>
      ) : null}
      {/* enzyme 2 (coral) */}
      {enz2 > 0 ? (
        <g transform={`translate(${e2x} ${e2y})`}>
          <path d="M0 0 L90 -60 A110 110 0 1 1 90 60 Z" fill="rgba(255,107,107,0.85)" stroke="#fff0f0" strokeWidth={6} />
        </g>
      ) : null}
    </svg>
  );
};

/* ===== 6. REVEAL — inside one immune cell: an enzyme splits the red pigment ring; the open chain is green ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const enzyme = wf('reveal', 'enzyme'), splits = wf('reveal', 'splits'), green = wf('reveal', 'green'), bili = wf('reveal', 'biliverdin');
  const zoomIn = lerp(f, [0, 14], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.mint} />
      {/* travel: from the tissue into one immune cell */}
      {zoomIn < 1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - zoomIn, scale: String(1 + 3 * zoomIn), transformOrigin: `${MACS[1][0]}px ${MACS[1][1]}px`}}>
          <Section f={f} crush={0.2} leak={1} dark={1} mac={1} eat={1} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, opacity: zoomIn, scale: String(0.6 + 0.4 * zoomIn)}}>
        <Hit f={f} at={splits + 3} amp={16} zoom={0.05}>
          <Heme f={f} split={lerp(f, [splits, splits + 10], [0, 1])} tone={lerp(f, [splits + 4, green], [1.6, 2])} iron={lerp(f, [splits + 8, splits + 40], [0, 1])} enz={lerp(f, [enzyme - 6, splits + 2], [0, 1]) - lerp(f, [splits + 8, splits + 24], [0, 0.6])} enz2={0} />
        </Hit>
      </div>
      <Flash f={f} at={splits + 3} color="#e6ffd0" peak={0.4} dur={5} />
      <Tag y={1370} color={C.coral} text="RED PIGMENT (HEME)" o={lerp(f, [12, 18], [0, 1]) * lerp(f, [enzyme - 4, enzyme], [1, 0])} size={56} />
      <Tag y={1370} color={C.cyan} text="ENZYME" o={lerp(f, [enzyme, enzyme + 6], [0, 1]) * lerp(f, [green - 6, green], [1, 0])} />
      <Stamp f={f} at={bili - 2} text="BILIVERDIN" color={C.bgreen} y={1340} size={116} />
    </AbsoluteFill>
  );
};

/* ===== 7. YELLOW — a second change turns the chain yellow (bilirubin); outside, the patch yellows ===== */
const Yellow: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const conv = wf('yellow', 'converted'), yel = wf('yellow', 'yellow'), bili = wf('yellow', 'bilirubin');
  const out = bili + 14; // cut back to the shin, now yellow-green
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.amber} />
      <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [out, out + 6], [1, 0])}}>
        <Hit f={f} at={conv + 6} amp={12} zoom={0.04}>
          <Heme f={f} split={1} tone={lerp(f, [conv + 4, yel + 4], [2, 3])} iron={1} enz={0} enz2={lerp(f, [conv - 8, conv + 6], [0, 1]) - lerp(f, [yel, yel + 14], [0, 0.7])} />
        </Hit>
      </div>
      {f >= out ? (
        <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [out, out + 6], [0, 1])}}>
          <ClinicBg f={f} />
          <Focus {...camAt(f, [[out, {fx: BX, fy: SHIN_Y + 70, s: 2.4}], [d + 10, {fx: BX, fy: SHIN_Y + 60, s: 2.1}]])}>
            <Leg f={f} col={2.7} size={1.1} />
          </Focus>
        </div>
      ) : null}
      <Stamp f={f} at={bili - 2} text="BILIRUBIN" color={C.byellow} y={1340} size={116} until={out + 2} />
    </AbsoluteFill>
  );
};

/* ===== 8. BROWN — iron leftovers tint it brown, then the patch fades to clear skin ===== */
const Brown: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const brown = wf('brown', 'brown'), cleared = wf('brown', 'cleared');
  const col = interpolate(f, [0, brown + 4, cleared, d + 10], [3, 4, 4.4, 5], clamp);
  return (
    <AbsoluteFill>
      <ClinicBg f={f} />
      <Focus {...camAt(f, [[0, {fx: BX, fy: SHIN_Y + 60, s: 2.1}], [d + 10, {fx: BX, fy: SHIN_Y + 20, s: 1.3}]])}>
        <Leg f={f} col={col} size={1.1 - 0.4 * lerp(f, [cleared - 6, d + 10], [0, 1])} />
        {/* leftover iron specks drifting away */}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          {new Array(12).fill(0).map((_, i) => {
            const r = (k: string) => random(`fe${i}${k}`);
            const u = lerp(f, [brown + r('d') * 10, d], [0, 1]);
            return <circle key={i} cx={BX + (r('x') - 0.5) * 220 + u * (r('a') - 0.5) * 300} cy={SHIN_Y + 60 + (r('y') - 0.5) * 80 + u * 160} r={9} fill={C.bbrown} opacity={(1 - u) * lerp(f, [brown - 4, brown + 4], [0, 0.9])} />;
          })}
        </svg>
      </Focus>
      <Tag y={300} color={C.amber} text="IRON LEFTOVERS" o={lerp(f, [brown - 2, brown + 4], [0, 1]) * lerp(f, [cleared - 6, cleared], [1, 0])} />
      <Tag y={300} color={C.mint} text="CLEARED" o={lerp(f, [cleared, cleared + 6], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 9. PAYOFF — the whole sequence as one cleanup track (no days/numbers: order only) ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const worse = wf('payoff', 'worse'), breaking = wf('payoff', 'breaking');
  const steps = [1, 2, 3, 4, 5];
  return (
    <AbsoluteFill>
      <ClinicBg f={f} />
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          {/* track */}
          <line x1={120} y1={820} x2={960} y2={820} stroke="#0f6f86" strokeWidth={10} strokeDasharray="22 14" />
          {steps.map((k, i) => {
            const x = 140 + i * 200;
            const on = lerp(f, [4 + i * 5, 10 + i * 5], [0, 1]);
            return (
              <g key={k} opacity={on} transform={`translate(${x} 820) scale(${0.7 + 0.3 * on})`}>
                <circle r={78} fill={bruiseCol(k)} stroke="#ffffff" strokeWidth={8} />
                {k === 5 ? <path d="M-30 0 l20 22 l40 -46" stroke={C.mint} strokeWidth={14} fill="none" strokeLinecap="round" /> : null}
              </g>
            );
          })}
          {/* the sweep: a mint cleanup cursor running along the track */}
          <circle cx={140 + 800 * lerp(f, [breaking - 6, d], [0, 1], inOut)} cy={820} r={100} fill="none" stroke={C.mint} strokeWidth={10} opacity={lerp(f, [breaking - 6, breaking], [0, 1])} />
          {/* "getting worse" arrow crossed out */}
          <g opacity={lerp(f, [worse - 10, worse - 4], [0, 1]) * lerp(f, [breaking - 2, breaking + 6], [1, 0.25])}>
            <path d="M260 1080 L820 1000" stroke={C.coral} strokeWidth={18} strokeLinecap="round" />
            <path d="M780 975 L830 998 L790 1040" stroke={C.coral} strokeWidth={18} fill="none" strokeLinecap="round" />
            <text x={540} y={1170} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={60} fill={C.coral}>GETTING WORSE?</text>
            <path d="M200 960 L880 1200" stroke={C.ink} strokeWidth={16} strokeLinecap="round" opacity={lerp(f, [worse, worse + 5], [0, 1])} />
          </g>
        </svg>
      </div>
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Stamp f={f} at={breaking + 2} text="CLEANUP" color="#12a37a" y={1270} size={120} />
    </AbsoluteFill>
  );
};

/* ===== 10. LOOP — back to the frame-0 shin: green, the person calm; green = cleanup started ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cleanup = wf('loop', 'cleanup');
  return (
    <AbsoluteFill>
      <ClinicBg f={f} />
      <KeyLight cy={700} strength={0.3} color="255,255,250" />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.1, 1.03], inOut)), transformOrigin: `${BX}px 1000px`}}>
        <Person expr="worry" to="relief" t={lerp(f, [cleanup - 8, cleanup + 6], [0, 1])} gaze={[0.05, 0.9]} />
        <Leg f={f} col={2} size={1} glow={lerp(f, [cleanup - 4, cleanup + 4], [0, 1])} />
      </div>
      <Doctor o={1} />
      <Tag y={1020} color="#12a37a" text="CLEANUP STARTED" o={lerp(f, [cleanup, cleanup + 6], [0, 1])} size={64} />
      <Footer o={lerp(f, [cleanup, cleanup + 10], [0, 0.9])} />
      <Vignette strength={0.15} color="20,60,50" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const BruiseVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, crush: Crush, trapped: Trapped, question: Question, cleanup: Cleanup, reveal: Reveal, yellow: Yellow, brown: Brown, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1520} active="#ffffff" inactive="#d7e4f2" maxWords={3}
      emph={['shin', 'green', 'crushes', 'vessels', 'leaks', 'trapped', 'oxygen', 'purple', 'immune', 'swallow', 'enzyme', 'splits', 'biliverdin', 'yellow', 'bilirubin', 'brown', 'cleared', 'worse', 'breaking', 'cleanup']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 74, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
  </AbsoluteFill>
);
export const bruiseFrames = Math.ceil((timing.duration + TAIL) * FPS);
