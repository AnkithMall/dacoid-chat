// src/logs/log.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true }) // Automatically adds createdAt and updatedAt
export class Log extends Document {
  @Prop({ required: true })
  message: string; // The error message or log detail

  @Prop({ required: true, enum: ['frontend', 'backend'] })
  src: string; // Source of the log (frontend or backend)

  @Prop({ required: true })
  thread_id: string; // Thread context (e.g., request ID or session ID)

  @Prop({ required: true })
  asst_id: string; // Assistant or user-specific ID

  @Prop({ required: false })
  stack?: string; // Optional stack trace for errors

  @Prop({ required: false, default: 'info', enum: ['info', 'error', 'warn'] })
  level?: string; // Log level (info, error, warn, etc.)
}

export const LogSchema = SchemaFactory.createForClass(Log);