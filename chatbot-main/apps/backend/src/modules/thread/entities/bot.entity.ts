import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Bot extends Document {
  @Prop({ required: true })
  account: string;

  @Prop({ required: true })
  asst_id: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop()
  botModel: string;

  @Prop({ required: true, enum: ['openai', 'gemini', 'azure'] })
  provider: string;

  @Prop([
    {
      name: String,
      function_type: String,
      fields: { type: Object },
      description: String,
      variables: [{ variableName: String, variableDescription: String }],
    },
  ])
  functions: Array<{
    name: string;
    function_type: string;
    fields: { [key: string]: any };
    description: string;
    variables: Array<{ variableName: string; variableDescription: string }>;
  }>;

  @Prop()
  firstMessage: string;

  @Prop([{ suggestion: String }])
  suggestions: Array<{ suggestion: string }>;

  @Prop({ type: Date, default: Date.now }) // Set creation_date to current date by default
  creation_date: Date;

  @Prop({ type: Date, default: Date.now }) // Set last_updated to current date by default
  last_updated: Date;

  @Prop([{ tool_name: String, tool_detail: { type: Object } }])
  tools: Array<{ tool_name: string; tool_detail: { [key: string]: any } }>;
}

export const BotSchema = SchemaFactory.createForClass(Bot);
