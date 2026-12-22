import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Face} from './v5/Face';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderHeartburn_scenes.json';

/* WonderSynapse 22 Dec 2026 — "Why heartburn burns" (stomach acid refluxes into the esophagus; the stomach lining has a thick
   mucus shield, the esophagus has none, so acid seeps in and fires pain nerves; the lower esophageal sphincter should close after
   a swallow; a big meal stretches the stomach and pushes on it until it loosens; lying down removes gravity's help).
   All story scenes new. HUD helpers (Focus / Tag / Stamp / Doctor) follow the BrainFreeze/Bruise kit pattern.
   HOOKTEST cutaway (even date): frame 0 = an x-ray window in the torso with acid already surging up the food pipe past the heart.
   Key colour: warm apricot-white base + navy x-ray window, lime acid, coral heart, cyan rim (new vs 18–21 Dec). */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', bone: '#e9f2ff', amber: '#ffb347',
  acid: '#c8f53a', acidD: '#8fbf1a', burn: '#ff7a2f', wall: '#f39a86', wallD: '#c9604f', lumen: '#3b0f1f', skin: '#d9a27a', tee: '#1f6f8b', heart: '#e2405a'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- backgrounds + HUD ---------- */
const WarmBg: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #ffffff 0%, #fff1e4 42%, #ffc9a6 100%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.4) % 72)} x2={W} y2={i * 72 + ((f * 0.4) % 72)} stroke="#b4532a" strokeWidth={1.5} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke="#b4532a" strokeWidth={1.5} />)}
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
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(6,18,31,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Severe chest pain? <span style={{color: C.coral}}>Get help now.</span><br />Heartburn often? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#9a4a24', letterSpacing: 6, opacity: o}}>WONDERSYNAPSE</div>
);

