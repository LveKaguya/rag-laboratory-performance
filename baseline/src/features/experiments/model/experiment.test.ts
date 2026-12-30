import { describe, expect, it } from 'vitest'
import { maxTopK, reuseConfig, validateConfig, type ExperimentConfig, type Method } from './experiment'

const available = Array.from({ length: maxTopK + 1 }, (_, i) => ({ id: String(i) }))
const config: ExperimentConfig = {
  query: 'Monitoring', method: 'Dense', topK: 2, documentIds: available.map(doc => doc.id),
}

describe('configuration validation', () => {
  it('accepts every supported method and includes both Top-K boundaries', () => {
    expect(validateConfig({ ...config, method: 'BM25', topK: 1 }, available)).toEqual({})
    expect(validateConfig(config, available)).toEqual({})
    expect(validateConfig({ ...config, method: 'Hybrid RRF', topK: maxTopK }, available)).toEqual({})
  })

  it('flags a blank query, unsupported method and empty selection together', () => {
    const invalid = { ...config, query: '  \n', method: 'Other' as Method, documentIds: [] }
    expect(validateConfig(invalid, available)).toMatchObject({
      query: expect.any(String), method: expect.any(String), documentIds: expect.any(String),
    })
  })

  it.each([0, -1, 1.2, NaN, Infinity, maxTopK + 1])('rejects Top-K of %s', topK => {
    expect(validateConfig({ ...config, topK }, available).topK).toBeTruthy()
  })

  it('requires unique live IDs and caps K at the number selected', () => {
    const check = (...documentIds: string[]) => validateConfig({ ...config, documentIds }, available)
    expect(check('0', '1')).toEqual({})
    expect(check('0', '0').documentIds).toBeTruthy()
    expect(check('0', 'gone').documentIds).toBeTruthy()
    expect(check('0').topK).toBeTruthy()
  })

  it('removes unavailable IDs during reuse without silently changing K or the original run', () => {
    const previous = { ...config, documentIds: ['0', '1'] }
    const { draft, missing } = reuseConfig(previous, [{ id: '1' }])
    expect(missing).toBe(1)
    expect(draft).toEqual({ ...previous, documentIds: ['1'] })
    expect(previous.documentIds).toEqual(['0', '1'])
    expect(validateConfig(draft, available).topK).toBeTruthy()
  })
})
