import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { createParseProcessor } from '@nuxtjs/mdc/runtime'
import { parseDocument } from 'yaml'
import { entryPath, entrySchema, sourceUrl } from '../shared/schema.ts'

const markdown = await createParseProcessor({ highlight: false })

/** Inspect the same Markdown syntax Nuxt uses, before component rendering. */
interface MarkdownNode {
  type: string
  depth?: number
  url?: string
  value?: string
  attributes?: unknown
  children?: MarkdownNode[]
}

function checkBody(body: string, sourceCount: number, paths: Set<string>, prefix: string) {
  const issues: string[] = []
  const citations: number[] = []
  const headings: number[] = []
  const links: string[] = []
  const text: string[] = []
  const paragraphs: string[] = []

  function inspect(node: MarkdownNode): void {
    const start = text.length
    if (node.type === 'text' && node.value) text.push(node.value)
    if (node.type === 'heading' && node.depth) {
      headings.push(node.depth)
      if (node.depth === 1) issues.push('Remove the H1. The article layout renders the title.')
    }
    if (node.type === 'html' || node.type.endsWith('Component') || node.attributes) {
      issues.push('HTML, Vue and MDC components or attributes are not allowed')
    }
    if (node.url !== undefined) {
      const citation = /^#source-([1-9]\d*)$/.exec(node.url)
      if (citation) {
        const number = Number(citation[1])
        if (node.type !== 'link' || node.children?.length !== 1 || node.children[0]?.value !== citation[1] || number > sourceCount) {
          issues.push(`Invalid citation ${node.url}. Use [n](#source-n) with a matching source.`)
        } else {
          citations.push(number)
        }
      } else if (node.url.startsWith(prefix) && paths.has(node.url.slice(prefix.length))) {
        links.push(node.url.slice(prefix.length))
      } else if (!sourceUrl.safeParse(node.url).success) {
        issues.push(`Invalid link "${node.url}". Use HTTPS, an existing article in this language or a source anchor.`)
      }
    }
    node.children?.forEach(inspect)
    if (node.type === 'paragraph') paragraphs.push(text.slice(start).join(' '))
  }

  if (!body.trim()) issues.push('Article body is empty')
  inspect(markdown.parse(body))
  for (let number = 1; number <= sourceCount; number++) {
    if (!citations.includes(number)) issues.push(`Missing citation [${number}](#source-${number})`)
  }
  // A translated heading or first paragraph must not mask a copied article.
  const [intro, ...rest] = paragraphs
  return { issues, citations, headings, links: links.sort(), intro, body: (rest.length ? rest : text).join(' ') }
}

/** Ignore formatting and punctuation when checking for copied English prose. */
function normalizeCopy(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

/** Keys are file paths relative to content/. Collect all failures for one review. */
export function checkContent(files: ReadonlyMap<string, string>): string[] {
  const issues: string[] = []
  const titles = new Map<string, string>()
  const paths = new Set<string>()
  for (const filename of files.keys()) {
    const path = '/' + filename.replace(/^de\//, '').slice(0, -3)
    if (!filename.endsWith('.md') || !entryPath.test(path) || path.endsWith('/index')) {
      issues.push(`${filename}: expected [de/]<section>/<kebab-case-slug>.md, excluding index.md`)
      continue
    }
    paths.add(path)
  }

  if (!paths.size) issues.push('No articles found in content/')

  function inspectArticle(path: string, prefix: '' | '/de') {
    const filename = (prefix + path).slice(1) + '.md'
    const report = (message: string): void => { issues.push(`${filename}: ${message}`) }
    const raw = files.get(filename)?.replace(/\r\n/g, '\n')
    if (raw === undefined) {
      report('Missing ' + (prefix ? 'German' : 'English') + ' counterpart')
      return
    }
    const parts = raw.match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/)
    if (!parts) {
      report('Missing YAML frontmatter between --- lines')
      return
    }

    try {
      const document = parseDocument(parts[1] ?? '')
      const problems = [...document.errors, ...document.warnings]
      if (problems.length) {
        problems.forEach(problem => report(problem.message))
        return
      }
      const result = entrySchema.safeParse(document.toJS({ maxAliasCount: 0 }))
      if (!result.success) {
        for (const issue of result.error.issues) {
          report(`${issue.path.join('.') || 'frontmatter'}: ${issue.message}`)
        }
        return
      }

      const entry = result.data
      const title = prefix + ':' + entry.title.toLowerCase().replace(/\s+/g, ' ')
      if (titles.has(title)) report(`Duplicate title with ${titles.get(title)}`)
      titles.set(title, prefix + path)
      for (const related of entry.related) {
        if (related === path || !paths.has(related)) report(`Invalid related entry ${related}`)
      }
      const body = checkBody(parts[2] ?? '', entry.sources.length, paths, prefix)
      body.issues.forEach(report)
      const { title: articleTitle, description, summary, proposal, chart, sources, subject, date, related } = entry
      return {
        shared: {
          subject, date, related,
          proposal: proposal !== undefined,
          sources: sources.map(({ title, publisher, url }) => ({ title, publisher, url })),
          chart: chart && { unit: chart.unit, values: chart.rows.map(row => row.value) },
          citations: body.citations,
          headings: body.headings,
          links: body.links,
        },
        localized: {
          title: articleTitle, description, summary, proposal,
          chartTitle: chart?.title, chartNote: chart?.note,
          intro: body.intro, body: body.body,
        },
      }
    } catch (error) {
      report(error instanceof Error ? error.message : String(error))
    }
  }

  for (const path of paths) {
    const english = inspectArticle(path, '')
    const german = inspectArticle(path, '/de')
    if (!english || !german) continue

    for (const field of Object.keys(english.shared) as (keyof typeof english.shared)[]) {
      if (!isDeepStrictEqual(english.shared[field], german.shared[field])) {
        issues.push(`${path}: English and German articles disagree on ${field}`)
      }
    }
    for (const field of Object.keys(english.localized) as (keyof typeof english.localized)[]) {
      const original = normalizeCopy(english.localized[field] ?? '')
      if (/\p{L}/u.test(original) && original === normalizeCopy(german.localized[field] ?? '')) {
        issues.push(`${path}: untranslated ${field} in German article`)
      }
    }
  }
  return issues
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..', 'content')
  const files = new Map<string, string>()
  for (const item of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (item.isDirectory()) continue
    const filename = join(item.parentPath, item.name)
    if (!item.isFile()) throw new Error(`Expected a regular file at ${filename}`)
    files.set(relative(root, filename).split(sep).join('/'), readFileSync(filename, 'utf8'))
  }
  const issues = checkContent(files)
  if (issues.length) {
    console.error(issues.join('\n'))
    process.exitCode = 1
  } else {
    console.log(`Validated ${files.size} articles, source citations and related entries.`)
  }
}
