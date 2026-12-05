import {defineField, defineType} from 'sanity'
import {lstring, ltext} from './locale'

/** "The artist in the media": articles, videos, audio, writings and books. */
export default defineType({
  name: 'mediaItem',
  title: 'Média',
  type: 'document',
  fields: [
    lstring('title', 'Titre', {required: true}),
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
    lstring('dateLabel', 'Date (texte affiché)', {description: 'Ex. 2 juillet 2018 / 2 July 2018'}),
    ltext('description', 'Contexte'),
    defineField({name: 'url', title: 'Lien', type: 'url', description: 'Article, vidéo ou page externe.'}),
    defineField({name: 'file', title: 'Ou fichier', type: 'file'}),
    defineField({name: 'credit', title: 'Crédit et droits', type: 'string', description: 'Auteur, éditeur, autorisation obtenue…'}),
    defineField({name: 'order', title: 'Ordre d’affichage', type: 'number'}),
  ],
  orderings: [{title: 'Ordre', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {
    select: {fr: 'title.fr', en: 'title.en', kind: 'kind'},
    prepare: ({fr, en, kind}) => ({title: fr || en, subtitle: [kind, en ? null : 'EN manquant'].filter(Boolean).join(' · ')}),
  },
})
