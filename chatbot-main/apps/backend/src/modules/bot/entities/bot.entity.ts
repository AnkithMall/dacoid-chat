import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { IsBoolean, ValidateIf } from 'class-validator';

@Schema()
class VectorStoreFile {
  @Prop({ required: true })
  file_name: string;

  @Prop({ required: true })
  file_id: string;
}
@Schema()
class VectorStore {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  id: string;

  @Prop({ type: [VectorStoreFile] }) // Specify the type as an array of VectorStoreFile
  files: VectorStoreFile[];
}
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

  @Prop({ required: true, enum: ['openai', 'gemini', 'azure','DacoidChat'] })
  provider: string;

  @Prop()
  previewTitle: string;

  @Prop()
  previewDescription: string;
  
  @Prop({
    type: { name: String },
    default: { name: 'Visitor' },
  })
  default_values: { name: string };

  @Prop({ type: [{ name: String, field_name: String }] })
  params: { name: string; field_name: string }[];

  @Prop({ default: false })
  isFormEnabled: boolean;

  @Prop([
    {
      name: String,
      function_type: String,
      url: String,
      fields: { type: Object },
      description: String,
      variables: [{ variableName: String, variableDescription: String }],
    },
  ])
  functions: Array<{
    name: string;
    function_type: string;
    url: string;
    fields: { [key: string]: any };
    description: string;
    variables: Array<{ variableName: string; variableDescription: string }>;
  }>;

  @Prop()
  firstMessage: string = '';

  @Prop()
  AIMessage: string = '';

  @Prop([{ suggestion: String }])
  suggestions: Array<{ suggestion: string }>;

  @Prop({ type: Date, default: Date.now }) // Set creation_date to current date by default
  creation_date: Date;

  @Prop({ type: Date, default: Date.now }) // Set last_updated to current date by default
  last_updated: Date;

  @Prop([{ tool_name: String, tool_detail: { type: Object } }])
  tools: Array<{ tool_name: string; tool_detail: { [key: string]: any } }>;

  @Prop({ type: VectorStore }) // Specify VectorStore type
  vector_store: VectorStore;
  
  @Prop()
  vector_store_id: string;

  
  @Prop({ required: false }) // Optional field
  openai_api_key?: string; // Optional field with type safety
}

export const BotSchema = SchemaFactory.createForClass(Bot);
