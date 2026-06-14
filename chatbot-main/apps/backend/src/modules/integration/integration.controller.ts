import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Query,
  HttpStatus,
  HttpException,
  UseInterceptors,
  UploadedFiles,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AiServicesService } from '../ai-services/ai-services.service';
import { CreateAssistantDto } from '../ai-services/dto/create-assistant.dto';
import { UpdateAssistantDto } from '../ai-services/dto/update-assistant.dto';
import { CreateThreadDto } from '../ai-services/dto/create-thread.dto';
import { CreateMessageDto } from '../ai-services/dto/create-message.dto';
import { CreateRunDto } from '../ai-services/dto/create-run.dto';
import { ChatDto } from '../ai-services/dto/chat.dto';
import { ApiKeyGuard } from './guards/api-key.guard';

@Controller('integration')
@UseGuards(ApiKeyGuard)
export class IntegrationController {
  constructor(private readonly aiServicesService: AiServicesService) {}



  // Assistant endpoints
  @Post(':provider/assistants')
  async createAssistant(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
    @Body() createAssistantDto: CreateAssistantDto,
    @Query('account') account?: string
  ) {
    try {
      const assistantData = {
        ...createAssistantDto,
        provider,
        account: account || createAssistantDto.account || 'default',
      };
      return await this.aiServicesService.createAssistant(assistantData);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':provider/assistants')
  async listAssistants(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Query('account') account?: string
  ) {
    try {
      
      return await this.aiServicesService.listAssistants(account);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':provider/assistants/:assistantId')
  async retrieveAssistant(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('assistantId') assistantId: string
  ) {
    try {
      return await this.aiServicesService.retrieveAssistant(assistantId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.NOT_FOUND);
    }
  }

  @Post(':provider/assistants/:assistantId/upload/files')
  @UseInterceptors(FilesInterceptor('files')) 
  async uploadKnowledgeBaseFiles(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('assistantId') assistantId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Query('account') account?: string
  ) {
    if (!files || files.length === 0) {
      throw new HttpException('No files uploaded', HttpStatus.BAD_REQUEST);
    }

    try {
      return await this.aiServicesService.uploadFilesToVectorStore({
        provider,
        assistantId,
        files,
        account,
      });
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Patch(':provider/assistants/:assistantId')
  async updateAssistant(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
    @Param('assistantId') assistantId: string,
    @Body() updateAssistantDto: UpdateAssistantDto,
    @Query('account') account?: string
  ) {
    try {
      const assistantData = {
        ...updateAssistantDto,
        provider,
        account: account || updateAssistantDto.account,
      };

      return await this.aiServicesService.updateAssistant(
        assistantId,
        assistantData
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':provider/assistants/:assistantId')
  async deleteAssistant(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('assistantId') assistantId: string
  ) {
    try {
      return await this.aiServicesService.deleteAssistant(assistantId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Thread endpoints
  @Post(':provider/threads')
  async createThread(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Body() createThreadDto: CreateThreadDto,
    @Query('account') account?: string
  ) {
    try {
      return await this.aiServicesService.createThread(
        createThreadDto.asst_id,
        createThreadDto.metadata,
        account || 'default'
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':provider/threads/:threadId')
  async deleteThread(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('threadId') threadId: string
  ) {
    try {
      return await this.aiServicesService.deleteThread(threadId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Message endpoints
  @Post(':provider/threads/:threadId/messages')
  async addMessage(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('threadId') threadId: string,
    @Body() createMessageDto: CreateMessageDto,
    @Query('account') account?: string
  ) {
    try {
      const result = await this.aiServicesService.addMessage(
        threadId,
        provider,
        createMessageDto.content,
        createMessageDto.role || 'user',
        createMessageDto.apiKey || process.env.OPENAI_API_KEY
      );

      return result;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Run endpoints
  @Post(':provider/threads/:threadId/runs')
  async createRun(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('threadId') threadId: string,
    @Body() createRunDto: CreateRunDto,
    @Query('account') account?: string
  ) {
    try {
      return await this.aiServicesService.createRun(
        threadId,
        provider,
        createRunDto.asst_id,
        account || 'default'
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':provider/threads/:threadId/runs/:runId')
  async getRunStatus(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('threadId') threadId: string,
    @Param('runId') runId: string
  ) {
    try {
      return await this.aiServicesService.getRunStatus(threadId, runId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post(':provider/chat')
  async chat(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
    @Body() chatDto: ChatDto
  ) {
    try {
      const threadId="1234";
      const apiKey="1234";
      return await this.aiServicesService.addMessage(
          threadId,
          provider,
          chatDto.content,
          "user",
          apiKey  
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
} 