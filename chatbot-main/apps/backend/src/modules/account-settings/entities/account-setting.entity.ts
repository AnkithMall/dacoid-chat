import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class AccountSetting extends Document {
    @Prop()
    account_id:string
    
    @Prop()
    agents: [{
        id: string,
        name: string,
        avatar:string,
        role: string
    }]
}

export const AccountSettingsSchema = SchemaFactory.createForClass(AccountSetting);
