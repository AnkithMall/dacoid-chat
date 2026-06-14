import { IsString, IsArray, IsOptional, IsObject } from 'class-validator';

export class ChatCompletionDto {
  @IsArray()
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;

  @IsString()
  model: string;

  @IsOptional()
  @IsObject()
  tools?: any[];

  @IsOptional()
  @IsObject()
  functions?: any[];
} 