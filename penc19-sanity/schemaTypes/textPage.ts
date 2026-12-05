import {defineField, defineType} from 'sanity'
import {lblock, lstring} from './locale'

/** Plain text pages: terms of use, privacy… Address: /fr/pages/<slug> and /en/pages/<slug>. */
export default defineType({
  name: 'textPage',
  title: 'Page de texte',
  type: 'document',
  fields: [
    lstring('title', 'Titre', {required: true}),
    defineField({
      name: 'slug',
      title: 'Adresse de la page',
      type: 'slug',
      options: {source: 'title.fr'},
      description: 'Les liens du pied de page utilisent « conditions » et « confidentialite ».',
      validation: (r) => r.required(),
    }),
    lblock('body', 'Texte', {required: true}),
  ],
  preview: {select: {title: 'title.fr', subtitle: 'slug.current'}},
})
