import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { exerciseById } from '../data/exercises'
import { Session } from './Session'

afterEach(() => vi.unstubAllGlobals())

const renderTraining = (search: string) => {
  const location = new URL(`http://127.0.0.1:5190/${search}#/session/lat-pulldown`)
  vi.stubGlobal('window', { location })
  return renderToStaticMarkup(<Session exercise={exerciseById('lat-pulldown')!} useCamera videoFile={null}
    history={[]} gear={[]} side="both" focus="full" onSaved={vi.fn()} onExit={vi.fn()}
    onRetry={vi.fn()} onSide={vi.fn()} onFocus={vi.fn()} />)
}

describe('original camera training layout', () => {
  it('opens directly at the usual calibration from both coach links', () => {
    const regular = renderTraining('?coach=local')
    const legacy = renderTraining('?mode=demo&coach=local')
    for (const ui of [regular, legacy]) {
      expect(ui).toContain('个人校准')
      expect(ui).toContain('画中分析')
      expect(ui).not.toContain('录制前检查')
      expect(ui).not.toContain('开始 3 下校准')
      expect(ui).not.toContain('本地 AI 教练')
    }
  })
})
