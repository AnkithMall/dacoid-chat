import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { BotDataService } from './bot-data.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('bot-data')
export class BotDataController {
  constructor(private readonly botDataService: BotDataService) {}

  @Get('export/:asst_id')
  @UseGuards(AuthGuard)
  exportBotDataToJson(@Param('asst_id') asst_id: string) {
    return this.botDataService.exportBotDataToJson(asst_id);
  }

  @Post('import/:asst_id')
  @UseGuards(AuthGuard)
  importFromJson(@Param('asst_id') asst_id: string,@Body() jsonObject: any) {
    return this.botDataService.importFromJson(jsonObject,asst_id);
  }
}
