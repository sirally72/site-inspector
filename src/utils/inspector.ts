import type {
  Heading,
  ImageAudit,
  ImageCheck,
  InspectionResult,
  Issue,
  LinkAudit,
  LinkCheck,
  Severity,
} from '@/types'
import { EMPTY_RESULT, scoreColor, scoreLabel, severityColor } from '@/types'

const SEVERITY_WEIGHTS: Record<Severity, number> = {
  error: 15,
  warning: 7,
  info: 2,
}

const issue = (severity: Severity, code: string, message: string, context?: string): Issue => ({
  severity,
  code,
  message,
  ...(context ? { context } : {}),
})

const isExternalUrl = (url: string): boolean => {
  try {
    return new URL(url).protocol.startsWith('http')
  } catch {
    return false
  }
}

const trimText = (value: string): string => value.replace(/\s+/g, ' ').trim()

export const inspectHtml = (html: string): InspectionResult => {
  const result: InspectionResult = { ...EMPTY_RESULT, inspectedAt: new Date().toISOString() }
  result.sourceLength = html.length

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const issues: Issue[] = []

  // --- Document structure -------------------------------------------------
  const titleEl = doc.querySelector('title')
  const title = titleEl ? titleEl.textContent : null
  result.structure.title = title
  result.structure.titleLength = title ? title.length : 0

  if (!title) {
    issues.push(issue('error', 'missing-title', 'No <title> element found.'))
  } else if (title.length < 10) {
    issues.push(issue('warning', 'title-too-short', 'Page title is under 10 characters.'))
  } else if (title.length > 60) {
    issues.push(issue('warning', 'title-too-long', 'Page title is over 60 characters.'))
  }

  const metaDescEl = doc.querySelector('meta[name="description"]')
  const metaDescription = metaDescEl ? metaDescEl.getAttribute('content') : null
  result.structure.metaDescription = metaDescription
  result.structure.metaDescriptionLength = metaDescription ? metaDescription.length : 0

  if (!metaDescription) {
    issues.push(issue('warning', 'missing-meta-description', 'No meta description found.'))
  } else if (metaDescription.length > 160) {
    issues.push(
      issue('warning', 'meta-description-too-long', 'Meta description is over 160 characters.'),
    )
  }

  const charsetEl = doc.querySelector('meta[charset]')
  const charset = charsetEl ? charsetEl.getAttribute('charset') : null
  result.structure.charset = charset
  if (!charset) {
    const contentType = doc.querySelector('meta[http-equiv="Content-Type"]')
    if (!contentType) {
      issues.push(issue('warning', 'missing-charset', 'No character encoding declared.'))
    }
  }

  const viewportEl = doc.querySelector('meta[name="viewport"]')
  result.structure.viewport = viewportEl ? viewportEl.getAttribute('content') : null
  if (!viewportEl) {
    issues.push(
      issue(
        'error',
        'missing-viewport',
        'No viewport meta tag — page may not be mobile-friendly.',
      ),
    )
  }

  const htmlEl = doc.querySelector('html')
  result.structure.lang = htmlEl ? htmlEl.getAttribute('lang') : null
  if (!result.structure.lang) {
    issues.push(issue('warning', 'missing-lang', 'No language declared on the <html> element.'))
  }

  result.structure.hasCanonical = doc.querySelector('link[rel="canonical"]') !== null
  if (!result.structure.hasCanonical) {
    issues.push(issue('info', 'missing-canonical', 'No canonical link found.'))
  }

  const textContent = trimText(doc.body?.textContent || '')
  const words = textContent ? textContent.split(/\s+/).length : 0
  result.structure.wordCount = words
  result.structure.readingTimeMinutes = Math.max(1, Math.ceil(words / 200))

  // --- Headings -----------------------------------------------------------
  const headings: Heading[] = []
  let previousLevel: number | null = null
  doc.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((el) => {
    const level = Number(el.tagName.charAt(1)) as 1 | 2 | 3 | 4 | 5 | 6
    headings.push({ level, text: trimText(el.textContent || '') })
    if (previousLevel !== null && level > previousLevel + 1) {
      issues.push(
        issue(
          'info',
          'heading-skip',
          `Heading level jumps from h${previousLevel} to h${level} without intermediate levels.`,
          el.textContent || '',
        ),
      )
    }
    previousLevel = level
  })
  result.headings = headings

  const h1Count = headings.filter((h) => h.level === 1).length
  if (h1Count === 0) {
    issues.push(issue('error', 'missing-h1', 'No <h1> heading found on the page.'))
  } else if (h1Count > 1) {
    issues.push(
      issue('warning', 'multiple-h1', `Found ${h1Count} <h1> headings; use exactly one.`),
    )
  }

  // --- Images -------------------------------------------------------------
  const images: ImageCheck[] = []
  doc.querySelectorAll('img').forEach((img) => {
    images.push({
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt'),
    })
  })
  const missingAlt = images.filter(
    (img) => img.alt === null || img.alt.trim() === '',
  ).length
  result.images = {
    total: images.length,
    missingAlt,
    details: images,
  } as ImageAudit
  if (missingAlt > 0) {
    issues.push(
      issue(
        'warning',
        'images-missing-alt',
        `${missingAlt} of ${images.length} image(s) are missing alt text.`,
      ),
    )
  }

  // --- Links --------------------------------------------------------------
  const links: LinkCheck[] = []
  let internal = 0
  let external = 0
  doc.querySelectorAll('a[href]').forEach((a) => {
    const url = a.getAttribute('href') || ''
    const text = trimText(a.textContent || '')
    const ext = isExternalUrl(url)
    if (ext) external += 1
    else internal += 1
    const linkIssue: LinkCheck = { url, text, internal: !ext }
    if (!url.trim()) {
      linkIssue.issue = 'Empty href'
      issues.push(issue('error', 'empty-href', 'A link has an empty href attribute.'))
    } else if (!text) {
      linkIssue.issue = 'Missing anchor text'
      issues.push(issue('warning', 'link-no-text', 'A link has no visible anchor text.'))
    }
    links.push(linkIssue)
  })
  result.links = {
    total: links.length,
    internal,
    external,
    issues: links,
  } as LinkAudit

  // --- Duplicate IDs ------------------------------------------------------
  const ids: string[] = []
  doc.querySelectorAll('[id]').forEach((el) => ids.push(el.getAttribute('id')!))
  const seen = new Set<string>()
  const duplicates = ids.filter((id) => (seen.has(id) ? true : seen.add(id) || false))
  duplicates.forEach((id) => {
    issues.push(issue('warning', 'duplicate-id', `The id "${id}" is used more than once.`))
  })

  // --- Parser errors ------------------------------------------------------
  const parserErrors = doc.querySelector('parsererror')
  if (parserErrors) {
    issues.push(issue('info', 'markup-errors', 'The HTML markup contains parsing errors.'))
  }

  result.issues = issues

  // --- Score --------------------------------------------------------------
  let deductions = 0
  issues.forEach((currentIssue) => {
    deductions += SEVERITY_WEIGHTS[currentIssue.severity]
  })
  result.score = Math.max(0, Math.min(100, 100 - deductions))

  return result
}

export const countBySeverity = (issues: Issue[]): {
  errors: number
  warnings: number
  infos: number
} => {
  return issues.reduce(
    (totals, currentIssue) => {
      if (currentIssue.severity === 'error') totals.errors += 1
      else if (currentIssue.severity === 'warning') totals.warnings += 1
      else totals.infos += 1
      return totals
    },
    { errors: 0, warnings: 0, infos: 0 },
  )
}

export { severityColor, scoreColor, scoreLabel }
