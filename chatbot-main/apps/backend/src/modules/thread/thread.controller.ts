import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Req,
  Inject,
  UnauthorizedException,
} from '@nestjs/common';
import { ThreadService } from './thread.service';
import { CreateThreadDto } from './dto/create-thread.dto';
import { UpdateThreadDto } from './dto/update-thread.dto';
import { Request } from 'express';
import { LogsService } from '../logs/logs.service';

import { AuthGuard } from '../auth/auth.guard';
import { InjectModel } from '@nestjs/mongoose';
import { Bot } from './entities/bot.entity';
import { Model } from 'mongoose';
import { SupabaseService } from '../auth/supabase.service';

@Controller('thread')
export class ThreadController {
  constructor(
    private readonly threadService: ThreadService,
    private readonly logsService: LogsService,
    // import Bot model
    @InjectModel(Bot.name) private BotModel: Model<Bot>,
    private readonly supabaseService: SupabaseService
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() createThreadDto: CreateThreadDto) {
    return this.threadService.create(createThreadDto);
  }

  @Post('/run')
  @UseGuards(AuthGuard)
  async createAndRun(
    @Body() createThreadDto: CreateThreadDto,
    @Req() req: Request
  ) {
    console.log('Thread Create and Run');
    // Extract client details safely
    const clientIpRaw =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const clientIp = Array.isArray(clientIpRaw)
      ? clientIpRaw[0]
      : clientIpRaw || 'Unknown';

    const locale = req.headers['accept-language'] || 'en-US';
    const timezoneRaw = req.headers['timezone'];
    let timezone = createThreadDto.client_details.timezone;
    async function getTimezoneFromIP(ip: string) {
      console.log('IP => ', ip);
      try {
        const response = await fetch(`http://ip-api.com/json/${ip}`);
        const data = await response.json();
        console.log('Data => ', data);
        return data.timezone || null; // Return null if timezone is missing
      } catch (error) {
        console.error('Error fetching timezone:', error);
        return null;
      }
    }
    // Get timezone from IP if possible
    const ipTimezone = await getTimezoneFromIP(clientIp);
    if (ipTimezone) {
      timezone = ipTimezone;
    }
    console.log('Raw Client IP => ', clientIpRaw);
    console.log('Raw Timezone => ', timezoneRaw);
    console.log('Timezone => ', timezone);
    // Attach to client_details
    createThreadDto.client_details = {
      ...createThreadDto.client_details,
      ip: clientIp,
      locale,
      timezone,
    };
    console.log('Client Details => ', createThreadDto.client_details);

    // Check the value of firstMessage in Bot according to asst_id
    const bot = await this.BotModel.findOne({
      asst_id: createThreadDto.asst_id,
    });

    console.log('Bot => ', bot);
    if (bot.firstMessage !== '') {
      // firstMessage exists
      console.log('Calling first message function', bot.firstMessage);
      const data = await this.threadService.create(
        createThreadDto,
        bot.firstMessage
      );
      return data;
    } else {
      console.log('No First Message');
      return await this.threadService.createAndRun(createThreadDto);
    }
  }

  @Get(':thread_id')
  @UseGuards(AuthGuard)
  async getThreadById(@Param('thread_id') thread_id: string) {
    return this.threadService.findByThreadId(thread_id);
  }
  @Get('account/:account')
  @UseGuards(AuthGuard)
  async getThreadsByAccount(
    @Param('account') account: string,
    @Query('page') page = 1, // Default to page 1
    @Query('limit') limit = 10, // Default to 10 items per page
    @Query('sortBy') sortBy = 'updated_at', // Default to updated_at
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc'
  ) {
    const pageNumber = parseInt(page.toString(), 10) || 1;
    const pageLimit = parseInt(limit.toString(), 10) || 10;
    return this.threadService.getThreadsByAccount(
      account,
      pageNumber,
      pageLimit,
      sortBy,
      sortOrder
    );
  }

