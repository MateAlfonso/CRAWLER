import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';


export type SiteDocument = HydratedDocument<Site>;

@Schema({ timestamps: true })
export class Site {
    @Prop({ required: true })
    name: string;
    
    @Prop({ required: true })
    url: string;

    @Prop({ required: true})
    depth: number;

    @Prop({ required: true})
    frequency: number;

    @Prop({ required: true})
    extractionScript: string;

    @Prop({ required: false})
    pageResolverScript?: string;

    @Prop({ required: true})
    active:boolean;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true })
    accountId: Types.ObjectId;

    // Próxima visita. El crawler toma los sitios activos con esta fecha vencida.
    @Prop({ type: Date, default: () => new Date() })
    nextRunAt: Date;

    // Última foto completa: es la que usa la búsqueda.
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Snapshot' })
    lastSnapshotId?: Types.ObjectId;

    /*  Por si la API Key se genera por site y no por cuenta, 
    se puede descomentar esta parte y eliminar la apiKey de Account.
    @Prop({ required: true, unique: true, default: () => randomUUID() })
    apiKey: string;
    */  
}

export const SiteSchema = SchemaFactory.createForClass(Site);

// Dos cuentas pueden registrar el mismo sitio; una misma cuenta, no.
SiteSchema.index({ accountId: 1, url: 1 }, { unique: true });
SiteSchema.index({ nextRunAt: 1 });
