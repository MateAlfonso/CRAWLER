import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type CrawledDocumentDocument = HydratedDocument<CrawledDocument>;

// Un elemento del array que devolvió `extract` para una página.
@Schema({ collection: 'documents', minimize: false })
export class CrawledDocument {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Snapshot', required: true, index: true })
  snapshotId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true, index: true })
  siteId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true })
  accountId: Types.ObjectId;

  @Prop({ required: true })
  url: string;

  // Forma libre: los campos los decide el script de cada sitio.
  @Prop({ type: mongoose.Schema.Types.Mixed, required: true })
  data: Record<string, unknown>;
}

export const CrawledDocumentSchema = SchemaFactory.createForClass(CrawledDocument);

// `$**` indexa todos los campos de texto, porque los de `data` no se conocen de
// antemano. Con accountId adelante, cada búsqueda recorre solo lo de esa cuenta.
CrawledDocumentSchema.index(
  { accountId: 1, '$**': 'text' },
  {
    name: 'document_text',
    default_language: 'none',
    // Por defecto Mongo lee el idioma de un campo `language`; si un script
    // extrae uno con otro formato (ej: "es-AR"), el insert fallaría.
    language_override: '_textLanguage',
  },
);
