import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument, Types } from 'mongoose';


export type SiteDocument = HydratedDocument<Site>;

@Schema({ timestamps: true })
export class Site {
    @Prop({ required: true })
    name: string;
    
    @Prop({ required: true, unique: true })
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

    /*  Por si la API Key se genera por site y no por cuenta, 
    se puede descomentar esta parte y eliminar la apiKey de Account.
    @Prop({ required: true, unique: true, default: () => randomUUID() })
    apiKey: string;
    */  
}

export const SiteSchema = SchemaFactory.createForClass(Site);
