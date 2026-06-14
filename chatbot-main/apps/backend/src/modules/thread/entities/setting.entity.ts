// src/schemas/settings.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Settings extends Document {

  @Prop({ required: true })
  account_id: string;

  @Prop({
    type: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true,default:"Agent-Name" },
        role: { type: String },
        avatar: { type: String }
      }
    ]
  })
  agents: Array<{
    id: string;
    name: string;
    role: string;
    avatar?: string;
  }>;

  @Prop({
    type: [
      {
        asst_id: { type: String, required: true },
        agentPhoto: { type: String, default: "https://sheccinhxsagprhgbzwh.supabase.co/storage/v1/object/public/bot_pictures/assitant.jpg" },
        agentName: { type: String, default: "Default Agent-Name" },
        agentRole: { type: String },
        companyLogo: { type: String },
        companyName: { type: String },
        colorTheme: { type: String, required: true, default: "#007bff" } 
      }
    ],
    default: [] // Optional: Start with an empty array by default
  })
  botSettings: Array<{
    asst_id: string;
    agentPhoto?: string;
    agentName?: string;
    agentRole?: string;
    companyLogo?: string;
    companyName?: string;
    colorTheme: string;
  }>;
}

export const AccountSettingsSchema = SchemaFactory.createForClass(Settings);

