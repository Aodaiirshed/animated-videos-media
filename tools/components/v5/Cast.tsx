import React from 'react';
import {interpolate} from 'remotion';
import {FaceG, FaceLook, FaceState, tone} from './Face';

/* Growth v5 (17 Dec 2026): a character rig with a real body and a face that shows feeling.
   Drop-in for the stick-figure Athlete: same Pose shape (degrees; 0 = limb straight down, + = toward the facing side),
   same origin (feet on the ground at x/y), same scale (s = 1 is about 470 px tall). */

export type Pose = {lean?: number; hips: [number, number]; knees: [number, number]; sh: [number, number]; el: [number, number]; head?: number; nearArmBack?: boolean};
// nearArmBack: draw the near arm behind the head (hands on/behind the head) so the face stays visible.

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const lin = (t: number, a: number, b: number) => a + (b - a) * Math.max(0, Math.min(1, t));

export const poses = {
  stand: (f = 0): Pose => ({lean: 2 + Math.sin(f / 18) * 1.5, hips: [4, -4], knees: [6, 6], sh: [10 + Math.sin(f / 20) * 3, -8], el: [22, 26]}),
  run: (p: number, amp = 1): Pose => ({
    lean: 10 * amp,
    hips: [32 * amp * Math.sin(p), 32 * amp * Math.sin(p + Math.PI)],
    knees: [15 + 70 * amp * Math.max(0, Math.sin(p - 1.4)), 15 + 70 * amp * Math.max(0, Math.sin(p + Math.PI - 1.4))],
    sh: [-38 * amp * Math.sin(p), -38 * amp * Math.sin(p + Math.PI)],
    el: [80, 80],
  }),
  walk: (f: number, amp = 0.45): Pose => poses.run(f / 4.5, amp),
  kick: (t: number): Pose => ({
    lean: interpolate(t, [0, 0.5, 1], [16, -12, -4], cl),
    hips: [interpolate(t, [0, 0.45, 1], [-45, 70, 40], cl), -8],
    knees: [interpolate(t, [0, 0.45, 1], [95, 10, 20], cl), 18],
    sh: [interpolate(t, [0, 1], [-30, 50], cl), interpolate(t, [0, 1], [40, -60], cl)],
    el: [30, 30],
  }),
  celebrate: (f: number): Pose => ({...poses.run(f / 2.5, 0.8), sh: [140 + Math.sin(f / 3) * 8, -150 - Math.sin(f / 3) * 8], el: [22, -15], head: -8}),
  armsUp: (f: number, k = 0): Pose => ({lean: -4, hips: [6, -6], knees: [8, 8], sh: [140 + Math.sin(f / 3 + k) * 12, -150 - Math.sin(f / 3 + k) * 12], el: [22, -18], head: -10}),
  bend: (t: number): Pose => ({lean: lin(t, 4, 35), hips: [lin(t, 4, 55), lin(t, -4, 45)], knees: [lin(t, 6, 100), lin(t, 6, 90)], sh: [lin(t, 10, 15), lin(t, -6, 5)], el: [10, 10], head: lin(t, 0, 14)}),
  slump: (t: number): Pose => ({lean: lin(t, 2, 18), hips: [4, -4], knees: [6, 8], sh: [lin(t, 10, 4), lin(t, -8, -2)], el: [lin(t, 22, 6), lin(t, 26, 8)], head: lin(t, 0, 24)}),
  holdHead: (t: number): Pose => ({lean: lin(t, 2, -2), hips: [4, -4], knees: [6, 6], sh: [lin(t, 10, 150), lin(t, -8, -158)], el: [lin(t, 22, 60), lin(t, 26, -74)], head: lin(t, 0, 6), nearArmBack: t > 0.5}),
  point: (t: number): Pose => ({lean: 2, hips: [4, -4], knees: [6, 6], sh: [lin(t, 10, 95), -8], el: [lin(t, 22, -4), 26]}),
  shrug: (t: number): Pose => ({lean: 0, hips: [4, -4], knees: [6, 6], sh: [lin(t, 10, 40), lin(t, -8, 40)], el: [lin(t, 22, 110), lin(t, 26, 110)], head: lin(t, 0, 8)}),
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const k = Math.max(0, Math.min(1, t));
  const m = (x: number, y: number) => x + (y - x) * k;
  const p2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {lean: m(a.lean ?? 0, b.lean ?? 0), hips: p2(a.hips, b.hips), knees: p2(a.knees, b.knees), sh: p2(a.sh, b.sh), el: p2(a.el, b.el), head: m(a.head ?? 0, b.head ?? 0), nearArmBack: k > 0.5 ? b.nearArmBack : a.nearArmBack};
};

