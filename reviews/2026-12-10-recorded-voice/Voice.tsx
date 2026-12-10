import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/WonderVoice_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#06121f', ink: '#0b2a3a', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', amber: '#ffb35c', bone: '#efe6cf'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- helpers reused from BrainFreeze (Bg, Hud, Focus, head outline) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #0f3346 0%, ${C.ink} 36%, ${C.bg} 78%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: 0.12}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.6) % 72)} x2={W} y2={i * 72 + ((f * 0.6) % 72)} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

const Hud: React.FC<{label: string; value: string; x: number; y: number; color?: string; delay?: number; size?: number; align?: 'left' | 'right'; out?: number}> = ({label, value, x, y, color = C.cyan, delay = 0, size = 56, align = 'left', out = 1e9}) => {
  const f = useCurrentFrame();
  const o = lerp(f, [delay, delay + 8], [0, 1]) * lerp(f, [out, out + 6], [1, 0]);
  return (
    <div style={{position: 'absolute', [align === 'left' ? 'left' : 'right']: x, top: y, textAlign: align, fontFamily: sora, color, opacity: o, translate: `${(1 - o) * (align === 'left' ? -30 : 30)}px 0px`}}>
      <div style={{fontSize: 34, letterSpacing: 5, opacity: 0.85, fontWeight: 600}}>{label}</div>
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`}}>{value}</div>
    </div>
  );
};

const Stamp: React.FC<{text: string; at: number; color: string; x: number; y: number; rot?: number; size?: number}> = ({text, at, color, x, y, rot = -6, size = 56}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '4px 18px', borderRadius: 12, rotate: `${rot}deg`, background: 'rgba(6,18,31,0.7)', opacity: lerp(f, [at, at + 4], [0, 1]), scale: String(lerp(f, [at, at + 7], [1.6, 1])), boxShadow: `0 0 30px ${color}55`}}>{text}</div>
  );
};

const Focus: React.FC<{fx: number; fy: number; s: number; cx?: number; cy?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 800, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 1000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>{children}</div>
);

/* head space (1000x1000, facing right) — outline from BrainFreeze.tsx */
const HEAD = 'M300 1000 Q260 820 240 650 Q200 420 330 260 Q460 120 620 150 Q740 180 760 300 Q770 360 765 400 Q800 450 845 525 Q850 545 800 560 Q805 580 795 600 Q815 615 800 640 Q790 660 790 680 Q800 720 770 750 Q720 790 640 790 Q620 860 640 1000 Z';
const SKULL = 'M262 640 Q225 420 340 275 Q470 150 625 175 Q730 200 742 300 Q748 360 742 410 Q760 450 780 500';
const JAW = 'M470 590 Q480 700 560 760 Q650 790 760 735';
const BRAIN = 'M300 520 Q285 330 440 250 Q580 190 690 280 Q745 340 732 420 Q722 470 660 482 L560 492 Q520 540 440 560 Q350 572 300 520 Z';
const MOUTH: [number, number] = [796, 634];
const EAR: [number, number] = [430, 585];
const COCH: [number, number] = [505, 575];
const LARYNX: [number, number] = [585, 880];
/* routes */
const AIR = 'M800 634 C990 640 1000 360 780 330 C610 310 470 440 436 578';
const BONE = 'M585 870 Q560 800 545 740 Q520 660 505 580';
const CANAL = 'M430 585 L505 577';

const Cochlea: React.FC<{glow: number; tint: string; f: number}> = ({glow, tint, f}) => {
  const pts = new Array(60).fill(0).map((_, i) => {
    const a = i * 0.32; const r = 26 - i * 0.38;
    return `${COCH[0] + Math.cos(a) * r},${COCH[1] + Math.sin(a) * r}`;
  }).join(' ');
  return (
    <g>
      <circle cx={COCH[0]} cy={COCH[1]} r={40 + glow * (14 + 6 * Math.sin(f / 3))} fill={tint} opacity={glow * 0.35} filter="url(#big)" />
      <polyline points={pts} fill="none" stroke={glow > 0.3 ? tint : '#cfe8ff'} strokeWidth={5} strokeLinecap="round" opacity={0.6 + glow * 0.4} />
    </g>
  );
};

type HeadP = {f: number; air?: number; bone?: number; vib?: number; buzz?: number; coch?: number; cochTint?: string; brain?: number; ear?: number; boneDim?: number; mouth?: number};
const Head: React.FC<HeadP> = ({f, air = 0, bone = 0, vib = 0, buzz = 0, coch = 0, cochTint = C.amber, brain = 0.35, ear = 0, boneDim = 0, mouth = 0}) => {
  const jig = buzz * Math.sin(f * 2.1) * 2.2;
  const boneCol = boneDim > 0.5 ? '#55667a' : C.amber;
  return (
    <svg width={1000} height={1000} viewBox="0 0 1000 1000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="big"><feGaussianBlur stdDeviation="14" /></filter>
        <radialGradient id="bf" cx="60%" cy="40%"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.35} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0.05} /></radialGradient>
      </defs>
      <path d={HEAD} fill={C.cyan} fillOpacity={0.06} stroke={C.cyan} strokeOpacity={0.7} strokeWidth={4} />
      {/* brain (dim, context) */}
      <path d={BRAIN} fill="url(#bf)" stroke={C.cyan} strokeOpacity={0.25 + brain * 0.5} strokeWidth={3} opacity={0.5 + brain * 0.5} />
      {/* skull + jaw bone, vibrating with buzz */}
      <g transform={`translate(${jig} ${-jig * 0.6})`}>
        <path d={SKULL} fill="none" stroke={C.bone} strokeOpacity={0.35 + buzz * 0.5} strokeWidth={16} strokeLinecap="round" />
        <path d={JAW} fill="none" stroke={C.bone} strokeOpacity={0.35 + buzz * 0.5} strokeWidth={14} strokeLinecap="round" />
        {buzz > 0.05 && <path d={SKULL} fill="none" stroke={C.amber} strokeOpacity={buzz * 0.6} strokeWidth={26} filter="url(#big)" />}
      </g>
      {/* eye */}
      <ellipse cx={728} cy={398} rx={22} ry={15} fill="none" stroke={C.cyan} strokeOpacity={0.55} strokeWidth={3} />
      <circle cx={738} cy={398} r={6} fill={C.cyan} opacity={0.6} />
      {/* mouth opening while speaking */}
      <path d={`M796 ${624} Q${808 + mouth * 6} ${632} 796 ${642 + mouth * 4}`} stroke={C.coral} strokeWidth={4} fill="none" opacity={0.8} />
      {/* airway: larynx + trachea + throat */}
      <path d="M592 1000 L590 900 Q585 800 600 720 Q640 680 760 668" fill="none" stroke="#ffc2cf" strokeOpacity={0.3} strokeWidth={16} strokeLinecap="round" />
      <g transform={`translate(${LARYNX[0]} ${LARYNX[1]})`}>
        <rect x={-30} y={-26} width={60} height={52} rx={14} fill="rgba(255,107,107,0.12)" stroke={C.coral} strokeWidth={3} />
        <line x1={-22} y1={-2 - vib * 7 * Math.abs(Math.sin(f * 1.7))} x2={22} y2={-2 - vib * 4 * Math.abs(Math.sin(f * 1.7))} stroke={C.coral} strokeWidth={6} strokeLinecap="round" />
        <line x1={-22} y1={4 + vib * 7 * Math.abs(Math.sin(f * 1.7))} x2={22} y2={4 + vib * 4 * Math.abs(Math.sin(f * 1.7))} stroke={C.coral} strokeWidth={6} strokeLinecap="round" />
        {vib > 0.05 && <circle r={40 + 10 * Math.sin(f / 2)} fill={C.coral} opacity={vib * 0.25} filter="url(#big)" />}
      </g>
      {/* ear: pinna + canal */}
      <g opacity={0.65 + ear * 0.35}>
        <path d={`M${EAR[0] - 8} ${EAR[1] - 70} Q${EAR[0] - 70} ${EAR[1] - 40} ${EAR[0] - 52} ${EAR[1] + 30} Q${EAR[0] - 36} ${EAR[1] + 80} ${EAR[0] + 4} ${EAR[1] + 62} Q${EAR[0] + 20} ${EAR[1] + 30} ${EAR[0] + 6} ${EAR[1] + 4}`} fill="rgba(56,225,255,0.08)" stroke={C.cyan} strokeWidth={4 + ear * 3} filter={ear > 0.3 ? 'url(#glow)' : undefined} />
        <path d={CANAL} stroke={C.cyan} strokeWidth={10} strokeLinecap="round" opacity={0.5 + ear * 0.5} />
      </g>
      <Cochlea glow={coch} tint={cochTint} f={f} />
      {/* bone route (inside the head) */}
      {bone > 0 && (
        <g>
          <path d={BONE} stroke={boneCol} strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.25} filter="url(#big)" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - bone * 1000} />
          <path d={BONE} stroke={boneCol} strokeWidth={11} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - bone * 1000} filter="url(#glow)" />
          {bone > 0.98 && boneDim < 0.5 && <path d={BONE} stroke="#fff3df" strokeWidth={12} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="60 140" strokeDashoffset={-f * 9} opacity={0.85} />}
        </g>
      )}
      {/* air route (outside, in front of the head) */}
      {air > 0 && (
        <g>
          <path d={AIR} stroke={C.cyan} strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.22} filter="url(#big)" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - air * 1000} />
          <path d={AIR} stroke={C.cyan} strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - air * 1000} filter="url(#glow)" />
          {air > 0.98 && <path d="M420 548 L436 582 L462 556" stroke={C.cyan} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />}
          {air > 0.98 && <path d={AIR} stroke="#e6fbff" strokeWidth={10} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="30 70" strokeDashoffset={-f * 6} opacity={0.85} />}
        </g>
      )}
    </svg>
  );
};

/* sound rings leaving the mouth (outside the head) */
const Rings: React.FC<{f: number; o: number; x?: number; y?: number; color?: string; max?: number}> = ({f, o, x = MOUTH[0], y = MOUTH[1], color = C.cyan, max = 260}) => (
  <svg width={1000} height={1000} style={{position: 'absolute', overflow: 'visible'}}>
    {[0, 1, 2, 3].map((i) => {
      const ph = (f / 26 + i / 4) % 1;
      return <path key={i} d={`M${x + 20 + ph * max} ${y - ph * max * 0.8} A${ph * max + 20} ${ph * max + 20} 0 0 1 ${x + 20 + ph * max} ${y + ph * max * 0.8}`} fill="none" stroke={color} strokeWidth={6} opacity={o * (1 - ph) * 0.85} />;
    })}
  </svg>
);

/* a waveform (illustrative shape, no values) */
const Wave: React.FC<{f: number; w: number; h: number; low: number; high: number; color: string; speed?: number; o?: number}> = ({f, w, h, low, high, color, speed = 1, o = 1}) => {
  const pts = new Array(120).fill(0).map((_, i) => {
    const x = (i / 119) * w;
    const y = h / 2 - h * 0.42 * (low * Math.sin(i * 0.12 - f * 0.18 * speed) + high * 0.6 * Math.sin(i * 0.75 - f * 0.5 * speed)) / Math.max(1, low + high * 0.6);
    return `${x},${y}`;
  }).join(' ');
  return <svg width={w} height={h} style={{opacity: o, overflow: 'visible'}}><polyline points={pts} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 10px ${color})`}} /></svg>;
};

