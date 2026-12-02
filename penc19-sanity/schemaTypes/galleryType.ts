import {defineType, defineField} from 'sanity'

export default defineType({
  title: 'Gallery',
  name: 'photo_gallery',
  type: 'document',
  fields: [
    defineField({
      title: 'Titre',
      name: 'title',
      type: 'string',
    }),
    defineField({
      title: 'Photos',
      name: 'photos',
      type: 'array',
      of: [
        {
          type: 'image',
        },
      ],
      options: {
        sortable: true, // Enable sorting
      },
    }),
    defineField({
      name: 'language',
      type: 'string',
      readOnly: true,
      hidden: true,
    }),
  ],
})
