/**
 * Fill the "Site content" documents with the text and photos the website
 * currently has built in, in French and English, so staff start from the real
 * content instead of empty forms.
 *
 * Only creates what doesn't exist yet: it never overwrites a document staff
 * have already edited.
 *
 * Preview:  npx sanity exec scripts/seed-site-content.ts --with-user-token
 * Apply:    npx sanity exec scripts/seed-site-content.ts --with-user-token -- --apply
 */
import {createReadStream} from 'node:fs'
import {basename, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import fr from '../../penc19-next-js/src/lib/dictionaries/fr'
import en from '../../penc19-next-js/src/lib/dictionaries/en'

const client = getCliClient({apiVersion: '2025-01-01'})
const APPLY = process.argv.includes('--apply')
const IMG_DIR = resolve(__dirname, '../../penc19-next-js/public/img')

const s = (f: string, e: string) => ({_type: 'localeString', fr: f, en: e})
const t = (f: string, e: string) => ({_type: 'localeText', fr: f, en: e})
let n = 0
const key = () => `k${(n++).toString(36)}`

const uploads = new Map<string, string>()
async function image(file: string, altFr: string, altEn: string, hotspot?: {x: number; y: number}) {
  if (!APPLY) return {_type: 'image', asset: {_type: 'reference', _ref: `(upload ${file})`}}
  if (!uploads.has(file)) {
    const asset = await client.assets.upload('image', createReadStream(resolve(IMG_DIR, file)), {filename: basename(file)})
    uploads.set(file, asset._id)
  }
  return {
    _type: 'image',
    asset: {_type: 'reference', _ref: uploads.get(file)},
    alt: s(altFr, altEn),
    ...(hotspot ? {hotspot: {_type: 'sanity.imageHotspot', x: hotspot.x, y: hotspot.y, width: 1, height: 1}} : {}),
  }
}

async function build() {
  const docs: Record<string, unknown>[] = []

  docs.push({
    _id: 'settings',
    _type: 'settings',
    phone: '+221 77 550 57 25',
    instagram: 'lebergerdeliledengor',
    address1: s('2ème Plage, Île de Ngor', '2nd Beach, Ngor Island'),
    address2: s('Dakar, Sénégal', 'Dakar, Senegal'),
    utilMessage: s(fr.util.message, en.util.message),
    freeStrong: s(fr.freebar.strong, en.freebar.strong),
    freeText: s(fr.freebar.text, en.freebar.text),
  })

  docs.push({
    _id: 'homePage',
    _type: 'homePage',
    slides: [
      {
        _key: key(),
        _type: 'slide',
        image: await image('artiste-boubou-bleu.jpg', fr.hero.intro.alt, en.hero.intro.alt, {x: 0.5, y: 0.35}),
        tone: 'red',
        when: s(fr.hero.intro.when, en.hero.intro.when),
        title: s(fr.hero.intro.title, en.hero.intro.title),
        text: t(fr.hero.intro.text, en.hero.intro.text),
        ctaLabel: s(fr.hero.intro.cta, en.hero.intro.cta),
        ctaLink: 'book',
        moreLabel: s(fr.hero.intro.more, en.hero.intro.more),
        moreLink: 'gallery',
      },
      {
        _key: key(),
        _type: 'slide',
        image: await image('ile-plage.jpg', fr.hero.island.alt, en.hero.island.alt, {x: 0.5, y: 0.53}),
        tone: 'blue',
        when: s(fr.hero.island.when, en.hero.island.when),
        title: s(fr.hero.island.title, en.hero.island.title),
        text: t(fr.hero.island.text, en.hero.island.text),
        ctaLabel: s(fr.hero.island.cta, en.hero.island.cta),
        ctaLink: 'visit',
      },
    ],
    featuredImage: await image('escalier-rouge.jpg', fr.programme.featured.alt, en.programme.featured.alt, {x: 0.5, y: 0.2}),
    featuredWhen: s(fr.programme.featured.when, en.programme.featured.when),
    featuredTitle: s(fr.programme.featured.title, en.programme.featured.title),
    featuredText: t(fr.programme.featured.text, en.programme.featured.text),
    featuredCta: s(fr.programme.featured.cta, en.programme.featured.cta),
  })

  docs.push({
    _id: 'worksPage',
    _type: 'worksPage',
    title: s(fr.works.title, en.works.title),
    note: s(fr.works.note, en.works.note),
    mediaTitle: s(fr.works.mediaTitle, en.works.mediaTitle),
    photos: await Promise.all(
      fr.works.photos.map(async (p, i) => ({
        _key: key(),
        _type: 'photo',
        image: await image(basename(p.src), p.alt, en.works.photos[i].alt),
        title: s(p.title, en.works.photos[i].title),
        text: s(p.text, en.works.photos[i].text),
      })),
    ),
  })

  docs.push({
    _id: 'visitPage',
    _type: 'visitPage',
    title: s(fr.visit.title, en.visit.title),
    lead: t(fr.visit.lead, en.visit.lead),
    image: await image('pirogues-ngor.jpg', fr.visit.figAlt, en.visit.figAlt, {x: 0.5, y: 0.66}),
    caption: s(fr.visit.figCaption, en.visit.figCaption),
    facts: fr.visit.facts.map(([dt, dd], i) => ({_key: key(), _type: 'fact', label: s(dt, en.visit.facts[i][0]), text: t(dd, en.visit.facts[i][1])})),
    faq: fr.visit.faq.map(([q, a], i) => ({_key: key(), _type: 'question', question: s(q, en.visit.faq[i][0]), answer: t(a, en.visit.faq[i][1])})),
  })

  docs.push({
    _id: 'galleryPage',
    _type: 'galleryPage',
    title: s(fr.gallery.title, en.gallery.title),
    paragraphs: (['p1', 'p2', 'p3'] as const).map((p) => ({_key: key(), ...t(fr.gallery[p], en.gallery[p])})),
    timelineTitle: s(fr.gallery.timeline, en.gallery.timeline),
    milestones: fr.gallery.milestones.map(([color, year, text], i) => ({_key: key(), _type: 'milestone', color, year, text: t(text, en.gallery.milestones[i][2])})),
    sources: t(fr.gallery.sources, en.gallery.sources),
    placeTitle: s(fr.gallery.placeTitle, en.gallery.placeTitle),
    place: fr.gallery.place.map(([b, x], i) => ({_key: key(), _type: 'space', title: s(b, en.gallery.place[i][0]), text: t(x, en.gallery.place[i][1])})),
  })

  docs.push({
    _id: 'supportPage',
    _type: 'supportPage',
    title: s(fr.support.title, en.support.title),
    text: t(fr.support.text, en.support.text),
    uses: fr.support.uses.map((u, i) => ({_key: key(), ...s(u, en.support.uses[i])})),
    image: await image('terrasse-ocean.jpg', fr.support.figAlt, en.support.figAlt, {x: 0.5, y: 0.66}),
  })

  docs.push({
    _id: 'collabPage',
    _type: 'collabPage',
    title: s(fr.collab.title, en.collab.title),
    text: t(fr.collab.text, en.collab.text),
    fine: t(fr.collab.fine, en.collab.fine),
    formats: fr.collab.formats.map(([b, x], i) => ({_key: key(), _type: 'format', title: s(b, en.collab.formats[i][0]), text: t(x, en.collab.formats[i][1])})),
  })

  // The two press articles from the design (add their links in the Studio).
  fr.works.fallback.slice(0, 2).forEach((m, i) =>
    docs.push({
      _id: `media-${i + 1}`,
      _type: 'mediaItem',
      title: s(m.title, en.works.fallback[i].title),
      kind: m.kind,
      mediaLanguage: m.lang,
      description: t(m.text, en.works.fallback[i].text),
      order: i + 1,
    }),
  )

  return docs
}

async function main() {
  const docs = await build()
  const existing = new Set(await client.fetch<string[]>(`*[_id in $ids]._id`, {ids: docs.map((d) => d._id as string)}))
  const todo = docs.filter((d) => !existing.has(d._id as string))
  docs.forEach((d) => console.log(`${existing.has(d._id as string) ? '= exists, skipped' : '+ create'}  ${d._id}`))
  if (!todo.length) return console.log('\nNothing to create.')
  if (!APPLY) return console.log(`\n${todo.length} document(s) would be created. Nothing changed. Run again with "-- --apply".`)
  const tx = client.transaction()
  todo.forEach((d) => tx.createIfNotExists(d as never))
  await tx.commit()
  console.log(`\n✓ ${todo.length} document(s) created.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
