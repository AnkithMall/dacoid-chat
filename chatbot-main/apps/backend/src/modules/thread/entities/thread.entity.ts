import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Thread extends Document {
  @Prop({ required: true })
  thread_id: string;

  @Prop({ required: true })
  asst_id: string;

  @Prop()
  firstMessage?: string;


  @Prop({
    type: {
      id: { type: String },
      name: String,
      avatar: String,
      role: String,
    },
  })
  agent: {
    id: string;
    name: string;
    avatar?: string;
    role: string;
  };

  @Prop({ required: true })
  status: string;

  @Prop({ required: true })
  account: string;

  @Prop([
    {
      content: String,
      role: String,
      input_tokens: Number,
      output_tokens: Number,
      total_tokens: Number,
      cached_tokens: Number,
      created_at: String,
    },
  ])
  messages: Array<{
    content: string;
    role: string;
    input_tokens?: Number;
    output_tokens?: Number;
    total_tokens?: Number;
    cached_tokens?: Number;
    reasoning_tokens?: Number;
    created_at: string;
  }>;

  @Prop([{ name: String, value: String }])
  variables: Array<{ name: string; value: string }>;

  @Prop({ default: Date.now })
  creation_date: Date;

  @Prop({ default: Date.now })
  last_updated: Date;

  @Prop({ default: 'Unknown' })
  lead_name: string;

  @Prop({ default: false })
  isPreview: boolean;

  @Prop({ type: Map, of: String })
  params: Record<string, string>;

  @Prop({ type: Map, of: String })
  client_details: Record<string, string>;

  @Prop({ default: false })
  starred?: boolean;
}

export const ThreadSchema = SchemaFactory.createForClass(Thread);

ThreadSchema.pre('save', function (next) {
  this.last_updated = new Date();
  next();
});
