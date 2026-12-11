import { describe, it, expect } from 'vitest'
import { inspectHtml, countBySeverity, scoreLabel, scoreColor } from '@/utils/inspector'

const completeHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="A well formed sample page" />
  <title>Sample Page Title</title>
  <link rel="canonical" href="https://example.com/" />
</head>
<body>
  <h1>Sample Page Title</h1>
  <p>Some body content here.</p>
  <img src="logo.svg" alt="Logo" />
  <a href="/about">About</a>
</body>
</html>`

describe('inspectHtml', () => {
  it('returns a shaped result with a score between 0 and 100', () => {
    const result = inspectHtml(completeHtml)
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
    expect(result.inspectedAt).toBeTruthy()
    expect(result.sourceLength).toBe(completeHtml.length)
  })

  it('reports a missing title as an error', () => {
    const result = inspectHtml('<html><body><h1>Hi</h1></body></html>')
    expect(result.issues.some((i) => i.severity === 'error' && i.code === 'missing-title')).toBe(true)
  })

  it('requires an h1 heading', () => {
    const result = inspectHtml('<html><body><p>No heading here</p></body></html>')
    expect(result.issues.some((i) => i.code === 'missing-h1')).toBe(true)
  })

  it('flags multiple h1 headings', () => {
    const result = inspectHtml('<html><body><h1>One</h1><h1>Two</h1></body></html>')
    expect(result.issues.some((i) => i.code === 'multiple-h1')).toBe(true)
  })

  it('counts images missing alt text', () => {
    const result = inspectHtml('<html><body><img src="a.jpg" /><img src="b.jpg" alt="B" /></body></html>')
    expect(result.images.total).toBe(2)
    expect(result.images.missingAlt).toBe(1)
    expect(result.issues.some((i) => i.code === 'images-missing-alt')).toBe(true)
  })

  it('flags empty hrefs', () => {
    const result = inspectHtml('<html><body><a href="">Empty</a></body></html>')
    expect(result.issues.some((i) => i.code === 'empty-href')).toBe(true)
  })

  it('flags missing viewport meta tag', () => {
    const result = inspectHtml('<html><body><h1>Hi</h1></body></html>')
    expect(result.issues.some((i) => i.code === 'missing-viewport')).toBe(true)
  })

  it('detects heading level skips', () => {
    const result = inspectHtml('<html><body><h1>Title</h1><h3>Skipped h2</h3></body></html>')
    expect(result.issues.some((i) => i.code === 'heading-skip')).toBe(true)
  })

  it('parses headings in document order', () => {
    const result = inspectHtml('<html><body><h1>First</h1><h2>Second</h2></body></html>')
    expect(result.headings).toEqual([
      { level: 1, text: 'First' },
      { level: 2, text: 'Second' },
    ])
  })

  it('handles empty input gracefully', () => {
    const result = inspectHtml('')
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.issues.length).toBeGreaterThan(0)
    expect(result.images.total).toBe(0)
    expect(result.links.total).toBe(0)
  })

  it('produces a high score for well-formed markup', () => {
    const result = inspectHtml(completeHtml)
    expect(result.score).toBeGreaterThanOrEqual(90)
    expect(result.issues.filter((i) => i.severity === 'error')).toHaveLength(0)
  })
})

describe('countBySeverity', () => {
  it('tallies issues by severity', () => {
    const totals = countBySeverity([
      { severity: 'error', code: 'a', message: 'x' },
      { severity: 'error', code: 'b', message: 'y' },
      { severity: 'warning', code: 'c', message: 'z' },
      { severity: 'info', code: 'd', message: 'w' },
    ])
    expect(totals).toEqual({ errors: 2, warnings: 1, infos: 1 })
  })
})

describe('scoreLabel', () => {
  it('maps score ranges to labels', () => {
    expect(scoreLabel(95)).toBe('Excellent')
    expect(scoreLabel(80)).toBe('Good')
    expect(scoreLabel(60)).toBe('Fair')
    expect(scoreLabel(30)).toBe('Needs work')
  })
})

describe('scoreColor', () => {
  it('returns a token color class for every score', () => {
    expect(typeof scoreColor(100)).toBe('string')
    expect(typeof scoreColor(0)).toBe('string')
  })
})
