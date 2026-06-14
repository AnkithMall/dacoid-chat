// src/bot-settings/schemas/bot-settings.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class BotSettings extends Document {
  @Prop({ required: true })
  asst_id: string;

  @Prop()
  agentPhoto: string;

  @Prop({ required: true })
  agentName: string;

  @Prop()
  agentRole: string;

  @Prop()
  companyLogo: string;

  @Prop()
  companyName: string;

  @Prop({ required: true })
  colorTheme: string;

  @Prop({ required: true })
  account: string;

  @Prop()
  agents:[{
    id:string,
    name:string,
    role:string
  }]
}

export const BotSettingsSchema = SchemaFactory.createForClass(BotSettings);

