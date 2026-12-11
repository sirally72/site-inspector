import type { InspectionResult } from '@/types'
import { Button } from '@/components/Button'
import { CopyButton } from '@/components/CopyButton'
import { Link } from 'wouter'

interface ExportProps {
  result: InspectionResult | null
}

export default function ExportPage({ result }: ExportProps) {
  if (!result) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-token-text">Export Report</h1>
          <p className="text-token-text-secondary mt-1">
            Run an inspection first to generate a report you can save or share.
          </p>
        </div>
        <div className="token-card text-center py-12">
          <p className="text-token-text-secondary">No inspection results yet.</p>
          <Link href="/" className="btn-primary mt-4 inline-block px-5 py-2.5 text-sm">
            Go to Inspector
          </Link>
        </div>
      </div>
    )
  }

  const json = JSON.stringify(result, null, 2)
  const fileName = `site-inspection-${result.inspectedAt.slice(0, 10)}.json`

  const handleDownload = () => {
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Export Report</h1>
        <p className="text-token-text-secondary mt-1">
          Save the audit results as JSON. All processing happens in your browser — no data leaves
          your computer.
        </p>
      </div>

      <div className="token-card max-w-4xl">
        <div className="flex flex-wrap gap-3">
          <CopyButton text={json} label="Copy JSON" />
          <Button onClick={handleDownload} variant="primary">
            Download {fileName}
          </Button>
          <Link href="/" className="btn-secondary px-5 py-2.5 text-sm">
            Back to Inspector
          </Link>
        </div>
        <p className="text-xs text-token-text-secondary">
          File: {fileName} &bull; {json.length.toLocaleString()} characters
        </p>
      </div>

      <div className="token-card max-w-4xl">
        <h3 className="text-sm font-semibold text-token-text mb-4">Report (JSON)</h3>
        <div className="relative">
          <textarea
            value={json}
            readOnly
            className="input-field w-full min-h-[400px] font-mono text-xs p-4"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}
