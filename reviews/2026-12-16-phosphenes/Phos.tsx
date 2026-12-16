import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderPhos_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', retina: '#ff8fa3', gel: '#7fe9ff'};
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
const Focus: React.FC<Cam & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1400, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 800) + c.s * (y - c.fy)];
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
  <div style={{position: 'absolute', left: 60, right: 60, top: 130, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.9)', border: `3px solid ${C.coral}`, opacity: o}}>
    New flashes, floaters or a dark curtain?<br /><span style={{color: C.coral}}>See an eye doctor right away.</span>
  </div>
);
const Stamp: React.FC<{f: number; at: number; text: string; color: string; y: number; size?: number; until?: number}> = ({f, at, text, color, y, size = 110, until = 1e9}) => {
  if (f < at) return null;
  const q = interpolate(f, [at, at + 6], [0, 1], clamp) * interpolate(f, [until - 6, until], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 6, color, scale: String(1.4 - 0.4 * interpolate(f, [at, at + 6], [0, 1], clamp)), opacity: q, rotate: '-3deg', textShadow: `0 0 34px ${color}, 0 8px 0 #000`}}>{text}</div>
  );
};

/* ---------- eye geometry (world 1000x1400, side view, front = left, light from the left) ---------- */
const E = {x: 500, y: 700};
const R_SCL = 380, R_RET = 360;
const LENS = {x: 212, y: 700};
const FOVEA = {x: E.x + R_RET, y: 700};
/** the floater: a wavy collagen strand centred at (px,py) */
const strandPts = (px: number, py: number, f: number, seed = 'a', len = 190) =>
  new Array(14).fill(0).map((_, i) => {
    const u = i / 13 - 0.5;
    const w = Math.sin(u * 7 + f / 18 + random(seed) * 6) * 22 + Math.sin(u * 15 + f / 11) * 6;
    return [px + u * len * 0.3 + w * 0.6, py + u * len + w * 0.2];
  });
