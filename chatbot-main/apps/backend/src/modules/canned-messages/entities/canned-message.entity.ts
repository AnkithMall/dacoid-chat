import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class CannedMessage extends Document {
  @Prop({ required: true, unique: true })
  triggerText: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;

  @Prop({ required: true })
  account: string;
}

export const CannedMessageSchema = SchemaFactory.createForClass(CannedMessage);