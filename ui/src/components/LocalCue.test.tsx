import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SetResult, SetSummary } from '../contract'
import { LocalCue } from './LocalCue'

afterEach(() => vi.unstubAllGlobals())

describe('post-set feedback', () => {
  it('shows the useful rule immediately, even when the coach has not responded', () => {
    vi.stubGlobal('window', { location: new URL('http://127.0.0.1:5190/?coach=local') })
    const result: SetResult = {
      cue: { issueId: 'shoulder_shrug', text: '第 2 下出现耸肩。下一组下拉时，让肩膀远离耳朵。' },
      exp: { verifiedReps: 2, qualityBonus: 0, fixedBonus: 0 },
      hadIssueToFix: false,
    }
    const summary: SetSummary = {
      exerciseId: 'lat-pulldown', calibration: { thetaTop: 145, thetaBottom: 40 },
      reps: [], issues: [{ id: 'shoulder_shrug', repIndexes: [1] }], coverage: 1,
    }
    const html = renderToStaticMarkup(<LocalCue summary={summary} result={result} fallback={result.cue!.text} />)
    expect(html).toContain(result.cue!.text)
    expect(html).toContain('data-cue-source="rules"')
    expect(html).not.toContain('正在整理')
    expect(html).not.toContain('本地 AI 教练')
  })
})
