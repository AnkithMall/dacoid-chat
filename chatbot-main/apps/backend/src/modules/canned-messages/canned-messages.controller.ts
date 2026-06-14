import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { CannedMessagesService } from './canned-messages.service';
import { CreateCannedMessageDto } from './dto/create-canned-message.dto';
import { CannedMessage } from './entities/canned-message.entity';
import { AuthGuard } from '../auth/auth.guard';

@Controller('canned-messages')
export class CannedMessagesController {
  constructor(private readonly cannedMessagesService: CannedMessagesService) {}
  
  @Post()
  @UseGuards(AuthGuard)
  create(@Body() createDto: CreateCannedMessageDto): Promise<CannedMessage> {
    return this.cannedMessagesService.create(createDto);
  }

  @Get(':account')
  @UseGuards(AuthGuard)
  findAll(@Param('account') account: string): Promise<CannedMessage[]> {
    return this.cannedMessagesService.findAll(account);
  }

  @Get(':account/:id')
  @UseGuards(AuthGuard)
  findOne(
    @Param('id') id: string,
    @Param('account') account: string
  ): Promise<CannedMessage> {
    return this.cannedMessagesService.findOne(id, account);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateDto: CreateCannedMessageDto
  ): Promise<CannedMessage> {
    return this.cannedMessagesService.update(id, updateDto);
  }

  @Post(':account/:id/duplicate')
  @UseGuards(AuthGuard)
  duplicate(
    @Param('id') id: string,
    @Param('account') account: string
  ): Promise<CannedMessage> {
    return this.cannedMessagesService.duplicate(id, account);
  }

  @Delete(':account/:id')
  @UseGuards(AuthGuard)
  remove(
    @Param('id') id: string,
    @Param('account') account: string
  ): Promise<void> {
    return this.cannedMessagesService.remove(id, account);
  }
}