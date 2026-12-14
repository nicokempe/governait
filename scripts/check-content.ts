import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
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

function checkBody(body: string, sourceCount: number, paths: Set<string>): string[] {
  const issues: string[] = []
  const cited = new Set<number>()

  function inspect(node: MarkdownNode): void {
    if (node.type === 'heading' && node.depth === 1) {
      issues.push('Remove the H1. The article layout renders the title.')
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
          cited.add(number)
        }
      } else if (!paths.has(node.url) && !sourceUrl.safeParse(node.url).success) {
        issues.push(`Invalid link "${node.url}". Use HTTPS, an existing entry path or a source anchor.`)
      }
    }
    node.children?.forEach(inspect)
  }

  if (!body.trim()) issues.push('Article body is empty')
  inspect(markdown.parse(body))
  for (let number = 1; number <= sourceCount; number++) {
    if (!cited.has(number)) issues.push(`Missing citation [${number}](#source-${number})`)
  }
  return issues
}

/** Keys are file paths relative to content/. Collect all failures for one review. */
export function checkContent(files: ReadonlyMap<string, string>): string[] {
  const issues: string[] = []
  const titles = new Map<string, string>()
  const paths = new Set<string>()
  for (const filename of files.keys()) {
    const path = '/' + filename.slice(0, -3)
    if (!filename.endsWith('.md') || !entryPath.test(path) || path.endsWith('/index')) {
      issues.push(`${filename}: expected <section>/<kebab-case-slug>.md, excluding index.md`)
      continue
    }
    paths.add(path)
  }

  if (!paths.size) issues.push('No articles found in content/')
  for (const path of paths) {
    const filename = path.slice(1) + '.md'
    const report = (message: string): void => { issues.push(`${filename}: ${message}`) }
    const raw = files.get(filename)?.replace(/\r\n/g, '\n')
    const parts = raw?.match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/)
    if (!parts) {
      report('Missing YAML frontmatter between --- lines')
      continue
    }

    try {
      const document = parseDocument(parts[1] ?? '')
      const problems = [...document.errors, ...document.warnings]
      if (problems.length) {
        problems.forEach(problem => report(problem.message))
        continue
      }
      const result = entrySchema.safeParse(document.toJS({ maxAliasCount: 0 }))
      if (!result.success) {
        for (const issue of result.error.issues) {
          report(`${issue.path.join('.') || 'frontmatter'}: ${issue.message}`)
        }
        continue
      }

      const entry = result.data
      const title = entry.title.toLowerCase().replace(/\s+/g, ' ')
      if (titles.has(title)) report(`Duplicate title with ${titles.get(title)}`)
      titles.set(title, path)
      for (const related of entry.related) {
        if (related === path || !paths.has(related)) report(`Invalid related entry ${related}`)
      }
      checkBody(parts[2] ?? '', entry.sources.length, paths).forEach(report)
    } catch (error) {
      report(error instanceof Error ? error.message : String(error))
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
