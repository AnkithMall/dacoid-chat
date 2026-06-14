import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ToolCallIntegrationKey extends Document {
  @Prop({ required: true })
  provider: string; // e.g., 'calcom'

  @Prop({ required: true })
  key: string;

  @Prop({ required: true })
  account: string;

  @Prop({ required: true })
  asst_id: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  name: string;

  @Prop()
  description: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ type: String })
  eventTypeId: string;
}

export const ToolCallIntegrationKeySchema = SchemaFactory.createForClass(ToolCallIntegrationKey); 