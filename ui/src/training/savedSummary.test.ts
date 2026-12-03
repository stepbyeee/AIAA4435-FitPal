import { expect, it } from 'vitest'
import { readPlan } from './savedSummary'

it('retains old training history without inventing its camera angle', () => {
  const old = { sets: 3, reps: 10, focus: 'range', returnSeconds: 2, loadKg: null }
  expect(readPlan(old)).toEqual(old)
  expect(readPlan({ ...old, cameraView: 'side' })).toEqual({ ...old, cameraView: 'side' })
  expect(readPlan({ ...old, cameraView: 'invalid' })).toBeUndefined()
})
