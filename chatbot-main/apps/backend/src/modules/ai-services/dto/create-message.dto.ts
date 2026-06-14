import { IsString, IsEnum } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  content: string;

  @IsEnum(['user', 'assistant'])
  role: 'user' | 'assistant';

  @IsString()
  apiKey: string;
}