/** project a point from the lens centre onto the retina sphere (shadow position) */
const proj = (p: number[]) => {
  const dx = p[0] - LENS.x, dy = p[1] - LENS.y;
  const ox = LENS.x - E.x, oy = LENS.y - E.y;
  const a = dx * dx + dy * dy, b = 2 * (ox * dx + oy * dy), c = ox * ox + oy * oy - (R_RET - 6) ** 2;
  const t = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  return [LENS.x + t * dx, LENS.y + t * dy];
};
const pathOf = (pts: number[][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [E.x + r * Math.cos((a * Math.PI) / 180), E.y + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

type EyeP = {f: number; cone?: number; rays?: number; gel?: number; fibres?: number; strand?: number[] | null; strandO?: number; shadow?: number; rot?: number; lag?: number; shower?: number; tear?: number; flash?: number; detach?: number};
const Eye: React.FC<EyeP> = ({f, cone = 0.5, rays = 1, gel = 0.5, fibres = 0, strand = [610, 640], strandO = 1, shadow = 1, rot = 0, lag = 0, shower = 0, tear = 0, flash = 0, detach = 0}) => {
  // strand position in the eye's own frame: rotated by (lag) around the eye centre
  const sp = strand ? (() => {
    const a = (lag * Math.PI) / 180, dx = strand[0] - E.x, dy = strand[1] - E.y;
    return [E.x + dx * Math.cos(a) - dy * Math.sin(a), E.y + dx * Math.sin(a) + dy * Math.cos(a)];
  })() : null;
  const pts = sp ? strandPts(sp[0], sp[1], f) : [];
  const sh = pts.map(proj);
  const extra = new Array(16).fill(0).map((_, k) => {
    const r = (s: string) => random(`sh-${k}-${s}`);
    const q = interpolate(shower, [r('t') * 0.6, r('t') * 0.6 + 0.3], [0, 1], clamp);
    const p = [380 + r('x') * 380 + Math.sin(f / 20 + k) * 10, 460 + r('y') * 480 + Math.cos(f / 17 + k) * 10];
    return {p, q, s: proj(p), r: 5 + r('r') * 7};
  });
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="eb6"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="eb3"><feGaussianBlur stdDeviation="3" /></filter>
        <radialGradient id="gelg" cx="0.55" cy="0.45" r="0.6">
          <stop offset="0" stopColor={C.gel} stopOpacity={0.32} />
          <stop offset="1" stopColor="#1d6f8f" stopOpacity={0.18} />
        </radialGradient>
        <clipPath id="vit"><circle cx={E.x} cy={E.y} r={R_RET - 8} /></clipPath>
      </defs>
      <g transform={`rotate(${rot} ${E.x} ${E.y})`}>
        {/* choroid (dark back layer) + sclera (white outer coat), open at the front for the cornea */}
        <path d={arc(R_SCL - 6, -150, 150)} fill="none" stroke="#3a1830" strokeWidth={26} opacity={0.9} />
        <path d={arc(R_SCL + 6, -152, 152)} fill="none" stroke={C.bone} strokeWidth={16} />
        {/* cornea (front dome) */}
        <path d={`M${E.x + (R_SCL + 6) * Math.cos((152 * Math.PI) / 180)} ${E.y - (R_SCL + 6) * Math.sin((152 * Math.PI) / 180)} Q40 700 ${E.x + (R_SCL + 6) * Math.cos((152 * Math.PI) / 180)} ${E.y + (R_SCL + 6) * Math.sin((152 * Math.PI) / 180)}`} fill="rgba(127,233,255,0.12)" stroke={C.cyan} strokeWidth={8} />
        {/* vitreous gel */}
        <circle cx={E.x} cy={E.y} r={R_RET - 8} fill="url(#gelg)" opacity={gel * 1.6} />
        <path d="M245 470 C230 560 228 840 245 930" fill="none" stroke={C.gel} strokeWidth={0} />
        {/* collagen fibres (fine mesh) */}
        {fibres > 0 && (
          <g clipPath="url(#vit)" opacity={fibres * 0.55}>
            {new Array(26).fill(0).map((_, i) => {
              const r = (s: string) => random(`fb-${i}-${s}`);
              const x = 260 + r('x') * 560, y = 380 + r('y') * 640, a = r('a') * Math.PI;
              const L = 120 + r('l') * 160;
              return <path key={i} d={`M${x - Math.cos(a) * L / 2} ${y - Math.sin(a) * L / 2} Q${x + Math.sin(f / 30 + i) * 14} ${y + Math.cos(f / 25 + i) * 14} ${x + Math.cos(a) * L / 2} ${y + Math.sin(a) * L / 2}`} fill="none" stroke={C.bone} strokeWidth={2.5} />;
            })}
          </g>
        )}
        {/* retina lining the back wall */}
        <path d={arc(R_RET, -128, 128)} fill="none" stroke={C.retina} strokeWidth={14} />
        <path d={arc(R_RET, -128, 128)} fill="none" stroke={C.retina} strokeWidth={30} opacity={0.25} filter="url(#eb6)" />
        {/* optic nerve leaving the back */}
        <path d={`M${E.x + R_SCL - 10} 735 C960 750 1020 780 1100 800 L1100 880 C1010 860 950 830 ${E.x + R_SCL - 18} 800 Z`} fill="#f3d27a" fillOpacity={0.85} stroke="#fff3c4" strokeWidth={4} />
        {/* iris + lens */}
        <rect x={150} y={545} width={22} height={118} rx={10} fill="#3aa0c8" />
        <rect x={150} y={737} width={22} height={118} rx={10} fill="#3aa0c8" />
        <ellipse cx={LENS.x} cy={LENS.y} rx={42} ry={104} fill="rgba(233,242,255,0.55)" stroke="#ffffff" strokeWidth={5} />
        {/* light rays: in through the pupil, focused by the lens onto the back of the eye */}
        {rays > 0 && [-70, -42, -14, 14, 42, 70].map((dy, i) => {
          const y0 = 700 + dy * 1.3;
          return (
            <g key={i} opacity={rays}>
              <path d={`M-260 ${y0} L${LENS.x} ${700 + dy * 0.9} L${FOVEA.x - 4} ${FOVEA.y}`} fill="none" stroke={C.amber} strokeWidth={10} opacity={0.14} filter="url(#eb3)" />
              <path d={`M-260 ${y0} L${LENS.x} ${700 + dy * 0.9} L${FOVEA.x - 4} ${FOVEA.y}`} fill="none" stroke="#fff4c9" strokeWidth={3} opacity={0.75} strokeDasharray="26 18" strokeDashoffset={-f * 5} />
            </g>
          );
        })}
        {/* the floater's shadow on the retina */}
        {sp && shadow > 0 && cone > 0 && <path d={`M${pts[0][0]} ${pts[0][1]} L${sh[0][0]} ${sh[0][1]} L${sh[13][0]} ${sh[13][1]} L${pts[13][0]} ${pts[13][1]} Z`} fill="#02060c" opacity={0.42 * cone * shadow * strandO} filter="url(#eb3)" />}
        {sp && shadow > 0 && <path d={pathOf(sh)} fill="none" stroke="#05020a" strokeWidth={34} strokeLinecap="round" opacity={0.95 * shadow * strandO} />}
        {sp && shadow > 0 && <path d={pathOf(sh)} fill="none" stroke={C.coral} strokeWidth={56} strokeLinecap="round" opacity={0.25 * shadow * strandO} filter="url(#eb6)" />}
        {extra.map((e, k) => e.q > 0 && (
          <g key={k}>
            <circle cx={e.p[0]} cy={e.p[1]} r={e.r} fill="#d9e6f5" fillOpacity={0.55 * e.q} stroke="#ffffff" strokeOpacity={0.5 * e.q} strokeWidth={2} />
            <circle cx={e.s[0]} cy={e.s[1]} r={e.r * 1.3} fill="#120814" opacity={0.7 * e.q} />
          </g>
        ))}
        {/* the floater strand itself */}
        {sp && (
          <g opacity={strandO}>
            <path d={pathOf(pts)} fill="none" stroke={C.cyan} strokeWidth={22} strokeLinecap="round" opacity={0.25} filter="url(#eb6)" />
            <path d={pathOf(pts)} fill="none" stroke="#eaf6ff" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
            {[2, 6, 10].map((k) => <circle key={k} cx={pts[k][0]} cy={pts[k][1]} r={9} fill="#eaf6ff" />)}
          </g>
        )}
        {/* vitreous pulling away from the retina + small tear (upper back) */}
        {detach > 0 && <path d={arc(R_RET - 30 * detach, -120, -20)} fill="none" stroke={C.gel} strokeWidth={5} strokeDasharray="14 10" opacity={detach} />}
        {tear > 0 && (
          <g opacity={tear}>
            <path d={`M${E.x + R_RET * Math.cos(-1.05)} ${E.y + R_RET * Math.sin(-1.05)} l${-34 * tear} ${26 * tear} l${10} ${-44 * tear}`} fill="none" stroke={C.coral} strokeWidth={10} strokeLinejoin="round" />
            <circle cx={E.x + R_RET * Math.cos(-1.05)} cy={E.y + R_RET * Math.sin(-1.05)} r={40} fill={C.coral} opacity={0.35} filter="url(#eb6)" />
          </g>
        )}
        {flash > 0 && [-75, -40, 30].map((a, i) => (
          <path key={i} d={arc(R_RET - 18, a - 12, a + 12)} fill="none" stroke="#ffffff" strokeWidth={10} opacity={flash * (0.6 + 0.4 * Math.sin(f / 2 + i))} filter="url(#eb3)" />
        ))}
      </g>
    </svg>
  );
};


/* =====================  PHOSPHENES — new story scenes  ===================== */
const SPARK_COLS = [C.cyan, C.coral, C.mint, C.amber, '#b28cff', '#ffffff'];
const onRet = (a: number, r = R_RET) => [E.x + r * Math.cos((a * Math.PI) / 180), E.y + r * Math.sin((a * Math.PI) / 180)];
const PRESS_A = -140; // finger presses the upper-front of the globe through the closed lid

/** overlay in eye-world coords: closed lid, finger, press dent, retina deformation, sparks on the retina, signal pulses in the optic nerve */
const EyeFx: React.FC<{f: number; lid?: number; press?: number; sparks?: number; pulses?: number; blocked?: number; tugA?: number; tug?: number}> = ({f, lid = 1, press = 1, sparks = 1, pulses = 1, blocked = 0, tugA = -60, tug = 0}) => {
  const push = press * (0.75 + 0.25 * Math.sin(f / 5)); // rubbing rhythm
  const dir = [E.x - onRet(PRESS_A, R_SCL)[0], E.y - onRet(PRESS_A, R_SCL)[1]];
  const dl = Math.hypot(dir[0], dir[1]);
  const ux = dir[0] / dl, uy = dir[1] / dl;
  const contact = onRet(PRESS_A, R_SCL + 30);
  const tip = [contact[0] - ux * 60 + ux * 34 * push, contact[1] - uy * 60 + uy * 34 * push];
  const fingerAng = (Math.atan2(uy, ux) * 180) / Math.PI;
  // retina deformed near the press (and near a tug)
  const retPts = new Array(97).fill(0).map((_, i) => {
    const a = -128 + (i * 256) / 96;
    const g = Math.exp(-(((a - -118) / 22) ** 2)) * push * 26 + Math.exp(-(((a - tugA) / 14) ** 2)) * tug * 34;
    const rip = Math.sin(a / 6 + f / 3) * 4 * press;
    return onRet(a, R_RET - g + rip);
  });
  const sp = new Array(46).fill(0).map((_, k) => {
    const r = (s: string) => random(`spk-${k}-${s}`);
    const near = k < 26;
    const a = near ? -128 + r('a') * 70 : -60 + r('a') * 170;
    const ph = Math.sin(f / (2.2 + r('s') * 3) + r('p') * 6);
    const o = sparks * (near ? 1 : 0.55) * Math.max(0, ph);
    const p = onRet(a, R_RET - 18 - r('d') * 26);
    return {p, o, c: SPARK_COLS[k % SPARK_COLS.length], rr: 9 + r('r') * 13};
  });
  const tsp = new Array(14).fill(0).map((_, k) => {
    const r = (s: string) => random(`tsp-${k}-${s}`);
    const o = tug * Math.max(0, Math.sin(f / (2 + r('s') * 2) + r('p') * 6));
    return {p: onRet(tugA - 16 + r('a') * 32, R_RET - 16 - r('d') * 30), o, c: SPARK_COLS[k % 6], rr: 9 + r('r') * 12};
  });
  sp.push(...tsp);
  const nerve0 = [E.x + R_SCL - 14, 768], nerve1 = [1100, 840];
  return (
    <svg width={1000} height={1400} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="fx6"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="fx3"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {/* deformed retina highlight */}
      {(press > 0 || tug > 0) && <path d={pathOf(retPts)} fill="none" stroke="#ffd0da" strokeWidth={9} opacity={0.9 * Math.max(press, tug)} />}
      {/* sparks = retinal cells firing */}
      {sp.map((s, k) => s.o > 0.02 && (
        <g key={k}>
          <circle cx={s.p[0]} cy={s.p[1]} r={s.rr * 2.6} fill={s.c} opacity={Math.min(1, 0.75 * s.o)} filter="url(#fx6)" />
          <circle cx={s.p[0]} cy={s.p[1]} r={s.rr * 0.7} fill="#ffffff" opacity={s.o} />
        </g>
      ))}
      {/* signals racing down the optic nerve */}
      {pulses > 0 && new Array(5).fill(0).map((_, k) => {
        const t = ((f / 22 + k / 5) % 1);
        const x = lerp(t, [0, 1], [nerve0[0], nerve1[0]]), y = lerp(t, [0, 1], [nerve0[1], nerve1[1]]);
        return <circle key={k} cx={x} cy={y} r={13} fill={SPARK_COLS[k]} opacity={pulses * 0.95} filter="url(#fx3)" />;
      })}
      {/* closed eyelid over the cornea */}
      {lid > 0 && (
        <g opacity={lid}>
          <path d={`M${onRet(-146, R_SCL + 30)[0]} ${onRet(-146, R_SCL + 30)[1]} Q-40 700 ${onRet(146, R_SCL + 30)[0]} ${onRet(146, R_SCL + 30)[1]} L${onRet(146, R_SCL + 70)[0]} ${onRet(146, R_SCL + 70)[1]} Q-110 700 ${onRet(-146, R_SCL + 70)[0]} ${onRet(-146, R_SCL + 70)[1]} Z`} fill="#c98a74" stroke="#ffd7c4" strokeWidth={5} />
          <path d={`M-8 690 Q-30 700 -8 712`} fill="none" stroke="#5a2f25" strokeWidth={8} strokeLinecap="round" />
          {new Array(6).fill(0).map((_, i) => <path key={i} d={`M${-20 - i} ${680 + i * 8} l${-26} ${6 + i * 3}`} stroke="#3b1f18" strokeWidth={5} strokeLinecap="round" />)}
        </g>
      )}
      {/* light arriving from outside — blocked by the lid */}
      {blocked > 0 && (
        <g opacity={blocked}>
          {[-60, 0, 60].map((dy, i) => (
            <g key={i}>
              <path d={`M-420 ${700 + dy} L-130 ${700 + dy * 0.8}`} stroke={C.amber} strokeWidth={10} strokeDasharray="26 16" strokeDashoffset={-f * 5} />
              <path d={`M-150 ${672 + dy * 0.8} l40 40 M-110 ${672 + dy * 0.8} l-40 40`} stroke={C.coral} strokeWidth={9} strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {/* fingertip pressing through the lid */}
      {press > 0 && (
        <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${fingerAng})`} opacity={Math.min(1, press * 1.5)}>
          <rect x={-420} y={-62} width={420} height={124} rx={62} fill="#e0a58c" stroke="#ffe1d3" strokeWidth={5} />
          <rect x={-150} y={-44} width={110} height={88} rx={30} fill="#f6d2c3" opacity={0.85} />
          <circle cx={-6} cy={0} r={46} fill={C.coral} opacity={0.35 * push} filter="url(#fx6)" />
        </g>
      )}
    </svg>
  );
};

/** small locator: where we are inside the eye (accepted GPT point: persistent scale cue on macro shots) */
const Locator: React.FC<{o: number; f: number; a?: number}> = ({o, f, a = -110}) => {
  const s = 0.2, x0 = 820, y0 = 300;
  const p = onRet(a);
  return (
    <div style={{position: 'absolute', left: x0 - 110, top: y0 - 110, width: 220, height: 220, borderRadius: 24, background: 'rgba(6,18,31,0.85)', border: `3px solid ${C.cyan}`, opacity: o, overflow: 'hidden'}}>
      <svg width={220} height={220}>
        <g transform={`translate(${110 - s * E.x} ${110 - s * E.y}) scale(${s})`}>
          <circle cx={E.x} cy={E.y} r={R_SCL} fill="#0f3550" stroke={C.bone} strokeWidth={16} />
          <path d={arc(R_RET, -128, 128)} fill="none" stroke={C.retina} strokeWidth={22} />
          <ellipse cx={LENS.x} cy={LENS.y} rx={42} ry={104} fill="rgba(233,242,255,0.6)" />
          <rect x={p[0] - 70} y={p[1] - 70} width={140} height={140} fill="none" stroke={C.amber} strokeWidth={14} opacity={0.6 + 0.4 * Math.sin(f / 4)} />
        </g>
      </svg>
      <div style={{position: 'absolute', bottom: 8, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 22, color: C.amber, letterSpacing: 2}}>YOU ARE HERE</div>
    </div>
  );
};

/** tissue close-up of the retina: inner side (vitreous, light comes from above) → ganglion cells → photoreceptors → back wall */
const Tissue: React.FC<{f: number; bend?: number; fire?: number; light?: number; pulse?: number}> = ({f, bend = 0, fire = 0, light = 0, pulse = 0}) => {
  const N = 13;
  const yOf = (x: number) => 860 - Math.exp(-(((x - 540) / 260) ** 2)) * bend * 120 * (0.85 + 0.15 * Math.sin(f / 5)) + Math.sin(x / 90 + f / 4) * 6 * bend;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="tb8"><feGaussianBlur stdDeviation="9" /></filter>
        <linearGradient id="vitg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e4660" stopOpacity={0.5} /><stop offset="1" stopColor="#0e4660" stopOpacity={0} /></linearGradient>
      </defs>
      <rect x={0} y={300} width={W} height={420} fill="url(#vitg)" />
      {/* back wall (pigment layer + choroid) */}
      <path d={`M0 ${yOf(0) + 230} ${new Array(28).fill(0).map((_, i) => `L${i * 40} ${yOf(i * 40) + 230}`).join(' ')} L1080 ${yOf(1080) + 230} L1080 1400 L0 1400 Z`} fill="#3a1830" />
      <path d={new Array(28).fill(0).map((_, i) => `${i ? 'L' : 'M'}${i * 40} ${yOf(i * 40) + 220}`).join(' ')} fill="none" stroke="#5b2a3e" strokeWidth={22} />
      {/* nerve fibre layer, running to the optic nerve (off right) */}
      <path d={new Array(28).fill(0).map((_, i) => `${i ? 'L' : 'M'}${i * 40} ${yOf(i * 40) - 40}`).join(' ')} fill="none" stroke="#f3d27a" strokeWidth={10} opacity={0.7} />
      {new Array(N).fill(0).map((_, i) => {
        const x = 60 + i * 80, y = yOf(x);
        const r = (s: string) => random(`tc-${i}-${s}`);
        const fl = fire * Math.max(0, Math.sin(f / (2 + r('s') * 2) + r('p') * 6));
        const col = SPARK_COLS[i % 5];
        const ang = (Math.atan2(yOf(x + 5) - yOf(x - 5), 10) * 180) / Math.PI;
        return (
          <g key={i} transform={`rotate(${ang} ${x} ${y})`}>
            {/* photoreceptor (rod/cone) pointing toward the back wall */}
            <rect x={x - 16} y={y + 40} width={32} height={150} rx={16} fill={fl > 0.1 ? col : '#ff8fa3'} opacity={0.9} />
            <circle cx={x} cy={y + 40} r={20} fill="#ffc2cf" />
            {fl > 0.05 && <circle cx={x} cy={y + 110} r={60} fill={col} opacity={0.5 * fl} filter="url(#tb8)" />}
            {/* link up to a ganglion cell */}
            <line x1={x} y1={y + 22} x2={x} y2={y - 26} stroke="#ffd7e0" strokeWidth={5} />
            <circle cx={x} cy={y - 40} r={22} fill="#ffe7a3" stroke="#fff3c4" strokeWidth={4} />
          </g>
        );
      })}
      {/* light coming in from the inner side */}
      {light > 0 && [-3, -1, 1, 3].map((k) => (
        <path key={k} d={`M${540 + k * 120 - 60} 260 L${540 + k * 120} ${yOf(540 + k * 120) - 70}`} stroke={C.amber} strokeWidth={10} strokeDasharray="26 16" strokeDashoffset={-f * 6} opacity={light} />
      ))}
      {/* signals along the fibre layer → optic nerve */}
      {pulse > 0 && new Array(7).fill(0).map((_, k) => {
        const x = ((f * 14 + k * 170) % 1200) - 60;
        return <circle key={k} cx={x} cy={yOf(x) - 40} r={14} fill={SPARK_COLS[k % 6]} opacity={pulse} filter="url(#tb8)" />;
      })}
      {pulse > 0 && new Array(7).fill(0).map((_, k) => {
        const x = ((f * 14 + k * 170) % 1200) - 60;
        return <circle key={'c' + k} cx={x} cy={yOf(x) - 40} r={7} fill="#ffffff" opacity={pulse} />;
      })}
      {/* pressure from outside the eye (pushing the back wall in) */}
      {bend > 0 && (
        <g opacity={Math.min(1, bend * 1.4)}>
          <path d={`M540 ${1340} L540 ${yOf(540) + 300}`} stroke={C.coral} strokeWidth={18} />
          <path d={`M500 ${yOf(540) + 340} L540 ${yOf(540) + 290} L580 ${yOf(540) + 340}`} fill="none" stroke={C.coral} strokeWidth={18} strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

/** behind-the-lids view: colour blooms, rings and a shimmering grid (what phosphenes look like) */
const Lids: React.FC<{f: number; bloom: number}> = ({f, bloom}) => (
  <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #3a1846 0%, #1b0f33 45%, #0a0f24 100%)'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><filter id="lb18"><feGaussianBlur stdDeviation="18" /></filter><filter id="lb4"><feGaussianBlur stdDeviation="4" /></filter></defs>
      {new Array(7).fill(0).map((_, k) => {
        const r = (s: string) => random(`bl-${k}-${s}`);
        const q = interpolate(bloom, [r('t') * 0.5, r('t') * 0.5 + 0.35], [0, 1], clamp);
        const cx = 200 + r('x') * 680 + Math.sin(f / 30 + k) * 40, cy = 420 + r('y') * 900 + Math.cos(f / 26 + k) * 40;
        const rad = (120 + r('r') * 160) * (0.8 + 0.2 * Math.sin(f / 14 + k));
        return <circle key={k} cx={cx} cy={cy} r={rad * q} fill={SPARK_COLS[k % 5]} opacity={0.42 * q} filter="url(#lb18)" />;
      })}
      {[0, 1, 2].map((k) => {
        const rr = ((f * 3 + k * 140) % 420) + 40;
        return <circle key={'r' + k} cx={540} cy={820} r={rr} fill="none" stroke={SPARK_COLS[(k + 1) % 5]} strokeWidth={10} opacity={bloom * (1 - rr / 460) * 0.9} filter="url(#lb4)" />;
      })}
      {new Array(9 * 11).fill(0).map((_, k) => {
        const i = k % 9, j = Math.floor(k / 9);
        const x = 140 + i * 100 + Math.sin(j / 2 + f / 9) * 26, y = 380 + j * 100 + Math.cos(i / 2 + f / 11) * 26;
        const tw = Math.max(0, Math.sin(f / 4 + i * 1.7 + j * 2.3));
        return <circle key={'g' + k} cx={x} cy={y} r={5 + 5 * tw} fill={tw > 0.8 ? '#9fc2ff' : '#ffffff'} opacity={bloom * (0.25 + 0.6 * tw)} />;
      })}
    </svg>
    {/* eyelid edges */}
    <div style={{position: 'absolute', left: -200, right: -200, top: -1250, height: 1500, borderRadius: '50%', boxShadow: '0 0 0 600px #050510', opacity: 0.0}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 50% 47%, transparent 60%, rgba(5,5,16,0.95) 100%)'}} />
  </AbsoluteFill>
);

/* ---------- 1. HOOK (even date = cutaway-first): frame 0 = eye cutaway, lid shut, finger pressing, retina sparking ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const saw = wf('hook', 'saw');
  const cam: Cam = {fx: lerp(f, [0, d], [470, 520], inOut), fy: lerp(f, [0, d], [640, 660], inOut), s: lerp(f, [0, d], [1.0, 1.18], inOut), cy: 760};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Eye f={f} rays={0} strand={null} gel={0.45} /><EyeFx f={f} sparks={lerp(f, [0, saw, saw + 6], [0.75, 0.85, 1.25])} blocked={1} /></Focus>
      <Tag x={60} y={190} color={C.coral} text="NO LIGHT IN" o={lerp(f, [0, 4], [0.85, 1])} size={56} />
      <Callout p={toS(cam, onRet(-100)[0], onRet(-100)[1])} lx={940} ly={340} right text="RETINA: FIRING" color={C.mint} o={lerp(f, [saw - 6, saw + 2], [0, 1])} size={48} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 2. GAP: the view behind your lids — colours bloom; where from? ---------- */
const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const colors = wf('gap', 'colors'), where = wf('gap', 'where');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.08, 1.0], inOut))}}><Lids f={f} bloom={lerp(f, [0, colors, colors + 24], [0.3, 0.55, 1])} /></div>
      <Tag x={0} y={250} center color={C.bone} text="BEHIND CLOSED LIDS" o={lerp(f, [0, 6, where - 6, where], [0, 1, 1, 0])} size={46} />
      <Stamp f={f} at={where} text="WHERE FROM?" color={C.cyan} y={1150} size={96} />
      <Tag x={0} y={1720} center color={C.mint} text="EYE DOCTORS: DON'T RUB HARD" o={lerp(f, [6, 14], [0, 0.95])} size={36} />
    </AbsoluteFill>
  );
};

/* ---------- 3. RETINA: back into the cutaway, travel to the back wall, then down to the cell layer ---------- */
const Retina: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const back = wf('retina', 'back'), ret = wf('retina', 'retina'), cells = wf('retina', 'light-sensing');
  const cam: Cam = {fx: lerp(f, [0, ret, cells], [500, 760, 820], inOut), fy: lerp(f, [0, ret, cells], [700, 520, 480], inOut), s: lerp(f, [0, ret, cells, cells + 14], [0.95, 1.8, 3.4, 6], inOut)};
  const toTissue = lerp(f, [cells + 4, cells + 16], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <div style={{opacity: 1 - toTissue}}>
        <Focus {...cam}><Eye f={f} rays={0} strand={null} gel={0.4} /></Focus>
        <Callout p={toS(cam, onRet(-90)[0], onRet(-90)[1])} lx={140} ly={1180} text="RETINA" color={C.retina} o={lerp(f, [ret - 6, ret + 2, cells, cells + 6], [0, 1, 1, 0])} size={58} />
        <Tag x={60} y={240} color={C.cyan} text="BACK OF THE EYE" o={lerp(f, [back - 4, back + 4, cells, cells + 4], [0, 1, 1, 0])} size={46} />
      </div>
      <div style={{opacity: toTissue}}>
        <Tissue f={f} />
        <Tag x={0} y={1270} center color={C.retina} text="LIGHT-SENSING CELLS" o={toTissue} size={52} />
        <Locator o={toTissue} f={f} a={-60} />
      </div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 4. NORMAL: light in → cells fire → optic nerve → brain ---------- */
const Normal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fire = wf('normal', 'fire'), nerve = wf('normal', 'nerve'), brain = wf('normal', 'brain');
  const cam: Cam = {fx: lerp(f, [0, fire, nerve, brain], [470, 560, 820, 900], inOut), fy: lerp(f, [0, nerve, brain], [700, 760, 780], inOut), s: lerp(f, [0, fire, nerve], [1.25, 1.0, 1.25], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus {...cam}>
        <Eye f={f} rays={1} strand={null} gel={0.4} />
        <EyeFx f={f} lid={0} press={0} sparks={lerp(f, [fire - 3, fire + 4], [0, 0.6])} pulses={lerp(f, [fire, nerve], [0, 1])} />
      </Focus>
      <Tag x={60} y={240} color={C.amber} text="LIGHT IN" o={lerp(f, [0, 6, fire, fire + 6], [0, 1, 1, 0])} size={50} />
      <Tag x={60} y={240} color={C.mint} text="CELLS FIRE" o={lerp(f, [fire, fire + 6, nerve - 4, nerve + 2], [0, 1, 1, 0])} size={50} />
      <Callout p={toS(cam, 1010, 810)} lx={520} ly={1230} right text="OPTIC NERVE" color={'#f3d27a'} o={lerp(f, [nerve - 6, nerve + 2], [0, 1])} size={48} />
      <Tag x={560} y={330} color={C.cyan} text="TO BRAIN →" o={lerp(f, [brain - 6, brain + 2], [0, 1])} size={50} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 5. REVEAL (signature): same cell layer, no light — pressure bends it and the cells fire anyway ---------- */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const press = wf('reveal', 'pressing'), deforms = wf('reveal', 'deforms'), fire = wf('reveal', 'fire');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.06], inOut))}}>
        <Tissue f={f} bend={lerp(f, [press, deforms + 6], [0, 1])} fire={lerp(f, [fire - 4, fire + 4], [0, 1.2])} pulse={lerp(f, [fire, fire + 10], [0, 1])} />
      </div>
      <Tag x={60} y={250} color={C.coral} text="NO LIGHT" o={lerp(f, [0, 6], [0, 1])} size={50} />
      <Tag x={60} y={1290} color={C.coral} text="PRESSURE" o={lerp(f, [press - 2, press + 6, fire - 2, fire + 4], [0, 1, 1, 0])} size={52} />
      <Stamp f={f} at={fire} text="FIRE ANYWAY" color={C.mint} y={400} size={92} />
      <Locator o={1} f={f} a={-60} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 6. BRAIN: the signal arrives; the brain only knows "the retina fired" = light ---------- */
const BrainOutline: React.FC<{f: number; glow: number}> = ({f, glow}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs><filter id="bb10"><feGaussianBlur stdDeviation="12" /></filter></defs>
    <path d="M300 560 C300 360 520 260 700 290 C880 300 1010 420 1010 590 C1010 700 960 780 870 800 C820 860 700 870 640 830 C560 860 430 840 380 780 C320 740 300 660 300 560 Z" fill="rgba(56,225,255,0.08)" stroke={C.cyan} strokeWidth={6} />
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M${380 + k * 140} ${360 + (k % 2) * 40} C${420 + k * 140} ${470} ${360 + k * 140} ${560} ${410 + k * 140} ${690}`} fill="none" stroke={C.cyan} strokeWidth={4} opacity={0.45} />)}
    {/* visual cortex at the back of the brain */}
    <ellipse cx={930} cy={640} rx={90} ry={120} fill={C.mint} opacity={0.25 + 0.5 * glow * (0.7 + 0.3 * Math.sin(f / 3))} filter="url(#bb10)" />
    <ellipse cx={930} cy={640} rx={70} ry={100} fill="none" stroke={C.mint} strokeWidth={5} opacity={0.4 + 0.6 * glow} />
  </svg>
);
const Brain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tell = wf('brain', 'tell'), light = wf('brain', 'light');
  const cam: Cam = {fx: 500, fy: 700, s: 0.5, cx: 250, cy: 1120};
  const path = (t: number) => {
    const p0 = toS(cam, 1100, 840), p1 = [700, 980], p2 = [930, 640];
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  };
  const p0 = toS(cam, 1100, 840);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <BrainOutline f={f} glow={lerp(f, [light - 6, light + 4], [0.2, 1])} />
      <Focus {...cam}><Eye f={f} rays={0} strand={null} gel={0.4} /><EyeFx f={f} sparks={0.9} /></Focus>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={`M${p0[0]} ${p0[1]} Q700 980 930 640`} fill="none" stroke="#f3d27a" strokeWidth={14} opacity={0.75} />
        {new Array(6).fill(0).map((_, k) => { const p = path((f / 26 + k / 6) % 1); return <circle key={k} cx={p[0]} cy={p[1]} r={14} fill={SPARK_COLS[k]} />; })}
      </svg>
      <Tag x={60} y={210} color={C.coral} text="PRESSURE?" o={lerp(f, [tell - 8, tell, light - 4, light + 2], [0, 1, 1, 0.35])} size={46} />
      <Tag x={400} y={210} color={C.amber} text="LIGHT?" o={lerp(f, [tell - 2, tell + 6, light - 4, light + 2], [0, 1, 1, 0.35])} size={46} />
      <Callout p={[930, 640]} lx={560} ly={1300} text="VISION AREA" color={C.mint} o={lerp(f, [4, 12], [0, 1])} size={42} />
      <Stamp f={f} at={light} text="= LIGHT" color={C.mint} y={300} size={110} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 7. NAME: the blooms get their name; the leading idea — they start in the retina ---------- */
const Name: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ph = wf('name', 'phosphenes'), think = wf('name', 'think'), here = wf('name', 'here');
  const inE = lerp(f, [think - 6, think + 8], [0, 1]);
  const cam: Cam = {fx: lerp(f, [think, d], [520, 600], inOut), fy: lerp(f, [think, d], [640, 560], inOut), s: lerp(f, [think - 6, think + 8, d], [0.35, 0.78, 0.95], inOut), cy: lerp(f, [think - 6, think + 8], [1700, 980], inOut)};
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.1], inOut)), opacity: 1 - 0.8 * inE}}><Lids f={f + 140} bloom={1} /></div>
      {inE > 0 && <div style={{opacity: inE}}><Focus {...cam}><Eye f={f} rays={0} strand={null} gel={0.45} /><EyeFx f={f} sparks={lerp(f, [here - 4, here + 4], [0.9, 1.3])} /></Focus></div>}
      <Tag x={0} y={300} center color={C.cyan} text="PRESSURE" o={lerp(f, [ph - 14, ph - 6], [0, 1])} size={70} />
      <Tag x={0} y={420} center color={C.cyan} text="PHOSPHENES" o={lerp(f, [ph - 4, ph + 4], [0, 1])} size={70} />
      <Tag x={0} y={560} center color={C.mint} text="LEADING IDEA: THE RETINA" o={lerp(f, [think - 4, think + 4], [0, 1])} size={44} />
    </AbsoluteFill>
  );
};

