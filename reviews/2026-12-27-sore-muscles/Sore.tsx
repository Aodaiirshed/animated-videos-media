import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Captions, clamp, FontFaces, Grain, inOut, lerp, localF, Scenes, Timing, Vignette, W, H, wordTime, FPS} from './lib';
import {Figure, Pose} from './v5/Cast';
import {Hit, Flash, KeyLight, whip} from './v5/fx';
import {HookTitle} from './v5/Hook';
import T from '../public/audio/WonderSore_scenes.json';

/* WonderSynapse 27 Dec 2026 — "Why your muscles hurt the day after a workout" (delayed onset muscle soreness).
   One primary mechanism (hedged "scientists think"): exercise where muscles work while lengthening (downhill, lowering a weight)
   leaves tiny damage inside the fibres → repair response + swelling → pain nerves become extra sensitive, so stretching hurts.
   Lactic acid clears within about an hour, so it can't explain pain the next day. Peaks 1–3 days; repeated bout → less sore next time.
   HOOKTEST symptom (odd date): frame 0 = a person stepping down a stair, wincing, x-ray lens on the front of the thigh flaring coral.
   Key colour: saffron morning light on a stairwell (new vs 19–26 Dec). One recurring object changing state: the thigh muscle fibre
   (acid washing out → stretched → tiny damage → repair cells + swelling → nerve firing → repaired). All story scenes new;
   Focus/Tag/Stamp/Doctor follow the BrainFreeze/Scare kit pattern. */
