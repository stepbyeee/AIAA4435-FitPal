import {describe, expect, it} from 'vitest'
import {LANDMARK_COUNT, LM, type PoseFrame} from '../contract'
import {settle} from '../feedback/settle'
import {createPulldown} from './pulldown'

type Variant = 'good' | 'high' | 'shrug' | 'both' | 'nod' | 'hidden' | 'flash' | 'top' | 'hiddenHip' | 'side'
function fixture() {
  let timestampMs = 0
  function frame(angle: number, v: Variant = 'good', instant = false): PoseFrame {
    const p = Array.from({length:LANDMARK_COUNT},()=>({x:0,y:0,visibility:0}))
    const add=(i:number,x:number,y:number,visibility=.99)=>{p[i]={x,y,visibility}}
    const q=(160-angle)/80
    const phase=q>=.58
    const raise=(phase && ['shrug','both'].includes(v) || v==='flash' && instant || v==='top' && q<.2) ? .027 : 0
    const nod=v==='nod' && phase ? .027 : 0
    add(LM.leftEar,.46,.215+nod,v==='hidden'?0:.99)
    add(LM.rightEar,.54,.215+nod)
    add(LM.nose,.50,.222+nod)
    for (const i of [0,1] as const) {
      const sign = i===0 ? -1 : 1
      const sx = .5 + (v==='side' ? .025 : .11)*sign
      const sy = .30-raise
      const wristY = .30-.29*(1-q)-(['high','both'].includes(v) ? .049*q : 0)
      const d = .32*Math.sin(angle*Math.PI/360)
      const wy = wristY-sy
      const wx = sign*Math.sqrt(d*d-wy*wy)
      const h = Math.sqrt(.16*.16-d*d/4)
      add(i===0?LM.leftShoulder:LM.rightShoulder,sx,sy)
      add(i===0?LM.leftHip:LM.rightHip,.5+(v==='side'?.013:.08)*sign,.56,v==='hiddenHip'?0:.99)
      add(i===0?LM.leftWrist:LM.rightWrist,sx+wx,wristY)
      add(i===0?LM.leftElbow:LM.rightElbow,sx+wx/2-wy*h/d*sign,sy+wy/2+wx*h/d*sign)
    }
    return {landmarks:p,width:1000,height:1000,timestampMs:timestampMs+=40}
  }
  function cycle(track: ReturnType<typeof createPulldown>, v: Variant='good') {
    for (const [i,a] of [160,160,160,160,150,140,130,120,110,100,90,80,80,80,80,80,90,100,110,120,130,140,150,160,160,160,160].entries())
      track.accept(frame(a,v,i===13))
  }
  const training = (calVariant: Variant='good') => {
    const cal = createPulldown(undefined,{assessGrip:true})
    for(let i=0;i<3;i++) cycle(cal,calVariant)
    const ref = cal.getCalibration()
    expect(ref).not.toBeNull()
    return createPulldown(ref!,{assessGrip:true,assessForm:true})
  }
  return {cycle,training}
}

describe('front-view form on the real rep and set pipeline', () => {
  it('counts all four reps and labels the two issues independently', () => {
    const f = fixture()
    const t = f.training()
    for (const v of ['good','high','shrug','both'] as const) f.cycle(t,v)
    const result = t.endSet()
    expect(result.reps.map(r=>[r.status,r.gripForm?.depth?.status,r.gripForm?.shrug?.status])).toEqual([
      ['verified','met','steady'],['verified','short','steady'],['verified','met','raised'],['verified','short','raised'],
    ])
    expect(result.issues).toEqual([
      {id:'grip_above_shoulder',repIndexes:[1,3]}, {id:'shoulder_shrug',repIndexes:[2,3]},
    ])
    expect(settle(result,null).cue?.text).toContain('第 3、4 下')
  })

  it('does not confuse head movement, a brief spike or a top shrug with sustained shrug during the pull', () => {
    const f = fixture(); const t = f.training()
    for (const v of ['nod','flash','top'] as const) f.cycle(t,v)
    expect(t.endSet().reps).toHaveLength(3)
    expect(t.endSet().issues).toEqual([])
  })

  it('withholds the affected evaluation while still counting visible arm cycles', () => {
    const f = fixture(); const t = f.training()
    f.cycle(t,'hidden'); f.cycle(t,'hiddenHip'); f.cycle(t,'side')
    expect(t.endSet().reps.map(r=>[r.status,r.gripForm?.depth?.status,r.gripForm?.shrug?.status])).toEqual([
      ['verified','met',undefined],['verified',undefined,undefined],['verified',undefined,undefined],
    ])
    const noReference = f.training('hiddenHip')
    f.cycle(noReference,'good')
    expect(noReference.endSet().reps[0].gripForm).toBeUndefined()
  })
})
