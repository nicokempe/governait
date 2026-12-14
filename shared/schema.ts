import { z } from 'zod'
import { sections, subjects } from './subjects.ts'

const text = z.string().trim().min(1)
export const entryPath = new RegExp(`^/(${Object.keys(sections).join('|')})/[a-z0-9]+(?:-[a-z0-9]+)*$`)
export const sourceUrl = z.string().url().regex(/^https:\/\/[^/\\\s][^\\\s]*$/i, 'Expected an HTTPS URL')

const source = z.object({
  title: text,
  publisher: text,
  url: sourceUrl,
  locator: text,
}).strict()

const chart = z.object({
  title: text,
  unit: z.enum(['€', 'people']),
  note: text,
  rows: z.array(z.object({
    label: text,
    value: z.number().finite().positive(),
  }).strict()).min(2).max(10),
}).strict()

/** Shared by the Nuxt collection and the pre-build validation of raw frontmatter. */
export const entrySchema = z.object({
  title: text,
  description: text,
  subject: z.string().refine(value => subjects.some(subject => subject.id === value), 'Unknown subject ID'),
  date: z.string().date(),
  summary: text,
  related: z.array(z.string().regex(entryPath, 'Expected a section and kebab-case slug')),
  sources: z.array(source).min(1),
  chart: chart.optional(),
  proposal: text.optional(),
}).strict()