const timing = T as unknown as Timing;
const C = {bg: '#06121f', cyan: '#38e1ff', coral: '#ff6b6b', mint: '#5cf2b5', saffron: '#ffb000', saffronL: '#ffd36b', acid: '#d7f75b',
  skin: '#d99a6c', hoodie: '#17707e', jog: '#2b3550', muscle: '#d9566a', muscleD: '#8e2b40', blood: '#e2405a', nerve: '#7cf0ff'};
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
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: size, letterSpacing: 4, color, scale: String(1.45 - 0.45 * interpolate(f, [at, at + 5], [0, 1], clamp)), opacity: q, rotate: '-4deg', textShadow: `0 0 30px ${color}, 0 8px 0 #000, 0 0 6px #000`, whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Doctor: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 46, right: 46, top: 70, textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 44, lineHeight: 1.22, color: '#e8fbff', padding: '14px 16px', borderRadius: 18, background: 'rgba(10,21,48,0.94)', border: `4px solid ${C.coral}`, opacity: o}}>
    Extreme pain or dark urine<br />after a workout? <span style={{color: C.coral}}>Talk to a doctor.</span>
  </div>
);
const Footer: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', top: 1840, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 700, fontSize: 36, color: '#ffffff', letterSpacing: 6, opacity: o, textShadow: '0 2px 6px #000'}}>WONDERSYNAPSE</div>
);
const LabBg: React.FC<{tint?: string}> = ({tint = '#2a6f8a'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${tint} 0%, #143c5e 50%, #0a1c38 94%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.1}}>
        {new Array(28).fill(0).map((_, i) => <line key={i} x1={0} y1={i * 72 + ((f * 0.5) % 72)} x2={W} y2={i * 72 + ((f * 0.5) % 72)} stroke={C.cyan} strokeWidth={1} />)}
        {new Array(16).fill(0).map((_, i) => <line key={'v' + i} x1={i * 72} y1={0} x2={i * 72} y2={H} stroke={C.cyan} strokeWidth={1} />)}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- STAIRWELL: saffron morning wall, window (sky can go night → dawn), stairs descending to the right ---------- */
const STEP = {w: 150, h: 92, x0: 355, y0: 1640};
const stepTop = (i: number) => ({x: STEP.x0 + i * STEP.w, y: STEP.y0 + i * STEP.h});
const Stairwell: React.FC<{f: number; night?: number}> = ({f, night = 0}) => {
  const day = 1 - night;
  const sun = interpolate(night, [0, 1], [0, 260]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${night > 0.5 ? '#2c3b66' : '#ffe3a1'} 0%, ${night > 0.5 ? '#1d2748' : '#f6b23f'} 55%, ${night > 0.5 ? '#141c36' : '#c9771f'} 100%)`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night > 0.5 ? '#0d1838' : '#7fd3ff'} />
            <stop offset="1" stopColor={night > 0.5 ? '#2b3c78' : '#ffe8b0'} />
          </linearGradient>
          <filter id="sb"><feGaussianBlur stdDeviation="14" /></filter>
          <clipPath id="win"><rect x={640} y={170} width={330} height={470} rx={20} /></clipPath>
        </defs>
        {/* window */}
        <rect x={624} y={154} width={362} height={502} rx={28} fill="#f6e7c8" opacity={0.9} />
        <rect x={640} y={170} width={330} height={470} rx={20} fill="url(#sky)" />
        <g clipPath="url(#win)">
          <circle cx={830} cy={300 + sun} r={64} fill={night > 0.5 ? '#f2f0ff' : '#fff6cf'} />
          <circle cx={830} cy={300 + sun} r={120} fill={night > 0.5 ? '#c8ccff' : '#ffe28a'} opacity={0.35} filter="url(#sb)" />
          {night > 0.5 ? new Array(12).fill(0).map((_, i) => <circle key={i} cx={660 + random(`st${i}`) * 300} cy={190 + random(`sy${i}`) * 250} r={3 + random(`sr${i}`) * 3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 5 + i)} />) : null}
          <path d="M640 560 Q720 520 800 545 Q880 520 970 550 L970 640 L640 640 Z" fill={night > 0.5 ? '#0f1a35' : '#5f9e7a'} />
        </g>
        <rect x={798} y={170} width={14} height={470} fill="#f6e7c8" />
        <rect x={640} y={398} width={330} height={14} fill="#f6e7c8" />
        {/* warm light shaft from the window */}
        <path d="M640 640 L970 640 L760 1400 L220 1400 Z" fill={C.saffronL} opacity={0.22 * day} />
        {/* handrail */}
        <path d={`M-40 ${STEP.y0 - 330 - ((STEP.x0 + 40) / STEP.w) * STEP.h} L${W + 40} ${STEP.y0 - 330 + ((W + 40 - STEP.x0) / STEP.w) * STEP.h}`} stroke="#6b3a1c" strokeWidth={18} strokeLinecap="round" />
        {/* stairs */}
        {new Array(11).fill(0).map((_, i) => {
          const p = stepTop(i - 7);
          return (
            <g key={i}>
              <rect x={p.x} y={p.y} width={W} height={H} fill={i % 2 ? '#a65a24' : '#b8682b'} />
              <rect x={p.x} y={p.y} width={W} height={12} fill="#e39b52" />
              <rect x={p.x} y={p.y} width={10} height={STEP.h} fill="#6b3a1c" opacity={0.45} />
            </g>
          );
        })}
        {night > 0 ? <rect x={0} y={0} width={W} height={H} fill="#0b1430" opacity={0.55 * night} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- PERSON stepping down: Figure + x-ray lens on the front (near) thigh ---------- */
const stepPose = (k: number): Pose => ({
  // k 0 = both feet on the upper step, 1 = near leg bent and braking, far leg reaching down to the next step
  lean: 6 + 6 * k, hips: [10 + 30 * k, 6 + 22 * k], knees: [8 + 62 * k, 6 + 4 * k], sh: [20 + 10 * k, -38 - 16 * k], el: [30, 40], head: 10,
});
const thighMid = (x: number, y: number, s: number, p: Pose) => {
  const a = ((p.hips[0]) * Math.PI) / 180;
  const hx = 9, hy = -220;
  return {x: x + s * (hx + Math.sin(a) * 56), y: y + s * (hy + Math.cos(a) * 56)};
};
const MiniFibres: React.FC<{cx: number; cy: number; r: number; f: number; pain: number; calm?: number}> = ({cx, cy, r, f, pain, calm = 0}) => (
  <g>
    {[-2, -1, 0, 1, 2].map((k) => (
      <g key={k}>
        <rect x={cx - r * 1.1} y={cy + k * r * 0.36 - r * 0.15} width={r * 2.2} height={r * 0.3} rx={r * 0.15} fill={calm > 0.5 ? '#c4566a' : C.muscle} stroke="#ffc0ca" strokeWidth={3} transform={`rotate(-62 ${cx} ${cy})`} />
      </g>
    ))}
    {pain > 0 ? new Array(9).fill(0).map((_, i) => {
      const rr = (q: string) => random(`ms${i}${q}`);
      const ph = ((f + rr('p') * 30) % 30) / 30;
      return <circle key={i} cx={cx + (rr('x') - 0.5) * r * 1.3} cy={cy + (rr('y') - 0.5) * r * 1.3} r={6 + 12 * (1 - ph)} fill={C.coral} opacity={pain * (1 - ph)} style={{filter: 'drop-shadow(0 0 8px #ff6b6b)'}} />;
    }) : null}
  </g>
);
const Person: React.FC<{f: number; x: number; y: number; s: number; k: number; expr: any; to?: any; t?: number; pain: number; lens?: number; ambient?: number; calm?: number; gaze?: [number, number]}> = ({f, x, y, s, k, expr, to, t = 0, pain, lens = 1, ambient = 1, calm = 0, gaze = [0.2, 0.55]}) => {
  const p = stepPose(k);
  const m = thighMid(x, y, s, p);
  const lr = 132;
  return (
    <>
      <Figure x={x} y={y} s={s} pose={p} outfit={{kind: 'hoodie', top: C.hoodie, bottom: C.jog, shoes: '#f2f2f2'}}
        look={{skin: C.skin, hair: 'curly', hairColor: '#2a1a12', rim: C.cyan}} face={{expression: expr, to, t, gaze, yaw: 0.3}} ambient={ambient} glow="rgba(255,200,110,0.35)" />
      {lens > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', opacity: lens}}>
          <defs>
            <clipPath id="lensT"><circle cx={m.x} cy={m.y} r={lr} /></clipPath>
            <radialGradient id="lensTb"><stop offset="0" stopColor="#1a3f6e" /><stop offset="1" stopColor="#07172e" /></radialGradient>
          </defs>
          <circle cx={m.x} cy={m.y} r={lr + 18} fill={calm > 0.5 ? C.mint : C.coral} opacity={0.2 + 0.45 * pain} style={{filter: 'blur(6px)'}} />
          <circle cx={m.x} cy={m.y} r={lr} fill="url(#lensTb)" />
          <g clipPath="url(#lensT)"><MiniFibres cx={m.x} cy={m.y} r={lr} f={f} pain={pain} calm={calm} /></g>
          <circle cx={m.x} cy={m.y} r={lr} fill="none" stroke={calm > 0.5 ? C.mint : C.cyan} strokeWidth={8} />
          <circle cx={m.x} cy={m.y} r={lr + 22 + 40 * ((f % 20) / 20)} fill="none" stroke={C.coral} strokeWidth={7} opacity={pain * (1 - (f % 20) / 20)} />
        </svg>
      ) : null}
    </>
  );
};

/* ---------- TISSUE: the thigh muscle fibres, one recurring object changing state ---------- */
type TissueP = {f: number; stretch?: number; brake?: number; acid?: number; wash?: number; dmg?: number; repair?: number; swell?: number; nerve?: number; sens?: number; fire?: number; healed?: number};
const FIB = [700, 800, 900, 1000, 1100]; // fibre centre lines
const VES = 590;
const Tissue: React.FC<TissueP> = ({f, stretch = 0, brake = 0, acid = 0, wash = 0, dmg = 0, repair = 0, swell = 0, nerve = 0, sens = 0, fire = 0, healed = 0}) => {
  const L = 1 + 0.16 * stretch; // fibres lengthen
  const th = 78 * (1 - 0.1 * stretch) * (1 + 0.22 * swell);
  const x0 = 540 - 470 * L, x1 = 540 + 470 * L;
  const stripes = 26;
  const breaks = [{fi: 2, x: 470}, {fi: 1, x: 640}, {fi: 3, x: 360}, {fi: 2, x: 760}, {fi: 0, x: 300}, {fi: 4, x: 600}];
  const nb = Math.round(dmg * breaks.length);
  return (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="fibG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a98" /><stop offset="0.5" stopColor={C.muscle} /><stop offset="1" stopColor={C.muscleD} /></linearGradient>
        <filter id="tb8"><feGaussianBlur stdDeviation="8" /></filter>
        <filter id="tb20"><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      {/* capillary along the top, blood flowing right */}
      <path d={`M-40 ${VES} C300 ${VES - 30} 700 ${VES + 30} 1120 ${VES}`} stroke="#7a1830" strokeWidth={62} fill="none" />
      <path d={`M-40 ${VES} C300 ${VES - 30} 700 ${VES + 30} 1120 ${VES}`} stroke={C.blood} strokeWidth={50} fill="none" />
      {new Array(16).fill(0).map((_, i) => {
        const x = ((i * 80 + f * 7) % 1240) - 80;
        return <ellipse key={i} cx={x} cy={VES + Math.sin((x / 1080) * Math.PI * 2) * 12} rx={20} ry={12} fill="#ff9aa6" opacity={0.85} />;
      })}
      {/* swelling haze */}
      {swell > 0 ? <ellipse cx={540} cy={900} rx={560} ry={330} fill="#9ad9ff" opacity={0.18 * swell} filter="url(#tb20)" /> : null}
      {/* fibres */}
      {FIB.map((cy, i) => (
        <g key={i}>
          <rect x={x0} y={cy - th / 2} width={x1 - x0} height={th} rx={th / 2} fill="url(#fibG)" stroke={healed > 0 ? C.mint : '#ffc0ca'} strokeWidth={4 + 3 * healed} />
          {new Array(stripes).fill(0).map((_, k) => {
            const sx = x0 + 40 + (k / (stripes - 1)) * (x1 - x0 - 80);
            return <line key={k} x1={sx} y1={cy - th / 2 + 10} x2={sx} y2={cy + th / 2 - 10} stroke="#6e1f33" strokeWidth={5} opacity={0.55} />;
          })}
        </g>
      ))}
      {/* stretch arrows (white, outward) + brake arrows (coral, inward) */}
      {stretch > 0 ? [-1, 1].map((sd) => (
        <g key={sd} opacity={Math.min(1, stretch * 2)}>
          <path d={`M${540 + sd * 360 * L} 520 L${540 + sd * 500 * L} 520`} stroke="#ffffff" strokeWidth={14} strokeLinecap="round" />
          <path d={`M${540 + sd * 500 * L} 520 l${-sd * 34} -26 M${540 + sd * 500 * L} 520 l${-sd * 34} 26`} stroke="#ffffff" strokeWidth={14} strokeLinecap="round" />
        </g>
      )) : null}
      {brake > 0 ? [-1, 1].map((sd) => (
        <g key={'b' + sd} opacity={brake}>
          <path d={`M${540 + sd * 470 * L} 1260 L${540 + sd * 300 * L} 1260`} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${540 + sd * 300 * L} 1260 l${sd * 34} -26 M${540 + sd * 300 * L} 1260 l${sd * 34} 26`} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
        </g>
      )) : null}
      {/* lactic acid particles: drift in the fibres, then get washed into the capillary and carried off */}
      {acid > 0 ? new Array(30).fill(0).map((_, i) => {
        const r = (q: string) => random(`la${i}${q}`);
        const bx = x0 + 60 + r('x') * (x1 - x0 - 120), by = FIB[i % 5] + (r('y') - 0.5) * 50;
        const w = Math.max(0, Math.min(1, wash * 1.6 - r('d') * 0.6));
        const px = bx + w * w * 900 + Math.sin(f / 8 + i) * 6;
        const py = by + (VES - by) * Math.min(1, w * 2.2);
        return <circle key={i} cx={px} cy={py} r={13} fill={C.acid} opacity={acid * (1 - Math.max(0, w - 0.7) / 0.3)} style={{filter: 'drop-shadow(0 0 8px #d7f75b)'}} />;
      }) : null}
      {/* tiny damage: torn, jagged striations glowing coral */}
      {breaks.slice(0, nb).map((b, i) => {
        const cy = FIB[b.fi], bx = 540 + (b.x - 540) * L;
        const g = 0.6 + 0.4 * Math.sin(f / 3 + i);
        const zig = `M${bx - 6} ${cy - th / 2 + 4} L${bx + 12} ${cy - th / 4} L${bx - 10} ${cy} L${bx + 12} ${cy + th / 4} L${bx - 4} ${cy + th / 2 - 4}`;
        return (
          <g key={i}>
            <circle cx={bx} cy={cy} r={46} fill={C.coral} opacity={0.35 * g * (1 - healed)} filter="url(#tb8)" />
            <path d={zig} stroke={healed > 0.5 ? C.mint : '#fff1c2'} strokeWidth={9} fill="none" strokeLinejoin="round" />
            <path d={zig} stroke={healed > 0.5 ? C.mint : C.coral} strokeWidth={4} fill="none" strokeLinejoin="round" />
          </g>
        );
      })}
      {/* repair cells crawl from the capillary to each damaged spot */}
      {repair > 0 ? breaks.slice(0, Math.max(1, nb)).map((b, i) => {
        const cy = FIB[b.fi], bx = 540 + (b.x - 540) * L;
        return [0, 1].map((k) => {
          const t = Math.max(0, Math.min(1, repair * 1.4 - i * 0.08 - k * 0.12));
          const sx = bx + (k ? 40 : -50), sy = VES;
          const px = sx + (bx + (k ? 30 : -30) - sx) * t, py = sy + (cy - 20 - sy) * t;
          const wob = Math.sin(f / 4 + i + k) * 4;
          return (
            <g key={i + '-' + k} opacity={Math.min(1, repair * 3)}>
              <path d={`M${px - 26} ${py + wob} C${px - 24} ${py - 26} ${px + 22} ${py - 24} ${px + 28} ${py - wob} C${px + 30} ${py + 22} ${px - 20} ${py + 28} ${px - 26} ${py + wob} Z`} fill={C.mint} opacity={0.88} stroke="#e6fff5" strokeWidth={3} />
              <circle cx={px + 2} cy={py} r={9} fill="#1f7a5a" />
            </g>
          );
        });
      }) : null}
      {/* pain nerve: from below, branching endings among the fibres */}
      {nerve > 0 ? (() => {
        const glow = sens;
        const col = fire > 0.05 ? C.coral : glow > 0.3 ? C.nerve : '#6aa7c4';
        const trunk = 'M860 1560 C840 1420 800 1320 760 1220';
        const br = ['M760 1220 C720 1180 690 1150 640 1110', 'M760 1220 C770 1170 790 1130 800 1100', 'M760 1220 C700 1230 600 1200 520 1110', 'M640 1110 C600 1060 560 1030 500 1000'];
        return (
          <g opacity={nerve}>
            {[trunk, ...br].map((d, i) => (
              <g key={i}>
                <path d={d} stroke={col} strokeWidth={i ? 12 : 22} fill="none" strokeLinecap="round" opacity={0.35 + 0.65 * Math.max(glow, fire)} style={{filter: `drop-shadow(0 0 ${6 + 16 * Math.max(glow, fire)}px ${col})`}} />
                <path d={d} stroke="#ffffff" strokeWidth={i ? 4 : 7} fill="none" strokeLinecap="round" opacity={0.5} />
              </g>
            ))}
            {[[640, 1110], [800, 1100], [520, 1110], [500, 1000]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14 + 8 * glow} fill={col} opacity={0.6 + 0.4 * Math.max(glow, fire)} />)}
            {/* firing: bright pulses run down the trunk toward the brain (off-screen below) */}
            {fire > 0 ? [0, 1, 2].map((k) => {
              const t = ((f * 0.06 + k / 3) % 1);
              const px = 760 + (860 - 760) * t, py = 1220 + (1560 - 1220) * t;
              return <circle key={k} cx={px} cy={py} r={20} fill="#ffffff" opacity={fire} style={{filter: 'drop-shadow(0 0 16px #ff6b6b)'}} />;
            }) : null}
          </g>
        );
      })() : null}
    </svg>
  );
};

