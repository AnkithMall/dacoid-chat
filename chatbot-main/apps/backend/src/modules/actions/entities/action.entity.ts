import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Action extends Document {
  @Prop({ required: true })
  asst_id: string;

  @Prop({ required: true })
  toolId: string;

  @Prop({ required: true })
  label: string;

  @Prop({ required: true })
  action_type: string;

  @Prop({ required: true })
  trigger: string;

  @Prop({
    type: [{ name: { type: String, required: true }, value: { type: String, required: true } }],
    required: true,
  })
  fields: { name: string; value: string }[];
}

export const ActionSchema = SchemaFactory.createForClass(Action);
