import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ApiKey extends Document {
  @Prop({ required: true, unique: true })
  key: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  accountId: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  name: string;

  @Prop()
  description: string;

  @Prop({ type: Date })
  expiresAt: Date;

  @Prop({ type: [String], default: [] })
  allowedDomains: string[];
}

export const ApiKeySchema = SchemaFactory.createForClass(ApiKey); 