/* ===== 1. HOOK — a step down, a wince, the thigh lens flares ===== */
const HOOK = {x: 430, y: STEP.y0, s: 2.4};
const Hook: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const la = wf('hook', 'lactic');
  const k = lerp(f, [0, 10], [0.55, 1]);
  const k2 = f > 30 ? lerp(f, [30, 36, 48], [1, 0.55, 1]) : k;
  return (
    <AbsoluteFill>
      <Stairwell f={f} />
      <KeyLight cx={560} cy={760} strength={0.3} color="255,236,190" />
      <Focus {...camAt(f, [[0, {fx: 540, fy: 960, s: 1.0}], [d, {fx: 560, fy: 1030, s: 1.08}]])} cy={960}>
        <Hit f={f} at={0} amp={12} zoom={0.04}>
          <Hit f={f} at={36} amp={8} zoom={0.02}>
            <Person f={f} {...HOOK} x={HOOK.x + lerp(f, [0, 12], [-70, 0]) + lerp(f, [34, 48], [0, 70])} y={HOOK.y + lerp(f, [0, 12], [-43, 0]) + lerp(f, [34, 48], [0, 43])} k={k2} expr="calm" to="pain" t={lerp(f, [0, 5], [0.85, 1])} pain={lerp(f, [0, 4], [0.7, 1])} gaze={[lerp(f, [20, 34], [0.3, 0.1]), lerp(f, [20, 34], [0.3, 0.75])]} />
          </Hit>
        </Hit>
      </Focus>
      <div style={{position: 'absolute', inset: 0, opacity: lerp(f, [la - 6, la - 2], [1, 0])}}>
        <HookTitle words={['EVERY', 'STAIR', 'HURTS']} f={f} at={0} y={240} size={124} accentWords={[2]} accent={C.coral} />
      </div>
      <Stamp f={f} at={la - 2} text="NOT LACTIC ACID" color={C.acid} y={240} size={86} />
    </AbsoluteFill>
  );
};

