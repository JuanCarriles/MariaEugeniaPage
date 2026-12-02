import { objectTypes } from './objects';
import { documentTypes } from './documents';

export const schemaTypes = [...objectTypes, ...documentTypes];

/** Documentos únicos: tienen un ID fijo que el sitio espera encontrar. */
export const SINGLETONS = ['siteSettings', 'approachPage', 'contactPage'] as const;

/** Tipos que no se crean ni se borran desde el Studio (sus páginas existen en el código). */
export const LOCKED_TYPES = [...SINGLETONS, 'journeyStation'] as const;
