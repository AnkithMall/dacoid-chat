import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class WebhookData {
  @Prop({ type: Object })
  payload: Record<string, any>;

  @Prop({ type: Object })
  headers: Record<string, any>;

  @Prop()
  ip: string;

  @Prop()
  timestamp: Date;
}

@Schema()
export class Webhook extends Document {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, unique: true })
  webhookId: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  fullUrl: string;

  @Prop({ type: WebhookData })
  webhookData: WebhookData;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const WebhookSchema = SchemaFactory.createForClass(Webhook); 