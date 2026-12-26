import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderNose_scenes.json';

/* WonderSynapse 26 Dec 2026 — "Why your nose runs in the cold".
   One primary mechanism: the nose warms and wets every breath before it reaches the lungs. Cold, dry air sets off nerves in the
   nose → a reflex: vessels swell (heat) and the nose pours out fluid (wet). It makes more than the air can soak up → the extra drips.
   Second source: warm breath out condenses on the cold nose. HOOKTEST cutaway (even date): frame 0 = an x-ray lens beside a cold face
   showing icy air streaming into the nose and a drop forming, the drop already sliding to the nostril. Key colour: frost white +
   tangerine scarf and street-lamp glow (new vs 19–25 Dec). All story scenes new; Focus/Tag/Stamp/Doctor follow the kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', gold: '#ffd166', tang: '#ff8a1f', ice: '#bfe9ff', iceD: '#5fb3e6',
  lining: '#f08aa0', liningD: '#b8506a', blood: '#e2405a', skin: '#efc19b', coat: '#24324f', water: '#9fe8ff', airway: '#0a1b3a', xr: '#16305f'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers (kit pattern) ---------- */
type Cam = {fx: number; fy: number; s: number};
const Focus: React.FC<Cam & {cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 900, children}) => (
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
    <div style={{scale: String(0.85 + 0.15 * o), fontFamily: sora, fontWeight: 800, fontSize: size, color, padding: '8px 26px', border: `5px solid ${color}`, borderRadius: 16, background: 'rgba(10,21,48,0.9)', boxShadow: `0 0 26px ${color}`, whiteSpace: 'nowrap', letterSpacing: 2}}>{text}</div>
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
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Runny nose that won't go away?<br /><span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);

/* ---------- WINTER STREET: frost-white sky, tangerine lamp glow, snow in two depths ---------- */
const Snow: React.FC<{f: number; n: number; seed: string; size: [number, number]; speed: number; blur?: number; o?: number}> = ({f, n, seed, size, speed, blur = 0, o = 0.9}) => (
  <svg width={W} height={H} style={{position: 'absolute', pointerEvents: 'none', filter: blur ? `blur(${blur}px)` : undefined}}>
    {new Array(n).fill(0).map((_, i) => {
      const r = (k: string) => random(`${seed}${i}${k}`);
      const y = ((r('y') * (H + 200) + f * speed * (0.7 + r('s') * 0.6)) % (H + 200)) - 100;
      const x = r('x') * W + Math.sin(f / 30 + i) * 30;
      return <circle key={i} cx={x} cy={y} r={size[0] + r('r') * (size[1] - size[0])} fill="#ffffff" opacity={o} />;
    })}
  </svg>
);
const Winter: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #eaf6ff 0%, #cfe6f7 45%, #9cc3e0 100%)'}}>
    <div style={{position: 'absolute', left: 620, top: -120, width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,170,80,0.85) 0%, rgba(255,140,40,0.35) 40%, rgba(255,140,40,0) 70%)'}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {/* far rooftops with snow */}
      <path d="M0 1320 L120 1240 L240 1320 L240 1500 L0 1500 Z M300 1340 L420 1270 L560 1340 L560 1500 L300 1500 Z M820 1300 L960 1220 L1080 1290 L1080 1500 L820 1500 Z" fill="#7d9fc0" opacity={0.55} />
      <path d="M0 1320 L120 1240 L240 1320 M300 1340 L420 1270 L560 1340 M820 1300 L960 1220 L1080 1290" stroke="#ffffff" strokeWidth={14} fill="none" opacity={0.8} />
      {/* lamp post */}
      <rect x={1032} y={380} width={18} height={1260} fill="#2a3550" />
      <path d="M994 380 L1088 380 L1070 436 L1012 436 Z" fill="#2a3550" />
      <ellipse cx={1041} cy={440} rx={34} ry={16} fill="#ffd9a0" opacity={0.9 + 0.1 * Math.sin(f / 5)} />
    </svg>
    <Snow f={f} n={70} seed="bg" size={[2, 5]} speed={2.2} o={0.85} />
  </AbsoluteFill>
);

/* ---------- AIR PATH through the nose (cutaway coords, head faces right) ---------- */
const AIR: [number, number][] = [[1010, 836], [905, 842], [816, 852], [745, 820], [665, 805], [585, 795], [535, 822], [516, 900], [516, 1100], [516, 1400], [518, 1650], [520, 1820]];
const segLen = AIR.slice(1).map((p, i) => Math.hypot(p[0] - AIR[i][0], p[1] - AIR[i][1]));
const total = segLen.reduce((a, b) => a + b, 0);
const airAt = (u: number): [number, number] => {
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let i = 0; i < segLen.length; i++) {
    if (d <= segLen[i]) { const t = d / segLen[i]; return [AIR[i][0] + (AIR[i + 1][0] - AIR[i][0]) * t, AIR[i][1] + (AIR[i + 1][1] - AIR[i][1]) * t]; }
    d -= segLen[i];
  }
  return AIR[AIR.length - 1];
};
const U_NOSTRIL = 205 / total; // approx. where air enters the nostril
const U_CHOANA = 0.33;

