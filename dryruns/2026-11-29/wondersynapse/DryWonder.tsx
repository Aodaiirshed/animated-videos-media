import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Cam, Captions, FontFaces, Grain, inOut, lerp, localF, Particles, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import T from '../public/audio/dws_scenes.json';

// WonderSynapse dry run 29 Nov 2026: "Your foot isn't asleep. Its nerves ran out of power."
const timing = T as unknown as Timing;
const C = {bg: '#040a18', ink: '#0b1730', cyan: '#3ef0ff', coral: '#ff4d6d', mint: '#5dffb0', violet: '#9b7bff', nerve: '#ffd166', blood: '#ff3355', skin: '#2a3f6e'};
const wf = (scene: string, word: string, nth = 0) => localF(timing, scene, wordTime(timing, scene, word, nth));

const Grid: React.FC<{tint?: string; o?: number}> = ({tint = C.cyan, o = 0.1}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${C.ink} 0%, ${C.bg} 72%)`}}>
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72} x2={W} y2={i * 72} stroke={tint} strokeWidth={1} />)}
      {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={tint} strokeWidth={1} />)}
    </svg>
  </AbsoluteFill>
);

const Label: React.FC<{t: string; sub?: string; x: number; y: number; color?: string; at?: number}> = ({t, sub, x, y, color = C.cyan, at = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: 'Sora', color, opacity: lerp(f, [at, at + 10], [0, 1]), translate: `${lerp(f, [at, at + 10], [-24, 0])}px 0px`}}>
      {sub && <div style={{fontSize: 34, letterSpacing: 6, opacity: 0.8, fontWeight: 600}}>{sub}</div>}
      <div style={{fontSize: 58, fontWeight: 800, textShadow: `0 0 22px ${color}`}}>{t}</div>
    </div>
  );
};

/** Side-view lower leg and foot (stylised, anatomically ordered: shin, ankle, heel, toes), with the nerve path inside. */
const Leg: React.FC<{f: number; buckle?: number; nerveOn?: number; grey?: number; spark?: number; seed?: string}> = ({f, buckle = 0, nerveOn = 1, grey = 0, spark = 0, seed = 'l'}) => {
  const ank = buckle * 18;
  const skin = grey ? `rgba(120,135,160,${0.55 + grey * 0.3})` : '#3c5a96';
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="legg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor={skin} /><stop offset="100%" stopColor="#17264a" /></linearGradient>
      </defs>
      <rect x={0} y={1270} width={W} height={12} fill={C.cyan} opacity={0.25} />
      <g transform={`rotate(${ank} 520 1150)`}>
        <path d="M430 200 Q470 600 455 1060 Q452 1120 470 1160 L500 1240 Q520 1268 600 1268 L820 1262 Q870 1258 868 1226 Q862 1196 800 1186 L640 1150 Q590 1130 585 1070 Q575 620 610 200 Z" fill="url(#legg)" stroke={C.cyan} strokeOpacity={0.35} strokeWidth={4} />
        {/* tibial/plantar nerve path, drawn inside the leg */}
        <path d="M520 200 Q530 640 522 1080 Q530 1180 640 1220 L840 1228" fill="none" stroke={C.nerve} strokeWidth={9} strokeLinecap="round" opacity={0.25 + 0.75 * nerveOn * (0.75 + 0.25 * Math.sin(f / 2))} style={{filter: `drop-shadow(0 0 ${12 * nerveOn}px ${C.nerve})`}} />
        {[0.2, 0.45, 0.7, 0.9].map((p, i) => (
          <circle key={i} cx={520 + (p > 0.8 ? (p - 0.8) * 1500 : 0)} cy={200 + Math.min(p, 0.8) * 1250} r={14} fill={C.cyan} opacity={nerveOn * (0.5 + 0.5 * Math.sin(f / 4 + i))} />
        ))}
      </g>
      {spark > 0 && new Array(46).fill(0).map((_, i) => {
        const on = random(`${seed}${i}-${Math.floor(f / 2)}`) < spark * 0.6;
        const x = 520 + random(`${seed}x${i}`) * 360, y = 1080 + random(`${seed}y${i}`) * 200;
        return on ? <g key={i}><line x1={x - 16} y1={y} x2={x + 16} y2={y} stroke="#fff" strokeWidth={4} /><line x1={x} y1={y - 16} x2={x} y2={y + 16} stroke={C.cyan} strokeWidth={4} /></g> : null;
      })}
    </svg>
  );
};

const Battery: React.FC<{level: number; x: number; y: number; s?: number}> = ({level, x, y, s = 1}) => {
  const col = level > 0.5 ? C.mint : level > 0.2 ? C.nerve : C.coral;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <g transform={`translate(${x},${y}) scale(${s})`}>
        <rect x={0} y={0} width={220} height={110} rx={18} fill="none" stroke={col} strokeWidth={8} />
        <rect x={220} y={32} width={20} height={46} rx={6} fill={col} />
        <rect x={14} y={14} width={192 * Math.max(0, level)} height={82} rx={10} fill={col} style={{filter: `drop-shadow(0 0 18px ${col})`}} />
        <text x={110} y={152} textAnchor="middle" fontFamily="Sora" fontWeight={800} fontSize={42} fill={col}>ATP</text>
      </g>
    </svg>
  );
};

/** A long myelinated axon across the frame with sodium pumps on its membrane. */
const Axon: React.FC<{f: number; pump: number; pulses: number; y?: number; thick?: number; color?: string; jitter?: number}> = ({f, pump, pulses, y = 900, thick = 120, color = C.cyan, jitter = 0}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <rect x={-50} y={y - thick / 2} width={W + 100} height={thick} rx={thick / 2} fill="#0f2440" stroke={color} strokeOpacity={0.5} strokeWidth={4} />
    {[...Array(6)].map((_, i) => <rect key={i} x={i * 200 - 40} y={y - thick / 2 - 12} width={150} height={thick + 24} rx={(thick + 24) / 2} fill="none" stroke="#7fb6ff" strokeOpacity={0.35} strokeWidth={10} />)}
    {[...Array(5)].map((_, i) => {
      const cx = 130 + i * 200, a = (f * 6 * pump + i * 40) % 360;
      return (
        <g key={i} transform={`translate(${cx},${y - thick / 2}) rotate(${a})`}>
          <circle r={22} fill="#132e52" stroke={C.mint} strokeWidth={5} opacity={0.4 + 0.6 * pump} />
          <rect x={-4} y={-22} width={8} height={44} fill={C.mint} opacity={0.4 + 0.6 * pump} />
        </g>
      );
    })}
    {pump > 0.05 && [...Array(12)].map((_, i) => {
      const cx = 130 + (i % 5) * 200, k = ((f * pump * 1.6 + i * 17) % 60) / 60;
      return <circle key={'na' + i} cx={cx + (random(`na${i}`) - 0.5) * 30} cy={y - thick / 2 - 30 - k * 160} r={11} fill={C.coral} opacity={(1 - k) * pump} />;
    })}
    {pulses > 0 && [...Array(3)].map((_, i) => {
      const x = ((f * 26 + i * 380) % (W + 300)) - 150;
      return <ellipse key={'p' + i} cx={x + (jitter ? (random(`j${i}${Math.floor(f / 3)}`) - 0.5) * jitter : 0)} cy={y} rx={70} ry={thick / 2 - 14} fill={color} opacity={0.75 * pulses} style={{filter: `blur(6px) drop-shadow(0 0 30px ${color})`}} />;
    })}
  </svg>
);

const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const pw = wf('hook', 'power');
  return (
    <AbsoluteFill>
      <Grid o={0.16} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 62% 66%, rgba(62,240,255,0.32) 0%, rgba(62,240,255,0.08) 38%, rgba(0,0,0,0) 62%)'}} />
      <Cam d={d} from={1.12} to={1.28} origin="60% 62%">
        <Leg f={f} buckle={Math.min(1, f / 10) * (0.6 + 0.4 * Math.sin(f / 3))} nerveOn={lerp(f, [pw - 18, pw + 6], [1, 0.05])} spark={1} seed="h" />
      </Cam>
      <Battery level={lerp(f, [8, pw + 4], [0.95, 0.02])} x={720} y={300} s={0.9} />
      <Label t="PINS & NEEDLES" sub="SYMPTOM" x={70} y={230} color={C.coral} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Gap: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const floor = wf('gap', 'floor'), stand = wf('gap', 'Stand');
  const grey = lerp(f, [floor - 20, floor], [0, 1]);
  const up = lerp(f, [stand - 4, stand + 8], [0, 1]);
  const ring = lerp(f, [0, stand], [0, 1], inOut);
  return (
    <AbsoluteFill>
      <Grid tint={C.violet} o={0.07} />
      <Cam d={d} from={1.0} to={1.08} x={[0, -60]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* kneeling figure, side view: torso, folded thigh over shin, foot tucked under */}
          <g transform={`translate(0 ${-up * 120})`}>
            <circle cx={360} cy={520} r={70} fill="#1d2c52" />
            <path d="M300 600 Q360 580 420 600 L440 960 L300 960 Z" fill="#1d2c52" />
            <path d="M300 940 L640 980 L640 1040 L300 1030 Z" fill="#22345f" />
          </g>
          <path d={`M640 ${980 + up * 40} L700 ${1240} L330 1250 L300 1180 Z`} fill={grey ? `rgba(130,145,170,${0.4 + grey * 0.4})` : C.skin} />
          <circle cx={830} cy={470} r={120} fill="none" stroke={C.cyan} strokeOpacity={0.3} strokeWidth={10} />
          <circle cx={830} cy={470} r={120} fill="none" stroke={C.cyan} strokeWidth={10} strokeDasharray={`${ring * 754} 754`} transform="rotate(-90 830 470)" />
          {/* no minute count: no source gives a time, so the clock only shows time passing (medical-fact-checker: no unmeasured numbers) */}
          <line x1={830} y1={470} x2={830 + Math.sin(ring * Math.PI * 8) * 90} y2={470 - Math.cos(ring * Math.PI * 8) * 90} stroke={C.cyan} strokeWidth={10} strokeLinecap="round" />
          <line x1={830} y1={470} x2={830 + Math.sin(ring * Math.PI * 2) * 60} y2={470 - Math.cos(ring * Math.PI * 2) * 60} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        </svg>
        {up > 0 && new Array(70).fill(0).map((_, i) => {
          const a = random(`g${i}`) * Math.PI * 2, r = up * (80 + random(`gr${i}`) * 420);
          return <div key={i} style={{position: 'absolute', left: 500 + Math.cos(a) * r, top: 1210 + Math.sin(a) * r * 0.6, width: 14, height: 14, borderRadius: 7, background: i % 2 ? '#fff' : C.cyan, opacity: 1 - up * 0.4, boxShadow: `0 0 16px ${C.cyan}`}} />;
        })}
      </Cam>
      <Label t="NUMB" sub="FEELING" x={70} y={230} color="#a9b8d6" at={floor - 12} />
      <Vignette strength={0.75} />
    </AbsoluteFill>
  );
};

const Squeeze: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const sq = lerp(f, [wf('squeeze', 'squeezes') - 6, wf('squeeze', 'squeezes') + 14], [0, 1]);
  const flow = 1 - sq * 0.85;
  return (
    <AbsoluteFill>
      <Grid tint={C.coral} o={0.08} />
      <Cam d={d} from={1.0} to={1.14}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect x={140} y={lerp(sq, [0, 1], [380, 600])} width={800} height={160} rx={24} fill="#28375a" stroke={C.coral} strokeWidth={6} />
          <text x={540} y={lerp(sq, [0, 1], [482, 702])} textAnchor="middle" fontFamily="Sora" fontWeight={800} fontSize={60} fill={C.coral}>BODY WEIGHT</text>
          <ellipse cx={540} cy={1000} rx={420} ry={lerp(sq, [0, 1], [240, 150])} fill="#1b2a4c" stroke={C.cyan} strokeOpacity={0.4} strokeWidth={4} />
          <path d={`M120 1000 Q540 ${1000 - 6 * sq} 960 1000`} stroke={C.nerve} strokeWidth={lerp(sq, [0, 1], [40, 22])} fill="none" strokeLinecap="round" style={{filter: `drop-shadow(0 0 14px ${C.nerve})`}} />
          {[-1, 1].map((s) => <path key={s} d={`M120 ${1000 + s * 90} Q540 ${1000 + s * lerp(sq, [0, 1], [90, 18])} 960 ${1000 + s * 90}`} stroke={C.blood} strokeWidth={lerp(sq, [0, 1], [26, 8])} fill="none" strokeLinecap="round" />)}
          {new Array(16).fill(0).map((_, i) => {
            const k = ((f * 4 * flow + i * 60) % 840) / 840;
            const s = i % 2 ? 1 : -1;
            const yy = 1000 + s * lerp(sq, [0, 1], [90, 18]) * (1 - Math.pow(2 * k - 1, 2)) + s * 90 * Math.pow(2 * k - 1, 2);
            return <circle key={i} cx={120 + k * 840} cy={yy} r={10} fill="#ff8899" opacity={flow} />;
          })}
        </svg>
      </Cam>
      <Label t="NERVE" sub="SQUEEZED" x={70} y={1170} color={C.nerve} at={wf('squeeze', 'nerve') - 4} />
      <Label t="VESSELS" sub="PINCHED" x={640} y={1170} color={C.blood} at={wf('squeeze', 'vessels') - 4} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const BatteryScene: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Grid />
      <Cam d={d} from={1.35} to={1.0}>
        <Axon f={f} pump={1} pulses={1} />
      </Cam>
      <Battery level={0.95} x={430} y={330} s={lerp(f, [wf('battery', 'ATP') - 6, wf('battery', 'ATP') + 6], [0.6, 1.1])} />
      <Label t="SODIUM PUMPS" sub="POWERED BY ATP" x={70} y={1120} color={C.mint} at={wf('battery', 'sodium') - 6} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Starve: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const stall = wf('starve', 'stall'), numb = wf('starve', 'numb');
  const pump = lerp(f, [0, stall + 4], [1, 0]);
  return (
    <AbsoluteFill>
      <Grid tint={C.coral} o={lerp(f, [0, stall], [0.1, 0.04])} />
      <Cam d={d} from={1.0} to={1.08}>
        <Axon f={f} pump={pump} pulses={lerp(f, [stall - 4, numb - 4], [1, 0])} color={lerp(f, [0, stall], [1, 0]) > 0.5 ? C.cyan : '#5a6b88'} />
      </Cam>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {['O₂', 'SUGAR'].map((t, i) => {
          const fade = lerp(f, [0, wf('starve', 'sugar') + 6], [1, 0]);
          return [...Array(5)].map((_, k) => {
            const x = ((f * 5 + k * 220 + i * 100) % 1180) - 50;
            return <text key={t + k} x={x} y={1260 + i * 90} fontFamily="Sora" fontWeight={800} fontSize={44} fill={i ? C.nerve : '#9fd8ff'} opacity={fade}>{t}</text>;
          });
        })}
      </svg>
      <Battery level={lerp(f, [0, stall], [0.6, 0.02])} x={430} y={330} />
      {/* beat 1: pumps lock */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: 'Sora', fontWeight: 800, fontSize: 96, color: C.coral, letterSpacing: 6,
        opacity: lerp(f, [stall - 2, stall + 4], [0, 1]) * lerp(f, [wf('starve', 'stop') - 4, wf('starve', 'stop') + 4], [1, 0]), scale: String(lerp(f, [stall - 2, stall + 6], [1.4, 1])), textShadow: `0 0 30px ${C.coral}`}}>PUMPS STALLED</div>
      {/* beat 2: flat signal line */}
      <svg width={W} height={H} style={{position: 'absolute', opacity: lerp(f, [wf('starve', 'stop') - 4, wf('starve', 'stop') + 4], [0, 1])}}>
        <path d={`M80 640 ${new Array(24).fill(0).map((_, i) => `L${80 + i * 40} ${640 - (f < wf('starve', 'stop') + 8 ? Math.sin(i + f / 2) * 40 * lerp(f, [wf('starve', 'stop'), wf('starve', 'stop') + 8], [1, 0]) : 0)}`).join(' ')}`} stroke={C.coral} strokeWidth={8} fill="none" />
      </svg>
      {/* beat 3: the foot inset greys out = numb */}
      <div style={{position: 'absolute', left: 620, top: 860, width: 400, height: 500, overflow: 'hidden', borderRadius: 24, border: `4px solid ${C.coral}`, opacity: lerp(f, [numb - 12, numb - 4], [0, 1]), scale: String(lerp(f, [numb - 12, numb - 4], [0.8, 1]))}}>
        <div style={{position: 'absolute', left: -380, top: -980, width: W, height: H, scale: '0.75'}}><Leg f={f} grey={1} nerveOn={0} /></div>
      </div>
      <Label t="SIGNAL OFF" sub="NERVE" x={70} y={1000} color={C.coral} at={numb - 14} />
      <Vignette strength={0.85} />
    </AbsoluteFill>
  );
};

const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const back = wf('payoff', 'rushes');
  const flood = lerp(f, [back - 8, back + 14], [0, 1]);
  const pump = lerp(f, [back + 4, back + 30], [0, 1]);
  return (
    <AbsoluteFill>
      <Grid />
      <Cam d={d} from={1.06} to={1.0} rot={[1.5, 0]}>
        <Axon f={f} pump={pump * (0.6 + 0.4 * Math.abs(Math.sin(f / 4)))} pulses={pump} jitter={60} />
      </Cam>
      <AbsoluteFill style={{clipPath: `inset(0 ${100 - flood * 100}% 0 0)`}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(60).fill(0).map((_, i) => <ellipse key={i} cx={random(`b${i}`) * W + (f * 9) % 120} cy={560 + random(`by${i}`) * 140} rx={26} ry={14} fill={C.blood} opacity={0.85} />)}
          <rect x={0} y={540} width={W} height={180} fill={C.blood} opacity={0.18} />
        </svg>
      </AbsoluteFill>
      <Battery level={lerp(f, [back, back + 40], [0.05, 0.85])} x={430} y={250} s={0.8} />
      <Label t="BLOOD IS BACK" sub="RELEASE" x={70} y={1130} color={C.blood} at={back - 4} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Fire: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const own = wf('fire', 'own');
  return (
    <AbsoluteFill>
      <Grid />
      <Cam d={d} from={1.0} to={1.06}>
        <Axon f={f} pump={1} pulses={lerp(f, [own - 10, own], [0.4, 1])} y={720} thick={150} jitter={220} />
        <Axon f={f} pump={1} pulses={0.25} y={1180} thick={70} color={C.mint} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {new Array(26).fill(0).map((_, i) => {
            const on = random(`s${i}-${Math.floor(f / 3)}`) < lerp(f, [own - 10, own + 6], [0.15, 0.55]);
            const x = random(`sx${i}-${Math.floor(f / 3)}`) * W, y = 640 + random(`sy${i}-${Math.floor(f / 3)}`) * 160;
            return on ? <path key={i} d={`M${x} ${y} l18 -30 l-8 26 l24 -6 l-30 34 l8 -24 z`} fill="#fff" style={{filter: `drop-shadow(0 0 12px ${C.cyan})`}} /> : null;
          })}
        </svg>
      </Cam>
      <Label t="TOUCH NERVE" sub="MORE EXCITABLE" x={70} y={470} color={C.cyan} at={wf('fire', 'touch') - 4} />
      <Label t="MUSCLE NERVE" sub="CALMER" x={70} y={1260} color={C.mint} at={wf('fire', 'muscles') - 8} />
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

const Brain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const st = wf('brain', 'static');
  return (
    <AbsoluteFill>
      <Grid tint={C.violet} />
      <Cam d={d} from={1.0} to={1.12} y={[60, -40]}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <path d="M540 1800 L540 900" stroke={C.nerve} strokeWidth={14} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={540} cy={1800 - ((f * 22 + i * 230) % 900)} r={20} fill={C.cyan} style={{filter: `drop-shadow(0 0 16px ${C.cyan})`}} />)}
          <path d="M540 560 C380 560 300 660 320 760 C300 860 420 930 540 900 C660 930 780 860 760 760 C780 660 700 560 540 560 Z" fill="#1c1f4a" stroke={C.violet} strokeWidth={8} />
          {new Array(90).fill(0).map((_, i) => {
            const on = random(`n${i}-${Math.floor(f / 2)}`) < lerp(f, [st - 8, st + 4], [0.1, 0.7]);
            return on ? <rect key={i} x={360 + random(`nx${i}-${Math.floor(f / 2)}`) * 360} y={600 + random(`ny${i}-${Math.floor(f / 2)}`) * 280} width={10} height={10} fill={i % 3 ? '#fff' : C.cyan} /> : null;
          })}
        </svg>
      </Cam>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: 'Sora', fontWeight: 800, fontSize: 92, color: '#fff', letterSpacing: 4, translate: `${(random(`t${Math.floor(f / 2)}`) - 0.5) * 14 * lerp(f, [st - 6, st], [0, 1])}px 0px`, textShadow: `4px 0 ${C.coral}, -4px 0 ${C.cyan}`, opacity: lerp(f, [st - 8, st], [0, 1])}}>PINS &amp; NEEDLES</div>
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rb = wf('loop', 'rebooting');
  // reboot in discrete steps so the ending keeps a visual beat every ~1.5 s (qc_gate cadence)
  const steps = [0, Math.round(d * 0.3), Math.round(d * 0.55), rb];
  const prog = 0.1 + 0.3 * steps.filter((t) => f >= t).length - 0.3;
  return (
    <AbsoluteFill>
      <Grid />
      <Cam d={d} from={1.28} to={1.12} origin="60% 62%">
        <Leg f={f} buckle={0} nerveOn={prog} spark={lerp(f, [0, rb], [0.6, 0])} seed="o" />
      </Cam>
      <div style={{position: 'absolute', left: 120, right: 120, top: 330, fontFamily: 'Sora', color: C.mint}}>
        <div style={{fontSize: 36, letterSpacing: 8, fontWeight: 700}}>NERVES REBOOTING</div>
        <div style={{marginTop: 18, height: 30, borderRadius: 15, border: `4px solid ${C.mint}`}}>
          <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 11, background: C.mint, boxShadow: `0 0 24px ${C.mint}`}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1660, width: '100%', textAlign: 'center', fontFamily: 'Sora', fontSize: 36, color: '#d8f6ff', opacity: lerp(f, [6, 18], [0, 0.95])}}>Tingling that won't go away? Talk to a doctor.</div>
      <Particles n={30} color={C.cyan} seed="lp" speed={0.4} opacity={0.4} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

export const DryWonderVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={timing} map={{hook: Hook, gap: Gap, squeeze: Squeeze, battery: BatteryScene, starve: Starve, payoff: Payoff, fire: Fire, brain: Brain, loop: Loop}} />
    <Captions words={timing.words} top={1420} active="#ffffff" inactive="#9fb3d1" maxWords={3} emph={['nerves', 'power', 'ATP', 'numb', 'pumps', 'blood', 'excitable', 'static', 'rebooting', 'needles']} emphColor={C.cyan}
      style={{fontFamily: 'Sora', fontWeight: 800, fontSize: 74, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.9)', textTransform: 'uppercase'}} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);
export const dryWonderFrames = Math.ceil(timing.duration * FPS) + 6;
