/**
 * Menú del Studio: ordenado como lo piensa la doctora, no por tipo técnico.
 */
import type { StructureResolver } from 'sanity/structure';
import CogIcon from '@sanity/icons/Cog';
import BulbOutlineIcon from '@sanity/icons/BulbOutline';
import EnvelopeIcon from '@sanity/icons/Envelope';
import MarkerIcon from '@sanity/icons/Marker';
import PinIcon from '@sanity/icons/Pin';

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string, icon: typeof CogIcon) =>
  S.listItem().title(title).id(type).icon(icon).child(S.document().schemaType(type).documentId(type).title(title));

const ordered = (S: Parameters<StructureResolver>[0], type: string, title: string, field = 'order') =>
  S.documentTypeListItem(type).title(title).child(
    S.documentTypeList(type).title(title).defaultOrdering([{ field, direction: field === 'publishedAt' ? 'desc' : 'asc' }]),
  );

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Contenido')
    .items([
      singleton(S, 'siteSettings', 'Configuración del sitio', CogIcon),
      S.divider(),
      S.listItem()
        .title('Recorrido')
        .icon(MarkerIcon)
        .child(
          S.list()
            .title('Recorrido')
            .items([
              S.listItem()
                .title('Estaciones')
                .child(
                  S.documentList()
                    .title('Estaciones')
                    .schemaType('journeyStation')
                    .filter('_type == "journeyStation" && kind == "station"')
                    .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                ),
              S.listItem()
                .title('Islas del mapa (páginas)')
                .child(
                  S.documentList()
                    .title('Islas del mapa')
                    .schemaType('journeyStation')
                    // las islas de cada tratamiento se arman solas en el sitio: las viejas no se muestran
                    .filter('_type == "journeyStation" && kind == "page" && !string::startsWith(path, "/tratamientos/")'),
                ),
            ]),
        ),
      ordered(S, 'symptom', 'Cómo te sentís (burbujas)'),
      ordered(S, 'treatment', 'Tratamientos'),
      S.divider(),
      ordered(S, 'post', 'Notas del blog', 'publishedAt'),
      S.documentTypeListItem('category').title('Categorías del blog'),
      S.divider(),
      S.listItem()
        .title('Dónde atiendo')
        .icon(PinIcon)
        .child(
          S.list()
            .title('Dónde atiendo')
            .items([ordered(S, 'location', 'Consultorios'), ordered(S, 'insurance', 'Obras sociales')]),
        ),
      ordered(S, 'credential', 'Formación'),
      S.documentTypeListItem('testimonial').title('Testimonios'),
      S.divider(),
      singleton(S, 'approachPage', 'Abordaje integral', BulbOutlineIcon),
      singleton(S, 'contactPage', 'Textos de contacto', EnvelopeIcon),
      S.documentTypeListItem('legalPage').title('Textos legales'),
    ]);
