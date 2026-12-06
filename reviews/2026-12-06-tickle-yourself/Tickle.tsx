import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/tickle_scenes.json';

const timing = T as unknown as Timing;
const C = {bg: '#040a18', ink: '#0b1730', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', ice: '#bff6ff', warm: '#ffb36b', limb: '#0d2238'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));
const sora = 'Sora';

/* ---------- shared pieces (helpers adapted from BrainFreeze.tsx) ---------- */
const Bg: React.FC<{tint?: string; f: number}> = ({tint = C.cyan, f}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #0b2a3a 0%, ${C.ink} 40%, ${C.bg} 80%)`}}>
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
      <div style={{fontSize: size, fontWeight: 800, textShadow: `0 0 24px ${color}`, lineHeight: 1.05}}>{value}</div>
    </div>
  );
};

/* Stamp that slams in */
const Stamp: React.FC<{text: string; at: number; x: number; y: number; color: string; rot?: number; size?: number}> = ({text, at, x, y, color, rot = -6, size = 60}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: sora, fontWeight: 800, fontSize: size, color, border: `6px solid ${color}`, padding: '6px 20px', borderRadius: 14, rotate: `${rot}deg`, background: 'rgba(4,10,24,0.75)', boxShadow: `0 0 30px ${color}`, opacity: lerp(f, [at, at + 4], [0, 1]), scale: String(lerp(f, [at, at + 7], [1.7, 1])), whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/* Camera that puts world point (fx, fy) at screen (cx, cy) with scale s. */
type CamT = {fx: number; fy: number; s: number; cx?: number; cy?: number};
const Focus: React.FC<CamT & {rot?: number; children: React.ReactNode}> = ({fx, fy, s, cx = 540, cy = 820, rot = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 2000, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) rotate(${rot}deg) scale(${s}) translate(${-fx}px, ${-fy}px)`}}>
    {children}
  </div>
);
const toS = (c: CamT, x: number, y: number) => [(c.cx ?? 540) + (x - c.fx) * c.s, (c.cy ?? 820) + (y - c.fy) * c.s];
const mix = (a: CamT, b: CamT, t: number): CamT => ({fx: a.fx + (b.fx - a.fx) * t, fy: a.fy + (b.fy - a.fy) * t, s: a.s + (b.s - a.s) * t, cx: (a.cx ?? 540) + ((b.cx ?? 540) - (a.cx ?? 540)) * t, cy: (a.cy ?? 820) + ((b.cy ?? 820) - (a.cy ?? 820)) * t});

/* ---------- anatomy (side view, facing right; world 1000 x 2000) ---------- */
const HEAD = 'M300 1000 Q260 820 240 650 Q200 420 330 260 Q460 120 620 150 Q740 180 760 300 Q770 360 765 400 Q800 450 845 525 Q850 545 800 560 Q805 580 795 600 Q815 615 800 640 Q790 660 790 680 Q800 720 770 750 Q720 790 640 790 Q620 860 640 1000 Z';
const TORSO = 'M300 985 Q240 1050 228 1180 Q212 1360 226 1530 Q236 1660 250 1780 L705 1780 Q722 1650 742 1520 Q778 1350 772 1200 Q762 1070 640 985 Z';
const BRAIN = 'M300 520 Q285 330 440 250 Q580 190 690 280 Q745 340 732 420 Q722 470 660 482 L560 492 Q520 540 440 560 Q350 572 300 520 Z';
const CEREB = 'M330 555 Q390 535 445 560 Q468 602 425 630 Q368 642 338 610 Z';
const STEM = 'M480 495 Q520 500 528 540 L520 720 L480 720 L478 560 Q470 520 480 495 Z';
const S1 = 'M492 238 Q520 330 552 438';   // postcentral gyrus (touch / somatosensory)
const M1 = 'M540 226 Q566 320 598 430';   // precentral gyrus (movement)
const CORD = 'M500 720 Q495 820 465 890 Q400 1000 345 1120 Q318 1250 312 1400 Q308 1560 310 1760';
const SHOULDER = [470, 1095], ELBOW = [405, 1440];
const SELF_P = [600, 1372], EXT_P = [712, 1430];
const sigPath = (p: number[]) => `M${p[0]} ${p[1]} Q${(p[0] + 320) / 2} ${p[1] - 20} 318 ${p[1] - 70} L322 1200 Q350 1060 420 960 Q480 860 500 720 Q512 560 524 470 Q530 380 528 330`;
const MOTOR = 'M572 330 Q560 420 528 480 Q508 600 500 720 Q492 820 465 890 Q430 960 400 1010 Q440 1060 470 1095 L405 1440 L600 1372';
const COPY = 'M506 600 Q470 590 420 590';
const PRED = 'M420 590 Q470 540 520 474 Q530 400 528 330';
const RIBS = [1140, 1210, 1280, 1350, 1420, 1490, 1560];

const Dash: React.FC<{d: string; p: number; color: string; w?: number; o?: number; pulse?: boolean; f: number}> = ({d, p, color, w = 9, o = 1, pulse, f}) => p <= 0 ? null : (
  <g opacity={o}>
    <path d={d} stroke={color} strokeWidth={w + 12} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - p * 1000} opacity={0.25} filter="url(#bigglow)" />
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="1000" strokeDashoffset={1000 - p * 1000} filter="url(#glow)" />
    {pulse && p > 0.98 && <path d={d} stroke="#fff" strokeWidth={w * 0.8} fill="none" strokeLinecap="round" pathLength={1000} strokeDasharray="14 86" strokeDashoffset={-f * 9} opacity={0.85} />}
  </g>
);

const Hand: React.FC<{x: number; y: number; ang: number; wig: number; color: string; f: number; s?: number}> = ({x, y, ang, wig, color, f, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => {
      const a = (i - 1.5) * 14 + Math.sin(f / 2.2 + i * 1.4) * 16 * wig;
      return <g key={i} transform={`rotate(${a})`}><line x1={0} y1={0} x2={78 - Math.abs(i - 1.5) * 10} y2={0} stroke={color} strokeWidth={22} strokeLinecap="round" opacity={0.9} /><line x1={0} y1={0} x2={78 - Math.abs(i - 1.5) * 10} y2={0} stroke={C.limb} strokeWidth={13} strokeLinecap="round" /></g>;
    })}
    <ellipse cx={-26} cy={0} rx={46} ry={38} fill={C.limb} stroke={color} strokeWidth={5} />
    <line x1={-40} y1={-20} x2={-6} y2={-48} stroke={color} strokeWidth={18} strokeLinecap="round" />
  </g>
);

type WP = {f: number; reach?: number; wig?: number; ext?: number; extWig?: number; selfSig?: number; selfDim?: number; extSig?: number; motor?: number; copy?: number; pred?: number; cereb?: number; s1?: number; s1Col?: string; m1?: number; brain?: number; noPred?: number; body?: number; ripple?: number; extRipple?: number};
const World: React.FC<WP> = ({f, reach = 1, wig = 0, ext = 0, extWig = 0, selfSig = 0, selfDim = 0.3, extSig = 0, motor = 0, copy = 0, pred = 0, cereb = 0, s1 = 0, s1Col = C.coral, m1 = 0, brain = 0.6, noPred = 0, body = 1, ripple = 0, extRipple = 0}) => {
  // own arm: forearm from elbow to hand (hand lowered when reach=0)
  const hx = 520 + (SELF_P[0] - 40 - 520) * reach, hy = 1600 + (SELF_P[1] - 1600) * reach;
  const ex = 1250 + (EXT_P[0] + 60 - 1250) * ext, ey = 1250 + (EXT_P[1] - 1250) * ext;
  return (
    <svg width={1000} height={2000} viewBox="0 0 1000 2000" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="bigglow"><feGaussianBlur stdDeviation="14" /></filter>
        <radialGradient id="brainfill" cx="60%" cy="40%"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.4} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0.07} /></radialGradient>
        <radialGradient id="cb" cx="50%" cy="50%"><stop offset="0%" stopColor={C.mint} stopOpacity={0.95} /><stop offset="100%" stopColor={C.mint} stopOpacity={0} /></radialGradient>
        <clipPath id="torsoclip"><path d={TORSO} /></clipPath>
      </defs>
      {/* body shell */}
      <g opacity={body}>
        <path d={TORSO} fill={C.cyan} fillOpacity={0.05} stroke={C.cyan} strokeOpacity={0.55} strokeWidth={4} />
        <g clipPath="url(#torsoclip)">
          {RIBS.map((y, i) => <path key={i} d={`M300 ${y} Q520 ${y - 50} 745 ${y + 55}`} stroke="#cfe8ff" strokeOpacity={0.22} strokeWidth={14} fill="none" strokeLinecap="round" />)}
          <path d="M735 1110 L748 1500" stroke="#cfe8ff" strokeOpacity={0.18} strokeWidth={16} strokeLinecap="round" />
        </g>
        {new Array(16).fill(0).map((_, i) => <rect key={i} x={292} y={1030 + i * 46} width={34} height={36} rx={8} fill="#cfe8ff" opacity={0.16} />)}
        <path d={CORD} stroke="#e8e0a0" strokeOpacity={0.45} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d={HEAD} fill={C.cyan} fillOpacity={0.05} stroke={C.cyan} strokeOpacity={0.6} strokeWidth={4} />
        <path d="M262 600 Q230 400 340 275 Q470 150 625 175 Q730 200 742 300 Q748 360 742 410" fill="none" stroke="#cfe8ff" strokeOpacity={0.16} strokeWidth={14} strokeLinecap="round" />
        <ellipse cx={728} cy={398} rx={22} ry={15} fill="none" stroke={C.cyan} strokeOpacity={0.55} strokeWidth={3} />
        <circle cx={738} cy={398} r={6} fill={C.cyan} opacity={0.6} />
      </g>
      {/* brain */}
      <g opacity={0.4 + brain * 0.6}>
        <path d={BRAIN} fill="url(#brainfill)" stroke={C.cyan} strokeWidth={4} filter="url(#glow)" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${340 + i * 62} ${300 + (i % 2) * 26 + Math.abs(i - 2.5) * 18} q24 50 -6 ${90 + (i % 3) * 24}`} stroke={C.cyan} strokeOpacity={0.35} strokeWidth={3} fill="none" />)}
        <path d={STEM} fill={C.cyan} fillOpacity={0.1} stroke={C.cyan} strokeWidth={3} />
        <ellipse cx={524} cy={468} rx={24} ry={16} fill={C.cyan} fillOpacity={0.12} stroke={C.cyan} strokeOpacity={0.5} strokeWidth={2} />
        {/* movement strip */}
        <path d={M1} stroke={C.cyan} strokeWidth={20} strokeLinecap="round" fill="none" opacity={0.18 + m1 * 0.7} filter={m1 > 0.2 ? 'url(#glow)' : undefined} />
        {/* touch strip */}
        <path d={S1} stroke={s1Col} strokeWidth={34} strokeLinecap="round" fill="none" opacity={s1 * 0.45} filter="url(#bigglow)" />
        <path d={S1} stroke={s1 > 0.05 ? s1Col : '#8fb4d6'} strokeWidth={20} strokeLinecap="round" fill="none" opacity={0.22 + s1 * 0.78} filter={s1 > 0.2 ? 'url(#glow)' : undefined} />
        {/* cerebellum (folia) */}
        <ellipse cx={392} cy={590} rx={95 + cereb * 30} ry={60 + cereb * 18} fill="url(#cb)" opacity={cereb * 0.7} />
        <path d={CEREB} fill={cereb > 0.1 ? C.mint : C.cyan} fillOpacity={0.12 + cereb * 0.35} stroke={cereb > 0.1 ? C.mint : C.cyan} strokeWidth={3 + cereb * 2} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${345 + i * 4} ${570 + i * 14} Q395 ${560 + i * 14} ${448 - i * 6} ${578 + i * 12}`} stroke={cereb > 0.1 ? C.mint : C.cyan} strokeOpacity={0.55} strokeWidth={2} fill="none" />)}
        {noPred > 0 && <g opacity={noPred} transform={`translate(392 592) scale(${1.4 - noPred * 0.4})`}><line x1={-60} y1={-60} x2={60} y2={60} stroke={C.coral} strokeWidth={14} strokeLinecap="round" /><line x1={60} y1={-60} x2={-60} y2={60} stroke={C.coral} strokeWidth={14} strokeLinecap="round" /></g>}
      </g>
      {/* signals */}
      <Dash d={MOTOR} p={motor} color={C.cyan} w={7} f={f} pulse />
      <Dash d={COPY} p={copy} color={C.mint} w={8} f={f} pulse />
      <Dash d={PRED} p={pred} color={C.mint} w={10} f={f} pulse />
      <Dash d={sigPath(SELF_P)} p={selfSig} color={C.coral} w={6} o={selfDim} f={f} pulse />
      <Dash d={sigPath(EXT_P)} p={extSig} color={C.coral} w={12} f={f} pulse />
      {/* own arm */}
      <g opacity={body}>
        <path d={`M${SHOULDER[0]} ${SHOULDER[1]} L${ELBOW[0]} ${ELBOW[1]} L${hx} ${hy}`} stroke={C.cyan} strokeOpacity={0.6} strokeWidth={78} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <path d={`M${SHOULDER[0]} ${SHOULDER[1]} L${ELBOW[0]} ${ELBOW[1]} L${hx} ${hy}`} stroke={C.limb} strokeOpacity={0.92} strokeWidth={68} strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <Hand x={hx} y={hy} ang={-6 - reach * 4} wig={wig} color={C.cyan} f={f} s={0.95} />
      </g>
      {ripple > 0 && [0, 1, 2].map((i) => {const ph = ((f / 14 + i / 3) % 1); return <circle key={i} cx={SELF_P[0]} cy={SELF_P[1]} r={20 + ph * 90} fill="none" stroke={C.coral} strokeWidth={4} opacity={ripple * (1 - ph) * 0.6} />;})}
      {extRipple > 0 && [0, 1, 2].map((i) => {const ph = ((f / 10 + i / 3) % 1); return <circle key={i} cx={EXT_P[0]} cy={EXT_P[1]} r={24 + ph * 170} fill="none" stroke={C.coral} strokeWidth={7} opacity={extRipple * (1 - ph) * 0.85} />;})}
      {/* someone else's arm, from the right */}
      {ext > 0 && (
        <g>
          <path d={`M1400 1180 L${ex + 120} ${ey - 10}`} stroke={C.coral} strokeOpacity={0.7} strokeWidth={84} strokeLinecap="round" />
          <path d={`M1400 1180 L${ex + 120} ${ey - 10}`} stroke={C.limb} strokeWidth={74} strokeLinecap="round" />
          <Hand x={ex + 70} y={ey} ang={180} wig={extWig} color={C.coral} f={f} s={1} />
        </g>
      )}
    </svg>
  );
};

/* camera presets */
const FULL: CamT = {fx: 500, fy: 960, s: 0.74, cy: 800};
const TORSO_C: CamT = {fx: 560, fy: 1360, s: 1.35, cy: 820};
const HEADC: CamT = {fx: 480, fy: 450, s: 1.75, cy: 820};
const S1C: CamT = {fx: 500, fy: 400, s: 2.05, cy: 820};

/* ---------- scenes ---------- */
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const tk = wf('hook', 'tickle'), cm = wf('hook', 'coming');
  const cam = mix({fx: 440, fy: 930, s: 0.86, cy: 900}, {fx: 450, fy: 900, s: 0.92, cy: 900}, lerp(f, [0, d], [0, 1], inOut));
  const lock = lerp(f, [cm - 2, cm + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <World f={f} reach={lerp(f, [0, tk + 4], [0.6, 0.95], inOut)} wig={0.4} cereb={0.55 + 0.3 * Math.sin(f / 4) ** 2} pred={lerp(f, [0, cm], [0.15, 1])} copy={1} brain={1} />
        <svg width={1000} height={2000} style={{position: 'absolute', overflow: 'visible'}}>
          {/* forecast ghost of the hand, ahead of the real one */}
          <g opacity={0.55} transform={`translate(${SELF_P[0] - 40} ${SELF_P[1]})`}>
            <circle r={70 + 8 * Math.sin(f / 3)} fill="none" stroke={C.mint} strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-f * 2} />
            <circle r={8} fill={C.mint} />
          </g>
        </svg>
      </Focus>
      <Hud label="INCOMING TOUCH" value={lock > 0.5 ? 'PREDICTED ✓' : 'PREDICTING…'} x={70} y={190} color={C.mint} size={64} delay={-10} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const Try: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ribs = wf('try', 'ribs'), spot = wf('try', 'spot'), fing = wf('try', 'fingers'), bar = wf('try', 'barely');
  const t1 = lerp(f, [0, ribs + 6], [0, 1], inOut);
  const t2 = lerp(f, [bar - 6, d], [0, 1], inOut);
  const cam = mix(mix(FULL, TORSO_C, t1), {fx: 470, fy: 900, s: 0.95, cy: 820}, t2);
  const [sx, sy] = toS(cam, SELF_P[0], SELF_P[1]);
  const reti = lerp(f, [spot - 3, spot + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} />
      <Focus {...cam}>
        <World f={f} reach={1} wig={lerp(f, [ribs - 4, ribs + 4], [0.2, 1])} ripple={lerp(f, [ribs, ribs + 6], [0, 0.5])} selfSig={lerp(f, [bar - 8, d - 4], [0, 1])} selfDim={0.35} s1={lerp(f, [d - 8, d], [0, 0.12])} brain={0.6} />
      </Focus>
      {reti > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', opacity: reti * (1 - t2)}}>
          <circle cx={sx} cy={sy} r={90 + (1 - reti) * 60} fill="none" stroke={C.cyan} strokeWidth={4} strokeDasharray="20 12" />
          {[0, 90, 180, 270].map((a) => <line key={a} x1={sx + Math.cos((a * Math.PI) / 180) * 70} y1={sy + Math.sin((a * Math.PI) / 180) * 70} x2={sx + Math.cos((a * Math.PI) / 180) * 115} y2={sy + Math.sin((a * Math.PI) / 180) * 115} stroke={C.cyan} strokeWidth={5} />)}
        </svg>
      )}
      <Hud label="SAME SPOT" value="RIBS" x={70} y={190} color={C.cyan} delay={spot - 3} out={bar - 6} size={60} />
      <Hud label="SAME FINGERS" value="YOUR OWN" x={70} y={330} color={C.cyan} delay={fing - 3} out={bar - 6} size={60} />
      <Hud label="TOUCH SIGNAL" value="BARELY THERE" x={70} y={190} color={C.coral} delay={bar - 2} size={60} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Other: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const some = wf('other', 'someone'), sq = wf('other', 'squirm');
  const inA = lerp(f, [0, some + 8], [0, 1], inOut);
  const sqA = lerp(f, [sq - 3, sq + 4], [0, 1]);
  const wob = sqA * Math.sin(f * 1.7) * 3.2 * lerp(f, [sq + 12, d], [1, 0.4]);
  const cam = mix({fx: 560, fy: 1240, s: 1.0, cy: 820}, {fx: 520, fy: 1150, s: 0.9, cy: 820}, lerp(f, [0, d], [0, 1], inOut));
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <Focus {...cam} rot={wob}>
        <World f={f} reach={0} ext={inA} extWig={lerp(f, [some + 4, some + 10], [0, 1])} extRipple={lerp(f, [some + 8, some + 14], [0, 1])} extSig={lerp(f, [some + 8, sq + 6], [0, 1])} s1={lerp(f, [sq, sq + 8], [0, 1])} brain={0.7} />
      </Focus>
      {sqA > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', opacity: sqA}}>
          {[0, 1, 2].map((i) => <path key={i} d={`M${150 + i * 18} ${760 + i * 110} q-30 30 0 60 q30 30 0 60`} stroke={C.coral} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />)}
          {[0, 1, 2].map((i) => <path key={'r' + i} d={`M${930 - i * 18} ${700 + i * 110} q30 30 0 60 q-30 30 0 60`} stroke={C.coral} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />)}
        </svg>
      )}
      <Hud label="TOUCH FROM" value="SOMEONE ELSE" x={70} y={190} color={C.coral} delay={some - 2} size={62} />
      {sqA > 0 && <AbsoluteFill style={{background: C.coral, opacity: lerp(f, [sq, sq + 8], [0.22, 0]), mixBlendMode: 'screen'}} />}
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Predict: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const cb = wf('predict', 'cerebellum'), back = wf('predict', 'back'), mv = wf('predict', 'movement'), pr = wf('predict', 'predict');
  const travel = lerp(f, [0, cb + 2], [0, 1], inOut);
  const cam = mix(mix({fx: 500, fy: 1000, s: 0.85, cy: 820}, HEADC, travel), {fx: 470, fy: 470, s: 1.9, cy: 820}, lerp(f, [pr, d], [0, 1], inOut));
  const [cx, cy] = toS(cam, 392, 590);
  const [mx, my] = toS(cam, 570, 330);
  const cbO = lerp(f, [cb - 2, cb + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <World f={f} reach={lerp(f, [mv, mv + 20], [0.4, 1], inOut)} wig={0.3} cereb={cbO * (0.6 + 0.4 * lerp(f, [pr - 2, pr + 6], [0, 1]))} m1={lerp(f, [mv - 4, mv + 4], [0, 1])} motor={lerp(f, [mv - 2, mv + 26], [0, 1])} copy={lerp(f, [mv + 6, pr], [0, 1])} brain={1} body={0.7} />
        {/* front/back orientation */}
        <svg width={1000} height={2000} style={{position: 'absolute', overflow: 'visible', opacity: lerp(f, [back - 4, back + 4], [0, 1]) * lerp(f, [mv - 6, mv], [1, 0])}}>
          <path d="M300 250 L210 250" stroke={C.mint} strokeWidth={8} strokeLinecap="round" markerEnd="" />
          <path d="M210 250 l26 -18 M210 250 l26 18" stroke={C.mint} strokeWidth={8} strokeLinecap="round" />
        </svg>
      </Focus>
      {/* prediction "forecast" rings */}
      {f > pr - 2 && (
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {[0, 1, 2].map((i) => {const ph = (((f - pr) / 18 + i / 3) % 1); return <circle key={i} cx={cx} cy={cy} r={60 + ph * 220} fill="none" stroke={C.mint} strokeWidth={5} opacity={(1 - ph) * 0.7} />;})}
        </svg>
      )}
      <div style={{position: 'absolute', left: cx - 260, top: cy + 150, width: 520, textAlign: 'center', fontFamily: sora, opacity: cbO}}>
        <div style={{fontSize: 34, letterSpacing: 5, color: C.mint, fontWeight: 600}}>{f < back ? ' ' : 'BACK OF THE BRAIN'}</div>
        <div style={{fontSize: 64, fontWeight: 800, color: C.mint, textShadow: `0 0 24px ${C.mint}`}}>CEREBELLUM</div>
      </div>
      <Hud label="COPY OF THE" value="MOVEMENT PLAN" x={70} y={190} color={C.cyan} delay={mv - 2} out={pr - 4} size={60} />
      <Hud label="CEREBELLUM" value="PREDICTS THE FEEL" x={70} y={190} color={C.mint} delay={pr - 2} size={60} />
      <div style={{position: 'absolute', left: Math.min(mx + 40, 700), top: my - 120, fontFamily: sora, fontSize: 34, fontWeight: 700, color: C.cyan, letterSpacing: 3, opacity: lerp(f, [mv, mv + 6], [0, 1]) * lerp(f, [pr - 4, pr], [1, 0])}}>MOVE ↓</div>
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Cancel: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pr = wf('cancel', 'prediction'), dn = wf('cancel', 'down'), ar = wf('cancel', 'areas'), wk = wf('cancel', 'weaker');
  const cam = mix({fx: 470, fy: 470, s: 1.9, cy: 820}, S1C, lerp(f, [0, dn], [0, 1], inOut));
  const cam2 = mix(cam, {fx: 470, fy: 760, s: 1.05, cy: 760}, lerp(f, [wk - 18, d], [0, 1], inOut));
  const [sx, sy] = toS(cam2, 520, 330);
  const touchArr = lerp(f, [0, dn], [0.55, 1]);
  const dim = lerp(f, [dn, dn + 14], [1, 0.12]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam2}>
        <World f={f} reach={1} wig={0.5} cereb={0.8} copy={1} pred={lerp(f, [pr - 4, dn], [0, 1])} selfSig={touchArr} selfDim={dim * 0.9 + 0.1} s1={touchArr > 0.98 ? 0.75 * dim + 0.05 : 0.2} brain={1} body={0.8} ripple={0.3} />
        {/* cancel spark where prediction meets the touch signal */}
        <svg width={1000} height={2000} style={{position: 'absolute', overflow: 'visible'}}>
          {f > dn - 2 && f < dn + 16 && [0, 1, 2, 3, 4, 5].map((i) => {const a = i * 1.05 + f / 6; const r = (f - dn + 2) * 4; return <line key={i} x1={528 + Math.cos(a) * r} y1={340 + Math.sin(a) * r} x2={528 + Math.cos(a) * (r + 18)} y2={340 + Math.sin(a) * (r + 18)} stroke={C.mint} strokeWidth={5} strokeLinecap="round" />;})}
        </svg>
      </Focus>
      <div style={{position: 'absolute', left: 70, top: 190, fontFamily: sora, opacity: lerp(f, [ar - 6, ar + 2], [0, 1])}}>
        <div style={{fontSize: 34, letterSpacing: 5, color: C.ice, fontWeight: 600}}>TOUCH AREA</div>
        <div style={{fontSize: 52, fontWeight: 800, color: C.ice}}>SOMATOSENSORY CORTEX</div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [ar - 6, ar + 2], [0, 1]) * lerp(f, [wk - 18, wk - 10], [1, 0])}}>
        <line x1={sx} y1={sy} x2={330} y2={340} stroke={C.ice} strokeWidth={3} />
        <circle cx={sx} cy={sy} r={8} fill={C.ice} />
      </svg>
      <Hud label="PREDICTION" value="TURNS IT DOWN" x={70} y={340} color={C.mint} delay={dn - 2} out={wk - 14} size={56} />
      <Stamp text="YOUR TOUCH: WEAKER" at={wk - 6} x={150} y={1220} color={C.mint} size={52} />
      <Vignette strength={0.65} />
    </AbsoluteFill>
  );
};

const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fing = wf('reveal', 'fingers'), np = wf('reveal', 'no'), full = wf('reveal', 'full'), hits = wf('reveal', 'hits');
  const cam = mix({fx: 470, fy: 760, s: 1.05, cy: 760}, FULL, lerp(f, [0, fing], [0, 1], inOut));
  const cam2 = mix(cam, {fx: 500, fy: 560, s: 1.25, cy: 780}, lerp(f, [hits - 2, d], [0, 1], inOut));
  const blaze = lerp(f, [hits - 2, hits + 4], [0, 1]);
  const shake = blaze > 0 ? Math.sin(f * 2.4) * 9 * lerp(f, [hits, hits + 18], [1, 0]) : 0;
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <div style={{position: 'absolute', inset: 0, translate: `${shake}px ${shake * 0.4}px`}}>
        <Focus {...cam2}>
          <World f={f} reach={0} ext={lerp(f, [0, fing], [0.3, 1], inOut)} extWig={1} extRipple={lerp(f, [fing, fing + 8], [0, 1])} cereb={lerp(f, [np - 4, np + 6], [0.5, 0.05])} noPred={lerp(f, [np, np + 6], [0, 1])} extSig={lerp(f, [np + 2, hits], [0, 1])} s1={blaze} brain={1} />
        </Focus>
      </div>
      <Hud label="CEREBELLUM" value="NO PREDICTION" x={70} y={190} color={C.coral} delay={np - 2} out={full - 2} size={62} />
      <Stamp text="FULL SIGNAL" at={full} x={250} y={200} color={C.coral} rot={-4} size={78} />
      {blaze > 0 && <AbsoluteFill style={{background: C.coral, opacity: lerp(f, [hits, hits + 10], [0.35, 0]), mixBlendMode: 'screen'}} />}
      <Particles n={40} color={C.coral} seed="rv" size={[3, 8]} speed={1.6} dir={[0, -1]} area={[200, 300, 680, 900]} opacity={blaze * 0.6} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/* ---------- lab: the 1999 robot experiment ---------- */
const Lab: React.FC<{f: number; delay: number; lag: number; spark: number; robotIn: number}> = ({f, delay, lag, spark, robotIn}) => {
  const t = f / FPS;
  const lead = Math.sin(2 * Math.PI * 1.0 * t);          // left hand movement
  const follow = Math.sin(2 * Math.PI * 1.0 * (t - lag)); // robot tip, delayed
  const lx = 300 + lead * 60, tx = 720 + follow * 60;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {/* bench */}
      <rect x={40} y={1060} width={1000} height={26} rx={8} fill="#1c3550" />
      <rect x={40} y={1086} width={1000} height={240} fill="url(#benchg)" opacity={0.6} />
      <defs><linearGradient id="benchg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13304a" /><stop offset="1" stopColor="#040a18" /></linearGradient></defs>
      {/* left robot handle (moved by left hand) */}
      <rect x={220} y={880} width={160} height={180} rx={16} fill="#0f2740" stroke={C.cyan} strokeWidth={4} />
      <line x1={300} y1={880} x2={lx} y2={790} stroke={C.cyan} strokeWidth={14} strokeLinecap="round" />
      <circle cx={lx} cy={780} r={22} fill={C.cyan} />
      <g transform={`translate(${lx - 10} 760) rotate(-90)`}><Hand x={0} y={0} ang={0} wig={0} color={C.cyan} f={f} s={0.9} /></g>
      {/* cable from left robot to right robot, with a delay box */}
      <path d="M380 1000 Q420 1150 470 1150" stroke="#8fb4d6" strokeWidth={6} fill="none" opacity={0.6} />
      <rect x={470} y={1110} width={180} height={84} rx={14} fill="rgba(4,10,24,0.9)" stroke={delay > 0 ? C.warm : '#8fb4d6'} strokeWidth={4} />
      <text x={560} y={1168} textAnchor="middle" fontFamily={sora} fontWeight={800} fontSize={42} fill={delay > 0 ? C.warm : '#cfe8ff'}>{`${Math.round(delay)} ms`}</text>
      <path d="M650 1150 Q1010 1130 960 690" stroke="#8fb4d6" strokeWidth={6} fill="none" opacity={0.6} />
      {/* right robot arm with foam tip over the right palm */}
      <g opacity={robotIn} transform={`translate(0 ${(1 - robotIn) * -200})`}>
        <rect x={820} y={560} width={150} height={130} rx={16} fill="#0f2740" stroke={C.cyan} strokeWidth={4} />
        <path d={`M860 690 L800 780 L${tx} 900`} stroke={C.cyan} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={800} cy={780} r={14} fill={C.cyan} />
        <ellipse cx={tx} cy={928} rx={30} ry={24} fill={C.warm} />
      </g>
      {/* right hand, palm up */}
      <path d="M560 1050 Q620 960 720 962 Q860 966 930 1000 Q960 1030 920 1050 Z" fill={C.limb} stroke={C.coral} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${880 + i * 12} ${1000 - i * 6} q60 -10 110 ${-20 + i * 8}`} stroke={C.coral} strokeWidth={20} strokeLinecap="round" fill="none" opacity={0.9} />)}
      {spark > 0 && new Array(10).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + (i - 4.5) * 0.3 + Math.sin(f / 3 + i) * 0.08;
        const r0 = 50, r1 = 50 + spark * (50 + (i % 3) * 30) * (0.8 + 0.2 * Math.sin(f / 2 + i));
        return <line key={i} x1={tx + Math.cos(a) * r0} y1={950 + Math.sin(a) * r0} x2={tx + Math.cos(a) * r1} y2={950 + Math.sin(a) * r1} stroke={C.coral} strokeWidth={8} strokeLinecap="round" opacity={0.9} />;
      })}
    </svg>
  );
};

