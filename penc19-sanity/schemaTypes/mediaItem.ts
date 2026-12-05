import {defineField, defineType} from 'sanity'

const localized = (name: string, title: string, type: 'string' | 'text' = 'string') =>
  defineField({
    name,
    title,
    type: 'object',
    fields: [
      defineField({name: 'fr', title: 'Français', type}),
      defineField({name: 'en', title: 'English', type}),
    ],
  })

/** "The artist in the media": articles, videos, audio, writings and books. */
export default defineType({
  name: 'mediaItem',
  title: 'Média',
  type: 'document',
  fields: [
    {...localized('title', 'Titre'), validation: (r) => r.required()},
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          {title: 'Article', value: 'article'},
          {title: 'Vidéo', value: 'video'},
          {title: 'Audio', value: 'audio'},
          {title: 'Écrits', value: 'writing'},
          {title: 'Livre', value: 'book'},
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'mediaLanguage',
      title: 'Langue du média',
      type: 'string',
      options: {list: [{title: 'Français', value: 'fr'}, {title: 'Anglais', value: 'en'}, {title: 'Wolof', value: 'wo'}]},
    }),
    localized('dateLabel', 'Date (texte affiché)'),
    localized('description', 'Contexte', 'text'),
    defineField({name: 'url', title: 'Lien', type: 'url', description: 'Article, vidéo ou page externe.'}),
    defineField({name: 'file', title: 'Ou fichier', type: 'file'}),
    defineField({name: 'credit', title: 'Crédit et droits', type: 'string', description: 'Auteur, éditeur, autorisation obtenue…'}),
    defineField({name: 'order', title: 'Ordre d’affichage', type: 'number'}),
  ],
  orderings: [{title: 'Ordre', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title.fr', subtitle: 'kind'}},
})