/* ===== 2. ACID — whip through the lens into the fibres: acid washes out into the blood, a 1-hour clock sweeps ===== */
const Acid: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const wa = wf('acid', 'washes');
  const hr = wf('acid', 'hour.');
  const wash = interpolate(f, [wa - 2, hr + 14], [0, 1], {...clamp, easing: inOut});
  const sweep = interpolate(f, [wa, hr + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <LabBg />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 850, s: 1.5}], [d, {fx: 560, fy: 860, s: 1.22}]])} cy={900}>
          <Tissue f={f} acid={1} wash={wash} />
        </Focus>
        {/* one-hour clock */}
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform="translate(540 1360)" opacity={lerp(f, [wa - 6, wa + 4], [0, 1])}>
            <circle r={96} fill="rgba(10,21,48,0.92)" stroke={C.acid} strokeWidth={8} />
            <path d={`M0 0 L0 -84 A84 84 0 ${sweep > 0.5 ? 1 : 0} 1 ${Math.sin(sweep * 2 * Math.PI) * 84} ${-Math.cos(sweep * 2 * Math.PI) * 84} Z`} fill={C.acid} opacity={0.4} />
            <line x1={0} y1={0} x2={Math.sin(sweep * 2 * Math.PI) * 74} y2={-Math.cos(sweep * 2 * Math.PI) * 74} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
            <circle r={10} fill="#fff" />
          </g>
        </svg>
      </div>
      <Tag y={300} color={C.acid} text="LACTIC ACID" o={lerp(f, [4, 10], [0, 1]) * lerp(f, [hr - 8, hr - 2], [1, 0])} size={70} />
      <Tag y={300} color={C.acid} text="GONE IN ~1 HOUR" o={lerp(f, [hr - 2, hr + 4], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 3. DELAY — back on the stairs: night falls, dawn comes, the next step hurts ===== */
const Delay: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nx = wf('delay', 'next');
  const night = interpolate(f, [0, 10, nx - 22, nx - 6], [0, 1, 1, 0], clamp);
  const hurt = lerp(f, [nx - 4, nx + 4], [0, 1]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, -1)}}>
        <Stairwell f={f} night={night} />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 1000, s: 1.12}], [d, {fx: 560, fy: 1060, s: 1.2}]])} cy={960}>
          <Hit f={f} at={nx} amp={10} zoom={0.03}>
            <Person f={f} {...HOOK} k={lerp(f, [nx - 8, nx + 2], [0, 1])} expr="calm" to="pain" t={hurt} pain={hurt} lens={lerp(f, [nx - 10, nx - 2], [0, 1])} ambient={1 - 0.45 * night} gaze={[0.2, lerp(f, [nx, nx + 8], [0.2, 0.75])]} />
          </Hit>
        </Focus>
      </div>
      <Tag color={night > 0.5 ? C.cyan : C.saffron} text={night > 0.5 ? 'NIGHT' : 'NEXT DAY'} o={lerp(f, [4, 10], [0, 1])} size={76} y={120} />
    </AbsoluteFill>
  );
};

