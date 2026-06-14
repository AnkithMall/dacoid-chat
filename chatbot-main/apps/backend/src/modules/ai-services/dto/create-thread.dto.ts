import { IsString, IsOptional, IsObject } from 'class-validator';

export class CreateThreadDto {
  @IsString()
  asst_id: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