/* ---------- BODY: face + torso with an x-ray window (front view; the person's left = screen right) ---------- */
const FACE = {x: 540, y: 430, size: 360};
const WIN = {x: 210, y: 760, w: 664, h: 790, r: 170};
// food pipe (esophagus) centre line: midline down behind the breastbone, then bending to the body's left to the stomach
const P0: [number, number] = [540, 690], P1: [number, number] = [540, 1000], P2: [number, number] = [566, 1172], P3: [number, number] = [614, 1266];
const bz = (t: number): [number, number] => {
  const u = 1 - t;
  return [u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]];
};
const pipePath = (t0: number, t1: number, n = 30) => new Array(n + 1).fill(0).map((_, i) => { const p = bz(t0 + ((t1 - t0) * i) / n); return `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; }).join(' ');
const RING_T = 0.93;
const ST_C: [number, number] = [700, 1362];
const STOMACH = 'M614 1266 C640 1226 724 1198 794 1238 C866 1280 868 1404 826 1456 C784 1506 662 1512 590 1474 C560 1458 544 1442 548 1426 C602 1432 652 1410 670 1372 C684 1336 652 1302 626 1284 Z';
const HEART = 'M0 -96 C40 -130 108 -112 118 -52 C128 6 90 60 40 104 C20 122 4 138 -6 150 C-30 108 -92 64 -112 12 C-132 -42 -96 -110 -40 -104 C-24 -102 -10 -98 0 -96 Z';

type BodyP = {
  f: number; acidH?: number; burn?: number; ring?: number; sc?: number; pool?: number; sternum?: number; heartCross?: number; heartGlow?: number;
  lie?: number; food?: number; bolus?: number; ringGlow?: number; gravity?: number; expr?: any; to?: any; t?: number; splash?: number; fp?: any;
};
const Body: React.FC<BodyP> = ({f, acidH = 0, burn = 0, ring = 0, sc = 1, pool = 0.45, sternum = 0, heartCross = 0, heartGlow = 0, lie = 0, food = 0, bolus = -1, ringGlow = 0, gravity = 0, expr = 'calm', to, t = 0, splash = 0, fp}) => {
  const beat = 1 + 0.045 * Math.max(0, Math.sin((f / FPS) * Math.PI * 2 * 1.2)) ** 6;
  const rot = -90 * lie;
  // ring "lips" across the pipe near the stomach
  const rp = bz(RING_T), rq = bz(RING_T + 0.02);
  const dx = rq[0] - rp[0], dy = rq[1] - rp[1], dl = Math.hypot(dx, dy);
  const nx = -dy / dl, ny = dx / dl;
  const gap = 6 + 22 * ring;
  // acid surface level in the stomach (body coords); rotated against the body so it stays level on screen while lying down
  const levelY = 1500 - 210 * pool;
  const waveA = 10 + 14 * splash;
  const wave = new Array(25).fill(0).map((_, i) => { const x = 420 + i * 20; return `L${x} ${levelY + Math.sin(i / 2 + f / 5) * waveA}`; }).join(' ');
  return (
    <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg) scale(${1 - 0.22 * lie})`, transformOrigin: '540px 1080px'}}>
      <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        <defs>
          <clipPath id="win"><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={WIN.r} /></clipPath>
          <clipPath id="stc"><path d={STOMACH} transform={`translate(${ST_C[0]} ${ST_C[1]}) scale(${sc}) translate(${-ST_C[0]} ${-ST_C[1]})`} /></clipPath>
          <radialGradient id="winG" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor="#14506a" /><stop offset="0.6" stopColor="#0b2a3a" /><stop offset="1" stopColor="#06121f" /></radialGradient>
          <filter id="b24"><feGaussianBlur stdDeviation="24" /></filter>
          <filter id="b10"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        {/* torso in a tee */}
        <path d="M120 830 C120 735 280 700 420 696 L660 696 C800 700 960 735 960 830 L930 1700 L150 1700 Z" fill={C.tee} stroke="#134a5e" strokeWidth={6} />
        <path d="M120 830 C120 760 200 724 280 708 L250 1700 L150 1700 Z" fill="#000" opacity={0.12} />
        {/* x-ray window */}
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={WIN.r} fill="url(#winG)" />
        <g clipPath="url(#win)">
          {/* lungs + ribs (faint context) */}
          <path d="M300 820 C250 900 250 1100 280 1220 C360 1200 440 1180 500 1170 L505 860 C460 820 360 790 300 820 Z" fill={C.cyan} opacity={0.08} />
          <path d="M780 820 C830 900 830 1100 800 1220 C720 1200 640 1180 590 1170 L585 860 C620 820 720 790 780 820 Z" fill={C.cyan} opacity={0.08} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} opacity={0.16 + 0.4 * sternum}>
              <path d={`M520 ${840 + i * 66} C430 ${830 + i * 66} 330 ${850 + i * 70} 262 ${900 + i * 74}`} stroke={C.bone} strokeWidth={12} fill="none" strokeLinecap="round" />
              <path d={`M560 ${840 + i * 66} C650 ${830 + i * 66} 750 ${850 + i * 70} 818 ${900 + i * 74}`} stroke={C.bone} strokeWidth={12} fill="none" strokeLinecap="round" />
            </g>
          ))}
          {/* diaphragm */}
          <path d="M236 1262 Q400 1150 572 1222 Q700 1152 846 1262" stroke="#ff9f8f" strokeWidth={10} fill="none" opacity={0.55} />
          {/* stomach + acid pool (level on screen) */}
          <g transform={`translate(${ST_C[0]} ${ST_C[1]}) scale(${sc}) translate(${-ST_C[0]} ${-ST_C[1]})`}>
            <path d={STOMACH} fill="#5a1d2c" stroke={C.wall} strokeWidth={14} />
          </g>
          <g clipPath="url(#stc)">
            <g transform={`rotate(${90 * lie} ${ST_C[0]} ${ST_C[1]})`}>
              <path d={`M420 1700 L420 ${levelY} ${wave} L940 1700 Z`} fill={C.acid} opacity={0.9} />
              <path d={`M420 ${levelY} ${wave}`} stroke="#f2ffb0" strokeWidth={5} fill="none" opacity={0.9} />
            </g>
            {/* food chunks dropped in by the big meal */}
            {food > 0 ? new Array(9).fill(0).map((_, i) => {
              const r = (k: string) => random(`food${i}${k}`);
              const u = Math.max(0, Math.min(1, food * 1.5 - r('d') * 0.5));
              const x = 640 + r('x') * 170, y = 1250 + u * (150 + r('y') * 80);
              return <rect key={i} x={x} y={y} width={44 + r('w') * 26} height={34 + r('h') * 18} rx={14} fill={['#f2b45a', '#c97b3c', '#ffe08a'][i % 3]} stroke="#6b3a14" strokeWidth={4} transform={`rotate(${r('t') * 60 + f} ${x + 30} ${y + 20})`} opacity={u > 0 ? 1 : 0} />;
            }) : null}
          </g>
          <g transform={`translate(${ST_C[0]} ${ST_C[1]}) scale(${sc}) translate(${-ST_C[0]} ${-ST_C[1]})`}>
            <path d={STOMACH} fill="none" stroke={C.wall} strokeWidth={14} />
          </g>
          {/* food pipe: wall + lumen */}
          <path d={pipePath(0, 1)} stroke={C.wallD} strokeWidth={62} fill="none" strokeLinecap="round" />
          <path d={pipePath(0, 1)} stroke={C.wall} strokeWidth={52} fill="none" strokeLinecap="round" />
          <path d={pipePath(0, 1)} stroke={C.lumen} strokeWidth={26} fill="none" strokeLinecap="round" />
          {/* burn on the pipe wall where acid reached */}
          {burn > 0 ? <path d={pipePath(Math.max(0, 1 - acidH), RING_T)} stroke={C.burn} strokeWidth={70} fill="none" strokeLinecap="round" opacity={0.6 * burn} filter="url(#b10)" /> : null}
          {burn > 0 ? <ellipse cx={bz(0.55)[0]} cy={bz(0.55)[1]} rx={120} ry={170} fill={C.burn} opacity={0.35 * burn} filter="url(#b24)" /> : null}
          {/* acid climbing the pipe from the stomach */}
          {acidH > 0.01 ? (
            <g>
              <path d={pipePath(Math.max(0, 1 - acidH), 1)} stroke={C.acid} strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.95} />
              <path d={pipePath(Math.max(0, 1 - acidH), 1)} stroke="#f2ffb0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} strokeDasharray="18 26" strokeDashoffset={f * 6} />
              {/* droplets at the acid front */}
              {new Array(6).fill(0).map((_, i) => {
                const tt = Math.max(0, 1 - acidH) - 0.02 - ((f * 0.004 + i * 0.013) % 0.07);
                if (tt < 0) return null;
                const p = bz(tt);
                return <circle key={i} cx={p[0] + Math.sin(i * 2 + f / 3) * 10} cy={p[1]} r={7 + (i % 3) * 3} fill={C.acid} opacity={0.85} />;
              })}
            </g>
          ) : null}
          {/* swallowed food bolus sliding down */}
          {bolus >= 0 && bolus <= 1 ? <ellipse cx={bz(bolus)[0]} cy={bz(bolus)[1]} rx={24} ry={34} fill="#f2b45a" stroke="#6b3a14" strokeWidth={4} /> : null}
          {/* muscle ring (lower esophageal sphincter) */}
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={rp[0] + nx * s * (gap + 20)} cy={rp[1] + ny * s * (gap + 20)} rx={24} ry={15} transform={`rotate(${(Math.atan2(ny, nx) * 180) / Math.PI} ${rp[0] + nx * s * (gap + 20)} ${rp[1] + ny * s * (gap + 20)})`} fill={C.coral} stroke="#fff0f0" strokeWidth={4} />
          ))}
          {ringGlow > 0 ? <circle cx={rp[0]} cy={rp[1]} r={70} fill="none" stroke={C.mint} strokeWidth={8} strokeDasharray="16 10" opacity={ringGlow} /> : null}
          {/* heart (in front of the pipe, to the body's left), beating */}
          <g transform={`translate(668 1040) rotate(-24) scale(${0.78 * beat})`}>
            {heartGlow > 0 ? <path d={HEART} fill="none" stroke={C.mint} strokeWidth={18} opacity={heartGlow} transform="scale(1.18)" /> : null}
            <path d={HEART} fill={C.heart} opacity={0.72} stroke="#ffd0d8" strokeWidth={6} />
            <path d="M-30 -100 C-34 -150 0 -176 40 -168 C70 -162 84 -140 86 -118" stroke="#ff8fa0" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.75} />
          </g>
          {heartCross > 0 ? (
            <g opacity={heartCross} transform={`translate(668 1040) scale(${0.8 + 0.2 * heartCross})`}>
              <circle r={150} fill="none" stroke={C.coral} strokeWidth={16} />
              <path d="M-106 106 L106 -106" stroke={C.coral} strokeWidth={16} strokeLinecap="round" />
            </g>
          ) : null}
          {/* breastbone x-ray overlay (in front of everything) */}
          {sternum > 0 ? <rect x={514} y={800} width={52} height={320} rx={22} fill={C.bone} opacity={0.82 * sternum} stroke="#ffffff" strokeWidth={4} /> : null}
          {/* splash droplets at the ring */}
          {splash > 0 ? new Array(8).fill(0).map((_, i) => {
            const r = (k: string) => random(`spl${i}${k}`);
            const u = ((f * 0.06 + r('o')) % 1);
            const p = bz(RING_T - 0.05 - u * 0.25);
            return <circle key={i} cx={p[0] + (r('x') - 0.5) * 50} cy={p[1] - u * 20} r={6 + r('r') * 8} fill={C.acid} opacity={splash * (1 - u)} />;
          }) : null}
        </g>
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={WIN.r} fill="none" stroke={C.cyan} strokeWidth={9} style={{filter: `drop-shadow(0 0 14px ${C.cyan})`}} />
      </svg>
      <Face x={FACE.x} y={FACE.y} size={FACE.size} hair="curly" hairColor="#2a1a10" skin={C.skin} rim={C.cyan} shirt="rgba(0,0,0,0)" expression={expr} to={to} t={t} params={fp} seed={11} gaze={[0, 0.2]} />
      {gravity > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: gravity}}>
          <g transform={`rotate(${90 * lie} 900 1380)`}>
            <path d="M900 1250 L900 1480" stroke={C.mint} strokeWidth={16} strokeLinecap="round" />
            <path d="M860 1440 L900 1490 L940 1440" stroke={C.mint} strokeWidth={16} fill="none" strokeLinecap="round" />
          </g>
        </svg>
      ) : null}
    </div>
  );
};