/* ===== 4. QUESTION — push into the lens: what's hurting? ===== */
const Question: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const m = thighMid(HOOK.x, HOOK.y, HOOK.s, stepPose(1));
  return (
    <AbsoluteFill>
      <Stairwell f={f} />
      <Focus {...camAt(f, [[0, {fx: 560, fy: 1060, s: 1.2}], [d, {fx: m.x, fy: m.y, s: 2.6}]])} cy={980}>
        <Person f={f} {...HOOK} k={1} expr="pain" pain={1} gaze={[0.15, 0.8]} />
      </Focus>
      <Stamp f={f} at={2} text="WHAT'S HURTING?" color="#ffffff" y={250} size={74} />
    </AbsoluteFill>
  );
};

/* ===== 5. STRAIN — inside: the fibres pull tight while they're stretched (downhill run / lowering a weight insets) ===== */
const Strain: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const dh = wf('strain', 'downhill');
  const lw = wf('strain', 'lowering');
  const wk = wf('strain', 'work');
  const st = wf('strain', 'stretch.');
  const stretch = 0.5 + 0.5 * Math.sin(((f - wk) / 26) * Math.PI * 2 - Math.PI / 2);
  const amt = f < wk - 4 ? 0 : stretch;
  const inset = (x: number, o: number, child: React.ReactNode) => (
    <div style={{position: 'absolute', left: x, top: 1250, width: 300, height: 300, borderRadius: 150, background: 'rgba(10,21,48,0.92)', border: `6px solid ${C.cyan}`, opacity: o, overflow: 'hidden', scale: String(0.85 + 0.15 * o)}}>
      <svg width={300} height={300}>{child}</svg>
    </div>
  );
  // downhill runner: simple silhouette on a slope; lowering a dumbbell: forearm lowering
  const run = f / 4;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, ...whip(f, 0, 1)}}>
        <LabBg />
        <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.3}], [d, {fx: 540, fy: 880, s: 1.15}]])} cy={860}>
          <Tissue f={f} stretch={amt} brake={f < wk - 4 ? 0 : lerp(f, [wk - 4, wk + 6], [0, 1])} />
        </Focus>
      </div>
      {inset(90, lerp(f, [dh - 6, dh + 2], [0, 1]) * lerp(f, [st + 4, st + 12], [1, 0]), (
        <g>
          <path d="M0 140 L300 250 L300 300 L0 300 Z" fill="#2f6b5a" />
          <g transform={`translate(${130 + 10 * Math.sin(run)} ${150 + 0.36 * 10 * Math.sin(run)}) rotate(20)`}>
            <circle cx={0} cy={-70} r={18} fill={C.saffronL} />
            <line x1={0} y1={-50} x2={0} y2={0} stroke={C.saffronL} strokeWidth={14} strokeLinecap="round" />
            <line x1={0} y1={0} x2={22 * Math.sin(run)} y2={46} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
            <line x1={0} y1={0} x2={-22 * Math.sin(run)} y2={46} stroke={C.saffronL} strokeWidth={14} strokeLinecap="round" />
            <line x1={0} y1={-40} x2={26 * Math.sin(run + 1)} y2={-10} stroke={C.saffronL} strokeWidth={10} strokeLinecap="round" />
          </g>
        </g>
      ))}
      {inset(690, lerp(f, [lw - 6, lw + 2], [0, 1]) * lerp(f, [st + 4, st + 12], [1, 0]), (() => {
        const a = 20 + 70 * (0.5 + 0.5 * Math.cos(((f - lw) / 34) * Math.PI)); // elbow angle opening = lowering
        const ex = 110, ey = 150;
        const hx = ex + Math.cos((a * Math.PI) / 180 - Math.PI / 2 + 0.2) * 110, hy = ey - Math.sin((a * Math.PI) / 180 - Math.PI / 2 + 0.2) * 110;
        return (
          <g>
            <line x1={60} y1={40} x2={ex} y2={ey} stroke={C.saffronL} strokeWidth={22} strokeLinecap="round" />
            <line x1={ex} y1={ey} x2={hx} y2={hy} stroke={C.coral} strokeWidth={20} strokeLinecap="round" />
            <rect x={hx - 40} y={hy - 12} width={80} height={24} rx={6} fill="#cfd8e6" />
            <rect x={hx - 52} y={hy - 26} width={20} height={52} rx={5} fill="#8a97ab" />
            <rect x={hx + 32} y={hy - 26} width={20} height={52} rx={5} fill="#8a97ab" />
          </g>
        );
      })())}
      <Tag y={300} color="#ffffff" text="WORKING WHILE STRETCHING" o={lerp(f, [wk - 2, wk + 6], [0, 1])} size={56} />
    </AbsoluteFill>
  );
};

