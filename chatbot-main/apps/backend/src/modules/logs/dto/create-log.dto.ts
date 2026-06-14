// src/logs/dto/create-log.dto.ts
import { IsString, IsEnum, IsOptional } from 'class-validator';

export class CreateLogDto {
  @IsString()
  message: string;

  @IsEnum(['frontend', 'backend'])
  src: 'frontend' | 'backend';

  @IsString()
  thread_id: string;

  @IsString()
  asst_id: string;

  @IsOptional()
  @IsEnum(['info', 'error', 'warn'])
  level?: 'info' | 'error' | 'warn';

  @IsOptional()
  @IsString()
  stack?: string;
}