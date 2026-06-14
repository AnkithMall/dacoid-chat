import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Date, Document } from 'mongoose';

@Schema({ timestamps: true })
export class FaqKnowledgeBase extends Document {
  @Prop({ required: true })
  asst_id: string;

  @Prop({ required: true })
  question: string;

  @Prop({ required: true })
  answer: string;
}

export const FaqKnowledgeBaseSchema =
  SchemaFactory.createForClass(FaqKnowledgeBase);
