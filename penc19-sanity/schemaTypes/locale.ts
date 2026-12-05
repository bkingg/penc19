import {defineField, defineType, type Rule} from 'sanity'

/**
 * French and English side by side in the same field.
 * Stored as {fr: …, en: …}. French is the reference language; a missing
 * English translation shows a warning (it never blocks publishing).
 */

export const LANGUAGES = [
  {id: 'fr', title: 'Français'},
  {id: 'en', title: 'English'},
] as const

function localeType(name: string, title: string, type: 'string' | 'text') {
  return defineType({
    name,
    title,
    type: 'object',
    options: {columns: 2},
    fields: LANGUAGES.map((l) =>
      defineField({
        name: l.id,
        title: l.title,
        type,
        ...(type === 'text' ? {rows: 3} : {}),
      }),
    ),
  })
}

export const localeString = localeType('localeString', 'Texte', 'string')
export const localeText = localeType('localeText', 'Paragraphe', 'text')

export const localeBlock = defineType({
  name: 'localeBlock',
  title: 'Texte riche',
  type: 'object',
  fields: LANGUAGES.map((l) =>
    defineField({name: l.id, title: l.title, type: 'array', of: [{type: 'block'}, {type: 'image'}]}),
  ),
})

const filled = (v: unknown) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : !!v)

/** Validation for a localized field: French required (if `required`), English recommended. */
export function localeRule(required = false) {
  return (rule: Rule) =>
    rule.custom((value: Record<string, unknown> | undefined) => {
      if (required && !filled(value?.fr)) return 'Le texte en français est obligatoire.'
      if (filled(value?.fr) && !filled(value?.en)) return {message: 'Traduction anglaise manquante.', level: 'warning'} as never
      return true
    })
}

/** Shortcuts for schemas. */
export const lstring = (name: string, title: string, opts: {required?: boolean; description?: string; group?: string} = {}) =>
  defineField({name, title, type: 'localeString', description: opts.description, group: opts.group, validation: localeRule(opts.required)})

export const ltext = (name: string, title: string, opts: {required?: boolean; description?: string; group?: string} = {}) =>
  defineField({name, title, type: 'localeText', description: opts.description, group: opts.group, validation: localeRule(opts.required)})

export const lblock = (name: string, title: string, opts: {required?: boolean; description?: string; group?: string} = {}) =>
  defineField({name, title, type: 'localeBlock', description: opts.description, group: opts.group, validation: localeRule(opts.required)})

/** Image with a translated description for screen readers. */
export const limage = (name: string, title: string, opts: {description?: string; group?: string} = {}) =>
  defineField({
    name,
    title,
    type: 'image',
    description: opts.description,
    group: opts.group,
    options: {hotspot: true},
    fields: [lstring('alt', 'Description de l’image', {description: 'Ce que montre l’image, pour les personnes qui ne la voient pas.'})],
  })