/* ===== 6. REVEAL — zoom into one fibre: tiny damage cracks open ===== */
const Reveal: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ti = wf('reveal', 'tiny');
  const dmg = interpolate(f, [ti - 4, ti + 24], [0, 1], clamp);
  const cam = camAt(f, [[0, {fx: 540, fy: 880, s: 1.15}], [ti - 6, {fx: 520, fy: 880, s: 1.5}], [ti + 10, {fx: 490, fy: 890, s: 2.1}], [d, {fx: 500, fy: 885, s: 1.9}]]);
  return (
    <AbsoluteFill>
      <LabBg />
      <Hit f={f} at={ti} amp={10} zoom={0.04}>
        <Focus {...cam} cy={880}>
          <Tissue f={f} stretch={0.6} dmg={dmg} />
        </Focus>
      </Hit>
      <Flash f={f} at={ti} color="#ff9a9a" peak={0.22} dur={6} />
      <Tag y={300} color="#e8fbff" text="SCIENTISTS THINK" o={lerp(f, [0, 8], [0, 1]) * lerp(f, [ti - 6, ti - 1], [1, 0])} size={60} />
      <Stamp f={f} at={ti} text="TINY DAMAGE" color={C.coral} y={1360} size={116} />
    </AbsoluteFill>
  );
};