export type Outfit = {
  kind?: 'kit' | 'tee' | 'shirt' | 'hoodie';
  top: string;
  trim?: string;
  bottom: string; // shorts for 'kit', trousers otherwise
  socks?: string;
  shoes?: string;
  number?: string; // optional chest number (check it against the story; never a real club crest)
};

export type FigureProps = {
  x: number;
  y: number;
  s?: number;
  dir?: 1 | -1;
  pose: Pose;
  outfit?: Outfit;
  look?: FaceLook; // skin, hair, hairColor, eyes, beard, rim (rim-light colour)
  face?: FaceState; // expression, to, t, gaze, yaw, talk, blink
  ambient?: number; // 0.35 (night, backlit) .. 1 (daylight)
  glow?: string; // drop-shadow glow colour, e.g. 'rgba(255,214,120,0.45)' for SecretFootFiles floodlight
  shadow?: boolean;
  label?: string;
  labelO?: number;
  labelFont?: string;
};

type P = {x: number; y: number};
const rad = (a: number) => (a * Math.PI) / 180;
const add = (o: P, a: number, l: number): P => ({x: o.x + Math.sin(rad(a)) * l, y: o.y + Math.cos(rad(a)) * l});
const along = (p: P, q: P, t: number): P => ({x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t});

/** Tapered capsule from p (width w1) to q (width w2). caps = [round start, round end]; a flat end reads as a hem. */
export const seg = (p: P, q: P, w1: number, w2: number, caps: [boolean, boolean] = [true, true]) => {
  const dx = q.x - p.x, dy = q.y - p.y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const a1 = {x: p.x + (nx * w1) / 2, y: p.y + (ny * w1) / 2};
  const b1 = {x: q.x + (nx * w2) / 2, y: q.y + (ny * w2) / 2};
  const b2 = {x: q.x - (nx * w2) / 2, y: q.y - (ny * w2) / 2};
  const a2 = {x: p.x - (nx * w1) / 2, y: p.y - (ny * w1) / 2};
  const endQ = caps[1] ? `A${w2 / 2} ${w2 / 2} 0 0 0 ${b2.x} ${b2.y}` : `L${b2.x} ${b2.y}`;
  const endP = caps[0] ? `A${w1 / 2} ${w1 / 2} 0 0 0 ${a1.x} ${a1.y}` : `L${a1.x} ${a1.y}`;
  return `M${a1.x} ${a1.y} L${b1.x} ${b1.y} ${endQ} L${a2.x} ${a2.y} ${endP} Z`;
};

