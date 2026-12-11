export type Severity = 'error' | 'warning' | 'info'

export interface Heading {
  level: 1 | 2 | 3 | 4 | 5 | 6
  text: string
}

export interface LinkCheck {
  url: string
  text: string
  internal: boolean
  issue?: string
}

export interface ImageCheck {
  src: string | null
  alt: string | null
}

export interface Issue {
  severity: Severity
  code: string
  message: string
  context?: string
}

export interface DocumentStructure {
  title: string | null
  titleLength: number
  metaDescription: string | null
  metaDescriptionLength: number
  charset: string | null
  viewport: string | null
  lang: string | null
  hasCanonical: boolean
  wordCount: number
  readingTimeMinutes: number
}

export interface ImageAudit {
  total: number
  missingAlt: number
  details: ImageCheck[]
}

export interface LinkAudit {
  total: number
  internal: number
  external: number
  issues: LinkCheck[]
}

export interface InspectionResult {
  inspectedAt: string
  sourceLength: number
  structure: DocumentStructure
  headings: Heading[]
  images: ImageAudit
  links: LinkAudit
  issues: Issue[]
  score: number
}

export interface SeverityTotals {
  errors: number
  warnings: number
  infos: number
}

export const DEFAULT_SOURCE = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="A sample page for inspection" />
  <title>Sample Page</title>
  <link rel="canonical" href="https://example.com/" />
</head>
<body>
  <h1>Sample Page</h1>
  <p>This is a sample page used to demonstrate the Site Inspector.</p>
  <h2>What gets checked</h2>
  <ul>
    <li>Page title and meta description</li>
    <li>Heading structure (h1-h6)</li>
    <li>Image alt text</li>
    <li>Links and anchor text</li>
    <li>Language and character encoding</li>
  </ul>
  <img src="logo.svg" alt="Site logo" />
  <img src="photo.jpg" />
  <a href="/about">About</a>
  <a href="https://example.org/">External site</a>
  <a href="">Empty link</a>
</body>
</html>`

export const EMPTY_RESULT: InspectionResult = {
  inspectedAt: '',
  sourceLength: 0,
  structure: {
    title: null,
    titleLength: 0,
    metaDescription: null,
    metaDescriptionLength: 0,
    charset: null,
    viewport: null,
    lang: null,
    hasCanonical: false,
    wordCount: 0,
    readingTimeMinutes: 0,
  },
  headings: [],
  images: { total: 0, missingAlt: 0, details: [] },
  links: { total: 0, internal: 0, external: 0, issues: [] },
  issues: [],
  score: 100,
}

export const SEVERITY_LABEL: Record<Severity, string> = {
  error: 'Error',
  warning: 'Warning',
  info: 'Info',
}

export const severityColor = (severity: Severity): string => {
  switch (severity) {
    case 'error':
      return 'text-token-danger'
    case 'warning':
      return 'text-token-warning'
    default:
      return 'text-token-accent'
  }
}

export const scoreLabel = (score: number): string => {
  if (score >= 90) return 'Excellent'
  if (score >= 75) return 'Good'
  if (score >= 50) return 'Fair'
  return 'Needs work'
}

export const scoreColor = (score: number): string => {
  if (score >= 90) return 'text-token-success'
  if (score >= 75) return 'text-token-accent'
  if (score >= 50) return 'text-token-warning'
  return 'text-token-danger'
}

export const formatInspectedAt = (value: string): string => {
  if (!value) return ''
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
