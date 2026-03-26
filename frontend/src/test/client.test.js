import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

function filterParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
  )
}

describe('filterParams', () => {
  it('removes undefined values', () => {
    const params = { page: 1, status: undefined, search: 'test' }
    const result = filterParams(params)
    expect(result).toEqual({ page: 1, search: 'test' })
  })

  it('removes null values', () => {
    const params = { page: 1, status: null, search: 'test' }
    const result = filterParams(params)
    expect(result).toEqual({ page: 1, search: 'test' })
  })

  it('removes empty string values', () => {
    const params = { page: 1, status: '', search: 'test' }
    const result = filterParams(params)
    expect(result).toEqual({ page: 1, search: 'test' })
  })

  it('keeps falsy values that are valid', () => {
    const params = { page: 0, active: false }
    const result = filterParams(params)
    expect(result).toEqual({ page: 0, active: false })
  })

  it('returns empty object when all values are filtered', () => {
    const params = { status: undefined, date: null, search: '' }
    const result = filterParams(params)
    expect(result).toEqual({})
  })

  it('keeps all valid values', () => {
    const params = { page: 1, status: 'pending', search: 'john' }
    const result = filterParams(params)
    expect(result).toEqual(params)
  })
})

describe('URLSearchParams with filtered params', () => {
  it('should not send undefined params in URL', () => {
    const filtered = filterParams({ page: 1, status: undefined, date: undefined })
    const query = new URLSearchParams(filtered).toString()
    
    expect(query).toBe('page=1')
    expect(query).not.toContain('undefined')
  })

  it('should not send null params in URL', () => {
    const filtered = filterParams({ page: 1, status: null })
    const query = new URLSearchParams(filtered).toString()
    
    expect(query).toBe('page=1')
    expect(query).not.toContain('null')
  })

  it('should not send empty string params in URL', () => {
    const filtered = filterParams({ page: 1, status: '' })
    const query = new URLSearchParams(filtered).toString()
    
    expect(query).toBe('page=1')
  })

  it('should handle multiple valid params', () => {
    const filtered = filterParams({ page: 1, status: 'pending', search: 'test' })
    const query = new URLSearchParams(filtered).toString()
    
    expect(query).toContain('page=1')
    expect(query).toContain('status=pending')
    expect(query).toContain('search=test')
  })
})