const Robot: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = wf('robot', 'study'), rb = wf('robot', 'robot'), dl = wf('robot', 'delayed');
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.warm} />
      <AbsoluteFill style={{scale: String(lerp(f, [0, d], [1.15, 1.1], inOut)), transformOrigin: '50% 50%'}}>
        <Lab f={f} delay={f > dl + 4 ? 100 : 0} lag={lerp(f, [dl - 2, dl + 10], [0, 0.1])} spark={0} robotIn={lerp(f, [rb - 8, rb + 4], [0, 1], inOut)} />
      </AbsoluteFill>
      <Hud label="ONE STUDY · 1999" value="16 VOLUNTEERS" x={70} y={190} color={C.warm} delay={st - 4} size={60} />
      <div style={{position: 'absolute', left: 560, top: 420, fontFamily: sora, fontSize: 36, fontWeight: 700, color: C.cyan, letterSpacing: 3, opacity: lerp(f, [rb, rb + 6], [0, 1])}}>ROBOT → PALM</div>
      <div style={{position: 'absolute', left: 90, top: 570, fontFamily: sora, fontSize: 36, fontWeight: 700, color: C.cyan, letterSpacing: 3, opacity: lerp(f, [st, st + 6], [0, 1])}}>THEIR OWN HAND</div>
      <Stamp text="DELAY ADDED" at={dl + 2} x={330} y={1270} color={C.warm} size={50} rot={0} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Delay: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const fifth = wf('delay', 'fifth'), tk = wf('delay', 'tickled'), like = wf('delay', 'like');
  const ms = lerp(f, [0, fifth + 4], [100, 200], inOut);
  const steps = [0, 100, 200];
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.coral} />
      <AbsoluteFill style={{scale: '1.1', translate: `0px ${lerp(f, [0, d], [0, -40], inOut)}px`}}>
        <Lab f={f} delay={ms < 150 ? 100 : 200} lag={ms / 1000} spark={lerp(f, [fifth, tk + 4], [0.3, 1])} robotIn={1} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 70, top: 190, fontFamily: sora}}>
        <div style={{fontSize: 34, letterSpacing: 5, color: C.warm, fontWeight: 600}}>DELAY</div>
        <div style={{fontSize: 120, fontWeight: 800, color: C.warm, textShadow: `0 0 30px ${C.warm}`, lineHeight: 1}}>{ms < 150 ? 100 : 200} ms</div>
        <div style={{fontSize: 44, fontWeight: 700, color: '#fff', opacity: lerp(f, [fifth, fifth + 6], [0, 1])}}>= 1/5 SECOND</div>
      </div>
      {/* tested delays ladder: more tickly as delay grows (measured ratings, no numbers invented) */}
      <div style={{position: 'absolute', right: 60, top: 200, fontFamily: sora, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end'}}>
        {steps.map((s, i) => {
          const on = ms >= s - 1;
          return (
            <div key={s} style={{display: 'flex', alignItems: 'center', gap: 16, opacity: on ? 1 : 0.35}}>
              <span style={{fontSize: 38, fontWeight: 700, color: on ? C.warm : '#8fb4d6'}}>{s} ms</span>
              <span style={{fontSize: 40, color: C.coral, letterSpacing: 2, minWidth: 110, textAlign: 'left'}}>{'✶'.repeat(i + 1)}</span>
            </div>
          );
        })}
        <div style={{fontSize: 34, fontWeight: 600, color: C.coral, letterSpacing: 3}}>MORE TICKLY ↓</div>
      </div>
      <Stamp text="= SOMEONE ELSE'S TOUCH" at={like} x={90} y={540} color={C.coral} size={54} rot={-3} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const End: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sp = wf('end', 'surprise'), sees = wf('end', 'sees');
  const cam = mix({fx: 500, fy: 1000, s: 0.8, cy: 860}, {fx: 440, fy: 930, s: 0.86, cy: 900}, lerp(f, [0, sees], [0, 1], inOut));
  const bang = lerp(f, [sp - 2, sp + 4], [0, 1]) * lerp(f, [sp + 10, sp + 18], [1, 0]);
  const lock = lerp(f, [sees - 2, sees + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Bg f={f} tint={C.mint} />
      <Focus {...cam}>
        <World f={f} reach={lerp(f, [0, d], [0.3, 0.9], inOut)} wig={0.4} cereb={0.5 + 0.4 * lock} copy={1} pred={lerp(f, [sp, sees + 4], [0, 1])} brain={1} />
      </Focus>
      <div style={{position: 'absolute', left: 620, top: 520, fontFamily: sora, fontWeight: 800, fontSize: 200, color: C.coral, opacity: bang, scale: String(0.6 + bang * 0.5), rotate: `${(1 - bang) * 30}deg`, textShadow: `0 0 40px ${C.coral}`}}>!</div>
      {bang > 0 && <div style={{position: 'absolute', left: 600, top: 540, width: 160, height: 12, background: C.mint, rotate: '-35deg', opacity: lerp(f, [sp + 6, sp + 10], [0, 1]) * bang, boxShadow: `0 0 20px ${C.mint}`}} />}
      <Hud label="INCOMING TOUCH" value="PREDICTED ✓" x={70} y={190} color={C.mint} delay={sees - 3} size={64} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

export const TickleVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} xfade={6} map={{hook: Hook, try: Try, other: Other, predict: Predict, cancel: Cancel, reveal: Reveal, robot: Robot, delay: Delay, end: End}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3}
      emph={['tickle', 'ribs', 'barely', 'squirm', 'cerebellum', 'predict', 'prediction', 'weaker', 'full', 'signal', 'robot', 'delayed', 'fifth', 'tickled', 'surprise', 'coming']} emphColor={C.mint}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 76, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const tickleFrames = Math.ceil(timing.duration * FPS) + 12;