/* ---------- 8. WHY: a single flash on the retina — why do eye doctors care? ---------- */
const Why: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const flash = wf('why', 'flash');
  const cam: Cam = {fx: 520, fy: lerp(f, [0, d], [700, 620], inOut), s: lerp(f, [0, d], [1.0, 1.25], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Eye f={f} rays={0} strand={null} gel={0.55} flash={lerp(f, [flash - 3, flash + 2], [0, 1])} /></Focus>
      <Stamp f={f} at={flash - 2} text="A FLASH?" color="#ffffff" y={250} size={104} />
      <Tag x={0} y={1280} center color={C.bone} text="EYES OPEN · NO RUBBING" o={lerp(f, [0, 8], [0, 1])} size={42} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 9. TUG: the gel pulls on the retina → it fires the same way (doctor card on screen) ---------- */
const Tug: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tug = wf('tug', 'tugged'), same = wf('tug', 'same'), rub = wf('tug', 'rubbing');
  const cam: Cam = {fx: lerp(f, [0, tug + 10], [520, 640], inOut), fy: lerp(f, [0, tug + 10], [700, 520], inOut), s: lerp(f, [0, tug + 10, d], [1.1, 1.6, 1.7], inOut), cy: 860};
  const tp = onRet(-60);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}>
        <Eye f={f} rays={0} strand={null} gel={0.6} detach={lerp(f, [tug - 10, tug + 6], [0, 1])} flash={lerp(f, [same - 3, same + 3], [0, 1])} />
        <EyeFx f={f} lid={0} press={0} sparks={0} pulses={lerp(f, [same, same + 8], [0, 1])} tugA={-60} tug={lerp(f, [tug - 8, tug + 6], [0, 1])} />
      </Focus>
      <Callout p={toS(cam, tp[0], tp[1])} lx={110} ly={1240} text="RETINA TUGGED" color={C.coral} o={lerp(f, [tug - 4, tug + 4], [0, 1])} size={50} />
      <Tag x={60} y={1330} color={C.bone} text="NO RUBBING" o={lerp(f, [rub - 6, rub + 2], [0, 1])} size={42} />
      <Doctor o={lerp(f, [tug - 6, tug + 4], [0, 1])} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 10. LOOP: back to frame 0 — lid shut, finger, retina sparking ---------- */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const said = wf('loop', 'said');
  const cam: Cam = {fx: lerp(f, [0, d], [540, 470], inOut), fy: lerp(f, [0, d], [680, 640], inOut), s: lerp(f, [0, d], [1.3, 1.0], inOut), cy: 760};
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam}><Eye f={f} rays={0} strand={null} gel={0.45} /><EyeFx f={f} sparks={lerp(f, [said - 4, said + 4], [0.8, 1.2])} blocked={1} /></Focus>
      <Tag x={0} y={1270} center color={C.coral} text="NO LIGHT IN" o={lerp(f, [0, 6], [0, 1])} size={50} />
      <Doctor o={1} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [said, said + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const PhosVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={6} map={{hook: Hook, gap: Gap, retina: Retina, normal: Normal, reveal: Reveal, brain: Brain, name: Name, why: Why, tug: Tug, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['light', 'saw', 'colors', 'retina', 'cells', 'fire', 'nerve', 'brain', 'pressing', 'deforms', 'phosphenes', 'flash', 'tugged']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const phosFrames = Math.ceil((timing.duration + TAIL) * FPS);
