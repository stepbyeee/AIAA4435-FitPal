import { LM, type GripForm, type Landmark, type PoseFrame } from '../contract'
import { inFrame } from '../tracking/limbLandmarks'

type Pair<T> = [T, T]
type Body = { shoulders: Pair<Landmark>; hips: Pair<Landmark>; wrists: Pair<Landmark> | null; ears: Pair<Landmark> | null; span: number; hipY: number; torso: number }
type Point = { time: number; angle: number; body: Body | null }
type Shoulder = { height: number; gap: number; head: number }
export type GripCycle = { torso?: number; bins: (Pair<Shoulder> | null)[] }
export type GripReference = { torso: number | null; bins: (Pair<Shoulder> | null)[] }

const DEPTH_TOL = 0.10 // in projected shoulder widths
const RISE_TOL = 0.065
const EAR_TOL = 0.055
const MIN_RAISE_MS = 115
const GAP_MS = 140
const progressBin = (value: number) => value < .55 ? -1 : value < .78 ? 0 : 1
const avg = (a: Landmark, b: Landmark, k: 'x' | 'y') => (a[k] + b[k]) / 2
const median = (values: number[]) => [...values].sort((a,b) => a-b)[Math.floor(values.length / 2)]

function pair(points: Landmark[], left: number, right: number): Pair<Landmark> | null {
  const a = points[left], b = points[right]
  return inFrame(a) && inFrame(b) ? [a, b] : null
}

/** Fixed near-front camera. All measurements are 2D and scale with projected shoulder width. */
function readBody(frame: PoseFrame): Body | null {
  const p = frame.landmarks
  if (!p || !(frame.width > 0 && frame.height > 0)) return null
  const shoulders = pair(p, LM.leftShoulder, LM.rightShoulder)
  const hips = pair(p, LM.leftHip, LM.rightHip)
  if (!shoulders || !hips) return null
  const [a,b] = shoulders, [h,j] = hips
  const ratio = frame.width / frame.height
  const span = Math.abs(a.x-b.x) * ratio
  const hipSpan = Math.abs(h.x-j.x) * ratio
  const hipY = avg(h,j,'y')
  const torso = (hipY - avg(a,b,'y')) / span
  if (span < .09 || hipSpan < span*.34 || hipSpan > span*1.35 || torso < .60 || torso > 2.15
    || Math.abs(a.y-b.y) > span*.25 || Math.abs(h.y-j.y) > span*.22
    || Math.abs(avg(a,b,'x')-avg(h,j,'x')) * ratio > span*.26) return null
  const ears = pair(p, LM.leftEar, LM.rightEar)
  const nose = p[LM.nose]
  return { shoulders, hips, span, hipY, torso, wrists: pair(p, LM.leftWrist, LM.rightWrist),
    ears: ears && inFrame(nose) && Math.abs(ears[0].x-ears[1].x)*ratio >= span*.23
      && Math.abs(nose.x-avg(...ears,'x'))*ratio < span*.18 ? ears : null }
}

function shoulderSample(body: Body): Pair<Shoulder> | null {
  const ears = body.ears
  if (!ears) return null
  const head = (body.hipY - avg(...ears, 'y')) / body.span
  const read = (i: 0 | 1) => ({
    height: (body.hipY-body.shoulders[i].y)/body.span,
    gap: (body.shoulders[i].y-ears[i].y)/body.span,
    head,
  })
  return [read(0), read(1)]
}

function summarize(samples: Pair<Shoulder>[]): Pair<Shoulder> | null {
  if (samples.length < 2) return null
  const one = (i: 0 | 1) => ({
    height: median(samples.map(s=>s[i].height)), gap: median(samples.map(s=>s[i].gap)),
    head: median(samples.map(s=>s[i].head)),
  })
  return [one(0),one(1)]
}

export function combineGripCalibration(cycles: GripCycle[]): GripReference | undefined {
  const values = cycles.flatMap(c => c.torso !== undefined ? [c.torso] : [])
  const torso = values.length >= 2 && Math.max(...values)-Math.min(...values) < .25 ? median(values) : null
  const bins = [0,1].map(i => summarize(cycles.flatMap(c => c.bins[i] ? [c.bins[i]!] : [])))
  if (torso === null && bins.every(bin => !bin)) return undefined
  return { torso, bins }
}

