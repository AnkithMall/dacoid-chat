import { IsString } from 'class-validator';

export class ChatDto {
  @IsString()
  content: string;

  @IsString()
  apiKey: string;
}
