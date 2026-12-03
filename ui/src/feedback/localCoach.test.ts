import { describe, expect, it, vi } from 'vitest'
import { settle } from './settle'
import { explainLocalCue, localCoachEnabled } from './localCoach'
import type { SetSummary } from '../contract'

const summary: SetSummary = {
  exerciseId: 'lat-pulldown', calibration: { thetaTop: 160, thetaBottom: 80 }, coverage: 1,
  reps: [{ status: 'verified', qMax: 0.7, durationMs: 1500 }], issues: [{ id: 'short_range', repIndexes: [0] }],
}

describe('optional on-device cue wording', () => {
  it('requires an explicit opt-in on a loopback page', () => {
    expect(localCoachEnabled(new URL('http://127.0.0.1:5190/?coach=local'))).toBe(true)
    expect(localCoachEnabled(new URL('http://127.0.0.1:5190/'))).toBe(false)
    expect(localCoachEnabled(new URL('https://example.com/?coach=local'))).toBe(false)
  })
  it('only accepts a complete grounded observation and an allowed action', async () => {
    const fetcher: typeof fetch = async (url, options) => {
      expect(String(url)).toBe('http://127.0.0.1:5191/v1/chat/completions')
      expect(options?.redirect).toBe('error')
      const body = JSON.parse(String(options?.body))
      const choices = body.response_format.json_schema.schema.properties
      const observation = choices.observation.enum.find((line: string) => line.includes('70%'))
      const action = choices.action.enum[0]
      expect(observation).toContain('第 1 下')
      expect(String(options?.body)).not.toMatch(/landmarks|durationMs|thetaBottom|qMax|wrist|EXP/)
      return Response.json({ choices: [{ message: { content: JSON.stringify({ observation, action }) } }] })
    }
    expect(await explainLocalCue(summary, settle(summary, null), fetcher)).toMatch(/70%.*下一组/)
  })
  it('rejects invented facts, extra fields and network failures', async () => {
    for (const content of ['invalid JSON', '{"observation":"动作完美","action":"加重"}',
      '{"observation":"!","action":"!","score":99}']) {
      const fetcher = async () => Response.json({ choices: [{ message: { content } }] })
      expect(await explainLocalCue(summary, settle(summary, null), fetcher)).toBeNull()
    }
    expect(await explainLocalCue(summary, settle(summary, null), async () => { throw Error('offline') })).toBeNull()
  })
  it('rejects extra fields even alongside two grounded fields', async () => {
    const fetcher: typeof fetch = async (_url, options) => {
      const fields = JSON.parse(String(options?.body)).response_format.json_schema.schema.properties
      const content = { observation: fields.observation.enum[0], action: fields.action.enum[0], exp: 999 }
      return Response.json({ choices: [{ message: { content: JSON.stringify(content) } }] })
    }
    expect(await explainLocalCue(summary, settle(summary, null), fetcher)).toBeNull()
  })

  it('aborts a stalled local request after the deadline', async () => {
    vi.useFakeTimers()
    try {
      const stalled: typeof fetch = (_url, options) => new Promise((_resolve, reject) => {
        options?.signal?.addEventListener('abort', () => reject(Error('aborted')), { once: true })
      })
      const request = explainLocalCue(summary, settle(summary, null), stalled)
      await vi.advanceTimersByTimeAsync(3500)
      expect(await request).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('never requests a model judgment when the policy chose silence', async () => {
    const clean: SetSummary = { ...summary, issues: [], reps: [{ ...summary.reps[0], qMax: 1 }] }
    const fetcher = vi.fn()
    expect(await explainLocalCue(clean, settle(clean, null), fetcher)).toBeNull()
    expect(fetcher).not.toHaveBeenCalled()
  })
})

const supported = (issue: 'shoulder_shrug' | 'grip_above_shoulder'): SetSummary => {
  const joint = { x:.5,y:.5,visibility:1 }
  const gripForm: SetSummary['reps'][number]['gripForm'] = issue === 'shoulder_shrug'
    ? {shrug:{status:'raised',atMs:200,side:'left',rise:.13,ear:joint,shoulder:joint,hip:joint}}
    : {depth:{status:'short',atMs:880,gap:.2,targetY:.4,wrists:[joint,joint]}}
  return {...summary,reps:[
    {status:'verified',qMax:1,durationMs:1500},{status:'verified',qMax:1,durationMs:1500,gripForm},
  ],issues:[{id:issue,repIndexes:[1]}]}
}

describe('front-form cues', () => {
  it.each(['shoulder_shrug','grip_above_shoulder'] as const)('builds and validates an evidence-only Qwen request for %s',async issue=>{
    const interpreted=supported(issue)
    const result=settle(interpreted,null)
    expect(result.cue?.issueId).toBe(issue)
    const received = await explainLocalCue(interpreted,result,async (_url, init)=>{
      const body=JSON.parse(String(init?.body))
      const {observation,action}=body.response_format.json_schema.schema.properties
      expect(observation.enum.every((o:string)=>o.includes('第 2 下'))).toBe(true)
      expect(String(init?.body)).not.toMatch(/gripForm|targetY|landmarks|atMs|visibility|qMax/)
      return Response.json({choices:[{message:{content:JSON.stringify({observation:observation.enum[0],action:action.enum[1]})}}]})
    })
    expect(received).toMatch(issue==='shoulder_shrug' ? /第 2 下.*肩膀.*下一组/ : /第 2 下.*握杆.*下一组/)
  })

  it('does not ask the LLM to validate an issue without observed evidence',async ()=>{
    const m = supported('shoulder_shrug')
    const result=settle(m,null)
    const fetcher = vi.fn()
    const unverified = {...m,reps:m.reps.map(rep=>({...rep,status:'cannot_verify' as const}))}
    expect(await explainLocalCue(unverified,result,fetcher)).toBeNull()
    expect(fetcher).not.toHaveBeenCalled()
  })
})
