import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Bot } from '../bot/entities/bot.entity';
import { Model } from 'mongoose';
import { BotService } from '../bot/bot.service';
import { AiServicesService } from '../ai-services/ai-services.service';
import { CreateBotDto } from '../bot/dto/create-bot.dto';

@Injectable()
export class BotDataService {
  constructor(
    @InjectModel(Bot.name) private botModel: Model<Bot>,
    private readonly botService: BotService,
    private readonly aiService: AiServicesService,
  ) {}

  async exportBotDataToJson(asst_id: string): Promise<any> {
    const bot = await this.botModel.findOne({ asst_id }).lean().exec();

    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asst_id} not found`);
    }

    return bot;
  }

  async importFromJson(jsonObj: any, asst_id: any) {
    console.log("This is the actuall object",jsonObj);

    const data = {
      name: jsonObj.name,
      account: asst_id,
      description: jsonObj.description,
      model: jsonObj.botModel,
      botModel: jsonObj.botModel,
      provider: jsonObj.provider,
      default_values: jsonObj.default_values,
      isFormEnabled: jsonObj.isFormEnabled,
      functions: jsonObj.functions,
      firstMessage: jsonObj.firstMessage, 
      previewDescription: jsonObj.previewDescription,
      previewTitle: jsonObj.previewTitle,
      AIMessage: jsonObj.AIMessage,
    }
    
    // Call the existing create function from the BotService
    const newBot = await this.aiService.createAssistant(data);
    // const newBot = await this.botService.create(createBotDto)

    if (!newBot) throw new InternalServerErrorException(`Failed to create bot`);

    return {
      message: 'ChatBot imported and created successfully',
      // data: newBot, // can uncomment if required at frontend
    };
  }
}
