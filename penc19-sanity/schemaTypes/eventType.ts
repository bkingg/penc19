import {defineType, defineField} from 'sanity'

export default defineType({
  title: 'Événements',
  name: 'event',
  type: 'document',
  groups: [
    {name: 'main', title: 'Événement', default: true},
    {name: 'access', title: 'Accès et places'},
  ],
  fields: [
    defineField({title: 'Titre', name: 'title', type: 'string', group: 'main', validation: (r) => r.required()}),
    defineField({
      title: 'Résumé',
      name: 'excerpt',
      type: 'text',
      rows: 3,
      group: 'main',
      description: 'Une ou deux phrases, affichées dans le programme et à la une.',
    }),
    defineField({
      title: 'Date',
      name: 'startDate',
      type: 'date',
      options: {dateFormat: 'YYYY-MM-DD'},
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({
      title: 'Heure',
      name: 'time',
      type: 'string',
      group: 'main',
      description: 'Format 16:30',
      validation: (r) => r.regex(/^\d{1,2}:\d{2}$/, {name: 'heure'}).warning('Écrivez l’heure comme 16:30'),
    }),
    defineField({title: 'Lieu', name: 'location', type: 'string', group: 'main', description: 'Ex. Bibliothèque, Jardin, Galerie'}),
    defineField({title: 'Public', name: 'audience', type: 'string', group: 'main', description: 'Ex. dès 8 ans'}),
    defineField({
      title: 'Slug',
      name: 'slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      group: 'main',
      validation: (r) => r.required(),
    }),
    defineField({name: 'image', type: 'image', title: 'Image', options: {hotspot: true}, group: 'main', fields: [
      defineField({name: 'alt', type: 'string', title: 'Texte alternatif', description: 'Ce que montre l’image, pour les personnes qui ne la voient pas.'}),
    ]}),
    defineField({title: 'Description', name: 'description', type: 'array', of: [{type: 'block'}, {type: 'image'}], group: 'main'}),
    defineField({
      title: 'Type d’accès',
      name: 'access',
      type: 'string',
      group: 'access',
      initialValue: 'free',
      options: {
        list: [
          {title: 'Gratuit sur inscription', value: 'free'},
          {title: 'Payant', value: 'paid'},
          {title: 'Expérience premium (sur demande)', value: 'premium'},
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({
      title: 'Tarif',
      name: 'price',
      type: 'string',
      group: 'access',
      description: 'Ex. 5 000 FCFA. Laissez vide pour afficher « tarif fixé par la galerie ».',
      hidden: ({document}) => document?.access === 'free',
    }),
    defineField({
      title: 'Nombre de places',
      name: 'capacity',
      type: 'number',
      group: 'access',
      description: 'Laissez vide si le nombre n’est pas limité. Les places restantes sont calculées à partir des inscriptions.',
      validation: (r) => r.min(1).integer(),
    }),
    defineField({name: 'language', type: 'string', readOnly: true, hidden: true}),
  ],
  orderings: [{title: 'Date', name: 'date', by: [{field: 'startDate', direction: 'desc'}]}],
  preview: {
    select: {title: 'title', date: 'startDate', time: 'time', media: 'image', lang: 'language'},
    prepare: ({title, date, time, media, lang}) => ({
      title,
      subtitle: [date, time, lang?.toUpperCase()].filter(Boolean).join(' · '),
      media,
    }),
  },
})
