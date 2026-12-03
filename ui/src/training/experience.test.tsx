import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { TrainingSettings } from './TrainingSettings'
import { MotionReview } from './MotionPanels'
import { DEFAULT_PLAN } from './plan'
import { summarizeMotion } from '../analytics/motion'
import type { RepMetrics } from '../analytics/motion'

it('exposes the complete plan without prescribing a load', () => {
  const html = renderToStaticMarkup(<TrainingSettings plan={DEFAULT_PLAN} onChange={() => {}} />)
  for (const label of ['计划组数', '每组目标次数', '观察重点', '负重', '左右配合观察', '取景角度', '正面／背面', '侧面']) expect(html).toContain(label)
})

it('shows missing evidence rather than invented set scores', () => {
  const html = renderToStaticMarkup(<MotionReview motion={{ reps: [], summary: summarizeMotion([], 0, null) }} plan={DEFAULT_PLAN} />)
  expect(html).toContain('暂无连续完整记录')
  expect(html).toContain('不评分')
})

it('shows the actual next set and its editable target rather than repeating the session total', () => {
  const html = renderToStaticMarkup(<TrainingSettings plan={DEFAULT_PLAN} onChange={() => {}} nextSet={2} exerciseName="高位下拉" />)
  expect(html).toContain('第 2 组')
  expect(html).toContain('高位下拉')
  expect(html).toContain('下一组目标次数')
  expect(html).not.toContain('3 组 × 10 次')
  expect(html).not.toContain('<details')
  expect(html).not.toContain('计划组数')
  expect(html).toContain('下一组负重')
  expect(html).toContain('取景角度')
  expect(html).toContain('正面／背面')
})

it('requires known matching loads before comparing time, with zero accepted as a recorded load', () => {
  const reps: RepMetrics[] = Array.from({length:3},(_,repIndex)=>({repIndex,sourceStartMs:repIndex*3000,durationMs:3000,verified:true,range:1,outboundMs:1000,returnMs:2000,bottomHoldMs:0,minAngle:60,maxAngle:160,excursionDeg:100,bilateralLagMs:null,bilateralReason:'',pairedCoverage:0}))
  const motion = {reps,summary:summarizeMotion(reps,1,{x:.5,y:.4,scale:.3})}
  const render = (before: number|null, after: number|null) => renderToStaticMarkup(<MotionReview motion={motion} plan={{...DEFAULT_PLAN,loadKg:after}} previous={{motion,plan:{...DEFAULT_PLAN,loadKg:before}}} />)
  expect(render(null,null)).not.toContain('与上一组比较：整次用时')
  expect(render(null,null)).toContain('负重未记录')
  expect(render(35,30)).toContain('负重不同')
  expect(render(0,0)).toContain('与上一组比较：整次用时')
})

it('advances the next-set label without changing its exercise or selected target', () => {
  const html = renderToStaticMarkup(<TrainingSettings plan={{...DEFAULT_PLAN,reps:8}} onChange={() => {}} nextSet={3} exerciseName="深蹲" />)
  expect(html).toContain('第 3 组')
  expect(html).toContain('深蹲')
  expect(html).toContain('value="8"')
  expect(html).not.toContain('第 2 组')
})
