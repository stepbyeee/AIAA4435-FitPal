import { IN_RANGE, type SetResult, type SetSummary } from '../contract'

const MIN_COVERAGE = 0.9

export function settle(summary: SetSummary, lastIssueId: string | null): SetResult {
  const verified = summary.reps.filter((rep) => rep.status === 'verified')
  const unverifiedCount = summary.reps.length - verified.length
  const inRangeCount = verified.filter((rep) => rep.qMax !== null && rep.qMax >= IN_RANGE).length
  const hasCoverage = summary.coverage >= MIN_COVERAGE
  const outOfView = summary.issues.find((issue) => issue.id === 'out_of_view')
  const trunkSwing = summary.issues.find((issue) => issue.id === 'trunk_swing')
  const shortRange = summary.issues.find((issue) => issue.id === 'short_range')
  const newForm = summary.issues.filter(issue => ['shoulder_shrug', 'grip_above_shoulder'].includes(issue.id))
    .sort((a,b) => b.repIndexes.length-a.repIndexes.length || Number(b.id === 'shoulder_shrug')-Number(a.id === 'shoulder_shrug'))[0]

  const squat = summary.exerciseId === 'squat'
  let cue: SetResult['cue'] = null
  if (outOfView || (verified.length === 0 && !hasCoverage)) {
    const count = outOfView?.repIndexes.length ?? unverifiedCount
    const observation = count > 0 ? `有 ${count} 下镜头没看清。`
      : outOfView ? '这组有一段画面没看清。' : '这组镜头没看清。'
    cue = { issueId: 'out_of_view', text: `${observation}下一组调整镜头，让${squat ? '髋、膝和脚踝' : '手肘'}始终在画面里。` }
  } else if (trunkSwing) {
    const numbers = trunkSwing.repIndexes.map(index => index + 1)
    const affected = numbers.length <= 4 ? `第 ${numbers.join('、')} 下` : `有 ${numbers.length} 下`
    cue = { issueId: 'trunk_swing', text: `${affected}起拉时上身明显向后摆。下一组试着保持上身稳定，再启动下拉。` }
  } else if (newForm) {
    const indexes = newForm.repIndexes.map(index => index+1)
    const affected = indexes.length <= 4 ? `第 ${indexes.join('、')} 下` : `有 ${indexes.length} 下`
    cue = { issueId: newForm.id, text: affected + (newForm.id === 'shoulder_shrug'
      ? '，肩膀在下拉时往上抬了。下一组下拉时，试着让肩膀远离耳朵。'
      : '，握杆处在最低点仍高于目标肩线。下一组试着把握杆处拉到肩线附近。') }
  } else if (shortRange) {
    cue = {
      issueId: 'short_range',
      text: `有 ${shortRange.repIndexes.length} 下没到校准的目标范围。下一组试着${squat ? '蹲到校准时的目标位置，再起身' : '拉到校准时的目标位置，再慢慢还原'}。`,
    }
  }

  const meetsQualityTarget = inRangeCount >= 8 && inRangeCount / summary.reps.length >= 0.8
  const issueCleared = (lastIssueId === 'short_range' && !shortRange) || lastIssueId === 'out_of_view'
  const fixed = issueCleared && hasCoverage && !outOfView && verified.length > 0 && unverifiedCount === 0 && verified.every(rep => rep.qMax !== null)

  return {
    cue,
    exp: {
      verifiedReps: verified.length,
      qualityBonus: meetsQualityTarget ? 5 : 0,
      fixedBonus: fixed ? 5 : 0,
    },
    hadIssueToFix: lastIssueId !== null,
  }
}