/* ===== 7. REPAIR — repair cells leave the capillary, the area swells ===== */
const Repair: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const rp = wf('repair', 'repair');
  const sw = wf('repair', 'swells.');
  return (
    <AbsoluteFill>
      <LabBg tint="#2d6f7a" />
      <Focus {...camAt(f, [[0, {fx: 500, fy: 885, s: 1.9}], [rp + 6, {fx: 530, fy: 800, s: 1.45}], [d, {fx: 540, fy: 880, s: 1.2}]])} cy={880}>
        <Tissue f={f} stretch={0.2} dmg={1} repair={interpolate(f, [rp - 6, sw], [0, 1], clamp)} swell={interpolate(f, [sw - 8, sw + 10], [0, 1], {...clamp, easing: inOut})} />
      </Focus>
      <Tag y={300} color={C.mint} text="REPAIR CREW" o={lerp(f, [rp - 2, rp + 6], [0, 1]) * lerp(f, [sw - 8, sw - 2], [1, 0])} size={70} />
      <Tag y={300} color="#9ad9ff" text="SWELLING" o={lerp(f, [sw - 2, sw + 6], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 8. NERVES — a pain nerve among the swollen fibres turns extra sensitive; a stretch makes it fire ===== */
const Nerves: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nv = wf('nerves', 'nerves');
  const se = wf('nerves', 'sensitive,');
  const sr = wf('nerves', 'stretch');
  const hu = wf('nerves', 'hurts.');
  const stretch = f < sr - 6 ? 0.2 : 0.2 + 0.6 * lerp(f, [sr - 6, sr + 6], [0, 1]);
  const fire = lerp(f, [hu - 6, hu], [0, 1]);
  return (
    <AbsoluteFill>
      <LabBg tint="#2d6f7a" />
      <Hit f={f} at={hu - 2} amp={10} zoom={0.04}>
        <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.2}], [nv + 4, {fx: 660, fy: 1150, s: 1.5}], [d, {fx: 640, fy: 1120, s: 1.38}]])} cy={900}>
          <Tissue f={f} stretch={stretch} dmg={1} repair={1} swell={1} nerve={lerp(f, [0, nv + 4], [0, 1])} sens={lerp(f, [se - 6, se + 4], [0, 1])} fire={fire} />
        </Focus>
      </Hit>
      <Flash f={f} at={hu - 2} color="#ff8c8c" peak={0.25} dur={6} />
      <Tag y={300} color={C.nerve} text="EXTRA SENSITIVE" o={lerp(f, [se - 4, se + 4], [0, 1]) * lerp(f, [hu - 8, hu - 3], [1, 0])} size={68} />
      <Stamp f={f} at={hu - 2} text="OUCH" color={C.coral} y={260} size={150} />
    </AbsoluteFill>
  );
};

/* ===== 9. PEAK — three morning windows: day 1, day 2, day 3 ===== */
const Peak: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const one = wf('peak', 'one');
  const thr = wf('peak', 'three');
  const card = (i: number) => {
    const at = one + i * ((thr - one) / 2);
    const o = lerp(f, [at - 4, at + 4], [0, 1]);
    const x = 70 + i * 325;
    return (
      <div key={i} style={{position: 'absolute', left: x, top: 640, width: 290, height: 560, borderRadius: 28, background: 'rgba(10,21,48,0.9)', border: `6px solid ${C.coral}`, opacity: o, scale: String(0.88 + 0.12 * o), boxShadow: `0 0 ${20 + 20 * Math.sin(f / 4 + i)}px ${C.coral}`}}>
        <svg width={278} height={400} style={{position: 'absolute', top: 30}}>
          <circle cx={139} cy={90} r={46} fill={C.saffronL} />
          {new Array(8).fill(0).map((_, k) => <line key={k} x1={139 + Math.cos(k * 0.785) * 60} y1={90 + Math.sin(k * 0.785) * 60} x2={139 + Math.cos(k * 0.785) * 76} y2={90 + Math.sin(k * 0.785) * 76} stroke={C.saffronL} strokeWidth={8} strokeLinecap="round" />)}
          {/* thigh icon with pain glow */}
          <path d="M100 190 L180 190 L172 330 L112 330 Z" fill={C.muscle} stroke="#ffc0ca" strokeWidth={5} />
          <circle cx={140} cy={262} r={44 + 6 * Math.sin(f / 3 + i)} fill={C.coral} opacity={0.45} style={{filter: 'blur(8px)'}} />
        </svg>
        <div style={{position: 'absolute', top: 450, width: '100%', textAlign: 'center', fontFamily: sora, fontWeight: 900, fontSize: 58, color: '#fff'}}>DAY {i + 1}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <LabBg />
      {[0, 1, 2].map(card)}
      <Tag y={300} color={C.coral} text="PEAK SORENESS" o={lerp(f, [2, 10], [0, 1])} size={70} />
    </AbsoluteFill>
  );
};

