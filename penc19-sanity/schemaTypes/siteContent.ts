import {defineArrayMember, defineField, defineType} from 'sanity'
import {limage, lstring, ltext} from './locale'

/**
 * "Site content": one document per page section, each in French and English.
 * Any field left empty falls back to the text built into the website.
 */

const item = (name: string, title: string, fields: ReturnType<typeof defineField>[], previewField = 'title.fr') =>
  defineArrayMember({
    name,
    title,
    type: 'object',
    fields,
    preview: {select: {title: previewField}},
  })

export const settingsType = defineType({
  name: 'settings',
  title: 'Coordonnées et bandeaux',
  type: 'document',
  fields: [
    defineField({name: 'phone', title: 'Téléphone et WhatsApp', type: 'string', description: 'Format +221 77 550 57 25'}),
    defineField({name: 'email', title: 'E-mail public', type: 'string'}),
    defineField({name: 'instagram', title: 'Compte Instagram', type: 'string', description: 'Sans @, ex. lebergerdeliledengor'}),
    lstring('address1', 'Adresse, ligne 1'),
    lstring('address2', 'Adresse, ligne 2'),
    lstring('utilMessage', 'Message du bandeau noir (haut de page)'),
    lstring('freeStrong', 'Bandeau jaune : phrase en gras'),
    lstring('freeText', 'Bandeau jaune : suite'),
  ],
  preview: {prepare: () => ({title: 'Coordonnées et bandeaux'})},
})

const LINKS = [
  {title: 'Réserver une visite (formulaire)', value: 'book'},
  {title: 'Page Visiter', value: 'visit'},
  {title: 'Programme', value: 'programme'},
  {title: 'La galerie', value: 'gallery'},
  {title: 'Œuvres & médias', value: 'works'},
  {title: 'Soutenir', value: 'support'},
  {title: 'Collaborer', value: 'collab'},
]

export const homePage = defineType({
  name: 'homePage',
  title: 'Accueil',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Carrousel', default: true},
    {name: 'featured', title: 'Exposition permanente'},
  ],
  fields: [
    defineField({
      name: 'slides',
      title: 'Diapositives du carrousel',
      type: 'array',
      group: 'hero',
      description: 'Le prochain événement du programme s’ajoute automatiquement à la fin.',
      of: [
        item('slide', 'Diapositive', [
          limage('image', 'Photo'),
          defineField({
            name: 'tone',
            title: 'Couleur du panneau',
            type: 'string',
            initialValue: 'red',
            options: {list: [{title: 'Rouge', value: 'red'}, {title: 'Bleu', value: 'blue'}, {title: 'Noir', value: 'dark'}], layout: 'radio'},
          }),
          lstring('when', 'Petite ligne au-dessus du titre'),
          lstring('title', 'Titre', {required: true}),
          ltext('text', 'Texte'),
          lstring('ctaLabel', 'Bouton'),
          defineField({name: 'ctaLink', title: 'Le bouton mène à', type: 'string', options: {list: LINKS}}),
          lstring('moreLabel', 'Lien secondaire (facultatif)'),
          defineField({name: 'moreLink', title: 'Le lien secondaire mène à', type: 'string', options: {list: LINKS}}),
        ]),
      ],
    }),
    limage('featuredImage', 'Photo', {group: 'featured'}),
    lstring('featuredWhen', 'Petite ligne', {group: 'featured'}),
    lstring('featuredTitle', 'Titre', {group: 'featured'}),
    ltext('featuredText', 'Texte', {group: 'featured'}),
    lstring('featuredCta', 'Bouton', {group: 'featured'}),
  ],
  preview: {prepare: () => ({title: 'Accueil'})},
})

export const worksPage = defineType({
  name: 'worksPage',
  title: 'Œuvres & médias',
  type: 'document',
  fields: [
    lstring('title', 'Titre'),
    lstring('note', 'Sous-titre'),
    defineField({
      name: 'photos',
      title: 'Photos du bandeau',
      type: 'array',
      of: [item('photo', 'Photo', [limage('image', 'Photo'), lstring('title', 'Titre'), lstring('text', 'Légende')])],
    }),
    lstring('mediaTitle', 'Titre de la partie médias'),
  ],
  preview: {prepare: () => ({title: 'Œuvres & médias'})},
})

