import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {documentInternationalization} from '@sanity/document-internationalization'
import {structure} from './structure'
import {SINGLETONS} from './schemaTypes/siteContent'

const singletonTypes = new Set<string>(SINGLETONS.map((s) => s.type))

export default defineConfig({
  name: 'default',
  title: 'Penc 1.9',

  projectId: 'wxunedzh',
  dataset: 'production',

  plugins: [
    structureTool({structure}),
    visionTool(),
    documentInternationalization({
      // Required configuration
      supportedLanguages: [
        {id: 'fr', title: 'French'},
        {id: 'en', title: 'English'},
      ],
      // Previous site's types only. New content keeps French and English side by side in one document.
      schemaTypes: ['page', 'menu', 'photo_gallery', 'siteSettings'],
    }),
  ],

  schema: {
    types: schemaTypes,
    // Site content documents exist once: they can't be created again from the "new" menu.
    templates: (templates) => templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },

  document: {
    // …nor duplicated or deleted.
    actions: (actions, {schemaType}) =>
      singletonTypes.has(schemaType)
        ? actions.filter(({action}) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : actions,
  },
})
