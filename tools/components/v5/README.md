# v5 animation components (17 Dec 2026, owner-approved)

Faces that show feeling, a body rig with clothes, hook words, an "A or B?" beat and hit effects.
Built for the growth v5 rules in `skills/cinematic-animation/SKILL.md` and `skills/shorts-retention/SKILL.md` §0.
SVG only (no images, no paid services); each character is about 40 paths, fine for 30 fps renders.

## Setup (after extracting kit v3)
```bash
mkdir -p kitv3/src/v5 && cp tools/components/v5/{Face,Cast,Hook,fx}.tsx kitv3/src/v5/
```
Import from the channel composition, e.g. `import {Face, FaceG} from './v5/Face'`.
`CastDemo.tsx` holds QA previews (`V5Faces`, `V5Cast`, `V5Ws`, `V5Sff`, `V5Choice`): register them in `Root.tsx` only while testing, never in a published composition.

## What is inside
| File | Use |
|---|---|
| `Face.tsx` | `Face` (standalone close-up, x/y = head centre, `size` = crown to chin px) and `FaceG` (inside your own svg). 10 expressions: calm, joy, shock, fear, pain, sad, determined, dizzy, relief, worry. Blend with `expression` → `to` by `t`; `talk` (0..1) flaps the mouth while that character speaks; `gaze`, `yaw`, `tilt`; auto blink; `rim` light colour; hair styles short, buzz, curly, afro, long, bun, swept, bald; `beard`. |
| `Cast.tsx` | `Figure`: full body with clothes (`kit`, `tee`, `shirt`, `hoodie`), a face, ambient light, glow. `poses`: stand, run, walk, kick, celebrate, armsUp, bend, slump, holdHead, point, shrug; `mixPose` blends two poses. Same pose convention as the old stick-figure `Athlete` (degrees, 0 = limb down, + = toward the facing side), so existing timing code ports over. `nearArmBack` keeps the face visible when hands go to the head. |
| `Hook.tsx` | `HookTitle` (≤4 words pop in one by one, heavy outline, `rtl` for Arabic, `accentWords`) and `ChoiceBeat` (two cards, 1.5 s timer, reveal) + `choiceTicks` for the tick SFX frames. |
| `fx.tsx` | `Hit` (shake + zoom punch on impact), `Flash`, `SpeedLines`, `KeyLight` (lifts a dark set so frame 0 reads lit), `whip` (transition style), `freeze` (key-moment accent). |

## Quick use
```tsx
// frame 0: the feeling on a face, lit, ≤4 words
<KeyLight cy={820} strength={0.5} />
<Hit f={f} at={0} amp={10} zoom={0.06}>
  <Face x={540} y={860} size={720} expression="calm" to="pain" t={f / 8} hair="short" skin="#e0ac69" rim="#38e1ff" />
</Hit>
<HookTitle words={['WATCH', 'HIS', 'EYES']} f={f} y={250} accentWords={[2]} />

// story beat: a player who reacts
<Figure x={540} y={1500} s={1.6} pose={mixPose(poses.stand(f), poses.holdHead(1), f / 12)}
  outfit={{kind: 'kit', top: '#d4202c', trim: '#fff', bottom: '#fff', socks: '#d4202c', number: '9'}}
  look={{skin: '#f1c9a5', hair: 'short', hairColor: '#3a2614', rim: '#ffd27a'}}
  face={{expression: 'shock', to: 'sad', t: (f - 20) / 15}} glow="rgba(255,214,120,0.4)" />
```

## Per channel
- **WonderSynapse:** frame 0 = the symptom on a face (Face size 600–800; pain, dizzy, shock, fear), cyan rim `#38e1ff`, a lit teal/white base is allowed for frame 0. Syn the host stays a corner element; organs and inside-the-body scenes are still drawn per story.
- **SecretFootFiles:** Figure for players and people in the story: generic kit colours (never a real club's kit design or crest); a shirt number only if it is true to the story. Gold floodlight glow `rgba(255,214,120,0.4)`. Use close-ups (Face, or Figure at s 2–2.6 cropped) on the emotional beats. Generic faces only: never try to draw a real person's likeness.
- **Money Trap:** Sami stays the host. Face can play customers or the shop in reaction close-ups, in the same flat style.
- **Daftar Noor:** no people, so no Face or Figure. HookTitle (`rtl`, the channel's Arabic font) and fx (KeyLight on a lit object or place) are fine; no music under any effect.

## Checks before render
Render the frame-0, 1.0 s and 2.0 s stills and every emotional beat: no arm across a face (use `nearArmBack` or another pose), no mirrored text (Figure counter-flips the number), hook words inside y 250–1450 and clear of the right 140 px, the subject filling 50–70 % of the frame (cinematic-animation v5).