export const visitPage = defineType({
  name: 'visitPage',
  title: 'Visiter',
  type: 'document',
  fields: [
    lstring('title', 'Titre'),
    ltext('lead', 'Introduction'),
    limage('image', 'Photo'),
    lstring('caption', 'Légende de la photo'),
    defineField({
      name: 'facts',
      title: 'Informations pratiques',
      type: 'array',
      description: 'Adresse, accès, durée… Le téléphone est ajouté automatiquement à la fin.',
      of: [item('fact', 'Information', [lstring('label', 'Intitulé'), ltext('text', 'Texte')], 'label.fr')],
    }),
    defineField({
      name: 'faq',
      title: 'Questions fréquentes',
      type: 'array',
      of: [item('question', 'Question', [lstring('question', 'Question'), ltext('answer', 'Réponse')], 'question.fr')],
    }),
  ],
  preview: {prepare: () => ({title: 'Visiter'})},
})

export const galleryPage = defineType({
  name: 'galleryPage',
  title: 'La galerie',
  type: 'document',
  groups: [
    {name: 'story', title: 'Histoire', default: true},
    {name: 'timeline', title: 'Frise'},
    {name: 'place', title: 'Le lieu'},
  ],
  fields: [
    lstring('title', 'Titre', {group: 'story'}),
    defineField({
      name: 'paragraphs',
      title: 'Paragraphes',
      type: 'array',
      group: 'story',
      of: [defineArrayMember({type: 'localeText'})],
    }),
    lstring('timelineTitle', 'Titre de la frise', {group: 'timeline'}),
    defineField({
      name: 'milestones',
      title: 'Dates',
      type: 'array',
      group: 'timeline',
      of: [
        item(
          'milestone',
          'Date',
          [
            defineField({name: 'year', title: 'Année', type: 'string'}),
            defineField({
              name: 'color',
              title: 'Période',
              type: 'string',
              options: {
                list: [
                  {title: 'Ingénieur (bleu)', value: '#0b3d91'},
                  {title: 'Peintre (jaune)', value: '#f6c21c'},
                  {title: 'Pénc 1.9 (rouge)', value: '#c8231b'},
                  {title: 'Après (noir)', value: '#121418'},
                ],
              },
            }),
            ltext('text', 'Texte'),
          ],
          'year',
        ),
      ],
    }),
    ltext('sources', 'Sources', {group: 'timeline'}),
    lstring('placeTitle', 'Titre « Le lieu »', {group: 'place'}),
    defineField({
      name: 'place',
      title: 'Espaces',
      type: 'array',
      group: 'place',
      of: [item('space', 'Espace', [lstring('title', 'Nom'), ltext('text', 'Texte')])],
    }),
  ],
  preview: {prepare: () => ({title: 'La galerie'})},
})

export const supportPage = defineType({
  name: 'supportPage',
  title: 'Soutenir',
  type: 'document',
  fields: [
    lstring('title', 'Titre'),
    ltext('text', 'Texte'),
    defineField({name: 'uses', title: 'Ce que la contribution fait vivre', type: 'array', of: [defineArrayMember({type: 'localeString'})]}),
    limage('image', 'Photo'),
  ],
  preview: {prepare: () => ({title: 'Soutenir'})},
})

export const collabPage = defineType({
  name: 'collabPage',
  title: 'Collaborer',
  type: 'document',
  fields: [
    lstring('title', 'Titre'),
    ltext('text', 'Texte'),
    ltext('fine', 'Note (délai de réponse…)'),
    defineField({
      name: 'formats',
      title: 'Formats de collaboration',
      type: 'array',
      description: 'Aussi proposés dans la liste du formulaire.',
      of: [item('format', 'Format', [lstring('title', 'Nom'), ltext('text', 'Texte')])],
    }),
  ],
  preview: {prepare: () => ({title: 'Collaborer'})},
})

/** Document types that exist once each, with a fixed ID. */
export const SINGLETONS = [
  {type: 'settings', title: 'Coordonnées et bandeaux'},
  {type: 'homePage', title: 'Accueil'},
  {type: 'visitPage', title: 'Visiter'},
  {type: 'worksPage', title: 'Œuvres & médias'},
  {type: 'galleryPage', title: 'La galerie'},
  {type: 'supportPage', title: 'Soutenir'},
  {type: 'collabPage', title: 'Collaborer'},
] as const
