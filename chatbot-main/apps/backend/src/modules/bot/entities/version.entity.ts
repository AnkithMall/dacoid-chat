import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Bot } from './bot.entity'; // Import the Bot model

@Schema()
export class Version extends Document {
  @Prop({ required: true })
  asst_id: string; // Reference to the bot (asst_id)

  @Prop({ required: true })
  versionId: number; // Sequential version number (e.g., 1, 2, 3)

  @Prop({ type: Object, required: true }) // Use the Bot model directly for the snapshot
  snapshot: Record<string, any>;

  @Prop({ required: false})
  isActive?: boolean = false; // by default, the version is not active
  
  @Prop({ type: Date, default: Date.now }) // When the version was created
  createdAt: Date;

  @Prop({ required: false }) // User who created this version
  createdBy?: string; // Optional field
}

export const VersionSchema = SchemaFactory.createForClass(Version);