/* ---------- TISSUE: one strip of lining; left half = food pipe (no mucus), right half = stomach (thick mucus) ---------- */
const SURF = 960; // lining surface y
const Tissue: React.FC<{f: number; drops?: number; seep?: number; fire?: number}> = ({f, drops = 0, seep = 0, fire = 0}) => {
  const cells = new Array(26).fill(0).map((_, i) => i);
  return (
    <svg width={2 * W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs><filter id="tb8"><feGaussianBlur stdDeviation="8" /></filter></defs>
      {/* lumen above */}
      <rect x={0} y={0} width={2 * W} height={SURF} fill="#3b1626" opacity={0.85} />
      {/* deeper tissue */}
      <rect x={0} y={SURF} width={2 * W} height={H - SURF} fill="#e9927f" />
      {/* lining cells */}
      {cells.map((i) => {
        const x = i * 84;
        const esoph = x < W;
        return <rect key={i} x={x + 4} y={SURF} width={76} height={esoph ? 150 : 120} rx={esoph ? 14 : 30} fill={esoph ? '#f6b3a3' : '#f7c2a8'} stroke="#b45a48" strokeWidth={4} />;
      })}
      {/* junction line */}
      <line x1={W} y1={SURF - 330} x2={W} y2={SURF + 330} stroke="#ffffff" strokeWidth={6} strokeDasharray="20 16" opacity={0.7} />
      {/* stomach mucus: thick wobbling mint gel (right half only) */}
      <path d={`M${W + 4} ${SURF} ${new Array(28).fill(0).map((_, i) => `L${W + 4 + i * 40} ${SURF - 170 + Math.sin(i / 1.6 + f / 9) * 14}`).join(' ')} L${2 * W} ${SURF} Z`} fill={C.mint} opacity={0.55} />
      <path d={`M${W + 4} ${SURF - 170} ${new Array(28).fill(0).map((_, i) => `L${W + 4 + i * 40} ${SURF - 170 + Math.sin(i / 1.6 + f / 9) * 14}`).join(' ')}`} stroke="#d8fff0" strokeWidth={6} fill="none" />
      {/* pain nerve endings reaching up between the food-pipe cells */}
      {[2, 5, 8, 11].map((k, j) => {
        const x = k * 84 + 2;
        const lit = Math.max(0, Math.min(1, fire * 1.4 - j * 0.12));
        const col = lit > 0.05 ? C.coral : '#ffd27a';
        return (
          <g key={k}>
            <path d={`M${x} ${SURF + 520} C${x - 30} ${SURF + 380} ${x + 20} ${SURF + 240} ${x} ${SURF + 40}`} stroke={col} strokeWidth={10 + 6 * lit} fill="none" strokeLinecap="round" />
            <path d={`M${x} ${SURF + 80} L${x - 26} ${SURF + 30} M${x} ${SURF + 80} L${x + 24} ${SURF + 26}`} stroke={col} strokeWidth={8} strokeLinecap="round" />
            {lit > 0.05 ? <circle cx={x} cy={SURF + 60} r={40 + 20 * Math.sin(f / 2 + j)} fill={C.coral} opacity={0.45 * lit} filter="url(#tb8)" /> : null}
            {/* signal pulses travelling away (down) when firing */}
            {lit > 0.2 ? [0, 1, 2].map((q) => {
              const u = ((f * 0.05 + q / 3 + j * 0.1) % 1);
              return <circle key={q} cx={x + Math.sin(u * 6) * 14} cy={SURF + 60 + u * 440} r={13} fill="#fff1d6" stroke={C.coral} strokeWidth={5} opacity={1 - u} />;
            }) : null}
          </g>
        );
      })}
      {/* acid drops raining onto the lining */}
      {drops > 0 ? new Array(30).fill(0).map((_, i) => {
        const r = (k: string) => random(`drop${i}${k}`);
        const x = r('x') * 2 * W;
        const esoph = x < W;
        const cyc = 46 + r('c') * 20;
        const u = ((f + r('o') * cyc) % cyc) / cyc;
        const stopY = esoph ? SURF - 10 : SURF - 180;
        let y = 300 + u * 900;
        let col = C.acid, o = drops;
        if (y > stopY) {
          if (esoph) {
            // seeps down between cells toward the nerves
            const gx = Math.round(x / 84) * 84 + 2;
            const k = Math.min(1, (y - stopY) / 260) * seep;
            y = stopY + (y - stopY) * (0.25 + 0.75 * seep);
            return <circle key={i} cx={x + (gx - x) * k} cy={Math.min(y, SURF + 160)} r={13} fill={col} opacity={o * (y > SURF + 150 ? 0.4 : 1)} />;
          }
          // neutralised in the mucus: turns mint and fades
          col = C.mint; o = drops * Math.max(0, 1 - (y - stopY) / 120); y = stopY + (y - stopY) * 0.15;
        }
        return <circle key={i} cx={x} cy={y} r={13} fill={col} opacity={o} stroke="#f2ffb0" strokeWidth={2} />;
      }) : null}
    </svg>
  );
};

/* ===== 1. HOOK — cutaway first: acid already surging up the food pipe past the heart; the heart gets crossed out ===== */
const OPEN: string = 'A';
const NOTITLE = false;
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const k0: Cam = OPEN === 'B' ? {fx: 585, fy: 1060, s: 1.65} : {fx: 540, fy: 990, s: 1.1};
  const heart = wf('hook', 'heart');
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <KeyLight cy={900} strength={0.35} color="255,250,240" />
      <Hit f={f} at={0} amp={12} zoom={0.05}>
        <Focus {...camAt(f, [[0, k0], [d, {fx: 560, fy: 1030, s: 1.22}]])}>
          <Body f={f} acidH={interpolate(f, [0, 22, 50], [0.55, 0.68, 0.74], clamp)} burn={interpolate(f, [0, 20], [0.8, 1], clamp)} ring={0.8} splash={1} pool={0.5}
            heartCross={lerp(f, [heart - 2, heart + 6], [0, 1])} fp={{smile: -1, mouthOpen: 0.42, browTilt: 1, sweat: 0.7}} expr="pain" to="shock" t={lerp(f, [heart - 4, heart + 6], [0, 1])} />
        </Focus>
      </Hit>
      {NOTITLE ? null : <HookTitle words={['NOT', 'YOUR', 'HEART']} f={f} y={96} size={128} gap={6} accentWords={[2]} accent={C.coral} color="#ffffff" />}
      <Flash f={f} at={0} color="#fff6d0" peak={0.12} dur={4} />
    </AbsoluteFill>
  );
};
/* ===== 2. ESCAPE — push into the stomach/food-pipe junction: acid splashes up through the open ring ===== */
const Escape: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const acid = wf('escape', 'acid'), splashing = wf('escape', 'splashing'), food = wf('escape', 'food');
  const cam = camAt(f, [[0, {fx: 560, fy: 1030, s: 1.22}], [14, {fx: 600, fy: 1160, s: 1.9}], [d, {fx: 590, fy: 1100, s: 1.75}]]);
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <Focus {...cam}>
        <Body f={f} acidH={interpolate(f, [0, splashing, d], [0.1, 0.3, 0.72], clamp)} burn={lerp(f, [splashing, d], [0, 0.8])} ring={0.85} splash={lerp(f, [splashing - 6, splashing], [0.3, 1])} pool={0.62} expr="pain" />
      </Focus>
      <Tag y={1420} color={C.acid} text="STOMACH ACID" o={lerp(f, [acid, acid + 6], [0, 1]) * lerp(f, [food - 8, food - 2], [1, 0])} />
      <Tag y={300} color={C.coral} text="FOOD PIPE" o={lerp(f, [food - 2, food + 4], [0, 1])} />
    </AbsoluteFill>
  );
};
/* ===== 3. NEIGHBOUR — pull back: the breastbone fades in over the pipe; the heart sits right beside ===== */
const Neighbour: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const behind = wf('neighbour', 'behind'), breast = wf('neighbour', 'breastbone');
  const cam = camAt(f, [[0, {fx: 590, fy: 1100, s: 1.75}], [behind, {fx: 560, fy: 990, s: 1.55}], [d, {fx: 555, fy: 975, s: 1.62}]]);
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <Focus {...cam}>
        <Body f={f} acidH={0.72} burn={1} ring={0.6} pool={0.55} sternum={lerp(f, [breast - 8, breast + 2], [0, 1])} heartGlow={lerp(f, [behind, behind + 8], [0, 0.6])} expr="pain" />
      </Focus>
      <Tag y={300} color={C.bone} text="BREASTBONE" o={lerp(f, [breast, breast + 6], [0, 1])} />
    </AbsoluteFill>
  );
};
/* ===== 4. QUESTION — whip to the stomach: it sloshes with acid all day, yet its wall is fine ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const why = wf('question', 'Why');
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <Focus {...camAt(f, [[0, {fx: 700, fy: 1360, s: 2.2}], [d, {fx: 705, fy: 1370, s: 2.5}]])}>
          <Body f={f} acidH={0} pool={0.6 + 0.08 * Math.sin(f / 7)} splash={0.9} ring={0} expr="calm" />
        </Focus>
      </div>
      <Tag y={300} color={C.mint} text="STOMACH WALL: FINE" o={lerp(f, [6, 12], [0, 1]) * lerp(f, [why - 6, why], [1, 0])} size={58} />
      <Tag y={300} color={C.acid} text="WHY NO BURN?" o={lerp(f, [why, why + 6], [0, 1])} size={74} />
    </AbsoluteFill>
  );
};
/* ===== 5. SHIELD — iris into the stomach lining: a thick mucus layer catches the acid ===== */
const Shield: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mucus = wf('shield', 'mucus'), coated = wf('shield', 'coated');
  const iris = lerp(f, [0, 12], [0, 1]);
  return (
    <AbsoluteFill>
      {iris < 1 ? (
        <AbsoluteFill>
          <WarmBg f={f} />
          <Focus {...camAt(f, [[0, {fx: 705, fy: 1370, s: 2.5}], [12, {fx: 800, fy: 1440, s: 4}]])}><Body f={f} pool={0.6} splash={0.9} /></Focus>
        </AbsoluteFill>
      ) : null}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${iris * 1300}px at 760px 1100px)`}}>
        <LabBg f={f} tint={C.mint} />
        <div style={{position: 'absolute', left: -W, top: 0, width: 2 * W, height: H, scale: String(lerp(f, [0, d], [1.08, 1.0], inOut)), transformOrigin: `${1.5 * W}px 960px`}}>
          <Tissue f={f} drops={lerp(f, [4, 16], [0, 1])} />
        </div>
      </div>
      <Tag y={300} color={C.mint} text="THICK MUCUS" o={lerp(f, [coated, coated + 6], [0, 1])} />
      <Tag y={1380} color={C.mint} text="SHIELD" o={lerp(f, [mucus, mucus + 6], [0, 1])} size={58} />
    </AbsoluteFill>
  );
};
/* ===== 6. REVEAL — one camera travel across the junction into the food-pipe lining: no shield; acid seeps in; pain nerves fire ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const food = wf('reveal', 'food'), no = wf('reveal', 'no'), seeps = wf('reveal', 'seeps'), fires = wf('reveal', 'fires'), pain = wf('reveal', 'pain');
  const pan = lerp(f, [food - 2, no + 4], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <LabBg f={f} tint={C.coral} />
      <Hit f={f} at={fires} amp={14} zoom={0.05}>
        <div style={{position: 'absolute', left: -W + W * pan, top: 0, width: 2 * W, height: H, scale: String(lerp(f, [seeps, d], [1.0, 1.12], inOut)), transformOrigin: `${W * (1.5 - pan)}px 1060px`}}>
          <Tissue f={f} drops={1} seep={lerp(f, [seeps - 4, fires], [0, 1])} fire={lerp(f, [fires, fires + 12], [0, 1])} />
        </div>
      </Hit>
      <Flash f={f} at={fires} color="#ffd0c0" peak={0.35} dur={5} />
      <Tag y={300} color={C.coral} text="FOOD PIPE: NO SHIELD" o={lerp(f, [no, no + 6], [0, 1]) * lerp(f, [fires - 6, fires], [1, 0])} size={58} />
      <Stamp f={f} at={pain - 2} text="PAIN NERVES" color={C.coral} y={290} size={112} />
    </AbsoluteFill>
  );
};
/* ===== 7. VALVE — back out to the junction: a muscle ring opens for a swallow, then squeezes shut ===== */
const Valve: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const escape = wf('valve', 'escape'), ring = wf('valve', 'ring'), close = wf('valve', 'close'), swallow = wf('valve', 'swallow');
  const bol = lerp(f, [ring - 6, close - 2], [0.45, 1.02], inOut);
  const open = interpolate(f, [close - 14, close - 8, close - 2, close + 3], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <WarmBg f={f} />
        <Hit f={f} at={close + 2} amp={8} zoom={0.04}>
          <Focus {...camAt(f, [[0, {fx: 600, fy: 1200, s: 2.6}], [d, {fx: 612, fy: 1240, s: 3.1}]])}>
            <Body f={f} acidH={lerp(f, [0, escape + 6], [0.5, 0])} ring={open} pool={0.62} splash={0.6} bolus={f < close + 2 ? bol : -1} ringGlow={lerp(f, [ring, ring + 6], [0, 1]) * lerp(f, [swallow + 10, swallow + 20], [1, 0.4])} />
          </Focus>
        </Hit>
      </div>
      <Tag y={300} color={C.acid} text="HOW DOES IT GET OUT?" o={lerp(f, [4, 10], [0, 1]) * lerp(f, [ring - 6, ring], [1, 0])} size={56} />
      <Tag y={300} color={C.coral} text="MUSCLE RING" o={lerp(f, [ring, ring + 6], [0, 1]) * lerp(f, [close - 4, close], [1, 0])} />
      <Tag y={300} color={C.mint} text="SHUT AFTER A SWALLOW" o={lerp(f, [close, close + 6], [0, 1])} size={56} />
    </AbsoluteFill>
  );
};
/* ===== 8. BIG MEAL — food piles in, the stomach stretches, pushes up on the ring; it loosens and acid squirts up ===== */
const BigMeal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const meal = wf('bigmeal', 'meal'), stretches = wf('bigmeal', 'stretches'), pushes = wf('bigmeal', 'pushes'), loosens = wf('bigmeal', 'loosens');
  const sc = lerp(f, [stretches - 4, pushes + 6], [1, 1.27]);
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <Focus {...camAt(f, [[0, {fx: 612, fy: 1240, s: 3.1}], [12, {fx: 690, fy: 1320, s: 2.0}], [d, {fx: 660, fy: 1260, s: 2.2}]])}>
        <Body f={f} sc={sc} food={lerp(f, [meal - 6, stretches + 6], [0, 1])} pool={lerp(f, [meal, pushes], [0.55, 0.8])} splash={lerp(f, [pushes, loosens], [0.4, 1])}
          ring={lerp(f, [loosens - 6, loosens + 2], [0, 0.85])} acidH={lerp(f, [loosens, d], [0, 0.45])} ringGlow={lerp(f, [pushes, pushes + 6], [0, 1]) * lerp(f, [loosens + 4, loosens + 12], [1, 0])} burn={lerp(f, [loosens + 4, d], [0, 0.6])} />
      </Focus>
      <Tag y={300} color={C.amber} text="STRETCHED" o={lerp(f, [stretches + 4, stretches + 10], [0, 1]) * lerp(f, [loosens - 6, loosens], [1, 0])} />
      <Stamp f={f} at={loosens} text="IT LOOSENS" color={C.acid} y={290} size={110} />
    </AbsoluteFill>
  );
};
/* ===== 9. LIE DOWN — the whole body tips over; gravity no longer holds the acid down, it runs along the pipe ===== */
const Lie: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const lie = wf('lie', 'Lie'), gravity = wf('lie', 'gravity');
  const tilt = lerp(f, [lie - 2, lie + 16], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <Focus {...camAt(f, [[0, {fx: 600, fy: 1150, s: 1.35}], [d, {fx: 560, fy: 1100, s: 1.3}]])}>
        <Body f={f} lie={tilt} pool={0.62} ring={0.5} acidH={lerp(f, [lie + 10, d], [0.05, 0.9])} burn={lerp(f, [gravity, d], [0, 0.9])} gravity={lerp(f, [2, 8], [0, 1])} splash={0.5} expr="calm" to="pain" t={lerp(f, [gravity, gravity + 10], [0, 1])} />
      </Focus>
      <Tag y={300} color={C.mint} text="GRAVITY HELPS" o={lerp(f, [2, 8], [0, 1]) * lerp(f, [lie + 4, lie + 10], [1, 0])} size={58} />
      <Tag y={300} color={C.acid} text="NOTHING HOLDS IT DOWN" o={lerp(f, [gravity, gravity + 6], [0, 1])} size={52} />
    </AbsoluteFill>
  );
};
/* ===== 10. PAYOFF — upright again: the burning pipe behind the breastbone; care card ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const never = wf('payoff', 'never');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <WarmBg f={f} />
        <Focus {...camAt(f, [[0, {fx: 560, fy: 990, s: 1.5}], [d, {fx: 552, fy: 960, s: 1.7}]])}>
          <Body f={f} acidH={0.75} burn={1} ring={0.6} pool={0.55} sternum={0.55} splash={0.4} expr="pain" />
        </Focus>
      </div>
      <Doctor o={lerp(f, [4, 12], [0, 1])} />
      <Stamp f={f} at={never - 2} text="NOT BUILT FOR ACID" color="#ffffff" y={1380} size={80} />
    </AbsoluteFill>
  );
};
/* ===== 11. LOOP — back to the frame-0 shot: acid drains, the heart beats on, just the neighbour ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const neighbour = wf('loop', 'neighbour');
  return (
    <AbsoluteFill>
      <WarmBg f={f} />
      <KeyLight cy={900} strength={0.35} color="255,250,240" />
      <Focus {...camAt(f, [[0, {fx: 552, fy: 990, s: 1.4}], [16, {fx: 540, fy: 1000, s: 1.06}]])}>
        <Body f={f} acidH={lerp(f, [0, d], [0.6, 0.1])} burn={lerp(f, [0, d], [0.8, 0.15])} ring={lerp(f, [0, 20], [0.6, 0])} pool={0.5} heartGlow={lerp(f, [neighbour - 6, neighbour + 4], [0, 1])} expr="worry" to="relief" t={lerp(f, [neighbour - 8, neighbour + 6], [0, 1])} />
      </Focus>
      <Doctor o={1} />
      <Tag y={1380} color={C.mint} text="JUST THE NEIGHBOUR" o={lerp(f, [neighbour - 4, neighbour + 2], [0, 1])} size={62} />
      <Footer o={lerp(f, [neighbour, neighbour + 10], [0, 0.9])} />
      <Vignette strength={0.12} color="90,40,20" />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const HeartburnVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, escape: Escape, neighbour: Neighbour, question: Question, shield: Shield, reveal: Reveal, valve: Valve, bigmeal: BigMeal, lie: Lie, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#d7e4f2" maxWords={3}
      emph={['heartburn', 'heart', 'acid', 'splashing', 'breastbone', 'burn', 'mucus', 'shield', 'seeps', 'pain', 'nerves', 'escape', 'ring', 'close', 'swallow', 'stretches', 'loosens', 'gravity', 'neighbour']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
  </AbsoluteFill>
);
export const heartburnFrames = Math.ceil((timing.duration + TAIL) * FPS);
