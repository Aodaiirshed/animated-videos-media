import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, SpeedLines, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderSneeze_scenes.json';

/* WonderSynapse 18 Dec 2026 — "Why you should let a sneeze out" (sneeze reflex; 2018 BMJ Case Reports stifled-sneeze case).
   All story scenes new. HUD helpers (Focus / Tag / Callout / Stamp / Doctor) follow the BrainFreeze/Spin kit pattern.
   HOOKTEST cutaway (even date): frame 0 = x-ray window on the neck of a man holding in a sneeze. Key colour: pale clinical teal + coral. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffd27a', air: '#bff4ff', tissue: '#ff9aa8', pale: '#e4f7f4'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';
const SKIN = '#e0ac69';

/* ---------- HUD ---------- */
const LabBg: React.FC<{f: number; tint?: string}> = ({f, tint = C.cyan}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #1a5f7e 0%, ${C.ink} 48%, ${C.bg} 88%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.09}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);
const PaleBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #ffffff 0%, ${C.pale} 38%, #8fd3cf 100%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.16}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke="#2a8c94" strokeWidth={1.5} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#2a8c94" strokeWidth={1.5} />)}
    </svg>
  </AbsoluteFill>
);
type Cam = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<Cam & {children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 860, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);
const toS = (c: Cam, x: number, y: number) => [(c.cx ?? 540) + c.s * (x - c.fx), (c.cy ?? 860) + c.s * (y - c.fy)];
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
  <div style={{position: 'absolute', left: 50, right: 50, top: 100, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 50, lineHeight: 1.2, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.93)', border: `4px solid ${C.coral}`, opacity: o}}>
    Pain, swelling or trouble swallowing after a sneeze?<br /><span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: C.cyan, letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- FRONT: the man (Face rig), a pinching hand, and an x-ray window on the throat ---------- */
const FX = 540, FY = 700, FS = 700; // face centre and crown-to-chin size
const fk = FS / 200;
const NOSE = [FX, FY + 24 * fk];
const THROAT = [FX, FY + 128 * fk]; // centre of the neck window
const Pinch: React.FC<{p: number}> = ({p}) => {
  // p 0 = hand away (off right), 1 = pinching the nose
  const dx = (1 - p) * 520, dy = (1 - p) * 260;
  const nx = NOSE[0] + dx, ny = NOSE[1] + dy;
  const sk = '#d29b5c';
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <path d={`M${nx + 60} ${ny + 40} C${nx + 200} ${ny + 120} ${nx + 330} ${ny + 260} ${nx + 520} ${ny + 330} L${nx + 600} ${ny + 190} C${nx + 420} ${ny + 120} ${nx + 260} ${ny + 20} ${nx + 120} ${ny - 40} Z`} fill={sk} stroke="#8a5a2b" strokeWidth={5} />
      {/* index finger on the far side of the nose, thumb on the near side */}
      <path d={`M${nx + 110} ${ny - 40} C${nx + 40} ${ny - 90} ${nx - 30} ${ny - 70} ${nx - 46} ${ny - 18} C${nx - 52} ${ny + 6} ${nx - 30} ${ny + 14} ${nx - 14} ${ny - 4} C${nx + 10} ${ny - 34} ${nx + 60} ${ny - 26} ${nx + 120} ${ny + 4} Z`} fill={sk} stroke="#8a5a2b" strokeWidth={5} />
      <path d={`M${nx + 100} ${ny + 46} C${nx + 60} ${ny + 40} ${nx + 40} ${ny + 26} ${nx + 30} ${ny + 8} C${nx + 24} ${ny - 10} ${nx + 46} ${ny - 18} ${nx + 58} ${ny - 2} C${nx + 72} ${ny + 14} ${nx + 96} ${ny + 18} ${nx + 120} ${ny + 16} Z`} fill={sk} stroke="#8a5a2b" strokeWidth={5} />
    </svg>
  );
};
/* x-ray window over the neck: the throat tube (pharynx) from the back of the nose/mouth down to the windpipe */
const NeckXray: React.FC<{f: number; o: number; strain: number; tear: number; leak: number; flow?: number}> = ({f, o, strain, tear, leak, flow = 0}) => {
  const [cx, cy] = THROAT;
  const w = 400, h = 320;
  const bulge = 1 + strain * 0.18 + Math.sin(f / 2.2) * 0.02 * strain;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
      <defs>
        <clipPath id="neckwin"><rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={40} /></clipPath>
        <filter id="gl6"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={40} fill="rgba(6,18,31,0.9)" stroke={C.cyan} strokeWidth={6} />
      <g clipPath="url(#neckwin)">
        {new Array(8).fill(0).map((_, i) => <line key={i} x1={cx - w / 2} y1={cy - h / 2 + i * 42} x2={cx + w / 2} y2={cy - h / 2 + i * 42} stroke={C.cyan} strokeWidth={1} opacity={0.18} />)}
        {/* throat tube */}
        <path d={`M${cx - 52 * bulge} ${cy - 170} C${cx - 64 * bulge} ${cy - 40} ${cx - 58 * bulge} ${cy + 60} ${cx - 34} ${cy + 170} L${cx + 34} ${cy + 170} C${cx + 58 * bulge} ${cy + 60} ${cx + 64 * bulge} ${cy - 40} ${cx + 52 * bulge} ${cy - 170} Z`}
          fill={`rgba(255,107,107,${0.25 + 0.35 * strain})`} stroke={C.coral} strokeWidth={7} />
        <path d={`M${cx - 52 * bulge} ${cy - 170} C${cx - 64 * bulge} ${cy - 40} ${cx - 58 * bulge} ${cy + 60} ${cx - 34} ${cy + 170} L${cx + 34} ${cy + 170} C${cx + 58 * bulge} ${cy + 60} ${cx + 64 * bulge} ${cy - 40} ${cx + 52 * bulge} ${cy - 170} Z`}
          fill="none" stroke={C.coral} strokeWidth={20} opacity={0.35 * strain} filter="url(#gl6)" />
        {/* trapped air churning inside */}
        {new Array(22).fill(0).map((_, i) => {
          const r = (k: string) => random(`nx${i}${k}`);
          const yy = cy + 160 - ((r('y') * 330 + f * (3 + 6 * flow + 4 * strain) * (0.6 + r('s'))) % 330);
          const xx = cx + (r('x') - 0.5) * 80 * bulge + Math.sin(f / 3 + i) * 10 * strain;
          return <circle key={i} cx={xx} cy={yy} r={4 + r('z') * 6} fill={C.air} opacity={0.75} />;
        })}
        {/* tear in the back wall + air escaping into the neck tissue */}
        {tear > 0 ? (
          <g>
            <path d={`M${cx + 54} ${cy - 30} l${14 * tear} ${18 * tear} l${-12 * tear} ${16 * tear} l${18 * tear} ${22 * tear} l${-8 * tear} ${20 * tear}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="bevel" />
            <path d={`M${cx + 54} ${cy - 30} l${14 * tear} ${18 * tear} l${-12 * tear} ${16 * tear} l${18 * tear} ${22 * tear} l${-8 * tear} ${20 * tear}`} fill="none" stroke={C.coral} strokeWidth={4} />
          </g>
        ) : null}
        {new Array(16).fill(0).map((_, i) => {
          const r = (k: string) => random(`lk${i}${k}`);
          const t = Math.max(0, leak * 30 - r('d') * 14) / 30;
          if (t <= 0) return null;
          const a = -0.9 + r('a') * 1.8;
          const d = 30 + t * (60 + r('r') * 70);
          return <circle key={i} cx={cx + 64 + Math.cos(a) * d} cy={cy + 10 + Math.sin(a) * d} r={5 + r('z') * 7} fill="none" stroke={C.air} strokeWidth={3} opacity={Math.min(1, t * 2)} />;
        })}
      </g>
    </svg>
  );
};
const Man: React.FC<{f: number; expr: any; to?: any; t?: number; params?: any; tilt?: number; shirt?: string}> = ({f, expr, to, t = 0, params, tilt = 0, shirt = '#24425e'}) => (
  <Face x={FX} y={FY} size={FS} hair="short" hairColor="#2b1d12" skin={SKIN} rim={C.cyan} shirt={shirt} expression={expr} to={to} t={t} params={params} tilt={tilt} seed={3} />
);
const HELD = {lid: 0.12, mouthOpen: 0, teeth: 0, smile: -0.55, browTilt: 0.95, browY: -0.2, sweat: 0.9, blush: 0.9, mouthW: 0.66};

/* ---------- SIDE CUTAWAY: head, airway, brainstem, lung, diaphragm (facing right) ---------- */
const HEAD = 'M470 330 C590 300 690 380 700 500 C702 540 705 560 712 585 L760 655 C764 666 752 672 735 672 L712 676 C716 690 718 700 712 708 C722 716 720 728 708 734 C716 748 712 766 700 784 C690 812 650 830 600 828 L610 900 L620 1060 L410 1060 L420 900 C380 860 340 800 330 720 C310 600 330 380 470 330 Z';
const BODY = 'M330 1040 C420 1010 560 1010 700 1040 C800 1080 830 1180 830 1300 L840 1760 L300 1760 L300 1260 C300 1150 300 1080 330 1040 Z';
const LUNG = 'M500 1120 C560 1090 640 1110 690 1180 C740 1270 760 1420 750 1560 C700 1590 560 1600 420 1580 C380 1460 390 1280 430 1180 C450 1145 470 1130 500 1120 Z';
type SideProps = {f: number; inflate?: number; dia?: number; squeeze?: number; nerve?: number; stem?: number; lining?: number; blocked?: number; tear?: number; airFlow?: number; leak?: number};
const Side: React.FC<SideProps> = ({f, inflate = 0, dia = 0, squeeze = 0, nerve = 0, stem = 0, lining = 0, blocked = 0, tear = 0, airFlow = 0, leak = 0}) => {
  const ls = 1 + 0.1 * inflate - 0.07 * squeeze + Math.sin(f / 1.6) * 0.008 * squeeze;
  const diaY = 1600 + 55 * dia - 20 * squeeze; // dome apex y: contraction flattens and lowers it
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="sb8"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="sb14"><feGaussianBlur stdDeviation="14" /></filter>
        <radialGradient id="lungG" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor={squeeze > 0.3 ? C.coral : C.tissue} stopOpacity="0.55" /><stop offset="1" stopColor={squeeze > 0.3 ? C.coral : C.tissue} stopOpacity="0.12" /></radialGradient>
      </defs>
      {/* body + head shells */}
      <path d={BODY} fill="rgba(56,225,255,0.08)" stroke={C.cyan} strokeWidth={5} opacity={0.85} />
      <path d={HEAD} fill="rgba(56,225,255,0.1)" stroke={C.cyan} strokeWidth={6} />
      {/* ribs (squeeze inward) */}
      {new Array(7).fill(0).map((_, i) => {
        const y = 1130 + i * 66, k = 1 - 0.06 * squeeze;
        return <path key={i} d={`M${560 - 250 * k} ${y} C${560 - 120 * k} ${y - 40} ${560 + 120 * k} ${y - 10} ${560 + 250 * k} ${y + 30}`} fill="none" stroke={C.bone} strokeWidth={8} opacity={0.32 + 0.3 * squeeze} />;
      })}
      {/* brain + brainstem */}
      <path d="M380 420 C430 350 600 340 660 430 C690 480 680 560 620 590 C560 610 470 610 420 590 C370 560 350 480 380 420 Z" fill="rgba(255,210,122,0.12)" stroke={C.amber} strokeWidth={4} opacity={0.8} />
      <path d="M470 590 C478 640 476 690 466 740 L500 744 C512 690 512 640 506 592 Z" fill={stem > 0 ? `rgba(255,210,122,${0.3 + 0.6 * stem})` : 'rgba(255,210,122,0.25)'} stroke={C.amber} strokeWidth={5} />
      {stem > 0 ? <ellipse cx={488} cy={668} rx={60} ry={90} fill={C.amber} opacity={0.35 * stem} filter="url(#sb14)" /> : null}
      {/* nasal cavity + its lining */}
      <path d="M560 600 C620 590 690 600 735 650 C700 668 620 668 560 660 Z" fill="rgba(56,225,255,0.18)" stroke={lining > 0 ? C.coral : C.cyan} strokeWidth={5 + 4 * lining} />
      {lining > 0 ? <path d="M560 600 C620 590 690 600 735 650 C700 668 620 668 560 660 Z" fill="none" stroke={C.coral} strokeWidth={18} opacity={0.5 * lining} filter="url(#sb8)" /> : null}
      {/* mouth cavity */}
      <path d="M580 700 C630 690 690 700 712 716 C690 736 630 742 580 730 Z" fill="rgba(56,225,255,0.14)" stroke={C.cyan} strokeWidth={4} />
      {/* airway: nose & mouth → throat → windpipe → lung */}
      <path d="M560 630 C520 640 515 700 520 760 C524 840 540 900 548 1060 L548 1150" fill="none" stroke={C.cyan} strokeWidth={34} opacity={0.22} strokeLinecap="round" />
      <path d="M580 715 C540 712 525 730 522 760" fill="none" stroke={C.cyan} strokeWidth={26} opacity={0.22} strokeLinecap="round" />
      <path d="M560 630 C520 640 515 700 520 760 C524 840 540 900 548 1060 L548 1150" fill="none" stroke={C.cyan} strokeWidth={4} opacity={0.8} />
      {/* lung (side view) + diaphragm */}
      <g transform={`translate(560 1350) scale(${ls}) translate(-560 -1350)`}>
        <path d={LUNG} fill="url(#lungG)" stroke={squeeze > 0.3 ? C.coral : C.tissue} strokeWidth={6} />
        {new Array(6).fill(0).map((_, i) => <path key={i} d={`M548 1150 C${540 + i * 8} 1250 ${470 + i * 50} 1330 ${450 + i * 55} ${1420 + (i % 3) * 40}`} fill="none" stroke={C.tissue} strokeWidth={4} opacity={0.5} />)}
      </g>
      <path d={`M330 1630 C420 ${diaY - 40} 640 ${diaY - 40} 800 1630`} fill="none" stroke={dia > 0 ? C.mint : C.bone} strokeWidth={10 + 4 * dia} opacity={0.75} />
      {dia > 0 ? <path d={`M330 1630 C420 ${diaY - 40} 640 ${diaY - 40} 800 1630`} fill="none" stroke={C.mint} strokeWidth={30} opacity={0.35 * dia} filter="url(#sb8)" /> : null}
      {/* trigeminal nerve: nose lining → brainstem, with a travelling pulse */}
      {nerve > 0 ? (
        <g>
          <path d="M650 625 C600 600 560 580 520 610 C500 625 494 640 492 660" fill="none" stroke={C.amber} strokeWidth={8} strokeDasharray="420" strokeDashoffset={420 * (1 - Math.min(1, nerve))} />
          <path d="M650 625 C600 600 560 580 520 610 C500 625 494 640 492 660" fill="none" stroke={C.amber} strokeWidth={22} opacity={0.4} filter="url(#sb8)" strokeDasharray="420" strokeDashoffset={420 * (1 - Math.min(1, nerve))} />
        </g>
      ) : null}
      {/* exits blocked */}
      {blocked > 0 ? (
        <g opacity={blocked}>
          <rect x={738} y={630} width={26} height={70} rx={8} fill={C.coral} />
          <rect x={712} y={694} width={26} height={60} rx={8} fill={C.coral} />
        </g>
      ) : null}
      {/* tear at the back of the throat */}
      {tear > 0 ? (
        <g>
          <path d={`M512 735 l${-16 * tear} ${14 * tear} l${12 * tear} ${14 * tear} l${-18 * tear} ${16 * tear} l${10 * tear} ${18 * tear}`} fill="none" stroke="#fff" strokeWidth={9} />
          <path d={`M512 735 l${-16 * tear} ${14 * tear} l${12 * tear} ${14 * tear} l${-18 * tear} ${16 * tear} l${10 * tear} ${18 * tear}`} fill="none" stroke={C.coral} strokeWidth={4} />
          <circle cx={500} cy={770} r={60 * tear} fill={C.coral} opacity={0.3} filter="url(#sb14)" />
        </g>
      ) : null}
      {new Array(18).fill(0).map((_, i) => {
        const r = (k: string) => random(`sl${i}${k}`);
        const t = Math.max(0, leak * 30 - r('d') * 12) / 30;
        if (t <= 0) return null;
        const a = Math.PI * (0.55 + r('a') * 0.9);
        const d = 20 + t * (70 + r('r') * 110);
        return <circle key={i} cx={500 + Math.cos(a) * d * 0.8} cy={790 + Math.abs(Math.sin(a)) * d * 1.3} r={5 + r('z') * 8} fill="none" stroke={C.air} strokeWidth={3} opacity={Math.min(1, t * 2)} />;
      })}
      {/* air particles moving along the airway (airFlow: >0 out, <0 in) */}
      {airFlow !== 0 ? new Array(26).fill(0).map((_, i) => {
        const r = (k: string) => random(`af${i}${k}`);
        const u0 = (r('u') + f * 0.035 * Math.abs(airFlow) * (0.7 + r('s'))) % 1;
        const u = airFlow > 0 ? u0 : 1 - u0; // 0 = lung end, 1 = nose/mouth
        const pts = [[548, 1150], [548, 1060], [540, 900], [524, 800], [520, 720], i % 2 ? [580, 715] : [560, 632], i % 2 ? [712, 718] : [735, 650]];
        const seg = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(seg)), q = seg - k;
        const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * q + (r('j') - 0.5) * 14;
        const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * q + (r('i') - 0.5) * 14;
        return <circle key={i} cx={x} cy={y} r={5 + r('z') * 5} fill={C.air} opacity={0.85} />;
      }) : null}
    </svg>
  );
};

/* ===== 1. HOOK — cutaway first: the throat of a man holding in a sneeze ===== */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tore = wf('hook', 'tore'), sn = wf('hook', 'sneeze');
  const strain = lerp(f, [0, sn - 2], [0.45, 0.6]) + lerp(f, [sn - 2, sn + 3], [0, 0.4]);
  return (
    <AbsoluteFill>
      <PaleBg f={f} />
      <KeyLight cy={760} strength={0.35} color="255,255,255" />
      <Hit f={f} at={0} amp={10} zoom={0.05}>
        <Hit f={f} at={sn} amp={9} zoom={0.035}>
        <Hit f={f} at={tore} amp={22} zoom={0.08}>
          <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.04, 1.12], inOut)), transformOrigin: '50% 62%', translate: '0px 70px'}}>
            <Man f={f} expr="pain" params={{...HELD, blush: 0.6 + 0.4 * strain}} tilt={Math.sin(f / 2.4) * 1.4 * strain} />
            <Pinch p={1} />
            <NeckXray f={f} o={1} strain={strain} tear={lerp(f, [tore, tore + 6], [0, 1])} leak={lerp(f, [tore + 2, tore + 26], [0, 1])} />
          </div>
        </Hit>
        </Hit>
      </Hit>
      <HookTitle words={['HELD', 'IN', 'A', 'SNEEZE']} f={f} y={235} size={132} gap={12} accentWords={[3]} accent={C.coral} color="#ffffff" />
      <Stamp f={f} at={tore} text="TORN" color={C.coral} y={1200} size={120} />
      <Flash f={f} at={tore} color="#ffd0d0" peak={0.6} />
    </AbsoluteFill>
  );
};

/* ===== 2. GAP — whip into the side cutaway: how much force? ===== */
const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const hard = wf('gap', 'hard');
  const cam = camAt(f, [[0, {fx: 560, fy: 900, s: 1.25}], [d, {fx: 560, fy: 960, s: 0.98}]]);
  return (
    <AbsoluteFill>
      <LabBg f={f} />
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <Hit f={f} at={hard} amp={12} zoom={0.04}>
          <Focus {...cam}><Side f={f} airFlow={lerp(f, [hard - 4, hard + 4], [0, 2.4])} squeeze={lerp(f, [hard - 6, hard], [0, 0.6])} /></Focus>
        </Hit>
      </div>
      <Tag y={230} color={C.coral} text="HOW MUCH FORCE?" o={lerp(f, [6, 14], [0, 1])} size={72} />
    </AbsoluteFill>
  );
};

/* ===== 3. TRIGGER — a tickle in the nose lining → trigeminal nerve → brainstem ===== */
const Dust: React.FC<{f: number; o: number; out?: number}> = ({f, o, out = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute', opacity: o, overflow: 'visible'}}>
    {new Array(14).fill(0).map((_, i) => {
      const r = (k: string) => random(`du${i}${k}`);
      const x = 980 - ((r('x') * 260 + f * 2.2) % 300) + out * (600 + r('o') * 500);
      const y = 600 + r('y') * 70 + Math.sin(f / 9 + i) * 10 - out * r('v') * 200;
      return <g key={i} transform={`translate(${x} ${y}) rotate(${f * 4 + i * 30})`}><path d="M-9 -4 L0 -10 L10 -2 L6 9 L-6 8 Z" fill={C.amber} opacity={0.9} /></g>;
    })}
  </svg>
);
const Trigger: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tickle = wf('trigger', 'tickle'), nerve = wf('trigger', 'nerve'), stem = wf('trigger', 'brainstem');
  const cam = camAt(f, [[0, {fx: 680, fy: 630, s: 2.4}], [nerve, {fx: 680, fy: 630, s: 2.4}], [stem, {fx: 560, fy: 630, s: 2.1}], [d, {fx: 540, fy: 640, s: 2.0}]]);
  return (
    <AbsoluteFill>
      <LabBg f={f} />
      <Focus {...cam}>
        <Side f={f} lining={lerp(f, [tickle, tickle + 8], [0, 1])} nerve={lerp(f, [nerve, stem], [0, 1])} stem={lerp(f, [stem - 2, stem + 6], [0, 1])} />
        <Dust f={f} o={lerp(f, [0, 6], [0, 1])} />
      </Focus>
      <Tag y={1140} color={C.coral} text="TICKLE" o={lerp(f, [tickle, tickle + 6], [0, 1]) * lerp(f, [nerve - 4, nerve + 2], [1, 0])} />
      <Tag y={1140} color={C.amber} text="NERVE → BRAINSTEM" o={lerp(f, [nerve + 2, nerve + 10], [0, 1])} size={60} />
    </AbsoluteFill>
  );
};

/* ===== 4. LOAD — brainstem takes over: deep breath in, diaphragm + chest muscles squeeze ===== */
const Load: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const over = wf('load', 'over'), deep = wf('load', 'deep'), dia = wf('load', 'diaphragm'), sq = wf('load', 'squeeze'), hard = wf('load', 'hard');
  const cam = camAt(f, [[0, {fx: 520, fy: 680, s: 1.7}], [over + 4, {fx: 540, fy: 1000, s: 0.95}], [dia, {fx: 560, fy: 1300, s: 1.15}], [d, {fx: 560, fy: 1260, s: 1.25}]]);
  const sh = sq > 0 ? Math.sin(f * 2.1) * lerp(f, [sq, sq + 4], [0, 4]) : 0;
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.mint} />
      <div style={{position: 'absolute', inset: 0, translate: `${sh}px 0px`}}>
        <Focus {...cam}>
          <Side f={f} stem={lerp(f, [0, over + 10], [1, 0.4])} inflate={lerp(f, [deep, deep + 18], [0, 1])} airFlow={f > deep - 2 && f < dia ? -1.6 : 0}
            dia={lerp(f, [dia, dia + 10], [0, 1])} squeeze={lerp(f, [sq, hard + 4], [0, 1])} />
          {/* command lines from brainstem down to the chest */}
          <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
            {[0, 1, 2].map((i) => {
              const p = lerp(f, [over - 6 + i * 3, over + 14 + i * 3], [0, 1]);
              return <path key={i} d={`M488 740 C${470 + i * 30} 900 ${430 + i * 90} 1200 ${400 + i * 160} 1560`} fill="none" stroke={C.amber} strokeWidth={5} strokeDasharray="1000" strokeDashoffset={1000 * (1 - p)} opacity={0.75 * lerp(f, [dia + 20, dia + 40], [1, 0.3])} />;
            })}
          </svg>
        </Focus>
      </div>
      <Tag y={230} color={C.air} text="DEEP BREATH IN" o={lerp(f, [deep, deep + 6], [0, 1]) * lerp(f, [dia - 6, dia], [1, 0])} />
      <Tag y={230} color={C.mint} text="DIAPHRAGM" o={lerp(f, [dia, dia + 6], [0, 1]) * lerp(f, [sq - 6, sq], [1, 0])} />
      <Tag y={230} color={C.coral} text="SQUEEZE" o={lerp(f, [sq, sq + 5], [0, 1])} size={80} />
    </AbsoluteFill>
  );
};

/* ===== 5. BLAST — signature: the sneeze bursts out of nose and mouth, irritant blown away ===== */
const Spray: React.FC<{f: number; at: number; ox: number; oy: number; n?: number; spread?: number; o?: number}> = ({f, at, ox, oy, n = 70, spread = 0.5, o = 1}) => {
  if (f < at) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: string) => random(`sp${i}${k}`);
        const t = (f - at - r('d') * 22) / 30;
        if (t < 0) return null;
        const a = (r('a') - 0.5) * spread * 2;
        const dist = (1 - Math.exp(-t * 1.6)) * (260 + r('r') * 520);
        const x = ox + Math.cos(a) * dist, y = oy + Math.sin(a) * dist + t * t * 60;
        const len = 18 + 50 * Math.exp(-t * 2);
        return <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * len} y2={y - Math.sin(a) * len} stroke={i % 5 === 0 ? C.mint : C.air} strokeWidth={4 + r('z') * 6} strokeLinecap="round" opacity={Math.max(0, 1 - t * 0.55)} />;
      })}
    </svg>
  );
};
const Blast: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const bursts = wf('blast', 'bursts'), irr = wf('blast', 'irritant');
  const cam = camAt(f, [[0, {fx: 600, fy: 800, s: 1.15}], [bursts, {fx: 740, fy: 720, s: 1.4}], [d, {fx: 780, fy: 700, s: 1.3}]]);
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.air} />
      <Hit f={f} at={bursts} amp={24} zoom={0.1}>
        <Focus {...cam}>
          <Side f={f} squeeze={lerp(f, [0, bursts], [1, 0.2])} inflate={lerp(f, [bursts, bursts + 12], [1, 0])} airFlow={f >= bursts - 2 ? 3 : 0} lining={lerp(f, [0, bursts], [0.6, 0])} />
          <Spray f={f} at={bursts} ox={760} oy={655} spread={0.35} />
          <Spray f={f} at={bursts + 1} ox={724} oy={722} spread={0.4} n={50} />
          <Dust f={f} o={lerp(f, [bursts, irr + 20], [1, 0])} out={lerp(f, [bursts, irr + 6], [0, 1])} />
        </Focus>
        {f >= bursts ? <SpeedLines f={f} cx={980} cy={740} opacity={0.2 * lerp(f, [bursts, bursts + 30], [1, 0])} color={C.air} inner={300} /> : null}
      </Hit>
      <Flash f={f} at={bursts} color="#d8fbff" peak={0.7} />
      <Stamp f={f} at={bursts} text="BLAST" color={C.air} y={240} size={150} until={irr} />
      <Tag y={250} color={C.mint} text="IRRITANT: OUT" o={lerp(f, [irr, irr + 6], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 6. BLOCKED — back to the man: pinched nose, clamped mouth ===== */
const Blocked: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pinched = wf('blocked', 'pinched'), clamped = wf('blocked', 'clamped');
  return (
    <AbsoluteFill>
      <PaleBg f={f} />
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.0, 1.1], inOut)), transformOrigin: '50% 45%'}}>
          <Man f={f} expr="worry" to="pain" t={lerp(f, [clamped - 4, clamped + 6], [0, 1])} params={f > clamped ? {...HELD, lid: 0.25} : {mouthOpen: 0.25}} />
          <Pinch p={lerp(f, [pinched - 8, pinched + 2], [0, 1])} />
        </div>
      </div>
      <Tag y={240} color={C.coral} text="NOSE: SHUT" o={lerp(f, [pinched, pinched + 6], [0, 1]) * lerp(f, [clamped - 4, clamped], [1, 0])} size={72} />
      <Tag y={240} color={C.coral} text="MOUTH: SHUT" o={lerp(f, [clamped, clamped + 6], [0, 1])} size={72} />
    </AbsoluteFill>
  );
};

/* ===== 7. RUPTURE — signature 2: the blast hits closed exits and tears the back of the throat ===== */
const Rupture: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const blast = wf('rupture', 'blast'), nowhere = wf('rupture', 'nowhere'), tore = wf('rupture', 'tore');
  const cam = camAt(f, [[0, {fx: 580, fy: 900, s: 1.05}], [nowhere, {fx: 600, fy: 720, s: 1.9}], [tore, {fx: 540, fy: 760, s: 2.3}], [d, {fx: 530, fy: 770, s: 2.45}]]);
  const rattle = f > nowhere && f < tore ? Math.sin(f * 2.4) * 5 : 0;
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} />
      <div style={{position: 'absolute', inset: 0, translate: `${rattle}px 0px`}}>
        <Hit f={f} at={tore} amp={28} zoom={0.1}>
          <Focus {...cam}>
            <Side f={f} blocked={1} squeeze={lerp(f, [blast, nowhere], [0.4, 1])} airFlow={f < nowhere ? 2.4 : f < tore ? -2.2 : 1.2} tear={lerp(f, [tore, tore + 6], [0, 1])} leak={lerp(f, [tore + 2, tore + 30], [0, 1])} />
          </Focus>
        </Hit>
      </div>
      <Tag y={230} color={C.coral} text="NOWHERE TO GO" o={lerp(f, [nowhere, nowhere + 6], [0, 1]) * lerp(f, [tore - 4, tore], [1, 0])} />
      <Tag y={230} color={C.coral} text="BACK OF THROAT: TORN" o={lerp(f, [tore + 2, tore + 8], [0, 1])} size={60} />
      <Flash f={f} at={tore} color="#ffb3b3" peak={0.65} />
    </AbsoluteFill>
  );
};

/* ===== 8. RARE — the case outcome: doctors called it rare; a week to recover (payoff: doctor card on screen) ===== */
const Rare: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rare = wf('rare', 'rare'), rec = wf('rare', 'recovered'), week = wf('rare', 'week');
  return (
    <AbsoluteFill>
      <PaleBg f={f} />
      <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [0.9, 0.84], inOut)), transformOrigin: '540px 700px', translate: '0px 230px'}}>
        <Man f={f} expr="pain" to="relief" t={lerp(f, [rec, week + 6], [0, 1])} shirt="#3b5f7e" />
        <NeckXray f={f} o={1} strain={0} tear={lerp(f, [rec, week + 10], [1, 0])} leak={0} />
      </div>
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Tag y={400} color={C.coral} text="CASE: RARE" o={lerp(f, [rare - 2, rare + 4], [0, 1]) * lerp(f, [rec - 4, rec], [1, 0])} />
      {/* seven day ticks, filling across the recovery line */}
      <div style={{position: 'absolute', top: 395, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14, opacity: lerp(f, [rec, rec + 4], [0, 1])}}>
        {new Array(7).fill(0).map((_, i) => {
          const on = lerp(f, [rec + i * 3, rec + i * 3 + 3], [0, 1]);
          return <div key={i} style={{width: 84, height: 84, borderRadius: 14, border: `5px solid ${C.mint}`, background: `rgba(92,242,181,${0.85 * on})`, boxShadow: `0 0 ${16 * on}px ${C.mint}`}} />;
        })}
      </div>
      <div style={{position: 'absolute', top: 500, left: 0, right: 0, textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 56, color: '#0b2a3a', opacity: lerp(f, [week, week + 6], [0, 1])}}>RECOVERED IN ~1 WEEK</div>
    </AbsoluteFill>
  );
};

/* ===== 9. LOOP — he lets it out: the blast takes its way out (callback to the hook face, new state) ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const blast = wf('loop', 'blast'), out = wf('loop', 'out');
  const sneezeAt = blast - 2;
  const open = f >= sneezeAt;
  return (
    <AbsoluteFill>
      <PaleBg f={f} />
      <Hit f={f} at={sneezeAt} amp={20} zoom={0.08}>
        <div style={{position: 'absolute', inset: 0, scale: String(lerp(f, [0, d], [1.02, 1.1], inOut)), transformOrigin: '50% 45%'}}>
          <Man f={f} expr="calm" to="worry" t={lerp(f, [0, sneezeAt - 6], [0, 1])}
            params={open ? {lid: 0.02, mouthOpen: 0.9, browTilt: 0.6, browY: -0.4, lower: 0.8, smile: -0.2, teeth: 0.3} : {lid: lerp(f, [sneezeAt - 14, sneezeAt], [0.8, 0.3]), mouthOpen: lerp(f, [sneezeAt - 14, sneezeAt], [0.1, 0.5])}}
            tilt={open ? -6 : lerp(f, [sneezeAt - 14, sneezeAt], [0, 6])} />
          <NeckXray f={f} o={1} strain={0} tear={0} leak={0} flow={open ? 3 : 0} />
          <Spray f={f} at={sneezeAt} ox={FX} oy={FY + 50 * fk} spread={3.14} n={110} />
        </div>
      </Hit>
      <Doctor o={1} />
      <Tag y={300} color={C.mint} text="A WAY OUT" o={lerp(f, [out - 10, out], [0, 1])} size={80} />
      <Footer o={lerp(f, [out, out + 10], [0, 0.9])} />
      <Vignette strength={0.25} color="10,60,70" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const SneezeVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, gap: Gap, trigger: Trigger, load: Load, blast: Blast, blocked: Blocked, rupture: Rupture, rare: Rare, loop: Loop}} />
    <Captions words={timing.words} top={1460} active="#ffffff" inactive="#c7d6e8" maxWords={3}
      emph={['sneeze', 'tore', 'throat', 'hard', 'tickle', 'nerve', 'brainstem', 'deep', 'breath', 'diaphragm', 'squeeze', 'bursts', 'nose', 'mouth', 'irritant', 'pinched', 'clamped', 'shut', 'nowhere', 'rare', 'week', 'blast', 'out']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase'}} />
    <Grain opacity={0.04} />
  </AbsoluteFill>
);
export const sneezeFrames = Math.ceil((timing.duration + TAIL) * FPS);
