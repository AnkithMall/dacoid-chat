import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DomainWhitelistDocument = DomainWhitelist & Document;

@Schema({ timestamps: true })
export class DomainWhitelist {
  @Prop({ required: true, unique: true })
  domain: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, enum: ['pending', 'approved', 'rejected'], default: 'pending' })
  status: string;

  @Prop()
  reason?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const DomainWhitelistSchema = SchemaFactory.createForClass(DomainWhitelist); 