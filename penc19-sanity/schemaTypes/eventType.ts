import {defineType, defineField} from 'sanity'
import {lblock, limage, lstring, ltext} from './locale'

/** One event, in French and English. The address is the same in both languages. */
export default defineType({
  title: 'Événements',
  name: 'event',
  type: 'document',
  groups: [
    {name: 'main', title: 'Événement', default: true},
    {name: 'access', title: 'Accès et places'},
  ],
  fields: [
    lstring('title', 'Titre', {required: true, group: 'main'}),
    ltext('excerpt', 'Résumé', {group: 'main', description: 'Une ou deux phrases, affichées dans le programme et à la une.'}),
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
    lstring('location', 'Lieu', {group: 'main', description: 'Ex. Bibliothèque / Library'}),
    lstring('audience', 'Public', {group: 'main', description: 'Ex. dès 8 ans / from age 8'}),
    defineField({
      title: 'Adresse de la page',
      name: 'slug',
      type: 'slug',
      options: {source: 'title.fr', maxLength: 96},
      group: 'main',
      description: 'Générée à partir du titre français. Utilisée dans les deux langues.',
      validation: (r) => r.required(),
    }),
    limage('image', 'Image', {group: 'main'}),
    lblock('description', 'Description', {group: 'main'}),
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
  ],
  orderings: [{title: 'Date', name: 'date', by: [{field: 'startDate', direction: 'desc'}]}],
  preview: {
    select: {fr: 'title.fr', en: 'title.en', date: 'startDate', time: 'time', media: 'image'},
    prepare: ({fr, en, date, time, media}) => ({
      title: fr || en || 'Sans titre',
      subtitle: [date, time, en ? null : 'EN manquant'].filter(Boolean).join(' · '),
      media,
    }),
  },
})
