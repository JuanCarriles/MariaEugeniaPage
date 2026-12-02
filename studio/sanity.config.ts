import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { esESLocale } from '@sanity/locale-es-es';
import { schemaTypes, LOCKED_TYPES } from './schemaTypes';
import { structure } from './structure';

const locked = new Set<string>(LOCKED_TYPES);

export default defineConfig({
  name: 'default',
  title: 'Dra. Moyano · Contenido',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'falta-project-id',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({ structure }), esESLocale()],
  schema: {
    types: schemaTypes,
    // Las estaciones y los documentos únicos no aparecen en "Crear nuevo".
    templates: (templates) => templates.filter(({ schemaType }) => !locked.has(schemaType)),
  },
  document: {
    // Ni borrar ni duplicar lo que el sitio necesita para funcionar.
    actions: (actions, { schemaType }) =>
      locked.has(schemaType)
        ? actions.filter(({ action }) => action && !['unpublish', 'delete', 'duplicate'].includes(action))
        : actions,
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === 'global' ? prev.filter((t) => !locked.has(t.templateId)) : prev,
  },
});
