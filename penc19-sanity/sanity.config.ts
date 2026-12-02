import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {documentInternationalization} from '@sanity/document-internationalization'

export default defineConfig({
  name: 'default',
  title: 'Penc 1.9',

  projectId: 'wxunedzh',
  dataset: 'production',

  plugins: [
    structureTool(),
    visionTool(),
    documentInternationalization({
      // Required configuration
      supportedLanguages: [
        {id: 'fr', title: 'French'},
        {id: 'en', title: 'English'},
      ],
      schemaTypes: ['event', 'page', 'menu', 'photo_gallery', 'siteSettings'], // List of document types to internationalize
    }),
  ],

  schema: {
    types: schemaTypes,
  },
})