/* ===== 10. PAYOFF — repaired fibres (mint), then the same stairs taken with ease; doctor card ===== */
const Payoff: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const nt = wf('payoff', 'Next');
  const le = wf('payoff', 'less.');
  const toStairs = nt - 4;
  return (
    <AbsoluteFill>
      {f < toStairs ? (
        <>
          <LabBg tint="#2d7a6a" />
          <Focus {...camAt(f, [[0, {fx: 540, fy: 880, s: 1.1}], [toStairs, {fx: 540, fy: 880, s: 1.25}]])} cy={980}>
            <Tissue f={f} dmg={1} healed={lerp(f, [4, 20], [0, 1])} />
          </Focus>
          <Tag y={1420} color={C.mint} text="REPAIRED" o={lerp(f, [8, 16], [0, 1])} size={70} />
        </>
      ) : (
        <div style={{position: 'absolute', inset: 0, ...whip(f, toStairs, -1)}}>
          <Stairwell f={f} />
          <KeyLight cx={560} cy={760} strength={0.3} color="255,236,190" />
          <Focus {...camAt(f, [[toStairs, {fx: 540, fy: 1000, s: 1.08}], [d, {fx: 540, fy: 1020, s: 1.04}]])} cy={960}>
            <Person f={f} {...HOOK} k={0.5 + 0.5 * Math.abs(Math.sin(((f - toStairs) / 24) * Math.PI))} expr="calm" to="joy" t={lerp(f, [toStairs, le], [0, 1])} pain={0} calm={1} gaze={[0.6, 0.1]} />
          </Focus>
          <Tag y={1460} color={C.mint} text="NEXT TIME: LESS SORE" o={lerp(f, [le - 8, le], [0, 1])} size={60} />
        </div>
      )}
      <Doctor o={lerp(f, [0, 10], [0, 1])} />
    </AbsoluteFill>
  );
};

/* ===== 11. LOOP — frame-0 framing again; "not acid" → "repair" ===== */
const Loop: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const ac = wf('loop', 'acid.');
  const rp = wf('loop', 'repair.');
  return (
    <AbsoluteFill>
      <Stairwell f={f} />
      <KeyLight cx={560} cy={760} strength={0.3} color="255,236,190" />
      <Hit f={f} at={0} amp={10} zoom={0.03}>
        <Person f={f} {...HOOK} k={lerp(f, [0, 10], [0.55, 1])} expr="calm" to="pain" t={lerp(f, [0, 6], [0.3, 0.9])} pain={lerp(f, [rp - 4, rp + 6], [1, 0.4])} calm={0} />
      </Hit>
      <Doctor o={1} />
      <Stamp f={f} at={ac - 6} text="NOT ACID." color={C.acid} y={225} size={110} until={rp - 3} />
      <Stamp f={f} at={rp - 3} text="REPAIR." color={C.mint} y={225} size={120} />
      <Footer o={lerp(f, [rp, rp + 10], [0, 0.9])} />
    </AbsoluteFill>
  );
};

const TAIL = 0.9;
export const SoreVideo: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <FontFaces />
    <Scenes timing={{...timing, duration: timing.duration + TAIL}} xfade={5} map={{hook: Hook, acid: Acid, delay: Delay, question: Question, strain: Strain, reveal: Reveal, repair: Repair, nerves: Nerves, peak: Peak, payoff: Payoff, loop: Loop}} />
    <Captions words={timing.words} top={1590} active="#ffffff" inactive="#e2e8f5" maxWords={3}
      emph={['stair', 'hurts.', 'lactic', 'acid.', 'hour.', 'next', 'day.', 'hurting?', 'downhill', 'stretch.', 'tiny', 'damage', 'repair', 'swells.', 'nerves', 'sensitive,', 'peaks', 'less.', 'repair.']} emphColor={C.cyan}
      style={{fontFamily: sora, fontWeight: 800, fontSize: 72, lineHeight: 1.1, textShadow: '0 4px 0 #000, 0 0 18px rgba(0,0,0,0.95), 0 0 4px #000', textTransform: 'uppercase', WebkitTextStroke: '3px #06121f'}} />
    <Grain opacity={0.035} />
    <Vignette strength={0.18} />
  </AbsoluteFill>
);
export const soreFrames = Math.ceil((timing.duration + TAIL) * FPS);