const TURB = [
  {d: 'M600 712 C630 700 680 702 700 712 C690 724 640 728 600 722 Z', c: [650, 714]},
  {d: 'M585 752 C630 735 720 740 752 760 C740 778 650 784 590 774 Z', c: [665, 762]},
  {d: 'M585 812 C640 790 750 798 790 826 C775 848 660 852 592 838 Z', c: [685, 822]},
];
const GLANDS: [number, number][] = [[620, 836], [690, 845], [752, 838], [612, 773], [672, 779], [725, 773], [640, 718]];
const HEADP = 'M500 380 C650 370 720 440 730 560 L745 640 C760 700 800 760 850 815 C862 830 850 860 815 862 L790 868 C795 900 800 915 790 935 C800 950 795 975 780 985 C790 1020 790 1060 760 1090 C720 1120 660 1130 620 1140 L615 1370 C690 1420 760 1500 770 1650 L780 2800 L250 2800 L260 1650 C270 1500 330 1420 395 1370 L390 1150 C300 1080 260 900 290 720 C310 520 380 390 500 380 Z';
const CAVITY = 'M825 850 C795 800 765 740 735 688 L610 676 C575 690 556 740 556 800 L560 878 L798 876 Z';

type NX = {
  f: number; flow?: number; dir?: 1 | -1; cold?: number; warm?: number; wet?: number; nerve?: number; nerveSig?: number; sw?: number; switchOn?: number;
  swell?: number; pour?: number; pool?: number; drip?: number; sat?: number; frost?: number; cond?: number; lungs?: number; shield?: number; id: string;
};
/* Sagittal head cutaway: nasal cavity with three turbinates, palate, throat, windpipe, lung. Returns svg children. */
const noseX = (p: NX) => {
  const {f, flow = 1, dir = 1, cold = 0, warm = 0, wet = 0, nerve = 0, nerveSig = -1, switchOn = 0, swell = 0, pour = 0, pool = 0, drip = 0, sat = 0, frost = 0, cond = 0, lungs = 0, shield = 0, id} = p;
  const N = 46;
  const parts = new Array(N).fill(0).map((_, i) => {
    const r = (k: string) => random(`air${i}${k}`);
    let u = (r('u') + (f * 0.006 * (0.8 + r('s') * 0.5)) * flow) % 1;
    if (dir < 0) u = 1 - u;
    const [x, y] = airAt(u);
    const jit = Math.sin(f / 7 + i * 2.3) * (u > U_NOSTRIL && u < U_CHOANA ? 26 : 10);
    const inNose = u > U_NOSTRIL;
    // colour: outside = air colour; after turbinates (u>~0.2) warmed if warm>0
    const heat = dir > 0 ? interpolate(u, [U_NOSTRIL, U_CHOANA], [0, 1], clamp) * warm : warm;
    const iceK = cold * (1 - heat);
    const col = heat > 0.5 ? C.tang : iceK > 0.3 ? C.ice : '#ffffff';
    return {x, y: y + jit, u, r: 9 + r('r') * 7, col, iceK, heat, inNose, i};
  });
  const nerveO = nerve;
  return (
    <g key={id}>
      <defs>
        <radialGradient id={`${id}lung`} cx="0.5" cy="0.45"><stop offset="0" stopColor="#ffd0dc" /><stop offset="1" stopColor="#c77a96" /></radialGradient>
        <filter id={`${id}b8`}><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      {/* body silhouette */}
      <path d={HEADP} fill={C.xr} stroke={C.cyan} strokeWidth={7} />
      {/* brain (faint) + brainstem */}
      <ellipse cx={470} cy={545} rx={185} ry={135} fill="#f6c2d4" opacity={0.28} />
      <path d="M440 640 C432 720 428 820 424 1000" stroke="#f3d9a8" strokeWidth={22} strokeLinecap="round" opacity={0.55} />
      {/* windpipe + lung */}
      <path d="M516 900 L516 1700" stroke={C.airway} strokeWidth={56} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={486} y={1120 + k * 64} width={60} height={16} rx={7} fill="#c9d6e8" opacity={0.35} />)}
      <path d="M516 1690 Q470 1760 430 1830 M516 1690 Q560 1760 600 1830" stroke={C.airway} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M520 1720 C380 1720 300 1850 300 2010 C300 2160 380 2240 470 2240 C520 2240 540 2200 540 2150 C560 2210 600 2240 640 2230 C730 2210 760 2100 750 1960 C740 1820 650 1720 520 1720 Z" fill={`url(#${id}lung)`} opacity={0.75 + 0.25 * lungs} stroke="#ffd8e4" strokeWidth={5} />
      {shield > 0 ? <path d="M520 1690 C340 1690 260 1850 262 2020 C264 2190 360 2280 520 2280 C680 2280 790 2190 790 1990 C790 1830 700 1690 520 1690 Z" fill="none" stroke={C.mint} strokeWidth={12} opacity={shield * (0.7 + 0.3 * Math.sin(f / 5))} style={{filter: 'drop-shadow(0 0 16px #5cf2b5)'}} /> : null}
      {/* throat behind the soft palate */}
      <path d="M560 792 C522 796 506 832 510 905" stroke={C.airway} strokeWidth={62} fill="none" strokeLinecap="round" />
      {/* nasal cavity air space */}
      <path d={CAVITY} fill={C.airway} />
      {/* frost on the nose tip outside */}
      {frost > 0 ? new Array(16).fill(0).map((_, i) => {
        const r = (k: string) => random(`fr${i}${k}`);
        const x = 790 + r('x') * 80, y = 770 + r('y') * 110;
        return <path key={'fr' + i} d={`M${x - 8} ${y} L${x + 8} ${y} M${x} ${y - 8} L${x} ${y + 8} M${x - 6} ${y - 6} L${x + 6} ${y + 6} M${x - 6} ${y + 6} L${x + 6} ${y - 6}`} stroke="#ffffff" strokeWidth={3} opacity={frost * (0.6 + 0.4 * r('o'))} />;
      }) : null}
      {/* palate + tongue */}
      <path d="M560 880 L798 878 L794 898 L565 902 Z" fill="#e8dcc8" />
      <path d="M570 912 C620 902 720 906 772 930 C762 962 702 986 622 982 C582 976 566 952 570 912 Z" fill="#c45a6e" />
      <path d="M562 890 C545 898 530 912 526 940" stroke={C.lining} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* turbinates: lining, vessels, nerves, glands */}
      {TURB.map((t, k) => {
        const s = 1 + 0.1 * swell * (0.85 + 0.15 * Math.sin(f / 4 + k));
        const dry = cold * (1 - Math.max(swell, pour));
        return (
          <g key={'t' + k} transform={`translate(${t.c[0]} ${t.c[1]}) scale(${s}) translate(${-t.c[0]} ${-t.c[1]})`}>
            <path d={t.d} fill={dry > 0.3 ? '#e9b8c4' : C.lining} stroke="#ffd0dc" strokeWidth={3} />
            <path d={t.d} fill="none" stroke={C.blood} strokeWidth={2 + 6 * swell} opacity={0.35 + 0.6 * swell} strokeDasharray="14 8" strokeDashoffset={-f * 1.5} />
            {swell > 0 ? <path d={t.d} fill="#ff5a6e" opacity={0.25 * swell} filter={`url(#${id}b8)`} /> : null}
          </g>
        );
      })}
      {/* nerve lines in the lining */}
      {nerveO > 0 ? (
        <g opacity={nerveO}>
          <path d="M600 828 C660 818 720 822 772 830 M598 766 C650 756 700 758 742 763" stroke={C.gold} strokeWidth={6} fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px #ffd166)'}} />
        </g>
      ) : null}
      {nerveSig >= 0 ? (() => {
        // up: lining → brainstem (0..0.5), back: brainstem → lining (0.5..1)
        const upD = 'M650 765 C600 720 520 700 432 760';
        const dnD = 'M432 772 C520 784 590 804 660 832';
        const a = Math.min(1, nerveSig * 2), b = Math.max(0, nerveSig * 2 - 1);
        return (
          <g>
            <path d={upD} stroke={C.gold} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${a} 1`} style={{filter: 'drop-shadow(0 0 10px #ffd166)'}} />
            {b > 0 ? <path d={dnD} stroke={C.mint} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${b} 1`} style={{filter: 'drop-shadow(0 0 10px #5cf2b5)'}} /> : null}
            <circle cx={432} cy={766} r={16 + 8 * Math.sin(f / 3)} fill={b > 0 ? C.mint : C.gold} opacity={a} />
          </g>
        );
      })() : null}
      {switchOn > 0 || p.sw ? (
        <g transform="translate(300 640)">
          <rect x={-70} y={-34} width={140} height={68} rx={34} fill={switchOn > 0.5 ? C.mint : '#55657f'} stroke="#ffffff" strokeWidth={5} />
          <circle cx={-36 + 72 * switchOn} cy={0} r={26} fill="#ffffff" />
        </g>
      ) : null}
      {GLANDS.map(([x, y], i) => (
        <g key={'g' + i}>
          <circle cx={x} cy={y} r={7 + 4 * pour} fill={pour > 0 ? C.mint : '#7fcfb0'} opacity={0.6 + 0.4 * Math.max(pour, nerve * 0.5)} />
        </g>
      ))}
      {/* fluid droplets pouring from glands */}
      {pour > 0 ? GLANDS.map(([x, y], i) => new Array(5).fill(0).map((_, k) => {
        const r = (s: string) => random(`pd${i}${k}${s}`);
        const t = ((f * (0.9 + r('s') * 0.5) + r('o') * 40) % 40) / 40;
        return <circle key={`pd${i}-${k}`} cx={x + (r('x') - 0.5) * 40 * t} cy={y + 6 + t * 40} r={5 + 3 * r('r')} fill={C.water} opacity={pour * (1 - t) * 0.95} />;
      })) : null}
      {/* fluid pool on the floor of the nose */}
      {pool > 0 ? <path d={`M562 878 L798 876 L800 ${876 - 14 * pool} Q680 ${872 - 18 * pool + 3 * Math.sin(f / 4)} 562 ${878 - 12 * pool} Z`} fill={C.water} opacity={0.85} /> : null}
      {/* drip running out of the nostril over the lip */}
      {drip > 0 ? (() => {
        const len = 120 * Math.min(1, drip);
        const fall = Math.max(0, drip - 1) * 260;
        return (
          <g>
            <path d={`M812 860 C818 ${870 + len * 0.3} 814 ${868 + len * 0.7} 816 ${866 + len}`} stroke={C.water} strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.95} />
            <path d={`M816 ${866 + len + fall} q-14 22 0 30 q14 -8 0 -30 Z`} fill={C.water} stroke="#ffffff" strokeWidth={3} />
          </g>
        );
      })() : null}
      {/* air particles */}
      {parts.map((q) => {
        if (flow <= 0) return null;
        const o = interpolate(q.u, [0, 0.03, 0.97, 1], [0, 1, 1, 0], clamp);
        if (q.iceK > 0.3) {
          const s = q.r * 1.1;
          return <path key={'p' + q.i} d={`M${q.x - s} ${q.y} L${q.x} ${q.y - s} L${q.x + s} ${q.y} L${q.x} ${q.y + s} Z`} fill={C.ice} stroke="#ffffff" strokeWidth={2} opacity={o} />;
        }
        const full = sat > 0 && q.inNose ? sat : 0;
        return (
          <g key={'p' + q.i} opacity={o}>
            <circle cx={q.x} cy={q.y} r={q.r} fill={q.col} opacity={0.9} style={q.heat > 0.5 ? {filter: 'drop-shadow(0 0 6px #ff8a1f)'} : undefined} />
            {wet > 0 && q.u > U_NOSTRIL + 0.05 ? <circle cx={q.x + 10} cy={q.y - 8} r={4 + 2 * wet} fill={C.water} opacity={wet} /> : null}
            {full > 0 ? <circle cx={q.x} cy={q.y} r={q.r * 0.6} fill={C.water} opacity={full} /> : null}
          </g>
        );
      })}
      {/* condensation beads on the nose tip/nostril (breath out) */}
      {cond > 0 ? new Array(12).fill(0).map((_, i) => {
        const r = (k: string) => random(`cd${i}${k}`);
        const x = 792 + r('x') * 64, y = 790 + r('y') * 78;
        const g = interpolate(cond, [r('t') * 0.6, r('t') * 0.6 + 0.3], [0, 1], clamp);
        return <circle key={'cd' + i} cx={x} cy={y} r={3 + 5 * g} fill={C.water} stroke="#ffffff" strokeWidth={2} opacity={g} />;
      }) : null}
    </g>
  );
};
const NoseX: React.FC<NX> = (p) => (
  <svg width={W} height={2400} style={{position: 'absolute', overflow: 'visible'}}>{noseX(p)}</svg>
);

