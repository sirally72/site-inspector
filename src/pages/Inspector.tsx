import { useCallback, useState } from 'react'
import { Link } from 'wouter'
import type { InspectionResult } from '@/types'
import { Button } from '@/components/Button'
import {
  DEFAULT_SOURCE,
  EMPTY_RESULT,
  formatInspectedAt,
} from '@/types'
import {
  inspectHtml,
  countBySeverity,
  scoreColor,
  scoreLabel,
  severityColor,
} from '@/utils/inspector'

interface InspectorProps {
  result: InspectionResult | null
  onInspect: (result: InspectionResult) => void
}

export default function InspectorPage({ result, onInspect }: InspectorProps) {
  const [source, setSource] = useState(DEFAULT_SOURCE)
  const [inspecting, setInspecting] = useState(false)
  const [sourceError, setSourceError] = useState<string | null>(null)

  const handleInspect = useCallback(() => {
    if (!source.trim()) {
      setSourceError('Please paste some HTML to inspect.')
      return
    }
    setSourceError(null)
    setInspecting(true)
    try {
      onInspect(inspectHtml(source))
    } finally {
      setInspecting(false)
    }
  }, [source, onInspect])

  const handleLoadSample = useCallback(() => {
    setSource(DEFAULT_SOURCE)
    setSourceError(null)
  }, [])

  const handleReset = useCallback(() => {
    setSource(DEFAULT_SOURCE)
    setSourceError(null)
    onInspect({ ...EMPTY_RESULT, inspectedAt: '' })
  }, [onInspect])

  const totals = result ? countBySeverity(result.issues) : null

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Site Inspector</h1>
        <p className="text-token-text-secondary mt-1">
          Paste HTML markup to audit its structure, SEO, accessibility, and link quality —
          entirely client-side, nothing is sent anywhere.
        </p>
      </div>

      <div className="token-card">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-token-text mb-2">HTML Source</h3>
            <p className="text-xs text-token-text-secondary">
              Paste the markup you want audited.
            </p>
          </div>
          <div className="flex gap-3 sm:flex-shrink-0">
            <Button onClick={handleLoadSample} variant="secondary" size="sm" disabled={inspecting}>
              Load sample
            </Button>
            <Button
              onClick={handleInspect}
              variant="primary"
              disabled={inspecting || !source.trim()}
            >
              {inspecting ? 'Inspecting…' : 'Inspect HTML'}
            </Button>
          </div>
        </div>

        <textarea
          value={source}
          onChange={(e) => {
            setSource(e.target.value)
            setSourceError(null)
          }}
          className="input-field w-full min-h-[260px] font-mono text-xs p-4 mt-4"
          spellCheck={false}
          placeholder="Paste HTML here..."
        />

        {sourceError && (
          <div className="mt-3 p-3 rounded-lg bg-token-danger/10 border border-token-danger/30">
            <p className="text-sm text-token-danger">{sourceError}</p>
          </div>
        )}
      </div>

      {!result && (
        <div className="token-card text-center py-12">
          <p className="text-token-text-secondary">No inspection results yet.</p>
          <p className="text-sm text-token-text-secondary mt-2">
            Paste HTML above and run an inspection to see the audit report.
          </p>
        </div>
      )}

      {result && (
        <>
          <div className="token-card">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-token-text">Audit Report</h2>
                <p className="text-sm text-token-text-secondary mt-1">
                  Inspected {formatInspectedAt(result.inspectedAt)} •{' '}
                  {result.sourceLength.toLocaleString()} characters of markup
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`text-3xl font-bold ${scoreColor(result.score)}`}
                >
                  {result.score}
                </span>
                <p className="text-sm font-medium mt-1">{scoreLabel(result.score)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
              <div className="p-3 rounded-lg bg-token-surface-hover border border-token-border text-center">
                <div className="text-xs font-semibold text-token-text-secondary uppercase">Errors</div>
                <div className="text-xl font-bold text-token-danger">{totals!.errors}</div>
              </div>
              <div className="p-3 rounded-lg bg-token-surface-hover border border-token-border text-center">
                <div className="text-xs font-semibold text-token-text-secondary uppercase">Warnings</div>
                <div className="text-xl font-bold text-token-warning">{totals!.warnings}</div>
              </div>
              <div className="p-3 rounded-lg bg-token-surface-hover border border-token-border text-center">
                <div className="text-xs font-semibold text-token-text-secondary uppercase">Info</div>
                <div className="text-xl font-bold">{totals!.infos}</div>
              </div>
              <div className="p-3 rounded-lg bg-token-surface-hover border border-token-border text-center">
                <div className="text-xs font-semibold text-token-text-secondary uppercase">Headings</div>
                <div className="text-xl font-bold">{result.headings.length}</div>
              </div>
            </div>

            <div className="space-y-6">
              <section>
                <h3 className="text-sm font-semibold text-token-text mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-token-accent" /> Document Structure
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StructureRow label="Title" value={result.structure.title || '—'} />
                  <StructureRow
                    label="Meta description"
                    value={result.structure.metaDescription || '—'}
                  />
                  <StructureRow label="Character set" value={result.structure.charset || '—'} />
                  <StructureRow
                    label="Viewport"
                    value={result.structure.viewport || '—'}
                  />
                  <StructureRow label="Language" value={result.structure.lang || '—'} />
                  <StructureRow
                    label="Canonical link"
                    value={result.structure.hasCanonical ? 'Yes' : 'No'}
                  />
                  <StructureRow label="Word count" value={result.structure.wordCount.toLocaleString()} />
                  <StructureRow
                    label="Reading time"
                    value={`${result.structure.readingTimeMinutes} min`}
                  />
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-token-text mb-3">Heading Outline</h3>
                {result.headings.length === 0 ? (
                  <p className="text-sm text-token-text-secondary">No headings found.</p>
                ) : (
                  <ul className="space-y-2">
                    {result.headings.map((heading, index) => (
                      <li key={index} className="flex items-center gap-2 p-2 rounded-lg bg-token-surface-hover border border-token-border/50">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded text-xs font-bold ${scoreColor(100)}`}
                        >
                          h{heading.level}
                        </span>
                        <span className="text-sm truncate">{heading.text || '—'}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <h3 className="text-sm font-semibold text-token-text mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-token-accent" /> Images
                </h3>
                <div className="flex items-center gap-4 text-sm">
                  <span className="font-semibold">{result.images.total}</span>
                  <span className="text-token-text-secondary">image(s) found</span>
                  {result.images.missingAlt > 0 && (
                    <span className="inline-flex items-center gap-1 text-token-warning">
                      {result.images.missingAlt} missing alt text
                    </span>
                  )}
                </div>
                {result.images.details.length > 0 && (
                  <table className="w-full text-left border-collapse mt-3">
                    <thead>
                      <tr className="border-b border-token-border">
                        <th className="pb-2 text-xs font-semibold text-token-text-secondary">Src</th>
                        <th className="pb-2 text-xs font-semibold text-token-text-secondary">Alt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-token-border/50">
                      {result.images.details.map((image, index) => (
                        <tr key={index}>
                          <td className="py-2 text-xs text-token-text-secondary truncate max-w-[200px]">
                            {image.src || '—'}
                          </td>
                          <td className="py-2 text-xs">
                            {image.alt ? (
                              <span className="text-token-text">{image.alt}</span>
                            ) : (
                              <span className="text-token-danger">missing alt</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              <section>
                <h3 className="text-sm font-semibold text-token-text mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-token-accent" /> Links
                </h3>
                <div className="flex items-center gap-4 text-sm">
                  <span className="font-semibold">{result.links.total}</span>
                  <span className="text-token-text-secondary">link(s) found</span>
                  <span className="text-xs font-medium">{result.links.internal} internal</span>
                  <span className="text-xs font-medium">{result.links.external} external</span>
                </div>
                {result.links.issues.some((link) => link.issue) && (
                  <table className="w-full text-left border-collapse mt-3">
                    <thead>
                      <tr className="border-b border-token-border">
                        <th className="pb-2 text-xs font-semibold text-token-text-secondary">URL</th>
                        <th className="pb-2 text-xs font-semibold text-token-text-secondary">Issue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-token-border/50">
                      {result.links.issues
                        .filter((link) => link.issue)
                        .map((link, index) => (
                          <tr key={index}>
                            <td className="py-2 text-xs text-token-text-secondary truncate max-w-[260px]">
                              {link.url}
                            </td>
                            <td className="py-2 text-xs text-token-danger">{link.issue}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
              </section>

              <section>
                <h3 className="text-sm font-semibold text-token-text mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-token-accent" /> Issues
                </h3>
                {result.issues.length === 0 ? (
                  <p className="text-sm text-token-success">No issues found — well structured!</p>
                ) : (
                  <ul className="space-y-2">
                    {result.issues.map((issue, index) => (
                      <li key={index} className="p-3 rounded-lg border bg-token-surface flex items-start gap-3">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 mt-0.5 ${severityColor(issue.severity)}`}
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-xs font-bold uppercase ${severityColor(issue.severity)}`}>
                              {issue.severity}
                            </span>
                            <span className="text-xs text-token-text-secondary">{issue.code}</span>
                          </div>
                          <p className="text-sm text-token-text mt-1">{issue.message}</p>
                          {issue.context && (
                            <p className="text-xs text-token-text-secondary mt-1 truncate max-w-[420px]">
                              {issue.context}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="mt-6 flex gap-3">
              <Button onClick={handleReset} variant="secondary">
                Inspect another
              </Button>
              <Link
                href="/export"
                className="btn-primary px-5 py-2.5 text-sm text-center"
              >
                Save Report &rarr;
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

interface StructureRowProps {
  label: string
  value: string
}

function StructureRow({ label, value }: StructureRowProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-token-text-secondary">{label}</span>
      <span className="text-sm text-token-text truncate">{value}</span>
    </div>
  )
}
