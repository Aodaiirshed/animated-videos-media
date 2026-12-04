import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/wonderfloaters_scenes.json';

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
  <div style={{position: 'absolute', left: 60, right: 60, top: 130, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 38, lineHeight: 1.25, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.88)', border: `3px solid ${C.coral}`, opacity: o}}>
    Sudden new floaters, flashes or a dark curtain?<br /><span style={{color: C.coral}}>See an eye doctor right away.</span>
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

/* ---------- POV: what you see (sky / white wall) with a translucent floater ---------- */
const Pov: React.FC<{f: number; wall?: number; sq?: number[]; sqO?: number; blur?: number; extra?: number}> = ({f, wall = 0, sq = [540, 800], sqO = 1, blur = 0, extra = 0}) => {
  const pts = strandPts(sq[0], sq[1], f, 'pov', 420).map(([x, y]) => [x, y]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #2e7fd6 0%, #5fa8ec 55%, #9fd0f7 100%)'}} />
      {[0, 1, 2, 3].map((i) => {
        const x = ((i * 380 + f * (1.2 + i * 0.4)) % 1500) - 300;
        return <div key={i} style={{position: 'absolute', left: x, top: 260 + i * 330, width: 420 + i * 60, height: 120, borderRadius: 80, background: '#ffffff', opacity: 0.55, filter: 'blur(24px)'}} />;
      })}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #f4f1ea, #e7e3da)', opacity: wall}} />
      <svg width={W} height={H} style={{position: 'absolute', filter: `blur(${1.5 + blur}px)`, opacity: sqO}}>
        <path d={pathOf(pts)} fill="none" stroke="rgba(20,30,50,0.35)" strokeWidth={22} strokeLinecap="round" />
        <path d={pathOf(pts)} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={8} strokeLinecap="round" />
        {[3, 8].map((k) => <circle key={k} cx={pts[k][0] + 30} cy={pts[k][1]} r={18} fill="rgba(255,255,255,0.25)" stroke="rgba(20,30,50,0.35)" strokeWidth={5} />)}
        {new Array(8).fill(0).map((_, k) => {
          const r = (s: string) => random(`pe-${k}-${s}`);
          const q = interpolate(extra, [r('t') * 0.6, r('t') * 0.6 + 0.3], [0, 1], clamp);
          return <circle key={'e' + k} cx={150 + r('x') * 780 + Math.sin(f / 15 + k) * 12} cy={300 + r('y') * 1000} r={10 + r('r') * 14} fill="rgba(255,255,255,0.25)" stroke="rgba(20,30,50,0.4)" strokeWidth={5} opacity={q} />;
        })}
      </svg>
      {/* eye-view vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 52% at 50% 46%, rgba(6,18,31,0) 70%, rgba(6,18,31,0.92) 100%)'}} />
    </AbsoluteFill>
  );
};
const Reticle: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
    <circle cx={x} cy={y} r={80} fill="none" stroke={C.cyan} strokeWidth={6} />
    <circle cx={x} cy={y} r={8} fill={C.cyan} />
    {[0, 90, 180, 270].map((a) => <line key={a} x1={x + Math.cos((a * Math.PI) / 180) * 95} y1={y + Math.sin((a * Math.PI) / 180) * 95} x2={x + Math.cos((a * Math.PI) / 180) * 125} y2={y + Math.sin((a * Math.PI) / 180) * 125} stroke={C.cyan} strokeWidth={6} />)}
  </svg>
);

/* ---------- 1. HOOK (even date = cutaway-first): frame 0 the eye cutaway, light streaming, strand drifting ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const isnt = wf('hook', "isn't"), eye = wf('hook', 'eye');
  const cam: Cam = {fx: lerp(f, [0, d], [470, 500], inOut), fy: 700, s: lerp(f, [0, d], [1.05, 1.15], inOut)};
  const s = [590 + f * 0.6, 700];
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Eye f={f} strand={s} gel={0.6} /></Focus>
      {/* the surface: crossed out */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [isnt - 2, isnt + 5], [0, 1])}}>
        {(() => { const p = toS(cam, 75, 640); return <g><line x1={p[0] - 40} y1={p[1] - 40} x2={p[0] + 40} y2={p[1] + 40} stroke={C.coral} strokeWidth={14} strokeLinecap="round" /><line x1={p[0] + 40} y1={p[1] - 40} x2={p[0] - 40} y2={p[1] + 40} stroke={C.coral} strokeWidth={14} strokeLinecap="round" /></g>; })()}
      </svg>
      <Tag x={60} y={330} color={C.coral} text="NOT ON THE SURFACE" o={lerp(f, [isnt, isnt + 6], [0, 1])} size={44} />
      <Callout p={toS(cam, s[0] + 10, s[1] - 70)} lx={980} ly={330} right text="FLOATER" color={C.cyan} o={lerp(f, [0, 2, eye, eye + 6], [0.7, 1, 1, 0])} size={50} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- 2. INSIDE: push into the gel, strand floats; "never really seen it" ---------- */
const Inside: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fl = wf('inside', 'floating'), never = wf('inside', 'never'), seen = wf('inside', 'seen');
  const s = [620 + f * 0.4, 700];
  const cam: Cam = {fx: lerp(f, [0, never, d], [560, 640, 660], inOut), fy: lerp(f, [0, never], [690, 650], inOut), s: lerp(f, [0, never, d], [1.3, 2.3, 2.4], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Eye f={f} strand={s} gel={0.7} shadow={lerp(f, [never, seen], [1, 0.4])} /></Focus>
      <Tag x={60} y={330} color={C.cyan} text="INSIDE THE EYE" o={lerp(f, [fl - 4, fl + 4], [0, 1])} size={50} />
      <Stamp f={f} at={seen} text="NEVER SEEN IT?" color={C.bone} y={1200} size={70} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 3. SKY: your view — blue sky, then a white wall, and the drifting thread ---------- */
const Sky: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wall = wf('sky', 'wall'), there = wf('sky', 'there'), thread = wf('sky', 'thread');
  const sqO = lerp(f, [there - 4, there + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Pov f={f} wall={lerp(f, [wall - 6, wall + 4, there - 4, there + 6], [0, 1, 1, 0])} sq={[560 - (f - there) * 1.2, 760 + Math.sin(f / 20) * 20]} sqO={sqO} />
      <Tag x={0} y={250} center color={C.bone} text="YOUR VIEW" o={lerp(f, [0, 6], [0, 1])} size={44} />
      <Tag x={0} y={1230} center color={C.coral} text="A DRIFTING THREAD" o={lerp(f, [thread - 4, thread + 4], [0, 1])} size={46} />
    </AbsoluteFill>
  );
};

/* ---------- 4. CHASE: look straight at it → it darts away ---------- */
const Chase: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const look = wf('chase', 'look'), darts = wf('chase', 'darts');
  const sx = 520 - 50 * 1.2 - f * 0.6 + lerp(f, [darts - 2, darts + 8], [0, 330], inOut) + lerp(f, [darts + 8, d], [0, 60]);
  const sy = 760 + lerp(f, [darts - 2, darts + 8], [0, -140], inOut);
  const rx = lerp(f, [look, darts - 2, darts + 6, d], [860, 520, 600, 760], inOut);
  const ry = lerp(f, [look, darts - 2, darts + 6, d], [1150, 800, 780, 660], inOut);
  return (
    <AbsoluteFill>
      <Pov f={f} sq={[sx, sy]} blur={4 * interpolate(f, [darts - 2, darts + 3, darts + 8], [0, 1, 0], clamp)} />
      <Reticle x={rx} y={ry} o={lerp(f, [look - 4, look + 4], [0, 1])} />
      <Tag x={0} y={250} center color={C.coral} text="IT DARTS AWAY" o={lerp(f, [darts, darts + 6], [0, 1])} size={50} />
    </AbsoluteFill>
  );
};

/* ---------- 5. GEL: back inside — the vitreous gel, with collagen fibres ---------- */
const Gel: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const clear = wf('gel', 'clear'), vit = wf('gel', 'vitreous'), col = wf('gel', 'collagen');
  const cam: Cam = {fx: lerp(f, [0, col, d], [480, 530, 560], inOut), fy: 700, s: lerp(f, [0, col, d], [1.0, 1.12, 1.18], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Eye f={f} strand={null} gel={lerp(f, [clear - 6, clear + 8], [0.2, 0.9])} fibres={lerp(f, [col - 4, col + 10], [0, 1])} rays={0.4} /></Focus>
      <Callout p={toS(cam, 520, 820)} lx={100} ly={1345} text="VITREOUS GEL" color={C.gel} o={lerp(f, [vit - 3, vit + 5], [0, 1])} size={46} />
      <Callout p={toS(cam, 640, 560)} lx={980} ly={250} right text="COLLAGEN FIBRES" color={C.bone} o={lerp(f, [col - 2, col + 6], [0, 1])} size={44} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 6. CLUMP: tissue-level zoom — gel liquefies into pockets, fibres bundle into strands ---------- */
const Clump: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const age = wf('clump', 'age'), liq = wf('clump', 'liquid'), cl = wf('clump', 'clump');
  const zin = lerp(f, [0, 14], [0, 1], inOut);
  const lq = lerp(f, [liq - 8, liq + 14], [0, 1], inOut);
  const c = lerp(f, [cl - 6, cl + 30], [0, 1], inOut);
  const bundles = [[360, 620, 0.6], [640, 820, -0.5], [520, 1080, 0.15]];
  const pockets = [[300, 900, 120], [760, 560, 140], [780, 1060, 110], [420, 420, 100]];
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.gel} />
      <AbsoluteFill style={{scale: String(0.7 + 0.3 * zin), opacity: zin}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs><filter id="cb"><feGaussianBlur stdDeviation="10" /></filter></defs>
          <circle cx={540} cy={800} r={520} fill={C.gel} opacity={0.12} />
          {pockets.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r * lq} fill="#bdf6ff" opacity={0.22} stroke="#bdf6ff" strokeOpacity={0.5} strokeWidth={3} />
          ))}
          {new Array(60).fill(0).map((_, i) => {
            const r = (s: string) => random(`cf-${i}-${s}`);
            const b = bundles[i % 3];
            const x0 = 140 + r('x') * 800, y0 = 330 + r('y') * 940, a0 = r('a') * Math.PI;
            const x1 = b[0] + (r('o') - 0.5) * 30, y1 = b[1] + (r('p') - 0.5) * 30, a1 = b[2] + (r('q') - 0.5) * 0.15;
            const x = x0 + (x1 - x0) * c, y = y0 + (y1 - y0) * c, a = a0 + (a1 - a0) * c;
            const L = 150 + r('l') * 70 + 80 * c;
            const wob = Math.sin(f / 14 + i) * 10 * (1 - c * 0.6);
            return <path key={i} d={`M${x - Math.cos(a) * L / 2} ${y - Math.sin(a) * L / 2} Q${x + wob} ${y - wob} ${x + Math.cos(a) * L / 2} ${y + Math.sin(a) * L / 2}`} fill="none" stroke={C.bone} strokeWidth={3 + 2 * c} opacity={0.65 + 0.3 * c} />;
          })}
          {bundles.map(([x, y], i) => <circle key={'g' + i} cx={x} cy={y} r={120} fill={C.cyan} opacity={0.2 * c} filter="url(#cb)" />)}
        </svg>
      </AbsoluteFill>
      <Tag x={60} y={300} color={C.amber} text="WITH AGE" o={lerp(f, [age - 2, age + 5], [0, 1])} size={50} />
      <Tag x={60} y={400} color={C.gel} text="GEL TURNS LIQUID" o={lerp(f, [liq - 2, liq + 5], [0, 1])} size={44} />
      <Tag x={0} y={1250} center color={C.cyan} text="FIBRES CLUMP INTO STRANDS" o={lerp(f, [cl, cl + 6], [0, 1])} size={44} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 7. REVEAL (signature): light hits the strand → shadow on the retina → that's what you see ---------- */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const light = wf('reveal', 'light'), shadow = wf('reveal', 'shadow'), ret = wf('reveal', 'retina'), see = wf('reveal', 'see');
  const s = [600, 700];
  const sh = proj([s[0], s[1] - 60]);
  const cam: Cam = {fx: lerp(f, [0, ret - 6, ret + 14, d], [520, 520, sh[0] - 120, sh[0] - 140], inOut), fy: lerp(f, [0, ret + 14], [700, sh[1]], inOut), s: lerp(f, [0, ret - 6, ret + 14, d], [1.1, 1.15, 2.1, 2.2], inOut)};
  const showSh = lerp(f, [shadow - 4, shadow + 8], [0, 1]);
  const pov = lerp(f, [see - 6, see + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus {...cam}><Eye f={f} strand={s} gel={0.6} rays={lerp(f, [light - 6, light + 4], [0.3, 1])} shadow={showSh} /></Focus>
      <Tag x={60} y={300} color={C.amber} text="LIGHT IN" o={lerp(f, [light - 2, light + 5, shadow, shadow + 6], [0, 1, 1, 0])} size={48} />
      <Callout p={toS(cam, sh[0] - 4, sh[1])} lx={110} ly={1330} text="SHADOW ON RETINA" color={C.coral} o={lerp(f, [ret, ret + 8], [0, 1])} size={44} />
      {/* inset: the shadow is the squiggle you see */}
      <div style={{position: 'absolute', right: 60, top: 260, width: 340, height: 340, borderRadius: 170, overflow: 'hidden', border: `5px solid ${C.cyan}`, boxShadow: `0 0 30px ${C.cyan}`, opacity: pov, scale: String(0.8 + 0.2 * pov)}}>
        <div style={{position: 'absolute', left: 170 - 540, top: 170 - 960, width: W, height: H, transformOrigin: '540px 960px', scale: '0.5'}}><Pov f={f} sq={[540, 960]} /></div>
      </div>
      <Tag x={600} y={660} color={C.cyan} text="= WHAT YOU SEE" o={pov} size={36} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 8. DART: the eye flicks → the gel lags and swirls → shadow slides, keeps drifting ---------- */
const Dart: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const moves = wf('dart', 'moves'), slides = wf('dart', 'slides'), stop = wf('dart', 'stop');
  const rot = lerp(f, [moves - 2, moves + 6, stop - 10, stop - 2], [0, -22, -22, 4], inOut);
  // gel lags behind the eye and keeps going after the eye stops
  const lagAbs = lerp(f, [moves + 2, slides + 10, stop + 4, d], [0, -18, -6, 14], inOut);
  const lag = lagAbs - rot;
  const cam: Cam = {fx: 520, fy: 700, s: lerp(f, [0, d], [1.15, 1.25], inOut)};
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Eye f={f} strand={[600, 700]} rot={rot} lag={lag} gel={0.6} /></Focus>
      <Tag x={60} y={300} color={C.cyan} text="EYE MOVES" o={lerp(f, [moves - 2, moves + 5], [0, 1])} size={46} />
      <Tag x={60} y={400} color={C.gel} text="GEL SWIRLS" o={lerp(f, [slides - 4, slides + 4], [0, 1])} size={46} />
      <Tag x={0} y={1250} center color={C.amber} text="EYE STOPS — IT KEEPS DRIFTING" o={lerp(f, [stop - 2, stop + 6], [0, 1])} size={42} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 9. WARN: most harmless → sudden shower + flashes can signal a retinal tear (doctor card on screen) ---------- */
const Warn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const harm = wf('warn', 'harmless'), shower = wf('warn', 'shower'), flashes = wf('warn', 'flashes'), tear = wf('warn', 'tear');
  const cam: Cam = {fx: lerp(f, [0, tear - 10, tear + 10], [520, 560, 640], inOut), fy: lerp(f, [0, tear - 10, tear + 10], [700, 640, 520], inOut), s: lerp(f, [0, tear - 10, tear + 10, d], [1.1, 1.15, 1.6, 1.7], inOut)};
  const tp = [E.x + R_RET * Math.cos(-1.05), E.y + R_RET * Math.sin(-1.05)];
  return (
    <AbsoluteFill>
      <Bg f={f} tint={f > shower ? C.coral : C.mint} />
      <Focus {...cam}><Eye f={f} strand={[600, 700]} gel={0.6} shower={lerp(f, [shower - 4, shower + 16], [0, 1])} flash={lerp(f, [flashes - 2, flashes + 3], [0, 1])} detach={lerp(f, [flashes, tear], [0, 1])} tear={lerp(f, [tear - 4, tear + 6], [0, 1])} /></Focus>
      <Tag x={0} y={1180} center color={C.mint} text="MOST: HARMLESS" o={lerp(f, [harm - 4, harm + 4, shower - 2, shower + 4], [0, 1, 1, 0])} size={50} />
      <Tag x={60} y={1180} color={C.bone} text="SUDDEN SHOWER" o={lerp(f, [shower, shower + 6, tear - 4, tear + 2], [0, 1, 1, 0])} size={44} />
      <Tag x={60} y={1280} color="#ffffff" text="+ FLASHES" o={lerp(f, [flashes - 2, flashes + 4, tear - 4, tear + 2], [0, 1, 1, 0])} size={44} />
      <Callout p={toS(cam, tp[0], tp[1])} lx={110} ly={1230} text="RETINAL TEAR" color={C.coral} o={lerp(f, [tear - 2, tear + 6], [0, 1])} size={50} />
      <Doctor o={lerp(f, [shower - 6, shower + 4], [0, 1])} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 10. END: loop to frame 0 — the cutaway, strand + its shadow ---------- */
const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sh = wf('end', 'shadow');
  const cam: Cam = {fx: lerp(f, [0, d], [560, 520], inOut), fy: 690, s: lerp(f, [0, d], [1.35, 1.15], inOut)};
  const s = [600 + f * 0.3, 700];
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}><Eye f={f} strand={s} gel={0.6} shadow={1} /></Focus>
      <Callout p={toS(cam, s[0] + 10, s[1] - 70)} lx={980} ly={430} right text="SQUIGGLE" color={C.cyan} o={lerp(f, [0, 8], [0, 1])} size={46} />
      {(() => { const p = proj([s[0], s[1]]); return <Callout p={toS(cam, p[0] - 6, p[1])} lx={110} ly={1330} text="ITS SHADOW" color={C.coral} o={lerp(f, [sh - 4, sh + 4], [0, 1])} size={50} />; })()}
      <Doctor o={1} />
      <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: lerp(f, [sh, sh + 10], [0, 0.9])}}>WONDERSYNAPSE</div>
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const FloatersVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={6} map={{hook: Hook, inside: Inside, sky: Sky, chase: Chase, gel: Gel, clump: Clump, reveal: Reveal, dart: Dart, warn: Warn, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['squiggle', 'eye', 'inside', 'sky', 'darts', 'vitreous', 'collagen', 'clump', 'shadow', 'retina', 'harmless', 'flashes', 'tear']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const floatersFrames = Math.ceil((timing.duration + TAIL) * FPS);