/* ---------- PERSON outside: face, tangerine scarf, cold red nose, breath puffs, drop at the nostril ---------- */
const Person: React.FC<{f: number; x: number; y: number; size: number; expr: any; to?: any; t?: number; gaze?: [number, number]; drop?: number; tilt?: number}> = ({f, x, y, size, expr, to, t = 0, gaze, drop = 0, tilt = 0}) => {
  const k = size / 200;
  const nx = x + 4 * k, ny = y + 30 * k; // nostril
  const breath = (f % 60) / 60;
  return (
    <>
      <Face x={x} y={y} size={size} expression={expr} to={to} t={t} gaze={gaze} tilt={tilt} skin={C.skin} hair="short" hairColor="#5a3a22" rim={C.tang} shirt={C.coat} />
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        {/* beanie */}
        <path d={`M${x - 92 * k} ${y - 48 * k} C${x - 90 * k} ${y - 130 * k} ${x + 90 * k} ${y - 130 * k} ${x + 92 * k} ${y - 48 * k} Z`} fill={C.cyan} />
        <rect x={x - 96 * k} y={y - 62 * k} width={192 * k} height={26 * k} rx={10 * k} fill="#1aa6c9" />
        <circle cx={x} cy={y - 128 * k} r={16 * k} fill="#ffffff" />
        {/* red cold nose + cheeks */}
        <ellipse cx={x + 4 * k} cy={y + 18 * k} rx={14 * k} ry={12 * k} fill="#ff5a5a" opacity={0.55} />
        <ellipse cx={x - 52 * k} cy={y + 30 * k} rx={18 * k} ry={10 * k} fill="#ff6b6b" opacity={0.35} />
        <ellipse cx={x + 56 * k} cy={y + 30 * k} rx={18 * k} ry={10 * k} fill="#ff6b6b" opacity={0.35} />
        {/* scarf */}
        <path d={`M${x - 70 * k} ${y + 86 * k} C${x - 20 * k} ${y + 112 * k} ${x + 30 * k} ${y + 112 * k} ${x + 74 * k} ${y + 86 * k} L${x + 84 * k} ${y + 140 * k} C${x + 30 * k} ${y + 160 * k} ${x - 30 * k} ${y + 160 * k} ${x - 84 * k} ${y + 140 * k} Z`} fill={C.tang} />
        <path d={`M${x + 30 * k} ${y + 140 * k} L${x + 62 * k} ${y + 250 * k} L${x + 22 * k} ${y + 256 * k} L${x + 8 * k} ${y + 146 * k} Z`} fill="#e9700f" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${x - 60 * k + i * 40 * k} ${y + 100 * k} L${x - 56 * k + i * 40 * k} ${y + 150 * k}`} stroke="#c95a00" strokeWidth={3 * k} opacity={0.5} />)}
        {/* breath puff */}
        <ellipse cx={x + 40 * k + breath * 70 * k} cy={y + 40 * k - breath * 20 * k} rx={(12 + breath * 40) * k} ry={(8 + breath * 22) * k} fill="#ffffff" opacity={0.55 * (1 - breath)} />
        {/* drop at the nostril */}
        {drop > 0 ? (() => {
          const len = Math.min(1, drop) * 22 * k;
          const fall = Math.max(0, drop - 1) * 300;
          return (
            <g>
              <path d={`M${nx - 6 * k} ${ny} L${nx - 6 * k} ${ny + len}`} stroke={C.water} strokeWidth={4 * k} strokeLinecap="round" opacity={0.9} />
              <path d={`M${nx - 6 * k} ${ny + len + fall} q${-5 * k} ${8 * k} 0 ${11 * k} q${5 * k} ${-3 * k} 0 ${-11 * k} Z`} fill={C.water} stroke="#ffffff" strokeWidth={2} />
            </g>
          );
        })() : null}
      </svg>
    </>
  );
};

/* x-ray lens: a window into the nose (viewBox on the cutaway), linked to the face's nose by a cyan line */
const Lens: React.FC<{f: number; cx: number; cy: number; r: number; link?: [number, number]; o?: number; p: Omit<NX, 'f' | 'id'>}> = ({f, cx, cy, r, link, o = 1, p}) => (
  <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
    <defs><clipPath id="lensC"><circle cx={cx} cy={cy} r={r} /></clipPath></defs>
    {link ? (
      <g>
        <circle cx={link[0]} cy={link[1]} r={44} fill="none" stroke={C.cyan} strokeWidth={6} strokeDasharray="12 8" />
        <path d={`M${link[0] + 30} ${link[1] - 32} L${cx - r * 0.7} ${cy + r * 0.7}`} stroke={C.cyan} strokeWidth={6} />
      </g>
    ) : null}
    <circle cx={cx} cy={cy} r={r + 14} fill={C.cyan} opacity={0.3} />
    <circle cx={cx} cy={cy} r={r} fill="#0b2a4a" />
    <g clipPath="url(#lensC)">
      <svg x={cx - r} y={cy - r} width={2 * r} height={2 * r} viewBox="560 600 420 420">{noseX({f, id: 'lens', ...p})}</svg>
    </g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.cyan} strokeWidth={8} />
  </svg>
);

/* ===== 1. HOOK — cutaway first: icy air streams into the nose, a drop slides out ===== */
const HOOK_P = {x: 330, y: 1150, size: 600};
const HOOK_L = {cx: 705, cy: 640, r: 300};
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const k = HOOK_P.size / 200;
  return (
    <AbsoluteFill>
      <Winter f={f} />
      <KeyLight cx={540} cy={900} strength={0.25} color="255,236,210" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 560, fy: 930, s: 1.06}]])} cy={960}>
        <Hit f={f} at={0} amp={8} zoom={0.04}>
          <Person f={f} {...HOOK_P} expr="worry" to="pain" t={lerp(f, [36, 60], [0, 0.35])} gaze={[0.55, -0.45]} drop={lerp(f, [0, 34], [0.35, 1], inOut) + lerp(f, [44, 70], [0, 1.2])} />
          <Lens f={f} {...HOOK_L} link={[HOOK_P.x + 4 * k, HOOK_P.y + 24 * k]} p={{flow: 1.6, cold: 1, frost: 1, drip: lerp(f, [0, 40], [0.5, 1]) + lerp(f, [44, 70], [0, 1.2]), pool: 0.8, pour: 0.6, swell: 0.5}} />
        </Hit>
      </Focus>
      <Snow f={f} n={14} seed="fg" size={[10, 18]} speed={7} blur={4} o={0.8} />
      <HookTitle words={['NOT', 'SICK.', 'OVERTIME.']} f={f} at={0} y={150} size={118} accentWords={[2]} accent={C.tang} />
    </AbsoluteFill>
  );
};

/* ===== lab backdrop for the cutaway scenes (pale ice lab) ===== */
const LabBg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 55% 40%, #d8f1ff 0%, #8fc2e0 40%, #2f6890 85%)'}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.16}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke="#0b2a3a" strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#0b2a3a" strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ===== 2. WARM — whip into the head cutaway: each breath is warmed and wetted, then travels down to the lungs ===== */
const Warm: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wa = wf('warm', 'warms');
  const we = wf('warm', 'wets');
  const lu = wf('warm', 'lungs');
  const cam = camAt(f, [[0, {fx: 700, fy: 800, s: 2.0}], [wa, {fx: 690, fy: 800, s: 2.1}], [lu - 22, {fx: 640, fy: 840, s: 1.6}], [lu + 8, {fx: 520, fy: 1700, s: 1.15}], [d, {fx: 520, fy: 1760, s: 1.2}]]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <LabBg />
        <Focus {...cam} cy={900}>
          <NoseX f={f} id="warm" flow={1.4} warm={lerp(f, [wa - 2, wa + 8], [0, 1])} wet={lerp(f, [we - 2, we + 8], [0, 1])} swell={lerp(f, [wa, wa + 10], [0, 0.35])} lungs={lerp(f, [lu, lu + 8], [0, 1])} />
        </Focus>
      </div>
      <Tag y={300} color={C.tang} text="WARMED" o={lerp(f, [wa - 2, wa + 4], [0, 1]) * lerp(f, [we - 4, we], [1, 0])} size={80} />
      <Tag y={300} color={C.cyan} text="+ WETTED" o={lerp(f, [we - 2, we + 4], [0, 1]) * lerp(f, [lu - 6, lu - 2], [1, 0])} size={80} />
      <Tag y={300} color={C.mint} text="→ LUNGS" o={lerp(f, [lu, lu + 6], [0, 1])} size={80} />
    </AbsoluteFill>
  );
};

/* ===== 3. COLD — back up to the nose: icy crystals pour in, frost on the tip, the lining dries ===== */
const Cold: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fr = wf('cold', 'freezing');
  const dr = wf('cold', 'dry');
  const cam = camAt(f, [[0, {fx: 520, fy: 1700, s: 1.2}], [12, {fx: 700, fy: 810, s: 1.9}], [d, {fx: 720, fy: 815, s: 2.1}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={fr} amp={6} zoom={0.03}>
        <Focus {...cam} cy={900}>
          <NoseX f={f} id="cold" flow={lerp(f, [fr - 6, fr + 6], [1, 2.2])} cold={lerp(f, [4, fr + 2], [0.2, 1])} frost={lerp(f, [fr, fr + 12], [0, 1])} />
        </Focus>
      </Hit>
      <Flash f={f} at={fr} color="#dff6ff" peak={0.35} dur={6} />
      <Tag y={300} color={C.ice} text="FREEZING" o={lerp(f, [fr - 2, fr + 4], [0, 1]) * lerp(f, [dr - 6, dr - 2], [1, 0])} size={84} />
      <Tag y={300} color="#ffffff" text="BONE DRY" o={lerp(f, [dr - 2, dr + 4], [0, 1])} size={84} />
    </AbsoluteFill>
  );
};

/* ===== 4. NERVES — the lining's nerves light up, the signal runs to the brainstem and back: a switch flips ===== */
const Nerves: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ne = wf('nerves', 'nerves');
  const se = wf('nerves', 'sense');
  const sw = wf('nerves', 'switch');
  const cam = camAt(f, [[0, {fx: 720, fy: 815, s: 2.1}], [se, {fx: 640, fy: 790, s: 2.0}], [sw - 4, {fx: 470, fy: 760, s: 1.7}], [d, {fx: 480, fy: 760, s: 1.75}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Focus {...cam} cy={900}>
        <NoseX f={f} id="nerves" flow={2} cold={1} frost={1} nerve={lerp(f, [ne - 2, ne + 6], [0, 1])} nerveSig={interpolate(f, [se, sw + 6], [0, 1], clamp)} sw={1} switchOn={lerp(f, [sw, sw + 6], [0, 1])} />
      </Focus>
      <Flash f={f} at={sw} color="#c8ffe9" peak={0.25} dur={5} />
      <Tag y={300} color={C.gold} text="NERVES" o={lerp(f, [ne, ne + 6], [0, 1]) * lerp(f, [sw - 6, sw - 2], [1, 0])} size={80} />
      <Tag y={300} color={C.mint} text="REFLEX: ON" o={lerp(f, [sw, sw + 6], [0, 1])} size={80} />
    </AbsoluteFill>
  );
};

/* ===== 5. FLOOD — vessels swell and heat the air; the nose pours out fluid ===== */
const Flood: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sw = wf('flood', 'swell');
  const he = wf('flood', 'heat');
  const po = wf('flood', 'pours');
  const cam = camAt(f, [[0, {fx: 480, fy: 760, s: 1.75}], [sw - 4, {fx: 680, fy: 790, s: 2.5}], [po - 4, {fx: 690, fy: 800, s: 2.5}], [d, {fx: 700, fy: 830, s: 2.3}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={sw} amp={6} zoom={0.03}>
        <Focus {...cam} cy={900}>
          <NoseX f={f} id="flood" flow={1.8} cold={1} frost={1} nerve={0.5} swell={lerp(f, [sw - 2, sw + 10], [0, 1])} warm={lerp(f, [he - 2, he + 10], [0, 1])} pour={lerp(f, [po - 2, po + 8], [0, 1])} pool={lerp(f, [po + 4, d], [0, 0.6])} wet={lerp(f, [po + 4, po + 14], [0, 0.6])} />
        </Focus>
      </Hit>
      <Tag y={300} color={C.coral} text="MORE BLOOD = HEAT" o={lerp(f, [sw, sw + 6], [0, 1]) * lerp(f, [po - 6, po - 2], [1, 0])} size={70} />
      <Tag y={300} color={C.cyan} text="MORE FLUID = WET" o={lerp(f, [po, po + 6], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 6. QUESTION — push to the nostril floor: a pool, a drop trembling at the edge ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dr = wf('question', 'drip');
  return (
    <AbsoluteFill>
      <LabBg />
      <Focus {...camAt(f, [[0, {fx: 700, fy: 830, s: 2.3}], [d, {fx: 780, fy: 860, s: 3.2}]])} cy={880}>
        <NoseX f={f} id="q" flow={1.2} cold={1} frost={1} swell={1} warm={1} pour={1} pool={lerp(f, [0, d], [0.6, 0.85])} drip={lerp(f, [dr - 6, d], [0.2, 0.6]) + 0.04 * Math.sin(f / 2)} wet={0.6} />
      </Focus>
      <Stamp f={f} at={dr - 4} text="WHY DRIP?" color="#ffffff" y={260} size={130} />
    </AbsoluteFill>
  );
};

/* ===== 7. REVEAL — every particle is soaked full; the pool rises and spills out of the nostril ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mo = wf('reveal', 'more');
  const so = wf('reveal', 'soak');
  const ex = wf('reveal', 'extra');
  const ru = wf('reveal', 'runs');
  const cam = camAt(f, [[0, {fx: 760, fy: 850, s: 2.6}], [so - 6, {fx: 700, fy: 820, s: 2.2}], [ex - 4, {fx: 790, fy: 900, s: 2.4}], [d, {fx: 790, fy: 930, s: 2.2}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={ex} amp={8} zoom={0.04}>
        <Focus {...cam} cy={880}>
          <NoseX f={f} id="rev" flow={1.4} cold={1} frost={1} swell={1} warm={1} pour={lerp(f, [mo - 2, mo + 6], [1, 1.4])} sat={lerp(f, [so - 4, so + 6], [0, 1])} wet={1} pool={lerp(f, [mo, ex], [0.85, 1.4])} drip={lerp(f, [ex - 2, ru + 4], [0.6, 1]) + lerp(f, [ru + 4, d], [0, 1.4])} />
        </Focus>
      </Hit>
      <Tag y={300} color={C.cyan} text="AIR IS FULL" o={lerp(f, [so - 2, so + 4], [0, 1]) * lerp(f, [ex - 6, ex - 2], [1, 0])} size={80} />
      <Stamp f={f} at={ex - 2} text="OVERFLOW" color={C.water} y={260} size={140} />
    </AbsoluteFill>
  );
};

/* ===== 8. SECOND — flip: the flow reverses, breath goes OUT ===== */
const Second: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const se = wf('second', 'second');
  return (
    <AbsoluteFill>
      <LabBg />
      <Focus {...camAt(f, [[0, {fx: 790, fy: 930, s: 2.2}], [d, {fx: 660, fy: 900, s: 1.5}]])} cy={900}>
        <NoseX f={f} id="sec" flow={1.6} dir={f < se ? 1 : -1} cold={f < se ? 1 : 0} warm={1} frost={1} swell={0.8} pour={0.6} pool={0.8} />
      </Focus>
      <Flash f={f} at={se} color="#ffe2c4" peak={0.3} dur={5} />
      <Stamp f={f} at={se - 2} text="SOURCE #2" color={C.tang} y={260} size={124} />
    </AbsoluteFill>
  );
};

/* ===== 9. BREATH — warm breath out hits the cold tip and beads into droplets; match cut to breath on a window ===== */
const Window: React.FC<{f: number; at: number}> = ({f, at}) => {
  const t = f - at;
  const fog = interpolate(t, [0, 18], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffd7a8 0%, #ff9f55 60%, #d96a2a 100%)'}}>
      {/* warm room light behind, cold glass in front */}
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={90} y={300} width={900} height={1200} rx={20} fill="#2f5a80" opacity={0.92} stroke="#ffffff" strokeWidth={22} />
        <line x1={540} y1={300} x2={540} y2={1500} stroke="#ffffff" strokeWidth={18} />
        <line x1={90} y1={900} x2={990} y2={900} stroke="#ffffff" strokeWidth={18} />
        {/* fog patch */}
        <ellipse cx={560} cy={860} rx={60 + 300 * fog} ry={40 + 220 * fog} fill="#ffffff" opacity={0.85 * fog} style={{filter: 'blur(14px)'}} />
        {/* droplets bead and run */}
        {new Array(22).fill(0).map((_, i) => {
          const r = (k: string) => random(`wd${i}${k}`);
          const x = 360 + r('x') * 400, y0 = 720 + r('y') * 260;
          const g = interpolate(t, [6 + r('t') * 10, 14 + r('t') * 10], [0, 1], clamp);
          const run = r('run') > 0.65 ? Math.max(0, t - 22) * (4 + r('s') * 4) : 0;
          return (
            <g key={i} opacity={g}>
              {run > 0 ? <line x1={x} y1={y0} x2={x} y2={y0 + run} stroke="#ffffff" strokeWidth={6} opacity={0.6} /> : null}
              <circle cx={x} cy={y0 + run} r={9 + 14 * r('r') * g} fill="#bfe6ff" stroke="#4a9cc9" strokeWidth={3} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
const Breath: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ou = wf('breath', 'out');
  const co = wf('breath', 'cold');
  const dr = wf('breath', 'droplets');
  const win = wf('breath', 'window') - 8;
  const cam = camAt(f, [[0, {fx: 660, fy: 900, s: 1.5}], [ou, {fx: 760, fy: 850, s: 2.2}], [dr - 4, {fx: 830, fy: 858, s: 3.4}], [d, {fx: 830, fy: 858, s: 3.6}]]);
  return (
    <AbsoluteFill>
      {f < win ? (
        <>
          <LabBg />
          <Focus {...cam} cy={880}>
            <NoseX f={f} id="br" flow={1.8} dir={-1} warm={1} frost={lerp(f, [co - 4, co + 6], [0.5, 1])} swell={0.6} pour={0.3} pool={0.6} cond={lerp(f, [dr - 8, dr + 14], [0, 1])} />
          </Focus>
          <Tag y={300} color={C.tang} text="WARM BREATH OUT" o={lerp(f, [ou - 2, ou + 4], [0, 1]) * lerp(f, [dr - 6, dr - 2], [1, 0])} size={68} />
          <Tag y={300} color={C.water} text="→ DROPLETS" o={lerp(f, [dr - 2, dr + 4], [0, 1])} size={80} />
        </>
      ) : (
        <div style={{position: 'absolute', inset: 0, ...whip(f, win, 1)}}>
          <Window f={f} at={win} />
          <Tag y={300} color="#ffffff" text="BREATH ON GLASS" o={lerp(f, [win + 4, win + 10], [0, 1])} size={72} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ===== 10. PAYOFF — pull down the windpipe: warm, wet air reaches lungs that stay protected ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pr = wf('payoff', 'protecting');
  const lu = wf('payoff', 'lungs');
  const cam = camAt(f, [[0, {fx: 760, fy: 820, s: 2.0}], [pr - 6, {fx: 640, fy: 1000, s: 1.15}], [lu + 6, {fx: 540, fy: 1460, s: 0.95}], [d, {fx: 540, fy: 1470, s: 0.97}]]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <LabBg />
        <Focus {...cam} cy={1000}>
          <NoseX f={f} id="pay" flow={1.6} cold={1} warm={1} wet={1} frost={1} swell={0.6} pour={0.5} pool={0.6} drip={1} lungs={lerp(f, [lu - 4, lu + 6], [0, 1])} shield={lerp(f, [pr, pr + 10], [0, 1])} />
        </Focus>
      </div>
      <Tag y={260} color={C.mint} text="LUNGS PROTECTED" o={lerp(f, [lu, lu + 6], [0, 1])} size={70} />
      <Doctor o={lerp(f, [6, 16], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — frame-0 framing again: the drop falls, OVERTIME ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ov = wf('loop', 'overtime');
  const k = HOOK_P.size / 200;
  return (
    <AbsoluteFill>
      <Winter f={f} />
      <KeyLight cx={540} cy={900} strength={0.25} color="255,236,210" />
      <Person f={f} {...HOOK_P} expr="pain" to="relief" t={lerp(f, [ov - 10, ov + 6], [0, 1])} gaze={[0.55, -0.45]} drop={lerp(f, [0, 30], [0.35, 1]) + lerp(f, [ov - 4, ov + 20], [0, 1.2])} />
      <Lens f={f} {...HOOK_L} cy={HOOK_L.cy + 80} r={270} link={[HOOK_P.x + 4 * k, HOOK_P.y + 24 * k]} p={{flow: 1.6, cold: 1, warm: 1, frost: 1, swell: 0.8, pour: 0.8, pool: 0.9, drip: lerp(f, [0, 30], [0.5, 1]) + lerp(f, [ov - 4, ov + 20], [0, 1.2])}} />
      <Snow f={f} n={14} seed="fg" size={[10, 18]} speed={7} blur={4} o={0.8} />
      <Doctor o={1} />
      <Stamp f={f} at={ov - 2} text="OVERTIME" color={C.tang} y={1420} size={110} />
      <Footer o={lerp(f, [ov + 4, ov + 14], [0, 0.9])} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const NoseVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, warm: Warm, cold: Cold, nerves: Nerves, flood: Flood, question: Question, reveal: Reveal, second: Second, breath: Breath, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['sick', 'overtime', 'warms', 'wets', 'lungs', 'freezing', 'dry', 'nerves', 'switch', 'swell', 'heat', 'fluid', 'drip', 'water', 'extra', 'second', 'droplets', 'window', 'protecting']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.03} />
    <Vignette strength={0.15} />
  </AbsoluteFill>
);
export const noseFrames = Math.ceil((timing.duration + TAIL) * FPS);