const Phone: React.FC<{f: number; x: number; y: number; o: number; rec?: boolean; s?: number}> = ({f, x, y, o, rec = true, s = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 230 * s, height: 420 * s, borderRadius: 40 * s, border: `6px solid #cfe8ff`, background: 'rgba(6,18,31,0.92)', opacity: o, boxShadow: `0 0 40px ${C.cyan}44`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', top: 40 * s, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 800, fontSize: 34 * s, color: C.coral, opacity: rec ? 0.6 + 0.4 * Math.sin(f / 4) : 0}}>● REC</div>
    <div style={{position: 'absolute', top: 150 * s, left: 15 * s}}><Wave f={f} w={190 * s} h={130 * s} low={0.15} high={1} color={C.cyan} speed={1.4} /></div>
  </div>
);

const Person: React.FC<{x: number; y: number; s?: number; o: number; glow?: number; f: number}> = ({x, y, s = 1, o, glow = 0, f}) => (
  <svg width={260 * s} height={320 * s} viewBox="0 0 260 320" style={{position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible'}}>
    <circle cx={130} cy={100} r={70} fill="rgba(56,225,255,0.1)" stroke={C.cyan} strokeWidth={5} />
    <path d="M20 320 Q30 200 130 190 Q230 200 240 320" fill="rgba(56,225,255,0.08)" stroke={C.cyan} strokeWidth={5} />
    <ellipse cx={62} cy={104} rx={14} ry={24} fill={C.cyan} opacity={0.4 + glow * 0.6} style={{filter: glow > 0.3 ? `drop-shadow(0 0 ${10 + 6 * Math.sin(f / 3)}px ${C.cyan})` : undefined}} />
  </svg>
);

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const real = wf('hook', 'real');
  const p = lerp(f, [0, d], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={lerp(f, [0, d], [640, 650])} fy={560} s={lerp(f, [0, d], [1.32, 1.4])} cx={380} cy={820}>
        <Head f={f} mouth={1} vib={1} brain={0.4} />
        <Rings f={f} o={1} max={330} />
      </Focus>
      {/* outside listeners */}
      <Person x={800} y={520} s={1} o={1} glow={lerp(f, [10, 20], [0, 1])} f={f} />
      <Person x={800} y={900} s={1} o={lerp(f, [4, 12], [0, 1])} glow={lerp(f, [14, 24], [0, 1])} f={f} />
      <Stamp text="REAL VOICE ✓" at={real - 2} color={C.mint} x={520} y={250} />
      <Vignette strength={0.55 - p * 0.05} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const diff = wf('gap', 'different');
  const rec = wf('gap', 'recording');
  const wrong = wf('gap', 'wrong');
  const bone = lerp(f, [diff - 10, diff + 8], [0, 1], inOut);
  const phone = lerp(f, [rec - 6, rec + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={f > rec ? C.coral : C.cyan} />
      <Focus fx={600} fy={lerp(f, [0, d], [600, 580])} s={lerp(f, [0, rec], [1.12, 0.95], inOut)} cx={lerp(f, [0, rec], [430, 380], inOut)} cy={820}>
        <Head f={f} mouth={1} vib={1} bone={bone} buzz={bone} coch={bone} />
        <Rings f={f} o={1 - phone * 0.6} max={300} />
      </Focus>
      <Hud label="WHAT YOU HEAR" value="DIFFERENT" x={70} y={230} color={C.amber} delay={diff - 4} out={rec - 8} />
      <Phone f={f} x={lerp(f, [rec - 6, rec + 4], [1100, 760])} y={420} o={phone} />
      <Stamp text="✕ SOUNDS WRONG" at={wrong - 2} color={C.coral} x={420} y={250} rot={-4} size={58} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Folds: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vibr = wf('folds', 'vibrate');
  const two = wf('folds', 'two');
  const roads = wf('folds', 'roads');
  const zoom = lerp(f, [0, vibr + 4], [0, 1], inOut);
  const back = lerp(f, [two - 12, roads + 4], [0, 1], inOut);
  const s = 1.0 + zoom * 1.6 - back * 1.75;
  const fx = lerp(f, [0, vibr + 4, two - 12, roads + 4], [620, 590, 590, 610], inOut);
  const fy = lerp(f, [0, vibr + 4, two - 12, roads + 4], [640, 870, 870, 560], inOut);
  const split = lerp(f, [two - 4, roads + 10], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus fx={fx} fy={fy} s={s} cx={540} cy={800}>
        <Head f={f} mouth={1} vib={lerp(f, [vibr - 6, vibr], [0.4, 1])} air={split * 0.35} bone={split * 0.6} brain={0.3} />
      </Focus>
      {/* top-view inset of the folds */}
      <div style={{position: 'absolute', right: 60, top: 220, width: 300, height: 300, borderRadius: 150, border: `5px solid ${C.coral}`, background: 'rgba(6,18,31,0.85)', opacity: lerp(f, [vibr - 6, vibr + 2], [0, 1]) * (1 - back), overflow: 'hidden'}}>
        <svg width={300} height={300}>
          {(() => {
            const g = 10 + 26 * Math.abs(Math.sin(f * 1.1));
            return (
              <g>
                <path d={`M150 40 Q${150 - g} 150 150 260`} stroke={C.coral} strokeWidth={22} fill="none" strokeLinecap="round" />
                <path d={`M150 40 Q${150 + g} 150 150 260`} stroke={C.coral} strokeWidth={22} fill="none" strokeLinecap="round" />
                <path d={`M150 40 Q${150 - g} 150 150 260 Q${150 + g} 150 150 40`} fill="#06121f" />
              </g>
            );
          })()}
        </svg>
      </div>
      <Hud label="LARYNX" value="VOCAL FOLDS" x={70} y={230} color={C.coral} delay={vibr - 14} out={two - 14} />
      <div style={{position: 'absolute', left: 70, top: 230, fontFamily: sora, opacity: lerp(f, [roads - 4, roads + 4], [0, 1])}}>
        <div style={{fontSize: 34, letterSpacing: 5, color: '#cfe8ff', fontWeight: 600}}>ONE SOUND</div>
        <div style={{fontSize: 60, fontWeight: 800, color: '#fff'}}>TWO ROADS</div>
      </div>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Air: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const air = wf('air', 'air');
  const canal = wf('air', 'canal');
  const prog = lerp(f, [0, canal], [0.15, 1], inOut);
  const fx = lerp(f, [0, d], [650, 470], inOut);
  const fy = lerp(f, [0, d], [420, 560], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={fx} fy={fy} s={lerp(f, [0, d], [0.95, 1.7], inOut)} cx={540} cy={800}>
        <Head f={f} mouth={1} vib={0.6} air={prog} ear={lerp(f, [canal - 6, canal + 2], [0, 1])} />
        <Rings f={f} o={0.7} />
      </Focus>
      <Hud label="ROAD 1" value="THROUGH THE AIR" x={70} y={230} color={C.cyan} delay={air - 8} size={54} out={canal - 6} />
      <Hud label="ROAD 1 ARRIVES" value="EAR CANAL" x={70} y={230} color={C.cyan} delay={canal - 3} size={54} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Bone: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const never = wf('bone', 'never');
  const bone = wf('bone', 'bone');
  const inner = wf('bone', 'inner');
  const prog = lerp(f, [bone - 8, inner + 2], [0, 1], inOut);
  const fx = lerp(f, [0, bone, inner + 4], [590, 560, 515], inOut);
  const fy = lerp(f, [0, bone, inner + 4], [860, 740, 580], inOut);
  const s = lerp(f, [0, inner + 4, d], [2.3, 2.6, 2.9], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus fx={fx} fy={fy} s={s} cx={540} cy={820}>
        <Head f={f} vib={1} air={1} bone={prog} buzz={prog} coch={lerp(f, [inner - 4, inner + 6], [0, 1])} />
      </Focus>
      <Particles n={30} color={C.amber} seed="bone" size={[2, 5]} speed={0.6} area={[200, 500, 680, 800]} opacity={prog * 0.5} />
      <Hud label="ROAD 2" value="NEVER LEAVES" x={70} y={230} color={C.amber} delay={never - 4} size={54} out={inner - 8} />
      <Hud label="ROAD 2 · BONE + TISSUE" value="INNER EAR" x={70} y={230} color={C.amber} delay={inner - 3} size={60} />
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const low = wf('reveal', 'low');
  const deep = wf('reveal', 'deeper');
  const pull = lerp(f, [0, 12], [0, 1], inOut);
  const showLow = lerp(f, [low - 6, low + 4], [0, 1]);
  const showMix = lerp(f, [deep - 8, deep + 2], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus fx={lerp(f, [0, 12], [515, 580])} fy={lerp(f, [0, 12], [580, 620])} s={lerp(f, [0, 12, d], [2.9, 0.98, 1.04], inOut)} cx={540} cy={1060}>
        <Head f={f} vib={1} mouth={1} air={1} bone={1} buzz={0.6 + showLow * 0.4} coch={1} />
      </Focus>
      {/* panel: bone road = low wave, what you hear = fuller wave */}
      <div style={{position: 'absolute', left: 60, top: 210, width: 960, fontFamily: sora, opacity: pull}}>
        <div style={{opacity: showLow}}>
          <div style={{fontSize: 34, letterSpacing: 5, color: C.amber, fontWeight: 600}}>BONE ROAD BOOSTS</div>
          <div style={{fontSize: 60, fontWeight: 800, color: C.amber, textShadow: `0 0 24px ${C.amber}`}}>LOW NOTES</div>
          <div style={{marginTop: 4}}><Wave f={f} w={900} h={110} low={1} high={0.1} color={C.amber} /></div>
        </div>
        <div style={{opacity: showMix, marginTop: 6}}>
          <div style={{fontSize: 34, letterSpacing: 5, color: '#fff', fontWeight: 600}}>YOUR VOICE, TO YOU</div>
          <div style={{fontSize: 56, fontWeight: 800, color: '#fff'}}>DEEPER · FULLER</div>
        </div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Mic: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const mic = wf('mic', 'microphone');
  const nob = wf('mic', 'bone');
  const bass = wf('mic', 'bass');
  const dim = lerp(f, [nob - 4, nob + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus fx={600} fy={600} s={0.95} cx={420} cy={1000}>
        <Head f={f} vib={1} mouth={1} air={1} bone={1} boneDim={dim} coch={0.5 * (1 - dim)} buzz={0.5 * (1 - dim)} />
        <Rings f={f} o={1} max={200} />
      </Focus>
      <Phone f={f} x={lerp(f, [mic - 10, mic + 2], [1100, 800])} y={590} o={lerp(f, [mic - 10, mic], [0, 1])} s={0.95} />
      <Hud label="MICROPHONE GETS" value="AIR ONLY" x={70} y={220} color={C.cyan} delay={mic - 2} size={58} />
      <Stamp text="✕ NO BONE" at={nob - 2} color={C.coral} x={80} y={420} rot={-5} size={52} />
      <Stamp text="✕ NO BASS BOOST" at={bass - 2} color={C.coral} x={80} y={545} rot={3} size={48} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rec = wf('payoff', 'recording');
  const closer = wf('payoff', 'closer');
  const hears = wf('payoff', 'hears');
  const match = lerp(f, [closer - 4, closer + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus fx={600} fy={600} s={0.75} cx={300} cy={860}>
        <Head f={f} vib={1} mouth={1} air={1} />
        <Rings f={f} o={1} max={420} />
      </Focus>
      <Person x={760} y={520} s={0.85} o={lerp(f, [0, 8], [0, 1])} glow={match} f={f} />
      <Person x={780} y={880} s={0.75} o={lerp(f, [4, 12], [0, 1])} glow={match} f={f} />
      {/* recording waveform vs listeners */}
      <div style={{position: 'absolute', left: 70, top: 210, fontFamily: sora, opacity: lerp(f, [rec - 8, rec], [0, 1])}}>
        <div style={{fontSize: 34, letterSpacing: 5, color: C.cyan, fontWeight: 600}}>THE RECORDING</div>
        <Wave f={f} w={560} h={90} low={0.15} high={1} color={C.cyan} speed={1.4} />
      </div>
      <Stamp text="≈ WHAT OTHERS HEAR" at={closer} color={C.mint} x={140} y={1185} rot={-3} size={54} />
      <div style={{position: 'absolute', top: 1300, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#dff', opacity: lerp(f, [hears - 10, hears], [0, 1])}}>Voice changed and not going away? Talk to a doctor.</div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const only = wf('loop', 'Only');
  const s = lerp(f, [0, 14, d], [0.75, 1.05, 1.05], inOut);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.amber} />
      <Focus fx={lerp(f, [0, 14], [600, 640])} fy={lerp(f, [0, 14], [600, 520])} s={s} cx={lerp(f, [0, 14], [300, 430])} cy={lerp(f, [0, 14], [860, 760])}>
        <Head f={f} vib={1} mouth={1} bone={1} buzz={1} coch={1} air={lerp(f, [0, 14], [1, 0])} />
        <Rings f={f} o={lerp(f, [d - 20, d], [0, 1])} max={330} />
      </Focus>
      <Hud label="THE DEEP VERSION" value="ONLY YOU" x={70} y={230} color={C.amber} delay={only - 3} size={64} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

export const VoiceVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, gap: Gap, folds: Folds, air: Air, bone: Bone, reveal: Reveal, mic: Mic, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['real', 'different', 'recording', 'wrong', 'vocal', 'folds', 'two', 'air', 'canal', 'bone', 'inner', 'low', 'deeper', 'microphone', 'bass', 'thinner', 'closer', 'only']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const voiceFrames = Math.ceil(timing.duration * FPS);
