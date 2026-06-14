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
  UploadedFiles
} from '@nestjs/common';
import { AiServicesService } from './ai-services.service';
import { CreateAssistantDto } from './dto/create-assistant.dto';
import { UpdateAssistantDto } from './dto/update-assistant.dto';
import { CreateThreadDto } from './dto/create-thread.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { CreateRunDto } from './dto/create-run.dto';
import { ChatDto } from './dto/chat.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CreateBotDto } from '../bot/dto/create-bot.dto';
import { ChatCompletionDto } from './dto/chat-completion.dto';

@Controller('ai-services')
export class AiServicesController {
  constructor(private readonly aiServicesService: AiServicesService) {}
  

  // Assistant endpoints
  @Post(':provider/assistants')
  async createAssistant(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
    @Body() createAssistantDto: CreateAssistantDto,
    @Query('account') account?: string
  ) {
    try {
      // Add provider from URL to DTO
      console.log("Data after filter",createAssistantDto);


      const assistantData = {
        ...createAssistantDto,
        provider,
        account: account || createAssistantDto.account || 'default',
      };
      console.log("Data after filter 2",assistantData);
      return await this.aiServicesService.createAssistant(assistantData);
    } catch (error) {
      console.log("This is where we encountered the error");
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':provider/assistants')
  async listAssistants(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Query('account') account?: string
  ) {
    try {
      console.log("This is the account",account);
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

  // File upload endpoint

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
      console.log("File :",files);
      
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
      // Add provider from URL to DTO
      console.log("This is the patch data",JSON.stringify(updateAssistantDto,null,0));
      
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

  // Convenience endpoint for chat
  // @Post(':provider/chat')
  // async chat(
  //   @Param('provider') provider: 'openai' | 'gemini' | 'azure',
  //   @Body() chatDto: ChatDto,
  //   @Query('account') account?: string
  // ) {
  //   try {
  //     // Use addMessage which now handles both adding the message and generating a response
  //     const result = await this.aiServicesService.addMessage(
  //       chatDto.threadId,
  //       provider,
  //       chatDto.content,
  //       'user',
  //       chatDto.apiKey
  //     );

  //     // Check if result has assistantResponse property
  //     if ('assistantResponse' in result) {
  //       return {
  //         threadId: chatDto.threadId,
  //         provider,
  //         message: result.userMessage,
  //         response: result.assistantResponse,
  //       };
  //     } else {
  //       // This should never happen for 'user' role messages, but handle just in case
  //       return {
  //         threadId: chatDto.threadId,
  //         provider,
  //         message: result,
  //       };
  //     }
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  // @Post(':provider/chat')
  // async chat(
  //   @Param('provider') provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
  //   @Body() chatDto: ChatDto
  // ) {
  //   try {
  //     return await this.aiServicesService.chat(
  //       {
  //         role: 'user',
  //         content: chatDto.content,
  //       },
  //       provider,
  //       chatDto.apiKey
  //     );
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  @Post(':provider/chat/completions')
  async createChatCompletion(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
    @Body() chatCompletionDto: ChatCompletionDto,
    @Query('account') account?: string
  ) {
    try {
      return await this.aiServicesService.createChatCompletion(
        provider,
        chatCompletionDto,
        account || 'default'
      );
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':provider/assistants/:assistantId/files')
  async getAssistantFiles(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('assistantId') assistantId: string,
  ) {
    try {
      return await this.aiServicesService.getAssistantFiles(provider, assistantId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':provider/assistants/:assistantId/files/:fileId')
  async deleteAssistantFile(
    @Param('provider') provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    @Param('assistantId') assistantId: string,
    @Param('fileId') fileId: string,
  ) {
    try {
      return await this.aiServicesService.deleteAssistantFile(provider, assistantId, fileId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