export function collectGripAttempt(startedAt: number) {
  const points: Point[] = []
  const bottomWindow = (bottomAngle: number) => {
    const peak = points.find(p=>p.angle <= bottomAngle + 2.5)
    if (!peak) return []
    return points.filter(p => Math.abs(p.time-peak.time) <= 175 && p.angle <= bottomAngle + 8)
  }
  return {
    observe(frame: PoseFrame | undefined, angle: number) {
      if (frame && points.length < 850) points.push({ time: frame.timestampMs, angle, body: readBody(frame) })
    },
    calibrate(topAngle: number, bottomAngle: number): GripCycle {
      const bottom = bottomWindow(bottomAngle).flatMap(p => p.body ? [p.body.torso] : [])
      const bins = [0, 1].map(i => summarize(points.flatMap(p => {
        if (!p.body || progressBin((topAngle-p.angle)/(topAngle-bottomAngle)) !== i) return []
        const sample = shoulderSample(p.body)
        return sample ? [sample] : []
      })))
      return { ...(bottom.length >= 2 ? { torso: median(bottom) } : {}), bins }
    },
    finish(ref: GripReference, topAngle: number, swing: number, bottomAngle: number): GripForm | undefined {
      const window = bottomWindow(bottomAngle)
      const refTorso = ref.torso
      const depths = refTorso === null ? [] : window.flatMap(p => {
        const b = p.body
        if (!b?.wrists || Math.abs(b.torso-refTorso) > .30) return []
        const targetY = b.hipY-refTorso*b.span
        if (targetY < 0 || targetY > 1 || Math.abs(b.wrists[0].y-b.wrists[1].y) > b.span*.24) return []
        // For a level bar both grips should reach the line. Use the higher wrist
        // and the median near the turn, rather than the best single prediction.
        const gap = (targetY-Math.min(b.wrists[0].y,b.wrists[1].y))/b.span
        return [{ gap, targetY, wrists: b.wrists, atMs: p.time-startedAt }]
      })
      const result: GripForm = {}
      if (depths.length >= 3 && depths.length >= window.length*.7
        && depths.at(-1)!.atMs-depths[0].atMs >= 45
        && !depths.some((d,i)=>i>0 && d.atMs-depths[i-1].atMs > GAP_MS)) {
        const measured = [...depths].sort((a,b)=>a.gap-b.gap)[Math.floor(depths.length/2)]
        result.depth = { ...measured, status: measured.gap >= DEPTH_TOL ? 'short' : 'met' }
      }

      let assessed = 0, eligible = 0, first = Infinity, last = -Infinity
      const since: Pair<number | null> = [null, null]
      let strongest: GripForm['shrug'], example: GripForm['shrug']
      for (const p of points) {
        const i = progressBin((topAngle-p.angle)/swing)
        if (i < 0) continue
        eligible++
        const base = ref.bins[i]
        const b = p.body
        const current = b && shoulderSample(b)
        if (!base || !current || !b?.ears || (refTorso !== null && Math.abs(b.torso-refTorso) > .30)
          || Math.abs(current[0].head-base[0].head) > .15) {
          since[0] = since[1] = null
          continue
        }
        if (p.time-last > GAP_MS) since[0] = since[1] = null
        first = Math.min(first, p.time)
        last = p.time
        assessed++
        for (const side of [0,1] as const) {
          const rise = current[side].height-base[side].height
          const close = base[side].gap-current[side].gap
          if (rise >= RISE_TOL && close >= EAR_TOL) since[side] ??= p.time
          else since[side] = null
          const at = since[side]
          const m = { atMs: p.time-startedAt, side: side === 0 ? 'left' : 'right', rise,
            ear: b.ears[side], shoulder: b.shoulders[side], hip: b.hips[side] } as const
          if (!example || rise > example.rise) example = { status: 'steady', ...m }
          if (at !== null && p.time-at >= MIN_RAISE_MS && (!strongest || rise > strongest.rise)) {
            strongest = { status: 'raised', ...m }
          }
        }
      }
      if (strongest) result.shrug = strongest
      else if (assessed >= 4 && assessed >= eligible*.75 && last-first >= MIN_RAISE_MS) result.shrug = example
      return result.depth || result.shrug ? result : undefined
    },
  }
}
