import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type SetSummary } from '../contract'
import { RepReview } from './RepReview'

const landmark = {x:.4,y:.35,visibility:1}
const summary: SetSummary = {
  exerciseId:'lat-pulldown', calibration:{thetaTop:160,thetaBottom:80}, coverage:1, assessesGripForm:true,
  reps:[{status:'verified',qMax:1,durationMs:1800,gripForm:{
    depth:{status:'short',gap:.17,atMs:720,targetY:.4,wrists:[landmark,landmark]},
    shrug:{status:'raised',side:'left',rise:.10,atMs:430,ear:landmark,shoulder:landmark,hip:landmark},
  }}],issues:[{id:'grip_above_shoulder',repIndexes:[0]},{id:'shoulder_shrug',repIndexes:[0]}],
}

describe('MVP front-view evidence',()=>{
  it('shows both form findings even when elbow range is met',()=>{
    const html=renderToStaticMarkup(<RepReview summary={summary} review={{side:'left',traces:[]}}/>)
    expect(html).toContain('第 1 下，肘角幅度达标，没到肩线，耸肩')
    expect(html).toContain('<details class="grip-details">')
    expect(html).toContain('两个手腕估计位置和校准肩线')
    expect(html).toContain('左肩上抬')
  })
  it('does not add an empty evidence card when neither metric could be assessed',()=>{
    const skipped={...summary,reps:[{...summary.reps[0],gripForm:undefined}],issues:[]}
    const html=renderToStaticMarkup(<RepReview summary={skipped} review={{side:'left',traces:[]}}/>)
    expect(html).not.toContain('查看肩线与耸肩依据')
    expect(html).not.toContain('没到肩线')
  })
})
