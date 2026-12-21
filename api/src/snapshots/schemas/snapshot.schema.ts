import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';

export type SnapshotDocument = HydratedDocument<Snapshot>;

export const SNAPSHOT_STATUSES = ['running', 'done', 'failed'] as const;
export type SnapshotStatus = (typeof SNAPSHOT_STATUSES)[number];

// Una "foto": el resultado de una corrida del crawler sobre un sitio.
@Schema()
export class Snapshot {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true })
  siteId: Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true })
  accountId: Types.ObjectId;

  @Prop({ type: String, enum: SNAPSHOT_STATUSES, default: 'running' })
  status: SnapshotStatus;

  @Prop({ type: Date, required: true })
  startedAt: Date;

  @Prop({ type: Date })
  finishedAt?: Date;

  // Última señal de vida de una corrida en curso.
  @Prop({ type: Date })
  lastActivityAt?: Date;

  // La corrida se cortó por el tope de páginas o de tiempo.
  @Prop({ default: false })
  limitReached: boolean;

  @Prop({ default: 0 })
  pagesVisited: number;

  @Prop({ default: 0 })
  documentCount: number;

  // Motivo por el que falló la corrida completa.
  @Prop({ type: String })
  error?: string;

  // Páginas que fallaron sin cortar la corrida.
  @Prop({ type: [{ url: String, message: String, _id: false }] })
  pageErrors: { url: string; message: string }[];
}

export const SnapshotSchema = SchemaFactory.createForClass(Snapshot);
SnapshotSchema.index({ siteId: 1, startedAt: -1 });
