/**
 * Merge each event's French and English documents into ONE document with
 * French and English side by side (title.fr / title.en …).
 *
 * Preview (changes nothing):
 *   npx sanity exec scripts/merge-event-translations.ts --with-user-token
 * Apply:
 *   npx sanity exec scripts/merge-event-translations.ts --with-user-token -- --apply
 *
 * The French document keeps its ID and address (slug); the English document
 * and the link between the two are deleted. Take a backup first:
 *   npx sanity dataset export production backup-before-merge.tar.gz
 */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-01-01'})
const APPLY = process.argv.includes('--apply')

type Old = Record<string, unknown> & {_id: string; _type: 'event'; language?: string; title?: unknown}
const LOCALIZED = ['title', 'excerpt', 'description', 'location', 'audience'] as const

const isLocalized = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v) && ('fr' in (v as object) || 'en' in (v as object))

/** Value of a field for one language, whether the field is old (plain) or new ({fr, en}). */
function valueFor(doc: Old | undefined, field: string, lang: 'fr' | 'en') {
  const v = doc?.[field]
  if (v === undefined || v === null || v === '') return undefined
  if (isLocalized(v)) return (v as Record<string, unknown>)[lang]
  return doc?.language === lang || (!doc?.language && lang === 'fr') ? v : undefined
}

function merge(fr: Old | undefined, en: Old | undefined) {
  const base = (fr ?? en)!
  const out: Record<string, unknown> = {...base}
  delete out.language
  delete out._rev
  delete out._createdAt
  delete out._updatedAt
  for (const f of LOCALIZED) {
    const v = {fr: valueFor(fr, f, 'fr') ?? (fr ? undefined : valueFor(en, f, 'fr')), en: valueFor(en, f, 'en') ?? valueFor(fr, f, 'en')}
    // An event that only existed in English: keep its text as the English version.
    if (!fr && en) {
      v.fr = undefined
      v.en = valueFor(en, f, 'en')
    }
    if (v.fr === undefined && v.en === undefined) delete out[f]
    else out[f] = {_type: f === 'description' ? 'localeBlock' : f === 'excerpt' ? 'localeText' : 'localeString', ...v}
  }
  // Image description: plain text → {fr, en}
  const image = out.image as Record<string, unknown> | undefined
  if (image && typeof image.alt === 'string') {
    const alt = image.alt
    image.alt = {_type: 'localeString', fr: fr ? alt : undefined, en: fr ? (en?.image as Record<string, unknown> | undefined)?.alt : alt}
  }
  // Fill details only the English document had.
  for (const k of ['image', 'startDate', 'time', 'slug', 'access', 'price', 'capacity']) if (out[k] === undefined && en?.[k] !== undefined) out[k] = en[k]
  return out
}

async function main() {
  const events = await client.fetch<Old[]>(`*[_type == "event" && !(_id in path("drafts.**"))]`)
  const drafts = await client.fetch<string[]>(`*[_type == "event" && _id in path("drafts.**")]._id`)
  const metas = await client.fetch<{_id: string; translations: {lang: string; ref: string}[]}[]>(
    `*[_type == "translation.metadata" && "event" in schemaTypes]{_id, "translations": translations[]{"lang": coalesce(language, _key), "ref": value._ref}}`,
  )
  const byId = new Map(events.map((e) => [e._id, e]))
  const used = new Set<string>()
  const tx = client.transaction()
  let count = 0

  const plan = (fr: Old | undefined, en: Old | undefined, metaId?: string) => {
    if (!fr && !en) return
    const merged = merge(fr, en)
    const base = (fr ?? en)!
    if (!fr?.language && !en?.language && isLocalized(base.title)) return // already merged
    count++
    const t = merged.title as {fr?: string; en?: string}
    console.log(`• ${t?.fr ?? '—'} | ${t?.en ?? '—'}  (${merged.startDate})  keep ${base._id}${en && fr ? `, delete ${en._id}` : ''}`)
    tx.createOrReplace(merged as never)
    if (fr && en) {
      tx.delete(en._id)
      if (drafts.includes(`drafts.${en._id}`)) tx.delete(`drafts.${en._id}`)
    }
    if (metaId) tx.delete(metaId)
  }

  for (const m of metas) {
    const fr = byId.get(m.translations.find((t) => t.lang === 'fr')?.ref ?? '')
    const en = byId.get(m.translations.find((t) => t.lang === 'en')?.ref ?? '')
    if (fr) used.add(fr._id)
    if (en) used.add(en._id)
    plan(fr, en, m._id)
  }
  for (const e of events) {
    if (used.has(e._id)) continue
    plan(e.language === 'en' ? undefined : e, e.language === 'en' ? e : undefined)
  }

  if (drafts.length) console.log(`\n⚠ ${drafts.length} unpublished draft(s) exist: publish or discard them first, or their changes may be lost.`)
  if (!count) return console.log('Nothing to merge.')
  if (!APPLY) return console.log(`\n${count} event(s) would be merged. Nothing changed. Run again with "-- --apply" to apply.`)
  await tx.commit()
  console.log(`\n✓ ${count} event(s) merged.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
