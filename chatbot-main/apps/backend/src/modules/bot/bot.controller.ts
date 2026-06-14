import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { BotService } from './bot.service';
import { CreateBotDto } from './dto/create-bot.dto';
import { UpdateBotDto } from './dto/update-bot.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/auth.guard'; // Import your Auth Guard
// import { Express } from 'express';

import * as fs from 'fs';
import { existsSync } from 'fs';

import * as path from 'path';
import { Response } from 'express';
import { CreateVersionDto } from './dto/create-version.dto';

@Controller('bot')
export class BotController {
  constructor(private readonly botService: BotService) {}

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() createBotDto: CreateBotDto) {
    return this.botService.create(createBotDto);
  }

  @Get(':account')
  @UseGuards(AuthGuard)
  findAllByAccount(@Param('account') account: string) {
    return this.botService.findAllByAccount(account);
  }

  @Get('find_bot/:asst_id')
  @UseGuards(AuthGuard)
  async findBotById(@Param('asst_id') asst_id: string) {
    console.log('Inside findbotid controller',asst_id);
    return this.botService.findBotById(asst_id);
  }

  @Get('models')
  @UseGuards(AuthGuard)
  findAllModels() {
    return this.botService.findAllModels();
  }

  @Patch(':asst_id')
  @UseGuards(AuthGuard)
  updateByAsstId(
    @Param('asst_id') asst_id: string,
    @Body() updateBotDto: UpdateBotDto
  ) {
    return this.botService.updateByAsstId(asst_id, updateBotDto);
  }

  @Patch(':asst_id/preview')
  @UseGuards(AuthGuard)
  previewByAsstId(
    @Param('asst_id') asst_id: string,
    @Body() updateBotDto: { previewTitle: string; previewDescription: string }
  ) {
    const { previewTitle, previewDescription } = updateBotDto;
    return this.botService.updatePreviewByAsstId(
      asst_id,
      previewTitle,
      previewDescription
    );
  }
  @Delete(':asst_id')
  @UseGuards(AuthGuard)
  removeByAsstId(@Param('asst_id') asst_id: string) {
    return this.botService.removeByAsstId(asst_id);
  }

  @Get('embed/:account/:asst_id/:access_token')
  async serveChatbot(
    @Param('account') account: string,
    @Param('asst_id') assistantId: string,
    @Param('access_token') access_token: string,
    @Res() res: Response
  ) {
    if (!assistantId) {
      return res.status(400).send('Assistant ID is required');
    }
    if (!access_token) {
      return res.status(400).send('Access Token is required');
    }

    try {
      console.log('accessing file');

      const filePath = path.join(__dirname, 'assets', 'embedded_chatbot.html');
      console.log('File path:', filePath); // Log the file path
      if (!existsSync(filePath)) {
        console.error('File does not exist:', filePath);
        return res.status(404).send('HTML file not found');
      }

      const chatbotHtml = fs.readFileSync(filePath, 'utf-8');
      const responseHtml = chatbotHtml.replace('{{assistant_id}}', assistantId);

      res.set('Content-Type', 'text/html');
      return res.send(responseHtml);
    } catch (error) {
      return res.status(500).send('Error reading the HTML file');
    }
  }

  @Post(':asst_id/upload/file')
  @UseGuards(AuthGuard)
  @UseInterceptors(FilesInterceptor('file'))
  async uploadAndAddVectorStore(
    @Param('asst_id') asst_id: string,
    @UploadedFiles() files
  ) {
    console.log('Req Recieved', files);
    if (!files || files.length === 0) {
      return { message: 'No files uploaded' };
    }
    return this.botService.uploadAndAddVectorStore(asst_id, files);
  }

  @Delete(':asst_id/:vector_id/:file_id')
  @UseGuards(AuthGuard)
  async deleteFilesFromVectorStore(
    @Param('asst_id') asst_id: string,
    @Param('vector_id') vector_id: string,
    @Param('file_id') file_id: string
  ) {
    return await this.botService.deleteFilesFromVectorStore(
      asst_id,
      vector_id,
      file_id
    );
  }

  @Delete(':asst_id/:vector_id')
  @UseGuards(AuthGuard)
  async deleteVectorStoreAndFiles(
    @Param('asst_id') asst_id: string,
    @Param('vector_id') vector_id: string
  ) {
    return await this.botService.deleteVectorStoreAndFiles(asst_id, vector_id);
  }

  @Patch(':asst_id/tools')
  async addTooltoAsst(
    @Param('asst_id') asst_id: string,
    @Body('tools') tools: [{ toolId: string; fields: {}; properties: {} }]
  ) {
    return await this.botService.addTooltoAsst(asst_id, tools);
  }

  @Post('generateInstructions')
  @UseGuards(AuthGuard)
  async generateInstructions(@Body('prompt') prompt: string) {
    return await this.botService.generateInstructions(prompt);
  }
  // Version control - controller
  // Post /bot/:asst_id/version - Create a new version
  @Post(':asst_id/version')
  @UseGuards(AuthGuard)
  createVersion(
    @Param('asst_id') asst_id: string,
    @Body() createVersionDto: CreateVersionDto
  ) {
    return this.botService.createVersion(asst_id, createVersionDto);
  }
  // Get /bot/:asst_id/version - Get all versions for a bot
  @Get(':asst_id/version')
  @UseGuards(AuthGuard)
  findAllVersions(@Param('asst_id') asst_id: string) {
    return this.botService.findAllVersions(asst_id);
  }
  // Get /bot/:asst_id/version/:version_id - Get a specific version
  @Get(':asst_id/version/:version_id')
  @UseGuards(AuthGuard)
  findOneVersion(
    @Param('asst_id') asst_id: string,
    @Param('version_id') version_id: number
  ) {
    return this.botService.findOneVersion(asst_id, version_id);
  }
  // Post /bot/:asst_id/version/:version_id/restore - Restore a specific version
  @Post(':asst_id/version/:version_id/restore')
  @UseGuards(AuthGuard)
  restoreVersion(
    @Param('asst_id') asst_id: string,
    @Param('version_id') version_id: number
  ) {
    return this.botService.restoreVersion(asst_id, version_id);
  }
  // Delete /bot/:asst_id/version/:version_id - Delete a specific version
  @Delete(':asst_id/version/:version_id')
  @UseGuards(AuthGuard)
  removeVersion(
    @Param('asst_id') asst_id: string,
    @Param('version_id') version_id: number
  ) {
    return this.botService.removeVersion(asst_id, version_id);
  }


  // API Key Management Endpoints
  @Get('api-keys/account/:account_id')
  @UseGuards(AuthGuard)
  async getApiKeysByAccountID(@Param('account_id') accountId: string) {
    const apiKeys = await this.botService.getApiKeysByAccountId(accountId);
    if (!apiKeys || apiKeys.length === 0) {
      return { message: `No API keys found for account ${accountId}`, data: [] };
    }
    return { message: 'API keys retrieved successfully', data: apiKeys };
  }

  @Get('api-keys/asst/:asst_id')
  @UseGuards(AuthGuard)
  async getApiKeysByAsstID(@Param('asst_id') asstId: string) {
    const apiKey = await this.botService.getApiKeyByAsstId(asstId);
    if (!apiKey) {
      return { message: `No API key found for assistant ${asstId}`, data: null };
    }
    return { message: 'API key retrieved successfully', data: apiKey };
  }

  @Post('api-keys')
  @UseGuards(AuthGuard)
  async addOpenaiApiKeyToAsst(@Body() body: { asst_id: string; openai_api_key: string }) {
    const { asst_id, openai_api_key } = body;
    if (!asst_id || !openai_api_key) {
      return { message: 'Assistant ID and OpenAI API key are required', success: false };
    }
    const result = await this.botService.addOpenAiApiKey(asst_id, openai_api_key);
    return { message: 'OpenAI API key added successfully', success: true, data: result };
  }

  @Post('api-keys/del/asst/:asst_id')
  @UseGuards(AuthGuard)
  async removeOpenaiApiKeyFromAsst(@Param('asst_id') asst_id: string) {
    //const { asst_id } = body;
    console.log("Delete Asst ID ================================================================================== ",asst_id)
    if (!asst_id) {
      return { message: 'Assistant ID is required', success: false };
    }
    const result = await this.botService.removeOpenAiApiKey(asst_id);
    return { message: 'OpenAI API key removed successfully', success: true, data: result };
  }

  @Patch('api-keys')
  @UseGuards(AuthGuard)
  async updateOpenaiApiKeyInAsst(@Body() body: { asst_id: string; openai_api_key: string }) {
    const { asst_id, openai_api_key } = body;
    if (!asst_id || !openai_api_key) {
      return { message: 'Assistant ID and OpenAI API key are required', success: false };
    }
    const result = await this.botService.updateOpenAiApiKey(asst_id, openai_api_key);
    return { message: 'OpenAI API key updated successfully', success: true, data: result };
  }


  @Get('account/:account')
  findAllByAccountDash(@Param('account') account: string) {
    return this.botService.findAllByAccount(account);
  }
}