  // searching + filtering + pagination
  @Get('account/:account/search')
  @UseGuards(AuthGuard)
  async searchThreadsByAccount(
    @Param('account') account: string,
    @Query('search') search: string = '',
    @Query('sortBy') sortBy: string = 'updated_at',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
    @Query() filters: Record<string, any>, // Capture all query params dynamically
    @Query('dateRange') dateRange?: string, // Added date range filter
    @Query('star') star: boolean = false,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10
  ) {
    // Remove known params (search, sortBy, sortOrder, dateRange, page, limit) from filters
    const {
      search: _,
      sortBy: __,
      sortOrder: ___,
      dateRange: ____,
      page: _____,
      limit: ______,
      ...actualFilters
    } = filters;

    console.log('[DEBUG] Star value: ', star);
    return this.threadService.searchThreadsByAccount(
      account,
      search,
      sortBy,
      sortOrder,
      actualFilters, // Only pass the remaining filters
      dateRange, // Pass the dateRange parameter
      star,
      Number(page),
      Number(limit)
    );
  }

  @Post(':thread_id/message')
  @UseGuards(AuthGuard)
  async sendMessageToThread(
    @Param('thread_id') thread_id: string,
    @Body('message') message: string
  ) {
    // await this.logsService.create({
    //   message: 'Message Request Received',
    //   src: 'backend',
    //   thread_id: thread_id,
    //   asst_id: 'unknown',
    //   level: 'info',
    // });
    console.log("Recheive Message ==>> sendMessageToThread")
    const response = await this.threadService.sendMessageToThread(
      thread_id,
      message
    );
    return response;
  }
  @Post(':thread_id/agent/message')
  @UseGuards(AuthGuard)
  async sendMessageToLead(
    @Param('thread_id') thread_id: string,
    @Body('message') message: string
  ) {
    const response = await this.threadService.sendMessageToLead(
      thread_id,
      message
    );
    return response;
  }

  @Patch(':account_id/:asst_id/:thread_id/takeover/:agent_id')
  @UseGuards(AuthGuard)
  async(
    @Param('account_id') account_id: string,
    @Param('asst_id') asst_id: string,
    @Param('thread_id') thread_id: string,
    @Param('agent_id') agent_id: string
  ) {
    return this.threadService.handleAgentTakover(
      thread_id,
      agent_id,
      account_id,
      asst_id
    );
  }

  @Patch(':thread_id/close')
  @UseGuards(AuthGuard)
  async closeThread(@Param('thread_id') thread_id: string) {
    return this.threadService.closeThread(thread_id);
  }

  @Post(':thread_id/tab_closed') // ✅ Change PATCH to POST
  async handleTabClosed(
    @Param('thread_id') thread_id: string,
    @Query('token') token: string // ✅ Using Query Params
  ) {
    console.log('Tab Closed Request Received');

    if (!token) {
      throw new UnauthorizedException('Authorization token is missing');
    }

    const { user, error } = await this.supabaseService.getUser(token);
    if (error || !user) {
      throw new UnauthorizedException('Invalid token');
    }

    return this.threadService.handleTabClosed(thread_id);
  }

  @Post('test')
  async testing() {
    const res = await fetch(
      'https://sandbox-api.spinwheel.io/v1/users/connect/sms',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
          Authorization: 'Bearer a8b4f3a5-bba3-49d6-a71c-33251b87a23c',
        },
        body: JSON.stringify({
          phoneNumber: '+14155552671',
          dateOfBirth: '2000-01-01',
          extUserId: '55640723',
        }),
      }
    );
    const result = res.json();
    console.log(result);
    return result;
  }

  @Delete(':thread_id')
  @UseGuards(AuthGuard)
  async deleteThread(@Param('thread_id') thread_id: string) {
    return this.threadService.deleteThread(thread_id);
  }

  @Get(':account_id/count')
  @UseGuards(AuthGuard)
  async getThreadCount(@Param('account_id') account_id: string) {
    return this.threadService.getThreadCount(account_id);
  }

  @Post('star/:threadId')
  @UseGuards(AuthGuard)
  async toggleStarConvo(@Param('threadId') threadId: string) {
    // star or unstar a convo
    return this.threadService.toggleStarConvo(threadId);
  }

  @Get('star/account/:account')
  @UseGuards(AuthGuard)
  async findAllStarConvo(@Param('account') account: string) {
    return this.threadService.findAllStarConvo(account);
  }

  @Get('star/:threadId')
  @UseGuards(AuthGuard)
  async findStarConvo(@Param('threadId') threadId: string) {
    return this.threadService.findStarConvo(threadId);
  }

  @Get('thread/:asst_id')
  async getThreadsById(@Param('asst_id') asst_id: string) {
    return this.threadService.findAllConvoByAsstId(asst_id);
  }
}