/** Character with a face. Origin = feet on the ground; faces +x unless dir = -1. */
export const Figure: React.FC<FigureProps> = ({
  x, y, s = 1, dir = 1, pose, outfit = {kind: 'tee', top: '#3a6ea5', bottom: '#2a2f3a', shoes: '#eeeeee'},
  look = {}, face = {}, ambient = 1, glow, shadow = true, label, labelO = 1, labelFont = 'Bebas',
}) => {
  const th = 112, sn = 108, ua = 78, fa = 74, torso = 150;
  const skin = look.skin ?? '#c98f65';
  const kind = outfit.kind ?? 'tee';
  const kit = kind === 'kit';
  const longSleeve = kind === 'shirt' || kind === 'hoodie';
  const dark = (c: string, k = 0.72) => tone(c, k * ambient);
  const lit = (c: string) => tone(c, ambient);
  const lean = pose.lean ?? 0;
  const hip: P = {x: 0, y: -(th + sn)};
  const sh: P = add(hip, 180 - lean, torso); // spine upward, tilted by lean
  // torso frame: u = up the spine, n = toward the chest (facing side)
  const ux = Math.sin(rad(lean)), uy = -Math.cos(rad(lean));
  const nx = -uy, ny = ux;
  const off = (o: P, u: number, n: number): P => ({x: o.x + ux * u + nx * n, y: o.y + uy * u + ny * n});
  const shN: P = off(sh, -10, 12);
  const shF: P = off(sh, -8, -16);
  const hipN: P = off(hip, 0, 9);
  const hipF: P = off(hip, 0, -11);
  const leg = (o: P, a: number, k: number) => {
    const knee = add(o, a, th);
    const ankle = add(knee, a - k, sn);
    return {o, knee, ankle, a2: a - k};
  };
  const arm = (o: P, a: number, k: number) => {
    const elbow = add(o, a, ua);
    const wrist = add(elbow, a + k, fa);
    return {o, elbow, wrist, a2: a + k};
  };
  const legN = leg(hipN, pose.hips[0], pose.knees[0]);
  const legF = leg(hipF, pose.hips[1], pose.knees[1]);
  const armN = arm(shN, pose.sh[0], pose.el[0]);
  const armF = arm(shF, pose.sh[1], pose.el[1]);
  const headScale = 0.52;
  const neckTop = add(sh, 180 - lean, 18);
  const headTilt = lean * 0.7 + (pose.head ?? 0); // the chin pivots on the top of the neck
  const col = (c: string, far: boolean) => (far ? dark(c) : lit(c));

  const Leg = ({L, far}: {L: ReturnType<typeof leg>; far: boolean}) => {
    const sk = col(skin, far);
    const shortsEnd = along(L.o, L.knee, 0.56);
    const sockTop = along(L.knee, L.ankle, 0.3);
    const shoe = outfit.shoes ?? (kit ? '#111214' : '#f0f0f0');
    const legC = kit ? sk : col(outfit.bottom, far);
    return (
      <g>
        <path d={seg(L.o, L.knee, 46, 33)} fill={legC} />
        <path d={seg(L.knee, L.ankle, 33, 22)} fill={legC} />
        {kit ? <path d={seg(L.o, shortsEnd, 56, 52, [true, false])} fill={col(outfit.bottom, far)} /> : null}
        {kit ? <path d={seg(sockTop, L.ankle, 32, 23, [false, true])} fill={col(outfit.socks ?? '#f2f2f2', far)} /> : null}
        {kit && outfit.trim ? <path d={seg(sockTop, along(sockTop, L.ankle, 0.13), 32.5, 31, [false, false])} fill={col(outfit.trim, far)} /> : null}
        <g transform={`translate(${L.ankle.x} ${L.ankle.y}) rotate(${-L.a2 * 0.35})`}>
          <path d="M-15 -11 Q-19 8 -7 11 L31 11 Q42 11 40 2 Q31 -11 12 -13 Z" fill={far ? dark(shoe, 0.8) : lit(shoe)} />
          <path d="M-13 9 L38 9" stroke="#000" strokeOpacity={0.35} strokeWidth={4} />
        </g>
      </g>
    );
  };
  const Arm = ({A, far}: {A: ReturnType<typeof arm>; far: boolean}) => {
    const sk = col(skin, far);
    const top = col(outfit.top, far);
    const sleeveEnd = along(A.o, A.elbow, longSleeve ? 1 : 0.6);
    const hand = add(A.wrist, A.a2, 6);
    return (
      <g>
        <path d={seg(A.o, A.elbow, 31, 25)} fill={sk} />
        <path d={seg(A.elbow, A.wrist, 25, 19)} fill={longSleeve ? top : sk} />
        <path d={seg(A.o, sleeveEnd, 42, 35, [true, false])} fill={top} />
        {longSleeve ? <path d={seg(A.elbow, along(A.elbow, A.wrist, 0.92), 27, 22, [true, false])} fill={top} /> : null}
        {outfit.trim && kit ? <path d={seg(along(A.o, sleeveEnd, 0.84), sleeveEnd, 36, 35, [false, false])} fill={col(outfit.trim, far)} /> : null}
        <ellipse cx={hand.x} cy={hand.y} rx={13} ry={15} transform={`rotate(${-A.a2} ${hand.x} ${hand.y})`} fill={sk} />
      </g>
    );
  };
  // torso silhouette: narrow waist, chest forward, rounded shoulders
  const T = torso;
  const pt = (u: number, n: number) => off(hip, u, n);
  const q = (a: P) => `${a.x} ${a.y}`;
  const torsoD = [
    `M${q(pt(2, -32))}`,
    `C${q(pt(T * 0.35, -40))} ${q(pt(T * 0.7, -48))} ${q(pt(T - 10, -44))}`,
    `C${q(pt(T + 8, -38))} ${q(pt(T + 12, 30))} ${q(pt(T - 6, 44))}`,
    `C${q(pt(T * 0.8, 54))} ${q(pt(T * 0.55, 50))} ${q(pt(T * 0.4, 42))}`,
    `C${q(pt(T * 0.25, 38))} ${q(pt(8, 36))} ${q(pt(2, 34))}`,
    'Z',
  ].join(' ');
  const backStrip = [
    `M${q(pt(2, -32))}`,
    `C${q(pt(T * 0.35, -40))} ${q(pt(T * 0.7, -48))} ${q(pt(T - 10, -44))}`,
    `L${q(pt(T - 14, -24))}`,
    `C${q(pt(T * 0.6, -26))} ${q(pt(T * 0.3, -20))} ${q(pt(4, -14))}`,
    'Z',
  ].join(' ');
  const shortsTop = [`M${q(pt(6, -34))}`, `L${q(pt(6, 36))}`, `L${q(pt(-28, 38))}`, `L${q(pt(-28, -36))}`, 'Z'].join(' ');
  const topC = lit(outfit.top);
  const numberPos = off(hip, T * 0.52, -6);
  const collarA = off(sh, -4, -18), collarB = off(sh, -4, 22), collarM = off(sh, -20, 4);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {shadow ? <ellipse cx={x} cy={y + 6} rx={95 * s} ry={14 * s} fill="#000" opacity={0.38} /> : null}
      <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} style={glow ? {filter: `drop-shadow(0 0 16px ${glow})`} : undefined}>
        <Arm A={armF} far />
        <Leg L={legF} far />
        <path d={shortsTop} fill={lit(outfit.bottom)} />
        <Leg L={legN} far={false} />
        <path d={torsoD} fill={topC} />
        <path d={backStrip} fill="#000" opacity={0.2} />
        {kind === 'hoodie' ? <path d={`M${q(off(sh, 4, -40))} Q${q(off(sh, 34, -30))} ${q(off(sh, 8, 20))}`} stroke={tone(outfit.top, 0.75 * ambient)} strokeWidth={16} fill="none" strokeLinecap="round" /> : null}
        {kit && outfit.number ? (
          <g transform={`translate(${numberPos.x} ${numberPos.y}) scale(${dir} 1) rotate(${lean * 0.5 * dir})`}>
            <text x={0} y={18} textAnchor="middle" fontFamily="Bebas, Oswald, sans-serif" fontSize={50} fill={lit(outfit.trim ?? '#ffffff')} opacity={0.94}>
              {outfit.number}
            </text>
          </g>
        ) : null}
        <path d={seg(off(sh, -12, 2), neckTop, 30, 27)} fill={dark(skin, 0.84)} />
        {kind !== 'hoodie' ? <path d={`M${q(collarA)} Q${q(collarM)} ${q(collarB)}`} stroke={kind === 'shirt' ? tone(outfit.top, 0.78 * ambient) : lit(outfit.trim ?? tone(outfit.top, 0.7))} strokeWidth={kind === 'shirt' ? 9 : 7} fill="none" strokeLinecap="round" /> : null}
        {pose.nearArmBack ? <Arm A={armN} far={false} /> : null}
        <g transform={`translate(${neckTop.x} ${neckTop.y}) rotate(${headTilt}) translate(0 ${-88 * headScale}) scale(${headScale})`}>
          <FaceG look={{...look, skin: lit(skin), hairColor: look.hairColor ? tone(look.hairColor, Math.max(0.6, ambient)) : undefined, rimSide: look.rimSide ?? 1}} state={{yaw: 0.35, ...face}} />
        </g>
        {pose.nearArmBack ? null : <Arm A={armN} far={false} />}
      </g>
      {label ? (
        <text x={x} y={y - 590 * s} textAnchor="middle" fontFamily={labelFont} fontSize={46} fill="#fff" opacity={labelO} letterSpacing={3} style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 8}}>
          {label}
        </text>
      ) : null}
    </svg>
  );
};
