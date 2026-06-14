// src/schemas/settings.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'accountSettings' })
export class AccountSettings extends Document {

  @Prop({ required: true })
  account_id: string;

  @Prop({
    type: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        role: { type: String, required: true },
        avatar: { type: String, required: false },
      },
    ],
    default: [],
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
        botPhoto: { type: String, required: false },
        companyLogo: { type: String, required: false },
        companyName: { type: String, required: false },
        colorTheme: { type: String, required: true },
        width: { type: String, required: false, default: "400px" },
        maximize: { type: Boolean, required: false, default: false },
        position: { type: String, required: false, default: "bottom-right" },
        aiAgentLogo: { type: String, required: false }
      },
    ],
    default: [],
  })
  botSettings: Array<{
    asst_id: string;
    botPhoto?: string;
    companyLogo?: string;
    companyName?: string;
    colorTheme: string;
    width?: string;
    maximize?: boolean;
    position?: string;
    aiAgentLogo?: string
  }>;

  @Prop() // Make it required
  openai_api_key?: string; // New field for account-level OpenAI API key

  @Prop()
  azure_api_key?: string;

  @Prop()
  gemini_api_key?: string;
}

// Create the schema
export const AccountSettingsSchema = SchemaFactory.createForClass(AccountSettings);

// Configure schema options
AccountSettingsSchema.set('toJSON', {
  virtuals: true,
  transform: (_, converted) => {
    delete converted._id;
    delete converted.__v;
  },
});

// Add explicit paths for nested fields
AccountSettingsSchema.path('botSettings').schema.add({
  width: { type: String, required: false, default: "400px" },
  maximize: { type: Boolean, required: false, default: false }
});
