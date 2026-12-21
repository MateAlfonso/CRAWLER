import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { randomUUID } from 'node:crypto';
// import { Site } from '../../sites/schemas/site.schema';

export type AccountDocument = HydratedDocument<Account>;

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Account {
  // Id del usuario en Auth0 (`sub` del token). Sparse: las cuentas previas al login no lo tienen.
  @Prop({ type: String, unique: true, sparse: true })
  auth0Id?: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  // API Key que autoriza las búsquedas de esta cuenta.
  // Pasarolo a site/Organizacion.
  @Prop({ required: true, unique: true, default: () => randomUUID() })
  apiKey: string;

  // @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Site' }] })
  // sites: Site[];
}

export const AccountSchema = SchemaFactory.createForClass(Account);

// cambiar
AccountSchema.virtual('Sites', {
  ref: 'Site',
  localField: '_id',
  foreignField: 'accountId',
  justOne: false
});
